// Walzer本物エンジン試作の楽曲定義-mu
// 条件: 小節内コードチェンジ（1小節1コード禁止）/ 食い（次小節コードを4拍目裏で先取り）/ 裏打ち
// 記法メモ: < > の中は1小節分を [ ] で包む（包まないと展開されないことをNodeで確認済み）
import { chord, note, song, sound, stack } from "walzerjs";

// 8小節進行（各小節2コード）: Am7 Dm7 | G7 Cmaj7 | Fmaj7 Bm7b5 | E7 Am7 | (繰返し) ... Fmaj7 E7 | E7 Am7
const bars = [
  ["Am7", "Dm7", "G7"],
  ["G7", "Cmaj7", "Fmaj7"],
  ["Fmaj7", "Bm7b5", "E7"],
  ["E7", "Am7", "Am7"],
  ["Am7", "Dm7", "G7"],
  ["G7", "Cmaj7", "Fmaj7"],
  ["Fmaj7", "E7", "E7"],
  ["E7", "Am7", "Am7"],
];
const roots = [
  ["a1", "d2", "g1"],
  ["g1", "c2", "f1"],
  ["f1", "b1", "e2"],
  ["e2", "a1", "a1"],
  ["a1", "d2", "g1"],
  ["g1", "c2", "f1"],
  ["f1", "e2", "e2"],
  ["e2", "a1", "a1"],
];

// 視覚表示用メタデータ（app-mu.js のコードチャート／プレイヘッドと共有）
export const BPM = 112;
export const BAR_COUNT = 8;
export const BEATS_PER_BAR = 4;
// 各小節 [1拍目コード, 3拍目コード, 4拍目裏で食う次コード]
export const CHART = bars;
export const ROOTS = roots;

export function makeSong() {
  // キーズ: 1拍目コードA、3拍目コードB、4拍目裏（0.9375小節）で次小節コードを食い
  const keysPat =
    "<" +
    bars.map(([a, b, next]) => `[${a} ~ ${b} [~ ~ ~ ${next}]]`).join(" ") +
    ">";
  const keys = chord(keysPat).voicing().sound("keys").gain(0.08).room(0.35);

  // ベース: ルート＋裏の動き、4拍目裏で次ルートへ食い
  const bassPat =
    "<" +
    roots
      .map(([a, b, next]) => `[[${a} ~ ~ ${a}] [~ ~ ${a} ~] [${b} ~ ~ ${b}] [~ ~ ~ ${next}]]`)
      .join(" ") +
    ">";
  const bass = note(bassPat).sound("bass").gain(0.22).duck(0.35);

  // ドラム: キック＋裏打ちスネア（2・4拍目）＋16分ハット（裏アクセント、4拍目裏オープン）
  const kick = sound("[bd ~ ~ ~][~ ~ ~ bd][~ ~ bd ~][~ ~ ~ ~]").gain(0.9);
  const snare = sound("[~ ~ ~ ~][sd ~ ~ ~][~ ~ ~ ~][sd ~ ~ sd]").gain(0.7);
  const hat = sound("[hh ~ hh ~][hh ~ hh ~][hh ~ hh ~][hh ~ hh oh]").gain(0.35);
  const drums = stack(kick, snare, hat);

  // 上物（intensity 0.5〜）: 裏打ちコードスタブ（8分の裏）
  const stabPat =
    "<" +
    bars
      .map(([a, b, next]) => `[[~ ${a}] [~ ${a}] [~ ${b}] [~ ${next}]]`)
      .join(" ") +
    ">";
  const stab = chord(stabPat).voicing().sound("keys").gain(0.05).room(0.25);

  return song(
    { title: "Walzer Real Mu", bpm: 112, bars: 8, seed: 7 },
    { drums, bass, keys, 0.5: { stab } },
  );
}

export default makeSong();

// 取り込んだ進行（bars: [[コード,...],...]）から曲を作る
// 食い: 4拍目末尾で次小節頭コードを先取り / 裏打ちスネア+スタブは既存パターン
const ROOT_PC = { C:0,"C#":1,Db:1,D:2,"D#":3,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,"G#":8,Ab:8,A:9,"A#":10,Bb:10,B:11 };
export function chordRootNote(chordName) {
  const m = chordName.match(/^([A-G](?:#|b)?)/);
  if (!m) return "c2";
  const pc = ROOT_PC[m[1]] ?? 0;
  const names = ["c","c#","d","d#","e","f","f#","g","g#","a","a#","b"];
  return names[pc] + (pc >= 7 ? "1" : "2");
}
export function makeSongFromBars(barsIn, bpm = 112, instrument = "keys", kuiFlags = null) {
  const bars = barsIn.map((b) => (b.length ? b : ["C"]));
  const n = bars.length;
  const head = (i) => bars[((i % n) + n) % n][0];
  // 食いは判別結果に基づく演出。kuiFlags[i]=false の小節は次コードを先取りしない
  const kuiAt = (i) => (kuiFlags ? !!kuiFlags[i] : true);
  const keysPat = "<" + bars.map((b, i) => {
    const next = head(i + 1);
    const tail = kuiAt(i) ? next : "~";
    if (b.length >= 4) return `[${b[0]} ${b[1]} ${b[2]} [${b[3]} ~ ~ ${tail}]]`;
    if (b.length === 3) return `[${b[0]} ~ ${b[1]} [${b[2]} ~ ~ ${tail}]]`;
    if (b.length === 2) return `[${b[0]} ~ ${b[1]} [~ ~ ~ ${tail}]]`;
    return `[${b[0]} ~ ${b[0]} [~ ~ ~ ${tail}]]`;
  }).join(" ") + ">";
  const keys = chord(keysPat).voicing().sound(instrument).gain(0.09).room(0.35);
  const bassPat = "<" + bars.map((b, i) => {
    const a = chordRootNote(b[0]), c = chordRootNote(b[Math.min(1, b.length - 1)]), nx = chordRootNote(head(i + 1));
    return `[[${a} ~ ~ ${a}] [~ ~ ${a} ~] [${c} ~ ~ ${c}] [~ ~ ~ ${kuiAt(i) ? nx : "~"}]]`;
  }).join(" ") + ">";
  const bass = note(bassPat).sound("bass").gain(0.22).duck(0.35);
  const kick = sound("[bd ~ ~ ~][~ ~ ~ bd][~ ~ bd ~][~ ~ ~ ~]").gain(0.9);
  const snare = sound("[~ ~ ~ ~][sd ~ ~ ~][~ ~ ~ ~][sd ~ ~ sd]").gain(0.7);
  const hat = sound("[hh ~ hh ~][hh ~ hh ~][hh ~ hh ~][hh ~ hh oh]").gain(0.35);
  const drums = stack(kick, snare, hat);
  const stabPat = "<" + bars.map((b, i) => {
    const a = b[0], c = b[Math.min(1, b.length - 1)], nx = head(i + 1);
    return `[[~ ${a}] [~ ${a}] [~ ${c}] [~ ${kuiAt(i) ? nx : c}]]`;
  }).join(" ") + ">";
  const stab = chord(stabPat).voicing().sound(instrument).gain(0.05).room(0.25);
  return song({ title: "Imported Mu", bpm, bars: n, seed: 7 }, { drums, bass, keys, 0.5: { stab } });
}
