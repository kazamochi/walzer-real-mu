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
