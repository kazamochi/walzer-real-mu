// DAW化ブラッシュアップ（2026-12-17）-mu
// ミキサー／ドラムパターン／移調／自動保存の純粋ロジック（DOMなし、テスト可能）。
// mochi「毎日５つ」: ①トラック別ミキサー ②ドラムパターン編集 ③移調
// ④範囲選択コピペ（edit-mu.js） ⑤自動保存
// 正直な限界: ミキサーとドラムパターンは簡易シンセ再生とMIDI書き出しに
// 反映される。本物エンジン（walzerjs）再生には現状反映されない
// （エンジン側にトラック別ゲイン／パターン差し替えの口が無いため）。

import { normalizeLoopRange, normalizeTempoMap } from "./arrange-mu.js";

export const MIXER_TRACKS = [
  ["melody", "メロディ"],
  ["chord", "コード"],
  ["bass", "ベース"],
  ["drums", "ドラム"],
  ["stab", "裏打ちスタブ"],
];
const TRACK_IDS = MIXER_TRACKS.map(([id]) => id);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function defaultMixer() {
  return Object.fromEntries(TRACK_IDS.map((id) => [id, { volume: 1, pan: 0, mute: false, solo: false }]));
}

// 不正・欠落を既定値へ寄せた新しいミキサーを返す
export function normalizeMixer(input) {
  const out = defaultMixer();
  if (!input || typeof input !== "object") return out;
  for (const id of TRACK_IDS) {
    const t = input[id];
    if (!t || typeof t !== "object") continue;
    if (Number.isFinite(Number(t.volume))) out[id].volume = clamp(Number(t.volume), 0, 1.5);
    if (Number.isFinite(Number(t.pan))) out[id].pan = clamp(Number(t.pan), -1, 1);
    out[id].mute = !!t.mute;
    out[id].solo = !!t.solo;
  }
  return out;
}

// そのトラックが鳴るか（ソロが1つでもあればソロだけ、ミュートは常に消える）
export function mixerAudible(mixer, trackId) {
  const m = normalizeMixer(mixer);
  if (!m[trackId] || m[trackId].mute) return false;
  const anySolo = TRACK_IDS.some((id) => m[id].solo && !m[id].mute);
  return !anySolo || m[trackId].solo;
}
// 実効ゲイン（鳴らないトラックは0）
export function mixerGain(mixer, trackId) {
  return mixerAudible(mixer, trackId) ? normalizeMixer(mixer)[trackId].volume : 0;
}

// ---------- ドラムパターン（16ステップ） ----------
// 既定は従来の伴奏パターンと完全一致:
//  キック 0/1.75/2.5拍 = step 0/7/10、スネア 1/3/3.75拍 = step 4/12/15
//  （裏打ち2・4拍目＋食い位置）、ハット8分 = 偶数step（step14がオープン）
export const DRUM_ROWS = [["kick", "キック"], ["snare", "スネア"], ["hat", "ハット"]];
export function defaultDrumPattern() {
  const row = (steps) => Array.from({ length: 16 }, (_, i) => steps.includes(i));
  return {
    kick: row([0, 7, 10]),
    snare: row([4, 12, 15]),
    hat: row([0, 2, 4, 6, 8, 10, 12, 14]),
  };
}
export function normalizeDrumPattern(input) {
  const out = defaultDrumPattern();
  if (!input || typeof input !== "object") return out;
  for (const [id] of DRUM_ROWS) {
    if (Array.isArray(input[id]) && input[id].length === 16)
      // false=OFF / true=通常 / 2=アクセント（2026-12-21）。旧保存（bool）も読める
      out[id] = input[id].map((v) => (v === 2 ? 2 : !!v));
  }
  return out;
}
// クリックで OFF→通常→アクセント→OFF と回す（UI用）。
// toggleDrumStep は従来通りON/OFFだけ（既存の意味を変えない）。
export function cycleDrumStep(pattern, rowId, step) {
  const next = normalizeDrumPattern(pattern);
  if (!next[rowId] || !Number.isInteger(step) || step < 0 || step > 15)
    throw new Error(`ドラム位置が範囲外です: ${rowId}/${step}`);
  const cur = next[rowId][step];
  next[rowId][step] = cur === 2 ? false : cur ? 2 : true;
  return next;
}
export function toggleDrumStep(pattern, rowId, step) {
  const next = normalizeDrumPattern(pattern);
  if (!next[rowId] || !Number.isInteger(step) || step < 0 || step > 15)
    throw new Error(`ドラム位置が範囲外です: ${rowId}/${step}`);
  next[rowId][step] = !next[rowId][step];
  return next;
}
// パターン → イベント列（拍単位）。ハットはstep14（3.5拍）だけオープン。
export function drumPatternEvents(pattern) {
  const p = normalizeDrumPattern(pattern);
  const ev = [];
  for (const [id] of DRUM_ROWS)
    p[id].forEach((on, step) => {
      if (on) ev.push({ beat: step * 0.25, type: id, open: id === "hat" && step === 14,
        durBeats: 0.25, accent: on === 2 });
    });
  return ev.sort((a, b) => a.beat - b.beat);
}

// ドラムプリセット（2026-12-20）。ステップは16分位置。
// どれも伴奏パターンの演出で、原曲の採譜ではない。
export const DRUM_PRESETS = [
  { id: "default", label: "既定（裏打ち）",
    kick: [0, 7, 10], snare: [4, 12, 15], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
  { id: "rock8", label: "ロック8ビート",
    kick: [0, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
  { id: "ballad", label: "バラード",
    kick: [0, 10], snare: [4, 12], hat: [0, 4, 8, 12] },
  { id: "beat16", label: "16ビート",
    kick: [0, 7, 8, 10], snare: [4, 12],
    hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] },
  { id: "halftime", label: "ハーフタイム",
    kick: [0, 10], snare: [8], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
  { id: "fourfloor", label: "四つ打ち",
    kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14] },
];
export function drumPresetPattern(id) {
  const p = DRUM_PRESETS.find((x) => x.id === id);
  if (!p) return null;
  const row = (steps) => Array.from({ length: 16 }, (_, i) => steps.includes(i));
  return { kick: row(p.kick), snare: row(p.snare), hat: row(p.hat) };
}

// ---------- 移調 ----------
const SHARP_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLAT_NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const ROOT_PC = { C:0,"C#":1,Db:1,D:2,"D#":3,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,"G#":8,Ab:8,A:9,"A#":10,Bb:10,B:11 };
// 元の表記がフラット系ならフラットで返す（Bb→+2→C、Eb→+2→F のように自然に）
export function transposeChordName(name, semitones) {
  const s = String(name ?? "").trim();
  const m = s.match(/^([A-G](?:#|b)?)([^/]*)(?:\/([A-G](?:#|b)?))?$/);
  if (!m || ROOT_PC[m[1]] === undefined) return name; // N.C.等はそのまま
  const useFlat = m[1].includes("b") || (m[3] ?? "").includes("b");
  const names = useFlat ? FLAT_NAMES : SHARP_NAMES;
  const shift = (root) => names[(((ROOT_PC[root] + semitones) % 12) + 12) % 12];
  return shift(m[1]) + (m[2] ?? "") + (m[3] ? `/${shift(m[3])}` : "");
}
export function transposeBars(bars, semitones) {
  if (!Number.isInteger(semitones) || semitones === 0 || Math.abs(semitones) > 11)
    throw new Error(`移調量が不正です: ${semitones}（-11〜+11の半音、0以外）`);
  return bars.map((b) => b.map((c) => transposeChordName(c, semitones)));
}

// ---------- エフェクト／スウィング／タップテンポ（2026-12-18） ----------
// エフェクトは簡易シンセ再生のみ（MIDI・本物エンジンには反映されない）。
// スウィングは簡易シンセとMIDIの8分裏タイミングに反映される。
export function defaultFx() { return { reverb: 0.25, delay: 0 }; }
export function normalizeFx(input) {
  const out = defaultFx();
  if (!input || typeof input !== "object") return out;
  if (Number.isFinite(Number(input.reverb))) out.reverb = clamp(Number(input.reverb), 0, 1);
  if (Number.isFinite(Number(input.delay))) out.delay = clamp(Number(input.delay), 0, 1);
  return out;
}
export const normalizeSwing = (v) =>
  clamp(Number.isFinite(Number(v)) ? Number(v) : 0, 0, 1);
// タップ時刻列（ms）からBPMを推定。2秒以上空いたら区切り直し、
// 直近8区間の中央値を使う（外れタップに引きずられない）。
export function tapTempoBpm(tapsMs) {
  if (!Array.isArray(tapsMs) || tapsMs.length < 2) return null;
  const taps = [...tapsMs].filter(Number.isFinite).sort((a, b) => a - b);
  let start = 0;
  for (let i = 1; i < taps.length; i++)
    if (taps[i] - taps[i - 1] > 2000) start = i;
  const recent = taps.slice(start);
  if (recent.length < 2) return null;
  const intervals = [];
  for (let i = 1; i < recent.length; i++) intervals.push(recent[i] - recent[i - 1]);
  const used = intervals.slice(-8).sort((a, b) => a - b);
  const median = used.length % 2
    ? used[(used.length - 1) / 2]
    : (used[used.length / 2 - 1] + used[used.length / 2]) / 2;
  if (!(median > 0)) return null;
  return clamp(Math.round(60000 / median), 40, 240);
}

// ---------- 自動保存（localStorage用シリアライズ） ----------
export const AUTOSAVE_KEY = "walzer-mu-autosave-v1";
export function buildAutosave(state) {
  return JSON.stringify({
    format: "walzer-mu-autosave", version: 1,
    savedAt: state.savedAt ?? new Date().toISOString(),
    bars: state.bars, bpm: state.bpm, kui: state.kui ?? null,
    kuiMode: state.kuiMode ?? "detected", instrument: state.instrument ?? "keys",
    intensity: state.intensity ?? 0.7, exportBase: state.exportBase ?? "walzer-song",
    mixer: normalizeMixer(state.mixer), drumPattern: normalizeDrumPattern(state.drumPattern),
    melody: Array.isArray(state.melody) ? state.melody : [],
    sections: Array.isArray(state.sections) ? state.sections : [],
    fx: normalizeFx(state.fx), swing: normalizeSwing(state.swing),
    loopRange: normalizeLoopRange(state.loopRange, Array.isArray(state.bars) ? state.bars.length : 1),
    tempoMap: normalizeTempoMap(state.tempoMap, Array.isArray(state.bars) ? state.bars.length : 0),
    voicing: ["close", "open", "low"].includes(state.voicing) ? state.voicing : "close",
  });
}
// 壊れていたら例外（呼び出し側で捨てて通常起動する）
export function parseAutosave(text) {
  let d;
  try { d = JSON.parse(text); } catch (e) { throw new Error(`自動保存がJSONとして読めません: ${e.message}`); }
  if (!d || d.format !== "walzer-mu-autosave") throw new Error("自動保存の形式が違います。");
  if (!Array.isArray(d.bars) || !d.bars.length ||
      d.bars.some((b) => !Array.isArray(b) || !b.length || b.length > 4 || b.some((c) => !String(c ?? "").trim())))
    throw new Error("自動保存のコード進行が不正です。");
  const bpm = Number(d.bpm);
  if (!Number.isFinite(bpm) || bpm < 40 || bpm > 240) throw new Error("自動保存のBPMが不正です。");
  return {
    bars: d.bars.map((b) => b.map(String)), bpm: Math.round(bpm),
    kui: Array.isArray(d.kui) ? d.kui : null,
    kuiMode: ["detected", "on", "off"].includes(d.kuiMode) ? d.kuiMode : "detected",
    instrument: String(d.instrument ?? "keys"),
    intensity: clamp(Number.isFinite(Number(d.intensity)) ? Number(d.intensity) : 0.7, 0, 1),
    exportBase: String(d.exportBase ?? "walzer-song"),
    mixer: normalizeMixer(d.mixer), drumPattern: normalizeDrumPattern(d.drumPattern),
    melody: Array.isArray(d.melody) ? d.melody : [],
    sections: Array.isArray(d.sections) ? d.sections : [],
    fx: normalizeFx(d.fx), swing: normalizeSwing(d.swing),
    loopRange: normalizeLoopRange(d.loopRange, d.bars.length),
    tempoMap: normalizeTempoMap(d.tempoMap, d.bars.length),
    voicing: ["close", "open", "low"].includes(d.voicing) ? d.voicing : "close",
    savedAt: String(d.savedAt ?? ""),
  };
}

// ---------- 名前付きプロジェクトスロット（2026-12-20） ----------
// 自動保存（1件・上書き）とは別に、名前を付けて複数残せる。
// 中身は自動保存と同じ形式（buildAutosaveの文字列）で、音声・ステムは含まない。
export const PROJECTS_KEY = "walzer-mu-projects-v1";
export const PROJECT_MAX = 20;
export const PROJECT_NAME_MAX = 40;
export function parseProjects(text) {
  if (!text) return [];
  let d;
  try { d = JSON.parse(text); } catch (e) {
    throw new Error(`プロジェクト一覧がJSONとして読めません: ${e.message}`);
  }
  if (!Array.isArray(d)) throw new Error("プロジェクト一覧の形式が違います。");
  const seen = new Set();
  const out = [];
  for (const p of d) {
    if (!p || typeof p !== "object") continue;
    const name = String(p.name ?? "").trim().slice(0, PROJECT_NAME_MAX);
    if (!name || seen.has(name) || typeof p.payload !== "string") continue;
    try { parseAutosave(p.payload); } catch { continue; } // 壊れた1件で全滅させない
    seen.add(name);
    out.push({ name, savedAt: String(p.savedAt ?? ""), payload: p.payload });
    if (out.length >= PROJECT_MAX) break;
  }
  return out;
}
export function serializeProjects(list) {
  return JSON.stringify((Array.isArray(list) ? list : []).slice(0, PROJECT_MAX));
}
// 同名は上書きして先頭へ。20件を超えたら古いものから落とす。
export function upsertProject(list, name, payload, savedAt = new Date().toISOString()) {
  const n = String(name ?? "").trim().slice(0, PROJECT_NAME_MAX);
  if (!n) throw new Error("プロジェクト名を入れてください。");
  parseAutosave(payload); // 壊れた中身は保存しない
  const rest = (Array.isArray(list) ? list : []).filter((p) => p.name !== n);
  return [{ name: n, savedAt, payload }, ...rest].slice(0, PROJECT_MAX);
}
export function deleteProject(list, name) {
  return (Array.isArray(list) ? list : []).filter((p) => p.name !== name);
}
