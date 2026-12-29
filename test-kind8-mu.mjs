// 親切設計の続き（2026-12-29）: 最初の画面を増やさず、無言の変更と古い案内を減らす5点。
// ブラウザ実機・音は未確認。HTML/JSの構造と表示ロジックの数値を確認する。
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

const ids = [...html.matchAll(/\bid="([^\"]+)"/g)].map((m) => m[1]);
assert.equal(new Set(ids).size, ids.length, "id重複");
assert.equal(count(html, /<details class="panel/g), 6, "パネル数");
const transport = between(html, '<div id="transport">', "</div>");
assert.equal(count(transport, /<button/g), 2, "固定バーのボタン");
for (const m of app.matchAll(/\$\("([A-Za-z0-9]+)"\)/g))
  assert.ok(ids.includes(m[1]), `app参照id欠落: ${m[1]}`);
assert.equal(count(html, /class="timeline"/g), 0); // 拍はコード直下のまま

// 1. セクションジャンプは実際にその小節へスクロールして知らせる
assert.ok(app.includes("barEls[bar]?.bar.scrollIntoView"));
assert.ok(app.includes("小節目「${label}」へ移動しました"));

// 2. 楽器変更を知らせる（効くタイミング付き）
assert.ok(app.includes("楽器を「${label}」にしました（簡易シンセ再生は次の小節から"));
assert.ok(html.includes("簡易シンセは次の小節から、本物エンジンは次の再生から効きます"));

// 3. ずれ調整: 範囲外・空は直して知らせ、範囲内でも方向を知らせる
const src = between(app, "// 元音源のずれ調整は", "// 曲を変えたら");
const { clampOffset, offsetLabel, toggleNotice } =
  new Function(`${src}; return { clampOffset, offsetLabel, toggleNotice };`)();
assert.deepEqual(clampOffset("2.5"), { offset: 2.5, fixed: false });
assert.deepEqual(clampOffset("99"), { offset: 30, fixed: true });
assert.deepEqual(clampOffset("-99"), { offset: -30, fixed: true });
assert.deepEqual(clampOffset(""), { offset: 0, fixed: true });
assert.deepEqual(clampOffset("abc"), { offset: 0, fixed: true });
assert.equal(offsetLabel(0), "ずれなし（0秒）");
assert.equal(offsetLabel(2.5), "チャートを2.5秒進める");
assert.equal(offsetLabel(-1), "チャートを1秒遅らせる");
assert.ok(app.includes("ずれ調整: ${offsetLabel(offset)}ようにしました"));

// 4. 曲切替で前の曲の案内（アルバム説明・タップ結果）を残さない
assert.equal(count(app, /clearStaleSongNotes\(\);/g), 2, "setSongとapplySavedState");
assert.ok(app.includes('const lib = $("libraryInfo"); if (lib) lib.textContent = "";'));
assert.equal(count(app, /let tapTimes/g), 1, "tapTimes宣言は1か所");

// 5. チェックの効き先を知らせる
assert.ok(toggleNotice("metronome", true).includes("簡易シンセ再生の時だけ"));
assert.ok(toggleNotice("countIn", true).includes("次に再生を始める時"));
assert.ok(toggleNotice("useDemucs", true).includes("約176MB"));
assert.ok(toggleNotice("useDemucs", false).includes("分離なし"));
assert.ok(toggleNotice("autoScroll", false).includes("OFF"));
assert.ok(app.includes('toggleNotice("autoScroll", autoScrollEl.checked)'));
assert.ok(app.includes('["useDemucs", "useDemucs"]'));

console.log("test-kind8-mu: OK");
