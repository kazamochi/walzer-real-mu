// 音声ファイルからコード進行を推定する自前解析-mu
// 手法: STFT → クロマ特徴（12音）→ コードテンプレート照合（maj/m/7/m7/maj7）
// 限界: 転回形・分数コード・テンションは判別しない。ドラム/ベースが強い曲では精度が落ちる。
const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const QUALITIES = [
  ["", [0, 4, 7]], ["m", [0, 3, 7]], ["7", [0, 4, 7, 10]],
  ["m7", [0, 3, 7, 10]], ["maj7", [0, 4, 7, 11]],
];
const TEMPLATES = [];
for (let r = 0; r < 12; r++) for (const [q, ivs] of QUALITIES) {
  // 非コード音に負の重み（倍音で生じる7th誤検出を抑える）、7th系は事前ペナルティ
  const t = new Float64Array(12).fill(-0.45);
  for (const iv of ivs) t[(r + iv) % 12] = iv === 0 ? 1.3 : 1;
  const n = Math.hypot(...t);
  TEMPLATES.push({ name: NAMES[r] + q, root: r, prior: ivs.length > 3 ? 0.04 : 0, t: t.map((v) => v / n) });
}

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cwr = 1, cwi = 0;
      for (let k = 0; k < len / 2; k++) {
        const ur = re[i + k], ui = im[i + k];
        const vr = re[i + k + len / 2] * cwr - im[i + k + len / 2] * cwi;
        const vi = re[i + k + len / 2] * cwi + im[i + k + len / 2] * cwr;
        re[i + k] = ur + vr; im[i + k] = ui + vi;
        re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
        [cwr, cwi] = [cwr * wr - cwi * wi, cwr * wi + cwi * wr];
      }
    }
  }
}

// samples: Float32Array mono, sr: sampleRate
export function chromagram(samples, sr) {
  const N = 4096, hop = 1024;
  const win = new Float64Array(N);
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1));
  const pcOf = new Int8Array(N / 2 + 1).fill(-1);
  for (let i = 0; i <= N / 2; i++) {
    const f = (i * sr) / N;
    if (f > 65 && f < 2500) pcOf[i] = ((Math.round(69 + 12 * Math.log2(f / 440)) % 12) + 12) % 12;
  }
  const frames = [];
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let s = 0; s + N <= samples.length; s += hop) {
    for (let i = 0; i < N; i++) { re[i] = samples[s + i] * win[i]; im[i] = 0; }
    fft(re, im);
    const c = new Float64Array(12), bass = new Float64Array(12);
    const mags = new Float64Array(N / 2 + 1);
    for (let i = 0; i <= N / 2; i++) mags[i] = Math.hypot(re[i], im[i]);
    for (let i = 2; i < N / 2 - 1; i++) {
      if (pcOf[i] < 0) continue;
      if (!(mags[i] >= mags[i - 1] && mags[i] >= mags[i + 1])) continue; // スペクトルピークのみ（HPCP的）
      const f = (i * sr) / N, w = Math.sqrt(mags[i]);
      c[pcOf[i]] += w;
      if (f < 250) bass[pcOf[i]] += w; // ベース帯域を分離
    }
    frames.push({ c, bass });
  }
  return { frames, hopSec: hop / sr };
}

export function estimateBpm(samples, sr) {
  // オンセット包絡（エネルギー差分）の自己相関で 60〜180 BPM を探す
  const hop = 512, env = [];
  let prev = 0;
  for (let s = 0; s + hop <= samples.length; s += hop) {
    let e = 0;
    for (let i = 0; i < hop; i++) e += samples[s + i] ** 2;
    env.push(Math.max(0, e - prev)); prev = e;
  }
  const fps = sr / hop;
  let best = { bpm: 112, score: -1 };
  for (let bpm = 60; bpm <= 180; bpm += 0.5) {
    const lag = Math.round((60 / bpm) * fps);
    let score = 0;
    for (let i = 0; i + lag < env.length; i++) score += env[i] * env[i + lag];
    const w = bpm >= 85 && bpm <= 170 ? 1 : 0.72; // 半分/倍テンポの誤検出を抑える
    if (score * w > best.score) best = { bpm, score: score * w };
  }
  return Math.round(best.bpm);
}

export function chordScores(chroma, bassPc = -1) {
  const mean = chroma.reduce((a, b) => a + b, 0) / 12;
  const c = chroma.map((v) => v - mean); // 平均除去で全体の底上げを消す
  const n = Math.hypot(...c) || 1;
  return TEMPLATES.map(({ name, root, prior, t }) => {
    let s = -prior;
    for (let i = 0; i < 12; i++) s += (c[i] / n) * t[i];
    if (bassPc >= 0 && root === bassPc) s += 0.08; // ベース音＝ルートの手がかり
    return { name, score: s };
  });
}
function bestChord(chroma, bassPc = -1) {
  return chordScores(chroma, bassPc).reduce((a, b) => (b.score > a.score ? b : a));
}

// 半小節ごとにコード推定。戻り値 bars: [[前半, 後半], ...], key推定, 平均スコア
export function analyzeChords(samples, sr, bpm, maxBars = Infinity) {
  const { frames, hopSec } = chromagram(samples, sr);
  const barSec = (60 / bpm) * 4;
  // 一曲通して出す（小節数制限なし）。末尾が半小節以上残れば部分小節として拾い、
  // 1小節に満たない短い音声でも0件にせず1小節扱う。
  const durSec = samples.length / sr;
  const fullBars = Math.floor(durSec / barSec);
  const totalBars = Math.min(maxBars,
    Math.max(1, fullBars + (durSec - fullBars * barSec > barSec / 2 ? 1 : 0)));
  const totalChroma = new Float64Array(12);
  const segs = []; // 半小節ごとの全コードスコア
  for (let b = 0; b < totalBars; b++) for (let half = 0; half < 2; half++) {
    const t0 = b * barSec + half * barSec / 2 + 0.12;
    const t1 = b * barSec + (half + 1) * barSec / 2 - 0.08;
    const acc = new Float64Array(12), bacc = new Float64Array(12);
    let cnt = 0;
    const i0 = Math.max(0, Math.ceil(t0 / hopSec));
    const i1 = Math.min(frames.length, Math.ceil(t1 / hopSec));
    for (let i = i0; i < i1; i++) {
      const { c, bass } = frames[i];
      for (let k = 0; k < 12; k++) { acc[k] += c[k]; bacc[k] += bass[k]; }
      cnt++;
    }
    if (!cnt) { segs.push(null); continue; }
    for (let k = 0; k < 12; k++) totalChroma[k] += acc[k];
    const bassPc = bacc.indexOf(Math.max(...bacc));
    segs.push(chordScores(acc, bassPc));
  }
  // Viterbi平滑化: コード遷移にペナルティ（ちらつき抑制）
  const TRANS = 0.06, K = TEMPLATES.length;
  let dp = new Float64Array(K).fill(0); const back = [];
  segs.forEach((seg, si) => {
    const ndp = new Float64Array(K), bk = new Int16Array(K);
    for (let j = 0; j < K; j++) {
      let best = -1e9, arg = j;
      for (let i = 0; i < K; i++) {
        const v = dp[i] - (si && i !== j ? TRANS : 0);
        if (v > best) { best = v; arg = i; }
      }
      ndp[j] = best + (seg ? seg[j].score : 0); bk[j] = arg;
    }
    dp = ndp; back.push(bk);
  });
  const path = new Array(segs.length);
  let cur = dp.indexOf(Math.max(...dp));
  for (let si = segs.length - 1; si >= 0; si--) { path[si] = cur; cur = back[si][cur]; }
  const bars = [], scores = [];
  for (let b = 0; b < totalBars; b++) {
    const bar = [];
    for (let half = 0; half < 2; half++) {
      const si = b * 2 + half;
      bar.push(TEMPLATES[path[si]].name);
      if (segs[si]) scores.push(segs[si][path[si]].score);
    }
    bars.push(bar);
  }
  // キー推定: 全体クロマと長調/短調スケールの相関
  let key = "C major", ks = -1;
  for (let r = 0; r < 12; r++) for (const [mode, ivs] of [["major", [0,2,4,5,7,9,11]], ["minor", [0,2,3,5,7,8,10]]]) {
    let s = 0; for (const iv of ivs) s += totalChroma[(r + iv) % 12];
    if (s > ks) { ks = s; key = `${NAMES[r]} ${mode}`; }
  }
  return { bars, key, meanScore: scores.reduce((a, b) => a + b, 0) / (scores.length || 1) };
}

// ファイル先頭バイトからコンテナ/コーデックを判定（エラー原因表示用）
// m4aは中身がAACならChromeでデコード可、ALAC（Appleロスレス）は不可。
export function detectAudioCodec(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const ascii = (o, n) => String.fromCharCode(...u8.subarray(o, o + n));
  if (u8.length >= 12 && ascii(4, 4) === "ftyp") {
    // MP4系: moov>trak>mdia>minf>stbl>stsd の最初のエントリ種別を読む
    const findBox = (start, end, type) => {
      let o = start;
      while (o + 8 <= end && o + 8 <= u8.length) {
        let size = (u8[o] << 24) | (u8[o + 1] << 16) | (u8[o + 2] << 8) | u8[o + 3];
        const t = ascii(o + 4, 4);
        if (size === 1) size = Number(BigInt(u8[o + 8]) << 56n | BigInt(u8[o + 9]) << 48n |
          BigInt(u8[o + 10]) << 40n | BigInt(u8[o + 11]) << 32n | BigInt(u8[o + 12]) << 24n |
          BigInt(u8[o + 13]) << 16n | BigInt(u8[o + 14]) << 8n | BigInt(u8[o + 15]));
        if (size === 0) size = end - o;
        if (size < 8) break;
        if (t === type) return [o + 8, Math.min(o + size, end)];
        o += size;
      }
      return null;
    };
    let range = [0, u8.length], codec = null;
    for (const type of ["moov", "trak", "mdia", "minf", "stbl", "stsd"]) {
      range = range && findBox(range[0], range[1], type);
      if (!range) break;
    }
    // stsd: version/flags(4) + entry_count(4) + entry_size(4) + entry_type(4)
    if (range && range[0] + 16 <= u8.length) codec = ascii(range[0] + 12, 4);
    const brand = ascii(8, 4).trim();
    const label = codec === "mp4a" ? "m4a（AAC）"
      : codec === "alac" ? "m4a（ALAC＝Appleロスレス）"
      : `MP4系（brand=${brand}, codec=${codec ?? "不明"}）`;
    return { container: "mp4", codec, brand, label };
  }
  if (u8.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 4) === "WAVE")
    return { container: "wav", codec: "pcm", label: "wav" };
  if (u8.length >= 3 && (ascii(0, 3) === "ID3" || (u8[0] === 0xff && (u8[1] & 0xe0) === 0xe0)))
    return { container: "mp3", codec: "mp3", label: "mp3" };
  if (u8.length >= 4 && ascii(0, 4) === "OggS")
    return { container: "ogg", codec: null, label: "ogg" };
  if (u8.length >= 4 && ascii(0, 4) === "fLaC")
    return { container: "flac", codec: "flac", label: "flac" };
  return { container: "unknown", codec: null, label: "不明な形式" };
}

// コード進行テキストの貼り付け解析
// 対応: | Am7 Dm7 | G7 Cmaj7 | 形式 / ChordTubeコピペ（小節番号付き、セクション見出し行は無視）
export function parseChordText(text) {
  const CHORD = /^[A-G](?:#|b)?(?:maj7|M7|m7b5|m7|m|dim7|dim|aug|sus4|sus2|add9|69|6|7|9|11|13)?(?:\([^)]*\))?(?:\/[A-G](?:#|b)?)?$/;
  const bars = [];
  const clean = (tok) => tok.replace(/M7/g, "maj7").replace(/\([^)]*\)/g, "").replace(/69$/, "6");
  if (text.includes("|")) {
    for (const part of text.split("|")) {
      const toks = part.trim().split(/[\s　]+/).filter(Boolean).map(clean).filter((t) => CHORD.test(t));
      if (toks.length) bars.push(toks.slice(0, 4));
    }
  } else {
    for (const line of text.split(/\n/)) {
      // ChordTube形式: 先頭の小節番号を落とし、コードだけ拾う。見出し行はコードが無いので自然に落ちる
      const toks = line.replace(/^\s*\d+/, "").trim().split(/[\s　]+/).filter(Boolean)
        .map(clean).filter((t) => CHORD.test(t));
      if (toks.length) bars.push(toks.slice(0, 4));
    }
  }
  return bars;
}

// コード進行をテキスト書き出し（2026-12-20）。parseChordText で読み戻せる
// 形式（| Am7 Dm7 | ... |、4小節ごと改行、セクションは # [名前] 行）。
// 注意: N.C.（休符）小節は読み戻し側が拾えないため、再取り込みでは消える。
export function formatChordText(bars, { bpm = null, sections = null } = {}) {
  const list = (Array.isArray(bars) ? bars : []).filter((b) => Array.isArray(b) && b.length);
  const lines = [`# Walzer chord chart${bpm ? ` BPM=${Math.round(bpm)}` : ""} bars=${list.length}`];
  let row = [];
  const flush = () => { if (row.length) { lines.push(row.join(" ")); row = []; } };
  list.forEach((bar, i) => {
    const label = sections?.[i] ? String(sections[i]).replace(/[\[\]\n\r]/g, "").trim() : "";
    if (label) { flush(); lines.push(`# [${label}]`); }
    row.push(`| ${bar.join(" ")} |`);
    if (row.length >= 4) flush();
  });
  flush();
  return lines.join("\n") + "\n";
}
