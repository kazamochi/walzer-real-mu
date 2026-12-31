// 親切設計の続き（2026-12-31）: 最初の画面を増やさず、押したのに
// 何が起きたか分からない操作を減らす5点。ブラウザ実機・音は未確認。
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
const { albumNotice, chordSelectNotice, barSeekNotice, cancelNotice, rangeCopyNotice } =
  new Function(`${src}; return { albumNotice, chordSelectNotice, barSeekNotice, cancelNotice, rangeCopyNotice };`)();

// 1. アルバム切替: 一覧表示だけで曲は変わっていないこと＋フォーカス復帰
assert.ok(albumNotice("作曲", 30, false).includes("30曲"));
assert.ok(albumNotice("作曲", 30, false).includes("いまの曲はまだ変わっていません"));
assert.ok(albumNotice("作曲", 30, true).includes("既に表示しています"));
assert.ok(app.includes("setStatus(albumNotice(album.label, count, already))"));
assert.ok(app.includes("data-album-id"));

// 2. コード選択: 選んだだけでは変わっていないこと（クリック・キーボード両方）
assert.equal(chordSelectNotice(0, 2, "Dm7"),
  "1小節目 3拍目の Dm7 を選びました（まだ変わっていません）。直す時は下の「コードを直す」でルート・種類・ベース音を変えてください。");
assert.equal(count(app, /setStatus\(chordSelectNotice\(idx,/g), 2);

// 3. 小節クリック: 移動できる時／できない時を正直に分ける
assert.ok(barSeekNotice(2, "original", true).includes("3小節目へ移動しました"));
assert.ok(barSeekNotice(2, "original", false).includes("ここから流れます"));
assert.ok(barSeekNotice(2, "synth", false).includes("ここから鳴ります"));
assert.ok(barSeekNotice(2, "none", true).includes("再生位置は変わっていません"));
assert.ok(app.includes("setStatus(barSeekNotice(idx, seekKind, playing))"));

// 4. 確認ダイアログのキャンセル4か所＋自動保存削除の成功も知らせる
assert.equal(cancelNotice("ドラムを既定に戻すこと"),
  "ドラムを既定に戻すことをやめました。いまの内容はそのままです。");
assert.equal(count(app, /setStatus\(cancelNotice\(/g), 4);
assert.ok(app.includes("自動保存を消しました。いまの曲はそのままで"));

// 5. 範囲コピー: 何をコピーし、どこへ貼られるか
assert.ok(rangeCopyNotice(0, 1, 3).includes("1〜2小節目（2小節、メロディ3音"));
assert.ok(rangeCopyNotice(0, 1, 3).includes("選択中の小節の後ろ"));
assert.ok(app.includes("setStatus(rangeCopyNotice(a, b, rangeMelodyClipboard.length))"));

console.log("test-kind10-mu: OK");
