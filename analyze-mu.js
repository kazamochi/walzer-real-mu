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
  const t = new Float64Array(12);
  for (const iv of ivs) t[(r + iv) % 12] = iv === 0 ? 1.2 : 1;
  const n = Math.hypot(...t);
  TEMPLATES.push({ name: NAMES[r] + q, t: t.map((v) => v / n) });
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
    const c = new Float64Array(12);
    for (let i = 0; i <= N / 2; i++) {
      if (pcOf[i] < 0) continue;
      const mag = Math.hypot(re[i], im[i]);
      c[pcOf[i]] += Math.log1p(mag * 8);
    }
    frames.push(c);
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

function bestChord(chroma) {
  const n = Math.hypot(...chroma) || 1;
  let best = { name: "C", score: -1 };
  for (const { name, t } of TEMPLATES) {
    let s = 0;
    for (let i = 0; i < 12; i++) s += (chroma[i] / n) * t[i];
    if (s > best.score) best = { name, score: s };
  }
  return best;
}

// 半小節ごとにコード推定。戻り値 bars: [[前半, 後半], ...], key推定, 平均スコア
export function analyzeChords(samples, sr, bpm, maxBars = 32) {
  const { frames, hopSec } = chromagram(samples, sr);
  const barSec = (60 / bpm) * 4;
  const totalBars = Math.min(maxBars, Math.floor((samples.length / sr) / barSec));
  const bars = [], scores = [];
  const totalChroma = new Float64Array(12);
  for (let b = 0; b < totalBars; b++) {
    const bar = [];
    for (let half = 0; half < 2; half++) {
      const t0 = b * barSec + half * barSec / 2 + 0.12;
      const t1 = b * barSec + (half + 1) * barSec / 2 - 0.08;
      const acc = new Float64Array(12);
      let cnt = 0;
      frames.forEach((c, i) => {
        const t = i * hopSec;
        if (t >= t0 && t < t1) { for (let k = 0; k < 12; k++) acc[k] += c[k]; cnt++; }
      });
      if (!cnt) { bar.push(bar[0] ?? "C"); continue; }
      for (let k = 0; k < 12; k++) totalChroma[k] += acc[k];
      const { name, score } = bestChord(acc);
      bar.push(name); scores.push(score);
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
