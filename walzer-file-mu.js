// Walzer形式ファイル（解析結果の保存・再読み込み）-mu
//
// 背景（2026-12-16）: mochi「で、そのMIDIが生きるのがWalzerなわけで」
// 解析結果（コード進行＋食い判別＋BPM）をJSONで保存し、読み込めば
// Walzer Studio / 本物エンジン試作でそのまま伴奏再生できる形にする。
// MIDIはDAW用、こちらはWalzerで生きる形、という住み分け。
//
// 形式（version 1）:
// {
//   "format": "walzer-mu", "version": 1,
//   "title": "...", "bpm": 112, "beatsPerBar": 4,
//   "instrument": "keys", "kuiMode": "detected",
//   "bars": [["Am7","Dm7"], ...],
//   "kui": [{"status":"kui","advanceBeats":0.25}, {"status":"none",...}, null, ...]
// }
// 音声・ステム自体は含めない（ファイルが巨大になるため）。
// 元音源モードやステム再生は、元の音声ファイルを再度解析した時だけ使える。

import { normalizeMixer, normalizeDrumPattern, normalizeFx, normalizeSwing } from "./daw-mu.js";
import { normalizeMelody } from "./melody-mu.js";
import { normalizeSections, normalizeLoopRange, normalizeTempoMap } from "./arrange-mu.js";

export const WALZER_FORMAT = "walzer-mu";
export const WALZER_VERSION = 1;
const KUI_STATUSES = new Set(["kui", "none", "same", "unknown"]);
const INSTRUMENTS = new Set(["keys", "piano", "pad", "sawtooth", "square", "triangle", "sine"]);
const KUI_MODES = new Set(["detected", "on", "off"]);

// 現在の状態からWalzer形式オブジェクトを作る
export function buildWalzerData({
  bars, bpm, kui = null, kuiMode = "detected",
  instrument = "keys", title = "", mixer = null, drumPattern = null,
  melody = null, fx = null, swing = 0, sections = null, loopRange = null,
  tempoMap = null, voicing = "close",
}) {
  return {
    format: WALZER_FORMAT,
    version: WALZER_VERSION,
    title: String(title ?? ""),
    bpm,
    beatsPerBar: 4,
    instrument: INSTRUMENTS.has(instrument) ? instrument : "keys",
    kuiMode: KUI_MODES.has(kuiMode) ? kuiMode : "detected",
    bars: bars.map((b) => [...b]),
    kui: kui
      ? bars.map((_, i) => {
          const k = kui[i];
          if (!k) return null;
          return {
            status: KUI_STATUSES.has(k.status) ? k.status : "unknown",
            advanceBeats: Number.isFinite(k.advanceBeats) ? k.advanceBeats : 0,
          };
        })
      : null,
    mixer: mixer ? normalizeMixer(mixer) : null,
    drumPattern: drumPattern ? normalizeDrumPattern(drumPattern) : null,
    melody: melody ? normalizeMelody(melody, bars.length) : null,
    sections: sections ? normalizeSections(sections, bars.length) : null,
    fx: fx ? normalizeFx(fx) : null,
    swing: normalizeSwing(swing),
    loopRange: loopRange ? normalizeLoopRange(loopRange, bars.length) : null,
    tempoMap: tempoMap ? normalizeTempoMap(tempoMap, bars.length) : null,
    voicing: ["close", "open", "low"].includes(voicing) ? voicing : "close",
    exportedAt: new Date().toISOString(),
  };
}

export function serializeWalzerData(data) {
  return JSON.stringify(data, null, 2) + "\n";
}

// テキスト（またはオブジェクト）を検証して
// { bars, bpm, kui, kuiMode, instrument, title } を返す。不正なら例外。
export function parseWalzerData(input) {
  let data = input;
  if (typeof input === "string") {
    try {
      data = JSON.parse(input);
    } catch (err) {
      throw new Error(`JSONとして読めませんでした: ${err.message}`);
    }
  }
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new Error("Walzer形式のオブジェクトではありません。");
  if (data.format !== undefined && data.format !== WALZER_FORMAT)
    throw new Error(`形式が違います（format: ${data.format}）。Walzer形式ファイルを選んでください。`);
  if (data.version !== undefined && data.version > WALZER_VERSION)
    throw new Error(`新しい形式（version ${data.version}）のため、この試作では読めません。`);
  if (data.beatsPerBar !== undefined && data.beatsPerBar !== 4)
    throw new Error(`4/4拍子以外（${data.beatsPerBar}拍）には未対応です。`);

  if (!Array.isArray(data.bars) || !data.bars.length)
    throw new Error("コード進行（bars）が入っていません。");
  const bars = data.bars.map((b, i) => {
    if (!Array.isArray(b) || !b.length || b.length > 4)
      throw new Error(`${i + 1}小節目の形式が不正です（1小節に1〜4コード）。`);
    return b.map((chord) => {
      const s = String(chord ?? "").trim();
      if (!s) throw new Error(`${i + 1}小節目に空のコードがあります。`);
      return s;
    });
  });

  const bpm = Number(data.bpm);
  if (!Number.isFinite(bpm) || bpm < 40 || bpm > 240)
    throw new Error(`BPMが不正です（${data.bpm}）。40〜240の範囲で入れてください。`);

  let kui = null;
  if (Array.isArray(data.kui)) {
    kui = bars.map((_, i) => {
      const k = data.kui[i];
      if (!k || typeof k !== "object") return null;
      return {
        status: KUI_STATUSES.has(k.status) ? k.status : "unknown",
        advanceBeats: Number.isFinite(Number(k.advanceBeats)) ? Number(k.advanceBeats) : 0,
        changeBeat: 4 - (Number.isFinite(Number(k.advanceBeats)) ? Number(k.advanceBeats) : 0),
        confidence: 0,
      };
    });
    if (kui.every((k) => k === null)) kui = null;
  }

  return {
    bars,
    bpm: Math.round(bpm),
    kui,
    kuiMode: KUI_MODES.has(data.kuiMode) ? data.kuiMode : "detected",
    instrument: INSTRUMENTS.has(data.instrument) ? data.instrument : "keys",
    title: String(data.title ?? ""),
    mixer: data.mixer ? normalizeMixer(data.mixer) : null,
    drumPattern: data.drumPattern ? normalizeDrumPattern(data.drumPattern) : null,
    melody: Array.isArray(data.melody) ? normalizeMelody(data.melody, bars.length) : null,
    sections: Array.isArray(data.sections) ? normalizeSections(data.sections, bars.length) : null,
    fx: data.fx ? normalizeFx(data.fx) : null,
    swing: normalizeSwing(data.swing),
    loopRange: data.loopRange ? normalizeLoopRange(data.loopRange, bars.length) : null,
    tempoMap: Array.isArray(data.tempoMap) ? normalizeTempoMap(data.tempoMap, bars.length) : null,
    voicing: ["close", "open", "low"].includes(data.voicing) ? data.voicing : "close",
  };
}
