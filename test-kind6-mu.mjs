// 親切設計の続き（2026-12-27）: 最初の画面を増やさず、失う・迷う所を減らす5点。
// ブラウザ実機・音は未確認。HTML/JSの構造と確認文の数値ロジックを確認する。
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

// 1+2. 失う前の確認文（数値ロジック）
const src = between(app, "function discardConfirmMessage", "// 取り込みで変わる現在曲の状態");
const { discardConfirmMessage, projectSaveWarning } = new Function(
  `${src.replace(/function confirmDiscardEdits[\s\S]*?\n}\n/, "")}`
  + "; return { discardConfirmMessage, projectSaveWarning };")();
assert.equal(discardConfirmMessage(false, "読み込む"), null); // 編集なしは聞かない
assert.ok(discardConfirmMessage(true, "「曲A」を読み込む").includes("自動保存も新しい曲で上書き"));
assert.ok(discardConfirmMessage(true, "読み込む").includes("Walzer形式で保存"));
assert.equal(projectSaveWarning(["a"], "b", 20), null);
assert.ok(projectSaveWarning(["a", "b"], "a", 20).includes("上書きすると前の保存は元に戻せません"));
const full = Array.from({ length: 20 }, (_, i) => `p${i}`);
assert.ok(projectSaveWarning(full, "new", 20).includes("いちばん古い「p19」が消えます"));
assert.ok(projectSaveWarning(full, "p0", 20).includes("上書き")); // 満杯でも同名は上書き扱い
// 曲切替5経路（アルバム/プロジェクト/テキスト/Walzer/音声解析）で確認する
assert.equal(count(app, /confirmDiscardEdits\(/g), 6); // 定義1+呼び出し5
assert.ok(app.includes("editHistory.canUndo || editHistory.canRedo"));

// 3. 選択欄・入力欄の行き先
for (const phrase of [
  "伴奏の楽器を選びます。簡易シンセは次の小節から",
  "コードの音の積み方を変えます（簡易シンセ再生とMIDIに反映）",
  "次に置くメロディの音の長さです",
  "ピアノロールに何小節分を表示するか",
  "コード進行を貼り付ける欄です",
  "曲の速さ（40〜240）",
  "選択中のコードのルート（土台の音）を変えます",
  "ベース音を別に付けると分数コード",
]) assert.ok(html.includes(phrase) || app.includes(phrase), phrase);

// 4. 残っていたボタンの行き先（静的title＋選択小節入りの動的title）
for (const phrase of [
  "貼り付けたコード進行を読み込んで、いまの曲と入れ替えます",
  "全コードを半音上げます（元に戻すで戻せます）",
  "指定した小節の範囲をコピーします",
  "いまの曲をこのブラウザに名前を付けて保存します",
  "曲に合わせて数回叩くと",
  "${selBar + 1}小節目の後ろに小節を追加します",
  "${selBar + 1}小節目をA-Bループの始まり（A）にします",
]) assert.ok(html.includes(phrase) || app.includes(phrase), phrase);

// 5. ラジオ／チェックの効き先（簡易シンセのみ等の限界も含む）
for (const phrase of [
  "読み取ったコード進行を伴奏として鳴らします",
  "全小節で次コードを先取りします（演出。",
  "拍ごとにクリックを鳴らします（簡易シンセ再生の時だけ）",
  "再生が始まる前に4拍数えます（簡易シンセ再生の時だけ）",
  "解析中です。終わるまでステム分離の有無は変えられません",
  "決めた小節の範囲だけを繰り返します（簡易シンセ再生と伴奏WAV書き出しに反映）",
]) assert.ok(html.includes(phrase) || app.includes(phrase), phrase);

// 拍はコード直下のまま（独立1234行なし）、言葉の説明は28項目のまま
assert.ok(app.indexOf('class="chords"') < app.indexOf('class="timeline"'));
const glossary = between(html, "言葉の説明", '<div id="transport">');
assert.equal(count(glossary, /<li>/g), 28, "言葉の説明は28項目のまま");

console.log("kind6 ok: panels=6 transportButtons=2 discard=3cases projectWarn=4cases "
  + "switchGuards=5 selectTitles=8 buttonTitles=7 toggleTitles=6 glossary=28");
