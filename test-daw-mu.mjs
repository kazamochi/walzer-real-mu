// DAWブラッシュアップ5点の検証-mu（2026-12-17）
// ①ミキサー ②ドラムパターン ③移調 ④範囲コピペ/削除 ⑤自動保存
import assert from "node:assert";
import {
  defaultMixer, normalizeMixer, mixerAudible, mixerGain,
  defaultDrumPattern, toggleDrumStep, drumPatternEvents,
  transposeChordName, transposeBars, buildAutosave, parseAutosave,
} from "./daw-mu.js";
import { barEvents } from "./synth-mu.js";
import { applyEdit, copyRange } from "./edit-mu.js";
import { buildMidi } from "./midi-mu.js";
import { buildWalzerData, parseWalzerData, serializeWalzerData } from "./walzer-file-mu.js";

const bars = [["Am7", "Dm7"], ["G7", "Cmaj7"], ["Fmaj7", "Bm7b5"], ["E7", "Am7"]];

// ① ミキサー: 既定は全部鳴る、ミュート/ソロ/音量クランプ
let mix = defaultMixer();
assert.equal(mixerGain(mix, "chord"), 1);
mix.drums.mute = true;
assert.equal(mixerAudible(mix, "drums"), false);
assert.equal(mixerAudible(mix, "bass"), true);
mix = defaultMixer(); mix.bass.solo = true;
assert.equal(mixerAudible(mix, "bass"), true);
assert.equal(mixerAudible(mix, "chord"), false, "ソロ時は他が消える");
mix.bass.mute = true;
assert.equal(mixerAudible(mix, "bass"), false, "ミュートがソロに勝つ");
assert.equal(mixerAudible(mix, "chord"), true, "ミュートしたソロは他を消さない");
assert.equal(normalizeMixer({ chord: { volume: 99, pan: -99 } }).chord.volume, 1.5);
assert.equal(normalizeMixer({ chord: { volume: 99, pan: -99 } }).chord.pan, -1);
assert.deepEqual(normalizeMixer(null), defaultMixer());
console.log("①ミキサー判定 OK");

// ② ドラム: 既定パターンが従来配置と完全一致＋トグル＋MIDI反映
const ev = drumPatternEvents(defaultDrumPattern());
const beatsOf = (t) => ev.filter((e) => e.type === t).map((e) => e.beat);
assert.deepEqual(beatsOf("kick"), [0, 1.75, 2.5]);
assert.deepEqual(beatsOf("snare"), [1, 3, 3.75], "裏打ち2・4拍目＋食い位置");
assert.deepEqual(beatsOf("hat"), [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]);
assert.equal(ev.find((e) => e.type === "hat" && e.beat === 3.5).open, true);
// barEvents既定（パターン未指定）も同じドラム配置
const barDrums = barEvents(bars, 0, true).filter((e) => ["kick", "snare", "hat"].includes(e.type));
assert.deepEqual(barDrums.map((e) => [e.type, e.beat]), ev.map((e) => [e.type, e.beat]));
let pat = toggleDrumStep(defaultDrumPattern(), "kick", 4);
assert.equal(pat.kick[4], true);
pat = toggleDrumStep(pat, "snare", 4);
assert.equal(pat.snare[4], false);
assert.throws(() => toggleDrumStep(pat, "kick", 16));
const midiDefault = buildMidi({ bars, bpm: 112, kuiFlags: bars.map(() => true) });
const midiCustom = buildMidi({ bars, bpm: 112, kuiFlags: bars.map(() => true), drumPattern: pat });
assert.equal(midiCustom.stats.drumNotes, midiDefault.stats.drumNotes, "キック+1/スネア-1で同数");
const midiMuted = buildMidi({ bars, bpm: 112, mixer: { ...defaultMixer(), drums: { volume: 1, pan: 0, mute: true, solo: false } } });
assert.equal(midiMuted.stats.drumNotes, 0, "ドラムミュートはMIDIでも0音");
console.log(`②ドラム OK（既定MIDIドラム${midiDefault.stats.drumNotes}音、ミュート時0音）`);

// ③ 移調: シャープ/フラット表記維持、分数コード、N.C.素通り、往復
assert.equal(transposeChordName("Am7", 1), "A#m7");
assert.equal(transposeChordName("Bb", 2), "C");
assert.equal(transposeChordName("Ebmaj7", 2), "Fmaj7");
assert.equal(transposeChordName("C/E", 2), "D/F#");
assert.equal(transposeChordName("N.C.", 3), "N.C.");
assert.deepEqual(transposeBars(transposeBars(bars, 5), -5), bars, "+5→-5で元通り");
assert.throws(() => transposeBars(bars, 0));
const transposed = applyEdit({ bars, kui: [{ status: "kui", advanceBeats: 0.25 }, null, null, null] },
  { type: "transpose", semitones: 2 });
assert.deepEqual(transposed.bars[0], ["Bm7", "Em7"]);
assert.equal(transposed.kui[0], null, "移調で食い判別は無効化");
console.log("③移調 OK");

// ④ 範囲コピペ/削除
const state = { bars, kui: [null, null, null, null] };
const copied = copyRange(state, 2, 1); // 逆順指定も可
assert.deepEqual(copied, [bars[1], bars[2]]);
copied[0][0] = "X";
assert.equal(bars[1][0], "G7", "コピーは深いコピー");
const pasted = applyEdit(state, { type: "pasteBars", index: 4, bars: copyRange(state, 0, 1) });
assert.equal(pasted.bars.length, 6);
assert.deepEqual(pasted.bars[4], bars[0]);
assert.equal(pasted.kui.length, 6);
const deleted = applyEdit(state, { type: "deleteRange", start: 1, end: 2 });
assert.deepEqual(deleted.bars, [bars[0], bars[3]]);
assert.throws(() => applyEdit(state, { type: "deleteRange", start: 0, end: 3 }), /全小節/);
assert.throws(() => copyRange(state, 0, 99));
console.log("④範囲コピペ/削除 OK");

// ⑤ 自動保存: 往復＋不正データ拒否＋Walzer形式にもミキサー/ドラムが乗る
const saved = parseAutosave(buildAutosave({
  bars, bpm: 120, kui: null, kuiMode: "on", instrument: "pad", intensity: 0.4,
  exportBase: "test", mixer: { ...defaultMixer(), bass: { volume: 0.5, pan: -0.3, mute: false, solo: true } },
  drumPattern: pat, savedAt: "2026-12-17T00:00:00.000Z",
}));
assert.deepEqual(saved.bars, bars);
assert.equal(saved.bpm, 120);
assert.equal(saved.mixer.bass.volume, 0.5);
assert.equal(saved.drumPattern.kick[4], true);
assert.throws(() => parseAutosave("{壊れた"));
assert.throws(() => parseAutosave(JSON.stringify({ format: "walzer-mu-autosave", bars: [], bpm: 120 })));
assert.throws(() => parseAutosave(JSON.stringify({ format: "walzer-mu-autosave", bars, bpm: 999 })));
const walzer = parseWalzerData(serializeWalzerData(buildWalzerData({
  bars, bpm: 112, mixer: saved.mixer, drumPattern: pat,
})));
assert.equal(walzer.mixer.bass.solo, true);
assert.equal(walzer.drumPattern.snare[4], false);
console.log("⑤自動保存＋Walzer形式往復 OK");

console.log("test-daw-mu: 全て通過");
