// Walzer試作のシンセ・フォールバック再生-mu
//
// 背景（2026-12-16）:
//  mochiのChromeでは AudioWorklet addModule が6秒でタイムアウトし、
//  本物エンジン（walzerjs）が起動しない。デフォルト曲は事前描画mp3で
//  代替できたが、解析・取り込み後の進行にはmp3が無く、エラー表示で
//  止まっていた。
//  ここでは WebAudio の Oscillator + ノイズだけで、取り込んだ進行を
//  その場で鳴らす簡易シンセ再生を用意する。食い（4拍目末尾で次コード
//  先取り）・裏打ちスネア／スタブ・小節カード同期はエンジン版と同じ
//  タイミングで再現する。音色は本物エンジンとは別物（簡易シンセ）。

import { drumPatternEvents, normalizeMixer, mixerGain, normalizeFx, normalizeSwing } from "./daw-mu.js";
import { melodyEvents } from "./melody-mu.js";
import {
  countInClicks, normalizeLoopRange, loopNextBar, loopStartBar,
  normalizeTempoMap, bpmForBar, secPerBarAt, barStartSecs, posToBarPhase, barPhaseToPos,
} from "./arrange-mu.js";

const ROOT_PC = {
  C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5,
  "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11,
};

// コードクオリティ → ルートからの半音インターバル
// BTC語彙（""/m/dim/aug/m6/6/m7/maj7/7/dim7/m7b5/sus2/sus4）と
// テキスト取り込み（add9/9/11/13/分数コード等）の両方をカバーする。
const QUALITY_INTERVALS = {
  "": [0, 4, 7], maj: [0, 4, 7], M: [0, 4, 7],
  m: [0, 3, 7], min: [0, 3, 7],
  dim: [0, 3, 6], aug: [0, 4, 8],
  sus4: [0, 5, 7], sus: [0, 5, 7], sus2: [0, 2, 7],
  "5": [0, 7],
  "6": [0, 4, 7, 9], m6: [0, 3, 7, 9], "69": [0, 4, 7, 9, 14],
  "7": [0, 4, 7, 10], maj7: [0, 4, 7, 11], M7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10], mmaj7: [0, 3, 7, 11], mM7: [0, 3, 7, 11],
  dim7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10], hdim7: [0, 3, 6, 10],
  "7sus4": [0, 5, 7, 10],
  add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14],
  "9": [0, 4, 7, 10, 14], maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14],
  "11": [0, 7, 10, 14, 17], m11: [0, 3, 7, 10, 14, 17],
  "13": [0, 4, 7, 10, 14, 21],
  "7b9": [0, 4, 7, 10, 13], "7#9": [0, 4, 7, 10, 15],
  "7b5": [0, 4, 6, 10], "7#5": [0, 4, 8, 10],
};

// コード名 → { rootPc, intervals, bassPc }。休符（N.C.等）は null。
// 未知のクオリティでも例外を投げず、三和音に寄せる。
export function parseChordName(name) {
  const s = String(name ?? "").trim();
  if (!s || /^(n\.?c\.?|n|-|—|–)$/i.test(s)) return null;
  const m = s.match(/^([A-G](?:#|b)?)(.*)$/);
  if (!m) return null;
  const rootPc = ROOT_PC[m[1]];
  if (rootPc === undefined) return null;
  let rest = m[2].replace(/\([^)]*\)/g, "").replace(/△7/g, "maj7").replace(/△/g, "");
  let bassPc = rootPc;
  const slash = rest.indexOf("/");
  if (slash >= 0) {
    const bassName = rest.slice(slash + 1).trim();
    if (ROOT_PC[bassName] !== undefined) bassPc = ROOT_PC[bassName];
    rest = rest.slice(0, slash);
  }
  const quality = rest.trim();
  let intervals = QUALITY_INTERVALS[quality];
  if (!intervals) {
    // 未知クオリティ: m始まり（maj除く）はマイナー、それ以外はメジャー三和音
    intervals = /^m(?!aj)/.test(quality) ? [0, 3, 7] : [0, 4, 7];
  }
  return { rootPc, intervals, bassPc };
}

const midiToFreq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

// ボイシング（2026-12-21）: close=従来 / open=2番目の音を1オクターブ上げて
// 広げる / low=全体を1オクターブ下げて低音寄せ。簡易シンセとMIDIに反映
// （本物エンジン再生には未反映）。
export const VOICINGS = [
  ["close", "クローズ（従来）"],
  ["open", "オープン（広げる）"],
  ["low", "低音寄せ"],
];
export const normalizeVoicing = (v) =>
  (VOICINGS.some(([id]) => id === v) ? v : "close");

// コード名 → 鳴らすMIDIノート配列（ルートを55〜66付近に置く）
export function chordMidis(name, voicing = "close") {
  const p = parseChordName(name);
  if (!p) return [];
  let rootMidi = 55 + ((p.rootPc - 7 + 12) % 12); // G3=55 を下限に
  const maxIv = Math.max(...p.intervals);
  if (rootMidi + maxIv > 79) rootMidi -= 12;
  let notes = p.intervals.map((iv) => rootMidi + iv);
  const v = normalizeVoicing(voicing);
  if (v === "low") notes = notes.map((m) => m - 12);
  else if (v === "open" && notes.length >= 3) {
    notes = [...notes];
    notes[1] += 12;
    notes.sort((a, b) => a - b);
    // 上がりすぎたら全体を下げる（79を超えない）
    if (notes[notes.length - 1] > 84) notes = notes.map((m) => m - 12);
  }
  return [...new Set(notes)];
}

// コード名 → ベースのMIDIノート（分数コードは分母音）。休符は null。
export function bassMidi(name) {
  const p = parseChordName(name);
  if (!p) return null;
  let midi = 36 + p.bassPc; // C2=36
  if (midi > 44) midi -= 12;
  return midi;
}

// 1小節分のイベント列（拍単位）。エンジン版 makeSongFromBars と同じ配置:
//  キーズ: コード区切り＋4拍目末尾（3.75拍）で次小節頭コードを食い
//  ベース: 0 / 0.75 / 1.5 / 2 / 2.75拍、食いは3.75拍で次ルート
//  ドラム: キック0・1.75・2.5 / 裏打ちスネア1・3・3.75 / ハット8分（3.5オープン）
//  スタブ: 8分の裏 0.5・1.5・2.5（現コード）・3.5（次コード）※強度0.5以上で鳴らす
export function barEvents(bars, barIdx, kui = true, drumPattern = null, swing = 0, nextBarIdx = null) {
  const n = bars.length;
  const b = bars[((barIdx % n) + n) % n].length ? bars[((barIdx % n) + n) % n] : ["C"];
  const nextIdx = nextBarIdx == null ? barIdx + 1 : nextBarIdx;
  const next = bars[((nextIdx % n) + n) % n][0] ?? "C";
  const ev = [];
  const chordEv = (beat, chord, durBeats) => ev.push({ beat, type: "chord", chord, durBeats });

  // 食いは判別結果に基づく演出（全小節強制ではない）。kui=false の小節は
  // 最後のコードを小節頭まで伸ばし、次コードの先取りをしない。
  const tail = kui ? 0.75 : 1;
  if (b.length >= 4) {
    chordEv(0, b[0], 1); chordEv(1, b[1], 1); chordEv(2, b[2], 1); chordEv(3, b[3], tail);
  } else if (b.length === 3) {
    chordEv(0, b[0], 2); chordEv(2, b[1], 1); chordEv(3, b[2], tail);
  } else if (b.length === 2) {
    chordEv(0, b[0], 2); chordEv(2, b[1], kui ? 1.75 : 2);
  } else {
    chordEv(0, b[0], 2); chordEv(2, b[0], kui ? 1.75 : 2);
  }
  if (kui) chordEv(3.75, next, 0.25); // 食い

  const a = b[0];
  const c = b[Math.min(1, b.length - 1)];
  for (const [beat, chord] of [[0, a], [0.75, a], [1.5, a], [2, c], [2.75, c], ...(kui ? [[3.75, next]] : [])]) {
    ev.push({ beat, type: "bass", chord, durBeats: 0.24 });
  }
  // ドラムは編集可能な16ステップパターン（既定は従来配置と完全一致）
  for (const e of drumPatternEvents(drumPattern)) ev.push(e);
  for (const [beat, chord] of [[0.5, a], [1.5, a], [2.5, c], [3.5, kui ? next : c]]) {
    ev.push({ beat, type: "stab", chord, durBeats: 0.2 });
  }
  // スウィング: 8分裏（x.5拍）のドラム/スタブ/ベースを遅らせる。
  // コードチェンジと食い（3.75拍）は動かさない（進行の骨格を崩さない）。
  const delay = normalizeSwing(swing) / 6; // 最大で三連符の裏（2/3拍）まで
  if (delay > 0) {
    for (const e of ev) {
      const frac = e.beat - Math.floor(e.beat);
      if (e.type !== "chord" && Math.abs(frac - 0.5) < 1e-9) e.beat += delay;
    }
  }
  return ev.sort((x, y) => x.beat - y.beat);
}

const INSTRUMENT_WAVE = {
  keys: "triangle", piano: "triangle", pad: "sawtooth",
  sawtooth: "sawtooth", square: "square", triangle: "triangle", sine: "sine",
};

// 簡易シンセ再生。getState: () => ({ bars, bpm, intensity, instrument })
export function createSynthPlayer(ctx, getState) {
  const master = ctx.createGain();
  master.gain.value = 0.9;
  // エフェクト（簡易シンセのみ）: 生成IRリバーブ＋付点8分ディレイ。
  // どちらもマスターからのセンドで、量0なら実質バイパス。
  let reverbGain = null, delayGain = null, delayNode = null;
  if (typeof ctx.createConvolver === "function" && typeof ctx.createBuffer === "function") {
    const irLen = Math.floor(ctx.sampleRate * 1.8);
    const ir = ctx.createBuffer(2, irLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < irLen; i++)
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 2.4);
    }
    const conv = ctx.createConvolver();
    conv.buffer = ir;
    reverbGain = ctx.createGain();
    master.connect(conv); conv.connect(reverbGain);
  }
  if (typeof ctx.createDelay === "function") {
    delayNode = ctx.createDelay(2);
    const fb = ctx.createGain(); fb.gain.value = 0.35;
    const damp = ctx.createBiquadFilter();
    damp.type = "lowpass"; damp.frequency.value = 2800;
    delayGain = ctx.createGain();
    master.connect(delayNode);
    delayNode.connect(damp); damp.connect(fb); fb.connect(delayNode);
    delayNode.connect(delayGain);
  }
  function applyFx() {
    const fx = normalizeFx(getState().fx);
    if (reverbGain) reverbGain.gain.value = fx.reverb * 0.55;
    if (delayGain) delayGain.gain.value = fx.delay * 0.4;
    if (delayNode) delayNode.delayTime.value = (60 / getState().bpm) * 0.75; // 付点8分
  }
  // トラック別ミキサー（音量/パン/ミュート/ソロ）。再生中も次に鳴る音から反映。
  const trackBus = {};
  for (const id of ["melody", "chord", "bass", "drums", "stab"]) {
    const g = ctx.createGain();
    let head = g;
    if (typeof ctx.createStereoPanner === "function") {
      const pan = ctx.createStereoPanner();
      g.connect(pan); pan.connect(master);
      trackBus[id] = { gain: g, pan };
    } else { g.connect(master); trackBus[id] = { gain: g, pan: null }; }
  }
  function applyMixer() {
    const mixer = normalizeMixer(getState().mixer);
    for (const id of Object.keys(trackBus)) {
      trackBus[id].gain.gain.value = mixerGain(mixer, id);
      if (trackBus[id].pan) trackBus[id].pan.pan.value = mixer[id].pan;
    }
  }
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  master.connect(analyser);
  if (reverbGain) reverbGain.connect(analyser);
  if (delayGain) delayGain.connect(analyser);
  analyser.connect(ctx.destination);

  // ノイズバッファ（スネア／ハット用）
  const noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
  const nd = noiseBuf.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

  let timer = null;
  let clock = null; // { ctxStart, posStart } posStart=ループ内位置でなく通算秒
  let nextBarIdx = 0; // 次にスケジュールする曲内小節（A-Bループで折り返す）
  let nextBarTime = 0;
  let loopCount = 0;
  let timeline = []; // ライブ再生の小節開始時刻 [{bar, start, spBar, loops}]
  let liveMode = false;
  const active = new Set();

  // テンポマップ: 小節ごとのBPM上書き（getState().tempoMap、null可）
  const tempoMap = () => normalizeTempoMap(getState().tempoMap, getState().bars.length);
  const bpmAt = (barIdx) => {
    const n = getState().bars.length;
    return bpmForBar(tempoMap(), ((barIdx % n) + n) % n, getState().bpm);
  };
  const secPerBeat = (barIdx = null) =>
    60 / (barIdx == null ? getState().bpm : bpmAt(barIdx));
  const secPerBar = (barIdx = null) => barIdx == null
    ? secPerBeat() * 4
    : secPerBarAt(tempoMap(), ((barIdx % getState().bars.length) + getState().bars.length)
        % getState().bars.length, getState().bpm);
  const loopSec = () => barStartSecs(tempoMap(), getState().bpm, getState().bars.length).totalSec;

  function track(node) {
    active.add(node);
    node.onended = () => active.delete(node);
  }

  function envGain(t, peak, dur, attack = 0.01, sustainRatio = 0.55, trackId = "chord") {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(Math.max(peak * sustainRatio, 0.0001), t + Math.min(dur * 0.7, dur));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(trackBus[trackId]?.gain ?? master);
    return g;
  }

  function chordVoice(chord, t, durSec, peak, trackId = "chord") {
    const midis = chordMidis(chord, getState().voicing);
    if (!midis.length) return;
    const { instrument } = getState();
    const wave = INSTRUMENT_WAVE[instrument] ?? "triangle";
    const attack = instrument === "pad" ? Math.min(0.25, durSec * 0.4) : 0.01;
    let dest = envGain(t, peak, durSec, attack, instrument === "piano" ? 0.25 : 0.55, trackId);
    if (wave === "sawtooth" || wave === "square") {
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = wave === "sawtooth" ? 2200 : 1600;
      f.connect(dest);
      dest = f;
    }
    for (const midi of midis) {
      const osc = ctx.createOscillator();
      osc.type = wave;
      osc.frequency.value = midiToFreq(midi);
      osc.connect(dest);
      osc.start(t);
      osc.stop(t + durSec + 0.05);
      track(osc);
    }
  }

  function bassVoice(chord, t, durSec) {
    const midi = bassMidi(chord);
    if (midi === null) return;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = midiToFreq(midi);
    osc.connect(envGain(t, 0.32, durSec, 0.008, 0.4, "bass"));
    osc.start(t);
    osc.stop(t + durSec + 0.05);
    track(osc);
  }

  function kick(t, accent = false) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.11);
    osc.connect(envGain(t, accent ? 0.72 : 0.55, 0.14, 0.003, 0.1, "drums"));
    osc.start(t);
    osc.stop(t + 0.2);
    track(osc);
  }

  function noise(t, dur, peak, filterType, freq) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = filterType;
    f.frequency.value = freq;
    src.connect(f);
    f.connect(envGain(t, peak, dur, 0.002, 0.15, "drums"));
    src.start(t, Math.random() * 0.2);
    src.stop(t + dur + 0.05);
    track(src);
  }

  // メトロノーム／カウントインのクリック（1拍目は高く強く）
  function clickVoice(t, accent) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = accent ? 1568 : 1046;
    osc.connect(envGain(t, accent ? 0.22 : 0.13, 0.07, 0.002, 0.1, "drums"));
    osc.start(t);
    osc.stop(t + 0.12);
    track(osc);
  }

  function melodyVoice(midi, t, durSec) {
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = midiToFreq(midi);
    osc.connect(envGain(t, 0.2, durSec, 0.008, 0.45, "melody"));
    osc.start(t);
    osc.stop(t + durSec + 0.05);
    track(osc);
  }

  function scheduleBar(barIdx, barStartTime) {
    const { bars, intensity, kuiFlags, drumPattern, melody, swing, metronome, loopRange } = getState();
    if (liveMode) timeline.push({ bar: ((barIdx % bars.length) + bars.length) % bars.length,
      start: barStartTime, spBar: secPerBar(barIdx), loops: loopCount });
    if (metronome) {
      const spb0 = secPerBeat(barIdx);
      for (let beat = 0; beat < 4; beat++) {
        const t = barStartTime + beat * spb0;
        if (t >= ctx.currentTime + 0.005) clickVoice(t, beat === 0);
      }
    }
    applyMixer();
    applyFx();
    const kui = kuiFlags ? !!kuiFlags[((barIdx % bars.length) + bars.length) % bars.length] : true;
    const spb = secPerBeat(barIdx); // テンポマップ: この小節のBPMで刻む
    const now = ctx.currentTime;
    const nextIdx = loopNextBar(loopRange, ((barIdx % bars.length) + bars.length) % bars.length, bars.length);
    for (const e of barEvents(bars, barIdx, kui, drumPattern, swing, nextIdx)) {
      const t = barStartTime + e.beat * spb;
      if (t < now + 0.005) continue; // 途中再開で過去分は鳴らさない
      const dur = Math.max(e.durBeats * spb, 0.06);
      if (e.type === "chord") chordVoice(e.chord, t, dur, 0.11);
      else if (e.type === "bass") bassVoice(e.chord, t, dur);
      else if (e.type === "kick") kick(t, e.accent);
      else if (e.type === "snare") { noise(t, 0.13, e.accent ? 0.38 : 0.28, "bandpass", 1900); }
      else if (e.type === "hat") noise(t, e.open ? 0.18 : 0.045,
        (e.open ? 0.1 : 0.07) * (e.accent ? 1.5 : 1), "highpass", 7500);
      else if (e.type === "stab" && intensity >= 0.5) chordVoice(e.chord, t, dur, 0.06, "stab");
    }
    // メロディ（ピアノロールで置いたノート。ループ内小節に一致する分だけ）
    const loopBar = ((barIdx % bars.length) + bars.length) % bars.length;
    for (const e of melodyEvents(melody ?? [], swing)) {
      if (e.bar !== loopBar) continue;
      const t = barStartTime + e.beat * spb;
      if (t < now + 0.005) continue;
      melodyVoice(e.midi, t, Math.max(e.durBeats * spb, 0.06));
    }
  }

  function tick() {
    const ahead = ctx.currentTime + 0.15;
    while (nextBarTime < ahead) {
      scheduleBar(nextBarIdx, nextBarTime);
      const { bars, loopRange } = getState();
      const nb = loopNextBar(loopRange, nextBarIdx, bars.length);
      if (nb <= nextBarIdx) loopCount += 1; // 折り返し（全体ループ／A-Bとも）
      nextBarTime += secPerBar(nextBarIdx); // いま鳴らした小節の長さ
      nextBarIdx = nb;
    }
    // 古いタイムラインを捨てる（現在小節の1つ前まで残す）
    const now = ctx.currentTime;
    while (timeline.length > 2 && timeline[1].start <= now) timeline.shift();
  }

  return {
    analyser,
    get playing() { return timer !== null; },
    // fromTotalPos: 通算秒（ループ回数込み）。途中位置からでも再開できる。
    // countInBars: 開始前にクリックだけ鳴らす小節数（0〜2）。その間
    // totalPos() は負になる（呼び出し側でカウントイン表示に使う）。
    start(fromTotalPos = 0, { countInBars = 0 } = {}) {
      this.pauseNodes();
      liveMode = true;
      timeline = [];
      loopCount = 0;
      const { bars, loopRange } = getState();
      // テンポマップ込みで秒→小節/位相へ（通算秒は曲内へ折り返す）
      const total = loopSec();
      const within = total > 0 ? Math.max(0, fromTotalPos) % total : 0;
      const req = posToBarPhase(tempoMap(), getState().bpm, bars.length, within);
      const barIdx = loopStartBar(loopRange, req.bar, bars.length);
      // A-B範囲外から始めたらA点の頭から（位相は引き継がない）
      const phase = barIdx === req.bar ? req.phase : 0;
      const spBar = secPerBar(barIdx);
      const clicks = countInClicks(countInBars);
      const countInSec = clicks.length
        ? (clicks[clicks.length - 1].beat + 1) * secPerBeat(barIdx) : 0;
      const clickStart = ctx.currentTime + 0.06;
      for (const c of clicks) clickVoice(clickStart + c.beat * secPerBeat(barIdx), c.accent);
      const ctxStart = clickStart + countInSec;
      clock = { ctxStart, posStart: fromTotalPos, countInSec };
      scheduleBar(barIdx, ctxStart - phase * spBar);
      nextBarIdx = loopNextBar(loopRange, barIdx, bars.length);
      if (nextBarIdx <= barIdx) loopCount = 1; // 1小節ループ等、次で即折り返し
      nextBarTime = ctxStart + (1 - phase) * spBar;
      timer = setInterval(tick, 25);
      tick();
    },
    pauseNodes() {
      if (timer !== null) { clearInterval(timer); timer = null; }
      for (const node of [...active]) {
        try { node.stop(); } catch {}
      }
      active.clear();
    },
    // 停止して通算位置（秒）を返す。再開時にそのまま渡せる。
    pause() {
      // カウントイン中は頭に戻す。通常は曲内位置（小節+位相）を秒で返す
      // （A-Bループ中も再開位置が範囲内の小節を指す）。
      let pos = Math.max(0, this.totalPos());
      const info = this.positionInfo();
      if (info) pos = barPhaseToPos(tempoMap(), getState().bpm,
        getState().bars.length, info.bar, info.phase);
      else if (clock?.countInSec > 0 && ctx.currentTime < clock.ctxStart) pos = 0;
      this.pauseNodes();
      clock = null;
      return pos;
    },
    // 現在の曲内小節・位相・ループ回数。カウントイン中は null。
    positionInfo() {
      if (!clock) return null;
      if (clock.countInSec > 0 && ctx.currentTime < clock.ctxStart) return null;
      const now = ctx.currentTime;
      let cur = null;
      for (const e of timeline) { if (e.start <= now) cur = e; else break; }
      if (!cur) {
        const first = timeline[0];
        return first ? { bar: first.bar, phase: 0, loops: first.loops } : null;
      }
      // tickが止まっていた間（タブ非表示等）も位置が古くならないよう、
      // 最後にスケジュールした小節から経過分をループ順序で外挿する。
      // 小節ごとに長さが違う（テンポマップ）ので秒で歩く。
      let remain = Math.max(0, now - cur.start);
      let { bar, loops } = cur;
      const { bars, loopRange } = getState();
      const range = normalizeLoopRange(loopRange, bars.length);
      const seq = range.enabled
        ? Array.from({ length: range.end - range.start + 1 }, (_, i) => range.start + i)
        : bars.map((_, i) => i);
      const cycleSec = seq.reduce((s, b) => s + secPerBar(b), 0);
      if (cycleSec > 0 && remain >= cycleSec) {
        // ただし現在小節が範囲外の時は周期の起点がずれるため、まず範囲内へ入れる
        if (seq.includes(bar)) {
          const skip = Math.floor(remain / cycleSec);
          loops += skip; remain -= skip * cycleSec;
        }
      }
      while (remain >= secPerBar(bar)) {
        remain -= secPerBar(bar);
        const nb = loopNextBar(range, bar, bars.length);
        if (nb <= bar) loops += 1;
        bar = nb;
      }
      const phase = Math.min(0.999, remain / secPerBar(bar));
      return { bar, loops, phase };
    },
    totalPos() {
      if (!clock) return 0;
      // カウントイン中だけ負（開始位置の手前）。通常開始の0.06秒待ちは0扱い。
      if (clock.countInSec > 0 && ctx.currentTime < clock.ctxStart)
        return clock.posStart - (clock.ctxStart - ctx.currentTime);
      return clock.posStart + Math.max(0, ctx.currentTime - clock.ctxStart);
    },
    // OfflineAudioContext用: タイマーを使わず全小節を一括スケジュールする。
    // 呼び出し側が startRendering() する。戻り値は音楽部分の秒数。
    renderOffline(loops = 1) {
      liveMode = false;
      const { bars, loopRange } = getState();
      const range = normalizeLoopRange(loopRange, bars.length);
      const seq = range.enabled
        ? Array.from({ length: range.end - range.start + 1 }, (_, i) => range.start + i)
        : bars.map((_, i) => i);
      const lp = Math.max(1, Math.min(4, Math.floor(loops) || 1));
      let t = 0.05;
      for (let l = 0; l < lp; l++)
        for (const barIdx of seq) { scheduleBar(barIdx, t); t += secPerBar(barIdx); }
      return t - 0.05;
    },
    position() {
      const total = this.totalPos();
      const loop = loopSec();
      return { pos: loop > 0 ? total % loop : 0, loops: loop > 0 ? Math.floor(total / loop) : 0 };
    },
  };
}
