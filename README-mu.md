# Walzer本物エンジン試作-mu

## 検証方法と限界（最初に）
- mochiの許可（2026-12-16「walzerjsを実行してよいよ」）を受けて、walzerjs 0.2.0 を Node v24 で import・実行し、楽曲コードのコンパイルを確認した。
- コンパイル結果: 警告なし、220イベント、8小節・BPM112・約17.14秒ループ。発音タイミングをスコアから検証済み（下記）。
- ローカルサーバー（python http.server）で index.html / app-mu.js / song-mu.js / dist-lib / music-engine.wasm / worklet.js が全て HTTP 200 で配信されることを確認した。
- **未確認**: ブラウザでの実際の再生と音。この環境にブラウザが無く、音も聞けない。コンソールエラー有無も未確認。音の確認は mochi の耳が必要。
- サンプル音源は初回再生時にネットワーク取得されるものがある（Player の既定 audio URL）。オフラインでは鳴らない音が出る可能性あり。

## できたこと
- 本物の Rust/WASM エンジン（`node_modules/walzerjs/public/engine/music-engine.wasm` + `worklet.js`）を使う単一ページ試作。
- 楽曲（song-mu.js）: 8小節ループ、各小節2コードの小節内チェンジ、4拍目裏（0.9375小節）で次小節コードを先取りする食い、裏打ちスネア（2・4拍目）、強度0.5以上で入る裏打ちコードスタブ。
  - 進行: Am7–Dm7 | G7–Cmaj7 | Fmaj7–Bm7b5 | E7–Am7 | Am7–Dm7 | G7–Cmaj7 | Fmaj7–E7 | E7–Am7
  - スコア検証: keys 発音 0 / 0.5 / 0.9375 小節…、stab 0.125 / 0.375 / 0.625 / 0.875…（8分の裏）、bass も 0.9375 で食い。
- 記法の注意（Nodeで確認）: `< >` の中は1小節分を `[ ]` で包む。包まないと展開されず無音に近くなる。

## 試し方
```sh
cd ~/workspace/your_files/walzer-real-mu
python3 -m http.server 8765
# ブラウザで http://127.0.0.1:8765/ を開き「再生」
```
コンパイル確認だけなら `node compile-check-mu.mjs`。

## ファイル
- `index.html` — 試作ページ（importmap で walzerjs を dist-lib へ）
- `app-mu.js` — Player 配線（base = node_modules/walzerjs/public/、再生/停止/強度スライダー）
- `song-mu.js` — 楽曲定義
- `compile-check-mu.mjs` — Node コンパイル確認

## 既存Walzerスタジオへの組み込み方
- 互換エンジンをこの Player に差し替える。静的配信では `node_modules/walzerjs/public/`（engine/ 一式）をアプリの静的フォルダへコピーし、`new Player({ base: "<その場所>/" })` とする。サンプルを自前配信するなら audio オプションも指定。
- スタジオ側のトラック/コード進行データを song-mu.js 形式（chord/note/sound + song()）へ変換する層が要る。食い・裏打ちは記法のステップ位置で表現できることを今回確認済み。
- ライセンス: Walzer本体MIT。サードパーティ音源は THIRD_PARTY_NOTICES.txt の境界に従う（外部GitHubパックは同梱・再配布不可）。

## 2026-12-16 修正: 再生が止まる問題＋進行の視覚表示

### 症状と原因の見立て
- GitHub Pages版で再生を押すと「サンプル読み込み中… {"done":4,"total":4,"bytes":0,"remote":0}」で止まり、2分待ってもエラーなし（再現性あり）。
- サンプル取得自体は完了（done 4/4）しているので、その後の `Player.load()` 内
  `context.audioWorklet.addModule()` で詰まっている可能性が高い。
  AudioContext が suspended のままだと Chrome では addModule の Promise が
  解決せず、ライブラリ側にもタイムアウトが無いため無言で固まる。
  旧コードは AudioContext の生成・resume を Player 任せにし、load 前に
  resume していなかったのが問題（実機ブラウザでの確定診断は未実施）。

### 対策（app-mu.js）
1. クリック直後に自前で AudioContext を作り `await resume()`、
   `state === "running"` を確認してから Player に渡す。
2. running にならなければ load に進まず大きく表示し、再クリックを促す。
3. load 全体に30秒タイムアウト。失敗時は Player を破棄して再試行可能に。
4. 読み込み段階・context.state・エラー・欠落サンプルを画面に大きく表示。

### 視覚表示（index.html / app-mu.js）
- コードチャート: 8小節×2コード。青=現在のコード（1拍目→3拍目チェンジ）、
  黄=食い（4拍目裏で次小節コードを先取り、次小節の頭が黄に光る）。
- 小節・拍カウンター＋ループ回数、小節内プログレスバー。
- 拍ドット（2・4拍目は裏打ちスネアで黄）、裏打ちスタブランプ
  （強度0.5以上でON、8分の裏で点滅）。
- 出力レベルメーター（`player.analyser()`）: 音が出ていれば動く。
- 同期は `player.position()`（約42ms間隔報告）をアンカーに
  requestAnimationFrame で補間。BPM112・8小節・17.14秒ループ。

### 検証（この修正分）
- `node --check`（app/song）、`node compile-check-mu.mjs` 警告なし。
- 表示タイミングの数値確認（小節/拍/食い境界）。
- ローカルサーバーで全アセット HTTP 200。
- **未確認**: ブラウザ実機での再生・音・表示の同期ずれ。mochiの確認待ち。

## load()タイムアウト対策（2026-12-16追記）
- 症状: サンプル4/4取得後、load()が30秒タイムアウト（3回再現）。
- コード解析: 進捗4/4はAssetLoader完了を意味し、停止箇所はその後の
  WasmPlayer.load（addModule→wasm取得/コンパイル→worklet ready待ち）。
  ready待ちには内部20秒タイムアウトがあるため、30秒で止まるのは
  addModuleかwasm取得/コンパイルの段階。
- 対策: 公式エディタと同じ配置（ページ直下 engine/）にエンジンを複製し
  baseをページ直下に変更。再生時にWASM取得→コンパイル→addModuleを
  段階表示付きで事前実行し、cache:falseでCache Storageを回避。
- 未確認: ヘッドレスブラウザ取得が承認待ちで止まったため、実ブラウザでの
  load完了は未検証。次回再生時の段階表示で停止箇所が特定できる。
