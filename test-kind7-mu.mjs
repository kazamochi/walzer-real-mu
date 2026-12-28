// 親切設計の続き（2026-12-28）: 最初の画面を増やさず、表示の古さと迷いを減らす5点。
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
// 拍はコード直下のまま（独立1234行なし）: timelineはカード内生成のみ
assert.equal(count(html, /class="timeline"/g), 0);

// 1+2. いまの曲の表示（編集中・BPM追従・復元/プロジェクト名）
const src = between(app, "function editedSongInfo", "let songInfoBase");
const { editedSongInfo, songInfoWithBpm, rangeTargetLabel } =
  new Function(`${src}; return { editedSongInfo, songInfoWithBpm, rangeTargetLabel };`)();
assert.equal(editedSongInfo("曲A（8小節 / BPM112）", false), "曲A（8小節 / BPM112）");
assert.equal(editedSongInfo("曲A（8小節 / BPM112）", true), "曲A（8小節 / BPM112）（編集中）");
assert.equal(editedSongInfo("曲A（編集中）", true), "曲A（編集中）"); // 二重に付けない
assert.equal(editedSongInfo("曲A（編集中）", false), "曲A"); // Undoで戻れば消える
assert.equal(songInfoWithBpm("曲A（8小節 / BPM112）", 120), "曲A（8小節 / BPM120）");
assert.equal(songInfoWithBpm("テキスト取り込み: 4小節", 120), "テキスト取り込み: 4小節");
assert.ok(app.includes('applySavedState(saved,') || app.includes("infoLabel = \"復元した曲\""));
assert.ok(app.includes("`プロジェクト「${p.name}」`"));
assert.ok(app.includes("BPMを${oldBpm}→${newBpm}にしました"));

// 3. 範囲対象の常時表示と入力欄の区別
assert.equal(rangeTargetLabel(0, 1), "対象: 1〜2小節目（2小節）");
assert.equal(rangeTargetLabel(4, 2), "対象: 3〜5小節目（3小節）"); // 逆順でも対象が分かる
assert.equal(rangeTargetLabel(0, 0), "対象: 1〜1小節目（1小節）");
for (const phrase of [
  "範囲コピー／削除の始まりの小節", "範囲コピー／削除の終わりの小節",
  "A-Bループの始まり（A）の小節", "A-Bループの終わり（B）の小節",
]) assert.ok(html.includes(phrase) && app.includes(phrase), phrase);
assert.ok(app.includes('delete $("rangeInfo")?.dataset.copied')); // 曲切替で古いコピー表示を残さない

// 4. つまみの効き先（簡易シンセ/MIDI/本物エンジン未反映をtitleで）
for (const phrase of [
  "の音量（簡易シンセ再生とMIDIのベロシティに反映。本物エンジン再生には未反映）",
  "のパン、左・中央・右（簡易シンセ再生とMIDIに反映",
  "リバーブ（部屋の響き）の量。簡易シンセ再生の時だけ効きます",
  "ディレイ（やまびこ）の量。簡易シンセ再生の時だけ効きます",
  "スウィング（跳ねるリズム）の量。簡易シンセ再生とMIDIに反映",
]) assert.ok(app.includes(phrase), phrase);

// 5. 読み上げ整理（メーターは装飾、固定バーの知らせは読み上げる）
assert.ok(html.includes('<div id="meterWrap" aria-hidden="true">'));
assert.ok(html.includes('<span id="transportNote" role="status" aria-live="polite">'));
assert.ok(html.includes('<div id="status" role="status" aria-live="polite">'));

console.log("test-kind7-mu: OK");
