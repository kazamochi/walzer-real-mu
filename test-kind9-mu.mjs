// 親切設計の続き（2026-12-30）: 最初の画面を増やさず、無言の変更を減らす5点。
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

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
assert.equal(new Set(ids).size, ids.length, "id重複");
assert.equal(count(html, /<details class="panel/g), 6, "パネル数");
const transport = between(html, '<div id="transport">', "</div>");
assert.equal(count(transport, /<button/g), 2, "固定バーのボタン");
for (const m of app.matchAll(/\$\("([A-Za-z0-9]+)"\)/g))
  assert.ok(ids.includes(m[1]), `app参照id欠落: ${m[1]}`);
assert.equal(count(html, /class="timeline"/g), 0); // 拍はコード直下のまま

const src = between(app, "// ソロ/ミュートで", "// 曲を変えたら");
const { audibleLabels, soloMuteNotice, sliderNotice, selectNotice } =
  new Function(`${src}; return { audibleLabels, soloMuteNotice, sliderNotice, selectNotice };`)();
const items = (a) => a.map(([label, mute, solo]) => ({ label, mute, solo }));

// 1. ミキサーのソロ/ミュートで「いま何が鳴るか」を知らせる
assert.deepEqual(audibleLabels(items([["コード", false, false], ["ドラム", false, false]])),
  ["コード", "ドラム"]);
assert.deepEqual(audibleLabels(items([["コード", false, true], ["ドラム", false, false]])),
  ["コード"]);
assert.deepEqual(audibleLabels(items([["コード", true, true], ["ドラム", false, false]])),
  ["ドラム"]); // ミュートがソロに勝つ
assert.deepEqual(audibleLabels(items([["コード", true, false]])), []);
assert.ok(soloMuteNotice("ミキサー", "ドラム", "mute", true,
  items([["コード", false, false], ["ドラム", true, false]]), "範囲")
  .includes("いま鳴るのは コード です"));
assert.ok(soloMuteNotice("ミキサー", "コード", "mute", true,
  items([["コード", true, false]]), "範囲").includes("鳴るものがありません"));
assert.ok(app.includes('soloMuteNotice("ミキサー", label, "mute"'));
assert.ok(app.includes('soloMuteNotice("ミキサー", label, "solo"'));

// 2. ステムのソロ/ミュートでも同じく知らせる（WAV保存の組み合わせ含む）
assert.ok(app.includes('soloMuteNotice("ステム", STEM_LABELS[name], "solo"'));
assert.ok(app.includes('soloMuteNotice("ステム", STEM_LABELS[name], "mute"'));
assert.ok(app.includes("「いま鳴る組み合わせ」WAV保存に反映"));

// 3. つまみを離した時に値と効く範囲を知らせる（動かす間は知らせない）
assert.ok(sliderNotice("intensity", "強度", "70%（裏打ちスタブ入り）").includes("事前描画mp3には効きません"));
assert.ok(sliderNotice("reverb", "リバーブ", "25%").includes("MIDI・本物エンジンには入りません"));
assert.ok(sliderNotice("swing", "スウィング", "50%").includes("MIDIに反映"));
assert.ok(sliderNotice("mixerVolume", "コードの音量", "120%").includes("ベロシティ"));
assert.ok(sliderNotice("mixerPan", "コードのパン", "左50").includes("本物エンジン再生には未反映"));
for (const id of ["fxReverb", "fxDelay", "swingRange"])
  assert.ok(app.includes(`$("${id}").addEventListener("change"`), id);
assert.ok(app.includes('slider.addEventListener("change"'));
assert.ok(app.includes('volEl.addEventListener("change"'));
assert.ok(app.includes('panEl.addEventListener("change"'));

// 4. 音の長さ・WAVループの選択で、次に何へ効くかを知らせる
assert.ok(selectNotice("rollLength", "8分").includes("次に置く音は8分"));
assert.ok(selectNotice("rollLength", "8分").includes("置いてある音の長さは変わりません"));
assert.ok(selectNotice("wavLoops", "2回").includes("曲を2回繰り返して"));
assert.ok(app.includes('$("rollLength")?.addEventListener("change"'));
assert.ok(app.includes('$("wavLoops")?.addEventListener("change"'));

// 5. ピアノロールの表示移動（オクターブ・前後小節）を知らせる
assert.ok(app.includes("ピアノロールの表示を ${midiName(rollWindowLow)}"));
assert.ok(app.includes("置いてある音は消えません"));
assert.equal(count(app, /ピアノロール: \$\{selBar \+ 1\}小節目を表示しています/g), 2);

console.log("test-kind9-mu: OK");
