// BTCコード認識モデル組み込み-mu
// モデル: BTC large vocabulary (jayg996/BTC-ISMIR19, MIT) のONNX版
//   ichinaski/chordwave-models onnx/btc_large.onnx (13,068,215 bytes, MIT表記)
//   https://huggingface.co/ichinaski/chordwave-models
// CQT特徴抽出: ChordWave (ichinaski/chordwave, MIT) src/ml/btcDsp.ts + fft.ts を
//   TypeScript型を外して移植・改変。librosa互換 log-CQT [T,144], 22050Hz mono,
//   hop 2048, fmin C1, 24 bins/octave, 正規化 (x-mean)/std 済み特徴を返す。
// 注意: BTCの重みはIsophonics等(CC BY-NC-SA)の学習データ由来で、重み自体の
//   ライセンスは不透明。個人利用・非商用の範囲で使うこと。
// 推論: onnxruntime-web (CDN) / モデルはHuggingFaceから直接取得（下記理由はREADME）。

export const BTC_MODEL_URL =
  "https://huggingface.co/ichinaski/chordwave-models/resolve/main/onnx/btc_large.onnx";
// 注意: 1.23.2に ort.web.min.mjs は存在しない（404）。正しくは ort.all.min.mjs
// （webgpu+wasm両対応）。curlで両CDNとも200確認済み（2026-12-16）。
const ORT_SOURCES = [
  "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.23.2/dist/",
  "https://unpkg.com/onnxruntime-web@1.23.2/dist/",
];

const SR = 22050, HOP = 2048, BINS = 144, BPO = 24, OCTAVES = 6;
const TIMESTEP = 108, CLASSES = 170, CHUNK_SAMPLES = 220500;
const F_MIN = 440 * Math.pow(2, (24 - 69) / 12);
const MEAN = -2.227987889736, STD = 1.719132939444;
export const FRAME_SEC = HOP / SR; // 約0.0929秒

// 170クラス語彙（musetric/chordmini-onnx config.json の chordVocab と同一順）
const ROOTS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const QUALS = ["min", "", "dim", "aug", "min6", "maj6", "min7", "minmaj7", "maj7", "7", "dim7", "hdim7", "sus2", "sus4"];
export const VOCAB = [];
for (const r of ROOTS) for (const q of QUALS) VOCAB.push(q ? `${r}:${q}` : r);
VOCAB.push("X", "N");

// BTC表記 → Walzer/表示用コード名。N/X（無音・不明）は null
const QUAL_MAP = {
  "": "", min: "m", dim: "dim", aug: "aug", min6: "m6", maj6: "6",
  min7: "m7", minmaj7: "m7", maj7: "maj7", "7": "7", // minmaj7はWalzer記法に無いためm7に寄せる
  dim7: "dim7", hdim7: "m7b5", sus2: "sus2", sus4: "sus4",
};
export function btcNameToChord(name) {
  if (name === "N" || name === "X") return null;
  const [root, q = ""] = name.split(":");
  return root + (QUAL_MAP[q] ?? "");
}

// --- FFT (ChordWave fft.ts Radix2FFT 移植) ---
class Radix2FFT {
  constructor(size) {
    this.size = size;
    const half = size >> 1;
    this.cosTable = new Float64Array(half);
    this.sinTable = new Float64Array(half);
    for (let i = 0; i < half; i++) {
      const a = (-2 * Math.PI * i) / size;
      this.cosTable[i] = Math.cos(a);
      this.sinTable[i] = Math.sin(a);
    }
    this.bitRev = new Uint32Array(size);
    const bits = Math.round(Math.log2(size));
    for (let i = 0; i < size; i++) {
      let x = i, y = 0;
      for (let b = 0; b < bits; b++) { y = (y << 1) | (x & 1); x >>>= 1; }
      this.bitRev[i] = y;
    }
  }
  forward(re, im) {
    const n = this.size, bitRev = this.bitRev;
    for (let i = 0; i < n; i++) {
      const j = bitRev[i];
      if (j > i) {
        [re[i], re[j]] = [re[j], re[i]];
        [im[i], im[j]] = [im[j], im[i]];
      }
    }
    const { cosTable, sinTable } = this;
    for (let len = 2; len <= n; len <<= 1) {
      const half = len >> 1, step = n / len;
      for (let i = 0; i < n; i += len) {
        let tw = 0;
        for (let j = 0; j < half; j++) {
          const wr = cosTable[tw], wi = sinTable[tw];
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
}

// --- CQTオクターブバンク (ChordWave btcDsp.ts getOctaveBanks 移植) ---
let cachedBanks = null;
function getOctaveBanks() {
  if (cachedBanks) return cachedBanks;
  const alpha = (Math.pow(2, 2 / BPO) - 1) / (Math.pow(2, 2 / BPO) + 1);
  const q = 1 / alpha;
  const banks = [];
  for (let oct = 0; oct < OCTAVES; oct++) {
    const freqs = [], lengths = [];
    let maxLen = 0;
    for (let k = 0; k < BPO; k++) {
      const f = F_MIN * Math.pow(2, (oct * BPO + k) / BPO);
      const len = (q * SR) / f;
      freqs.push(f); lengths.push(len);
      if (len > maxLen) maxLen = len;
    }
    const nFFT = 1 << Math.ceil(Math.log2(maxLen));
    const halfFFT = nFFT >> 1;
    const fft = new Radix2FFT(nFFT);
    const re = new Float64Array(nFFT), im = new Float64Array(nFFT);
    const filters = [];
    for (let k = 0; k < BPO; k++) {
      const len = lengths[k], freq = freqs[k];
      const startVal = Math.floor(-len / 2), endVal = Math.floor(len / 2);
      const n = Math.ceil(endVal - startVal);
      const omega = (2 * Math.PI * freq) / SR;
      const wRe = new Float64Array(n), wIm = new Float64Array(n);
      let l1 = 0;
      for (let i = 0; i < n; i++) {
        const hann = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n);
        const angle = (startVal + i) * omega;
        wRe[i] = hann * Math.cos(angle);
        wIm[i] = hann * Math.sin(angle);
        l1 += Math.hypot(wRe[i], wIm[i]);
      }
      const scale = l1 > 0 ? Math.sqrt(len) / (nFFT * l1) : 0;
      re.fill(0); im.fill(0);
      const padLeft = (nFFT - n) >> 1;
      for (let i = 0; i < n; i++) { re[padLeft + i] = wRe[i] * scale; im[padLeft + i] = wIm[i] * scale; }
      fft.forward(re, im);
      let peak2 = 0;
      for (let m = 0; m <= halfFFT; m++) peak2 = Math.max(peak2, re[m] ** 2 + im[m] ** 2);
      const thresh2 = peak2 * 1e-8, taps = [];
      for (let m = 0; m <= halfFFT; m++)
        if (re[m] ** 2 + im[m] ** 2 >= thresh2) taps.push({ bin: m, re: re[m], im: im[m] });
      filters.push(taps);
    }
    banks.push({ nFFT, fft, filters });
  }
  cachedBanks = banks;
  return banks;
}

// mono 22050Hz → 正規化済み log-CQT 特徴 [frameCount, 144]
// 曲全体（数分）でも処理できるよう、10秒チャンク単位で進める。
// 同期版はテスト用、async版はブラウザ用（チャンクごとに進捗表示＋UIへ譲る）。
function btcRanges(total) {
  const ranges = [];
  let pos = 0;
  while (total > pos + CHUNK_SAMPLES) { ranges.push([pos, pos + CHUNK_SAMPLES]); pos += CHUNK_SAMPLES; }
  if (pos < total || !ranges.length) ranges.push([pos, total]);
  return ranges;
}
function extractRangeInto(mono22k, rStart, rEnd, out, frameOffset, banks, re, im) {
  const chunkLen = rEnd - rStart;
  const chunkFrames = 1 + Math.floor(chunkLen / HOP);
  for (let oct = 0; oct < OCTAVES; oct++) {
    const bank = banks[oct], nFFT = bank.nFFT, halfFFT = nFFT >> 1;
    const binBase = oct * BPO;
    const reS = re.subarray(0, nFFT), imS = im.subarray(0, nFFT);
    for (let t = 0; t < chunkFrames; t++) {
      const center = t * HOP;
      const srcStart = center - halfFFT, srcEnd = center + halfFFT;
      const vStart = Math.max(0, srcStart), vEnd = Math.min(chunkLen, srcEnd);
      const dstStart = vStart - srcStart;
      reS.fill(0); imS.fill(0);
      for (let i = vStart; i < vEnd; i++) reS[dstStart + i - vStart] = mono22k[rStart + i];
      bank.fft.forward(reS, imS);
      const row = (frameOffset + t) * BINS + binBase;
      for (let k = 0; k < BPO; k++) {
        let sRe = 0, sIm = 0;
        for (const tap of bank.filters[k]) {
          sRe += tap.re * reS[tap.bin] - tap.im * imS[tap.bin];
          sIm += tap.re * imS[tap.bin] + tap.im * reS[tap.bin];
        }
        out[row + k] = (Math.log(Math.hypot(sRe, sIm) + 1e-6) - MEAN) / STD;
      }
    }
  }
  return chunkFrames;
}
export function extractBtcFeatures(mono22k) {
  const total = mono22k.length;
  if (!total) return { frameCount: 0, features: new Float32Array(0) };
  const ranges = btcRanges(total);
  const totalFrames = ranges.reduce((a, [s, e]) => a + 1 + Math.floor((e - s) / HOP), 0);
  const out = new Float32Array(totalFrames * BINS);
  const banks = getOctaveBanks();
  const maxFFT = banks[0].nFFT;
  const re = new Float64Array(maxFFT), im = new Float64Array(maxFFT);
  let frameOffset = 0;
  for (const [rStart, rEnd] of ranges)
    frameOffset += extractRangeInto(mono22k, rStart, rEnd, out, frameOffset, banks, re, im);
  return { frameCount: totalFrames, features: out };
}
export async function extractBtcFeaturesAsync(mono22k, onProgress) {
  const total = mono22k.length;
  if (!total) return { frameCount: 0, features: new Float32Array(0) };
  const ranges = btcRanges(total);
  const totalFrames = ranges.reduce((a, [s, e]) => a + 1 + Math.floor((e - s) / HOP), 0);
  const out = new Float32Array(totalFrames * BINS);
  const banks = getOctaveBanks();
  const maxFFT = banks[0].nFFT;
  const re = new Float64Array(maxFFT), im = new Float64Array(maxFFT);
  let frameOffset = 0;
  for (let i = 0; i < ranges.length; i++) {
    onProgress?.(`CQT特徴抽出中… ${i + 1}/${ranges.length} チャンク（${Math.round(((i + 1) / ranges.length) * 100)}%）`);
    frameOffset += extractRangeInto(mono22k, ranges[i][0], ranges[i][1], out, frameOffset, banks, re, im);
    await new Promise((r) => setTimeout(r, 0)); // 進捗表示とUI操作に譲る
  }
  return { frameCount: totalFrames, features: out };
}

// 確率 [frameCount,170] → フレームごとのクラス（9フレーム移動平均平滑化＋argmax）
export function decodeFrames(probs, frameCount) {
  const R = 4; // 9フレーム窓の移動平均（スライディング窓で O(T×170)）
  const idx = new Int16Array(frameCount), conf = new Float32Array(frameCount);
  const winSum = new Float64Array(CLASSES);
  let winA = 0, winB = -1; // 現在の窓 [winA, winB]
  for (let t = 0; t < frameCount; t++) {
    const a = Math.max(0, t - R), b = Math.min(frameCount - 1, t + R);
    while (winB < b) { winB++; for (let c = 0; c < CLASSES; c++) winSum[c] += probs[winB * CLASSES + c]; }
    while (winA < a) { for (let c = 0; c < CLASSES; c++) winSum[c] -= probs[winA * CLASSES + c]; winA++; }
    const n = b - a + 1;
    let best = -1, bi = 0;
    for (let c = 0; c < CLASSES; c++) {
      const v = winSum[c] / n;
      if (v > best) { best = v; bi = c; }
    }
    idx[t] = bi; conf[t] = best;
  }
  return { idx, conf };
}

// フレーム列 → 半小節ごとの多数決 bars [[前半,後半],...]（既存analyzeChordsと同形式）
export function framesToBars(idx, conf, bpm, maxBars = Infinity) {
  const barSec = (60 / bpm) * 4;
  const durSec = idx.length * FRAME_SEC;
  // 一曲通して出す（小節数制限なし）。末尾が半小節以上残れば部分小節として拾い、
  // 1小節に満たない短い音声でも0件にせず1小節扱う。
  const fullBars = Math.floor(durSec / barSec);
  const totalBars = Math.min(maxBars,
    Math.max(1, fullBars + (durSec - fullBars * barSec > barSec / 2 ? 1 : 0)));
  const bars = [], scores = [];
  let last = "C";
  for (let b = 0; b < totalBars; b++) {
    const bar = [];
    for (let half = 0; half < 2; half++) {
      const t0 = b * barSec + (half * barSec) / 2 + 0.1;
      const t1 = b * barSec + ((half + 1) * barSec) / 2 - 0.05;
      const votes = new Map();
      for (let t = Math.floor(t0 / FRAME_SEC); t < Math.min(idx.length, t1 / FRAME_SEC); t++) {
        const name = btcNameToChord(VOCAB[idx[t]]);
        if (!name) continue;
        votes.set(name, (votes.get(name) ?? 0) + conf[t]);
      }
      let best = null, bv = -1;
      for (const [name, v] of votes) if (v > bv) { bv = v; best = name; }
      if (best) { last = best; scores.push(bv); }
      bar.push(best ?? last);
    }
    bars.push(bar);
  }
  return { bars, meanScore: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0 };
}

let sessionPromise = null;
async function loadSession(onProgress) {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      onProgress?.("BTCモデル取得中…（約13MB、初回のみ）");
      let ort = null, lastErr = null;
      for (const dir of ORT_SOURCES) {
        try {
          ort = await import(/* @vite-ignore */ dir + "ort.all.min.mjs");
          ort.env.wasm.wasmPaths = dir;
          break;
        } catch (e) { lastErr = e; }
      }
      if (!ort) throw new Error(`onnxruntime-web読み込み失敗: ${lastErr?.message ?? lastErr}`);
      const res = await fetch(BTC_MODEL_URL);
      if (!res.ok) throw new Error(`モデル取得失敗 HTTP ${res.status}`);
      const bytes = new Uint8Array(await res.arrayBuffer());
      onProgress?.("BTCモデル読み込み中…");
      let session;
      try {
        session = await ort.InferenceSession.create(bytes, { executionProviders: ["webgpu"] });
      } catch {
        session = await ort.InferenceSession.create(bytes, { executionProviders: ["wasm"] });
      }
      return { ort, session };
    })().catch((e) => { sessionPromise = null; throw e; });
  }
  return sessionPromise;
}

// mono 22050Hz → { bars, meanScore, segments:[{start,end,chord}] }
// 失敗時は例外（呼び出し側でテンプレート方式へフォールバック）
export async function analyzeBtc(mono22k, bpm, onProgress) {
  const { ort, session } = await loadSession(onProgress);
  const { frameCount, features } = await extractBtcFeaturesAsync(mono22k, onProgress);
  if (!frameCount) throw new Error("音声が短すぎます");
  const stride = TIMESTEP / 2, padQ = TIMESTEP / 4;
  const probs = new Float32Array(frameCount * CLASSES);
  const starts = [];
  for (let s = 0; s < frameCount; s += stride) { starts.push(s); if (s + TIMESTEP >= frameCount) break; }
  const chunk = new Float32Array(TIMESTEP * BINS);
  for (let i = 0; i < starts.length; i++) {
    const s = starts[i];
    onProgress?.(`BTC推論中… ${i + 1}/${starts.length}（${Math.round(((i + 1) / starts.length) * 100)}%）`);
    chunk.fill(0);
    const valid = Math.min(TIMESTEP, frameCount - s);
    chunk.set(features.subarray(s * BINS, (s + valid) * BINS));
    const tensor = new ort.Tensor("float32", chunk, [1, TIMESTEP, BINS]);
    const results = await session.run({ features: tensor });
    const out = results.probs.data;
    const keepStart = i === 0 ? 0 : padQ;
    const keepEnd = i === starts.length - 1 ? valid : Math.min(valid, TIMESTEP - padQ);
    for (let f = keepStart; f < keepEnd; f++)
      probs.set(out.subarray(f * CLASSES, (f + 1) * CLASSES), (s + f) * CLASSES);
  }
  const { idx, conf } = decodeFrames(probs, frameCount);
  const { bars, meanScore } = framesToBars(idx, conf, bpm);
  const segments = [];
  for (let t = 0; t < frameCount; t++) {
    const chord = btcNameToChord(VOCAB[idx[t]]) ?? "N";
    const lastSeg = segments[segments.length - 1];
    if (lastSeg && lastSeg.chord === chord) lastSeg.end = (t + 1) * FRAME_SEC;
    else segments.push({ start: t * FRAME_SEC, end: (t + 1) * FRAME_SEC, chord });
  }
  return { bars, meanScore, segments };
}
