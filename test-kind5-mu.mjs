// 親切設計の続き（2026-12-26）: 最初の画面を増やさず迷い・詰まりを減らす5点。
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

// 1. 0〜1のつまみは%表示（percentLabel/intensityLabelを数値検証）
const src = between(app, "function percentLabel", "function syncIntensityUi");
const { percentLabel, intensityLabel } =
  new Function(`${src}; return { percentLabel, intensityLabel };`)();
assert.equal(percentLabel(0), "0%");
assert.equal(percentLabel(0.25), "25%");
assert.equal(percentLabel(0.7), "70%");
assert.equal(percentLabel(1), "100%");
assert.equal(percentLabel(2), "100%"); // 範囲外は収める
assert.equal(intensityLabel(0.49), "49%（裏打ちスタブなし）");
assert.equal(intensityLabel(0.5), "50%（裏打ちスタブ入り）");
assert.ok(html.includes("70%（裏打ちスタブ入り）"));
assert.ok(!html.includes("0.50以上"), "0.50表記を残さない");
assert.equal(count(app, /syncIntensityUi\(\)/g) >= 4, true); // 初期/操作/復元/アルバム
for (const phrase of ["リバーブ ${percentLabel", "ディレイ ${percentLabel",
  "スウィング ${percentLabel"]) assert.ok(app.includes(phrase), phrase);

// 2. 元音源が無い時は元音源モードとずれ調整を止め、理由を出す
assert.ok(app.includes("function syncOriginalAvailability()"));
assert.ok(html.includes('id="playModeOriginal" type="radio" name="playMode" value="original" disabled'));
assert.ok(html.includes("元音源がありません。先に音声ファイルを解析してください"));
assert.ok(between(app, "function syncOriginalAvailability", "function clearOriginalAudio")
  .includes('playMode = "accomp"'), "無くなったら伴奏モードへ戻す");
assert.ok(app.includes("clearOriginalAudio(true)"), "入れ替え途中で戻さない");
assert.equal(count(app, /syncOriginalAvailability\(\)/g) >= 4, true); // 初期/消去/設定/ステム

// 3. 書き出し・ステム保存の行き先を押す前に分かるように
for (const phrase of [
  "Cubase等で開けるMIDI（.mid）を保存します",
  "このページで読み戻せるWalzer形式（.json）を保存します。音声・ステムは入りません",
  "コード進行をテキストでコピーします",
  "コード進行をテキストファイル（.txt）で保存します",
  "保存したWalzer形式（.json）を選ぶと読み込みます",
  "ソロ／ミュートを解除して、全ステムを再生します",
  "いま鳴るステムの組み合わせだけをWAVで保存します",
  "伴奏WAVに曲を何回繰り返して入れるか",
]) assert.ok(html.includes(phrase), `書き出し案内: ${phrase}`);

// 4. プロジェクト／ドラムプリセットの行き先と上書き・削除を明示
for (const phrase of [
  "いまのパターンは上書きされ、元に戻せません）`;",
  "を読み込みます（音声・ステムは含まれていません）`;",
  "を削除します（元に戻せません）`;",
]) assert.ok(app.includes(phrase), `行き先: ${phrase}`);
assert.equal(count(app, /setAttribute\("aria-label", (btn|loadBtn|delBtn)\.title\)/g), 5); // プリセット/プロジェクト2/アルバム/曲

// 5. アルバム曲ボタンは読み上げでも短く行き先が分かる
assert.ok(app.includes("の曲一覧を表示します（${count}曲）`"));
assert.ok(app.includes("を読み込んで「いまの曲」へ移動します（${song.bars.length}小節 / BPM${song.bpm}）`"));

// 拍はコード直下のまま（独立1234行なし）、言葉の説明は28項目のまま
assert.ok(app.indexOf('class="chords"') < app.indexOf('class="timeline"'));
const glossary = between(html, "言葉の説明", '<div id="transport">');
assert.equal(count(glossary, /<li>/g), 28, "言葉の説明は28項目のまま");

console.log("kind5 ok: panels=6 transportButtons=2 percent=7cases "
  + "originalGuard=1 exportTitles=8 namedButtons=3 albumAria=2 glossary=28");
