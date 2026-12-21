// DAWブラッシュアップ5点の検証-mu（2026-12-21）
// ①テンポマップ ②ピアノロール4小節表示（移動の土台） ③コード入れ替え
// ④ドラムアクセント ⑤コードのボイシング
import assert from "node:assert";
import {
  normalizeTempoMap, setBarTempo, bpmForBar, barStartSecs, posToBarPhase,
  barPhaseToPos, shiftTempoForEdit, copyTempoRange, wavRenderPlan,
} from "./arrange-mu.js";
import {
  cycleDrumStep, toggleDrumStep, defaultDrumPattern, drumPatternEvents,
  defaultMixer, buildAutosave, parseAutosave,
} from "./daw-mu.js";
import { applyEdit } from "./edit-mu.js";
import { moveMelodyNote } from "./melody-mu.js";
import { createSynthPlayer, chordMidis, normalizeVoicing } from "./synth-mu.js";
import { buildMidi } from "./midi-mu.js";
import { buildWalzerData, parseWalzerData, serializeWalzerData } from "./walzer-file-mu.js";

const bars = [["Am7", "Dm7"], ["G7", "Cmaj7"], ["Fmaj7", "Bm7b5"], ["E7", "Am7"]];

// ① テンポマップ純粋ロジック
assert.deepEqual(normalizeTempoMap([120, null, 999, "90"], 4), [120, null, null, 90]);
assert.deepEqual(normalizeTempoMap(null, 3), [null, null, null]);
let tmap = setBarTempo([], 1, 60, 4);
assert.deepEqual(tmap, [null, 60, null, null]);
assert.throws(() => setBarTempo([], 0, 300, 4), /BPM/);
assert.equal(bpmForBar(tmap, 1, 120), 60);
assert.equal(bpmForBar(tmap, 0, 120), 120);
// 基本120（1小節2秒）、2小節目だけ60（4秒）→ 開始 0/2/6/8、合計10秒
const { starts, totalSec } = barStartSecs(tmap, 120, 4);
assert.deepEqual(starts, [0, 2, 6, 8]);
assert.equal(totalSec, 10);
assert.deepEqual(posToBarPhase(tmap, 120, 4, 5), { bar: 1, phase: 0.75 });
assert.deepEqual(posToBarPhase(tmap, 120, 4, 0), { bar: 0, phase: 0 });
assert.ok(Math.abs(barPhaseToPos(tmap, 120, 4, 1, 0.75) - 5) < 1e-9);
assert.ok(Math.abs(barPhaseToPos(tmap, 120, 4, 3, 0.5) - 9) < 1e-9);
// 編集追従: 複製はテンポも複製、移動で追従、貼り付けは持ってくる
assert.deepEqual(shiftTempoForEdit(tmap, { type: "duplicateBar", bar: 1 }, 5),
  [null, 60, 60, null, null]);
assert.deepEqual(shiftTempoForEdit(tmap, { type: "moveBar", from: 1, to: 3 }, 4),
  [null, null, null, 60]);
assert.deepEqual(shiftTempoForEdit(tmap, { type: "insertBar", index: 0 }, 5),
  [null, null, 60, null, null]);
assert.deepEqual(copyTempoRange(tmap, 0, 1, 4), [null, 60]);
assert.deepEqual(
  shiftTempoForEdit(tmap, { type: "pasteBars", index: 4, bars: bars.slice(0, 2) }, 6, [null, 60]),
  [null, 60, null, null, null, 60]);
// WAV計画: 小節ごとのBPMで合計
const plan = wavRenderPlan({ barCount: 4, bpm: 120, loops: 2, barBpms: [120, 60, 120, 120] });
assert.equal(plan.musicSec, 20, "1周10秒×2");
assert.equal(wavRenderPlan({ barCount: 4, bpm: 120, loops: 1 }).musicSec, 8, "従来通り");
// 保存往復
const auto = parseAutosave(buildAutosave({ bars, bpm: 120, tempoMap: tmap, voicing: "open" }));
assert.deepEqual(auto.tempoMap, tmap);
assert.equal(auto.voicing, "open");
assert.deepEqual(parseAutosave(buildAutosave({ bars, bpm: 120 })).tempoMap,
  [null, null, null, null], "旧保存はテンポ変更なし");
const walzer = parseWalzerData(serializeWalzerData(
  buildWalzerData({ bars, bpm: 120, tempoMap: tmap, voicing: "low" })));
assert.deepEqual(walzer.tempoMap, tmap);
assert.equal(walzer.voicing, "low");
console.log("①テンポマップ純粋ロジック OK（開始秒0/2/6/8・合計10秒・編集追従・保存往復）");

// ① シンセ実スケジュール（モックCtx）: 2小節目だけ半分の速さ
function mockCtx() {
  const starts = [];
  const node = () => ({
    gain: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {},
      exponentialRampToValueAtTime() {} },
    pan: { value: 0 },
    frequency: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} },
    delayTime: { value: 0 }, type: "", buffer: null, fftSize: 0,
    connect() {}, start(t) { starts.push(t); }, stop() {}, onended: null,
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
  bars, bpm: 120, intensity: 0.7, instrument: "keys",
  kuiFlags: bars.map(() => false), mixer: defaultMixer(), tempoMap: tmap,
}));
player.start(0);
ctx.currentTime = 5.06; // 開始0.06 + 5秒 = 2小節目の75%地点
await new Promise((r) => setTimeout(r, 80));
let info = player.positionInfo();
assert.equal(info.bar, 1, `5秒時点は2小節目（実際${info.bar + 1}）`);
assert.ok(Math.abs(info.phase - 0.75) < 0.02, `位相${info.phase}`);
const paused = player.pause();
assert.ok(Math.abs(paused - 5) < 0.05, `停止位置${paused}秒（再開で同じ所に戻る）`);
// 途中位置から再開
const ctxB = mockCtx();
const playerB = createSynthPlayer(ctxB, () => ({
  bars, bpm: 120, intensity: 0.7, instrument: "keys",
  kuiFlags: bars.map(() => false), mixer: defaultMixer(), tempoMap: tmap,
}));
playerB.start(9); // 4小節目の半分
ctxB.currentTime = 0.06; // 開始待ち0.06秒を過ぎた時点
info = playerB.positionInfo();
assert.equal(info.bar, 3);
assert.ok(Math.abs(info.phase - 0.5) < 0.02, `再開位相${info.phase}`);
playerB.pause();
// オフライン描画の長さ
const renderer = createSynthPlayer(mockCtx(), () => ({
  bars, bpm: 120, intensity: 0.7, instrument: "keys",
  kuiFlags: bars.map(() => false), mixer: defaultMixer(), tempoMap: tmap,
}));
assert.equal(renderer.renderOffline(2), 20, "WAV描画 10秒×2ループ");
console.log("①テンポマップ再生 OK（5秒で2小節目75%・停止/再開位置・WAV長20秒）");

// ① MIDIテンポイベント: 変わる小節頭にだけ入る
function parseMidi(bytes) {
  // 最小パーサ: トラック0のテンポ(FF51)と全ノートオンを拾う
  let pos = 14;
  const tracks = [];
  const readVlq = (b, p) => {
    let v = 0;
    while (true) { const x = b[p++]; v = (v << 7) | (x & 0x7f); if (!(x & 0x80)) break; }
    return [v, p];
  };
  while (pos < bytes.length) {
    const len = (bytes[pos + 4] << 24) | (bytes[pos + 5] << 16) | (bytes[pos + 6] << 8) | bytes[pos + 7];
    let p = pos + 8;
    const end = p + len;
    let tick = 0, running = 0;
    const events = [];
    while (p < end) {
      let delta; [delta, p] = readVlq(bytes, p);
      tick += delta;
      let status = bytes[p];
      if (status & 0x80) { running = status; p++; } else status = running;
      if (status === 0xff) {
        const type = bytes[p++];
        let mlen; [mlen, p] = readVlq(bytes, p);
        events.push({ tick, meta: type, data: [...bytes.slice(p, p + mlen)] });
        p += mlen;
      } else if (status === 0xf0 || status === 0xf7) {
        let mlen; [mlen, p] = readVlq(bytes, p);
        p += mlen;
      } else {
        const hi = status & 0xf0;
        const nData = hi === 0xc0 || hi === 0xd0 ? 1 : 2;
        events.push({ tick, status, data: [...bytes.slice(p, p + nData)] });
        p += nData;
      }
    }
    tracks.push(events);
    pos = end;
  }
  return tracks;
}
const midi = buildMidi({ bars, bpm: 120, kuiFlags: bars.map(() => false), tempoMap: tmap });
const tempos = parseMidi(midi.bytes)[0].filter((e) => e.meta === 0x51)
  .map((e) => ({ tick: e.tick, bpm: Math.round(60000000 / ((e.data[0] << 16) | (e.data[1] << 8) | e.data[2])) }));
assert.deepEqual(tempos, [
  { tick: 0, bpm: 120 },
  { tick: 1920, bpm: 60 },   // 2小節目頭
  { tick: 3840, bpm: 120 },  // 3小節目で戻る
], `MIDIテンポ ${JSON.stringify(tempos)}`);
const midiPlain = buildMidi({ bars, bpm: 120, kuiFlags: bars.map(() => false) });
assert.equal(parseMidi(midiPlain.bytes)[0].filter((e) => e.meta === 0x51).length, 1,
  "テンポマップなしは従来通り1件");
console.log("①MIDIテンポ OK（120→60→120、tick 0/1920/3840）");

// ② ピアノロール4小節表示の土台: 小節をまたぐドラッグ移動
const mel = [{ bar: 0, step: 14, midi: 69, lenSteps: 2 }];
let r = moveMelodyNote(mel, { bar: 0, step: 14, midi: 69 }, { bar: 2, step: 0, midi: 72 });
assert.equal(r.moved, true);
assert.deepEqual(r.melody[0], { bar: 2, step: 0, midi: 72, lenSteps: 2 });
console.log("②ピアノロール小節またぎ移動 OK（1小節目→3小節目）");

// ③ コード入れ替え
let st = { bars: bars.map((b) => [...b]), kui: bars.map(() => ({ status: "kui", advanceBeats: 0.25 })) };
let next = applyEdit(st, { type: "swapChords", fromBar: 0, fromSlot: 0, toBar: 3, toSlot: 1 });
assert.equal(next.bars[0][0], "Am7"); // 4小節目後半もAm7なので見た目は同じ→別で確認
next = applyEdit(st, { type: "swapChords", fromBar: 0, fromSlot: 1, toBar: 1, toSlot: 0 });
assert.deepEqual(next.bars[0], ["Am7", "G7"]);
assert.deepEqual(next.bars[1], ["Dm7", "Cmaj7"]);
assert.equal(next.kui[0], null, "入れ替えた境界の食い判別は消える");
assert.equal(next.kui[1], null);
assert.deepEqual(st.bars, bars, "元の状態は変えない");
// 1コード小節の後半（表示だけの複製）との入れ替えは実体化する
next = applyEdit({ bars: [["C"], ["F", "G"]], kui: null },
  { type: "swapChords", fromBar: 0, fromSlot: 1, toBar: 1, toSlot: 0 });
assert.deepEqual(next.bars, [["C", "F"], ["C", "G"]]);
assert.throws(() => applyEdit(st, { type: "swapChords", fromBar: 0, fromSlot: 9, toBar: 1, toSlot: 0 }),
  /コード位置/);
console.log("③コード入れ替え OK（小節またぎ・判別無効化・1コード小節の実体化）");

// ④ ドラムアクセント
let pat = defaultDrumPattern();
pat = cycleDrumStep(pat, "snare", 4); // ON→アクセント
assert.equal(pat.snare[4], 2);
pat = cycleDrumStep(pat, "snare", 4); // アクセント→OFF
assert.equal(pat.snare[4], false);
pat = cycleDrumStep(pat, "snare", 4); // OFF→ON
assert.equal(pat.snare[4], true);
// toggleDrumStepの従来の意味は変えない
assert.equal(toggleDrumStep(defaultDrumPattern(), "snare", 4).snare[4], false);
const accentPat = cycleDrumStep(defaultDrumPattern(), "kick", 0);
const kickEv = drumPatternEvents(accentPat).find((e) => e.type === "kick" && e.beat === 0);
assert.equal(kickEv.accent, true);
assert.equal(drumPatternEvents(defaultDrumPattern())
  .every((e) => e.accent === false), true, "既定はアクセントなし");
// MIDIベロシティ: アクセントキック127、通常110
const drumNotesOf = (bytes) => parseMidi(bytes)
  .flatMap((t) => t.filter((e) => (e.status & 0xf0) === 0x90 && (e.status & 0x0f) === 9));
const accMidi = buildMidi({ bars, bpm: 120, kuiFlags: bars.map(() => false), drumPattern: accentPat });
const kicks = drumNotesOf(accMidi.bytes).filter((e) => e.data[0] === 36);
assert.ok(kicks.some((e) => e.data[1] === 127), "アクセントはベロシティ127");
assert.ok(kicks.some((e) => e.data[1] === 110), "通常は110のまま");
// 保存往復でアクセントが残る
const savedPat = parseAutosave(buildAutosave({ bars, bpm: 120, drumPattern: accentPat }));
assert.equal(savedPat.drumPattern.kick[0], 2);
console.log("④ドラムアクセント OK（OFF→ON→強→OFF・MIDI 127/110・保存往復）");

// ⑤ ボイシング
assert.equal(normalizeVoicing("open"), "open");
assert.equal(normalizeVoicing("bogus"), "close");
const close = chordMidis("Cmaj7", "close");
const open = chordMidis("Cmaj7", "open");
const low = chordMidis("Cmaj7", "low");
assert.deepEqual(close, chordMidis("Cmaj7"), "既定は従来通り");
assert.equal(open.length, close.length, "音数は変わらない");
assert.ok(Math.max(...open) - Math.min(...open) > Math.max(...close) - Math.min(...close),
  "オープンは広がる");
assert.deepEqual(low, close.map((m) => m - 12), "低音寄せは1オクターブ下");
for (const name of ["Am7", "G7", "Bm7b5", "E7", "Fmaj7", "C", "Dm9"]) {
  for (const v of ["close", "open", "low"]) {
    const notes = chordMidis(name, v);
    assert.ok(notes.length >= 3 && new Set(notes).size === notes.length,
      `${name}/${v} 重複なし ${notes}`);
    assert.ok(notes.every((m) => m >= 36 && m <= 84), `${name}/${v} 音域 ${notes}`);
  }
}
// MIDIにも反映（コードトラックの音高が変わる）
const chordPitches = (bytes) => [...new Set(parseMidi(bytes)[1]
  .filter((e) => (e.status & 0xf0) === 0x90).map((e) => e.data[0]))].sort((a, b) => a - b);
const closeMidi = buildMidi({ bars, bpm: 120, kuiFlags: bars.map(() => false), intensity: 0 });
const lowMidi = buildMidi({ bars, bpm: 120, kuiFlags: bars.map(() => false), intensity: 0, voicing: "low" });
assert.deepEqual(chordPitches(lowMidi.bytes),
  chordPitches(closeMidi.bytes).map((m) => m - 12), "MIDIでも1オクターブ下");
console.log("⑤ボイシング OK（クローズ従来通り・オープン広がる・低音寄せ-12・MIDI反映）");

console.log("test-daw5 全て通過");
