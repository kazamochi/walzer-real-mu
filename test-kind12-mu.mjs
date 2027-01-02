// 親切設計の続き（2027-01-02）: 最初の画面を増やさず、
// 前の曲の持ち越し・保存失敗の無言・キーボードの居場所消失を直す5点。
// ブラウザ実機・音は未確認。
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
assert.equal(count(between(html, "言葉の説明", "</ul>"), /<li><strong>/g), 28,
  "言葉の説明は28項目のまま");

const src = between(app, "// 保存に失敗した時に", "// 曲を変えたら");
const { autosaveFailureNotice, storageDeleteFailureNotice } =
  new Function(`${src}; return { autosaveFailureNotice, storageDeleteFailureNotice };`)();

// 1. 前の曲の範囲コピーを次の曲へ持ち越さない（取り込み・復元/プロジェクトの2経路）
const clearRange = between(app, "function clearRangeClipboard()", "function syncLoopUi()");
assert.ok(clearRange.includes("rangeClipboard = null"));
assert.ok(clearRange.includes("pasteBtn.disabled = true"));
assert.ok(clearRange.includes("前のコピーは消しました"));
assert.ok(clearRange.includes("clampBarRange"), "範囲の小節番号も新しい曲に収める");
assert.equal(count(app, /clearRangeClipboard\(\);/g), 2, "setSongとapplySavedState");

// 2. 前の曲のずれ調整を次の元音源へ持ち越さない
const clearOriginal = between(app, "function clearOriginalAudio", "function setOriginalAudio");
assert.ok(clearOriginal.includes("originalOffset = 0"));
assert.ok(clearOriginal.includes("offInput.value = 0"));
assert.ok(app.includes("ずれ調整は前の曲のものだったので0秒に戻しました"));

// 3. 自動保存に失敗したら、保存できたつもりにさせない
assert.ok(autosaveFailureNotice("QuotaExceeded").includes("自動保存できませんでした（QuotaExceeded）"));
assert.ok(autosaveFailureNotice("").includes("Walzer形式で保存"));
assert.ok(!autosaveFailureNotice("").includes("（）"));
assert.ok(app.includes("el.textContent = autosaveFailureNotice(err?.message ?? err)"));

// 4. 消すのに失敗したら、消えたと言わない（自動保存・プロジェクト）
assert.equal(storageDeleteFailureNotice("自動保存", "denied"),
  "✕ 自動保存を消せませんでした: denied（まだ残っています）。");
assert.equal(count(app, /storageDeleteFailureNotice\(/g), 3, "定義＋2か所");
assert.ok(app.includes("renderProjects(); // まだ残っていることを一覧でも見せる"));

// 5. 作り直しでキーボードの居場所を失わない（ミキサー2・ドラム1・ピアノロール1）
assert.equal(count(app, /focus\(\{ preventScroll: true \}\)/g), 4);
assert.ok(app.includes('[data-mix-track="${id}"][data-mix="mute"]'));
assert.ok(app.includes('[data-drum-row="${id}"][data-drum-step="${step}"]'));
assert.ok(app.includes('[data-bar="${cellBar}"][data-step="${step}"][data-midi="${midi}"]'));

console.log("test-kind12-mu: OK");
