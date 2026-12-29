// 親切設計の続き（2026-12-23）: 最初の画面を増やさず迷いを減らす5点の検証。
// ブラウザ実機・音は未確認。HTML/CSS/JSの構造と数値ロジックを確認する。
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("./redesign-mu.css", import.meta.url), "utf8");
const app = readFileSync(new URL("./app-mu.js", import.meta.url), "utf8");
const count = (s, re) => [...s.matchAll(re)].length;
const between = (s, a, b) => {
  const i = s.indexOf(a), j = s.indexOf(b, i);
  assert.ok(i >= 0 && j > i, `区間が見つからない: ${a} .. ${b}`);
  return s.slice(i, j);
};

// 前提: パネル6枚・固定バーは再生/停止＋自動スクロールだけ（増やしていない）
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
assert.equal(new Set(ids).size, ids.length, "id重複");
assert.equal(count(html, /<details class="panel/g), 6, "パネル数");
const transport = between(html, '<div id="transport">', "</div>");
assert.equal(count(transport, /<button/g), 2, "固定バーのボタン");
assert.equal(count(transport, /type="checkbox"/g), 1, "固定バーのチェック");
for (const m of app.matchAll(/\$\("([A-Za-z0-9]+)"\)/g))
  assert.ok(ids.includes(m[1]), `app参照id欠落: ${m[1]}`);

// 1. 入力の範囲外は直して知らせる（BPM 40〜240／ずれ -30〜30秒／空テキスト案内）
//    clampBpm 本体を app から切り出して数値で検証する
const clampSrc = between(app, "function clampBpm", "\n}\n") + "\n}";
const clampBpm = new Function(`${clampSrc}; return clampBpm;`)();
assert.deepEqual(clampBpm(112), { bpm: 112, fixed: false });
assert.deepEqual(clampBpm(10), { bpm: 40, fixed: true });
assert.deepEqual(clampBpm(999), { bpm: 240, fixed: true });
assert.deepEqual(clampBpm(""), { bpm: 112, fixed: true });
assert.deepEqual(clampBpm("abc", 90), { bpm: 90, fixed: true });
assert.ok(app.includes("BPMは40〜240で入れてください"));
assert.ok(app.includes("ずれ調整は-30〜30秒で入れてください"));
assert.ok(app.includes("コード進行が空です。例のように貼ってください"));
assert.ok(app.includes("コードとして読み取れませんでした"));

// 2. 押せない理由を title で出す（削除/移動/Undo/Redo/貼り付け/編集欄）
for (const phrase of [
  "最後の1小節は削除できません", "先頭の小節なので前へ動かせません",
  "最後の小節なので後ろへ動かせません", "戻せる編集がまだありません",
  "やり直せる編集がまだありません", "先に「範囲をコピー」を押してください",
  "このコード表記はここでは直せません",
]) assert.ok(app.includes(phrase) || html.includes(phrase), `理由表示: ${phrase}`);

// 3. 状態表示は読み上げ対象、固定バー各部に説明 title
assert.ok(html.includes('<div id="status" role="status" aria-live="polite">'));
assert.ok(transport.includes('title="いまの曲を再生します'));
assert.ok(transport.includes('title="まだ再生していません'));
assert.ok(transport.includes("手でスクロールすると自動でOFFになります"));

// 4. 言葉の説明に、パネルで使う言葉を5項目追加（折りたたみ内のみ）
const glossary = between(html, "言葉の説明", '<div id="transport">');
for (const term of ["ルート・種類・ベース音", "セクション", "強度",
  "自動保存／プロジェクト", "BTC／Demucs解析"])
  assert.ok(glossary.includes(term), `言葉の説明: ${term}`);
assert.ok(count(glossary, /<li>/g) >= 23, "言葉の説明は23項目以上（後日追加可）");

// 5. 読みやすさ・押しやすさ・動きの好み（表示情報は増やさない）
assert.match(css, /\.hint,\.legend\{color:#b7c0d1\}/);
assert.match(css, /\.barToolBtn\{min-height:2rem/);
assert.match(css, /\.drumStep,\.rollCell\{min-height:2rem\}/);
assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
assert.equal(count(app, /behavior: scrollBehavior\(\)/g), 3, "スクロール3か所が設定追従（自動・曲選択・セクションジャンプ）");
assert.ok(!app.includes('behavior: "smooth"'), "滑らかスクロールの直書きなし");
// 拍はコード直下のまま（独立1234行なし）
assert.ok(app.indexOf('class="chords"') < app.indexOf('class="timeline"'));

console.log("kind2 ok: panels=6 transportButtons=2 clampBpm=5cases "
  + "disabledReasons=7 glossary>=23 scrollBehavior=3");
