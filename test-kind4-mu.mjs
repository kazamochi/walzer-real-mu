// 親切設計の続き（2026-12-25）: 最初の画面を増やさず迷い・詰まりを減らす5点。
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

// 1. 再生中に曲を変えても再生ボタンが押せる状態に戻る＋押せない理由
assert.ok(app.includes("function syncTransportButtons()"));
assert.ok(between(app, "async function setSong", "// ---------- アルバム")
  .includes("syncTransportButtons()"), "setSongで同期");
assert.ok(html.includes("まだ再生していません。先に「▶ 再生」を押してください"));
assert.ok(app.includes("最後の1小節は削除できません"));

// 2. ステムのボタンが、どのステムか読み上げでも分かる
for (const phrase of [
  "だけをすぐ再生`);", "だけ鳴らす（ソロ）`);",
  "をミュート`);", "だけをWAVで保存`);",
]) assert.ok(app.includes(phrase), `ステムaria: ${phrase}`);
assert.equal(count(app, /STEM_LABELS\[name\]/g) >= 8, true);

// 3. ミキサーの音量・パンに数値表示と読み上げ（panLabelを数値検証）
const src = between(app, "function panLabel", "\n}\n") + "\n}";
const panLabel = new Function(`${src}; return panLabel;`)();
assert.equal(panLabel(0), "中央");
assert.equal(panLabel(-1), "左100");
assert.equal(panLabel(0.5), "右50");
assert.equal(panLabel(-0.004), "中央");
assert.ok(app.includes('data-mix="volumeVal"'));
assert.ok(app.includes('data-mix="panVal"'));
assert.ok(app.includes("aria-valuetext"));

// 4. 長い処理の二重実行防止（音声解析・伴奏WAV描画）
assert.ok(app.includes("let analysisBusy = false"));
assert.ok(app.includes("解析中です。終わってから次のファイルを選んでください"));
assert.ok(app.includes("fileEl.disabled = true"));
assert.ok(app.includes("analysisBusy = false")); // finallyで必ず戻す
assert.ok(app.includes('btn.setAttribute("aria-busy", "true")'));
assert.ok(app.includes('btn.removeAttribute("aria-busy")'));

// 5. 範囲入力に全小節数を伝える＋セクションジャンプの行き先
assert.ok(app.includes("function syncRangeUi()"));
for (const id of ["rangeStart", "rangeEnd", "loopStart", "loopEnd"])
  assert.ok(app.includes(`"${id}"`), `範囲欄: ${id}`);
assert.ok(app.includes("小節目で入れてください（全"));
assert.ok(app.includes("へ移動します`"));

// 拍はコード直下のまま（独立1234行なし）、言葉の説明は28項目のまま
assert.ok(app.indexOf('class="chords"') < app.indexOf('class="timeline"'));
const glossary = between(html, "言葉の説明", '<div id="transport">');
assert.equal(count(glossary, /<li>/g), 28, "言葉の説明は28項目のまま");

console.log("kind4 ok: panels=6 transportButtons=2 panLabel=4cases "
  + "stemAria=4 busyGuards=2 rangeSync=4 glossary=28");
