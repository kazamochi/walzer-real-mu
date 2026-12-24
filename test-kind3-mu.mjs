// 親切設計の続き（2026-12-24）: 最初の画面を増やさず迷いを減らす5点の検証。
// ブラウザ実機・音は未確認。HTML/JSの構造と数値ロジックを確認する。
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("./app-mu.js", import.meta.url), "utf8");
const count = (s, re) => [...s.matchAll(re)].length;
const between = (s, a, b) => {
  const i = s.indexOf(a), j = s.indexOf(b, i);
  assert.ok(i >= 0 && j > i, `区間が見つからない: ${a} .. ${b}`);
  return s.slice(i, j);
};

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
assert.equal(new Set(ids).size, ids.length, "id重複");
assert.equal(count(html, /<details class="panel/g), 6, "パネル数");
const transport = between(html, '<div id="transport">', "</div>");
assert.equal(count(transport, /<button/g), 2, "固定バーのボタン");
for (const m of app.matchAll(/\$\("([A-Za-z0-9]+)"\)/g))
  assert.ok(ids.includes(m[1]), `app参照id欠落: ${m[1]}`);

// 1. 小節範囲入力は収めて・逆順を直して知らせる（範囲コピペ／A-Bループ）
const src = between(app, "function clampBarRange", "\n}\n") + "\n}";
const clampBarRange = new Function(`${src}; return clampBarRange;`)();
assert.deepEqual(clampBarRange(2, 4, 8), { start: 1, end: 3, fixed: false });
assert.deepEqual(clampBarRange(0, 99, 8), { start: 0, end: 7, fixed: true });
assert.deepEqual(clampBarRange(5, 2, 8), { start: 1, end: 4, fixed: true });
assert.deepEqual(clampBarRange("", "", 8), { start: 0, end: 7, fixed: true });
assert.deepEqual(clampBarRange("abc", 3, 8), { start: 0, end: 2, fixed: true });
assert.equal(count(app, /小節番号は1〜/g), 2, "範囲とA-Bの案内");

// 2. 何も起きないボタンは押せなくして理由を出す
for (const phrase of [
  "この小節にはセクション名が付いていません", "この小節は基本BPMのままです",
  "先頭の小節なので前へ行けません", "最後の小節なので次へ行けません",
  "表示はいちばん低い窓です", "表示はいちばん高い窓です",
  "この小節にメロディがありません", "メロディがまだありません",
]) assert.ok(app.includes(phrase), `理由表示: ${phrase}`);

// 3. ミキサー／ドラム／ピアノロールのON・OFFが読み上げでも分かる
assert.ok(app.includes('aria-pressed="${!!t.mute}"'));
assert.ok(app.includes('aria-pressed="${!!t.solo}"'));
assert.ok(app.includes('btn.setAttribute("aria-pressed", String(!!on))'));
assert.ok(app.includes('btn.setAttribute("aria-pressed", String(!!head))'));
assert.ok(app.includes("押すとOFF→ON→アクセント→OFF"));
assert.ok(app.includes("押すと音を置きます"));

// 4. 空・範囲外入力の案内＋入力欄へ戻す＋Enterで実行
for (const phrase of [
  "この小節のBPMを入れてください（40〜240。例: 90）",
  "名前が空だったので", "$(\"sectionInput\").focus()",
  "$(\"barTempoInput\").focus()",
  '["sectionInput", "sectionSetBtn"]',
  '["projectName", "projectSaveBtn"]',
  '["barTempoInput", "barTempoSetBtn"]',
]) assert.ok(app.includes(phrase), `入力案内: ${phrase}`);
assert.equal(count(html, /inputmode="numeric"/g), 7, "数値入力7か所");

// 5. 言葉の説明を5項目追加（折りたたみ内のみ、計28）
const glossary = between(html, "言葉の説明", '<div id="transport">');
for (const term of ["伴奏再生／元音源再生", "簡易シンセ／本物エンジン",
  "スタブ", "アクセント", "カウントイン／メトロノーム"])
  assert.ok(glossary.includes(term), `言葉の説明: ${term}`);
assert.equal(count(glossary, /<li>/g), 28, "言葉の説明は23+5=28項目");
// 拍はコード直下のまま（独立1234行なし）
assert.ok(app.indexOf('class="chords"') < app.indexOf('class="timeline"'));

console.log("kind3 ok: panels=6 transportButtons=2 clampBarRange=5cases "
  + "disabledReasons=8 ariaPressed=4 inputGuides=7 glossary=28");
