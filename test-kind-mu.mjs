// 親切設計の続き（2026-12-22）: 最初の画面を増やさず迷いを減らす5点の検証。
// ブラウザ実機・音は未確認。ここではHTML/CSS/JSの構造と件数を数値で確認する。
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

// 前提: id重複なし、折りたたみパネルは6枚のまま（増やしていない）
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
assert.equal(new Set(ids).size, ids.length, "id重複");
assert.equal(count(html, /<details class="panel/g), 6, "パネル数");
for (const id of ["songInfo", "nowPlaying", "editPanel", "metronome", "countIn", "autoScroll"])
  assert.equal(ids.filter((x) => x === id).length, 1, `${id} は1件`);
// appが参照する静的idが全て存在する
for (const m of app.matchAll(/\$\("([A-Za-z0-9]+)"\)/g))
  assert.ok(ids.includes(m[1]), `app参照id欠落: ${m[1]}`);

// 1. 曲一覧はスクロール枠＋選択中表示＋選んだら「いまの曲」へ案内
assert.match(css, /#librarySongs\{max-height:22rem;overflow-y:auto/);
assert.match(css, /\.librarySong\[aria-pressed="true"\]/);
assert.match(app, /btn\.className = "librarySong"/);
assert.match(app, /curLibrarySongId = song\.id/);
assert.match(app, /\$\("nowPlaying"\)\?\.scrollIntoView/);
assert.match(app, /curLibrarySongId = null; \/\/ ライブラリ以外/);

// 2. 曲名は「いまの曲」に常時表示（取り込みパネルの中ではない）
const now = between(html, 'id="nowPlaying"', 'id="chartWrap"');
assert.ok(now.includes('id="songInfo"'), "songInfoがnowPlaying内");
assert.ok(now.includes("デフォルト曲（8小節 / BPM112）"), "初期曲名表示");
const importPanel = between(html, "自分の曲を取り込む", "コードを直す");
assert.ok(!importPanel.includes('id="songInfo"'), "songInfoが取り込み欄に残っていない");

// 3. 最初の画面の削減: 凡例は短文＋折りたたみ、固定バーは再生/停止/自動スクロールだけ、
//    メトロノーム/カウントインは「再生のしかた」パネル内
const legendVisible = between(html, '<p class="legend">青＝', "</p>");
assert.ok(legendVisible.length < 120, `常時表示の凡例が短い (${legendVisible.length}字)`);
assert.ok(html.includes('<details class="legendDetails"><summary>色と記号の意味'));
assert.ok(!html.includes("出力レベル（analyser）"), "専門用語analyserを常時表示しない");
const transport = between(html, '<div id="transport">', "</div>");
assert.equal(count(transport, /<button/g), 2, "固定バーのボタンは再生/停止");
assert.equal(count(transport, /type="checkbox"/g), 1, "固定バーのチェックは自動スクロールだけ");
const playbackPanel = between(html, "再生のしかたを変える", "自分の曲を取り込む");
assert.ok(playbackPanel.includes('id="metronome"') && playbackPanel.includes('id="countIn"'));
assert.ok(playbackPanel.includes("簡易シンセ再生の時だけ効きます"), "効く範囲を明記");
// 言葉の説明が、パネルで使う言葉をカバーする
const glossary = between(html, "言葉の説明", '<div id="transport">');
for (const term of ["ミキサー", "パン", "ソロ／ミュート", "移調", "A-Bループ",
  "テンポマップ", "ボイシング", "スウィング", "リバーブ／ディレイ", "MIDI", "解析と演出の違い"])
  assert.ok(glossary.includes(term), `言葉の説明: ${term}`);

// 4. コードはキーボードで選べ、選ぶと「コードを直す」が開く。拍はコード直下のまま
assert.match(app, /role="button" tabindex="0"/);
assert.match(app, /aria-label="\$\{i \+ 1\}小節目/);
assert.equal(count(app, /panel\.open = true/g), 2, "クリック/キーボード両方で編集欄を開く");
assert.match(app, /chartEl\.addEventListener\("keydown"/);
assert.match(app, /closest\?\.\("\.chord"\)\) return; \/\/ コード選択のスペースと二重にしない/);
assert.ok(app.indexOf('class="chords"') < app.indexOf('class="timeline"'),
  "拍タイムラインはコード直下（独立1234行なし）");

// 5. 元に戻せない操作だけ確認を挟む（ドラム上書き×2・自動保存削除・プロジェクト削除）
assert.equal(count(app, /if \(!confirm\(/g), 4, "確認ダイアログは4か所");
for (const phrase of ["いまのパターンは上書きされ、元に戻せません",
  "自動保存を消しますか", "を削除しますか？\\n元に戻せません"])
  assert.ok(app.includes(phrase), `確認文: ${phrase}`);

console.log(`kind ok: ids=${ids.length} panels=6 transportButtons=2 transportChecks=1 `
  + `legendVisible=${legendVisible.length}chars confirms=4 glossaryTerms=11`);
