// 親切設計の続き（2027-01-01）: 最初の画面を増やさず、
// 「やったつもりで何も起きていない」操作を言葉で返す5点。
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
assert.equal(count(html, /class="timeline"/g), 0); // 拍はコード直下のまま
assert.equal(count(between(html, "言葉の説明", "</ul>"), /<li><strong>/g), 28,
  "言葉の説明は28項目のまま");

const src = between(app, "// 押したのに何が起きたか", "// 曲を変えたら");
const { dragNoopNotice, undoRedoEmptyNotice, sameValueNotice,
  resizeNoopNotice, playModeNotice } =
  new Function(`${src}; return { dragNoopNotice, undoRedoEmptyNotice, sameValueNotice, resizeNoopNotice, playModeNotice };`)();

// 1. ドラッグで何も起きなかった時（コード外／同じコード／同じ小節）
assert.ok(dragNoopNotice("chordOutside").includes("入れ替え先のコードの上で離してください"));
assert.ok(dragNoopNotice("chordSame").includes("入れ替えていません"));
assert.ok(dragNoopNotice("barSame").includes("並べ替えていません"));
for (const kind of ["chordOutside", "chordSame", "barSame"])
  assert.ok(app.includes(`dragNoopNotice("${kind}")`), kind);

// 2. Undo/Redoできるものが無い時（Ctrl+Z等の無言をなくす）
assert.ok(undoRedoEmptyNotice("undo").includes("戻せる編集がまだありません"));
assert.ok(undoRedoEmptyNotice("redo").includes("やり直せる編集がありません"));
assert.ok(app.includes("setStatus(undoRedoEmptyNotice(which))"));

// 3. 同じ値を入れ直した時は履歴を増やさず知らせる（コード／セクション／小節BPM／BPM）
assert.equal(sameValueNotice("BPM112"),
  "BPM112は既にその値なので、変えていません（履歴にも入れていません）。");
assert.equal(count(app, /setStatus\(sameValueNotice\(/g), 4);

// 4. ピアノロールの長さ変更が寄せ先で同じ長さだった時
assert.ok(resizeNoopNotice(2, "C5", 4).includes("3小節目 C5 の長さは4ステップのまま"));
assert.ok(app.includes("setStatus(resizeNoopNotice(cellBar, midiName(midi), r.lenSteps))"));

// 5. 再生モード切替: 再生中だったら止めたことをどちらの向きでも知らせる
assert.ok(playModeNotice("original", true, "song.mp3").includes("切替のため再生を止めました"));
assert.ok(playModeNotice("accomp", true, "").includes("切替のため再生を止めました"));
assert.ok(!playModeNotice("original", false, "song.mp3").includes("止めました"));
assert.ok(playModeNotice("original", false, "").includes("先に音声ファイルを解析"));
assert.ok(app.includes("setStatus(playModeNotice(playMode, wasPlaying,"));

console.log("test-kind11-mu: OK");
