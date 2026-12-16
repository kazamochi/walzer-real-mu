// Demucsステム分離-mu
// モデル: HTDemucs (facebookresearch/demucs, MIT) のONNX版
//   ichinaski/chordwave-models onnx/htdemucs_fp32.onnx
//   (176,566,107 bytes, MIT表記, sha256はmanifestと一致確認済み 2026-12-16)
//   https://huggingface.co/ichinaski/chordwave-models
// STFT/iSTFTはONNXの外（JS側）で計算する仕様。計算式は
//   ChordWave docs/demucs-dsp.md（MIT）記載の通り:
//   44100Hz, segment L=343980 (7.8秒), FFT4096, hop1024, T=336, F=2048
//   spec [1,4,F,T]（L実,L虚,R実,R虚）, mix [1,2,L]
//   stems_time [1,S,2,L] + stems_spec [1,S,4,F,T] のiSTFT = 最終ステム
//   チャンク分割は apply_model(split=True, overlap=0.25) 相当
//     stride=257985, 三角窓で重み付け平均。曲全体を平均0・分散1に正規化。
// 注意: Demucsの重みはMUSDB等（研究用途の素材を含む）の学習データ由来で、
//   重み自体のライセンスは不透明。個人利用・非商用の範囲で使うこと。
// 推論: onnxruntime-web (CDN) / モデルはHuggingFaceから直接取得。
//   176MBと大きいので、初回取得は時間がかかる。WebGPU優先→WASM。

export const DEMUCS_MODEL_URL =
  "https://huggingface.co/ichinaski/chordwave-models/resolve/main/onnx/htdemucs_fp32.onnx";
export const DEMUCS_MODEL_BYTES = 176566107;
export const STEM_NAMES = ["drums", "bass", "other", "vocals"];
export const STEM_LABELS = { drums: "ドラム", bass: "ベース", other: "その他（伴奏）", vocals: "ボーカル" };

const ORT_SOURCES = [
  "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.23.2/dist/",
  "https://unpkg.com/onnxruntime-web@1.23.2/dist/",
];

export const SEG_L = 343980; // 7.8秒 @44100
const N_FFT = 4096, HOP = 1024, FRAMES = 336, BINS = 2048;
const STRIDE = 257985; // floor(0.75 * L)
const PAD_L = 1536, PAD_R = 1620;

// --- FFT 4096（反復型、実数入力でも複素で回す） ---
const fftCache = (() => {
  const n = N_FFT, half = n >> 1;
  const cos = new Float64Array(half), sin = new Float64Array(half);
  for (let i = 0; i < half; i++) {
    const a = (-2 * Math.PI * i) / n;
    cos[i] = Math.cos(a); sin[i] = Math.sin(a);
  }
  const rev = new Uint32Array(n), bits = Math.round(Math.log2(n));
  for (let i = 0; i < n; i++) {
    let x = i, y = 0;
    for (let b = 0; b < bits; b++) { y = (y << 1) | (x & 1); x >>>= 1; }
    rev[i] = y;
  }
  const win = new Float64Array(n);
  for (let i = 0; i < n; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n);
  return { cos, sin, rev, win };
})();

function fftInPlace(re, im, inverse) {
  const n = N_FFT, { cos, sin, rev } = fftCache;
  for (let i = 0; i < n; i++) {
    const j = rev[i];
    if (j > i) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1, step = n / len;
    for (let i = 0; i < n; i += len) {
      let tw = 0;
      for (let j = 0; j < half; j++) {
        const wr = cos[tw], wi = inverse ? -sin[tw] : sin[tw];
        const u = i + j, v = u + half;
        const vr = re[v] * wr - im[v] * wi;
        const vi = re[v] * wi + im[v] * wr;
        re[v] = re[u] - vr; im[v] = im[u] - vi;
        re[u] += vr; im[u] += vi;
        tw += step;
      }
    }
  }
}

// reflect padding済み信号から1サンプル読む（x[-i]=x[i], x[L-1+i]=x[L-1-i]）
function paddedAt(x, idx) {
  if (idx < 0) return x[-idx];
  if (idx >= SEG_L) return x[2 * (SEG_L - 1) - idx];
  return x[idx];
}

// mix [L,R]（各 SEG_L）→ spec Float32Array(4*BINS*FRAMES)
// spec[((2*c+p)*BINS + f)*FRAMES + t], 1/64スケール
export function computeSpec(left, right) {
  const { win } = fftCache;
  const spec = new Float32Array(4 * BINS * FRAMES);
  const re = new Float64Array(N_FFT), im = new Float64Array(N_FFT);
  const chans = [left, right];
  for (let c = 0; c < 2; c++) {
    const x = chans[c];
    for (let t = 0; t < FRAMES; t++) {
      const start = t * HOP - PAD_L;
      for (let k = 0; k < N_FFT; k++) {
        re[k] = win[k] * paddedAt(x, start + k);
        im[k] = 0;
      }
      fftInPlace(re, im, false);
      const baseRe = (2 * c) * BINS * FRAMES + t;
      const baseIm = (2 * c + 1) * BINS * FRAMES + t;
      for (let f = 0; f < BINS; f++) {
        spec[baseRe + f * FRAMES] = re[f] / 64;
        spec[baseIm + f * FRAMES] = im[f] / 64;
      }
    }
  }
  return spec;
}

// stems_spec（Float32Array, [S,4,BINS,FRAMES]）の stem s 分を iSTFT → [L,R]（各 SEG_L）
// bin2048は0、bin0の虚部は無視。OLAは窓二乗和=1.5で割る。
export function spectralStem(stemsSpec, s) {
  const { win } = fftCache;
  const out = [new Float32Array(SEG_L), new Float32Array(SEG_L)];
  const re = new Float64Array(N_FFT), im = new Float64Array(N_FFT);
  for (let c = 0; c < 2; c++) {
    const baseRe = ((s * 4 + 2 * c) * BINS) * FRAMES;
    const baseIm = ((s * 4 + 2 * c + 1) * BINS) * FRAMES;
    const acc = new Float64Array(SEG_L);
    for (let t = 0; t < FRAMES; t++) {
      re.fill(0); im.fill(0);
      for (let f = 0; f < BINS; f++) {
        re[f] = stemsSpec[baseRe + f * FRAMES + t];
        im[f] = f === 0 ? 0 : stemsSpec[baseIm + f * FRAMES + t];
      }
      // 共役対称にして実信号の逆FFTにする（bin2048=0）
      for (let f = 1; f < BINS; f++) {
        re[N_FFT - f] = re[f];
        im[N_FFT - f] = -im[f];
      }
      fftInPlace(re, im, true); // 逆向き（符号反転）。スケールは下で 1/(64*4096)*2…ではなく実測式に合わせる
      // y_t[k] = (1/64)(ReZ0 + 2*sum Re(Z exp(+i..))) = (4096/64) * IFFT実部
      // ここでの fftInPlace(inverse) はスケール無し逆変換（=4096*IFFT）なので 1/64 倍
      const start = t * HOP - PAD_L;
      for (let k = 0; k < N_FFT; k++) {
        const n = start + k;
        if (n >= 0 && n < SEG_L) acc[n] += win[k] * (re[k] / 64);
      }
    }
    for (let n = 0; n < SEG_L; n++) out[c][n] = acc[n] / 1.5;
  }
  return out;
}

// チャンク分割計画: [{offset, len, padBefore}]（apply_model overlap=0.25 相当）
export function chunkPlan(totalLen) {
  const plan = [];
  for (let offset = 0; offset < totalLen; offset += STRIDE) {
    const len = Math.min(SEG_L, totalLen - offset);
    // 短いチャンクは前後を実音声で埋める（TensorChunk.padded）
    const padBefore = len < SEG_L ? Math.floor((SEG_L - len) / 2) : 0;
    plan.push({ offset, len, padBefore });
  }
  return plan;
}

export function triangleWeight(i) {
  const half = 171990; // L/2
  return i < half ? (i + 1) / half : (SEG_L - i) / half;
}

// 1セグメント推論関数 runSegment(mixL, mixR, spec) -> {stemsTime, stemsSpec}
// を受け取り、曲全体（44100Hz stereo）を4ステムに分離する。
// 戻り値: { drums:[L,R], bass:[L,R], other:[L,R], vocals:[L,R] }（各 Float32Array）
// opts.inPlaceInput=true の場合、left/right を正規化で書き換える代わりに
// コピーを持たない（曲全体では入力コピーだけで数十〜百MB単位になるため）。
// 呼び出し側で入力を捨てる場合のみ使うこと。
export async function separateWithRunner(left, right, runSegment, onProgress, opts = {}) {
  const totalLen = left.length;
  // 曲全体の正規化（平均0・分散1、両ch合算）
  let mean = 0;
  for (let i = 0; i < totalLen; i++) mean += left[i] + right[i];
  mean /= totalLen * 2;
  let varSum = 0;
  for (let i = 0; i < totalLen; i++) {
    varSum += (left[i] - mean) ** 2 + (right[i] - mean) ** 2;
  }
  const std = Math.sqrt(varSum / (totalLen * 2)) || 1;
  const normL = opts.inPlaceInput ? left : new Float32Array(totalLen);
  const normR = opts.inPlaceInput ? right : new Float32Array(totalLen);
  for (let i = 0; i < totalLen; i++) {
    normL[i] = (left[i] - mean) / std;
    normR[i] = (right[i] - mean) / std;
  }

  const plan = chunkPlan(totalLen);
  // 蓄積はFloat32（Float64だと271秒で約764MBになる。Float32で約382MB）
  const acc = STEM_NAMES.map(() => [new Float32Array(totalLen), new Float32Array(totalLen)]);
  const weightSum = new Float32Array(totalLen);

  for (let ci = 0; ci < plan.length; ci++) {
    const { offset, len, padBefore } = plan[ci];
    onProgress?.(`ステム分離中… ${ci + 1}/${plan.length} チャンク（${Math.round(((ci + 1) / plan.length) * 100)}%）`);
    await new Promise((r) => setTimeout(r, 0)); // 進捗表示とUI操作に譲る
    const segL = new Float32Array(SEG_L), segR = new Float32Array(SEG_L);
    for (let i = 0; i < SEG_L; i++) {
      const src = offset - padBefore + i;
      if (src >= 0 && src < totalLen) { segL[i] = normL[src]; segR[i] = normR[src]; }
    }
    const spec = computeSpec(segL, segR);
    const { stemsTime, stemsSpec } = await runSegment(segL, segR, spec);
    for (let s = 0; s < STEM_NAMES.length; s++) {
      const [specL, specR] = spectralStem(stemsSpec, s);
      const timeBase = s * 2 * SEG_L;
      for (let i = 0; i < len; i++) {
        const w = triangleWeight(i);
        const n = offset + i, segIdx = padBefore + i;
        acc[s][0][n] += w * (stemsTime[timeBase + segIdx] + specL[segIdx]);
        acc[s][1][n] += w * (stemsTime[timeBase + SEG_L + segIdx] + specR[segIdx]);
      }
    }
    for (let i = 0; i < len; i++) weightSum[offset + i] += triangleWeight(i);
  }

  const stems = {};
  STEM_NAMES.forEach((name, s) => {
    stems[name] = [0, 1].map((c) => {
      const out = acc[s][c]; // その場で変換して再利用（曲全体分の追加コピーを避ける）
      for (let n = 0; n < totalLen; n++)
        out[n] = (out[n] / (weightSum[n] || 1)) * std + mean;
      return out;
    });
  });
  return stems;
}

// --- ブラウザ用: onnxruntime-web セッション ---
let sessionPromise = null;
async function loadSession(onProgress) {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      let ort = null, lastErr = null;
      for (const dir of ORT_SOURCES) {
        try {
          ort = await import(/* @vite-ignore */ dir + "ort.all.min.mjs");
          ort.env.wasm.wasmPaths = dir;
          break;
        } catch (e) { lastErr = e; }
      }
      if (!ort) throw new Error(`onnxruntime-web読み込み失敗: ${lastErr?.message ?? lastErr}`);
      onProgress?.("Demucsモデル取得中…（約176MB、初回のみ。時間がかかります）");
      const res = await fetch(DEMUCS_MODEL_URL);
      if (!res.ok) throw new Error(`Demucsモデル取得失敗 HTTP ${res.status}`);
      let bytes;
      if (res.body?.getReader) {
        const reader = res.body.getReader();
        const chunks = [];
        let got = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value); got += value.length;
          onProgress?.(`Demucsモデル取得中… ${(got / 1048576).toFixed(0)} / 176 MB（初回のみ）`);
        }
        bytes = new Uint8Array(got);
        let pos = 0;
        for (const ch of chunks) { bytes.set(ch, pos); pos += ch.length; }
      } else {
        bytes = new Uint8Array(await res.arrayBuffer());
      }
      onProgress?.("Demucsモデル読み込み中…");
      let session, provider = "webgpu";
      try {
        session = await ort.InferenceSession.create(bytes, { executionProviders: ["webgpu"] });
      } catch {
        provider = "wasm";
        session = await ort.InferenceSession.create(bytes, { executionProviders: ["wasm"] });
      }
      return { ort, session, provider };
    })().catch((e) => { sessionPromise = null; throw e; });
  }
  return sessionPromise;
}

// 44100Hz stereo → 4ステム。失敗時は例外（呼び出し側で分離なし解析へ）
export async function separateStems(left, right, onProgress) {
  const { ort, session, provider } = await loadSession(onProgress);
  onProgress?.(`ステム分離を開始します（推論: ${provider}）`);
  const runSegment = async (segL, segR, spec) => {
    const mix = new Float32Array(2 * SEG_L);
    mix.set(segL, 0); mix.set(segR, SEG_L);
    const results = await session.run({
      mix: new ort.Tensor("float32", mix, [1, 2, SEG_L]),
      spec: new ort.Tensor("float32", spec, [1, 4, BINS, FRAMES]),
    });
    return { stemsTime: results.stems_time.data, stemsSpec: results.stems_spec.data };
  };
  return separateWithRunner(left, right, runSegment, onProgress, { inPlaceInput: true });
}
