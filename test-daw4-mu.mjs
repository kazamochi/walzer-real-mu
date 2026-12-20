// DAWブラッシュアップ5点の検証-mu（2026-12-20）
// ①A-Bループ範囲再生 ②ドラムプリセット ③ピアノロール ドラッグ移動/長さ変更
// ④名前付きプロジェクトスロット ⑤コード進行テキスト書き出し
import assert from "node:assert";
import {
  normalizeLoopRange, loopRangeLength, loopNextBar, loopStartBar,
} from "./arrange-mu.js";
import {
  DRUM_PRESETS, drumPresetPattern, defaultDrumPattern, defaultMixer,
  buildAutosave, parseAutosave,
  parseProjects, serializeProjects, upsertProject, deleteProject, PROJECT_MAX,
} from "./daw-mu.js";
import { moveMelodyNote, resizeMelodyNote } from "./melody-mu.js";
import { parseChordText, formatChordText } from "./analyze-mu.js";
import { createSynthPlayer, barEvents } from "./synth-mu.js";
import { buildWalzerData, parseWalzerData, serializeWalzerData } from "./walzer-file-mu.js";

const bars = [["Am7", "Dm7"], ["G7", "Cmaj7"], ["Fmaj7", "Bm7b5"], ["E7", "Am7"]];

// ① A-Bループ純粋ロジック
assert.deepEqual(normalizeLoopRange({ enabled: true, start: 3, end: 1 }, 4),
  { enabled: true, start: 1, end: 3 }, "逆順は入れ替え");
assert.deepEqual(normalizeLoopRange({ enabled: true, start: -5, end: 99 }, 4),
  { enabled: true, start: 0, end: 3 }, "範囲外はクランプ");
assert.deepEqual(normalizeLoopRange(null, 4), { enabled: false, start: 0, end: 3 });
const range = { enabled: true, start: 1, end: 2 };
assert.equal(loopRangeLength(range, 4), 2);
assert.equal(loopRangeLength(null, 4), 4);
assert.deepEqual([1, 2, 3, 0].map((b) => loopNextBar(range, b, 4)), [2, 1, 1, 1],
  "B点の次はA点、範囲外からもA点へ");
assert.deepEqual([0, 1, 2, 3].map((b) => loopNextBar(null, b, 4)), [1, 2, 3, 0],
  "無効時は全体ループ");
assert.equal(loopStartBar(range, 3, 4), 1, "範囲外から開始したらA点");
assert.equal(loopStartBar(range, 2, 4), 2);
assert.equal(loopStartBar(null, 6, 4), 2, "通算小節は曲内へ折り返す");
// 範囲末尾の食いはA点コードを先取り（次小節コードではない）
const kuiEv = barEvents(bars, 2, true, null, 0, 1)
  .filter((e) => e.type === "chord" && e.beat === 3.75);
assert.equal(kuiEv.length, 1);
assert.equal(kuiEv[0].chord, "G7", "食い先はA点（2小節目）のG7");
const kuiEvNormal = barEvents(bars, 2, true, null, 0)
  .filter((e) => e.type === "chord" && e.beat === 3.75);
assert.equal(kuiEvNormal[0].chord, "E7", "通常は次小節のE7");
// 自動保存・Walzer形式の往復（旧形式も読める）
const auto = parseAutosave(buildAutosave({ bars, bpm: 112, loopRange: range }));
assert.deepEqual(auto.loopRange, range);
assert.deepEqual(parseAutosave(buildAutosave({ bars, bpm: 112 })).loopRange,
  { enabled: false, start: 0, end: 3 });
const walzer = parseWalzerData(serializeWalzerData(
  buildWalzerData({ bars, bpm: 112, loopRange: range })));
assert.deepEqual(walzer.loopRange, range);
assert.equal(parseWalzerData(JSON.stringify(
  { format: "walzer-mu", version: 1, bars, bpm: 112 })).loopRange, null);
console.log("①A-Bループ純粋ロジック OK（正規化・折り返し・食い先=A点・保存往復）");

// ① シンセ実スケジュール（モックCtx、BPM240=1小節1秒、範囲=2〜3小節目）
function mockCtx() {
  const starts = [];
  const node = () => ({
    gain: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {},
      exponentialRampToValueAtTime() {} },
    pan: { value: 0 },
    frequency: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} },
    delayTime: { value: 0 }, type: "", buffer: null, fftSize: 0,
    connect() {}, start(t) { starts.push({ freq: this.frequency?.value, t }); },
    stop() {}, onended: null,
  });
  return {
    currentTime: 0, sampleRate: 44100, destination: node(), starts,
    createGain: node, createStereoPanner: node, createAnalyser: node,
    createOscillator: node, createBiquadFilter: node, createBufferSource: node,
    createConvolver: node, createDelay: node,
    createBuffer: (ch, len) => ({ getChannelData: () => new Float32Array(len) }),
  };
}
const ctx = mockCtx();
const player = createSynthPlayer(ctx, () => ({
  bars, bpm: 240, intensity: 0.7, instrument: "keys",
  kuiFlags: bars.map(() => true), mixer: defaultMixer(), loopRange: range,
}));
player.start(3); // 範囲外（4小節目）から開始 → A点（2小節目）へ
assert.equal(player.positionInfo().bar, 1, "範囲外開始はA点から");
ctx.currentTime = 10; // 10秒進める（1小節1秒、範囲2小節周期）
await new Promise((r) => setTimeout(r, 80)); // tickで先行スケジュールさせる
const info = player.positionInfo();
assert.equal(info.bar, 2, `10秒時点は3小節目（実際 ${info.bar + 1}小節目）`);
assert.equal(info.loops, 4, `ループ4回目を終えた所（実際 ${info.loops}）`);
assert.ok(Math.abs(info.phase - 0.94) < 0.02, `位相 ${info.phase}`);
const paused = player.pause();
assert.ok(Math.abs(paused - 2.94) < 0.02, `停止位置は曲内位置 ${paused}秒（再開で範囲内に戻る）`);
// WAV描画は範囲分だけ
const ctx2 = mockCtx();
const renderer = createSynthPlayer(ctx2, () => ({
  bars, bpm: 120, intensity: 0.7, instrument: "keys",
  kuiFlags: bars.map(() => true), mixer: defaultMixer(), loopRange: range,
}));
assert.equal(renderer.renderOffline(2), 8, "範囲2小節×2ループ×2秒=8秒");
const ctx3 = mockCtx();
const rendererAll = createSynthPlayer(ctx3, () => ({
  bars, bpm: 120, intensity: 0.7, instrument: "keys",
  kuiFlags: bars.map(() => true), mixer: defaultMixer(),
}));
assert.equal(rendererAll.renderOffline(1), 8, "範囲なしは4小節×2秒=8秒");
console.log("①A-Bループ再生 OK（範囲外開始→A点、10秒で3小節目/ループ4、WAV範囲描画）");

// ② ドラムプリセット
assert.equal(DRUM_PRESETS.length, 6);
assert.deepEqual(drumPresetPattern("default"), defaultDrumPattern(),
  "既定プリセットは従来パターンと一致");
const seen = new Set();
for (const p of DRUM_PRESETS) {
  const pat = drumPresetPattern(p.id);
  for (const row of ["kick", "snare", "hat"]) {
    assert.equal(pat[row].length, 16);
    assert.ok(pat[row].some(Boolean), `${p.id}/${row} が空でない`);
  }
  seen.add(JSON.stringify(pat));
}
assert.equal(seen.size, 6, "6種すべて別パターン");
const four = drumPresetPattern("fourfloor");
assert.deepEqual(four.kick.map((on, i) => (on ? i : -1)).filter((i) => i >= 0),
  [0, 4, 8, 12], "四つ打ちキックは4分");
assert.deepEqual(drumPresetPattern("halftime").snare
  .map((on, i) => (on ? i : -1)).filter((i) => i >= 0), [8], "ハーフタイムのスネアは3拍目だけ");
assert.equal(drumPresetPattern("nope"), null);
console.log("②ドラムプリセット OK（6種・既定一致・四つ打ち/ハーフタイム配置）");

// ③ ピアノロール移動・長さ変更
const mel = [
  { bar: 0, step: 0, midi: 69, lenSteps: 2 },
  { bar: 0, step: 4, midi: 72, lenSteps: 4 },
];
let r = moveMelodyNote(mel, { bar: 0, step: 0, midi: 69 }, { bar: 0, step: 8, midi: 71 });
assert.equal(r.moved, true);
assert.deepEqual(r.melody.find((n) => n.midi === 71), { bar: 0, step: 8, midi: 71, lenSteps: 2 });
r = moveMelodyNote(mel, { bar: 0, step: 0, midi: 69 }, { bar: 0, step: 4, midi: 72 });
assert.equal(r.moved, false, "移動先にノートがあれば動かさない（消さない）");
assert.deepEqual(r.melody, mel);
r = moveMelodyNote(mel, { bar: 0, step: 0, midi: 69 }, { bar: 0, step: 99, midi: 200 });
assert.deepEqual(r.melody.find((n) => n.step === 15),
  { bar: 0, step: 15, midi: 95, lenSteps: 1 }, "端へクランプし長さも収める");
assert.equal(moveMelodyNote(mel, { bar: 0, step: 1, midi: 69 }, { step: 2, midi: 69 }).moved,
  false, "無いノートは動かない");
let rz = resizeMelodyNote(mel, { bar: 0, step: 4, midi: 72 }, 3);
assert.equal(rz.lenSteps, 2, "3ステップ要求は2へ丸める");
rz = resizeMelodyNote(mel, { bar: 0, step: 4, midi: 72 }, 9);
assert.equal(rz.lenSteps, 8);
rz = resizeMelodyNote([{ bar: 0, step: 14, midi: 69, lenSteps: 1 }],
  { bar: 0, step: 14, midi: 69 }, 8);
assert.equal(rz.lenSteps, 2, "小節末で切る");
console.log("③ピアノロール移動/長さ変更 OK（占有時は不動・クランプ・1/2/4/8丸め）");

// ④ プロジェクトスロット
const payload1 = buildAutosave({ bars, bpm: 112 });
const payload2 = buildAutosave({ bars: bars.slice(0, 2), bpm: 90 });
let projects = upsertProject([], "曲A", payload1, "2026-12-20T00:00:00Z");
projects = upsertProject(projects, "曲B", payload2);
projects = upsertProject(projects, "曲A", payload2); // 同名上書き＋先頭へ
assert.deepEqual(projects.map((p) => p.name), ["曲A", "曲B"]);
assert.equal(parseAutosave(projects[0].payload).bpm, 90, "上書きされている");
assert.throws(() => upsertProject(projects, "  ", payload1), /プロジェクト名/);
assert.throws(() => upsertProject(projects, "壊れ", "{not json"));
const roundTrip = parseProjects(serializeProjects(projects));
assert.deepEqual(roundTrip.map((p) => p.name), ["曲A", "曲B"]);
const withBroken = parseProjects(JSON.stringify([
  { name: "壊れ", payload: "{bad" }, ...projects, { name: "曲A", payload: payload1 },
]));
assert.deepEqual(withBroken.map((p) => p.name), ["曲A", "曲B"],
  "壊れた1件と重複名は落として他は残す");
assert.deepEqual(deleteProject(projects, "曲A").map((p) => p.name), ["曲B"]);
let many = [];
for (let i = 0; i < PROJECT_MAX + 5; i++) many = upsertProject(many, `曲${i}`, payload1);
assert.equal(many.length, PROJECT_MAX, "20件で古いものから落とす");
assert.equal(many[0].name, `曲${PROJECT_MAX + 4}`);
assert.throws(() => parseProjects("{bad"), /JSON/);
assert.deepEqual(parseProjects(null), []);
console.log("④プロジェクトスロット OK（同名上書き・20件上限・壊れた1件で全滅しない）");

// ⑤ コード進行テキスト書き出し→読み戻し
const sections = ["Intro", null, "サビ", null];
const text = formatChordText(bars, { bpm: 112, sections });
assert.ok(text.startsWith("# Walzer chord chart BPM=112 bars=4"));
assert.ok(text.includes("# [Intro]") && text.includes("# [サビ]"));
assert.ok(text.includes("| Am7 Dm7 |"));
assert.deepEqual(parseChordText(text), bars, "書き出し→取り込みで進行が戻る");
const longBars = Array.from({ length: 9 }, (_, i) => [i % 2 ? "G7" : "C"]);
const longText = formatChordText(longBars, {});
assert.equal(longText.trim().split("\n").length, 1 + 3, "4小節ごと改行（9小節=3行）");
assert.deepEqual(parseChordText(longText), longBars);
// セクション名がコード1文字でも壊れない
const tricky = formatChordText(bars, { sections: ["B", null, null, null] });
assert.deepEqual(parseChordText(tricky), bars);
// N.C.は読み戻しで消える（既知の限界として固定）
assert.deepEqual(parseChordText(formatChordText([["N.C."], ["C"]], {})), [["C"]]);
console.log("⑤コードテキスト書き出し OK（往復一致・セクション行・N.C.限界を明示）");

console.log("test-daw4 全て通過");
