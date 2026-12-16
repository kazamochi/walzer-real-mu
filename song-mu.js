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
