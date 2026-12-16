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

## フォールバック描画（2026-12-16追記）
- mochiのChromeでも AudioWorklet 登録が完了せず再生できなかったため、
  本物エンジン（WASM）をNodeで直接駆動して同じ曲を描画した
  `walzer-real-mu.mp3`（2ループ・34.3秒・強度0.70）を同梱。
  描画スクリプトは `render-mu.mjs`（サンプル取得→ffmpegでFLAC復号→
  music_load/music_render）。検証: 全16小節で発音、ピーク-1.3dB、
  平均-15.2dB。
- ページは addModule が6秒で終わらなければ自動でこのmp3再生に
  切り替え、コードチャートは mp3 の再生位置に同期する。
  強度スライダーはフォールバック時は効かない。
- 未確認: フォールバック版ページの実機再生（mp3単体は検証済み）。
  GitHub Pages への反映は mochi の許可待ち。

## 視覚表示の作り直し（2026-12-16追記）
- mochi指摘「4拍の1234が独立してるのもおかしいし、コード表示の下に
  埋め込んだら？食ってるのもここで食ってますって視覚的に分からないと」
  への対応。ChordTube（chordtube.net）の小節カード形式を参考に
  （小節番号バッジ＋カード内にコード、現在小節がハイライト）。
- 独立していた拍ドットと裏打ちスタブランプを廃止し、各小節カードの
  コード直下に4拍タイムラインを埋め込んだ。白線プレイヘッドが
  小節内を進み、現在拍が光る。2・4拍目は黄＋「スネア」表示、
  各拍右上の「裏」丸は裏打ちスタブ（強度0.5以上）のタイミングで紫。
- 食い: 4拍目末尾（最後の16分）に斜線の食いゾーンを表示。
  入るとゾーンが黄に光り、カード下に「↪ ここで食ってる！
  ○○を先取り中」バナーが出て、次小節頭のコードが黄に光る。
- 同期は既存のまま（エンジンposition補間／mp3再生位置）。
- 検証: node --check、compile-check 警告なし。ヘッドレスChromiumの
  スクリーンショットはこの環境で取得できず（プロキシ周りで停止）、
  表示の実機確認と音は未確認。mochiの目と耳での確認待ち。

## 曲の取り込み（2026-12-16追加）
- ChordTubeからの取得は中止（mochi指示）。YouTube音声の直接ダウンロードも規約・CORSで不可のため、URLは参照用の埋め込み表示のみ。
- 手元の音声ファイル（mp3/wav等）をブラウザ内で解析: STFT→クロマ→テンプレート照合（maj/m/7/m7/maj7）で半小節ごとにコード推定、BPM・キーも推定（編集可）。
- コード進行テキスト貼り付け（| Am7 Dm7 | 形式／小節番号付きコピペ）にも対応。
- 楽器選択: keys/piano/pad/sawtooth/square/triangle/sine（walzerjs内蔵音色。GM名は未登録でサイン波になるため不使用）。
- 検証（Node）: 合成コード音（C-Am-F-G、BPM120）で8小節中7小節正解（F→Fmaj7誤り）、キーC major正解。既存の描画mp3（ドラム+ベース+keys）では全小節D7と外れた（スコア0.65）。実曲での精度は未確認で、ドラム/ベースが強い曲では外れやすい。音の実機確認も未実施。
- 解析は最大32小節、4/4前提。転回形・分数コード・テンションは判別しない。

## コード推定の改善（2026-12-16）
- 公開モデル調査: Essentia.jsはAGPL-3.0でChordsDetectionは三和音のみ。BTC系ONNX（ChordMini等、約13-17MB、MIT表記）はあるが学習データ由来のライセンス不透明＋librosa互換CQT実装が必要で即組み込みは見送り。
- 代わりにテンプレート方式を改善: 非コード音ペナルティ、平均除去、スペクトルピークのみのクロマ、ベース帯域分離でルート手がかり、Viterbi平滑化。
- 精度（半小節単位）: 合成C-Am-F-G 16/16完全一致（改善前は7th誤検出多数）。描画音源（ドラム+ベース+keys）ルート一致 1/16→6/16、完全一致3/16。実曲・実機・音は未確認。

## BTCモデル組み込み（2026-12-16）
- モデル: BTC large vocabulary（jayg996/BTC-ISMIR19、MIT）のONNX版 ichinaski/chordwave-models `onnx/btc_large.onnx`（13,068,215 bytes、sha256はmanifestと一致確認）。入力 features [1,108,144] → 出力 probs [1,108,170]。
- CQT特徴抽出: ChordWave（ichinaski/chordwave、MIT）src/ml/btcDsp.ts + fft.ts を型を外して移植（btc-mu.js）。22050Hz mono、hop2048、log-CQT 144bins、正規化済み。ダウンミックスは算術平均（BTCはゲイン感度あり）。
- 推論: onnxruntime-web 1.23.2（jsDelivr CDN）、WebGPU優先・失敗時WASM。108フレーム窓を54フレーム刻みで重ね、中央部のみ採用。9フレーム平滑化＋argmax→半小節多数決で小節カード化。BTC失敗時は既存テンプレート方式へフォールバック。
- モデル配置の判断: GitHub Pagesには置かずHuggingFaceから直接取得。理由: 13MBをリポジトリに入れるとclone/更新が重くなる、HFはCORS許可（Access-Control-Expose-Headers確認）でブラウザ取得可、ChordWave本家も同じ方式。欠点: HF障害時はフォールバック解析になる。
- ライセンス注意: BTC重みはIsophonics等（CC BY-NC-SA）学習由来で重みライセンス不透明。個人利用・非商用の範囲で使う（画面にも明記）。
- 精度検証（Node CQT + Python onnxruntime 1.32 CPU、test-btc-mu.mjs、半小節単位）:
  - 合成C-Am-F-G（BPM120）: ルート13/16・完全13/16（テンプレート方式は16/16。AmをCと誤る）
  - 描画音源（ドラム+ベース+keys、BPM112、正解既知）: ルート13/16・完全6/16（テンプレート方式はルート6/16・完全3/16）
  - つまり実音源寄りではBTCが大きく勝ち、単純な合成音ではテンプレートが勝つ。
- 未確認: ブラウザ実機でのonnxruntime-web推論・音・実曲精度。GitHub Pages反映は親経由（index.html/app-mu.js/btc-mu.js/README-mu.md）。

## YouTube埋め込み削除（2026-12-16）
- mochi指示「じゃあ動画うめこみいらねーじゃん」で、YouTube URL入力欄と参照用埋め込み表示を削除。音声ファイル解析・コード進行テキスト貼り付け・再生・小節カード表示は維持。
- 検証: node --check 通過。実機・音は未確認。

## m4a読み込みエラー対策（2026-12-16）
- 症状: m4a選択時に「✕ コードが読み取れませんでした。」とだけ表示され原因不明（mochi報告）。
- 調査: その文言は小節0件の経路（setSong）。BTC/テンプレート両方式とも「長さ<1小節分」で totalBars=0 になり得た。またデコード失敗・推論失敗の区別やファイル情報が画面に出ていなかった。
- 修正:
  - 取り込み処理を段階表示化（ファイル読み込み→形式判定→デコード→22050Hz mono変換→BPM推定→BTC/自前解析）。エラー時は段階・ファイル名・MIME・サイズ・形式判定・長さ・サンプルレート・ch数・推定BPM・BTC失敗理由を画面に表示。
  - MP4ボックス解析でコーデック判定（analyze-mu.js detectAudioCodec）: m4aの中身がAAC（mp4a）ならChromeでデコード可、ALAC（Appleロスレス）は不可。その場合は変換案内を出す。
  - デコード失敗時はOfflineAudioContextでも再試行。22050Hz mono変換もOfflineAudioContextのリサンプル使用（失敗時手作業）。解析は先頭300秒まで。無音・極端に短い音声は理由付きエラー。
  - BTC結果が0件でも自前解析へフォールバック。短い音声（1小節未満）は部分小節として1小節扱いし0件にしない（analyze-mu.js / btc-mu.js）。
  - acceptに拡張子を明示（.m4a等）。同じファイルの選び直しでも再実行可能に。
- 検証: ffmpegで作成したm4a(AAC)/m4a(ALAC)/mp3/wavで形式判定が正しいことをNodeで確認。2秒の合成和音で両方式とも1小節返ることを確認。node --check・既存テスト通過。
- 未確認: ブラウザ実機でのm4aデコード・解析・音。mochiの実ファイルがAACかALACかも未確認（次回エラー表示で判明する）。

## BTC CDN読み込み失敗の修正（2026-12-16）
- 症状: mochi実機で「BTC失敗: Failed to fetch dynamically imported module: https://cdn.jsdelivr.net/npm/onnxruntime-web@1.23.2/dist/ort.web.min.mjs」。m4a(AAC)デコードと自前解析は成功（271.4秒、BPM91、F# minor、スコア0.79）。
- 原因: onnxruntime-web 1.23.2 の dist に ort.web.min.mjs は存在しない（curlで404確認）。存在しないファイル名を指定していた。
- 修正: ort.all.min.mjs（webgpu+wasm両対応）に変更。jsDelivr→unpkgの順にフォールバックし、wasmPathsも成功したCDNに合わせる。両CDNとも200、wasmファイル（jsep/通常）も200をcurl確認。
- 検証: node --check通過、CDN実在確認。ブラウザ実機での推論は未確認。

## 解析後の再生フォールバック＋元音源モード（2026-12-16）
- 症状: BTC解析成功後、再生で「AudioWorklet登録（addModule）が6秒以内に終わりませんでした」で停止（mochi実機）。mp3フォールバックはデフォルト曲専用で、解析後の進行には代替が無かった。
- 修正1（簡易シンセ・フォールバック、synth-mu.js新規）:
  - addModule/load/WASM失敗時はエラーで止めず、デフォルト曲=事前描画mp3、取り込んだ進行=WebAudio簡易シンセ（Oscillator+ノイズ）で再生。食い（3.75拍で次コード先取り）・裏打ちスネア（2・4拍）・裏打ちスタブ（8分の裏、強度0.5以上、スライダー有効）・小節カード同期はエンジン版と同じタイミング。
  - エンジン失敗を覚えて次回から即フォールバック（毎回6秒待たない）。エンジン再試行はページ再読み込み。
  - 画面に「フォールバック・簡易シンセ」であることとエンジン失敗理由を明記。レベルメーターもシンセ側analyserで動く。
  - コード解釈はBTC語彙全クオリティ＋分数コード・add9/9/11/13等に対応（未知クオリティは三和音に寄せて落とさない）。
- 修正2（元音源モード）:
  - mochi「流しながらコード進行を追うってのもあり」。再生モード切替（伴奏再生／元音源再生）を追加。音声ファイル解析時に元ファイルを保持し、元の曲を再生しながら小節カードのハイライトが再生位置に同期する。
  - 位置計算は推定BPMの小節長から（曲頭=1小節目前提）。ずれ調整（秒、+でチャートを進める）とBPM欄編集で合わせられる。解析範囲（最大32小節）を超えると「チャート範囲外」表示。
  - 小節カードのクリックでその小節へ移動（元音源／シンセ）。テキスト取り込み時は元音源をクリア。
  - 注意: BPM推定が外れていると後半ほどずれる。イントロ・弱起がある曲はオフセット調整が必要。
- 検証: node --check全ファイル通過。test-synth-mu.mjs新規（BTC全クオリティ×全ルート解釈、食い/スネア/スタブ配置、モックAudioContextでスケジューラ開始・一時停止・途中再開・位置計算）通過。既存test-analyze-mu.mjs・compile-check-mu.mjsも通過。
- 未確認: ブラウザ実機でのシンセ再生・音、元音源同期のずれ具合。diag-mu.htmlの診断結果は未入手のため、addModuleが止まる根本原因は未特定（フォールバックで回避）。
- GitHub Pages反映対象: index.html / app-mu.js / synth-mu.js（新規）/ README-mu.md。

## Demucsステム分離→コード解析（2026-12-16）
- mochi「それ作って」。BTC単体の精度が耳コピレベルに届かないため、Demucsで分解してから解析するパイプラインを追加。
- モデル: HTDemucs ONNX（ichinaski/chordwave-models onnx/htdemucs_fp32.onnx、176,566,107 bytes、MIT表記、sha256がmanifestと一致確認）。HuggingFaceから直接取得（初回のみ約176MB、進捗表示あり）。onnxruntime-web、WebGPU優先→WASM。
- STFT/iSTFTはJS側で計算（demucs-mu.js新規。ChordWave docs/demucs-dsp.md記載の式: 44100Hz、segment 343980サンプル=7.8秒、FFT4096/hop1024、spec[1,4,2048,336]、チャンクoverlap 0.25・三角窓、曲全体を平均0分散1に正規化）。
- 流れ: 音声ファイル→44100Hz stereo変換→4ステム分離（ドラム/ベース/その他/ボーカル）→「その他＋ベース」を22050Hz mono化してBTC解析。分離前解析も実行し、画面に分離前後の進行を比較表示（採用は分離後）。分離失敗時は理由を表示して分離なし解析へ自動フォールバック。チェックボックスで分離の有無を切替可（既定ON）。
- ステム再生: 元音源モードで4ステムを再生し、チェックでミュート切替。小節カード同期・クリック移動・ずれ調整もステム再生に連動。
- ライセンス注意: Demucsの重みはMUSDB等（研究用途素材を含む）学習データ由来で重みライセンス不透明。画面とここに個人利用・非商用の注意書きを明記。
- 検証（test-demucs-mu.mjs新規）: JS製STFT→iSTFT往復誤差1.49e-8。描画音源（34.3秒、BPM112、正解既知）を実モデルで分離（Python onnxruntime CPU、6セグメント、合計84.6秒＝7.8秒セグメントあたり約8〜11秒＋初回ロード。ブラウザWebGPUでは未測定）。
  - 分離品質目安: ステム合計と元のRMS誤差0.0019（元RMS0.1800）。ボーカルRMSほぼ0（元がインストのため妥当）。
  - BTC精度（半小節16区間）: 分離前 ルート13/16・完全6/16 → その他＋ベース ルート15/16・完全15/16。その他のみ ルート13/16・完全13/16。その他＋ベース＋ボーカルも15/16・15/16。
  - つまりこの音源では分離で7th系まで当たるようになった。実曲での精度は未確認。
- 注意: 176MB取得＋分離推論は重い。271秒の曲なら約47チャンクで、CPU/WASMでは数分以上かかる見込み（WebGPU実機未測定）。解析範囲は従来通り先頭300秒・最大32小節。
- 未確認: ブラウザ実機でのDemucs推論（WebGPU/WASM）・メモリ・音・実曲精度。GitHub Pages反映は親経由（index.html/app-mu.js/demucs-mu.js新規/README-mu.md）。

## 一曲通してコード解析（2026-12-16）
- mochi「これか遺跡で来たんなら一曲通してコード出せないの？」（解析できたなら一曲通してコード出せないの）。
- 制限撤廃: 最大32小節（btc-mu.js framesToBars / analyze-mu.js analyzeChords の既定値）と先頭300秒まで（app-mu.js MAX_SEC）を撤廃。曲全体を通して解析し、末尾が半小節以上残れば部分小節として拾う。271.4秒・BPM91なら103小節。
- 処理時間・メモリ対策:
  - BTC: CQT特徴抽出を10秒チャンク単位のasync版（extractBtcFeaturesAsync）にし、進捗%表示＋チャンクごとにUIへ譲る。推論進捗にも%表示。decodeFramesの9フレーム平滑化をスライディング窓化（O(T×170)）。
  - 自前解析: 半小節集計を全フレーム走査から範囲走査へ（曲全体でもO(フレーム数)）。
  - Demucs: 蓄積バッファをFloat64→Float32（271秒で約764MB→約382MB）、入力の正規化コピーを持たない（inPlaceInput）、最終変換は蓄積バッファをその場で書き換えて追加コピーなし。チャンクごとに進捗%表示＋UIへ譲る。
  - app側: デコード後の元バイト列・44100Hz変換後のデコード済みバッファを解放。ステムはAudioBuffer化後に元配列を持たない（曲全体分を二重に持たない）。分離開始時に全チャンク数を表示。
- 表示対策: 小節カードはDocumentFragmentで一括構築＋content-visibility:autoで画面外カードの描画を省く。再生中の描画（drawAt）は毎フレーム「いまの小節」だけ更新し、前の小節・食い先は小節が変わった時だけ戻す差分更新に変更。カウンターも変化時のみ書き換え。再生位置への自動スクロール（チェックボックスで切替可、既定ON）を追加。分離前後比較表示はスクロール欄に。
- 元音源モード・伴奏再生（エンジン／簡易シンセ）とも曲全体対応（シンセは小節単位スケジュール、エンジン曲も103小節でコンパイル確認）。
- 検証（test-long-mu.mjs新規）: 271.4秒・BPM91の合成進行（Am7-Dm7-G7-Cmaj7半小節交代）で、自前解析103小節（ルート一致206/206、約1.7秒）、BTC側CQT抽出2932フレーム約11秒（Node、進捗表示あり）、framesToBars 103小節、decodeFrames約6ms、103小節のWalzerコンパイル警告なし（271.6秒）。node --check全ファイル、test-synth-mu.mjs、compile-check-mu.mjs、test-analyze-mu.mjs通過。
- 未確認: ブラウザ実機での一曲通し解析（Demucs 47チャンク級の所要時間・メモリ・WebGPU/WASM）、実曲精度、音、自動スクロールの見え方。長い曲ほど時間とメモリを使う（画面にも明記）。
- GitHub Pages反映対象: index.html / app-mu.js / btc-mu.js / analyze-mu.js / demucs-mu.js / README-mu.md。

## ステム個別試聴・WAV保存（2026-12-16）
- mochi「これさ、げんきょくの抜いたバージョンも各自聴けるようにできない？」。
- 既存のチェックボックス式ミュートUIを廃止し、ステム行UIに一本化（index.html stemBox / app-mu.js setStems）:
  - 各ステム（ドラム/ベース/その他（伴奏）/ボーカル）に「▶聴く」「ソロ」「ミュート」「WAV保存」。
  - 「▶聴く」: 解析後すぐそのステムだけ再生。伴奏再生中なら止めて元音源モードへ自動切替。ステム再生中は位置そのままでソロ切替だけ。
  - ソロ＝そのステムだけ（複数可）、ミュート＝そのステムを消す。ソロを付けるとそのステムのミュートは外れ、ミュートを付けるとソロは外れる（無音で迷わないため）。再生中にも切替可（ゲインを10msで滑らかに切替）。鳴っていないステム行は名前が薄くなる。
  - 「▶ 全ステム再生」でソロ/ミュートを解除して全部再生。
  - WAV保存: 各ステム単体と「いま鳴る組み合わせ」（例: ボーカルミュート＝カラオケ版）のミックスを保存可。16bit/44.1kHzステレオ、ファイル名は `<元ファイル名>_<stem>-mu.wav` / `<元ファイル名>_mix-mu.wav`。271秒で約48MB。
- 純粋関数は stem-tools-mu.js（新規）に分離: audibleStems（ソロ/ミュート判定）/ encodeWavPcm16 / mixStems。
- 検証（test-stem-tools-mu.mjs新規）: 判定5パターン、WAVヘッダ（RIFF/PCM/2ch/44100/16bit/data長）とサンプル変換・クリップ、ミックス加算を確認。生成WAVをPython標準waveモジュールでも読み取り確認（2ch/16bit/44100Hz/44100フレーム）。node --check全ファイル、test-synth-mu.mjs、test-analyze-mu.mjs、compile-check-mu.mjs通過。旧stemToggles参照が残っていないことも確認。
- 未確認: ブラウザ実機でのソロ/ミュート切替の音、▶聴くの即時再生、WAVダウンロードの実挙動。
- GitHub Pages反映対象: index.html / app-mu.js / stem-tools-mu.js（新規）/ README-mu.md。
