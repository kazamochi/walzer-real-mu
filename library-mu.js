// Walzer統合ライブラリ-mu
// 旧Space「Walzerスタジオ」(slug walzersutazio) の PRESETS 39曲を
// 統合本体（このGitHub Pages版）へ移行したもの（2026-12-16）。
// chords は旧Spaceで「chords.length 小節」として扱われていた
// 小節頭コードの列なので、1小節1コードとして bars に変換した。
// 旧Spaceの専用パターンコード（Strudel風記法）は本物Walzerエンジンでは
// そのまま実行できないため legacyCode として保存のみ（データを捨てないため）。
// BPMは bpmValue → legacyCode の setcpm → 既定104 の順で決めた（bpmSource参照）。

export const ALBUMS = [
  { id: "composed", label: "作曲アルバム", sub: "日々の作曲（新しい順）" },
  { id: "study", label: "コード進行勉強用", sub: "定番の進行パターン集" },
  { id: "mimicopy", label: "耳コピ", sub: "耳コピした曲（原曲情報つき）" },
];

export const LIBRARY_SONGS = [
  {
    "id": "ookime-no-sweater",
    "name": "大きめのセーター",
    "album": "composed",
    "date": "2026-12-11",
    "bpm": 88,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-11）。A minor / BPM 88。Am7–D7 のドリアン色（i–IV7）を軸に、Fmaj7–E7（VI–V）で温かく揺れるスロウな16小節。Aメロは Am7–Dm7–G7–Cmaj7 と平行長調側へ開いてから Fmaj7–Bm7b5–E7 で戻り、Bメロは Dm7–G7–Cmaj7–Fmaj7 から Bm7b5–E7 のドミナントでサビへ押し上げる。サビは Am7–D7／Fmaj7–E7／Am7–G7／Fmaj7–E7 の循環で、裏拍の高音 sine が毛糸のほつれのように光る。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わる。食いはベースが全小節で次のルートを先取りし、セクションの切り替わりとサビ内の転回ではキーズ・リードも揃って4拍目の裏で先取りする。ハットは8分裏打ち、スネアは2・4拍のバックビート。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Am7"
      ],
      [
        "Fmaj7"
      ],
      [
        "Am7"
      ],
      [
        "Cmaj7"
      ],
      [
        "Am7"
      ],
      [
        "G7"
      ],
      [
        "Fmaj7"
      ],
      [
        "E7"
      ],
      [
        "Dm7"
      ],
      [
        "Cmaj7"
      ],
      [
        "Bm7b5"
      ],
      [
        "Fmaj7"
      ],
      [
        "Am7"
      ],
      [
        "Fmaj7"
      ],
      [
        "Am7"
      ],
      [
        "Fmaj7"
      ]
    ],
    "legacyCode": "import { chord, n, note, play, s, setcpm, song } from \"walzerjs\";\n\n// 「大きめのセーター」 Key: A minor / BPM: 88 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\nsetcpm(88 / 4);\n\n// ---- ドラム（裏打ち） ----\nconst kickIntro = s(\"bd ~ ~ ~ ~ ~ bd ~\").gain(0.62).during(\"0-4\");\nconst kickVerse = s(\"bd ~ ~ bd ~ ~ bd ~\").gain(0.68).during(\"4-8\");\nconst kickPre = s(\"bd ~ bd ~ ~ bd bd ~\").gain(0.72).during(\"8-12\");\nconst kickChorus = s(\"bd ~ ~ bd bd ~ bd bd\").gain(0.78).during(\"12-16\");\nconst snare = s(\"~ cp ~ cp\").gain(0.48).during(\"0-16\");\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\");\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ oh\").gain(0.13).during(\"12-16\");\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.6).during(\"11-12\");\n\n// ---- ベース（全小節で4拍目の裏に次小節頭のルートを先取り） ----\nconst bassIntro = note(\"<a1 ~ a1 ~ d2 ~ d2 f1, f1 ~ f1 ~ e1 ~ e1 a1, a1 ~ a1 ~ d2 ~ d2 c2, c2 ~ c2 ~ b1 ~ b1 a1>\").s(\"bass\").gain(0.5).during(\"0-4\");\nconst bassVerse = note(\"<a1 ~ a1 ~ d2 ~ d2 g1, g1 ~ g1 ~ c2 ~ c2 f1, f1 ~ f1 ~ b1 ~ b1 e1, e1 ~ e1 ~ a1 ~ a1 d2>\").s(\"bass\").gain(0.5).during(\"4-8\");\nconst bassPre = note(\"<d2 ~ d2 ~ g1 ~ g1 c2, c2 ~ c2 ~ f1 ~ f1 b1, b1 ~ b1 ~ e1 ~ e1 f1, f1 ~ f1 ~ e1 ~ e1 a1>\").s(\"bass\").gain(0.52).during(\"8-12\");\nconst bassChorus = note(\"<a1 ~ a1 ~ d2 ~ d2 f1, f1 ~ f1 ~ e1 ~ e1 a1, a1 ~ a1 ~ g1 ~ g1 f1, f1 ~ f1 ~ e1 ~ e1 a1>\").s(\"bass\").gain(0.56).duck(0.3).during(\"12-16\");\n\n// ---- コード（キーズ、1小節2コード） ----\nconst keysIntro = chord(\"<Am7 D7, Fmaj7 E7, Am7 D7, Cmaj7 Bm7b5>\").voicing().s(\"keys\").gain(0.09).room(0.32).during(\"0-4\");\nconst keysVerse = chord(\"<Am7 Dm7, G7 Cmaj7, Fmaj7 Bm7b5, E7 Am7>\").voicing().s(\"keys\").gain(0.09).room(0.32).during(\"4-8\");\nconst keysPre = chord(\"<Dm7 G7, Cmaj7 Fmaj7, Bm7b5 E7, Fmaj7 E7>\").voicing().s(\"keys\").gain(0.095).room(0.26).during(\"8-12\");\nconst keysChorus = chord(\"<Am7 D7, Fmaj7 E7, Am7 G7, Fmaj7 E7>\").voicing().s(\"keys\").gain(0.1).room(0.24).during(\"12-16\");\n\n// ---- アルペジオ ----\nconst arpIntro = n(\"0 ~ 2 ~ 3 ~ 2 ~\").chord(\"<Am7 D7, Fmaj7 E7, Am7 D7, Cmaj7 Bm7b5>\").voicing().s(\"gm_piano\").gain(0.1).during(\"0-4\");\nconst arpVerse = n(\"3 2 1 2 0 ~ 2 ~\").chord(\"<Am7 Dm7, G7 Cmaj7, Fmaj7 Bm7b5, E7 Am7>\").voicing().s(\"gm_piano\").gain(0.1).during(\"4-8\");\nconst arpPre = n(\"1 2 3 2 4 3 2 1\").chord(\"<Dm7 G7, Cmaj7 Fmaj7, Bm7b5 E7, Fmaj7 E7>\").voicing().s(\"gm_piano\").gain(0.105).during(\"8-12\");\nconst arpChorus = n(\"4 ~ 3 2 3 ~ 4 5\").chord(\"<Am7 D7, Fmaj7 E7, Am7 G7, Fmaj7 E7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"12-16\");\n\n// ---- リード（オリジナル） ----\nconst leadIntro = n(\"<0 ~ ~ 4 3 ~ ~ ~, ~ 2 ~ 1 ~ ~ 0 ~>\").scale(\"A4:minor\").s(\"pulse\").lpf(2200).gain(0.15).during(\"0-4\");\nconst leadVerse = n(\"<~ ~ 4 ~ 3 2 ~ ~, 1 ~ ~ 0 ~ ~ ~ ~, ~ 5 ~ 4 ~ 2 3 ~, 4 ~ ~ ~ 2 ~ ~ ~>\").scale(\"A4:minor\").s(\"pulse\").lpf(2100).gain(0.15).during(\"4-8\");\nconst leadPre = n(\"<2 3 ~ 5 ~ 4 ~ 3, 6 ~ 5 ~ 4 3 ~ ~, 2 ~ 4 6 ~ 7 ~ 6, 9 ~ 7 ~ 6 ~ ~ ~>\").scale(\"A4:minor\").s(\"pulse\").lpf(2400).gain(0.16).during(\"8-12\");\nconst leadChorus = n(\"<7 ~ 7 9 ~ 7 ~ 4, 5 ~ 4 ~ 2 ~ ~ 3, 7 ~ 7 11 ~ 9 ~ 7, 6 ~ 4 ~ 3 ~ 2 ~>\").scale(\"A4:minor\").s(\"pulse\").lpf(2700).gain(0.18).during(\"12-16\");\nconst leadEcho = n(\"~ ~ 11 ~ ~ ~ 9 ~\").scale(\"A5:minor\").s(\"sine\").gain(0.07).during(\"12-16\");\n\n// ---- 食い（4拍目の裏で次小節のコードを先取り） ----\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Am7>\").voicing().s(\"keys\").gain(0.09).room(0.32).during(\"3-4\");\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"A4:minor\").s(\"pulse\").lpf(2200).gain(0.15).during(\"3-4\");\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dm7>\").voicing().s(\"keys\").gain(0.095).room(0.26).during(\"7-8\");\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"A4:minor\").s(\"pulse\").lpf(2100).gain(0.15).during(\"7-8\");\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Am7>\").voicing().s(\"keys\").gain(0.1).room(0.24).during(\"11-12\");\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"A4:minor\").s(\"pulse\").lpf(2400).gain(0.16).during(\"11-12\");\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Am7>\").voicing().s(\"keys\").gain(0.1).room(0.24).during(\"13-14\");\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"A4:minor\").s(\"pulse\").lpf(2700).gain(0.18).during(\"13-14\");\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Am7>\").voicing().s(\"keys\").gain(0.09).room(0.32).during(\"15-16\");\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 7\").scale(\"A4:minor\").s(\"pulse\").lpf(2700).gain(0.18).during(\"15-16\");\n\nconst mySong = song(\n  { title: \"大きめのセーター\", bars: 16 },\n  {\n    keysIntro, keysVerse, keysPre, keysChorus,\n    keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n    bassIntro, bassVerse, bassPre, bassChorus,\n    hats, arpIntro, leadIntro,\n    0.35: { kickIntro, kickVerse, snare, arpVerse, leadVerse },\n    0.6: { kickPre, kickAnt, arpPre, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n    0.8: { kickChorus, openHat, arpChorus, leadChorus, leadEcho }\n  }\n);\n\nconst player = await play(mySong);\nplayer.setIntensity(0.85);"
  },
  {
    "id": "madoube-no-eisei",
    "name": "窓辺の衛星",
    "album": "composed",
    "date": "2026-12-11",
    "bpm": 112,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-11）。B major / BPM 112。宇多田ヒカル「Intentions」の「IVから開く循環」「V/viのセカンダリー・ドミナントでviへ引く」「サビ先行の発想」を参考にした、浮遊するエレクトロポップ寄りのオリジナル曲16小節。サビの核は Emaj7–D#7–G#m7–B（IV–V/vi–vi–I）の循環で、Aメロは Bmaj7 から着地し、Bメロは C#7（V/V）→F#7 のドミナント連鎖でサビへ押し上げる。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、サビでは裏拍の高音 sine が衛星の点滅のように光る。食いはベースが全小節で次のルートを先取りし、セクションの切り替わりとサビ内の転回ではキーズ・リードも揃って4拍目の裏で先取りする。ハットは8分裏打ち、スネアは2・4拍のバックビート。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Emaj7"
      ],
      [
        "G#m7"
      ],
      [
        "Emaj7"
      ],
      [
        "G#m7"
      ],
      [
        "Bmaj7"
      ],
      [
        "C#m7"
      ],
      [
        "Bmaj7"
      ],
      [
        "C#m7"
      ],
      [
        "C#m7"
      ],
      [
        "F#7"
      ],
      [
        "G#m7"
      ],
      [
        "F#7"
      ],
      [
        "Emaj7"
      ],
      [
        "G#m7"
      ],
      [
        "Emaj7"
      ],
      [
        "F#7"
      ]
    ],
    "legacyCode": "import { chord, n, note, play, s, setcpm, song } from \"walzerjs\";\n\n// 「窓辺の衛星」 Key: B major / BPM: 112 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\nsetcpm(112 / 4);\n\n// ---- ドラム（裏打ち） ----\n// 裏打ち：ハットは8分裏だけ。スネアは全編2・4拍のバックビート\nconst kickIntro = s(\"bd ~ ~ ~ ~ bd ~ ~\").gain(0.6).during(\"0-4\");          // 浮遊感、キックは疎に\nconst kickVerse = s(\"bd ~ ~ bd ~ ~ bd ~\").gain(0.66).during(\"4-8\");\nconst kickPre = s(\"bd ~ bd ~ bd ~ bd ~\").gain(0.7).during(\"8-12\");         // Bメロで密度を上げる\nconst kickChorus = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.76).during(\"12-16\");   // 最後のbdが4拍目の裏\nconst snare = s(\"~ cp ~ cp\").gain(0.46).during(\"0-16\");                   // 2・4拍バックビート\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.18).during(\"0-16\");          // 8分裏打ち\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ oh\").gain(0.12).during(\"12-16\");        // サビで開く（裏拍）\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.58).during(\"11-12\");\n\n// ---- ベース ----\n// 全小節で4拍目の裏に次小節頭のコードのルートを先取り（食いをベースラインに組み込み）\n// 各グループ8ステップ：前半ルート→後半ルート→最終ステップで次のルート\nconst bassIntro = note(\"<e1 ~ e1 ~ d#1 ~ d#1 g#1, g#1 ~ g#1 ~ b1 ~ b1 e1, e1 ~ e1 ~ d#1 ~ d#1 g#1, g#1 ~ g#1 ~ f#1 ~ f#1 b1>\").s(\"bass\").gain(0.46).during(\"0-4\");\nconst bassVerse = note(\"<b1 ~ b1 ~ e1 ~ e1 c#1, c#1 ~ c#1 ~ f#1 ~ f#1 b1, b1 ~ b1 ~ g#1 ~ g#1 c#1, c#1 ~ c#1 ~ d#1 ~ d#1 c#1>\").s(\"bass\").gain(0.46).during(\"4-8\");\nconst bassPre = note(\"<c#1 ~ c#1 ~ e1 ~ e1 f#1, f#1 ~ f#1 ~ b1 ~ b1 g#1, g#1 ~ g#1 ~ c#1 ~ c#1 f#1, f#1 ~ f#1 ~ d#1 ~ d#1 e1>\").s(\"bass\").gain(0.48).during(\"8-12\");\nconst bassChorus = note(\"<e1 ~ e1 ~ d#1 ~ d#1 g#1, g#1 ~ g#1 ~ b1 ~ b1 e1, e1 ~ e1 ~ c#1 ~ c#1 f#1, f#1 ~ f#1 ~ b1 ~ b1 e1>\").s(\"bass\").gain(0.52).duck(0.3).during(\"12-16\");\n\n// ---- コード（キーズ） ----\n// 全セクションで1小節に2コード（半小節ずつ）。IV-V/vi-vi-Iの循環が核\nconst keysIntro = chord(\"<Emaj7 D#7, G#m7 B, Emaj7 D#7, G#m7 F#7>\").voicing().s(\"keys\").gain(0.085).room(0.3).during(\"0-4\");\nconst keysVerse = chord(\"<Bmaj7 Emaj7, C#m7 F#7, Bmaj7 G#m7, C#m7 D#7>\").voicing().s(\"keys\").gain(0.085).room(0.3).during(\"4-8\");\nconst keysPre = chord(\"<C#m7 Emaj7, F#7 Bmaj7, G#m7 C#7, F#7 D#7>\").voicing().s(\"keys\").gain(0.09).room(0.24).during(\"8-12\");\nconst keysChorus = chord(\"<Emaj7 D#7, G#m7 B, Emaj7 C#m7, F#7 Bmaj7>\").voicing().s(\"keys\").gain(0.095).room(0.22).during(\"12-16\");\n\n// ---- アルペジオ ----\n// 衛星の点滅のような高音の刻み、セクションごとに輪郭を変える\nconst arpIntro = n(\"2 ~ 3 ~ 4 ~ 3 ~\").chord(\"<Emaj7 D#7, G#m7 B, Emaj7 D#7, G#m7 F#7>\").voicing().s(\"gm_piano\").gain(0.1).during(\"0-4\");\nconst arpVerse = n(\"3 2 1 2 3 4 3 2\").chord(\"<Bmaj7 Emaj7, C#m7 F#7, Bmaj7 G#m7, C#m7 D#7>\").voicing().s(\"gm_piano\").gain(0.1).during(\"4-8\");\nconst arpPre = n(\"1 3 2 4 3 5 4 3\").chord(\"<C#m7 Emaj7, F#7 Bmaj7, G#m7 C#7, F#7 D#7>\").voicing().s(\"gm_piano\").gain(0.105).during(\"8-12\");\nconst arpChorus = n(\"4 ~ 3 4 5 ~ 4 3\").chord(\"<Emaj7 D#7, G#m7 B, Emaj7 C#m7, F#7 Bmaj7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"12-16\");\n\n// ---- リード（オリジナル） ----\n// イントロ：休符の多い下降の断片、衛星の信号のように\nconst leadIntro = n(\"<6 ~ ~ 4 ~ 5 ~ ~, 2 ~ 3 ~ ~ 1 ~ ~>\").scale(\"B4:major\").s(\"pulse\").lpf(2400).gain(0.15).during(\"0-4\");\n// Aメロ：裏から入る短い反復、フレーズの頭は拍の裏\nconst leadVerse = n(\"<~ 2 2 ~ 1 ~ 0 ~, ~ ~ 3 2 ~ 1 2 ~, 4 ~ ~ 2 3 ~ 1 ~, ~ 5 4 ~ 2 ~ ~ ~>\").scale(\"B4:major\").s(\"pulse\").lpf(2200).gain(0.15).during(\"4-8\");\n// Bメロ：同音連打から上行し、ドミナント連鎖に乗せる\nconst leadPre = n(\"<1 1 2 ~ 3 ~ 4 ~, 5 ~ 4 3 ~ 2 ~ ~, 3 ~ 4 5 ~ 6 5 ~, 4 ~ 2 ~ 6 ~ ~ ~>\").scale(\"B4:major\").s(\"pulse\").lpf(2500).gain(0.16).during(\"8-12\");\n// サビ：高音への跳躍と長い休符、最後は主音へ落とさず浮かせてループへ\nconst leadChorus = n(\"<7 ~ ~ 5 2 ~ 5 ~, 3 ~ 4 ~ 7 ~ ~ 6, 9 ~ 7 6 ~ 5 2 ~, 4 ~ 3 ~ 2 ~ 1 ~>\").scale(\"B4:major\").s(\"pulse\").lpf(2800).gain(0.18).during(\"12-16\");\n// サビの合いの手：裏拍の高音sineで点滅\nconst leadEcho = n(\"~ ~ 9 ~ ~ ~ 7 ~\").scale(\"B5:major\").s(\"sine\").gain(0.07).during(\"12-16\");\n\n// ---- 食い（4拍目の裏で次小節のコードを、ベース・キーズ・リード揃って先取り） ----\n// ベースは全小節のパターン内に組み込み済み。ここではキーズ＋リードの先取りを追加する。\n// 小節3→4（イントロ→Aメロ、次はBmaj7）：キーズはBmaj7のスタブ、リードはD#（Bmaj7の3度）\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bmaj7>\").voicing().s(\"keys\").gain(0.085).room(0.3).during(\"3-4\");\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"B4:major\").s(\"pulse\").lpf(2400).gain(0.15).during(\"3-4\");\n// 小節7→8（Aメロ→Bメロ、次はC#m7）：キーズはC#m7のスタブ、リードはE（C#m7の3度）\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<C#m7>\").voicing().s(\"keys\").gain(0.09).room(0.24).during(\"7-8\");\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 3\").scale(\"B4:major\").s(\"pulse\").lpf(2200).gain(0.15).during(\"7-8\");\n// 小節11→12（Bメロ→サビ、次はEmaj7）：キーズはEmaj7のスタブ、リードはG#（Emaj7の3度）を先取り\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Emaj7>\").voicing().s(\"keys\").gain(0.095).room(0.22).during(\"11-12\");\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"B4:major\").s(\"pulse\").lpf(2500).gain(0.16).during(\"11-12\");\n// 小節13→14（サビ内の転回、次はEmaj7）：キーズはEmaj7のスタブ、リードはG#（Emaj7の3度）\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Emaj7>\").voicing().s(\"keys\").gain(0.095).room(0.22).during(\"13-14\");\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"B4:major\").s(\"pulse\").lpf(2800).gain(0.18).during(\"13-14\");\n// 小節15→ループ頭（次はEmaj7）：キーズはEmaj7のスタブ、リードはE（Emaj7のルート）\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Emaj7>\").voicing().s(\"keys\").gain(0.085).room(0.3).during(\"15-16\");\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 3\").scale(\"B4:major\").s(\"pulse\").lpf(2800).gain(0.18).during(\"15-16\");\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nconst mySong = song(\n  { title: \"窓辺の衛星\", bars: 16 },\n  {\n    keysIntro, keysVerse, keysPre, keysChorus,\n    keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n    bassIntro, bassVerse, bassPre, bassChorus,\n    hats, arpIntro, leadIntro,\n    0.35: { kickIntro, kickVerse, snare, arpVerse, leadVerse },\n    0.6: { kickPre, kickAnt, arpPre, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n    0.8: { kickChorus, openHat, arpChorus, leadChorus, leadEcho }\n  }\n);\n\nconst player = await play(mySong);\nplayer.setIntensity(0.85);"
  },
  {
    "id": "mafuyu-no-carnival-ressha",
    "name": "真冬のカーニバル列車",
    "album": "composed",
    "date": "2026-12-11",
    "bpm": 154,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-11）。D minor / BPM 154。ONE N' ONLY「Samba de Night Fever」のサンバのお祭り感・マイナー i–V7 の張力・ドリアンのIV・掛け合いのコール＆レスポンスという発想を参考にした、真冬の夜に走るカーニバル列車のオリジナル曲16小節。進行は Dm7–A7（i–V7）を軸に、イントロ末で E7（Vへのセカンダリー・ドミナント）、Bメロ頭で Gm7→G（iv→ドリアンのIV）へ質を変え、サビは Dm7–A7／Gm7–A7／Dm7–Fmaj7／Bbmaj7–A7 と VI からV7でループ頭へ戻る。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、サビでは裏拍の高音 sine の合いの手がコール＆レスポンスを返す。食いはベースが全小節で次のルートを先取りし、セクションの切り替わりとサビ内の転回ではキーズ・リードも揃って4拍目の裏で先取りする。ハットは8分裏打ち、スネアは2・4拍のバックビートにサンバ寄りのゴーストクラップが重なる。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Dm7"
      ],
      [
        "Dm7"
      ],
      [
        "Bbmaj7"
      ],
      [
        "Dm7"
      ],
      [
        "Dm7"
      ],
      [
        "Bbmaj7"
      ],
      [
        "Gm7"
      ],
      [
        "E7"
      ],
      [
        "Gm7"
      ],
      [
        "Fmaj7"
      ],
      [
        "Bbmaj7"
      ],
      [
        "Gm7"
      ],
      [
        "Dm7"
      ],
      [
        "Gm7"
      ],
      [
        "Dm7"
      ],
      [
        "Bbmaj7"
      ]
    ],
    "legacyCode": "import { chord, n, note, play, s, setcpm, song } from \"walzerjs\";\n\n// 「真冬のカーニバル列車」 Key: D minor / BPM: 154 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\nsetcpm(154 / 4);\n\n// ---- ドラム（裏打ち＋サンバ寄りのシンコペーション） ----\n// 裏打ち：ハットは8分裏だけ。スネアは全編2・4拍のバックビート\nconst kickIntro = s(\"bd ~ ~ bd ~ bd ~ ~\").gain(0.68).during(\"0-4\");       // 列車の出発、裏で跳ねる\nconst kickVerse = s(\"bd ~ bd ~ ~ bd ~ bd\").gain(0.7).during(\"4-8\");\nconst kickPre = s(\"bd bd ~ bd bd ~ bd ~\").gain(0.74).during(\"8-12\");      // Bメロで密度を上げる\nconst kickChorus = s(\"bd ~ bd bd ~ bd bd bd\").gain(0.8).during(\"12-16\");  // 最後のbdが4拍目の裏\nconst snare = s(\"~ cp ~ cp\").gain(0.52).during(\"0-16\");                   // 2・4拍バックビート\nconst clapGhost = s(\"~ ~ ~ cp ~ cp ~ ~\").gain(0.16).during(\"8-16\");       // サンバ寄りのゴーストクラップ\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\");           // 8分裏打ち\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ oh\").gain(0.14).during(\"12-16\");        // サビで開く（裏拍）\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.62).during(\"11-12\");\n\n// ---- ベース ----\n// 全小節で4拍目の裏に次小節頭のコードのルートを先取り（食いをベースラインに組み込み）\n// 各グループ8ステップ：前半ルート→後半ルート→最終ステップで次のルート\nconst bassIntro = note(\"<d1 ~ d1 ~ a1 ~ a1 d1, d1 ~ d1 ~ g1 ~ g1 bb1, bb1 ~ bb1 ~ a1 ~ a1 d1, d1 ~ d1 ~ e1 ~ e1 d1>\").s(\"bass\").gain(0.48).during(\"0-4\");\nconst bassVerse = note(\"<d1 ~ d1 ~ f1 ~ f1 bb1, bb1 ~ bb1 ~ a1 ~ a1 g1, g1 ~ g1 ~ d1 ~ d1 e1, e1 ~ e1 ~ a1 ~ a1 g1>\").s(\"bass\").gain(0.48).during(\"4-8\");\nconst bassPre = note(\"<g1 ~ g1 ~ g1 ~ g1 f1, f1 ~ f1 ~ e1 ~ e1 bb1, bb1 ~ bb1 ~ g1 ~ g1 g1, g1 ~ g1 ~ a1 ~ a1 d1>\").s(\"bass\").gain(0.5).during(\"8-12\");\nconst bassChorus = note(\"<d1 ~ d1 ~ a1 ~ a1 g1, g1 ~ g1 ~ a1 ~ a1 d1, d1 ~ d1 ~ f1 ~ f1 bb1, bb1 ~ bb1 ~ a1 ~ a1 d1>\").s(\"bass\").gain(0.54).duck(0.3).during(\"12-16\");\n\n// ---- コード（キーズ） ----\n// 全セクションで1小節に2コード（半小節ずつ）。i-V7の張力＋ドリアンのIV\nconst keysIntro = chord(\"<Dm7 A7, Dm7 Gm7, Bbmaj7 A7, Dm7 E7>\").voicing().s(\"keys\").gain(0.088).room(0.24).during(\"0-4\");\nconst keysVerse = chord(\"<Dm7 Fmaj7, Bbmaj7 A7, Gm7 Dm7, E7 A7>\").voicing().s(\"keys\").gain(0.088).room(0.24).during(\"4-8\");\nconst keysPre = chord(\"<Gm7 G, Fmaj7 E7, Bbmaj7 Gm7, Gm7 A7>\").voicing().s(\"keys\").gain(0.092).during(\"8-12\");\nconst keysChorus = chord(\"<Dm7 A7, Gm7 A7, Dm7 Fmaj7, Bbmaj7 A7>\").voicing().s(\"keys\").gain(0.098).room(0.18).during(\"12-16\");\n\n// ---- アルペジオ ----\n// ホーン風の短い刻みをピアノで代用、セクションごとに輪郭を変える\nconst arpIntro = n(\"0 3 2 3 4 3 2 1\").chord(\"<Dm7 A7, Dm7 Gm7, Bbmaj7 A7, Dm7 E7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"0-4\");\nconst arpVerse = n(\"3 2 1 2 0 1 2 3\").chord(\"<Dm7 Fmaj7, Bbmaj7 A7, Gm7 Dm7, E7 A7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"4-8\");\nconst arpPre = n(\"1 2 3 4 3 2 1 2\").chord(\"<Gm7 G, Fmaj7 E7, Bbmaj7 Gm7, Gm7 A7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"8-12\");\nconst arpChorus = n(\"4 3 2 3 4 5 4 3\").chord(\"<Dm7 A7, Gm7 A7, Dm7 Fmaj7, Bbmaj7 A7>\").voicing().s(\"gm_piano\").gain(0.115).during(\"12-16\");\n\n// ---- リード（オリジナル） ----\n// イントロ：掛け合い。同じ音の2連打で呼び、跳躍で答える\nconst leadIntro = n(\"<~ 7 7 ~ 4 ~ 2 ~, ~ 3 3 ~ 6 ~ 4 ~>\").scale(\"D4:minor\").s(\"pulse\").lpf(2500).gain(0.16).during(\"0-4\");\n// Aメロ：休符を多く置いて語るように、フレーズは裏から入る\nconst leadVerse = n(\"<~ ~ 4 2 ~ 1 2 ~, 0 ~ ~ ~ 3 2 1 ~, ~ ~ 5 4 ~ 2 3 ~, 4 ~ 1 ~ ~ ~ ~ ~>\").scale(\"D4:minor\").s(\"pulse\").lpf(2300).gain(0.16).during(\"4-8\");\n// Bメロ：3音グループの上行でサビへ押し上げる\nconst leadPre = n(\"<2 3 4 ~ 5 4 3 ~, 6 ~ 7 6 ~ 5 4 ~, 3 4 5 ~ 7 9 7 ~, 6 ~ 4 ~ 2 ~ ~ ~>\").scale(\"D4:minor\").s(\"pulse\").lpf(2600).gain(0.17).during(\"8-12\");\n// サビ：高音域への跳躍フック、最後はV7の5度へ落としてループへ\nconst leadChorus = n(\"<11 ~ 9 7 ~ 9 ~ ~, 10 ~ 9 7 ~ 4 ~ ~, 11 ~ 12 11 ~ 9 7 ~, 9 ~ 6 ~ 4 ~ 1 ~>\").scale(\"D4:minor\").s(\"pulse\").lpf(2900).gain(0.19).during(\"12-16\");\n// サビの合いの手：裏拍の高音sineでコール＆レスポンス\nconst leadCall = n(\"~ ~ 11 ~ ~ 9 ~ ~\").scale(\"D5:minor\").s(\"sine\").gain(0.08).during(\"12-16\");\n\n// ---- 食い（4拍目の裏で次小節のコードを、ベース・キーズ・リード揃って先取り） ----\n// ベースは全小節のパターン内に組み込み済み。ここではキーズ＋リードの先取りを追加する。\n// 小節3→4（イントロ→Aメロ、次はDm7）：キーズはDm7のスタブ、リードはF（Dm7の3度）\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dm7>\").voicing().s(\"keys\").gain(0.088).room(0.24).during(\"3-4\");\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"D4:minor\").s(\"pulse\").lpf(2500).gain(0.16).during(\"3-4\");\n// 小節7→8（Aメロ→Bメロ、次はGm7）：キーズはGm7のスタブ、リードはBb（Gm7の3度）\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Gm7>\").voicing().s(\"keys\").gain(0.092).during(\"7-8\");\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"D4:minor\").s(\"pulse\").lpf(2300).gain(0.16).during(\"7-8\");\n// 小節11→12（Bメロ→サビ、次はDm7）：キーズはDm7のスタブ、リードはA（Dm7の5度）を先取り\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dm7>\").voicing().s(\"keys\").gain(0.098).room(0.18).during(\"11-12\");\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"D4:minor\").s(\"pulse\").lpf(2600).gain(0.17).during(\"11-12\");\n// 小節13→14（サビ内の転回、次はDm7）：キーズはDm7のスタブ、リードはA（Dm7の5度）\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dm7>\").voicing().s(\"keys\").gain(0.098).room(0.18).during(\"13-14\");\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"D4:minor\").s(\"pulse\").lpf(2900).gain(0.19).during(\"13-14\");\n// 小節15→ループ頭（次はDm7）：キーズはDm7のスタブ、リードはF（Dm7の3度）\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dm7>\").voicing().s(\"keys\").gain(0.088).room(0.24).during(\"15-16\");\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"D4:minor\").s(\"pulse\").lpf(2500).gain(0.16).during(\"15-16\");\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nconst mySong = song(\n  { title: \"真冬のカーニバル列車\", bars: 16 },\n  {\n    keysIntro, keysVerse, keysPre, keysChorus,\n    keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n    bassIntro, bassVerse, bassPre, bassChorus,\n    hats, arpIntro, leadIntro,\n    0.35: { kickIntro, kickVerse, snare, arpVerse, leadVerse },\n    0.6: { kickPre, clapGhost, kickAnt, arpPre, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n    0.8: { kickChorus, openHat, arpChorus, leadChorus, leadCall }\n  }\n);\n\nconst player = await play(mySong);\nplayer.setIntensity(0.85);"
  },
  {
    "id": "zutto-aoi-mama",
    "name": "ずっと青いまま",
    "album": "composed",
    "date": "2026-12-11",
    "bpm": 140,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-11）。Eb major / BPM 140。ピアノの駆け上がる分散和音と問いかけモチーフ（2-1-0-1）がサビ最終小節で戻るピアノアンセムの16小節。進行は I–vi–IV–V（Ebmaj7–Cm7–Abmaj7–Bb）を軸に、Aメロで iii（Gm7）、Bメロ末で F7（Vへのセカンダリー・ドミナント）を差し込み、サビは I–V–vi–IV の開いた循環で跳躍するフックと高音 sine のハーモニーが裏拍に重なる。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わる。食いはベースが全小節で次のルートを先取りし、セクションの切り替わりとサビ内の転回ではキーズ・リードも揃って4拍目の裏で先取りする。ハットは8分裏打ち、スネアは2・4拍のバックビート。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Ebmaj7"
      ],
      [
        "Abmaj7"
      ],
      [
        "Ebmaj7"
      ],
      [
        "Fm7"
      ],
      [
        "Ebmaj7"
      ],
      [
        "Abmaj7"
      ],
      [
        "Cm7"
      ],
      [
        "Fm7"
      ],
      [
        "Abmaj7"
      ],
      [
        "Gm7"
      ],
      [
        "Abmaj7"
      ],
      [
        "F7"
      ],
      [
        "Eb"
      ],
      [
        "Cm"
      ],
      [
        "Eb"
      ],
      [
        "Ab"
      ]
    ],
    "legacyCode": "import { chord, n, note, play, s, setcpm, song } from \"walzerjs\";\n\n// 「ずっと青いまま」 Key: Eb major / BPM: 140 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\nsetcpm(140 / 4);\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけ。スネアは全編2・4拍のバックビート\nconst kickIntro = s(\"bd ~ ~ bd ~ ~ bd ~\").gain(0.66).during(\"0-4\");       // ピアノアンセムの駆け出し\nconst kickVerse = s(\"bd ~ bd ~ ~ bd bd ~\").gain(0.68).during(\"4-8\");\nconst kickPre = s(\"bd ~ bd bd bd ~ bd bd\").gain(0.72).during(\"8-12\");     // Bメロで密度を上げる\nconst kickChorus = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.78).during(\"12-16\");  // 最後のbdが4拍目の裏\nconst snare = s(\"~ cp ~ cp\").gain(0.52).during(\"0-16\");                   // 2・4拍バックビート\nconst snareGhost = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.13).during(\"8-12\");     // Bメロの裏スネア\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\");           // 8分裏打ち\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ oh\").gain(0.13).during(\"12-16\");        // サビで開く（裏拍）\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.62).during(\"11-12\");\n\n// ---- ベース ----\n// 全小節で4拍目の裏に次小節頭のコードのルートを先取り（食いをベースラインに組み込み）\n// 各グループ8ステップ：前半ルート→後半ルート→最終ステップで次のルート\nconst bassIntro = note(\"<eb1 ~ eb1 ~ c2 ~ c2 ab1, ab1 ~ ab1 ~ bb1 ~ bb1 eb1, eb1 ~ eb1 ~ c2 ~ c2 f1, f1 ~ f1 ~ bb1 ~ bb1 eb1>\").s(\"bass\").gain(0.46).during(\"0-4\");\nconst bassVerse = note(\"<eb1 ~ eb1 ~ g1 ~ g1 ab1, ab1 ~ ab1 ~ bb1 ~ bb1 c2, c2 ~ c2 ~ ab1 ~ ab1 f1, f1 ~ f1 ~ bb1 ~ bb1 ab1>\").s(\"bass\").gain(0.46).during(\"4-8\");\nconst bassPre = note(\"<ab1 ~ ab1 ~ bb1 ~ bb1 g1, g1 ~ g1 ~ c2 ~ c2 ab1, ab1 ~ ab1 ~ bb1 ~ bb1 f1, f1 ~ f1 ~ bb1 ~ bb1 eb1>\").s(\"bass\").gain(0.48).during(\"8-12\");\nconst bassChorus = note(\"<eb1 ~ eb1 ~ bb1 ~ bb1 c2, c2 ~ c2 ~ ab1 ~ ab1 eb1, eb1 ~ eb1 ~ g1 ~ g1 ab1, ab1 ~ ab1 ~ bb1 ~ bb1 eb1>\").s(\"bass\").gain(0.52).duck(0.3).during(\"12-16\");\n\n// ---- コード（キーズ） ----\n// 全セクションで1小節に2コード（半小節ずつ）\nconst keysIntro = chord(\"<Ebmaj7 Cm7, Abmaj7 Bb, Ebmaj7 Cm7, Fm7 Bb7>\").voicing().s(\"keys\").gain(0.085).room(0.28).during(\"0-4\");\nconst keysVerse = chord(\"<Ebmaj7 Gm7, Abmaj7 Bb, Cm7 Abmaj7, Fm7 Bb7>\").voicing().s(\"keys\").gain(0.085).room(0.28).during(\"4-8\");\nconst keysPre = chord(\"<Abmaj7 Bb, Gm7 Cm7, Abmaj7 Bb, F7 Bb7>\").voicing().s(\"keys\").gain(0.09).during(\"8-12\");\nconst keysChorus = chord(\"<Eb Bb, Cm Ab, Eb Gm, Ab Bb7>\").voicing().s(\"keys\").gain(0.095).room(0.2).during(\"12-16\");\n\n// ---- アルペジオ ----\n// ピアノの駆け上がる分散和音\nconst arpIntro = n(\"0 2 1 3 2 1 0 2\").chord(\"<Ebmaj7 Cm7, Abmaj7 Bb, Ebmaj7 Cm7, Fm7 Bb7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"0-4\");\nconst arpVerse = n(\"0 2 1 3 2 1 0 2\").chord(\"<Ebmaj7 Gm7, Abmaj7 Bb, Cm7 Abmaj7, Fm7 Bb7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"4-8\");\nconst arpPre = n(\"0 2 1 3 2 1 0 2\").chord(\"<Abmaj7 Bb, Gm7 Cm7, Abmaj7 Bb, F7 Bb7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"8-12\");\nconst arpChorus = n(\"0 2 4 3 2 1 0 3\").chord(\"<Eb Bb, Cm Ab, Eb Gm, Ab Bb7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"12-16\");\n\n// ---- リード（オリジナル） ----\n// イントロ：問いかけモチーフ（2-1-0-1、サビ最終小節で戻る）\nconst leadIntro = n(\"<2 ~ 1 ~ 0 ~ 1 ~, 3 ~ 2 ~ 1 ~ ~ ~>\").scale(\"Eb4:major\").s(\"pulse\").lpf(2400).gain(0.15).during(\"0-4\");\n// Aメロ：順次進行中心、語るように\nconst leadVerse = n(\"<4 ~ 3 ~ 2 ~ 1 ~, 3 ~ 2 ~ 1 ~ ~ ~, 4 ~ 5 ~ 4 ~ 3 ~, 2 ~ 1 ~ 0 ~ ~ ~>\").scale(\"Eb4:major\").s(\"pulse\").lpf(2300).gain(0.16).during(\"4-8\");\n// Bメロ：上行してサビへつなぐ\nconst leadPre = n(\"<3 ~ 4 ~ 5 ~ 6 ~, 7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 6 ~ 7 ~ 9 ~, 7 ~ 6 ~ 5 ~ 4 ~>\").scale(\"Eb4:major\").s(\"pulse\").lpf(2600).gain(0.17).during(\"8-12\");\n// サビ：跳躍で開くフック、最終小節で問いかけモチーフが戻る\nconst leadChorus = n(\"<7 ~ 6 ~ 4 ~ 2 ~, 5 ~ 4 ~ 2 ~ 0 ~, 7 ~ 9 ~ 7 ~ 4 ~, 2 ~ 1 ~ 0 ~ 1 ~>\").scale(\"Eb4:major\").s(\"pulse\").lpf(2800).gain(0.19).during(\"12-16\");\n// サビのハーモニー：高音sineを裏拍に重ねる\nconst leadHarmony = n(\"~ 7 ~ 4 ~ 7 ~ 4\").scale(\"Eb5:major\").s(\"sine\").gain(0.08).during(\"12-16\");\n\n// ---- 食い（4拍目の裏で次小節のコードを、ベース・キーズ・リード揃って先取り） ----\n// ベースは全小節のパターン内に組み込み済み。ここではキーズ＋リードの先取りを追加する。\n// 小節3→4（イントロ→Aメロ、次はEbmaj7）：キーズはEbmaj7のスタブ、リードはG（Ebmaj7の3度）\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Ebmaj7>\").voicing().s(\"keys\").gain(0.085).room(0.28).during(\"3-4\");\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Eb4:major\").s(\"pulse\").lpf(2400).gain(0.15).during(\"3-4\");\n// 小節7→8（Aメロ→Bメロ、次はAbmaj7）：キーズはAbmaj7のスタブ、リードはC（Abmaj7の3度）\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Abmaj7>\").voicing().s(\"keys\").gain(0.09).during(\"7-8\");\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"Eb4:major\").s(\"pulse\").lpf(2300).gain(0.16).during(\"7-8\");\n// 小節11→12（Bメロ→サビ、次はEb）：キーズはEbのスタブ、リードはG（Ebの3度）を先取り\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Eb>\").voicing().s(\"keys\").gain(0.095).room(0.2).during(\"11-12\");\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Eb4:major\").s(\"pulse\").lpf(2600).gain(0.17).during(\"11-12\");\n// 小節13→14（サビ内の転回、次はEb）：キーズはEbのスタブ、リードはG（Ebの3度）\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Eb>\").voicing().s(\"keys\").gain(0.095).room(0.2).during(\"13-14\");\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Eb4:major\").s(\"pulse\").lpf(2800).gain(0.19).during(\"13-14\");\n// 小節15→ループ頭（次はEbmaj7）：キーズはEbmaj7のスタブ、リードはG（Ebmaj7の3度）\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Ebmaj7>\").voicing().s(\"keys\").gain(0.085).room(0.28).during(\"15-16\");\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Eb4:major\").s(\"pulse\").lpf(2400).gain(0.15).during(\"15-16\");\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nconst mySong = song(\n  { title: \"ずっと青いまま\", bars: 16 },\n  {\n    keysIntro, keysVerse, keysPre, keysChorus,\n    keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n    bassIntro, bassVerse, bassPre, bassChorus,\n    hats, arpIntro, leadIntro,\n    0.35: { kickIntro, kickVerse, snare, arpVerse, leadVerse },\n    0.6: { kickPre, snareGhost, kickAnt, arpPre, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n    0.8: { kickChorus, openHat, arpChorus, leadChorus, leadHarmony }\n  }\n);\n\nconst player = await play(mySong);\nplayer.setIntensity(0.85);"
  },
  {
    "id": "fuyu-no-ramune",
    "name": "冬のラムネ",
    "album": "composed",
    "date": "2026-12-11",
    "bpm": 126,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-11）。G major / BPM 126。TWS「SODA SODA」のシティポップの爽快さ＋vi始まりの循環＋セカンダリー・ドミナントで影を差す発想を参考にした、真冬に夏を思い出すオリジナル曲16小節。進行は vi–I–IV–V（Em7–Gmaj7–Cmaj7–D）を軸に、Aメロで iii（Bm7）、Bメロ末とイントロ末で B7（viへのセカンダリー・ドミナント）を差し込み、サビは I–vi–IV–V の開いた循環で泡が弾けるような高音 sine の粒が裏拍に重なる。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わる。食いはベースが全小節で次のルートを先取りし、セクションの切り替わりとサビ内の転回ではキーズ・リードも揃って4拍目の裏で先取りする。ハットは8分裏打ち、スネアは2・4拍のバックビート。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Em7"
      ],
      [
        "Cmaj7"
      ],
      [
        "Em7"
      ],
      [
        "Am7"
      ],
      [
        "Gmaj7"
      ],
      [
        "Cmaj7"
      ],
      [
        "Em7"
      ],
      [
        "Am7"
      ],
      [
        "Cmaj7"
      ],
      [
        "Bm7"
      ],
      [
        "Cmaj7"
      ],
      [
        "Am7"
      ],
      [
        "G"
      ],
      [
        "C"
      ],
      [
        "G"
      ],
      [
        "C"
      ]
    ],
    "legacyCode": "import { chord, n, note, play, s, setcpm, song } from \"walzerjs\";\n\n// 「冬のラムネ」 Key: G major / BPM: 126 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\nsetcpm(126 / 4);\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけ。スネアは全編2・4拍のバックビート\nconst kickIntro = s(\"bd ~ ~ bd ~ ~ bd ~\").gain(0.66).during(\"0-4\");       // シティポップ寄りのシンコペーション\nconst kickVerse = s(\"bd ~ bd ~ ~ bd bd ~\").gain(0.68).during(\"4-8\");\nconst kickPre = s(\"bd ~ bd bd bd ~ bd bd\").gain(0.72).during(\"8-12\");     // Bメロで密度を上げる\nconst kickChorus = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.76).during(\"12-16\");  // 最後のbdが4拍目の裏\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"0-16\");                    // 2・4拍バックビート\nconst snareGhost = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.13).during(\"8-12\");     // Bメロの裏スネア\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\");           // 8分裏打ち\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ oh\").gain(0.13).during(\"12-16\");        // サビで開く（裏拍）\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.6).during(\"11-12\");\n\n// ---- ベース ----\n// 全小節で4拍目の裏に次小節頭のコードのルートを先取り（食いをベースラインに組み込み）\n// 各グループ8ステップ：前半ルート→後半ルート→最終ステップで次のルート\nconst bassIntro = note(\"<e1 ~ e1 ~ g1 ~ g1 c2, c2 ~ c2 ~ d2 ~ d2 e1, e1 ~ e1 ~ g1 ~ g1 a1, a1 ~ a1 ~ b1 ~ b1 g1>\").s(\"bass\").gain(0.45).during(\"0-4\");\nconst bassVerse = note(\"<g1 ~ g1 ~ b1 ~ b1 c2, c2 ~ c2 ~ d2 ~ d2 e1, e1 ~ e1 ~ b1 ~ b1 a1, a1 ~ a1 ~ d2 ~ d2 c2>\").s(\"bass\").gain(0.46).during(\"4-8\");\nconst bassPre = note(\"<c2 ~ c2 ~ d2 ~ d2 b1, b1 ~ b1 ~ e2 ~ e2 c2, c2 ~ c2 ~ d2 ~ d2 a1, a1 ~ a1 ~ b1 ~ b1 g1>\").s(\"bass\").gain(0.48).during(\"8-12\");\nconst bassChorus = note(\"<g1 ~ g1 ~ e1 ~ e1 c2, c2 ~ c2 ~ d2 ~ d2 g1, g1 ~ g1 ~ b1 ~ b1 c2, c2 ~ c2 ~ d2 ~ d2 e1>\").s(\"bass\").gain(0.52).duck(0.3).during(\"12-16\");\n\n// ---- コード（キーズ） ----\n// 全セクションで1小節に2コード（半小節ずつ）。vi始まりの循環\nconst keysIntro = chord(\"<Em7 Gmaj7, Cmaj7 D, Em7 Gmaj7, Am7 B7>\").voicing().s(\"keys\").gain(0.085).room(0.3).during(\"0-4\");\nconst keysVerse = chord(\"<Gmaj7 Bm7, Cmaj7 D, Em7 Bm7, Am7 D7>\").voicing().s(\"keys\").gain(0.085).room(0.3).during(\"4-8\");\nconst keysPre = chord(\"<Cmaj7 D, Bm7 Em7, Cmaj7 D, Am7 B7>\").voicing().s(\"keys\").gain(0.09).during(\"8-12\");\nconst keysChorus = chord(\"<G Em, C D, G Bm, C D7>\").voicing().s(\"keys\").gain(0.095).room(0.22).during(\"12-16\");\n\n// ---- アルペジオ ----\n// 泡が弾けるような分散和音\nconst arpIntro = n(\"0 2 1 3 2 1 0 2\").chord(\"<Em7 Gmaj7, Cmaj7 D, Em7 Gmaj7, Am7 B7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"0-4\");\nconst arpVerse = n(\"0 2 1 3 2 1 0 2\").chord(\"<Gmaj7 Bm7, Cmaj7 D, Em7 Bm7, Am7 D7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"4-8\");\nconst arpPre = n(\"0 2 1 3 2 1 0 2\").chord(\"<Cmaj7 D, Bm7 Em7, Cmaj7 D, Am7 B7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"8-12\");\nconst arpChorus = n(\"0 2 4 3 2 1 0 3\").chord(\"<G Em, C D, G Bm, C D7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"12-16\");\n\n// ---- リード（オリジナル） ----\n// イントロ：瓶を振るような跳躍リフ（2小節交代）\nconst leadIntro = n(\"<4 ~ 2 ~ 0 ~ 2 ~, 5 ~ 4 ~ 2 ~ ~ ~>\").scale(\"G4:major\").s(\"pulse\").lpf(2500).gain(0.15).during(\"0-4\");\n// Aメロ：順次進行中心、語るように\nconst leadVerse = n(\"<2 ~ 1 ~ 0 ~ 1 ~, 3 ~ 2 ~ 1 ~ ~ ~, 4 ~ 3 ~ 2 ~ 1 ~, 2 ~ 1 ~ 0 ~ ~ ~>\").scale(\"G4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"4-8\");\n// Bメロ：上行してサビへつなぐ\nconst leadPre = n(\"<3 ~ 4 ~ 5 ~ 6 ~, 7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 6 ~ 7 ~ 9 ~, 7 ~ 6 ~ 5 ~ 4 ~>\").scale(\"G4:major\").s(\"pulse\").lpf(2700).gain(0.17).during(\"8-12\");\n// サビ：跳躍で開くフック\nconst leadChorus = n(\"<7 ~ 6 ~ 4 ~ 2 ~, 5 ~ 4 ~ 2 ~ 0 ~, 7 ~ 9 ~ 7 ~ 4 ~, 5 ~ 4 ~ 2 ~ 1 ~>\").scale(\"G4:major\").s(\"pulse\").lpf(2900).gain(0.19).during(\"12-16\");\n// サビの泡：高音sineの粒を裏拍に重ねる\nconst leadHarmony = n(\"~ 9 ~ 7 ~ 9 ~ 7\").scale(\"G5:major\").s(\"sine\").gain(0.08).during(\"12-16\");\n\n// ---- 食い（4拍目の裏で次小節のコードを、ベース・キーズ・リード揃って先取り） ----\n// ベースは全小節のパターン内に組み込み済み。ここではキーズ＋リードの先取りを追加する。\n// 小節3→4（イントロ→Aメロ、次はGmaj7）：キーズはGmaj7のスタブ、リードはB（Gmaj7の3度）\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Gmaj7>\").voicing().s(\"keys\").gain(0.085).room(0.3).during(\"3-4\");\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"G4:major\").s(\"pulse\").lpf(2500).gain(0.15).during(\"3-4\");\n// 小節7→8（Aメロ→Bメロ、次はCmaj7）：キーズはCmaj7のスタブ、リードはE（Cmaj7の3度）\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Cmaj7>\").voicing().s(\"keys\").gain(0.09).during(\"7-8\");\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"G4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"7-8\");\n// 小節11→12（Bメロ→サビ、次はG）：キーズはGのスタブ、リードはB（Gの3度）を先取り\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<G>\").voicing().s(\"keys\").gain(0.095).room(0.22).during(\"11-12\");\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"G4:major\").s(\"pulse\").lpf(2700).gain(0.17).during(\"11-12\");\n// 小節13→14（サビ内の転回、次はG）：キーズはGのスタブ、リードはB（Gの3度）\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<G>\").voicing().s(\"keys\").gain(0.095).room(0.22).during(\"13-14\");\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"G4:major\").s(\"pulse\").lpf(2900).gain(0.19).during(\"13-14\");\n// 小節15→ループ頭（次はEm7）：キーズはEm7のスタブ、リードはG（Em7の3度）\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Em7>\").voicing().s(\"keys\").gain(0.085).room(0.3).during(\"15-16\");\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"G4:major\").s(\"pulse\").lpf(2500).gain(0.15).during(\"15-16\");\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nconst mySong = song(\n  { title: \"冬のラムネ\", bars: 16 },\n  {\n    keysIntro, keysVerse, keysPre, keysChorus,\n    keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n    bassIntro, bassVerse, bassPre, bassChorus,\n    hats, arpIntro, leadIntro,\n    0.35: { kickIntro, kickVerse, snare, arpVerse, leadVerse },\n    0.6: { kickPre, snareGhost, kickAnt, arpPre, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n    0.8: { kickChorus, openHat, arpChorus, leadChorus, leadHarmony }\n  }\n);\n\nconst player = await play(mySong);\nplayer.setIntensity(0.85);"
  },
  {
    "id": "hodoite-musunde",
    "name": "ほどいて、結んで",
    "album": "composed",
    "date": "2026-12-11",
    "bpm": 92,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-11）。C major / BPM 92。Ayumu Imazu「結び」の順次下降する進行・サビのノンダイアトニック・1拍目の余白と温かいエレピ感を参考にしたオリジナル曲16小節。イントロ〜Aメロは Fmaj7–Em7–Dm7–Cmaj7 と順次下降し、Bメロで Fmaj7–G と持ち上げ、サビは C–E–Gm–A（I–III–Vm–VI）から Fmaj7–G を経て戻る。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、サビのリードは E／Gm／A の構成音（G#・B♭・C#）を実音で沿わせる。食いはベースが全小節で次のルートを先取りし、セクションの切り替わりとサビ内の転回ではキーズ・リードも揃って4拍目の裏で先取りする。ハットは8分裏打ち、スネアは2・4拍のバックビート。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Fmaj7"
      ],
      [
        "Dm7"
      ],
      [
        "Fmaj7"
      ],
      [
        "Dm7"
      ],
      [
        "Fmaj7"
      ],
      [
        "Dm7"
      ],
      [
        "Am7"
      ],
      [
        "Dm7"
      ],
      [
        "Fmaj7"
      ],
      [
        "Em7"
      ],
      [
        "Dm7"
      ],
      [
        "Dm7"
      ],
      [
        "C"
      ],
      [
        "Gm"
      ],
      [
        "Fmaj7"
      ],
      [
        "C"
      ]
    ],
    "legacyCode": "import { chord, n, note, play, s, setcpm, song } from \"walzerjs\";\n\n// 「ほどいて、結んで」 Key: C major / BPM: 92 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\nsetcpm(92 / 4);\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけ。スネアは全編2・4拍のバックビート\nconst kickIntro = s(\"bd ~ ~ bd ~ ~ bd ~\").gain(0.62).during(\"0-4\");       // 跳ねるシャッフル寄りの間\nconst kickVerse = s(\"bd ~ ~ ~ ~ bd bd ~\").gain(0.64).during(\"4-8\");       // 1拍目の余白を活かす\nconst kickPre = s(\"bd ~ bd bd ~ ~ bd bd\").gain(0.68).during(\"8-12\");      // Bメロで密度を上げる\nconst kickChorus = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.74).during(\"12-16\");  // 最後のbdが4拍目の裏\nconst snare = s(\"~ cp ~ cp\").gain(0.46).during(\"0-16\");                   // 2・4拍バックビート\nconst snareGhost = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.12).during(\"8-12\");     // Bメロの裏スネア\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.18).during(\"0-16\");          // 8分裏打ち\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ ~\").gain(0.12).during(\"12-16\");         // サビで開く（裏拍）\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.58).during(\"11-12\");\n\n// ---- ベース ----\n// 全小節で4拍目の裏に次小節頭のコードのルートを先取り（食いをベースラインに組み込み）\n// 各グループ8ステップ：前半ルート→後半ルート→最終ステップで次のルート\nconst bassIntro = note(\"<f1 ~ f1 ~ e1 ~ e1 d2, d2 ~ d2 ~ c2 ~ c2 f1, f1 ~ f1 ~ e1 ~ e1 d2, d2 ~ d2 ~ g1 ~ g1 f1>\").s(\"bass\").gain(0.44).during(\"0-4\");\nconst bassVerse = note(\"<f1 ~ f1 ~ e1 ~ e1 d2, d2 ~ d2 ~ c2 ~ c2 a1, a1 ~ a1 ~ e1 ~ e1 d2, d2 ~ d2 ~ g1 ~ g1 f1>\").s(\"bass\").gain(0.45).during(\"4-8\");\nconst bassPre = note(\"<f1 ~ f1 ~ g1 ~ g1 e1, e1 ~ e1 ~ a1 ~ a1 d2, d2 ~ d2 ~ g1 ~ g1 d2, d2 ~ d2 ~ g1 ~ g1 c2>\").s(\"bass\").gain(0.47).during(\"8-12\");\nconst bassChorus = note(\"<c2 ~ c2 ~ e2 ~ e2 g1, g1 ~ g1 ~ a1 ~ a1 f1, f1 ~ f1 ~ g1 ~ g1 c2, c2 ~ c2 ~ e2 ~ e2 f1>\").s(\"bass\").gain(0.51).duck(0.3).during(\"12-16\");\n\n// ---- コード（キーズ） ----\n// 全セクションで1小節に2コード（半小節ずつ）。イントロ〜Aメロは順次下降\nconst keysIntro = chord(\"<Fmaj7 Em7, Dm7 Cmaj7, Fmaj7 Em7, Dm7 G7>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"0-4\");\nconst keysVerse = chord(\"<Fmaj7 Em7, Dm7 Cmaj7, Am7 Em7, Dm7 G7>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"4-8\");\nconst keysPre = chord(\"<Fmaj7 G, Em7 Am7, Dm7 G, Dm7 G7>\").voicing().s(\"keys\").gain(0.085).during(\"8-12\");\nconst keysChorus = chord(\"<C E, Gm A, Fmaj7 G, C E>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-16\");\n\n// ---- アルペジオ ----\n// 温かいエレピ風の分散和音\nconst arpIntro = n(\"0 2 1 3 2 1 0 2\").chord(\"<Fmaj7 Em7, Dm7 Cmaj7, Fmaj7 Em7, Dm7 G7>\").voicing().s(\"gm_piano\").gain(0.1).during(\"0-4\");\nconst arpVerse = n(\"0 2 1 3 2 1 0 2\").chord(\"<Fmaj7 Em7, Dm7 Cmaj7, Am7 Em7, Dm7 G7>\").voicing().s(\"gm_piano\").gain(0.1).during(\"4-8\");\nconst arpPre = n(\"0 2 1 3 2 1 0 2\").chord(\"<Fmaj7 G, Em7 Am7, Dm7 G, Dm7 G7>\").voicing().s(\"gm_piano\").gain(0.105).during(\"8-12\");\nconst arpChorus = n(\"0 2 4 3 2 1 0 3\").chord(\"<C E, Gm A, Fmaj7 G, C E>\").voicing().s(\"gm_piano\").gain(0.11).during(\"12-16\");\n\n// ---- リード（オリジナル） ----\n// イントロ：ほどける糸のような、間を空けたフレーズ\nconst leadIntro = n(\"<4 ~ 2 ~ 0 ~ 2 ~, 3 ~ 2 ~ 1 ~ ~ ~>\").scale(\"C4:major\").s(\"pulse\").lpf(2000).gain(0.14).during(\"0-4\");\n// Aメロ：1拍目を休符にして余白を作る（スケール度数 / C major）\nconst leadVerse = n(\"<~ 2 ~ 1 ~ 0 ~ 1, ~ 3 ~ 2 ~ 1 ~ ~, ~ 4 ~ 3 ~ 2 ~ 1, ~ 2 ~ 1 ~ 0 ~ ~>\").scale(\"C4:major\").s(\"pulse\").lpf(1900).gain(0.15).during(\"4-8\");\n// Bメロ：上行してサビへつなぐ\nconst leadPre = n(\"<3 ~ 4 ~ 5 ~ 6 ~, 7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 6 ~ 7 ~ 9 ~, 7 ~ 6 ~ 5 ~ 4 ~>\").scale(\"C4:major\").s(\"pulse\").lpf(2300).gain(0.16).during(\"8-12\");\n// サビ：ノンダイアトニック（E / Gm / A）の構成音を実音で沿わせる\nconst leadChorus = note(\"<e4 ~ g4 ~ b4 ~ g#4 ~, d5 ~ bb4 ~ e5 ~ c#5 ~, a4 ~ c5 ~ b4 ~ d5 ~, e5 ~ c5 ~ b4 ~ g#4 ~>\").s(\"pulse\").lpf(2500).gain(0.18).during(\"12-16\");\n// サビのハーモニー：高音sineを裏拍に重ねる（各小節のコード構成音）\nconst leadHarmony = note(\"<~ g4 ~ b4 ~ d5 ~ e5, ~ bb4 ~ e5 ~ c#5 ~ a4>\").s(\"sine\").gain(0.08).during(\"12-16\");\n\n// ---- 食い（4拍目の裏で次小節のコードを、ベース・キーズ・リード揃って先取り） ----\n// ベースは全小節のパターン内に組み込み済み。ここではキーズ＋リードの先取りを追加する。\n// 小節3→4（イントロ→Aメロ、次はFmaj7）：キーズはFmaj7のスタブ、リードはA（Fmaj7の3度）\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Fmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"3-4\");\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"C4:major\").s(\"pulse\").lpf(2000).gain(0.14).during(\"3-4\");\n// 小節7→8（Aメロ→Bメロ、次はFmaj7）：キーズはFmaj7のスタブ、リードはA（Fmaj7の3度）\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Fmaj7>\").voicing().s(\"keys\").gain(0.085).during(\"7-8\");\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"C4:major\").s(\"pulse\").lpf(1900).gain(0.15).during(\"7-8\");\n// 小節11→12（Bメロ→サビ、次はC）：キーズはCのスタブ、リードはE（Cの3度）を先取り\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<C>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\");\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"C4:major\").s(\"pulse\").lpf(2300).gain(0.16).during(\"11-12\");\n// 小節13→14（サビ内の転回、次はFmaj7）：キーズはFmaj7のスタブ、リードはA（Fmaj7の3度）\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Fmaj7>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\");\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"C4:major\").s(\"pulse\").lpf(2500).gain(0.18).during(\"13-14\");\n// 小節15→ループ頭（次はFmaj7）：キーズはFmaj7のスタブ、リードはA（Fmaj7の3度）\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Fmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"15-16\");\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"C4:major\").s(\"pulse\").lpf(2000).gain(0.14).during(\"15-16\");\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nconst mySong = song(\n  { title: \"ほどいて、結んで\", bars: 16 },\n  {\n    keysIntro, keysVerse, keysPre, keysChorus,\n    keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n    bassIntro, bassVerse, bassPre, bassChorus,\n    hats, arpIntro, leadIntro,\n    0.35: { kickIntro, kickVerse, snare, arpVerse, leadVerse },\n    0.6: { kickPre, snareGhost, kickAnt, arpPre, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n    0.8: { kickChorus, openHat, arpChorus, leadChorus, leadHarmony }\n  }\n);\n\nconst player = await play(mySong);\nplayer.setIntensity(0.85);"
  },
  {
    "id": "kodama-no-step",
    "name": "こだまのステップ",
    "album": "composed",
    "date": "2026-12-11",
    "bpm": 118,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-11）。Bb major / BPM 118。ファンク寄りのシンコペーションと8分裏打ちハット、2・4拍のバックビートでステップを踏むダンスポップの16小節。進行は I–vi–IV–V（Bbmaj7–Gm7–Ebmaj7–F）を軸に、Aメロで iii（Dm7）、Bメロで IV–V の持ち上げ、サビは I–vi–IV–V の開いた循環で、F7 が各セクション末で緊張を作る。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、サビでは遅れて返ってくる弱い sine の「こだま」レイヤーが裏拍に重なる。食いはベースが全小節で次のルートを先取りし、セクションの切り替わりとサビ内の転回ではキーズ・リードも揃って4拍目の裏で先取りする。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Bbmaj7"
      ],
      [
        "Ebmaj7"
      ],
      [
        "Bbmaj7"
      ],
      [
        "Cm7"
      ],
      [
        "Bbmaj7"
      ],
      [
        "Ebmaj7"
      ],
      [
        "Gm7"
      ],
      [
        "Cm7"
      ],
      [
        "Ebmaj7"
      ],
      [
        "Gm7"
      ],
      [
        "Ebmaj7"
      ],
      [
        "Cm7"
      ],
      [
        "Bb"
      ],
      [
        "Eb"
      ],
      [
        "Bb"
      ],
      [
        "Eb"
      ]
    ],
    "legacyCode": "import { chord, n, note, play, s, setcpm, song } from \"walzerjs\";\n\n// 「こだまのステップ」 Key: Bb major / BPM: 118 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\nsetcpm(118 / 4);\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけ。スネアは全編2・4拍のバックビート\nconst kickIntro = s(\"bd ~ ~ bd ~ ~ bd ~\").gain(0.68).during(\"0-4\");       // ファンク寄りのシンコペーション\nconst kickVerse = s(\"bd ~ bd ~ ~ bd bd ~\").gain(0.7).during(\"4-8\");\nconst kickPre = s(\"bd ~ bd bd bd ~ bd bd\").gain(0.74).during(\"8-12\");     // Bメロで密度を上げる\nconst kickChorus = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.78).during(\"12-16\");  // 最後のbdが4拍目の裏\nconst snare = s(\"~ cp ~ cp\").gain(0.52).during(\"0-16\");                   // 2・4拍バックビート\nconst snareGhost = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.13).during(\"8-12\");     // Bメロの裏スネア\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\");           // 8分裏打ち\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ oh\").gain(0.13).during(\"12-16\");        // サビで開く（裏拍）\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.62).during(\"11-12\");\n\n// ---- ベース ----\n// 全小節で4拍目の裏に次小節頭のコードのルートを先取り（食いをベースラインに組み込み）\n// 各グループ8ステップ：前半ルート→後半ルート→最終ステップで次のルート\nconst bassIntro = note(\"<bb1 ~ bb1 ~ g1 ~ g1 eb2, eb2 ~ eb2 ~ f2 ~ f2 bb1, bb1 ~ bb1 ~ g1 ~ g1 c2, c2 ~ c2 ~ f2 ~ f2 bb1>\").s(\"bass\").gain(0.46).during(\"0-4\");\nconst bassVerse = note(\"<bb1 ~ bb1 ~ d2 ~ d2 eb2, eb2 ~ eb2 ~ f2 ~ f2 g1, g1 ~ g1 ~ eb2 ~ eb2 c2, c2 ~ c2 ~ f2 ~ f2 eb2>\").s(\"bass\").gain(0.46).during(\"4-8\");\nconst bassPre = note(\"<eb2 ~ eb2 ~ f2 ~ f2 g1, g1 ~ g1 ~ bb1 ~ bb1 eb2, eb2 ~ eb2 ~ f2 ~ f2 c2, c2 ~ c2 ~ f2 ~ f2 bb1>\").s(\"bass\").gain(0.48).during(\"8-12\");\nconst bassChorus = note(\"<bb1 ~ bb1 ~ g1 ~ g1 eb2, eb2 ~ eb2 ~ f2 ~ f2 bb1, bb1 ~ bb1 ~ d2 ~ d2 eb2, eb2 ~ eb2 ~ f2 ~ f2 bb1>\").s(\"bass\").gain(0.52).duck(0.3).during(\"12-16\");\n\n// ---- コード（キーズ） ----\n// 全セクションで1小節に2コード（半小節ずつ）\nconst keysIntro = chord(\"<Bbmaj7 Gm7, Ebmaj7 F, Bbmaj7 Gm7, Cm7 F7>\").voicing().s(\"keys\").gain(0.085).room(0.25).during(\"0-4\");\nconst keysVerse = chord(\"<Bbmaj7 Dm7, Ebmaj7 F, Gm7 Ebmaj7, Cm7 F7>\").voicing().s(\"keys\").gain(0.085).room(0.25).during(\"4-8\");\nconst keysPre = chord(\"<Ebmaj7 F, Gm7 Bbmaj7, Ebmaj7 F, Cm7 F7>\").voicing().s(\"keys\").gain(0.09).during(\"8-12\");\nconst keysChorus = chord(\"<Bb Gm, Eb F, Bb Dm, Eb F7>\").voicing().s(\"keys\").gain(0.095).room(0.2).during(\"12-16\");\n\n// ---- アルペジオ ----\n// ステップに合わせた分散和音\nconst arpIntro = n(\"0 2 1 3 2 1 0 2\").chord(\"<Bbmaj7 Gm7, Ebmaj7 F, Bbmaj7 Gm7, Cm7 F7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"0-4\");\nconst arpVerse = n(\"0 2 1 3 2 1 0 2\").chord(\"<Bbmaj7 Dm7, Ebmaj7 F, Gm7 Ebmaj7, Cm7 F7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"4-8\");\nconst arpPre = n(\"0 2 1 3 2 1 0 2\").chord(\"<Ebmaj7 F, Gm7 Bbmaj7, Ebmaj7 F, Cm7 F7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"8-12\");\nconst arpChorus = n(\"0 2 4 3 2 1 0 3\").chord(\"<Bb Gm, Eb F, Bb Dm, Eb F7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"12-16\");\n\n// ---- リード（オリジナル） ----\n// イントロ：呼びかけるような跳躍リフ（2小節交代）\nconst leadIntro = n(\"<4 ~ 2 ~ 0 ~ 2 ~, 5 ~ 4 ~ 2 ~ ~ ~>\").scale(\"Bb4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"0-4\");\n// Aメロ：順次進行中心、語るように\nconst leadVerse = n(\"<2 ~ 1 ~ 0 ~ 1 ~, 3 ~ 2 ~ 1 ~ ~ ~, 4 ~ 3 ~ 2 ~ 1 ~, 2 ~ 1 ~ 0 ~ ~ ~>\").scale(\"Bb4:major\").s(\"pulse\").lpf(2300).gain(0.16).during(\"4-8\");\n// Bメロ：上行してサビへつなぐ\nconst leadPre = n(\"<3 ~ 4 ~ 5 ~ 6 ~, 7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 6 ~ 7 ~ 9 ~, 7 ~ 6 ~ 5 ~ 4 ~>\").scale(\"Bb4:major\").s(\"pulse\").lpf(2600).gain(0.17).during(\"8-12\");\n// サビ：跳躍で開くフック\nconst leadChorus = n(\"<7 ~ 6 ~ 4 ~ 2 ~, 5 ~ 4 ~ 2 ~ 0 ~, 7 ~ 9 ~ 7 ~ 4 ~, 5 ~ 4 ~ 2 ~ 1 ~>\").scale(\"Bb4:major\").s(\"pulse\").lpf(2800).gain(0.19).during(\"12-16\");\n// サビのこだま：遅れて返ってくる弱いsineを裏拍に重ねる（反響モチーフ）\nconst leadEcho = n(\"~ ~ 7 ~ ~ 6 ~ 4\").scale(\"Bb5:major\").s(\"sine\").gain(0.07).during(\"12-16\");\nconst leadHarmony = n(\"~ 7 ~ 4 ~ 7 ~ 4\").scale(\"Bb5:major\").s(\"sine\").gain(0.08).during(\"12-16\");\n\n// ---- 食い（4拍目の裏で次小節のコードを、ベース・キーズ・リード揃って先取り） ----\n// ベースは全小節のパターン内に組み込み済み。ここではキーズ＋リードの先取りを追加する。\n// 小節3→4（イントロ→Aメロ、次はBbmaj7）：キーズはBbmaj7のスタブ、リードはD（Bbmaj7の3度）\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bbmaj7>\").voicing().s(\"keys\").gain(0.085).room(0.25).during(\"3-4\");\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Bb4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"3-4\");\n// 小節7→8（Aメロ→Bメロ、次はEbmaj7）：キーズはEbmaj7のスタブ、リードはEb（Ebmaj7のルート）\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Ebmaj7>\").voicing().s(\"keys\").gain(0.09).during(\"7-8\");\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 3\").scale(\"Bb4:major\").s(\"pulse\").lpf(2300).gain(0.16).during(\"7-8\");\n// 小節11→12（Bメロ→サビ、次はBb）：キーズはBbのスタブ、リードはD（Bbの3度）を先取り\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bb>\").voicing().s(\"keys\").gain(0.095).room(0.2).during(\"11-12\");\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Bb4:major\").s(\"pulse\").lpf(2600).gain(0.17).during(\"11-12\");\n// 小節13→14（サビ内の転回、次はBb）：キーズはBbのスタブ、リードはD（Bbの3度）\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bb>\").voicing().s(\"keys\").gain(0.095).room(0.2).during(\"13-14\");\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Bb4:major\").s(\"pulse\").lpf(2800).gain(0.19).during(\"13-14\");\n// 小節15→ループ頭（次はBbmaj7）：キーズはBbmaj7のスタブ、リードはD（Bbmaj7の3度）\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bbmaj7>\").voicing().s(\"keys\").gain(0.085).room(0.25).during(\"15-16\");\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Bb4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"15-16\");\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nconst mySong = song(\n  { title: \"こだまのステップ\", bars: 16 },\n  {\n    keysIntro, keysVerse, keysPre, keysChorus,\n    keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n    bassIntro, bassVerse, bassPre, bassChorus,\n    hats, arpIntro, leadIntro,\n    0.35: { kickIntro, kickVerse, snare, arpVerse, leadVerse },\n    0.6: { kickPre, snareGhost, kickAnt, arpPre, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n    0.8: { kickChorus, openHat, arpChorus, leadChorus, leadEcho, leadHarmony }\n  }\n);\n\nconst player = await play(mySong);\nplayer.setIntensity(0.85);"
  },
  {
    "id": "yukiakari-no-kaerimichi",
    "name": "雪明かりの帰り道",
    "album": "composed",
    "date": "2026-12-11",
    "bpm": 76,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ（半音転調）",
    "desc": "今日の曲（2026-12-11）。Ab major→A major（サビ半音転調）/ BPM 76。ベルのような分散和音が雪明かりにきらめく冬バラードの16小節。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、Bメロでキックの密度と裏スネアが増え、サビは半音上がった A major でオープンハットとベル風ハーモニーが開く。食いはベースが全小節で次のルートを先取りし、セクションの切り替わり・転調前・サビ内の転回ではキーズ・リードも揃って4拍目の裏で先取りする。ハットは8分裏打ち、スネアは2・4拍のバックビート。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Abmaj7"
      ],
      [
        "Dbmaj7"
      ],
      [
        "Abmaj7"
      ],
      [
        "Dbmaj7"
      ],
      [
        "Abmaj7"
      ],
      [
        "Dbmaj7"
      ],
      [
        "Fm7"
      ],
      [
        "Bbm7"
      ],
      [
        "Dbmaj7"
      ],
      [
        "Fm7"
      ],
      [
        "Dbmaj7"
      ],
      [
        "Bbm7"
      ],
      [
        "Amaj7"
      ],
      [
        "Dmaj7"
      ],
      [
        "Amaj7"
      ],
      [
        "Dmaj7"
      ]
    ],
    "legacyCode": "import { chord, n, note, play, s, setcpm, song } from \"walzerjs\";\n\n// 「雪明かりの帰り道」 Key: Ab major -> A major (サビ半音転調) / BPM: 76 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\nsetcpm(76 / 4);\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけ。スネアは全編2・4拍のバックビート\nconst kickVerse = s(\"bd ~ ~ ~ ~ ~ bd ~\").gain(0.6).during(\"0-8\");        // バラードの間\nconst kickPre = s(\"bd ~ ~ bd ~ ~ bd ~\").gain(0.65).during(\"8-12\");       // Bメロで密度を上げる\nconst kickChorus = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.72).during(\"12-16\"); // 最後のbdが4拍目の裏\nconst snare = s(\"~ cp ~ cp\").gain(0.42).during(\"0-16\");                   // 2・4拍バックビート\nconst snareGhost = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.12).during(\"8-12\");     // Bメロの裏スネア\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.16).during(\"0-16\");          // 8分裏打ち\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ ~\").gain(0.11).during(\"12-16\");        // サビで開く（裏拍）\n// 食いの土台：転調サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.58).during(\"11-12\");\n\n// ---- ベース ----\n// 全小節で4拍目の裏に次小節頭のコードのルートを先取り（食いをベースラインに組み込み）\n// 各グループ8ステップ：前半ルート→後半ルート→最終ステップで次のルート\nconst bassIntro = note(\"<ab1 ~ ab1 ~ f1 ~ f1 db2, db2 ~ db2 ~ eb2 ~ eb2 ab1, ab1 ~ ab1 ~ f1 ~ f1 db2, db2 ~ db2 ~ eb2 ~ eb2 ab1>\").s(\"bass\").gain(0.42).during(\"0-4\");\nconst bassVerse = note(\"<ab1 ~ ab1 ~ c2 ~ c2 db2, db2 ~ db2 ~ eb2 ~ eb2 f1, f1 ~ f1 ~ db2 ~ db2 bb1, bb1 ~ bb1 ~ eb2 ~ eb2 db2>\").s(\"bass\").gain(0.44).during(\"4-8\");\nconst bassPre = note(\"<db2 ~ db2 ~ eb2 ~ eb2 f1, f1 ~ f1 ~ ab1 ~ ab1 db2, db2 ~ db2 ~ eb2 ~ eb2 bb1, bb1 ~ bb1 ~ eb2 ~ eb2 a1>\").s(\"bass\").gain(0.45).during(\"8-12\");\nconst bassChorus = note(\"<a1 ~ a1 ~ f#1 ~ f#1 d2, d2 ~ d2 ~ e2 ~ e2 a1, a1 ~ a1 ~ c#2 ~ c#2 d2, d2 ~ d2 ~ e2 ~ e2 ab1>\").s(\"bass\").gain(0.5).duck(0.3).during(\"12-16\");\n\n// ---- コード（キーズ） ----\n// 全セクションで1小節に2コード（半小節ずつ）\nconst keysIntro = chord(\"<Abmaj7 Fm7, Dbmaj7 Eb, Abmaj7 Fm7, Dbmaj7 Eb7>\").voicing().s(\"keys\").gain(0.08).room(0.4).during(\"0-4\");\nconst keysVerse = chord(\"<Abmaj7 Cm7, Dbmaj7 Eb, Fm7 Dbmaj7, Bbm7 Eb7>\").voicing().s(\"keys\").gain(0.08).room(0.4).during(\"4-8\");\nconst keysPre = chord(\"<Dbmaj7 Eb, Fm7 Ab, Dbmaj7 Eb, Bbm7 Eb7>\").voicing().s(\"keys\").gain(0.085).during(\"8-12\");\nconst keysChorus = chord(\"<Amaj7 F#m7, Dmaj7 E, Amaj7 C#m7, Dmaj7 E>\").voicing().s(\"keys\").gain(0.09).room(0.3).during(\"12-16\");\n\n// ---- アルペジオ ----\n// ベルを思わせる分散和音（冬バラードのきらめき）\nconst arpIntro = n(\"0 2 1 3 2 1 0 2\").chord(\"<Abmaj7 Fm7, Dbmaj7 Eb, Abmaj7 Fm7, Dbmaj7 Eb7>\").voicing().s(\"gm_piano\").gain(0.1).during(\"0-4\");\nconst arpVerse = n(\"0 2 1 3 2 1 0 2\").chord(\"<Abmaj7 Cm7, Dbmaj7 Eb, Fm7 Dbmaj7, Bbm7 Eb7>\").voicing().s(\"gm_piano\").gain(0.1).during(\"4-8\");\nconst arpPre = n(\"0 2 1 3 2 1 0 2\").chord(\"<Dbmaj7 Eb, Fm7 Ab, Dbmaj7 Eb, Bbm7 Eb7>\").voicing().s(\"gm_piano\").gain(0.105).during(\"8-12\");\nconst arpChorus = n(\"0 2 4 3 2 1 0 3\").chord(\"<Amaj7 F#m7, Dmaj7 E, Amaj7 C#m7, Dmaj7 E>\").voicing().s(\"gm_piano\").gain(0.11).during(\"12-16\");\n\n// ---- リード（オリジナル） ----\n// イントロ：雪に足跡を残すような、間を空けたフレーズ\nconst leadIntro = n(\"<4 ~ 2 ~ 0 ~ 2 ~, 3 ~ 2 ~ 1 ~ ~ ~>\").scale(\"Ab4:major\").s(\"pulse\").lpf(1900).gain(0.14).during(\"0-4\");\n// Aメロ：順次進行中心、語るように\nconst leadVerse = n(\"<2 ~ 1 ~ 0 ~ 1 ~, 3 ~ 2 ~ 1 ~ ~ ~, 4 ~ 3 ~ 2 ~ 1 ~, 2 ~ 1 ~ 0 ~ ~ ~>\").scale(\"Ab4:major\").s(\"pulse\").lpf(1800).gain(0.15).during(\"4-8\");\n// Bメロ：上行して転調サビへつなぐ\nconst leadPre = n(\"<3 ~ 4 ~ 5 ~ 6 ~, 7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 6 ~ 7 ~ 9 ~, 7 ~ 6 ~ 5 ~ 4 ~>\").scale(\"Ab4:major\").s(\"pulse\").lpf(2200).gain(0.16).during(\"8-12\");\n// サビ：半音上がったキーで開くフック（A major）\nconst leadChorus = n(\"<7 ~ 6 ~ 4 ~ 2 ~, 5 ~ 4 ~ 2 ~ 0 ~, 7 ~ 9 ~ 7 ~ 4 ~, 5 ~ 4 ~ 2 ~ 1 ~>\").scale(\"A4:major\").s(\"pulse\").lpf(2400).gain(0.18).during(\"12-16\");\n// サビのベル風ハーモニー：高音sineを裏拍に重ねる\nconst leadHarmony = n(\"~ 7 ~ 4 ~ 7 ~ 4\").scale(\"A5:major\").s(\"sine\").gain(0.08).during(\"12-16\");\n\n// ---- 食い（4拍目の裏で次小節のコードを、ベース・キーズ・リード揃って先取り） ----\n// ベースは全小節のパターン内に組み込み済み。ここではキーズ＋リードの先取りを追加する。\n// 小節3→4（イントロ→Aメロ、次はAbmaj7）：キーズはAbmaj7のスタブ、リードはC（Abmaj7の3度）\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Abmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.4).during(\"3-4\");\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Ab4:major\").s(\"pulse\").lpf(1900).gain(0.14).during(\"3-4\");\n// 小節7→8（Aメロ→Bメロ、次はDbmaj7）：キーズはDbmaj7のスタブ、リードはDb（Dbmaj7のルート）\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dbmaj7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\");\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 3\").scale(\"Ab4:major\").s(\"pulse\").lpf(1800).gain(0.15).during(\"7-8\");\n// 小節11→12（Bメロ→サビ転調、次はAmaj7）：キーズはAmaj7のスタブ、リードはC#（Amaj7の3度）を先取り\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Amaj7>\").voicing().s(\"keys\").gain(0.09).room(0.3).during(\"11-12\");\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"A4:major\").s(\"pulse\").lpf(2200).gain(0.16).during(\"11-12\");\n// 小節13→14（サビ内の転回、次はAmaj7）：キーズはAmaj7のスタブ、リードはC#（Amaj7の3度）\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Amaj7>\").voicing().s(\"keys\").gain(0.09).room(0.3).during(\"13-14\");\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"A4:major\").s(\"pulse\").lpf(2400).gain(0.18).during(\"13-14\");\n// 小節15→ループ頭（次はAbmaj7）：キーズはAbmaj7のスタブ、リードはC（Abmaj7の3度）\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Abmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.4).during(\"15-16\");\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Ab4:major\").s(\"pulse\").lpf(1900).gain(0.14).during(\"15-16\");\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nconst mySong = song(\n  { title: \"雪明かりの帰り道\", bars: 16 },\n  {\n    keysIntro, keysVerse, keysPre, keysChorus,\n    keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n    bassIntro, bassVerse, bassPre, bassChorus,\n    hats, arpIntro, leadIntro,\n    0.35: { kickVerse, snare, arpVerse, leadVerse },\n    0.6: { kickPre, snareGhost, kickAnt, arpPre, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n    0.8: { kickChorus, openHat, arpChorus, leadChorus, leadHarmony }\n  }\n);\n\nconst player = await play(mySong);\nplayer.setIntensity(0.85);"
  },
  {
    "id": "full-volume-de-waratte",
    "name": "フルボリュームで笑って",
    "album": "composed",
    "date": "2026-12-11",
    "bpm": 168,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-11）。E major / BPM 168。パンク寄りの直線キックと8分裏打ちハット、2・4拍のバックビートで疾走する16小節。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、Bメロでキックの密度を上げ、サビではオープンハットと掛け声風の高音ハーモニーが開く。食いはベースが全小節で次のルートを先取りし、セクションの切り替わりとサビ内の転回ではキーズ・リードも揃って4拍目の裏で先取りする。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "E"
      ],
      [
        "C#m"
      ],
      [
        "E"
      ],
      [
        "A"
      ],
      [
        "E"
      ],
      [
        "C#m"
      ],
      [
        "E"
      ],
      [
        "F#m"
      ],
      [
        "A"
      ],
      [
        "C#m"
      ],
      [
        "A"
      ],
      [
        "F#m"
      ],
      [
        "E"
      ],
      [
        "C#m"
      ],
      [
        "A"
      ],
      [
        "C#m"
      ]
    ],
    "legacyCode": "import { chord, n, note, play, s, setcpm, song } from \"walzerjs\";\n\n// 「フルボリュームで笑って」 Key: E major / BPM: 168 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\nsetcpm(168 / 4);\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけ。スネアは全編2・4拍のバックビート\nconst kickIntro = s(\"bd ~ bd ~ bd ~ bd ~\").gain(0.7).during(\"0-4\");       // パンク寄りの直線キック\nconst kickVerse = s(\"bd ~ ~ bd bd ~ bd ~\").gain(0.7).during(\"4-8\");\nconst kickPre = s(\"bd ~ bd bd bd ~ bd bd\").gain(0.75).during(\"8-12\");     // Bメロで密度を上げる\nconst kickChorus = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.8).during(\"12-16\");   // 最後のbdが4拍目の裏\nconst snare = s(\"~ cp ~ cp\").gain(0.55).during(\"0-16\");                   // 2・4拍バックビート\nconst snareFill = s(\"~ cp cp cp cp cp cp cp\").gain(0.3).during(\"11-12\");  // サビ前のフィル\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\");           // 8分裏打ち\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ oh\").gain(0.14).during(\"12-16\");        // サビで開く（裏拍）\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.65).during(\"11-12\");\n\n// ---- ベース ----\n// 全小節で4拍目の裏に次小節頭のコードのルートを先取り（食いをベースラインに組み込み）\n// 各グループ8ステップ：前半ルート→後半ルート→最終ステップで次のルート\nconst bassIntro = note(\"<e1 e1 e1 e1 b1 b1 b1 c#2, c#2 c#2 c#2 c#2 a1 a1 a1 e1, e1 e1 e1 e1 b1 b1 b1 a1, a1 a1 a1 a1 b1 b1 b1 e1>\").s(\"bass\").gain(0.45).during(\"0-4\");\nconst bassVerse = note(\"<e1 e1 e1 e1 a1 a1 a1 c#2, c#2 c#2 c#2 c#2 b1 b1 b1 e1, e1 e1 e1 e1 a1 a1 a1 f#1, f#1 f#1 f#1 f#1 b1 b1 b1 a1>\").s(\"bass\").gain(0.45).during(\"4-8\");\nconst bassPre = note(\"<a1 a1 a1 a1 b1 b1 b1 c#2, c#2 c#2 c#2 c#2 b1 b1 b1 a1, a1 a1 a1 a1 e1 e1 e1 f#1, f#1 f#1 f#1 f#1 b1 b1 b1 e1>\").s(\"bass\").gain(0.48).during(\"8-12\");\nconst bassChorus = note(\"<e1 e1 e1 e1 b1 b1 b1 c#2, c#2 c#2 c#2 c#2 a1 a1 a1 a1, a1 a1 a1 a1 b1 b1 b1 c#2, c#2 c#2 c#2 c#2 b1 b1 b1 e1>\").s(\"bass\").gain(0.52).duck(0.3).during(\"12-16\");\n\n// ---- コード（キーズ） ----\n// 全セクションで1小節に2コード（半小節ずつ）\nconst keysIntro = chord(\"<E B, C#m A, E B, A B>\").voicing().s(\"keys\").gain(0.09).room(0.2).during(\"0-4\");\nconst keysVerse = chord(\"<E A, C#m B, E A, F#m B>\").voicing().s(\"keys\").gain(0.09).room(0.2).during(\"4-8\");\nconst keysPre = chord(\"<A B, C#m B, A E, F#m B>\").voicing().s(\"keys\").gain(0.09).during(\"8-12\");\nconst keysChorus = chord(\"<E B, C#m A, A B, C#m B>\").voicing().s(\"keys\").gain(0.1).room(0.15).during(\"12-16\");\n\n// ---- アルペジオ ----\n// 疾走する分散和音（裏拍寄りの刻み）\nconst arpIntro = n(\"0 2 1 3 2 1 0 2\").chord(\"<E B, C#m A, E B, A B>\").voicing().s(\"gm_piano\").gain(0.11).during(\"0-4\");\nconst arpVerse = n(\"0 2 1 3 2 1 0 2\").chord(\"<E A, C#m B, E A, F#m B>\").voicing().s(\"gm_piano\").gain(0.11).during(\"4-8\");\nconst arpPre = n(\"0 2 1 3 2 1 0 2\").chord(\"<A B, C#m B, A E, F#m B>\").voicing().s(\"gm_piano\").gain(0.11).during(\"8-12\");\nconst arpChorus = n(\"0 2 4 3 2 1 0 3\").chord(\"<E B, C#m A, A B, C#m B>\").voicing().s(\"gm_piano\").gain(0.11).during(\"12-16\");\n\n// ---- リード（オリジナル） ----\n// イントロ：跳ねるギターリフ風フレーズ\nconst leadIntro = n(\"<7 ~ 6 ~ 4 ~ 2 ~, 5 ~ 4 ~ 2 ~ ~ ~>\").scale(\"E4:major\").s(\"pulse\").lpf(2600).gain(0.16).during(\"0-4\");\n// Aメロ：順次進行中心、語るように\nconst leadVerse = n(\"<4 ~ 2 ~ 0 ~ 2 ~, 5 ~ 4 ~ 2 ~ ~ ~, 4 ~ 2 ~ 0 ~ 3 ~, 5 ~ 4 ~ 2 ~ ~ ~>\").scale(\"E4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"4-8\");\n// Bメロ：上行してサビへつなぐ\nconst leadPre = n(\"<3 ~ 4 ~ 5 ~ 6 ~, 7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 6 ~ 7 ~ 9 ~, 7 ~ 6 ~ 5 ~ 4 ~>\").scale(\"E4:major\").s(\"pulse\").lpf(2800).gain(0.17).during(\"8-12\");\n// サビ：跳躍で開くフック\nconst leadChorus = n(\"<7 ~ 9 ~ 7 ~ 4 ~, 5 ~ 4 ~ 2 ~ 0 ~, 7 ~ 9 ~ 11 ~ 9 ~, 7 ~ 6 ~ 4 ~ 2 ~>\").scale(\"E4:major\").s(\"pulse\").lpf(3000).gain(0.19).during(\"12-16\");\n// サビの掛け声風ハーモニー：高音sineを裏拍に重ねる\nconst leadHarmony = n(\"~ 7 ~ 4 ~ 7 ~ 4\").scale(\"E5:major\").s(\"sine\").gain(0.09).during(\"12-16\");\n\n// ---- 食い（4拍目の裏で次小節のコードを、ベース・キーズ・リード揃って先取り） ----\n// ベースは全小節のパターン内に組み込み済み。ここではキーズ＋リードの先取りを追加する。\n// 小節3→4（イントロ→Aメロ、次はE）：キーズはEのスタブ、リードはG#（Eの3度）\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<E>\").voicing().s(\"keys\").gain(0.09).room(0.2).during(\"3-4\");\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"E4:major\").s(\"pulse\").lpf(2600).gain(0.16).during(\"3-4\");\n// 小節7→8（Aメロ→Bメロ、次はA）：キーズはAのスタブ、リードはC#（Aの3度）\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<A>\").voicing().s(\"keys\").gain(0.09).during(\"7-8\");\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"E4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"7-8\");\n// 小節11→12（Bメロ→サビ、次はE）：キーズはEのスタブ、リードはG#（Eの3度）を先取り\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<E>\").voicing().s(\"keys\").gain(0.1).room(0.15).during(\"11-12\");\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"E4:major\").s(\"pulse\").lpf(2800).gain(0.17).during(\"11-12\");\n// 小節13→14（サビ内の転回、次はA）：キーズはAのスタブ、リードはC#（Aの3度）\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<A>\").voicing().s(\"keys\").gain(0.1).room(0.15).during(\"13-14\");\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"E4:major\").s(\"pulse\").lpf(3000).gain(0.19).during(\"13-14\");\n// 小節15→ループ頭（次はE）：キーズはEのスタブ、リードはG#（Eの3度）\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<E>\").voicing().s(\"keys\").gain(0.09).room(0.2).during(\"15-16\");\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"E4:major\").s(\"pulse\").lpf(2600).gain(0.16).during(\"15-16\");\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nconst mySong = song(\n  { title: \"フルボリュームで笑って\", bars: 16 },\n  {\n    keysIntro, keysVerse, keysPre, keysChorus,\n    keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n    bassIntro, bassVerse, bassPre, bassChorus,\n    hats, arpIntro, leadIntro,\n    0.35: { kickIntro, kickVerse, snare, arpVerse, leadVerse },\n    0.6: { kickPre, snareFill, kickAnt, arpPre, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n    0.8: { kickChorus, openHat, arpChorus, leadChorus, leadHarmony }\n  }\n);\n\nconst player = await play(mySong);\nplayer.setIntensity(0.85);"
  },
  {
    "id": "kotae-wa-horyu",
    "name": "答えは保留",
    "album": "composed",
    "date": "2026-12-11",
    "bpm": 102,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-11）。F# minor / BPM 102。XG「DEPENDS」のノスタルジックなエレクトロポップ×R&B、答えを急がない揺らぎを参考にしたオリジナル曲16小節。進行は i–v–VI–VII（F#m7–C#m7–Dmaj7–E）を軸に、Bメロで持ち上げ、サビは F#m–A–D–E の開いた循環。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、C#7 が各セクション末で緊張を作る。食いはベースが全小節で次のルートを先取りし、セクションの切り替わりとサビ内の転回ではキーズ・リードも揃って4拍目の裏で先取りする。ハットは8分裏打ち、スネアは2・4拍のバックビート。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "F#m7"
      ],
      [
        "Dmaj7"
      ],
      [
        "F#m7"
      ],
      [
        "Bm7"
      ],
      [
        "F#m7"
      ],
      [
        "Dmaj7"
      ],
      [
        "F#m7"
      ],
      [
        "Bm7"
      ],
      [
        "Dmaj7"
      ],
      [
        "C#m7"
      ],
      [
        "Dmaj7"
      ],
      [
        "Bm7"
      ],
      [
        "F#m"
      ],
      [
        "D"
      ],
      [
        "F#m"
      ],
      [
        "D"
      ]
    ],
    "legacyCode": "import { chord, n, note, play, s, setcpm, song } from \"walzerjs\";\n\n// 「答えは保留」 Key: F# minor / BPM: 102 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\nsetcpm(102 / 4);\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけ。スネアは全編2・4拍のバックビート\nconst kickVerse = s(\"bd ~ ~ bd ~ ~ bd ~\").gain(0.65).during(\"0-8\");      // R&B寄りのシンコペーション\nconst kickPre = s(\"bd ~ ~ bd bd ~ bd ~\").gain(0.7).during(\"8-12\");       // Bメロで密度を上げる\nconst kickChorus = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.75).during(\"12-16\"); // 最後のbdが4拍目の裏\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"0-16\");                   // 2・4拍バックビート\nconst snareGhost = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.14).during(\"8-12\");     // Bメロの裏スネア\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\");          // 8分裏打ち\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ ~\").gain(0.13).during(\"12-16\");        // サビで開く（裏拍）\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.6).during(\"11-12\");\n\n// ---- ベース ----\n// 全小節で4拍目の裏に次小節頭のコードのルートを先取り（食いをベースラインに組み込み）\n// 各グループ8ステップ：前半ルート→後半ルート→最終ステップで次のルート\nconst bassIntro = note(\"<f#1 ~ f#1 ~ c#2 ~ c#2 d2, d2 ~ d2 ~ e2 ~ e2 f#1, f#1 ~ f#1 ~ c#2 ~ c#2 b1, b1 ~ b1 ~ c#2 ~ c#2 f#1>\").s(\"bass\").gain(0.42).during(\"0-4\");\nconst bassVerse = note(\"<f#1 ~ f#1 ~ a1 ~ a1 d2, d2 ~ d2 ~ e2 ~ e2 f#1, f#1 ~ f#1 ~ a1 ~ a1 b1, b1 ~ b1 ~ c#2 ~ c#2 d2>\").s(\"bass\").gain(0.45).during(\"4-8\");\nconst bassPre = note(\"<d2 ~ d2 ~ e2 ~ e2 c#2, c#2 ~ c#2 ~ f#1 ~ f#1 d2, d2 ~ d2 ~ e2 ~ e2 b1, b1 ~ b1 ~ c#2 ~ c#2 f#1>\").s(\"bass\").gain(0.45).during(\"8-12\");\nconst bassChorus = note(\"<f#1 ~ f#1 ~ a1 ~ a1 d2, d2 ~ d2 ~ e2 ~ e2 f#1, f#1 ~ f#1 ~ c#2 ~ c#2 d2, d2 ~ d2 ~ c#2 ~ c#2 f#1>\").s(\"bass\").gain(0.5).duck(0.3).during(\"12-16\");\n\n// ---- コード（キーズ） ----\n// 全セクションで1小節に2コード（半小節ずつ）\nconst keysIntro = chord(\"<F#m7 C#m7, Dmaj7 E, F#m7 C#m7, Bm7 C#7>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"0-4\");\nconst keysVerse = chord(\"<F#m7 Amaj7, Dmaj7 E, F#m7 Amaj7, Bm7 C#7>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"4-8\");\nconst keysPre = chord(\"<Dmaj7 E, C#m7 F#m7, Dmaj7 E, Bm7 C#7>\").voicing().s(\"keys\").gain(0.08).during(\"8-12\");\nconst keysChorus = chord(\"<F#m A, D E, F#m C#m, D C#7>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-16\");\n\n// ---- アルペジオ ----\n// ノスタルジックなエレクトロポップ寄りのきらめく分散和音\nconst arpIntro = n(\"0 2 1 3 2 1 0 2\").chord(\"<F#m7 C#m7, Dmaj7 E, F#m7 C#m7, Bm7 C#7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"0-4\");\nconst arpVerse = n(\"0 2 1 3 2 1 0 2\").chord(\"<F#m7 Amaj7, Dmaj7 E, F#m7 Amaj7, Bm7 C#7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"4-8\");\nconst arpPre = n(\"0 2 1 3 2 1 0 2\").chord(\"<Dmaj7 E, C#m7 F#m7, Dmaj7 E, Bm7 C#7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"8-12\");\nconst arpChorus = n(\"0 2 4 3 2 1 0 3\").chord(\"<F#m A, D E, F#m C#m, D C#7>\").voicing().s(\"gm_piano\").gain(0.11).during(\"12-16\");\n\n// ---- リード（オリジナル） ----\n// イントロ：揺れるような跳躍リフ（2小節交代）\nconst leadIntro = n(\"<4 ~ 2 ~ 0 ~ 2 ~, 5 ~ 4 ~ 2 ~ ~ ~>\").scale(\"F#4:minor\").s(\"pulse\").lpf(2200).gain(0.15).during(\"0-4\");\n// Aメロ：答えを急がない、順次進行中心のフレーズ（スケール度数 / F# minor）\nconst leadVerse = n(\"<2 ~ 1 ~ 0 ~ 1 ~, 2 ~ 4 ~ 2 ~ ~ ~, 2 ~ 1 ~ 0 ~ 2 ~, 4 ~ 2 ~ 1 ~ ~ ~>\").scale(\"F#4:minor\").s(\"pulse\").lpf(2100).gain(0.16).during(\"4-8\");\n// Bメロ：上行してサビへつなぐ\nconst leadPre = n(\"<4 ~ 5 ~ 6 ~ 7 ~, 6 ~ 5 ~ 4 ~ 2 ~, 5 ~ 6 ~ 7 ~ 9 ~, 7 ~ 6 ~ 5 ~ 4 ~>\").scale(\"F#4:minor\").s(\"pulse\").lpf(2500).gain(0.17).during(\"8-12\");\n// サビ：跳躍で開くフック\nconst leadChorus = n(\"<7 ~ 6 ~ 4 ~ 2 ~, 5 ~ 4 ~ 2 ~ 0 ~, 7 ~ 9 ~ 7 ~ 4 ~, 5 ~ 4 ~ 2 ~ 1 ~>\").scale(\"F#4:minor\").s(\"pulse\").lpf(2700).gain(0.19).during(\"12-16\");\n// サビのハーモニー：高音sineを裏拍に重ねる\nconst leadHarmony = n(\"~ 7 ~ 4 ~ 7 ~ 4\").scale(\"F#5:minor\").s(\"sine\").gain(0.09).during(\"12-16\");\n\n// ---- 食い（4拍目の裏で次小節のコードを、ベース・キーズ・リード揃って先取り） ----\n// ベースは全小節のパターン内に組み込み済み。ここではキーズ＋リードの先取りを追加する。\n// 小節3→4（イントロ→Aメロ、次はF#m7）：キーズはF#m7のスタブ、リードはA（F#m7の3度）\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<F#m7>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"3-4\");\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"F#4:minor\").s(\"pulse\").lpf(2200).gain(0.15).during(\"3-4\");\n// 小節7→8（Aメロ→Bメロ、次はDmaj7）：キーズはDmaj7のスタブ、リードはF#（Dmaj7の3度）\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dmaj7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\");\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"F#4:minor\").s(\"pulse\").lpf(2100).gain(0.16).during(\"7-8\");\n// 小節11→12（Bメロ→サビ、次はF#m）：キーズはF#mのスタブ、リードはA（F#mの3度）を先取り\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<F#m>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\");\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"F#4:minor\").s(\"pulse\").lpf(2500).gain(0.17).during(\"11-12\");\n// 小節13→14（サビ内の転回、次はF#m）：キーズはF#mのスタブ、リードはA（F#mの3度）\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<F#m>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\");\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"F#4:minor\").s(\"pulse\").lpf(2700).gain(0.19).during(\"13-14\");\n// 小節15→ループ頭（次はF#m7）：キーズはF#m7のスタブ、リードはA（F#m7の3度）\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<F#m7>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"15-16\");\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"F#4:minor\").s(\"pulse\").lpf(2200).gain(0.15).during(\"15-16\");\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nconst mySong = song(\n  { title: \"答えは保留\", bars: 16 },\n  {\n    keysIntro, keysVerse, keysPre, keysChorus,\n    keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n    bassIntro, bassVerse, bassPre, bassChorus,\n    hats, arpIntro, leadIntro,\n    0.35: { kickVerse, snare, arpVerse, leadVerse },\n    0.6: { kickPre, snareGhost, kickAnt, arpPre, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n    0.8: { kickChorus, openHat, arpChorus, leadChorus, leadHarmony }\n  }\n);\n\nconst player = await play(mySong);\nplayer.setIntensity(0.85);"
  },
  {
    "id": "todokanai-shingou",
    "name": "届かない信号",
    "album": "composed",
    "date": "2026-12-10",
    "bpm": 112,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-10）。B minor / BPM 112。8分裏打ちハットと2・4拍スネアで進み、Bメロから4つ打ちキックへ移る16小節。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、サビでは信号のようなベルのきらめきが裏拍で光る。食いは全セクションの切り替わりとサビ内で、4拍目の裏にキーズ・リードが揃って次のコードを先取りし、ベースは全小節で次のルートを食う。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Bm"
      ],
      [
        "D"
      ],
      [
        "Bm"
      ],
      [
        "Em"
      ],
      [
        "Bm7"
      ],
      [
        "Dmaj7"
      ],
      [
        "Bm7"
      ],
      [
        "Em7"
      ],
      [
        "Em7"
      ],
      [
        "Bm7"
      ],
      [
        "Em7"
      ],
      [
        "Gmaj7"
      ],
      [
        "Bm"
      ],
      [
        "D"
      ],
      [
        "Bm"
      ],
      [
        "Em7"
      ]
    ],
    "legacyCode": "// 「届かない信号」 Key: B minor / BPM: 112 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\n// 半小節コード: 全編1小節2コード。各小節を chord(\"Bm G\") のようにスペース区切りで書き、duringを1小節ずつ分ける\nsetcpm(112 / 4)\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけ。スネアは全編2・4拍のバックビート\n// イントロ〜Aメロのキックは1・3拍\nconst kickVerse = s(\"bd ~ ~ ~ bd ~ ~ ~\").gain(0.65).during(\"0-8\")\n// Bメロから4つ打ちへ（テクノ色の間奏の発想）\nconst kickPre = s(\"bd ~ bd ~ bd ~ bd ~\").gain(0.7).during(\"8-12\")\n// サビのキックは最後のbdが4拍目の裏\nconst kickChorus = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.75).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"0-16\")\n// Bメロの裏スネア\nconst snareGhost = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.16).during(\"8-12\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.18).during(\"0-16\")\n// サビで開くオープンハット（裏拍）\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ ~\").gain(0.14).during(\"12-16\")\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.6).during(\"11-12\")\n\n// ---- ベース ----\n// 全小節で4拍目の裏に次小節頭のコードのルートを先取り（食いをベースラインに組み込み）\n// 各グループ8ステップ：前半ルート→後半ルート→最終ステップで次のルート\nconst bassIntro = note(\"<b1 ~ b1 ~ g1 ~ g1 d2, d2 ~ d2 ~ a1 ~ a1 b1, b1 ~ b1 ~ g1 ~ g1 e1, e1 ~ e1 ~ gb1 ~ gb1 b1>\").s(\"bass\").gain(0.4).during(\"0-4\")\nconst bassVerse = note(\"<b1 ~ b1 ~ g1 ~ g1 d2, d2 ~ d2 ~ a1 ~ a1 b1, b1 ~ b1 ~ g1 ~ g1 e1, e1 ~ e1 ~ gb1 ~ gb1 e1>\").s(\"bass\").gain(0.45).during(\"4-8\")\nconst bassPre = note(\"<e1 ~ e1 ~ a1 ~ a1 b1, b1 ~ b1 ~ g1 ~ g1 e1, e1 ~ e1 ~ gb1 ~ gb1 g1, g1 ~ g1 ~ a1 ~ a1 b1>\").s(\"bass\").gain(0.45).during(\"8-12\")\nconst bassChorus = note(\"<b1 ~ b1 ~ g1 ~ g1 d2, d2 ~ d2 ~ a1 ~ a1 b1, b1 ~ b1 ~ g1 ~ g1 e1, e1 ~ e1 ~ gb1 ~ gb1 b1>\").s(\"bass\").gain(0.5).duck(0.3).during(\"12-16\")\n\n// ---- コード（キーズ） ----\n// 全セクションで1小節に2コード（半小節ずつ）\n// イントロ（1小節2コード）\nconst keysIntro1 = chord(\"Bm G\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"0-1\")\nconst keysIntro2 = chord(\"D A\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"1-2\")\nconst keysIntro3 = chord(\"Bm G\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"2-3\")\nconst keysIntro4 = chord(\"Em F#7\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"3-4\")\n// Aメロ（1小節2コード）\nconst keysVerse1 = chord(\"Bm7 Gmaj7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-5\")\nconst keysVerse2 = chord(\"Dmaj7 A\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"5-6\")\nconst keysVerse3 = chord(\"Bm7 Gmaj7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerse4 = chord(\"Em7 F#7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\n// Bメロ（1小節2コード）\nconst keysPre1 = chord(\"Em7 A\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"Bm7 Gmaj7\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"Em7 F#7\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"Gmaj7 A\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\n// サビ（1小節2コード）\nconst keysChorus1 = chord(\"Bm Gmaj7\").voicing().s(\"keys\").gain(0.09).room(0.3).during(\"12-13\")\nconst keysChorus2 = chord(\"D A\").voicing().s(\"keys\").gain(0.09).room(0.3).during(\"13-14\")\nconst keysChorus3 = chord(\"Bm Gmaj7\").voicing().s(\"keys\").gain(0.09).room(0.3).during(\"14-15\")\nconst keysChorus4 = chord(\"Em7 F#7\").voicing().s(\"keys\").gain(0.09).room(0.3).during(\"15-16\")\n\n// ---- アルペジオ（ピアノ） ----\nconst arpIntro1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bm G\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-1\")\nconst arpIntro2 = n(\"0 1 2 3 2 1 0 2\").chord(\"D A\").voicing().s(\"gm_piano\").gain(0.12).during(\"1-2\")\nconst arpIntro3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bm G\").voicing().s(\"gm_piano\").gain(0.12).during(\"2-3\")\nconst arpIntro4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Em F#7\").voicing().s(\"gm_piano\").gain(0.12).during(\"3-4\")\nconst arpVerse1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bm7 Gmaj7\").voicing().s(\"gm_piano\").gain(0.11).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dmaj7 A\").voicing().s(\"gm_piano\").gain(0.11).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bm7 Gmaj7\").voicing().s(\"gm_piano\").gain(0.11).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Em7 F#7\").voicing().s(\"gm_piano\").gain(0.11).during(\"7-8\")\nconst arpPre1 = n(\"0 2 1 3 2 4 3 2\").chord(\"Em7 A\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-9\")\nconst arpPre2 = n(\"0 2 1 3 2 4 3 2\").chord(\"Bm7 Gmaj7\").voicing().s(\"gm_piano\").gain(0.12).during(\"9-10\")\nconst arpPre3 = n(\"0 2 1 3 2 4 3 2\").chord(\"Em7 F#7\").voicing().s(\"gm_piano\").gain(0.12).during(\"10-11\")\nconst arpPre4 = n(\"0 2 1 3 2 4 3 2\").chord(\"Gmaj7 A\").voicing().s(\"gm_piano\").gain(0.12).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 4 3 2 1 3\").chord(\"Bm Gmaj7\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 4 3 2 1 3\").chord(\"D A\").voicing().s(\"gm_piano\").gain(0.12).during(\"13-14\")\nconst arpChorus3 = n(\"0 1 2 4 3 2 1 3\").chord(\"Bm Gmaj7\").voicing().s(\"gm_piano\").gain(0.12).during(\"14-15\")\nconst arpChorus4 = n(\"0 1 2 4 3 2 1 3\").chord(\"Em7 F#7\").voicing().s(\"gm_piano\").gain(0.12).during(\"15-16\")\n\n// ---- リード（オリジナル） ----\n// イントロ：ピアノの呼びかけ風フレーズ（2小節交代、スケール度数 / B minor）\nconst leadIntro = n(\"<2 ~ 4 ~ 5 ~ 4 ~, 2 ~ 0 ~ 2 ~ ~ ~>\").scale(\"B4:minor\").s(\"sine\").gain(0.14).during(\"0-4\")\n// Aメロ：保留音中心の静かなフレーズ\nconst leadVerse = n(\"<2 ~ ~ 4 ~ ~ 5 ~, 4 ~ ~ 2 ~ ~ 0 ~, 2 ~ ~ 4 ~ ~ 7 ~, 5 ~ 4 ~ 2 ~ ~ ~>\").scale(\"B4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"4-8\")\n// Bメロ：上行してサビへつなぐ\nconst leadPre = n(\"<3 ~ 4 ~ 5 ~ 6 ~, 7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 6 ~ 7 ~ 9 ~, 7 ~ 6 ~ 5 ~ 4 ~>\").scale(\"B4:minor\").s(\"pulse\").lpf(2400).gain(0.18).during(\"8-12\")\n// サビ：跳躍で開くフック\nconst leadChorus = n(\"<7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 4 ~ 2 ~ 0 ~, 4 ~ 5 ~ 7 ~ 9 ~, 7 ~ 5 ~ 4 ~ 2 ~>\").scale(\"B4:minor\").s(\"pulse\").lpf(2600).gain(0.2).during(\"12-16\")\n// ベル：サビで信号のようなきらめき（裏拍中心）\nconst bellChorus = n(\"~ 7 ~ 4 ~ 7 ~ 4\").scale(\"B5:minor\").s(\"sine\").gain(0.1).during(\"12-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、ベース・キーズ・リード揃って先取り） ----\n// ベースは全小節のパターン内に組み込み済み。ここではキーズ＋リードの先取りを追加する。\n// 小節3→4（イントロ→Aメロ、次はBm7）：キーズはBm7のスタブ、リードはD（Bm7の3度）\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bm7>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"B4:minor\").s(\"sine\").gain(0.14).during(\"3-4\")\n// 小節7→8（Aメロ→Bメロ、次はEm7）：キーズはEm7のスタブ、リードはG（Em7の3度）\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Em7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"B4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"7-8\")\n// 小節11→12（Bメロ→サビ、次はBm）：キーズはBmのスタブ、リードはD（Bmの3度）を先取り\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bm>\").voicing().s(\"keys\").gain(0.09).room(0.3).during(\"11-12\")\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"B4:minor\").s(\"pulse\").lpf(2400).gain(0.18).during(\"11-12\")\n// 小節13→14（サビ内の転回、次はBm）：キーズはBmのスタブ、リードはD（Bmの3度）\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bm>\").voicing().s(\"keys\").gain(0.09).room(0.3).during(\"13-14\")\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"B4:minor\").s(\"pulse\").lpf(2600).gain(0.2).during(\"13-14\")\n// 小節15→ループ頭（次はBm）：キーズはBmのスタブ、リードはD（Bmの3度）\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bm>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"15-16\")\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"B4:minor\").s(\"pulse\").lpf(2000).gain(0.16).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong(\n  { title: \"届かない信号\", bars: 16 },\n  {\n    keysIntro1, keysIntro2, keysIntro3, keysIntro4, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysChorus3, keysChorus4,\n    keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n    bassIntro, bassVerse, bassPre, bassChorus,\n    hats, arpIntro1, arpIntro2, arpIntro3, arpIntro4, leadIntro,\n    0.35: { kickVerse, snare, arpVerse1, arpVerse2, arpVerse3, arpVerse4, leadVerse },\n    0.6: { kickPre, snareGhost, kickAnt, arpPre1, arpPre2, arpPre3, arpPre4, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n    0.8: { kickChorus, openHat, arpChorus1, arpChorus2, arpChorus3, arpChorus4, leadChorus, bellChorus }\n  }\n)"
  },
  {
    "id": "akari-no-carol",
    "name": "灯りのキャロル",
    "album": "composed",
    "date": "2026-12-10",
    "bpm": 176,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-10）。Ab major / BPM 176。弾むピアノリフとベルのきらめきが走るキャロル調の16小節。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、Bメロは Cm7–Fm7–Bbm7–Eb7 の循環でサビへ持ち上げる。食いは全セクションの切り替わりとサビ内で、4拍目の裏にキーズ・リードが揃って次のコードを先取りし、ベースは全小節で次のルートを食う。ハットは8分裏打ち、スネアは2・4拍のバックビート。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Ab"
      ],
      [
        "Fm"
      ],
      [
        "Ab"
      ],
      [
        "Fm"
      ],
      [
        "Abmaj7"
      ],
      [
        "Dbmaj7"
      ],
      [
        "Abmaj7"
      ],
      [
        "Bbm7"
      ],
      [
        "Cm7"
      ],
      [
        "Bbm7"
      ],
      [
        "Cm7"
      ],
      [
        "Dbmaj7"
      ],
      [
        "Ab"
      ],
      [
        "Fm"
      ],
      [
        "Bbm7"
      ],
      [
        "Ab"
      ]
    ],
    "legacyCode": "// 「灯りのキャロル」 Key: Ab major / BPM: 176 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\n// 半小節コード: 全編1小節2コード。各小節を chord(\"Ab Eb\") のようにスペース区切りで書き、duringを1小節ずつ分ける（Eb/G はコード側は Eb とする）\nsetcpm(176 / 4)\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけ。スネアは全編2・4拍のバックビート\nconst kickVerse = s(\"bd ~ bd ~ bd ~ ~ ~\").gain(0.65).during(\"0-8\")\nconst kickPre = s(\"bd ~ bd ~ bd ~ bd ~\").gain(0.7).during(\"8-12\")\nconst kickChorus = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.75).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"0-16\")\nconst snareGhost = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.16).during(\"8-12\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\")\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ ~\").gain(0.14).during(\"12-16\")\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.6).during(\"11-12\")\n\n// ---- ベース ----\n// 全小節で4拍目の裏に次小節頭のコードのルートを先取り（食いをベースラインに組み込み）\n// 各グループ8ステップ：前半ルート→後半ルート→最終ステップで次のルート\nconst bassIntro = note(\"<ab1 ~ ab1 ~ eb2 ~ eb2 f2, f2 ~ f2 ~ db2 ~ db2 ab1, ab1 ~ ab1 ~ eb2 ~ eb2 f2, f2 ~ f2 ~ eb2 ~ eb2 ab1>\").s(\"bass\").gain(0.4).during(\"0-4\")\nconst bassVerse = note(\"<ab1 ~ ab1 ~ f2 ~ f2 db2, db2 ~ db2 ~ eb2 ~ eb2 ab1, ab1 ~ ab1 ~ f2 ~ f2 bb1, bb1 ~ bb1 ~ eb2 ~ eb2 c2>\").s(\"bass\").gain(0.45).during(\"4-8\")\nconst bassPre = note(\"<c2 ~ c2 ~ f2 ~ f2 bb1, bb1 ~ bb1 ~ eb2 ~ eb2 c2, c2 ~ c2 ~ f2 ~ f2 db2, db2 ~ db2 ~ eb2 ~ eb2 ab1>\").s(\"bass\").gain(0.45).during(\"8-12\")\nconst bassChorus = note(\"<ab1 ~ ab1 ~ eb2 ~ eb2 f2, f2 ~ f2 ~ db2 ~ db2 bb1, bb1 ~ bb1 ~ eb2 ~ eb2 ab1, ab1 ~ ab1 ~ eb2 ~ eb2 ab1>\").s(\"bass\").gain(0.5).duck(0.3).during(\"12-16\")\n\n// ---- コード（キーズ） ----\n// 全セクションで1小節に2コード（半小節ずつ）\nconst keysIntro1 = chord(\"Ab Eb\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"0-1\")\nconst keysIntro2 = chord(\"Fm Db\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"1-2\")\nconst keysIntro3 = chord(\"Ab Eb\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"2-3\")\nconst keysIntro4 = chord(\"Fm Eb\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\nconst keysVerse1 = chord(\"Abmaj7 Fm7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-5\")\nconst keysVerse2 = chord(\"Dbmaj7 Eb\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"5-6\")\nconst keysVerse3 = chord(\"Abmaj7 Fm7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerse4 = chord(\"Bbm7 Eb7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\nconst keysPre1 = chord(\"Cm7 Fm7\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"Bbm7 Eb7\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"Cm7 Fm7\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"Dbmaj7 Eb7\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\nconst keysChorus1 = chord(\"Ab Eb\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-13\")\nconst keysChorus2 = chord(\"Fm Db\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst keysChorus3 = chord(\"Bbm7 Eb7\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"14-15\")\nconst keysChorus4 = chord(\"Ab Eb\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"15-16\")\n\n// ---- アルペジオ（弾むピアノリフ） ----\nconst arpIntro1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Ab Eb\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-1\")\nconst arpIntro2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Fm Db\").voicing().s(\"gm_piano\").gain(0.12).during(\"1-2\")\nconst arpIntro3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Ab Eb\").voicing().s(\"gm_piano\").gain(0.12).during(\"2-3\")\nconst arpIntro4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Fm Eb\").voicing().s(\"gm_piano\").gain(0.12).during(\"3-4\")\nconst arpVerse1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Abmaj7 Fm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dbmaj7 Eb\").voicing().s(\"gm_piano\").gain(0.12).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Abmaj7 Fm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bbm7 Eb7\").voicing().s(\"gm_piano\").gain(0.12).during(\"7-8\")\nconst arpPre1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Cm7 Fm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-9\")\nconst arpPre2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bbm7 Eb7\").voicing().s(\"gm_piano\").gain(0.12).during(\"9-10\")\nconst arpPre3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Cm7 Fm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"10-11\")\nconst arpPre4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dbmaj7 Eb7\").voicing().s(\"gm_piano\").gain(0.12).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 4 3 2 1 3\").chord(\"Ab Eb\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 4 3 2 1 3\").chord(\"Fm Db\").voicing().s(\"gm_piano\").gain(0.12).during(\"13-14\")\nconst arpChorus3 = n(\"0 1 2 4 3 2 1 3\").chord(\"Bbm7 Eb7\").voicing().s(\"gm_piano\").gain(0.12).during(\"14-15\")\nconst arpChorus4 = n(\"0 1 2 4 3 2 1 3\").chord(\"Ab Eb\").voicing().s(\"gm_piano\").gain(0.12).during(\"15-16\")\n\n// ---- リード＆ベル（オリジナル） ----\n// イントロ：ピアノリフ風の跳ねるフレーズ（2小節交代）\nconst leadIntro = n(\"<0 2 4 7 4 2 0 2, 0 2 4 7 9 7 4 2>\").scale(\"Ab4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"0-4\")\n// Aメロ：跳ねる短いフレーズ（スケール度数 / Ab major）\nconst leadVerse = n(\"<0 ~ 2 ~ 4 ~ 5 ~, 4 ~ 2 ~ 0 ~ ~ ~, 0 ~ 2 ~ 4 ~ 7 ~, 5 ~ 4 ~ 2 ~ 0 ~>\").scale(\"Ab4:major\").s(\"pulse\").lpf(2200).gain(0.17).during(\"4-8\")\n// Bメロ：上行してサビへつなぐ\nconst leadPre = n(\"<4 ~ 5 ~ 6 ~ 7 ~, 7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 6 ~ 7 ~ 9 ~, 7 ~ 6 ~ 5 ~ 4 ~>\").scale(\"Ab4:major\").s(\"pulse\").lpf(2600).gain(0.18).during(\"8-12\")\n// サビ：跳躍で開くキャロル風フック\nconst leadChorus = n(\"<7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 4 ~ 2 ~ 0 ~, 4 ~ 5 ~ 7 ~ 9 ~, 7 ~ 5 ~ 4 ~ 2 ~>\").scale(\"Ab4:major\").s(\"pulse\").lpf(2800).gain(0.2).during(\"12-16\")\n// ベル：サビで鈴のきらめき（裏拍中心）\nconst bellChorus = n(\"~ 7 ~ 4 ~ 7 ~ 4\").scale(\"Ab5:major\").s(\"sine\").gain(0.11).during(\"12-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、ベース・キーズ・リード揃って先取り） ----\n// ベースは全小節のパターン内に組み込み済み。ここではキーズ＋リードの先取りを追加する。\n// 小節3→4（イントロ→Aメロ、次はAbmaj7）：キーズはAbmaj7のスタブ、リードはC（Abmaj7の3度）\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Abmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Ab4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"3-4\")\n// 小節7→8（Aメロ→Bメロ、次はCm7）：キーズはCm7のスタブ、リードはEb（Cm7の3度）\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Cm7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"Ab4:major\").s(\"pulse\").lpf(2200).gain(0.17).during(\"7-8\")\n// 小節11→12（Bメロ→サビ、次はAb）：キーズはAbのスタブ、リードはC（Abの3度）を先取り\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Ab>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Ab4:major\").s(\"pulse\").lpf(2600).gain(0.18).during(\"11-12\")\n// 小節13→14（サビ内の転回、次はBbm7）：キーズはBbm7のスタブ、リードはDb（Bbm7の3度）\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bbm7>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 3\").scale(\"Ab4:major\").s(\"pulse\").lpf(2800).gain(0.2).during(\"13-14\")\n// 小節15→ループ頭（次はAb）：キーズはAbのスタブ、リードはC（Abの3度）\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Ab>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"15-16\")\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Ab4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong(\n  { title: \"灯りのキャロル\", bars: 16 },\n  {\n    keysIntro1, keysIntro2, keysIntro3, keysIntro4, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysChorus3, keysChorus4,\n    keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n    bassIntro, bassVerse, bassPre, bassChorus,\n    hats, arpIntro1, arpIntro2, arpIntro3, arpIntro4, leadIntro,\n    0.35: { kickVerse, snare, arpVerse1, arpVerse2, arpVerse3, arpVerse4, leadVerse },\n    0.6: { kickPre, snareGhost, kickAnt, arpPre1, arpPre2, arpPre3, arpPre4, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n    0.8: { kickChorus, openHat, arpChorus1, arpChorus2, arpChorus3, arpChorus4, leadChorus, bellChorus }\n  }\n)"
  },
  {
    "id": "ramune-no-aizu",
    "name": "ラムネの合図",
    "album": "composed",
    "date": "2026-12-10",
    "bpm": 140,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ（G借用）",
    "desc": "今日の曲（2026-12-10）。A major / BPM 140。炭酸みたいに弾ける裏打ちハットと2・4拍スネアで駆ける16小節。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、サビ後半は G の借用和音がラムネの栓が抜けるように開く。食いは全セクションの切り替わりとサビ内で、4拍目の裏にキーズ・リードが揃って次のコードを先取りする。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Amaj7"
      ],
      [
        "Bm7"
      ],
      [
        "Amaj7"
      ],
      [
        "Bm7"
      ],
      [
        "Amaj7"
      ],
      [
        "Bm7"
      ],
      [
        "Amaj7"
      ],
      [
        "D"
      ],
      [
        "C#m7"
      ],
      [
        "Bm7"
      ],
      [
        "C#m7"
      ],
      [
        "D"
      ],
      [
        "A"
      ],
      [
        "F#m"
      ],
      [
        "A"
      ],
      [
        "D"
      ]
    ],
    "legacyCode": "// 「ラムネの合図」 Key: A major / BPM: 140 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15（サビ後半はGの借用和音）\n// 半小節コード: 全編1小節2コード。各小節を chord(\"Amaj7 F#m7\") のようにスペース区切りで書き、duringを1小節ずつ分ける\nsetcpm(140 / 4)\n\n// ---- ドラム（裏打ち＋食いの土台） ----\nconst kickVerse = s(\"bd ~ ~ ~ bd ~ ~ ~\").gain(0.65).during(\"0-8\")\nconst kickPre = s(\"bd ~ bd ~ bd ~ bd ~\").gain(0.7).during(\"8-12\")\nconst kickChorus = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.75).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"0-16\")\nconst snareGhost = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.16).during(\"8-12\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\")\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ ~\").gain(0.14).during(\"12-16\")\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.6).during(\"11-12\")\n\n// ---- ベース ----\nconst bassIntro = note(\"<a1 ~ a1 ~ f#1 ~ f#1 b1, b1 ~ b1 ~ e1 ~ e1 a1, a1 ~ a1 ~ f#1 ~ f#1 b1, b1 ~ b1 ~ e1 ~ e1 a1>\").s(\"bass\").gain(0.4).during(\"0-4\")\nconst bassVerse = note(\"<a1 ~ a1 ~ f#1 ~ f#1 b1, b1 ~ b1 ~ e1 ~ e1 a1, a1 ~ a1 ~ c#1 ~ c#1 d1, d1 ~ d1 ~ e1 ~ e1 c#1>\").s(\"bass\").gain(0.45).during(\"4-8\")\nconst bassPre = note(\"<c#1 ~ c#1 ~ f#1 ~ f#1 b1, b1 ~ b1 ~ e1 ~ e1 c#1, c#1 ~ c#1 ~ f#1 ~ f#1 d1, d1 ~ d1 ~ e1 ~ e1 a1>\").s(\"bass\").gain(0.45).during(\"8-12\")\nconst bassChorus = note(\"<a1 ~ a1 ~ c#1 ~ c#1 f#1, f#1 ~ f#1 ~ d1 ~ d1 a1, a1 ~ a1 ~ g1 ~ g1 d1, d1 ~ d1 ~ e1 ~ e1 a1>\").s(\"bass\").gain(0.5).duck(0.3).during(\"12-16\")\n\n// ---- コード（キーズ） ----\n// イントロ（1小節2コード）\nconst keysIntro1 = chord(\"Amaj7 F#m7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"0-1\")\nconst keysIntro2 = chord(\"Bm7 E7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"1-2\")\nconst keysIntro3 = chord(\"Amaj7 F#m7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"2-3\")\nconst keysIntro4 = chord(\"Bm7 E7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\n// Aメロ（1小節2コード）\nconst keysVerse1 = chord(\"Amaj7 F#m7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-5\")\nconst keysVerse2 = chord(\"Bm7 E7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"5-6\")\nconst keysVerse3 = chord(\"Amaj7 C#m7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerse4 = chord(\"D E7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\n// Bメロ（1小節2コード）\nconst keysPre1 = chord(\"C#m7 F#m7\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"Bm7 E7\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"C#m7 F#m7\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"D E7\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\n// サビ（1小節2コード／後半はGの借用和音）\nconst keysChorus1 = chord(\"A C#m\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-13\")\nconst keysChorus2 = chord(\"F#m D\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst keysChorus3 = chord(\"A G\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"14-15\")\nconst keysChorus4 = chord(\"D E7\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"15-16\")\n\n// ---- アルペジオ ----\nconst arpIntro1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Amaj7 F#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-1\")\nconst arpIntro2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bm7 E7\").voicing().s(\"gm_piano\").gain(0.12).during(\"1-2\")\nconst arpIntro3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Amaj7 F#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"2-3\")\nconst arpIntro4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bm7 E7\").voicing().s(\"gm_piano\").gain(0.12).during(\"3-4\")\nconst arpVerse1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Amaj7 F#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bm7 E7\").voicing().s(\"gm_piano\").gain(0.12).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Amaj7 C#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 3 2 1 0 2\").chord(\"D E7\").voicing().s(\"gm_piano\").gain(0.12).during(\"7-8\")\nconst arpPre1 = n(\"0 1 2 3 2 1 0 2\").chord(\"C#m7 F#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-9\")\nconst arpPre2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bm7 E7\").voicing().s(\"gm_piano\").gain(0.12).during(\"9-10\")\nconst arpPre3 = n(\"0 1 2 3 2 1 0 2\").chord(\"C#m7 F#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"10-11\")\nconst arpPre4 = n(\"0 1 2 3 2 1 0 2\").chord(\"D E7\").voicing().s(\"gm_piano\").gain(0.12).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 4 3 2 1 3\").chord(\"A C#m\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 4 3 2 1 3\").chord(\"F#m D\").voicing().s(\"gm_piano\").gain(0.12).during(\"13-14\")\nconst arpChorus3 = n(\"0 1 2 4 3 2 1 3\").chord(\"A G\").voicing().s(\"gm_piano\").gain(0.12).during(\"14-15\")\nconst arpChorus4 = n(\"0 1 2 4 3 2 1 3\").chord(\"D E7\").voicing().s(\"gm_piano\").gain(0.12).during(\"15-16\")\n\n// ---- リード（オリジナル） ----\nconst leadIntro = n(\"<0 2 4 7 4 2 0 2, 0 2 4 7 9 7 4 2>\").scale(\"A4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"0-4\")\nconst leadVerse = n(\"<0 ~ 2 ~ 4 ~ 2 ~, 4 ~ 2 ~ 0 ~ ~ ~, 0 ~ 2 ~ 4 ~ 5 ~, 4 ~ 2 ~ 0 ~ ~ ~>\").scale(\"A4:major\").s(\"pulse\").lpf(2200).gain(0.17).during(\"4-8\")\nconst leadPre = n(\"<4 ~ 5 ~ 6 ~ 7 ~, 7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 6 ~ 7 ~ 9 ~, 7 ~ 6 ~ 5 ~ 4 ~>\").scale(\"A4:major\").s(\"pulse\").lpf(2600).gain(0.18).during(\"8-12\")\nconst leadChorus = n(\"<7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 4 ~ 2 ~ 0 ~, 4 ~ 5 ~ 7 ~ 9 ~, 7 ~ 5 ~ 4 ~ 2 ~>\").scale(\"A4:major\").s(\"pulse\").lpf(2800).gain(0.2).during(\"12-16\")\nconst leadSparkle = n(\"9 ~ ~ ~ 7 ~ ~ ~\").scale(\"A5:major\").s(\"sine\").gain(0.1).during(\"12-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・キーズ・リード揃って先取り） ----\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Amaj7>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"A4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"3-4\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<C#m7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"A4:major\").s(\"pulse\").lpf(2200).gain(0.17).during(\"7-8\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<A>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"A4:major\").s(\"pulse\").lpf(2600).gain(0.18).during(\"11-12\")\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<A>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"A4:major\").s(\"pulse\").lpf(2800).gain(0.2).during(\"13-14\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Amaj7>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"15-16\")\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"A4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"ラムネの合図\", bars: 16 }, {\n  keysIntro1, keysIntro2, keysIntro3, keysIntro4, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysChorus3, keysChorus4,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus,\n  hats, arpIntro1, arpIntro2, arpIntro3, arpIntro4, leadIntro,\n  0.35: { kickVerse, snare, arpVerse1, arpVerse2, arpVerse3, arpVerse4, leadVerse },\n  0.6: { kickPre, snareGhost, arpPre1, arpPre2, arpPre3, arpPre4, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n  0.8: { kickChorus, openHat, arpChorus1, arpChorus2, arpChorus3, arpChorus4, leadChorus, leadSparkle }\n})"
  },
  {
    "id": "kodama-no-ato",
    "name": "こだまのあと",
    "album": "composed",
    "date": "2026-12-10",
    "bpm": 96,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-10）。F major / BPM 96。サイン波のこだまモチーフが呼びかけ合うミドルテンポの16小節。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、Bメロには Eb（♭VII）の借用が差す。食いは全セクションの切り替わりとサビ内で、4拍目の裏にキーズ・リードが揃って次のコードを先取りする。ハットは8分裏打ち、スネアは2・4拍のバックビート。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Fmaj7"
      ],
      [
        "Bbmaj7"
      ],
      [
        "Fmaj7"
      ],
      [
        "Bbmaj7"
      ],
      [
        "Fmaj7"
      ],
      [
        "Dm7"
      ],
      [
        "Fmaj7"
      ],
      [
        "Gm7"
      ],
      [
        "Dm7"
      ],
      [
        "Bbmaj7"
      ],
      [
        "Dm7"
      ],
      [
        "Eb"
      ],
      [
        "F"
      ],
      [
        "Dm"
      ],
      [
        "Gm7"
      ],
      [
        "F"
      ]
    ],
    "legacyCode": "// 「こだまのあと」 Key: F major / BPM: 96 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\n// 半小節コード: 全編1小節2コード。各小節を chord(\"Fmaj7 Dm7\") のようにスペース区切りで書き、duringを1小節ずつ分ける\nsetcpm(96 / 4)\n\n// ---- ドラム（裏打ち＋食いの土台） ----\nconst kickVerse = s(\"bd ~ ~ ~ bd ~ ~ ~\").gain(0.65).during(\"0-8\")\nconst kickPre = s(\"bd ~ bd ~ bd ~ bd ~\").gain(0.7).during(\"8-12\")\nconst kickChorus = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.75).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"0-16\")\nconst snareGhost = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.16).during(\"8-12\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\")\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ ~\").gain(0.14).during(\"12-16\")\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.6).during(\"11-12\")\n\n// ---- ベース ----\nconst bassIntro = note(\"<f1 ~ f1 ~ d1 ~ d1 bb1, bb1 ~ bb1 ~ c1 ~ c1 f1, f1 ~ f1 ~ d1 ~ d1 bb1, bb1 ~ bb1 ~ c1 ~ c1 f1>\").s(\"bass\").gain(0.4).during(\"0-4\")\nconst bassVerse = note(\"<f1 ~ f1 ~ a1 ~ a1 d1, d1 ~ d1 ~ bb1 ~ bb1 f1, f1 ~ f1 ~ a1 ~ a1 g1, g1 ~ g1 ~ c1 ~ c1 d1>\").s(\"bass\").gain(0.45).during(\"4-8\")\nconst bassPre = note(\"<d1 ~ d1 ~ a1 ~ a1 bb1, bb1 ~ bb1 ~ c1 ~ c1 d1, d1 ~ d1 ~ a1 ~ a1 eb2, eb2 ~ eb2 ~ f1 ~ f1 f1>\").s(\"bass\").gain(0.45).during(\"8-12\")\nconst bassChorus = note(\"<f1 ~ f1 ~ a1 ~ a1 d1, d1 ~ d1 ~ bb1 ~ bb1 g1, g1 ~ g1 ~ c1 ~ c1 f1, d1 ~ d1 ~ c1 ~ c1 f1>\").s(\"bass\").gain(0.5).duck(0.3).during(\"12-16\")\n\n// ---- コード（キーズ） ----\n// イントロ（1小節2コード）\nconst keysIntro1 = chord(\"Fmaj7 Dm7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"0-1\")\nconst keysIntro2 = chord(\"Bbmaj7 C\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"1-2\")\nconst keysIntro3 = chord(\"Fmaj7 Dm7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"2-3\")\nconst keysIntro4 = chord(\"Bbmaj7 C\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\n// Aメロ（1小節2コード）\nconst keysVerse1 = chord(\"Fmaj7 Am7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-5\")\nconst keysVerse2 = chord(\"Dm7 Bbmaj7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"5-6\")\nconst keysVerse3 = chord(\"Fmaj7 Am7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerse4 = chord(\"Gm7 C7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\n// Bメロ（1小節2コード）\nconst keysPre1 = chord(\"Dm7 Am7\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"Bbmaj7 C\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"Dm7 Am7\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"Eb F\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\n// サビ（1小節2コード）\nconst keysChorus1 = chord(\"F Am\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-13\")\nconst keysChorus2 = chord(\"Dm Bb\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst keysChorus3 = chord(\"Gm7 C7\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"14-15\")\nconst keysChorus4 = chord(\"F C\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"15-16\")\n\n// ---- アルペジオ ----\nconst arpIntro1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Fmaj7 Dm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-1\")\nconst arpIntro2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bbmaj7 C\").voicing().s(\"gm_piano\").gain(0.12).during(\"1-2\")\nconst arpIntro3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Fmaj7 Dm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"2-3\")\nconst arpIntro4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bbmaj7 C\").voicing().s(\"gm_piano\").gain(0.12).during(\"3-4\")\nconst arpVerse1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Fmaj7 Am7\").voicing().s(\"gm_piano\").gain(0.12).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dm7 Bbmaj7\").voicing().s(\"gm_piano\").gain(0.12).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Fmaj7 Am7\").voicing().s(\"gm_piano\").gain(0.12).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Gm7 C7\").voicing().s(\"gm_piano\").gain(0.12).during(\"7-8\")\nconst arpPre1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dm7 Am7\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-9\")\nconst arpPre2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bbmaj7 C\").voicing().s(\"gm_piano\").gain(0.12).during(\"9-10\")\nconst arpPre3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dm7 Am7\").voicing().s(\"gm_piano\").gain(0.12).during(\"10-11\")\nconst arpPre4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Eb F\").voicing().s(\"gm_piano\").gain(0.12).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 4 3 2 1 3\").chord(\"F Am\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 4 3 2 1 3\").chord(\"Dm Bb\").voicing().s(\"gm_piano\").gain(0.12).during(\"13-14\")\nconst arpChorus3 = n(\"0 1 2 4 3 2 1 3\").chord(\"Gm7 C7\").voicing().s(\"gm_piano\").gain(0.12).during(\"14-15\")\nconst arpChorus4 = n(\"0 1 2 4 3 2 1 3\").chord(\"F C\").voicing().s(\"gm_piano\").gain(0.12).during(\"15-16\")\n\n// ---- こだまモチーフ＆リード ----\nconst leadEcho = n(\"<4 ~ ~ ~ 2 ~ ~ ~, ~ 4 ~ ~ ~ 2 ~ ~>\").scale(\"F4:major\").s(\"sine\").gain(0.12).during(\"0-4\")\nconst leadVerse = n(\"<0 ~ ~ 2 ~ ~ 4 ~, 5 ~ ~ 4 ~ 2 ~ ~, 0 ~ ~ 2 ~ ~ 4 ~, 5 ~ 4 ~ 2 ~ 1 ~>\").scale(\"F4:major\").s(\"pulse\").lpf(2200).gain(0.17).during(\"4-8\")\nconst leadPre = n(\"<4 ~ 5 ~ 6 ~ 7 ~, 7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 6 ~ 7 ~ 7 ~, 7 ~ 6 ~ 5 ~ 4 ~>\").scale(\"F4:major\").s(\"pulse\").lpf(2600).gain(0.18).during(\"8-12\")\nconst leadChorus = n(\"<7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 4 ~ 2 ~ 0 ~, 4 ~ 5 ~ 7 ~ 9 ~, 7 ~ 5 ~ 4 ~ 2 ~>\").scale(\"F4:major\").s(\"pulse\").lpf(2800).gain(0.2).during(\"12-16\")\nconst leadEchoChorus = n(\"<~ 7 ~ 6 ~ 5 ~ 4, ~ 5 ~ 4 ~ 2 ~ 0>\").scale(\"F5:major\").s(\"sine\").gain(0.1).during(\"12-14\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・キーズ・リード揃って先取り） ----\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Fmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"F4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"3-4\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dm7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"F4:major\").s(\"pulse\").lpf(2200).gain(0.17).during(\"7-8\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<F>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"F4:major\").s(\"pulse\").lpf(2600).gain(0.18).during(\"11-12\")\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Gm7>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 1\").scale(\"F4:major\").s(\"pulse\").lpf(2800).gain(0.2).during(\"13-14\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Fmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"15-16\")\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"F4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"こだまのあと\", bars: 16 }, {\n  keysIntro1, keysIntro2, keysIntro3, keysIntro4, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysChorus3, keysChorus4,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus,\n  hats, kickAnt, arpIntro1, arpIntro2, arpIntro3, arpIntro4, leadEcho,\n  0.35: { kickVerse, snare, arpVerse1, arpVerse2, arpVerse3, arpVerse4, leadVerse },\n  0.6: { kickPre, snareGhost, arpPre1, arpPre2, arpPre3, arpPre4, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n  0.8: { kickChorus, openHat, arpChorus1, arpChorus2, arpChorus3, arpChorus4, leadChorus, leadEchoChorus }\n})"
  },
  {
    "id": "hangen-no-kaidan",
    "name": "半音の階段",
    "album": "composed",
    "date": "2026-12-10",
    "bpm": 128,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-10）。Bb major / BPM 128。Bメロとサビに Gb（♭VI）が半音の階段として差す16小節。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わる。食いは全セクションの切り替わりとサビ内で、4拍目の裏にキーズ・リードが揃って次のコードを先取りし、ベースは全小節で次のルートを食う。ハットは8分裏打ち、スネアは2・4拍のバックビート。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Bbmaj7"
      ],
      [
        "Ebmaj7"
      ],
      [
        "Bbmaj7"
      ],
      [
        "Ebmaj7"
      ],
      [
        "Bbmaj7"
      ],
      [
        "Ebmaj7"
      ],
      [
        "Bbmaj7"
      ],
      [
        "Cm7"
      ],
      [
        "Gm7"
      ],
      [
        "Ebmaj7"
      ],
      [
        "Gm7"
      ],
      [
        "Ebmaj7"
      ],
      [
        "Bb"
      ],
      [
        "Gm"
      ],
      [
        "Eb"
      ],
      [
        "Bb"
      ]
    ],
    "legacyCode": "// 「半音の階段」 Key: Bb major / BPM: 128 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\n// 半小節コード: 全編1小節2コード。各小節を chord(\"Bbmaj7 Gm7\") のようにスペース区切りで書き、duringを1小節ずつ分ける（F/A はコード側は F とする）\nsetcpm(128 / 4)\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけ。スネアは全編2・4拍のバックビート\nconst kickVerse = s(\"bd ~ ~ ~ bd ~ ~ ~\").gain(0.65).during(\"0-8\")\nconst kickPre = s(\"bd ~ bd ~ bd ~ bd ~\").gain(0.7).during(\"8-12\")\nconst kickChorus = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.75).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"0-16\")\nconst snareGhost = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.16).during(\"8-12\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\")\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ ~\").gain(0.14).during(\"12-16\")\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.6).during(\"11-12\")\n\n// ---- ベース ----\n// 全小節で4拍目の裏に次小節頭のコードのルートを先取り（食いをベースラインに組み込み）\nconst bassIntro = note(\"<bb1 ~ bb1 ~ g1 ~ g1 eb2, eb2 ~ eb2 ~ f1 ~ f1 bb1, bb1 ~ bb1 ~ g1 ~ g1 eb2, eb2 ~ eb2 ~ f1 ~ f1 bb1>\").s(\"bass\").gain(0.4).during(\"0-4\")\nconst bassVerse = note(\"<bb1 ~ bb1 ~ g1 ~ g1 eb2, eb2 ~ eb2 ~ f1 ~ f1 bb1, bb1 ~ bb1 ~ g1 ~ g1 c2, c2 ~ c2 ~ f1 ~ f1 g1>\").s(\"bass\").gain(0.45).during(\"4-8\")\nconst bassPre = note(\"<g1 ~ g1 ~ gb1 ~ gb1 eb2, eb2 ~ eb2 ~ f1 ~ f1 g1, g1 ~ g1 ~ gb1 ~ gb1 eb2, eb2 ~ eb2 ~ f1 ~ f1 bb1>\").s(\"bass\").gain(0.45).during(\"8-12\")\nconst bassChorus = note(\"<bb1 ~ bb1 ~ f1 ~ f1 g1, g1 ~ g1 ~ gb1 ~ gb1 eb2, eb2 ~ eb2 ~ f1 ~ f1 bb1, bb1 ~ bb1 ~ f1 ~ f1 bb1>\").s(\"bass\").gain(0.5).duck(0.3).during(\"12-16\")\n\n// ---- コード（キーズ） ----\n// イントロ（1小節2コード）\nconst keysIntro1 = chord(\"Bbmaj7 Gm7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"0-1\")\nconst keysIntro2 = chord(\"Ebmaj7 F\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"1-2\")\nconst keysIntro3 = chord(\"Bbmaj7 Gm7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"2-3\")\nconst keysIntro4 = chord(\"Ebmaj7 F\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\n// Aメロ（1小節2コード）\nconst keysVerse1 = chord(\"Bbmaj7 Gm7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-5\")\nconst keysVerse2 = chord(\"Ebmaj7 F\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"5-6\")\nconst keysVerse3 = chord(\"Bbmaj7 Gm7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerse4 = chord(\"Cm7 F7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\n// Bメロ（1小節2コード／Gbが半音の階段）\nconst keysPre1 = chord(\"Gm7 Gb\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"Ebmaj7 F\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"Gm7 Gb\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"Ebmaj7 F\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\n// サビ（1小節2コード／F/A は F とする）\nconst keysChorus1 = chord(\"Bb F\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-13\")\nconst keysChorus2 = chord(\"Gm Gb\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst keysChorus3 = chord(\"Eb F\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"14-15\")\nconst keysChorus4 = chord(\"Bb F\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"15-16\")\n\n// ---- アルペジオ ----\nconst arpIntro1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bbmaj7 Gm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-1\")\nconst arpIntro2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Ebmaj7 F\").voicing().s(\"gm_piano\").gain(0.12).during(\"1-2\")\nconst arpIntro3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bbmaj7 Gm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"2-3\")\nconst arpIntro4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Ebmaj7 F\").voicing().s(\"gm_piano\").gain(0.12).during(\"3-4\")\nconst arpVerse1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bbmaj7 Gm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Ebmaj7 F\").voicing().s(\"gm_piano\").gain(0.12).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bbmaj7 Gm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Cm7 F7\").voicing().s(\"gm_piano\").gain(0.12).during(\"7-8\")\nconst arpPre1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Gm7 Gb\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-9\")\nconst arpPre2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Ebmaj7 F\").voicing().s(\"gm_piano\").gain(0.12).during(\"9-10\")\nconst arpPre3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Gm7 Gb\").voicing().s(\"gm_piano\").gain(0.12).during(\"10-11\")\nconst arpPre4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Ebmaj7 F\").voicing().s(\"gm_piano\").gain(0.12).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 4 3 2 1 3\").chord(\"Bb F\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 4 3 2 1 3\").chord(\"Gm Gb\").voicing().s(\"gm_piano\").gain(0.12).during(\"13-14\")\nconst arpChorus3 = n(\"0 1 2 4 3 2 1 3\").chord(\"Eb F\").voicing().s(\"gm_piano\").gain(0.12).during(\"14-15\")\nconst arpChorus4 = n(\"0 1 2 4 3 2 1 3\").chord(\"Bb F\").voicing().s(\"gm_piano\").gain(0.12).during(\"15-16\")\n\n// ---- リード（オリジナル） ----\n// イントロ：跳ねるリフ（2小節交代）\nconst leadIntro = n(\"<4 ~ 2 ~ 0 ~ ~ ~, 2 ~ 4 ~ 5 ~ 4 ~, 4 ~ 2 ~ 0 ~ ~ ~, 2 ~ 4 ~ 7 ~ 5 ~>\").scale(\"Bb4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"0-4\")\n// Aメロ：裏拍から入るシンコペーション（スケール度数 / Bb major）\nconst leadVerse = n(\"<~ 0 2 ~ 4 ~ 2 ~, ~ 4 2 ~ 0 ~ ~ ~, ~ 0 2 ~ 4 ~ 5 ~, ~ 4 3 ~ 2 ~ 1 ~>\").scale(\"Bb4:major\").s(\"pulse\").lpf(2200).gain(0.17).during(\"4-8\")\n// Bメロ：上行してサビへつなぐ（Gbの上ではBb・Eb・Fだけを使う）\nconst leadPre = n(\"<5 ~ 6 ~ 7 ~ 6 ~, 5 ~ 4 ~ 3 ~ 2 ~, 5 ~ 6 ~ 7 ~ 7 ~, 7 ~ 6 ~ 5 ~ 4 ~>\").scale(\"Bb4:major\").s(\"pulse\").lpf(2600).gain(0.18).during(\"8-12\")\n// サビ：跳躍で開くフック（13小節のGbの上ではF・Bbだけを使う）\nconst leadChorus = n(\"<7 ~ 6 ~ 5 ~ 4 ~, 0 ~ 2 ~ 4 ~ 0 ~, 5 ~ 4 ~ 2 ~ 0 ~, 4 ~ 5 ~ 7 ~ 6 ~>\").scale(\"Bb4:major\").s(\"pulse\").lpf(2800).gain(0.2).during(\"12-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・キーズ・リード揃って先取り） ----\n// ベースは全小節のパターン内に組み込み済み。ここではキーズ＋リードの先取りを追加する。\n// 小節3→4（イントロ→Aメロ、次はBbmaj7）：キーズはBbmaj7のスタブ、リードはD（Bbmaj7の3度）\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bbmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Bb4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"3-4\")\n// 小節7→8（Aメロ→Bメロ、次はGm7）：キーズはGm7のスタブ、リードはBb（Gm7の3度）\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Gm7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"Bb4:major\").s(\"pulse\").lpf(2200).gain(0.17).during(\"7-8\")\n// 小節11→12（Bメロ→サビ、次はBb）：キーズはBbのスタブ、リードはBb（度数0）\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bb>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"Bb4:major\").s(\"pulse\").lpf(2600).gain(0.18).during(\"11-12\")\n// 小節13→14（サビ内の転回、次はEb）：キーズはEbのスタブ、リードはEb（度数3）\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Eb>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 3\").scale(\"Bb4:major\").s(\"pulse\").lpf(2800).gain(0.2).during(\"13-14\")\n// 小節15→ループ頭（次はBbmaj7）：キーズはBbmaj7のスタブ、リードはD（Bbmaj7の3度）\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bbmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"15-16\")\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Bb4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"半音の階段\", bars: 16 }, {\n  keysIntro1, keysIntro2, keysIntro3, keysIntro4, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysChorus3, keysChorus4,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus,\n  hats, kickAnt, arpIntro1, arpIntro2, arpIntro3, arpIntro4, leadIntro,\n  0.35: { kickVerse, snare, arpVerse1, arpVerse2, arpVerse3, arpVerse4, leadVerse },\n  0.6: { kickPre, snareGhost, arpPre1, arpPre2, arpPre3, arpPre4, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n  0.8: { kickChorus, openHat, arpChorus1, arpChorus2, arpChorus3, arpChorus4, leadChorus }\n})"
  },
  {
    "id": "iikaketa-yuki",
    "name": "言いかけた雪",
    "album": "composed",
    "date": "2026-12-10",
    "bpm": 118,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ（Bb借用）",
    "desc": "今日の曲（2026-12-10）。G major / BPM 118。ヴァイオリン風の呼びかけから入るミドルテンポの16小節。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、サビ後半は Bb の借用和音が雪明かりのように差す。食いは全セクションの切り替わりとサビ内で、4拍目の裏にキーズ・リードが揃って次のコードを先取りし、ベースは全小節で次のルートを食う。ハットは8分裏打ち。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Em7"
      ],
      [
        "G"
      ],
      [
        "Em7"
      ],
      [
        "G"
      ],
      [
        "Gmaj7"
      ],
      [
        "Am7"
      ],
      [
        "Gmaj7"
      ],
      [
        "Am7"
      ],
      [
        "Em7"
      ],
      [
        "Bm7"
      ],
      [
        "Em7"
      ],
      [
        "C"
      ],
      [
        "G"
      ],
      [
        "Em"
      ],
      [
        "G"
      ],
      [
        "C"
      ]
    ],
    "legacyCode": "// 「言いかけた雪」 Key: G major / BPM: 118 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15（サビ後半はBbの借用和音）\n// 半小節コード: 全編1小節2コード。各小節を chord(\"Em7 C\") のようにスペース区切りで書き、duringを1小節ずつ分ける（D/F# はコード側は D とする）\nsetcpm(118 / 4)\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけ。スネアは全編2・4拍のバックビート\nconst kickVerse = s(\"bd ~ ~ ~ bd ~ ~ ~\").gain(0.65).during(\"0-8\")\nconst kickPre = s(\"bd ~ bd ~ bd ~ bd ~\").gain(0.7).during(\"8-12\")\nconst kickChorus = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.75).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"0-16\")\nconst snareGhost = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.16).during(\"8-12\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\")\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ ~\").gain(0.14).during(\"12-16\")\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.6).during(\"11-12\")\n\n// ---- ベース ----\n// 全小節で4拍目の裏に次小節頭のコードのルートを先取り（食いをベースラインに組み込み）\nconst bassIntro = note(\"<e1 ~ e1 ~ c1 ~ c1 g1, g1 ~ g1 ~ d1 ~ d1 e1, e1 ~ e1 ~ c1 ~ c1 g1, g1 ~ g1 ~ d1 ~ d1 g1>\").s(\"bass\").gain(0.4).during(\"0-4\")\nconst bassVerse = note(\"<g1 ~ g1 ~ e1 ~ e1 a1, a1 ~ a1 ~ d1 ~ d1 g1, g1 ~ g1 ~ e1 ~ e1 a1, a1 ~ a1 ~ d1 ~ d1 e1>\").s(\"bass\").gain(0.45).during(\"4-8\")\nconst bassPre = note(\"<e1 ~ e1 ~ a1 ~ a1 b1, b1 ~ b1 ~ c1 ~ c1 e1, e1 ~ e1 ~ a1 ~ a1 c1, c1 ~ c1 ~ d1 ~ d1 g1>\").s(\"bass\").gain(0.45).during(\"8-12\")\nconst bassChorus = note(\"<g1 ~ g1 ~ d1 ~ d1 e1, e1 ~ e1 ~ c1 ~ c1 g1, g1 ~ g1 ~ bb1 ~ bb1 c1, c1 ~ c1 ~ d1 ~ d1 e1>\").s(\"bass\").gain(0.5).duck(0.3).during(\"12-16\")\n\n// ---- コード（キーズ） ----\n// イントロ（1小節2コード）\nconst keysIntro1 = chord(\"Em7 C\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"0-1\")\nconst keysIntro2 = chord(\"G D\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"1-2\")\nconst keysIntro3 = chord(\"Em7 C\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"2-3\")\nconst keysIntro4 = chord(\"G D\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\n// Aメロ（1小節2コード）\nconst keysVerse1 = chord(\"Gmaj7 Em7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-5\")\nconst keysVerse2 = chord(\"Am7 D\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"5-6\")\nconst keysVerse3 = chord(\"Gmaj7 Em7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerse4 = chord(\"Am7 D\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\n// Bメロ（1小節2コード）\nconst keysPre1 = chord(\"Em7 Am7\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"Bm7 C\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"Em7 Am7\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"C D\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\n// サビ（1小節2コード／D/F# は D とする）\nconst keysChorus1 = chord(\"G D\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-13\")\nconst keysChorus2 = chord(\"Em C\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst keysChorus3 = chord(\"G Bb\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"14-15\")\nconst keysChorus4 = chord(\"C D\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"15-16\")\n\n// ---- アルペジオ ----\nconst arpIntro1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Em7 C\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-1\")\nconst arpIntro2 = n(\"0 1 2 3 2 1 0 2\").chord(\"G D\").voicing().s(\"gm_piano\").gain(0.12).during(\"1-2\")\nconst arpIntro3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Em7 C\").voicing().s(\"gm_piano\").gain(0.12).during(\"2-3\")\nconst arpIntro4 = n(\"0 1 2 3 2 1 0 2\").chord(\"G D\").voicing().s(\"gm_piano\").gain(0.12).during(\"3-4\")\nconst arpVerse1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Gmaj7 Em7\").voicing().s(\"gm_piano\").gain(0.12).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Am7 D\").voicing().s(\"gm_piano\").gain(0.12).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Gmaj7 Em7\").voicing().s(\"gm_piano\").gain(0.12).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Am7 D\").voicing().s(\"gm_piano\").gain(0.12).during(\"7-8\")\nconst arpPre1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Em7 Am7\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-9\")\nconst arpPre2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bm7 C\").voicing().s(\"gm_piano\").gain(0.12).during(\"9-10\")\nconst arpPre3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Em7 Am7\").voicing().s(\"gm_piano\").gain(0.12).during(\"10-11\")\nconst arpPre4 = n(\"0 1 2 3 2 1 0 2\").chord(\"C D\").voicing().s(\"gm_piano\").gain(0.12).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 4 3 2 1 3\").chord(\"G D\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 4 3 2 1 3\").chord(\"Em C\").voicing().s(\"gm_piano\").gain(0.12).during(\"13-14\")\nconst arpChorus3 = n(\"0 1 2 4 3 2 1 3\").chord(\"G Bb\").voicing().s(\"gm_piano\").gain(0.12).during(\"14-15\")\nconst arpChorus4 = n(\"0 1 2 4 3 2 1 3\").chord(\"C D\").voicing().s(\"gm_piano\").gain(0.12).during(\"15-16\")\n\n// ---- ヴァイオリン風リード＆リード（オリジナル） ----\n// イントロ：ヴァイオリン風の sine による呼びかけ（2小節交代）\nconst leadIntro = n(\"<4 ~ 2 ~ 0 ~ ~ ~, 2 ~ 4 ~ 7 ~ 4 ~>\").scale(\"G4:major\").s(\"sine\").gain(0.13).during(\"0-4\")\n// Aメロ：1拍目の休符から入る余白のあるフレーズ（スケール度数 / G major）\nconst leadVerse = n(\"<~ 2 4 ~ 2 ~ 0 ~, ~ 4 2 ~ 0 ~ ~ ~, ~ 2 4 ~ 5 ~ 4 ~, ~ 2 1 ~ 0 ~ ~ ~>\").scale(\"G4:major\").s(\"pulse\").lpf(2200).gain(0.17).during(\"4-8\")\n// Bメロ：上行してサビへつなぐ\nconst leadPre = n(\"<2 ~ 4 ~ 5 ~ 7 ~, 7 ~ 5 ~ 4 ~ 2 ~, 4 ~ 5 ~ 7 ~ 9 ~, 7 ~ 5 ~ 4 ~ 2 ~>\").scale(\"G4:major\").s(\"pulse\").lpf(2600).gain(0.18).during(\"8-12\")\n// サビ前半：跳躍で開くフック（G major）\nconst leadChorusA = n(\"<7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 4 ~ 2 ~ 0 ~>\").scale(\"G4:major\").s(\"pulse\").lpf(2800).gain(0.2).during(\"12-14\")\n// サビ後半：Bb・C・D のコードトーンを音名指定（Bbの上でG majorスケールの音がぶつからないように）\nconst leadChorusB = note(\"<g4 ~ b4 ~ d5 ~ bb4 ~, e5 ~ g5 ~ f#5 ~ a5 ~>\").s(\"pulse\").lpf(2800).gain(0.2).during(\"14-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・ベース・リード揃って先取り） ----\n// ベースは全小節のパターン内に組み込み済み。ここではキーズ＋リードの先取りを追加する。\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Gmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"G4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"3-4\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Em7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"G4:major\").s(\"pulse\").lpf(2200).gain(0.17).during(\"7-8\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<G>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"G4:major\").s(\"pulse\").lpf(2600).gain(0.18).during(\"11-12\")\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<G>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"G4:major\").s(\"pulse\").lpf(2800).gain(0.2).during(\"13-14\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Em7>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"15-16\")\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"G4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"言いかけた雪\", bars: 16 }, {\n  keysIntro1, keysIntro2, keysIntro3, keysIntro4, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysChorus3, keysChorus4,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus,\n  hats, arpIntro1, arpIntro2, arpIntro3, arpIntro4, leadIntro,\n  0.35: { kickVerse, snare, arpVerse1, arpVerse2, arpVerse3, arpVerse4, leadVerse },\n  0.6: { kickPre, snareGhost, arpPre1, arpPre2, arpPre3, arpPre4, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n  0.8: { kickChorus, openHat, arpChorus1, arpChorus2, arpChorus3, arpChorus4, leadChorusA, leadChorusB }\n})"
  },
  {
    "id": "yubae-no-ito",
    "name": "夕映えの糸",
    "album": "composed",
    "date": "2026-12-10",
    "bpm": 106,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-10）。D major / BPM 106。キーズとピアノのアルペジオが夕映えの色を運ぶミドルテンポの16小節。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、サビは D–F#–Am–B へ開く。食いは全セクションの切り替わりとサビ内で、4拍目の裏にキーズ・リードが揃って次のコードを先取りする。ハットは8分裏打ち。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Em7"
      ],
      [
        "Gmaj7"
      ],
      [
        "D"
      ],
      [
        "E7"
      ],
      [
        "Gmaj7"
      ],
      [
        "Em7"
      ],
      [
        "Gmaj7"
      ],
      [
        "Em7"
      ],
      [
        "Em7"
      ],
      [
        "Gmaj7"
      ],
      [
        "Bm7"
      ],
      [
        "E7"
      ],
      [
        "D"
      ],
      [
        "Am"
      ],
      [
        "D"
      ],
      [
        "Am"
      ]
    ],
    "legacyCode": "// 「夕映えの糸」 Key: D major / BPM: 106 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\n// 半小節コード: 全編1小節2コード。各小節を chord(\"Em7 D\") のようにスペース区切りで書き、duringを1小節ずつ分ける\nsetcpm(106 / 4)\n\n// ---- ドラム（裏打ち＋食いの土台） ----\nconst kickVerse = s(\"bd ~ ~ ~ bd ~ ~ ~\").gain(0.65).during(\"0-8\")\nconst kickPre = s(\"bd ~ bd ~ bd ~ bd ~\").gain(0.7).during(\"8-12\")\nconst kickChorus = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.75).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"0-16\")\nconst snareGhost = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.16).during(\"8-12\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\")\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ ~\").gain(0.14).during(\"12-16\")\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.6).during(\"11-12\")\n\n// ---- ベース ----\nconst bassIntro = note(\"<e1 ~ e1 ~ d1 ~ d1 g1, g1 ~ g1 ~ e1 ~ e1 d1, d1 ~ d1 ~ g1 ~ g1 e1, e1 ~ e1 ~ a1 ~ a1 g1>\").s(\"bass\").gain(0.4).during(\"0-4\")\nconst bassVerse = note(\"<g1 ~ g1 ~ f#1 ~ f#1 e1, e1 ~ e1 ~ d1 ~ d1 g1, g1 ~ g1 ~ f#1 ~ f#1 e1, e1 ~ e1 ~ d1 ~ d1 e1>\").s(\"bass\").gain(0.45).during(\"4-8\")\nconst bassPre = note(\"<e1 ~ e1 ~ d1 ~ d1 g1, g1 ~ g1 ~ f#1 ~ f#1 b1, b1 ~ b1 ~ e1 ~ e1 e1, e1 ~ e1 ~ a1 ~ a1 d1>\").s(\"bass\").gain(0.45).during(\"8-12\")\nconst bassChorus = note(\"<d1 ~ d1 ~ f#1 ~ f#1 a1, a1 ~ a1 ~ b1 ~ b1 d1, d1 ~ d1 ~ f#1 ~ f#1 a1, a1 ~ a1 ~ b1 ~ b1 e1>\").s(\"bass\").gain(0.5).duck(0.3).during(\"12-16\")\n\n// ---- コード（キーズ） ----\n// イントロ（1小節2コード）\nconst keysIntro1 = chord(\"Em7 D\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"0-1\")\nconst keysIntro2 = chord(\"Gmaj7 Em7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"1-2\")\nconst keysIntro3 = chord(\"D Gmaj7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"2-3\")\nconst keysIntro4 = chord(\"E7 A\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\n// Aメロ（1小節2コード）\nconst keysVerse1 = chord(\"Gmaj7 F#m7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-5\")\nconst keysVerse2 = chord(\"Em7 D\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"5-6\")\nconst keysVerse3 = chord(\"Gmaj7 F#m7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerse4 = chord(\"Em7 D\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\n// Bメロ（1小節2コード）\nconst keysPre1 = chord(\"Em7 D\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"Gmaj7 F#m7\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"Bm7 Em7\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"E7 A\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\n// サビ（1小節2コード）\nconst keysChorus1 = chord(\"D F#\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-13\")\nconst keysChorus2 = chord(\"Am B\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst keysChorus3 = chord(\"D F#\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"14-15\")\nconst keysChorus4 = chord(\"Am B\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"15-16\")\n\n// ---- アルペジオ ----\nconst arpIntro1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Em7 D\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-1\")\nconst arpIntro2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Gmaj7 Em7\").voicing().s(\"gm_piano\").gain(0.12).during(\"1-2\")\nconst arpIntro3 = n(\"0 1 2 3 2 1 0 2\").chord(\"D Gmaj7\").voicing().s(\"gm_piano\").gain(0.12).during(\"2-3\")\nconst arpIntro4 = n(\"0 1 2 3 2 1 0 2\").chord(\"E7 A\").voicing().s(\"gm_piano\").gain(0.12).during(\"3-4\")\nconst arpVerse1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Gmaj7 F#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Em7 D\").voicing().s(\"gm_piano\").gain(0.12).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Gmaj7 F#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Em7 D\").voicing().s(\"gm_piano\").gain(0.12).during(\"7-8\")\nconst arpPre1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Em7 D\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-9\")\nconst arpPre2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Gmaj7 F#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"9-10\")\nconst arpPre3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bm7 Em7\").voicing().s(\"gm_piano\").gain(0.12).during(\"10-11\")\nconst arpPre4 = n(\"0 1 2 3 2 1 0 2\").chord(\"E7 A\").voicing().s(\"gm_piano\").gain(0.12).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 4 3 2 1 3\").chord(\"D F#\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 4 3 2 1 3\").chord(\"Am B\").voicing().s(\"gm_piano\").gain(0.12).during(\"13-14\")\nconst arpChorus3 = n(\"0 1 2 4 3 2 1 3\").chord(\"D F#\").voicing().s(\"gm_piano\").gain(0.12).during(\"14-15\")\nconst arpChorus4 = n(\"0 1 2 4 3 2 1 3\").chord(\"Am B\").voicing().s(\"gm_piano\").gain(0.12).during(\"15-16\")\n\n// ---- リード（オリジナル） ----\nconst leadIntro = n(\"<2 4 5 4 2 0 2 4, 5 4 2 0 2 4 5 7>\").scale(\"D4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"0-4\")\nconst leadVerse = n(\"<~ 4 5 ~ 4 ~ 2 ~, ~ 2 0 ~ ~ ~ ~ ~, ~ 4 5 ~ 4 ~ 2 ~, ~ 2 1 ~ 0 ~ ~ ~>\").scale(\"D4:major\").s(\"pulse\").lpf(2200).gain(0.17).during(\"4-8\")\nconst leadPre = n(\"<2 ~ 4 ~ 5 ~ 6 ~, 7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 6 ~ 7 ~ 9 ~, 7 ~ 6 ~ 5 ~ 4 ~>\").scale(\"D4:major\").s(\"pulse\").lpf(2600).gain(0.18).during(\"8-12\")\nconst leadChorus = note(\"<d4 ~ f#4 ~ a4 ~ f#4 ~, a4 ~ c5 ~ b4 ~ d#5 ~, f#4 ~ a4 ~ d5 ~ a4 ~, e5 ~ c5 ~ a4 ~ f#5 ~ d#5 ~>\").s(\"pulse\").lpf(2800).gain(0.2).during(\"12-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・キーズ・リード揃って先取り） ----\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Gmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"D4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"3-4\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Em7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 3\").scale(\"D4:major\").s(\"pulse\").lpf(2200).gain(0.17).during(\"7-8\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<D>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"D4:major\").s(\"pulse\").lpf(2600).gain(0.18).during(\"11-12\")\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<D>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"D4:major\").s(\"pulse\").lpf(2800).gain(0.2).during(\"13-14\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Em7>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"15-16\")\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 3\").scale(\"D4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"夕映えの糸\", bars: 16 }, {\n  keysIntro1, keysIntro2, keysIntro3, keysIntro4, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysChorus3, keysChorus4,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus,\n  hats, arpIntro1, arpIntro2, arpIntro3, arpIntro4, leadIntro,\n  0.35: { kickVerse, snare, arpVerse1, arpVerse2, arpVerse3, arpVerse4, leadVerse },\n  0.6: { kickPre, snareGhost, arpPre1, arpPre2, arpPre3, arpPre4, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n  0.8: { kickChorus, openHat, arpChorus1, arpChorus2, arpChorus3, arpChorus4, leadChorus }\n})"
  },
  {
    "id": "hoshi-no-pocket",
    "name": "星のポケット",
    "album": "composed",
    "date": "2026-12-10",
    "bpm": 164,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ（Eb majorへ転調）",
    "desc": "今日の曲（2026-12-10）。C major / BPM 164。8分裏打ちハットと2・4拍スネアで駆け抜ける16小節。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、サビは Eb major へ転調して Eb–Bb–Cm–Ab が開く。食いは全セクションの切り替わりとサビ内で、4拍目の裏にキーズ・リードが揃って次のコードを先取りし、ベースは全小節で次のルートを食う。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "C"
      ],
      [
        "Am"
      ],
      [
        "C"
      ],
      [
        "Am"
      ],
      [
        "Cmaj7"
      ],
      [
        "Fmaj7"
      ],
      [
        "Cmaj7"
      ],
      [
        "Dm7"
      ],
      [
        "Em7"
      ],
      [
        "Dm7"
      ],
      [
        "Em7"
      ],
      [
        "F"
      ],
      [
        "Eb"
      ],
      [
        "Cm"
      ],
      [
        "Eb"
      ],
      [
        "Cm"
      ]
    ],
    "legacyCode": "// 「星のポケット」 Key: C major (サビは Eb major へ転調) / BPM: 164 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15（Eb major）\n// 半小節コード: 全編1小節2コード。各小節を chord(\"C G\") のようにスペース区切りで書き、duringを1小節ずつ分ける（G/B はコード側は G とする）\nsetcpm(164 / 4)\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけ。スネアは全編2・4拍のバックビート\nconst kickVerse = s(\"bd ~ bd ~ bd ~ ~ ~\").gain(0.65).during(\"0-8\")\nconst kickPre = s(\"bd ~ bd ~ bd ~ bd ~\").gain(0.7).during(\"8-12\")\nconst kickChorus = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.75).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"0-16\")\nconst snareGhost = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.16).during(\"8-12\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\")\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ ~\").gain(0.14).during(\"12-16\")\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.6).during(\"11-12\")\n\n// ---- ベース ----\n// 全小節で4拍目の裏に次小節頭のコードのルートを先取り\nconst bassIntro = note(\"<c1 ~ c1 ~ g1 ~ g1 a1, a1 ~ a1 ~ f1 ~ f1 g1, c1 ~ c1 ~ g1 ~ g1 a1, a1 ~ a1 ~ f1 ~ f1 g1 c1>\").s(\"bass\").gain(0.4).during(\"0-4\")\nconst bassVerse = note(\"<c1 ~ c1 ~ a1 ~ a1 f1, f1 ~ f1 ~ g1 ~ g1 c1, c1 ~ c1 ~ a1 ~ a1 d1, d1 ~ d1 ~ g1 ~ g1 e1>\").s(\"bass\").gain(0.45).during(\"4-8\")\nconst bassPre = note(\"<e1 ~ e1 ~ a1 ~ a1 d1, d1 ~ d1 ~ g1 ~ g1 e1, e1 ~ e1 ~ a1 ~ a1 f1, f1 ~ f1 ~ g1 ~ g1 eb2>\").s(\"bass\").gain(0.45).during(\"8-12\")\nconst bassChorus = note(\"<eb2 ~ eb2 ~ bb1 ~ bb1 c2, c2 ~ c2 ~ ab1 ~ ab1 eb2, eb2 ~ eb2 ~ bb1 ~ bb1 c2, c2 ~ c2 ~ ab1 ~ ab1 c2>\").s(\"bass\").gain(0.5).duck(0.3).during(\"12-16\")\n\n// ---- コード（キーズ） ----\n// イントロ（1小節2コード）\nconst keysIntro1 = chord(\"C G\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"0-1\")\nconst keysIntro2 = chord(\"Am F\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"1-2\")\nconst keysIntro3 = chord(\"C G\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"2-3\")\nconst keysIntro4 = chord(\"Am G\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\n// Aメロ（1小節2コード）\nconst keysVerse1 = chord(\"Cmaj7 Am7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-5\")\nconst keysVerse2 = chord(\"Fmaj7 G\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"5-6\")\nconst keysVerse3 = chord(\"Cmaj7 Am7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerse4 = chord(\"Dm7 G7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\n// Bメロ（1小節2コード）\nconst keysPre1 = chord(\"Em7 Am7\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"Dm7 G7\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"Em7 Am7\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"F G\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\n// サビ（1小節2コード／Eb majorへ転調）\nconst keysChorus1 = chord(\"Eb Bb\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-13\")\nconst keysChorus2 = chord(\"Cm Ab\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst keysChorus3 = chord(\"Eb Bb\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"14-15\")\nconst keysChorus4 = chord(\"Cm Ab\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"15-16\")\n\n// ---- アルペジオ ----\nconst arpIntro1 = n(\"0 1 2 3 2 1 0 2\").chord(\"C G\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-1\")\nconst arpIntro2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Am F\").voicing().s(\"gm_piano\").gain(0.12).during(\"1-2\")\nconst arpIntro3 = n(\"0 1 2 3 2 1 0 2\").chord(\"C G\").voicing().s(\"gm_piano\").gain(0.12).during(\"2-3\")\nconst arpIntro4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Am G\").voicing().s(\"gm_piano\").gain(0.12).during(\"3-4\")\nconst arpVerse1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Cmaj7 Am7\").voicing().s(\"gm_piano\").gain(0.12).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Fmaj7 G\").voicing().s(\"gm_piano\").gain(0.12).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Cmaj7 Am7\").voicing().s(\"gm_piano\").gain(0.12).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dm7 G7\").voicing().s(\"gm_piano\").gain(0.12).during(\"7-8\")\nconst arpPre1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Em7 Am7\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-9\")\nconst arpPre2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dm7 G7\").voicing().s(\"gm_piano\").gain(0.12).during(\"9-10\")\nconst arpPre3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Em7 Am7\").voicing().s(\"gm_piano\").gain(0.12).during(\"10-11\")\nconst arpPre4 = n(\"0 1 2 3 2 1 0 2\").chord(\"F G\").voicing().s(\"gm_piano\").gain(0.12).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 4 3 2 1 3\").chord(\"Eb Bb\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 4 3 2 1 3\").chord(\"Cm Ab\").voicing().s(\"gm_piano\").gain(0.12).during(\"13-14\")\nconst arpChorus3 = n(\"0 1 2 4 3 2 1 3\").chord(\"Eb Bb\").voicing().s(\"gm_piano\").gain(0.12).during(\"14-15\")\nconst arpChorus4 = n(\"0 1 2 4 3 2 1 3\").chord(\"Cm Ab\").voicing().s(\"gm_piano\").gain(0.12).during(\"15-16\")\n\n// ---- リード（オリジナル） ----\nconst leadIntro = n(\"<0 2 4 7 4 2 0 2, 0 2 4 7 9 7 4 2>\").scale(\"C4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"0-4\")\nconst leadVerse = n(\"<0 ~ 2 ~ 4 ~ 2 ~, 4 ~ 2 ~ 0 ~ ~ ~, 0 ~ 2 ~ 4 ~ 5 ~, 4 ~ 2 ~ 0 ~ ~ ~>\").scale(\"C4:major\").s(\"pulse\").lpf(2200).gain(0.17).during(\"4-8\")\nconst leadPre = n(\"<4 ~ 5 ~ 6 ~ 7 ~, 7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 6 ~ 7 ~ 9 ~, 7 ~ 6 ~ 5 ~ 4 ~>\").scale(\"C4:major\").s(\"pulse\").lpf(2600).gain(0.18).during(\"8-12\")\nconst leadChorus = n(\"<4 ~ 6 ~ 7 ~ 4 ~, 7 ~ 4 ~ 2 ~ 0 ~, 4 ~ 5 ~ 7 ~ 9 ~, 7 ~ 5 ~ 4 ~ 2 ~>\").scale(\"Eb4:major\").s(\"pulse\").lpf(2800).gain(0.2).during(\"12-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・キーズ・リード揃って先取り） ----\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Cmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"C4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"3-4\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Em7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"C4:major\").s(\"pulse\").lpf(2200).gain(0.17).during(\"7-8\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Eb>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Eb4:major\").s(\"pulse\").lpf(2600).gain(0.18).during(\"11-12\")\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Eb>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Eb4:major\").s(\"pulse\").lpf(2800).gain(0.2).during(\"13-14\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<C>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"15-16\")\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"C4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"星のポケット\", bars: 16 }, {\n  keysIntro1, keysIntro2, keysIntro3, keysIntro4, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysChorus3, keysChorus4,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus,\n  hats, arpIntro1, arpIntro2, arpIntro3, arpIntro4, leadIntro,\n  0.35: { kickVerse, snare, arpVerse1, arpVerse2, arpVerse3, arpVerse4, leadVerse },\n  0.6: { kickPre, snareGhost, arpPre1, arpPre2, arpPre3, arpPre4, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n  0.8: { kickChorus, openHat, arpChorus1, arpChorus2, arpChorus3, arpChorus4, leadChorus }\n})"
  },
  {
    "id": "houkago-rocket",
    "name": "放課後ロケット",
    "album": "composed",
    "date": "2026-12-10",
    "bpm": 152,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-10）。E major / BPM 152。8分裏打ちハットと2・4拍スネアが走るポップ・パンクの16小節。全編1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、Bメロとサビには Gbm→Ab7 のセカンダリー・ドミナントが効く。食いは全セクションの切り替わりとサビ内で、4拍目の裏にキーズ・リードが揃って次のコードを先取りし、ベースは全小節で次のルートを食う。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "E"
      ],
      [
        "Dbm"
      ],
      [
        "E"
      ],
      [
        "Dbm"
      ],
      [
        "E"
      ],
      [
        "Dbm"
      ],
      [
        "E"
      ],
      [
        "Gbm"
      ],
      [
        "A"
      ],
      [
        "Dbm"
      ],
      [
        "Gbm"
      ],
      [
        "A"
      ],
      [
        "E"
      ],
      [
        "Dbm"
      ],
      [
        "Gbm"
      ],
      [
        "A"
      ]
    ],
    "legacyCode": "// 「放課後ロケット」 Key: E major / BPM: 152 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\n// 半小節コード: 全編1小節2コード。各小節を chord(\"E B\") のようにスペース区切りで書き、duringを1小節ずつ分ける\nsetcpm(152 / 4)\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけ。スネアは全編2・4拍のバックビート\nconst kickVerse = s(\"bd ~ ~ ~ bd ~ ~ ~\").gain(0.7).during(\"0-8\")\nconst kickPre = s(\"bd ~ bd ~ bd ~ bd ~\").gain(0.7).during(\"8-12\")\nconst kickChorus = s(\"bd ~ bd ~ bd ~ bd ~\").gain(0.75).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"0-16\")\nconst snareGhost = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.18).during(\"8-12\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.18).during(\"0-16\")\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ ~\").gain(0.14).during(\"12-16\")\n\n// ---- ベース ----\n// 全小節で4拍目の裏に次小節頭のコードのルートを先取り\nconst bassIntro = note(\"<e1 ~ e1 ~ b1 ~ b1 db2, db2 ~ db2 ~ a1 ~ a1 e1>\").s(\"bass\").gain(0.4).during(\"0-4\")\nconst bassVerse = note(\"<e1 ~ e1 ~ b1 ~ b1 db2, db2 ~ db2 ~ a1 ~ a1 e1, e1 ~ e1 ~ b1 ~ b1 gb2, gb2 ~ gb2 ~ b1 ~ b1 a1>\").s(\"bass\").gain(0.45).during(\"4-8\")\nconst bassPre = note(\"<a1 ~ a1 ~ b1 ~ b1 db2, db2 ~ db2 ~ a1 ~ a1 gb2, gb2 ~ gb2 ~ ab2 ~ ab2 a1, a1 ~ a1 ~ b1 ~ b1 e1>\").s(\"bass\").gain(0.45).during(\"8-12\")\nconst bassChorus = note(\"<e1 ~ e1 ~ b1 ~ b1 db2, db2 ~ db2 ~ a1 ~ a1 gb2, gb2 ~ gb2 ~ ab2 ~ ab2 a1, a1 ~ a1 ~ b1 ~ b1 e1>\").s(\"bass\").gain(0.5).duck(0.3).during(\"12-16\")\n\n// ---- コード（キーズ） ----\n// イントロ（1小節2コード）\nconst keysIntro1 = chord(\"E B\").voicing().s(\"keys\").gain(0.08).room(0.25).during(\"0-1\")\nconst keysIntro2 = chord(\"Dbm A\").voicing().s(\"keys\").gain(0.08).room(0.25).during(\"1-2\")\nconst keysIntro3 = chord(\"E B\").voicing().s(\"keys\").gain(0.08).room(0.25).during(\"2-3\")\nconst keysIntro4 = chord(\"Dbm A\").voicing().s(\"keys\").gain(0.08).room(0.25).during(\"3-4\")\n// Aメロ（1小節2コード）\nconst keysVerse1 = chord(\"E B\").voicing().s(\"keys\").gain(0.08).room(0.25).during(\"4-5\")\nconst keysVerse2 = chord(\"Dbm A\").voicing().s(\"keys\").gain(0.08).room(0.25).during(\"5-6\")\nconst keysVerse3 = chord(\"E B\").voicing().s(\"keys\").gain(0.08).room(0.25).during(\"6-7\")\nconst keysVerse4 = chord(\"Gbm B\").voicing().s(\"keys\").gain(0.08).room(0.25).during(\"7-8\")\n// Bメロ（1小節2コード）\nconst keysPre1 = chord(\"A B\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"Dbm A\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"Gbm Ab7\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"A B\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\n// サビ（1小節2コード）\nconst keysChorus1 = chord(\"E B\").voicing().s(\"keys\").gain(0.09).room(0.2).during(\"12-13\")\nconst keysChorus2 = chord(\"Dbm A\").voicing().s(\"keys\").gain(0.09).room(0.2).during(\"13-14\")\nconst keysChorus3 = chord(\"Gbm Ab7\").voicing().s(\"keys\").gain(0.09).room(0.2).during(\"14-15\")\nconst keysChorus4 = chord(\"A B\").voicing().s(\"keys\").gain(0.09).room(0.2).during(\"15-16\")\n\n// ---- アルペジオ ----\nconst arpIntro1 = n(\"0 1 2 1 0 1 2 3\").chord(\"E B\").voicing().s(\"gm_piano\").gain(0.1).during(\"0-1\")\nconst arpIntro2 = n(\"0 1 2 1 0 1 2 3\").chord(\"Dbm A\").voicing().s(\"gm_piano\").gain(0.1).during(\"1-2\")\nconst arpIntro3 = n(\"0 1 2 1 0 1 2 3\").chord(\"E B\").voicing().s(\"gm_piano\").gain(0.1).during(\"2-3\")\nconst arpIntro4 = n(\"0 1 2 1 0 1 2 3\").chord(\"Dbm A\").voicing().s(\"gm_piano\").gain(0.1).during(\"3-4\")\nconst arpVerse1 = n(\"0 1 2 1 0 1 2 3\").chord(\"E B\").voicing().s(\"gm_piano\").gain(0.1).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 1 0 1 2 3\").chord(\"Dbm A\").voicing().s(\"gm_piano\").gain(0.1).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 1 0 1 2 3\").chord(\"E B\").voicing().s(\"gm_piano\").gain(0.1).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 1 0 1 2 3\").chord(\"Gbm B\").voicing().s(\"gm_piano\").gain(0.1).during(\"7-8\")\nconst arpPre1 = n(\"0 1 2 3 2 1 0 2\").chord(\"A B\").voicing().s(\"gm_piano\").gain(0.11).during(\"8-9\")\nconst arpPre2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dbm A\").voicing().s(\"gm_piano\").gain(0.11).during(\"9-10\")\nconst arpPre3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Gbm Ab7\").voicing().s(\"gm_piano\").gain(0.11).during(\"10-11\")\nconst arpPre4 = n(\"0 1 2 3 2 1 0 2\").chord(\"A B\").voicing().s(\"gm_piano\").gain(0.11).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 3 2 1 0 2\").chord(\"E B\").voicing().s(\"gm_piano\").gain(0.11).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dbm A\").voicing().s(\"gm_piano\").gain(0.11).during(\"13-14\")\nconst arpChorus3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Gbm Ab7\").voicing().s(\"gm_piano\").gain(0.11).during(\"14-15\")\nconst arpChorus4 = n(\"0 1 2 3 2 1 0 2\").chord(\"A B\").voicing().s(\"gm_piano\").gain(0.11).during(\"15-16\")\n\n// ---- リード（オリジナル） ----\nconst leadIntro = n(\"<0 2 4 2 7 4 2 0, 0 2 4 7 9 7 4 2>\").scale(\"E4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"0-4\")\nconst leadVerse = n(\"<0 ~ 2 ~ 4 ~ 5 ~, 4 ~ 2 ~ 0 ~ ~ ~, 0 ~ 2 ~ 4 ~ 7 ~, 5 ~ 4 ~ 2 ~ 0 ~>\").scale(\"E4:major\").s(\"pulse\").lpf(2200).gain(0.17).during(\"4-8\")\nconst leadPre = n(\"<4 ~ 5 ~ 6 ~ 7 ~, 7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 6 ~ 7 ~ 9 ~, 7 ~ 6 ~ 5 ~ 4 ~>\").scale(\"E4:major\").s(\"pulse\").lpf(2600).gain(0.18).during(\"8-12\")\nconst leadChorus = n(\"<7 ~ 6 ~ 5 ~ 4 ~, 5 ~ 4 ~ 2 ~ 0 ~, 4 ~ 5 ~ 7 ~ 9 ~, 7 ~ 5 ~ 4 ~ 2 ~>\").scale(\"E4:major\").s(\"pulse\").lpf(2800).gain(0.2).during(\"12-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、キーズ・リード揃って先取り） ----\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<E>\").voicing().s(\"keys\").gain(0.08).room(0.25).during(\"3-4\")\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"E4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"3-4\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<A>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"A4:major\").s(\"pulse\").lpf(2200).gain(0.17).during(\"7-8\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<E>\").voicing().s(\"keys\").gain(0.09).room(0.2).during(\"11-12\")\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"E4:major\").s(\"pulse\").lpf(2600).gain(0.18).during(\"11-12\")\nconst keysAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Gbm>\").voicing().s(\"keys\").gain(0.09).room(0.2).during(\"13-14\")\nconst leadAntMid = n(\"~ ~ ~ ~ ~ ~ ~ 1\").scale(\"E4:major\").s(\"pulse\").lpf(2800).gain(0.2).during(\"13-14\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<E>\").voicing().s(\"keys\").gain(0.08).room(0.25).during(\"15-16\")\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"E4:major\").s(\"pulse\").lpf(2400).gain(0.16).during(\"15-16\")\n\n// ---- 曲の組み立て ----\nsong({ title: \"放課後ロケット\", bars: 16 }, {\n  keysIntro1, keysIntro2, keysIntro3, keysIntro4, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysChorus3, keysChorus4,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntMid, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus,\n  hats, arpIntro1, arpIntro2, arpIntro3, arpIntro4, leadIntro,\n  0.35: { kickVerse, snare, arpVerse1, arpVerse2, arpVerse3, arpVerse4, leadVerse },\n  0.6: { kickPre, snareGhost, arpPre1, arpPre2, arpPre3, arpPre4, leadPre, leadAntIntro, leadAntVerse, leadAntChorus, leadAntMid, leadAntLoop },\n  0.8: { kickChorus, openHat, arpChorus1, arpChorus2, arpChorus3, arpChorus4, leadChorus }\n})"
  },
  {
    "id": "kieta-isu",
    "name": "消えた椅子",
    "album": "composed",
    "date": "2026-12-10",
    "bpm": 92,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ（二段転調）",
    "desc": "今日の曲（2026-12-10）。Db major / BPM 92。ハーフタイムのスネアで静かに進むバラード。Aメロ以降は1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、サビは D major へ半音転調、後半はさらに Eb major へ上がる。食いは全セクションの切り替わりと転調前で、4拍目の裏にキーズ・ベース・リード／ベルが揃って次のコードを先取りする。Aメロ頭の G→Ab の半音リフレインが耳に残る16小節。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Db"
      ],
      [
        "Gb"
      ],
      [
        "Ab"
      ],
      [
        "Db"
      ],
      [
        "Dbmaj7"
      ],
      [
        "Gb"
      ],
      [
        "Dbmaj7"
      ],
      [
        "Gb"
      ],
      [
        "Fm7"
      ],
      [
        "Ebm7"
      ],
      [
        "Fm7"
      ],
      [
        "Ebm7"
      ],
      [
        "D"
      ],
      [
        "G"
      ],
      [
        "Eb"
      ],
      [
        "Ab"
      ]
    ],
    "legacyCode": "// 「消えた椅子」 Key: Db major / BPM: 92 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15（12-13はD majorへ半音転調、14-15はさらにEb majorへ）\n// 半小節コード: Aメロ以降は1小節2コード。各小節を chord(\"Dbmaj7 Bbm7\") のようにスペース区切りで書き、duringを1小節ずつ分ける\nsetcpm(92 / 4)\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけに置く。バラードなのでスネアはハーフタイム（3拍目）、サビで2・4拍のバックビート\nconst kickSoft = s(\"bd ~ ~ ~ ~ ~ ~ bd\").gain(0.55).during(\"4-12\")\nconst kickFull = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.7).during(\"12-16\")\nconst snareHalf = s(\"~ ~ ~ ~ cp ~ ~ ~\").gain(0.5).during(\"4-12\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"12-16\")\nconst clapOff = s(\"~ ~ ~ cp ~ ~ ~ cp\").gain(0.28).during(\"12-16\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.18).during(\"0-16\")\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ ~\").gain(0.14).during(\"12-16\")\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.55).during(\"11-12\")\n\n// ---- ベース ----\nconst bassIntro = note(\"<db1 ~ gb1 ~>\").s(\"bass\").gain(0.25).during(\"0-4\")\nconst bassVerse = note(\"<db1 bb1 gb1 ab1>\").s(\"bass\").gain(0.35).during(\"4-8\")\nconst bassPre = note(\"<f1 bb1 eb1 ab1>\").s(\"bass\").gain(0.4).during(\"8-12\")\nconst bassChorus = note(\"<d2 b1 g1 a1>\").s(\"bass\").gain(0.45).duck(0.3).during(\"12-14\")\nconst bassMod = note(\"<eb2 c1 ab1 bb1>\").s(\"bass\").gain(0.45).duck(0.3).during(\"14-16\")\n\n// ---- コード（シンセパッド） ----\n// イントロは1小節1コードで静かに始める。Aメロ以降は1小節に2コード（半小節ずつ）\nconst keysIntro = chord(\"<Db Gb Ab Db>\").voicing().s(\"keys\").gain(0.07).room(0.35).during(\"0-4\")\n// Aメロ（1小節2コード）\nconst keysVerse1 = chord(\"Dbmaj7 Bbm7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-5\")\nconst keysVerse2 = chord(\"Gb Ab\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"5-6\")\nconst keysVerse3 = chord(\"Dbmaj7 Bbm7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerse4 = chord(\"Gb Ab\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\n// Bメロ（1小節2コード）\nconst keysPre1 = chord(\"Fm7 Bbm7\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"Ebm7 Ab7\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"Fm7 Bbm7\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"Ebm7 Ab7\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\n// サビ（1小節2コード／D majorへ半音転調）\nconst keysChorus1 = chord(\"D Bm\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-13\")\nconst keysChorus2 = chord(\"G A\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\n// 転調後（1小節2コード／さらにEb majorへ）\nconst keysMod1 = chord(\"Eb Cm\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"14-15\")\nconst keysMod2 = chord(\"Ab Bb\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"15-16\")\n\n// ---- アルペジオ（ピアノ／コードと同じ半小節で追随） ----\nconst arpIntro = n(\"0 1 2 3 2 1 0 2\").chord(\"<Db Gb Ab Db>\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-4\")\nconst arpVerse1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dbmaj7 Bbm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Gb Ab\").voicing().s(\"gm_piano\").gain(0.12).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dbmaj7 Bbm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Gb Ab\").voicing().s(\"gm_piano\").gain(0.12).during(\"7-8\")\nconst arpPre1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Fm7 Bbm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-9\")\nconst arpPre2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Ebm7 Ab7\").voicing().s(\"gm_piano\").gain(0.12).during(\"9-10\")\nconst arpPre3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Fm7 Bbm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"10-11\")\nconst arpPre4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Ebm7 Ab7\").voicing().s(\"gm_piano\").gain(0.12).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 4 3 2 1 3\").chord(\"D Bm\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 4 3 2 1 3\").chord(\"G A\").voicing().s(\"gm_piano\").gain(0.12).during(\"13-14\")\nconst arpMod1 = n(\"0 1 2 4 3 2 1 3\").chord(\"Eb Cm\").voicing().s(\"gm_piano\").gain(0.12).during(\"14-15\")\nconst arpMod2 = n(\"0 1 2 4 3 2 1 3\").chord(\"Ab Bb\").voicing().s(\"gm_piano\").gain(0.12).during(\"15-16\")\n\n// ---- ベル・モチーフ＆リード（オリジナル） ----\n// イントロ：ベルの3音の呼びかけ\nconst bellIntro = n(\"4 ~ 2 ~ 4 ~ ~ ~\").scale(\"Db5:major\").s(\"sine\").gain(0.13).during(\"0-4\")\n// Aメロ頭：スケール外のG→Abの半音リフレイン（「君ロス」冒頭の「Oh no」の発想）\nconst leadGhost = note(\"g4 ~ ab4 ~ g4 ~ ab4 ~\").s(\"sine\").gain(0.12).during(\"4-5\")\n// Aメロ：ゆったりした保留音中心の静かなフレーズ（スケール度数 / Db major）\nconst leadVerse = n(\"<0 ~ ~ 2 ~ ~ 4 ~, 5 ~ ~ 4 ~ 2 ~ ~>\").scale(\"Db4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"6-8\")\n// サビ：跳躍で開くフック（D major）\nconst leadChorus = n(\"<4 ~ 6 ~, 5 4 5 ~, 4 ~ 2 ~, 4 ~ 5 ~>\").scale(\"D4:major\").s(\"pulse\").lpf(2400).gain(0.2).during(\"12-14\")\n// 転調後：半音上がってさらに開く（Eb major）\nconst leadMod = n(\"<4 ~ 5 ~, 6 ~ 5 ~>\").scale(\"Eb4:major\").s(\"pulse\").lpf(2400).gain(0.2).during(\"14-16\")\nconst bellChorus = n(\"4 ~ ~ ~ 2 ~ ~ ~\").scale(\"D5:major\").s(\"sine\").gain(0.12).during(\"12-14\")\nconst bellMod = n(\"4 ~ ~ ~ 2 ~ ~ ~\").scale(\"Eb5:major\").s(\"sine\").gain(0.12).during(\"14-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・ベース・リード揃って先取り） ----\n// 小節3→4（イントロ→Aメロ、次はDbmaj7）：ベースはルートDb、キーズはDbmaj7のスタブ、ベルはF（Dbmaj7の3度）\nconst bassAntIntro = note(\"~ ~ ~ ~ ~ ~ ~ db1\").s(\"bass\").gain(0.3).during(\"3-4\")\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dbmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\nconst bellAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Db5:major\").s(\"sine\").gain(0.12).during(\"3-4\")\n// 小節7→8（Aメロ→Bメロ、次はFm7）：ベースはルートF、キーズはFm7のスタブ、リードはAb（Fm7の3度）\nconst bassAntVerse = note(\"~ ~ ~ ~ ~ ~ ~ f1\").s(\"bass\").gain(0.3).during(\"7-8\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Fm7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"Db4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"7-8\")\n// 小節11→12（Bメロ→サビ、次はD）：ベースはルートD、キーズはDのスタブ、リードはF#（Dの3度）を先取り\nconst bassAnt = note(\"~ ~ ~ ~ ~ ~ ~ d2\").s(\"bass\").gain(0.3).during(\"11-12\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<D>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadPickup = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"D4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"11-12\")\n// 小節13→14（転調、次はEb）：ベースはルートEb、キーズはEbのスタブ、リードはG（Ebの3度）を先取り\nconst bassAntMod = note(\"~ ~ ~ ~ ~ ~ ~ eb2\").s(\"bass\").gain(0.3).during(\"13-14\")\nconst keysAntMod = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Eb>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst leadPickupMod = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Eb4:major\").s(\"pulse\").lpf(2400).gain(0.2).during(\"13-14\")\n// 小節15→ループ頭（次はDb）：ベースはルートDb、キーズはDbのスタブ、ベルはF（Dbの3度）\nconst bassAntLoop = note(\"~ ~ ~ ~ ~ ~ ~ db1\").s(\"bass\").gain(0.3).during(\"15-16\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Db>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"15-16\")\nconst bellAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"Db5:major\").s(\"sine\").gain(0.12).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"消えた椅子\", bars: 16 }, {\n  keysIntro, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysMod1, keysMod2,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntMod, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus, bassMod,\n  bassAntIntro, bassAntVerse, bassAnt, bassAntMod, bassAntLoop,\n  hats, arpIntro, bellIntro, bellAntIntro, leadGhost,\n  0.35: { kickSoft, snareHalf, arpVerse1, arpVerse2, arpVerse3, arpVerse4 },\n  0.6: { kickFull, snare, clapOff, openHat, arpPre1, arpPre2, arpPre3, arpPre4, arpChorus1, arpChorus2, arpMod1, arpMod2 },\n  0.8: { leadVerse, leadAntVerse, leadPickup, leadChorus, leadPickupMod, leadMod, bellChorus, bellMod, bellAntLoop }\n})"
  },
  {
    "id": "ano-hi-no-toi",
    "name": "あの日の問い",
    "album": "composed",
    "date": "2026-12-09",
    "bpm": 167,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ（半音転調）",
    "desc": "今日の曲（2026-12-09）。Eb major / BPM 167。I–vi–IV–Vを軸に、8分裏打ちハットとサビの4つ打ち＋16分裏ハットで疾走する16小節。Aメロ以降は1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、サビ後半は半音上の E major へ転調する。食いは全セクションの切り替わりと転調前で、4拍目の裏にキーズ・ベース・リード／問いかけモチーフが揃って次のコードを先取りする。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Eb"
      ],
      [
        "Cm"
      ],
      [
        "Ab"
      ],
      [
        "Bb"
      ],
      [
        "Ebmaj7"
      ],
      [
        "Ab"
      ],
      [
        "Ebmaj7"
      ],
      [
        "Ab"
      ],
      [
        "Fm7"
      ],
      [
        "Ab"
      ],
      [
        "Fm7"
      ],
      [
        "Ab"
      ],
      [
        "Eb"
      ],
      [
        "Bb"
      ],
      [
        "E"
      ],
      [
        "A"
      ]
    ],
    "legacyCode": "// 「あの日の問い」 Key: Eb major / BPM: 167 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15（14-15は半音上のE majorへ転調）\n// 半小節コード: Aメロ以降は1小節2コード。各小節を chord(\"Ebmaj7 Cm7\") のようにスペース区切りで書き、duringを1小節ずつ分ける\nsetcpm(167 / 4)\n\n// ---- ドラム（裏打ち＋疾走感） ----\n// 裏打ち：ハットは8分裏だけに置く。サビは4つ打ちキック＋16分裏ハット\nconst kickSoft = s(\"bd ~ ~ bd ~ ~ bd ~\").gain(0.55).during(\"4-12\")\nconst kickFour = s(\"bd bd bd bd\").gain(0.7).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"8-16\")\nconst clapOff = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.3).during(\"12-16\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\")\nconst hats16 = s(\"~ hh hh ~ hh ~ hh hh ~\").gain(0.12).during(\"12-16\")\nconst openHat = s(\"~ oh ~ oh\").gain(0.16).during(\"12-16\")\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.55).during(\"11-12\")\n\n// ---- ベース ----\n// I–vi–IV–V のルート。サビ後半はE majorのルート\nconst bassIntro = note(\"<eb1 ~ c1 ~>\").s(\"bass\").gain(0.25).during(\"0-4\")\nconst bassVerse = note(\"<eb1 c1 ab1 bb1>\").s(\"bass\").gain(0.35).during(\"4-8\")\nconst bassPre = note(\"<f1 g1 ab1 bb1>\").s(\"bass\").gain(0.4).during(\"8-12\")\nconst bassChorus = note(\"<eb2 ab1 bb1 c2>\").s(\"bass\").gain(0.45).duck(0.3).during(\"12-14\")\nconst bassMod = note(\"<e2 c#2 a1 b1>\").s(\"bass\").gain(0.45).duck(0.3).during(\"14-16\")\n\n// ---- コード（キーズ） ----\n// Aメロ以降は1小節に2コード（半小節ずつ）。イントロだけ1小節1コードで静かに始める\nconst keysIntro = chord(\"<Eb Cm Ab Bb>\").voicing().s(\"keys\").gain(0.07).room(0.35).during(\"0-4\")\n// Aメロ（1小節2コード）\nconst keysVerse1 = chord(\"Ebmaj7 Cm7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-5\")\nconst keysVerse2 = chord(\"Ab Bb\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"5-6\")\nconst keysVerse3 = chord(\"Ebmaj7 Cm7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerse4 = chord(\"Ab Bb7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\n// Bメロ（1小節2コード）\nconst keysPre1 = chord(\"Fm7 Gm7\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"Ab Bb7\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"Fm7 Gm7\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"Ab Bb7\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\n// サビ（1小節2コード／14小節目からE majorへ転調）\nconst keysChorus1 = chord(\"Eb Ab\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-13\")\nconst keysChorus2 = chord(\"Bb Cm\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst keysChorus3 = chord(\"E C#m\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"14-15\")\nconst keysChorus4 = chord(\"A B\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"15-16\")\n\n// ---- アルペジオ（ピアノ／コードと同じ半小節で追随） ----\nconst arpIntro = n(\"0 1 2 3 2 1 0 2\").chord(\"<Eb Cm Ab Bb>\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-4\")\nconst arpVerse1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Ebmaj7 Cm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Ab Bb\").voicing().s(\"gm_piano\").gain(0.12).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Ebmaj7 Cm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Ab Bb7\").voicing().s(\"gm_piano\").gain(0.12).during(\"7-8\")\nconst arpPre1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Fm7 Gm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-9\")\nconst arpPre2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Ab Bb7\").voicing().s(\"gm_piano\").gain(0.12).during(\"9-10\")\nconst arpPre3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Fm7 Gm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"10-11\")\nconst arpPre4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Ab Bb7\").voicing().s(\"gm_piano\").gain(0.12).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 4 3 2 1 3\").chord(\"Eb Ab\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 4 3 2 1 3\").chord(\"Bb Cm\").voicing().s(\"gm_piano\").gain(0.12).during(\"13-14\")\nconst arpChorus3 = n(\"0 1 2 4 3 2 1 3\").chord(\"E C#m\").voicing().s(\"gm_piano\").gain(0.12).during(\"14-15\")\nconst arpChorus4 = n(\"0 1 2 4 3 2 1 3\").chord(\"A B\").voicing().s(\"gm_piano\").gain(0.12).during(\"15-16\")\n\n// ---- 問いかけモチーフ＆リード（オリジナル） ----\n// イントロ：問いかけるような3音の呼びかけ\nconst askIntro = n(\"7 ~ 5 ~ 7 ~ ~ ~\").scale(\"Eb5:major\").s(\"sine\").gain(0.13).during(\"0-4\")\n// Aメロ：静かな順次進行（スケール度数 / Eb major）。アタックの後に休符を入れて少し後ろに引っ張る感じに\nconst leadVerse = n(\"2 3 4 3 2 ~ 1 ~\").scale(\"Eb4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"6-8\")\n// サビ：跳躍で開くフック。Bbの小節はコードトーン Bb・D・F で受ける\nconst leadChorus = n(\"<5 ~ 7 ~, 4 ~ 6 ~, 7 ~ 2 ~, 4 ~ 5 ~>\").scale(\"Eb4:major\").s(\"pulse\").lpf(2400).gain(0.2).during(\"12-14\")\n// 転調後：半音上がってさらに開く\nconst leadMod = n(\"<5 ~ 6 ~, 4 ~ 5 ~>\").scale(\"E4:major\").s(\"pulse\").lpf(2400).gain(0.2).during(\"14-16\")\nconst askChorus = n(\"7 ~ ~ ~ 5 ~ ~ ~\").scale(\"Eb5:major\").s(\"sine\").gain(0.12).during(\"12-14\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・ベース・リード揃って先取り） ----\n// 小節3→4（イントロ→Aメロ、次はEbmaj7）：ベースはルートEb、キーズはEbmaj7のスタブ、問いかけモチーフはEb（ルート）\nconst bassAntIntro = note(\"~ ~ ~ ~ ~ ~ ~ eb1\").s(\"bass\").gain(0.3).during(\"3-4\")\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Ebmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"3-4\")\nconst askAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"Eb5:major\").s(\"sine\").gain(0.12).during(\"3-4\")\n// 小節7→8（Aメロ→Bメロ、次はFm7）：ベースはルートF、キーズはFm7のスタブ、リードはF（Fm7のルート）\nconst bassAntVerse = note(\"~ ~ ~ ~ ~ ~ ~ f1\").s(\"bass\").gain(0.3).during(\"7-8\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Fm7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 1\").scale(\"Eb4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"7-8\")\n// 小節11→12（Bメロ→サビ、次はEb）：ベースはルートEb、キーズはEbのスタブ、リードはBb（Ebの5度）を先取り\nconst bassAnt = note(\"~ ~ ~ ~ ~ ~ ~ eb2\").s(\"bass\").gain(0.3).during(\"11-12\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Eb>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadPickup = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"Eb4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"11-12\")\n// 小節13→14（転調、次はE）：ベースはルートE、キーズはEのスタブ、リードはB（Eの5度）を先取り\nconst bassAntMod = note(\"~ ~ ~ ~ ~ ~ ~ e2\").s(\"bass\").gain(0.3).during(\"13-14\")\nconst keysAntMod = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<E>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst leadPickupMod = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"E4:major\").s(\"pulse\").lpf(2400).gain(0.2).during(\"13-14\")\n// 小節15→ループ頭（次はEb）：ベースはルートEb、キーズはEbのスタブ、問いかけモチーフはEb（ルート）\nconst bassAntLoop = note(\"~ ~ ~ ~ ~ ~ ~ eb1\").s(\"bass\").gain(0.3).during(\"15-16\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Eb>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"15-16\")\nconst askAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"Eb5:major\").s(\"sine\").gain(0.12).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"あの日の問い\", bars: 16 }, {\n  keysIntro, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysChorus3, keysChorus4,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntMod, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus, bassMod,\n  bassAntIntro, bassAntVerse, bassAnt, bassAntMod, bassAntLoop,\n  kickSoft, kickAnt, askIntro, askAntIntro,\n  0.35: { hats, snare, arpVerse1, arpVerse2, arpVerse3, arpVerse4 },\n  0.6: { kickFour, clapOff, hats16, openHat, arpPre1, arpPre2, arpPre3, arpPre4, arpChorus1, arpChorus2, arpChorus3, arpChorus4 },\n  0.8: { leadVerse, leadAntVerse, leadPickup, leadChorus, leadPickupMod, leadMod, askChorus, askAntLoop }\n})"
  },
  {
    "id": "yuki-no-dancehall",
    "name": "雪のダンスホール",
    "album": "composed",
    "date": "2026-12-09",
    "bpm": 128,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-09）。A major / BPM 128。I–vi–IV–Vを軸に、Aメロ以降は1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わる。サビは4つ打ちキックと裏拍クラップ、ホーンの裏拍スタブが走り、C#7→F#mのセカンダリー・ドミナントを含む。食いは全セクションの切り替わりで、4拍目の裏にキーズ・ベース・リード／ベルが揃って次のコードを先取りする。ベルのきらめきが舞う16小節。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "A"
      ],
      [
        "F#m"
      ],
      [
        "D"
      ],
      [
        "E"
      ],
      [
        "Amaj7"
      ],
      [
        "D"
      ],
      [
        "Amaj7"
      ],
      [
        "D"
      ],
      [
        "Bm7"
      ],
      [
        "D"
      ],
      [
        "Bm7"
      ],
      [
        "D"
      ],
      [
        "A"
      ],
      [
        "D"
      ],
      [
        "A"
      ],
      [
        "F#m7"
      ]
    ],
    "legacyCode": "// 「雪のダンスホール」 Key: A major / BPM: 128 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\n// 半小節コード: Aメロ以降は1小節2コード。各小節を chord(\"Amaj7 F#m7\") のようにスペース区切りで書き、duringを1小節ずつ分ける\nsetcpm(128 / 4)\n\n// ---- ドラム（裏打ち＋4つ打ち） ----\n// 裏打ち：ハットは8分裏だけに置く。サビは4つ打ちキック\nconst kickSoft = s(\"bd ~ ~ bd ~ ~ bd ~\").gain(0.55).during(\"4-12\")\nconst kickFour = s(\"bd bd bd bd\").gain(0.7).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"8-16\")\nconst clapOff = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.3).during(\"12-16\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\")\nconst openHat = s(\"~ oh ~ oh\").gain(0.16).during(\"12-16\")\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.55).during(\"11-12\")\n\n// ---- ベース ----\n// I–vi–IV–V のルート。サビはA–F#m–D–Eのルート\nconst bassIntro = note(\"<a1 ~ f#1 ~>\").s(\"bass\").gain(0.25).during(\"0-4\")\nconst bassVerse = note(\"<a1 f#1 d1 e1>\").s(\"bass\").gain(0.35).during(\"4-8\")\nconst bassPre = note(\"<b1 c#1 d1 e1>\").s(\"bass\").gain(0.4).during(\"8-12\")\nconst bassChorus = note(\"<a2 f#1 d2 e2>\").s(\"bass\").gain(0.45).duck(0.3).during(\"12-16\")\n\n// ---- コード（キーズ） ----\n// Aメロ以降は1小節に2コード（半小節ずつ）。イントロだけ1小節1コードで静かに始める\nconst keysIntro = chord(\"<A F#m D E>\").voicing().s(\"keys\").gain(0.07).room(0.35).during(\"0-4\")\n// Aメロ（1小節2コード）\nconst keysVerse1 = chord(\"Amaj7 F#m7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-5\")\nconst keysVerse2 = chord(\"D E\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"5-6\")\nconst keysVerse3 = chord(\"Amaj7 F#m7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerse4 = chord(\"D E\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\n// Bメロ（1小節2コード）\nconst keysPre1 = chord(\"Bm7 C#m7\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"D E7\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"Bm7 C#m7\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"D E7\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\n// サビ（1小節2コード／C#7→F#mはセカンダリー・ドミナント）\nconst keysChorus1 = chord(\"A F#m7\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-13\")\nconst keysChorus2 = chord(\"D E7\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst keysChorus3 = chord(\"A C#7\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"14-15\")\nconst keysChorus4 = chord(\"F#m7 E7\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"15-16\")\n\n// ---- アルペジオ（ピアノ／コードと同じ半小節で追随） ----\nconst arpIntro = n(\"0 1 2 3 2 1 0 2\").chord(\"<A F#m D E>\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-4\")\nconst arpVerse1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Amaj7 F#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 3 2 1 0 2\").chord(\"D E\").voicing().s(\"gm_piano\").gain(0.12).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Amaj7 F#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 3 2 1 0 2\").chord(\"D E\").voicing().s(\"gm_piano\").gain(0.12).during(\"7-8\")\nconst arpPre1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bm7 C#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-9\")\nconst arpPre2 = n(\"0 1 2 3 2 1 0 2\").chord(\"D E7\").voicing().s(\"gm_piano\").gain(0.12).during(\"9-10\")\nconst arpPre3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bm7 C#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"10-11\")\nconst arpPre4 = n(\"0 1 2 3 2 1 0 2\").chord(\"D E7\").voicing().s(\"gm_piano\").gain(0.12).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 4 3 2 1 3\").chord(\"A F#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 4 3 2 1 3\").chord(\"D E7\").voicing().s(\"gm_piano\").gain(0.12).during(\"13-14\")\nconst arpChorus3 = n(\"0 1 2 4 3 2 1 3\").chord(\"A C#7\").voicing().s(\"gm_piano\").gain(0.12).during(\"14-15\")\nconst arpChorus4 = n(\"0 1 2 4 3 2 1 3\").chord(\"F#m7 E7\").voicing().s(\"gm_piano\").gain(0.12).during(\"15-16\")\n\n// ---- ベル・モチーフ＆ホーン ----\n// イントロ：ベルの3音の呼びかけ\nconst bellIntro = n(\"7 ~ 5 ~ 7 ~ ~ ~\").scale(\"A5:major\").s(\"sine\").gain(0.13).during(\"0-4\")\n// サビ：ベルのきらめき（高音）\nconst bellChorus = n(\"7 ~ ~ ~ 5 ~ ~ ~\").scale(\"A5:major\").s(\"sine\").gain(0.12).during(\"12-16\")\n// サビ：ホーンの裏拍スタブ（コードはキーズのサビと同じ半小節で追随）\nconst hornChorus1 = n(\"~ 0 ~ 0 ~ 0 ~ 0\").chord(\"A F#m7\").voicing().s(\"gm_trumpet\").gain(0.09).during(\"12-13\")\nconst hornChorus2 = n(\"~ 0 ~ 0 ~ 0 ~ 0\").chord(\"D E7\").voicing().s(\"gm_trumpet\").gain(0.09).during(\"13-14\")\nconst hornChorus3 = n(\"~ 0 ~ 0 ~ 0 ~ 0\").chord(\"A C#7\").voicing().s(\"gm_trumpet\").gain(0.09).during(\"14-15\")\nconst hornChorus4 = n(\"~ 0 ~ 0 ~ 0 ~ 0\").chord(\"F#m7 E7\").voicing().s(\"gm_trumpet\").gain(0.09).during(\"15-16\")\n\n// ---- リードメロディ（オリジナル） ----\n// Aメロ：静かな順次進行（スケール度数 / A major）。アタックの後に休符を入れて少し後ろに引っ張る感じに\nconst leadVerse = n(\"2 3 4 3 2 ~ 1 ~\").scale(\"A4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"6-8\")\n// サビ：跳躍で開くフック。C#7の小節はコードトーン C#（2度）で受ける\nconst leadChorus = n(\"<5 ~ 7 ~, 4 ~ 6 ~, 7 ~ 2 ~, 4 ~ 5 ~>\").scale(\"A4:major\").s(\"pulse\").lpf(2400).gain(0.2).during(\"12-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・ベース・リード揃って先取り） ----\n// 小節3→4（イントロ→Aメロ、次はAmaj7）：ベースはルートA、キーズはAmaj7のスタブ、ベルはA（ルート）\nconst bassAntIntro = note(\"~ ~ ~ ~ ~ ~ ~ a1\").s(\"bass\").gain(0.3).during(\"3-4\")\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Amaj7>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"3-4\")\nconst bellAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 7\").scale(\"A5:major\").s(\"sine\").gain(0.12).during(\"3-4\")\n// 小節7→8（Aメロ→Bメロ、次はBm7）：ベースはルートB、キーズはBm7のスタブ、リードはB（Bm7のルート）\nconst bassAntVerse = note(\"~ ~ ~ ~ ~ ~ ~ b1\").s(\"bass\").gain(0.3).during(\"7-8\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bm7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 1\").scale(\"A4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"7-8\")\n// 小節11→12（Bメロ→サビ、次はA）：ベースはルートA、キーズはAのスタブ、リードはE（Aの5度）を先取り\nconst bassAnt = note(\"~ ~ ~ ~ ~ ~ ~ a2\").s(\"bass\").gain(0.3).during(\"11-12\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<A>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadPickup = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"A4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"11-12\")\n// 小節15→ループ頭（次はA）：ベースはルートA、キーズはAのスタブ、ベルはA（ルート）\nconst bassAntLoop = note(\"~ ~ ~ ~ ~ ~ ~ a1\").s(\"bass\").gain(0.3).during(\"15-16\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<A>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"15-16\")\nconst bellAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 7\").scale(\"A5:major\").s(\"sine\").gain(0.12).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"雪のダンスホール\", bars: 16 }, {\n  keysIntro, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysChorus3, keysChorus4,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus,\n  bassAntIntro, bassAntVerse, bassAnt, bassAntLoop,\n  kickSoft, kickAnt, bellIntro, bellAntIntro,\n  0.35: { hats, snare, arpVerse1, arpVerse2, arpVerse3, arpVerse4 },\n  0.6: { kickFour, clapOff, openHat, arpPre1, arpPre2, arpPre3, arpPre4, arpChorus1, arpChorus2, arpChorus3, arpChorus4, hornChorus1, hornChorus2, hornChorus3, hornChorus4 },\n  0.8: { leadVerse, leadAntVerse, leadPickup, leadChorus, bellChorus, bellAntLoop }\n})"
  },
  {
    "id": "oshi-wa-watashi",
    "name": "推しは私",
    "album": "composed",
    "date": "2026-12-09",
    "bpm": 150,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-09）。Bb minor（A# minor）/ BPM 150。4つ打ちキックと8分裏打ちハットが走る16小節。Aメロ以降は1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わり、サビはフリジアン♭II（Cb＝B）を含む。食いは全セクションの切り替わりとフリジアン転回で、4拍目の裏にキーズ・ベース・リードが揃って次のコードを先取りする。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Bbm"
      ],
      [
        "Ab"
      ],
      [
        "Bbm"
      ],
      [
        "Ab"
      ],
      [
        "Bbm"
      ],
      [
        "Ab"
      ],
      [
        "Bbm"
      ],
      [
        "Ab"
      ],
      [
        "Gbmaj7"
      ],
      [
        "Abm"
      ],
      [
        "Gbmaj7"
      ],
      [
        "Abm"
      ],
      [
        "Bbm"
      ],
      [
        "Bbm"
      ],
      [
        "B"
      ],
      [
        "Bbm"
      ]
    ],
    "legacyCode": "// 「推しは私」 Key: Bb minor (A# minor) / BPM: 150 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\n// 半小節コード: Aメロ以降は1小節2コード。各小節を chord(\"Bbm Ab\") のようにスペース区切りで書き、duringを1小節ずつ分ける\n// Cb（フリジアン♭II）は異名同音の B で表記する（Cb＝B、cb2＝b1）\nsetcpm(150 / 4)\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// テクノの4つ打ちキック。ハットは8分裏打ち、スネアは2・4拍バックビート\nconst kickFour = s(\"bd bd bd bd\").gain(0.6).during(\"0-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"4-16\")\nconst clapOff = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.3).during(\"12-16\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\")\nconst hats16 = s(\"~ hh hh ~ hh ~ hh hh ~\").gain(0.12).during(\"12-16\")\nconst openHat = s(\"~ oh ~ oh\").gain(0.16).during(\"8-16\")\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.55).during(\"11-12\")\n\n// ---- ベース ----\n// i-VIIのループのルート。サビはBbm→Cb（フリジアン♭II）の半音進行を含む（CbはBで表記）\nconst bassIntro = note(\"<bb1 ab1 bb1 ab1>\").s(\"bass\").gain(0.25).during(\"0-4\")\nconst bassVerse = note(\"<bb1 ab1 bb1 ab1>\").s(\"bass\").gain(0.35).during(\"4-8\")\nconst bassPre = note(\"<gb1 ab1 gb1 ab1>\").s(\"bass\").gain(0.4).during(\"8-12\")\nconst bassChorus = note(\"<bb2 bb1 b1 bb1>\").s(\"bass\").gain(0.45).duck(0.3).during(\"12-16\")\n\n// ---- コード（シンセパッド） ----\n// Aメロ以降は1小節に2コード（半小節ずつ）。イントロだけ1小節1コードで静かに始める\nconst keysIntro = chord(\"<Bbm Ab Bbm Ab>\").voicing().s(\"keys\").gain(0.07).room(0.35).during(\"0-4\")\n// Aメロ（1小節2コード）\nconst keysVerse1 = chord(\"Bbm Ab\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-5\")\nconst keysVerse2 = chord(\"Ab Bbm\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"5-6\")\nconst keysVerse3 = chord(\"Bbm Ab\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerse4 = chord(\"Ab Bbm\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\n// Bメロ（1小節2コード）\nconst keysPre1 = chord(\"Gbmaj7 Bbm\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"Abm Fm\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"Gbmaj7 Bbm\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"Abm Fm\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\n// サビ（1小節2コード／3小節目の Cb はフリジアンの♭II、Bで表記）\nconst keysChorus1 = chord(\"Bbm Ab\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-13\")\nconst keysChorus2 = chord(\"Bbm Ab\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst keysChorus3 = chord(\"B Ab\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"14-15\")\nconst keysChorus4 = chord(\"Bbm Ab\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"15-16\")\n\n// ---- アルペジオ（コードと同じ半小節で追随） ----\nconst arpIntro = n(\"0 1 2 3 2 1 0 2\").chord(\"<Bbm Ab Bbm Ab>\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-4\")\nconst arpVerse1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bbm Ab\").voicing().s(\"gm_piano\").gain(0.12).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Ab Bbm\").voicing().s(\"gm_piano\").gain(0.12).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bbm Ab\").voicing().s(\"gm_piano\").gain(0.12).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Ab Bbm\").voicing().s(\"gm_piano\").gain(0.12).during(\"7-8\")\nconst arpPre1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Gbmaj7 Bbm\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-9\")\nconst arpPre2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Abm Fm\").voicing().s(\"gm_piano\").gain(0.12).during(\"9-10\")\nconst arpPre3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Gbmaj7 Bbm\").voicing().s(\"gm_piano\").gain(0.12).during(\"10-11\")\nconst arpPre4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Abm Fm\").voicing().s(\"gm_piano\").gain(0.12).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 4 3 2 1 3\").chord(\"Bbm Ab\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 4 3 2 1 3\").chord(\"Bbm Ab\").voicing().s(\"gm_piano\").gain(0.12).during(\"13-14\")\nconst arpChorus3 = n(\"0 1 2 4 3 2 1 3\").chord(\"B Ab\").voicing().s(\"gm_piano\").gain(0.12).during(\"14-15\")\nconst arpChorus4 = n(\"0 1 2 4 3 2 1 3\").chord(\"Bbm Ab\").voicing().s(\"gm_piano\").gain(0.12).during(\"15-16\")\n\n// ---- レイヴモチーフ＆リード（オリジナル） ----\n// イントロ：金属的なレイヴシンセの呼びかけ\nconst raveIntro = n(\"0 ~ 2 ~ 0 ~ 5 ~\").scale(\"A#5:minor\").s(\"pulse\").lpf(4000).gain(0.13).during(\"0-4\")\n// Aメロ：静かな順次進行（スケール度数 / A# minor）\nconst leadVerse = n(\"0 1 2 1 0 ~ 4 ~\").scale(\"A#4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"6-8\")\n// サビ：短い同音反復チャント＋跳躍のフック\nconst leadChorus = n(\"<0 0 0 ~, 7 ~ 5 ~, 0 0 0 ~, 5 ~ 7 ~>\").scale(\"A#4:minor\").s(\"pulse\").lpf(2400).gain(0.2).during(\"12-16\")\nconst raveChorus = n(\"0 0 ~ 2 ~ 0 ~ 5\").scale(\"A#5:minor\").s(\"pulse\").lpf(4000).gain(0.13).during(\"12-16\")\n// 囁き：耳元ウィスパー（低ゲインのサイン波）\nconst whisper = n(\"~ ~ ~ 0 ~ ~ ~ ~\").scale(\"A#4:minor\").s(\"sine\").gain(0.07).during(\"12-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・ベース・リード揃って先取り） ----\n// 小節3→4（イントロ→Aメロ、次はBbm）：ベースはルートBb、キーズはBbmのスタブ、レイヴモチーフはBb（ルート）\nconst bassAntIntro = note(\"~ ~ ~ ~ ~ ~ ~ bb1\").s(\"bass\").gain(0.3).during(\"3-4\")\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bbm>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"3-4\")\nconst raveAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"A#5:minor\").s(\"pulse\").lpf(4000).gain(0.13).during(\"3-4\")\n// 小節7→8（Aメロ→Bメロ、次はGbmaj7）：ベースはルートGb、キーズはGbmaj7のスタブ、リードはGb（F#の異名同音＝度数5）\nconst bassAntVerse = note(\"~ ~ ~ ~ ~ ~ ~ gb1\").s(\"bass\").gain(0.3).during(\"7-8\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Gbmaj7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"A#4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"7-8\")\n// 小節11→12（Bメロ→サビ、次はBbm）：ベースはルートBb、キーズはBbmのスタブ、リードはF（Bbmの5度＝度数4）を先取り\nconst bassAnt = note(\"~ ~ ~ ~ ~ ~ ~ bb2\").s(\"bass\").gain(0.3).during(\"11-12\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bbm>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadPickup = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"A#4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"11-12\")\n// 小節13→14（フリジアン転回、次はCb）：ベースはルートCb、キーズはCbのスタブ、リードはB（Cbの異名同音）を先取り（CbはBで表記）\nconst bassAntPhryg = note(\"~ ~ ~ ~ ~ ~ ~ b1\").s(\"bass\").gain(0.3).during(\"13-14\")\nconst keysAntPhryg = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<B>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst leadAntPhryg = note(\"~ ~ ~ ~ ~ ~ ~ b4\").s(\"pulse\").lpf(2400).gain(0.18).during(\"13-14\")\n// 小節15→ループ頭（次はBbm）：ベースはルートBb、キーズはBbmのスタブ、レイヴモチーフはBb（ルート）\nconst bassAntLoop = note(\"~ ~ ~ ~ ~ ~ ~ bb1\").s(\"bass\").gain(0.3).during(\"15-16\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bbm>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"15-16\")\nconst raveAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"A#5:minor\").s(\"pulse\").lpf(4000).gain(0.13).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"推しは私\", bars: 16 }, {\n  keysIntro, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysChorus3, keysChorus4,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntPhryg, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus,\n  bassAntIntro, bassAntVerse, bassAnt, bassAntPhryg, bassAntLoop,\n  kickFour, kickAnt, raveIntro, raveAntIntro, arpIntro,\n  0.35: { hats, snare, arpVerse1, arpVerse2, arpVerse3, arpVerse4 },\n  0.6: { clapOff, hats16, openHat, arpPre1, arpPre2, arpPre3, arpPre4, arpChorus1, arpChorus2, arpChorus3, arpChorus4 },\n  0.8: { leadVerse, leadAntVerse, leadPickup, leadChorus, raveChorus, whisper, leadAntPhryg, raveAntLoop }\n})"
  },
  {
    "id": "shiwa-no-ato",
    "name": "しわのあと",
    "album": "composed",
    "date": "2026-12-09",
    "bpm": 107,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-09）。F major / BPM 107。Aメロ以降は1小節2コード（半小節ずつ：Fmaj7→Am7、Bb→C など）でコードレーンが小節途中で切り替わる。サビは借用コード Db（♭VI）を効かせ、食いは全セクションの切り替わりで、4拍目の裏にキーズ・ベース・リードが揃って次のコードを先取りする。心拍モチーフの高音サイン波が脈打つ16小節。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "F"
      ],
      [
        "Bb"
      ],
      [
        "C"
      ],
      [
        "Dm"
      ],
      [
        "Fmaj7"
      ],
      [
        "Bb"
      ],
      [
        "Fmaj7"
      ],
      [
        "Bb"
      ],
      [
        "Dm7"
      ],
      [
        "Bb"
      ],
      [
        "Dm7"
      ],
      [
        "Bb"
      ],
      [
        "Dm"
      ],
      [
        "Bb"
      ],
      [
        "Dm"
      ],
      [
        "Bb"
      ]
    ],
    "legacyCode": "// 「しわのあと」 Key: F major / BPM: 107 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\n// 半小節コード: Aメロ以降は1小節2コード。各小節を chord(\"Fmaj7 Am7\") のようにスペース区切りで書き、duringを1小節ずつ分ける\nsetcpm(107 / 4)\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけに置く。キックはサビ区間では小節末の裏拍（4拍目の裏）にも置く\nconst kickSoft = s(\"bd ~ ~ bd ~ ~ bd ~\").gain(0.55).during(\"4-12\")\nconst kickFull = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.7).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"8-16\")\nconst clapOff = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.3).during(\"12-16\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"4-16\")\nconst hats16 = s(\"~ hh hh ~ hh ~ hh hh ~\").gain(0.12).during(\"12-16\")\nconst openHat = s(\"~ oh ~ oh\").gain(0.16).during(\"12-16\")\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.55).during(\"11-12\")\n\n// ---- ベース ----\n// F–Bb–C–Dm のループのルート。サビはD–Db–Bb–F\nconst bassIntro = note(\"<f1 bb1 c1 d1>\").s(\"bass\").gain(0.25).during(\"0-4\")\nconst bassVerse = note(\"<f1 a1 bb1 c1>\").s(\"bass\").gain(0.35).during(\"4-8\")\nconst bassPre = note(\"<d1 g1 bb1 c1>\").s(\"bass\").gain(0.4).during(\"8-12\")\nconst bassChorus = note(\"<d2 db2 bb1 f1>\").s(\"bass\").gain(0.45).duck(0.3).during(\"12-16\")\n\n// ---- コード（シンセパッド） ----\n// Aメロ以降は1小節に2コード（半小節ずつ）。イントロだけ1小節1コードで静かに始める\nconst keysIntro = chord(\"<F Bb C Dm>\").voicing().s(\"keys\").gain(0.07).room(0.35).during(\"0-4\")\n// Aメロ（1小節2コード）\nconst keysVerse1 = chord(\"Fmaj7 Am7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-5\")\nconst keysVerse2 = chord(\"Bb C\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"5-6\")\nconst keysVerse3 = chord(\"Fmaj7 Am7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerse4 = chord(\"Bb C\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\n// Bメロ（1小節2コード）\nconst keysPre1 = chord(\"Dm7 Gm7\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"Bb C7\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"Dm7 Gm7\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"Bb A7\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\n// サビ（1小節2コード／Dbは借用コード（♭VI））\nconst keysChorus1 = chord(\"Dm Db\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-13\")\nconst keysChorus2 = chord(\"Bb F\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst keysChorus3 = chord(\"Dm Db\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"14-15\")\nconst keysChorus4 = chord(\"Bb C\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"15-16\")\n\n// ---- アルペジオ（コードと同じ半小節で追随） ----\nconst arpIntro = n(\"0 1 2 3 2 1 0 2\").chord(\"<F Bb C Dm>\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-4\")\nconst arpVerse1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Fmaj7 Am7\").voicing().s(\"gm_piano\").gain(0.12).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bb C\").voicing().s(\"gm_piano\").gain(0.12).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Fmaj7 Am7\").voicing().s(\"gm_piano\").gain(0.12).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bb C\").voicing().s(\"gm_piano\").gain(0.12).during(\"7-8\")\nconst arpPre1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dm7 Gm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-9\")\nconst arpPre2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bb C7\").voicing().s(\"gm_piano\").gain(0.12).during(\"9-10\")\nconst arpPre3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dm7 Gm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"10-11\")\nconst arpPre4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bb A7\").voicing().s(\"gm_piano\").gain(0.12).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 4 3 2 1 3\").chord(\"Dm Db\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 4 3 2 1 3\").chord(\"Bb F\").voicing().s(\"gm_piano\").gain(0.12).during(\"13-14\")\nconst arpChorus3 = n(\"0 1 2 4 3 2 1 3\").chord(\"Dm Db\").voicing().s(\"gm_piano\").gain(0.12).during(\"14-15\")\nconst arpChorus4 = n(\"0 1 2 4 3 2 1 3\").chord(\"Bb C\").voicing().s(\"gm_piano\").gain(0.12).during(\"15-16\")\n\n// ---- 心拍モチーフ＆リード（オリジナル） ----\n// イントロ：2拍ごとに脈打つ心拍の呼びかけ\nconst heartIntro = n(\"0 ~ ~ ~ 0 ~ ~ ~\").scale(\"F5:major\").s(\"sine\").gain(0.13).during(\"0-4\")\n// Aメロ：静かな順次進行（スケール度数 / F major）\nconst leadVerse = n(\"0 1 2 1 0 ~ 4 ~\").scale(\"F4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"6-8\")\n// サビ：保留音からの跳躍で開くフック。Dbの小節はコードトーン Db・F・Ab で受ける\nconst leadChorus = n(\"<5 ~ 4 ~, 3 ~ 2 ~, 5 ~ 7 ~, 4 ~ 3 ~>\").scale(\"F4:major\").s(\"pulse\").lpf(2400).gain(0.2).during(\"12-16\")\nconst heartChorus = n(\"0 ~ ~ ~ 4 ~ ~ ~\").scale(\"F5:major\").s(\"sine\").gain(0.12).during(\"12-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・ベース・リード揃って先取り） ----\n// 小節3→4（イントロ→Aメロ、次はFmaj7）：ベースはルートF、キーズはFmaj7のスタブ、心拍モチーフはF（ルート）\nconst bassAntIntro = note(\"~ ~ ~ ~ ~ ~ ~ f1\").s(\"bass\").gain(0.3).during(\"3-4\")\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Fmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"3-4\")\nconst heartAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"F5:major\").s(\"sine\").gain(0.12).during(\"3-4\")\n// 小節7→8（Aメロ→Bメロ、次はDm7）：ベースはルートD、キーズはDm7のスタブ、リードはD（ルート）\nconst bassAntVerse = note(\"~ ~ ~ ~ ~ ~ ~ d1\").s(\"bass\").gain(0.3).during(\"7-8\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dm7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"F4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"7-8\")\n// 小節11→12（Bメロ→サビ、次はDm）：ベースはルートD、キーズはDmのスタブ、リードはA（Dmの5度）を先取り\nconst bassAnt = note(\"~ ~ ~ ~ ~ ~ ~ d2\").s(\"bass\").gain(0.3).during(\"11-12\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dm>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadPickup = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"F4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"11-12\")\n// 小節15→ループ頭（次はF）：ベースはルートF、キーズはFのスタブ、心拍モチーフはF（ルート）\nconst bassAntLoop = note(\"~ ~ ~ ~ ~ ~ ~ f1\").s(\"bass\").gain(0.3).during(\"15-16\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<F>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"15-16\")\nconst heartAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"F5:major\").s(\"sine\").gain(0.12).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"しわのあと\", bars: 16 }, {\n  keysIntro, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysChorus3, keysChorus4,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus,\n  bassAntIntro, bassAntVerse, bassAnt, bassAntLoop,\n  kickSoft, kickAnt, heartIntro, heartAntIntro, arpIntro,\n  0.35: { hats, snare, arpVerse1, arpVerse2, arpVerse3, arpVerse4 },\n  0.6: { kickFull, clapOff, hats16, openHat, arpPre1, arpPre2, arpPre3, arpPre4, arpChorus1, arpChorus2, arpChorus3, arpChorus4 },\n  0.8: { leadVerse, leadAntVerse, leadPickup, leadChorus, heartChorus, heartAntLoop }\n})"
  },
  {
    "id": "kami-no-ginga",
    "name": "紙の銀河",
    "album": "composed",
    "date": "2026-12-09",
    "bpm": 121,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-09）。C major / BPM 121。Mrs. GREEN APPLE『本と彗星』を参考にしたオリジナル曲。Aメロ以降は1小節2コード（半小節ずつ）でコードレーンが小節途中で切り替わる。食いは全セクションの切り替わりで、4拍目の裏にキーズ・ベース・リードが揃って次のコードを先取りする。彗星モチーフの高音サイン波がきらめく16小節。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "F"
      ],
      [
        "G"
      ],
      [
        "C"
      ],
      [
        "Am7"
      ],
      [
        "Fmaj7"
      ],
      [
        "Cmaj7"
      ],
      [
        "Fmaj7"
      ],
      [
        "Cmaj7"
      ],
      [
        "Em7"
      ],
      [
        "Dm7"
      ],
      [
        "Em7"
      ],
      [
        "Dm7"
      ],
      [
        "C"
      ],
      [
        "Am7"
      ],
      [
        "Em"
      ],
      [
        "F"
      ]
    ],
    "legacyCode": "// 「紙の銀河」 Key: C major / BPM: 121 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\n// 半小節コード: Aメロ以降は1小節2コード。各小節を chord(\"Fmaj7 G7\") のようにスペース区切りで書き、duringを1小節ずつ分ける\nsetcpm(121 / 4)\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけに置く。キックはサビ区間では小節末の裏拍（4拍目の裏）にも置く\nconst kickSoft = s(\"bd ~ ~ bd ~ ~ bd ~\").gain(0.55).during(\"4-12\")\nconst kickFull = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.7).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"8-16\")\nconst clapOff = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.3).during(\"12-16\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"0-16\")\nconst hats16 = s(\"~ hh hh ~ hh ~ hh hh ~\").gain(0.12).during(\"12-16\")\nconst openHat = s(\"~ oh ~ oh\").gain(0.16).during(\"12-16\")\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.55).during(\"11-12\")\n\n// ---- ベース ----\n// F–G–C–Am7 の幕開け。サビはC–Am7–Em–Fのルート\nconst bassIntro = note(\"<f1 g1 c1 a1>\").s(\"bass\").gain(0.25).during(\"0-4\")\nconst bassVerse = note(\"<f1 c1 f1 c1>\").s(\"bass\").gain(0.35).during(\"4-8\")\nconst bassPre = note(\"<e1 d1 e1 d1>\").s(\"bass\").gain(0.4).during(\"8-12\")\nconst bassChorus = note(\"<c2 a1 e1 f1>\").s(\"bass\").gain(0.45).duck(0.3).during(\"12-16\")\n// スラッシュ・ベース：サビ1小節目後半のG/BでBを入れる（3拍目から）\nconst bassSlash = note(\"~ ~ ~ ~ b1 ~ ~ ~\").s(\"bass\").gain(0.25).during(\"12-13\")\n\n// ---- コード（シンセパッド） ----\n// イントロはF–G–C–Am7で静かに始める。Aメロ以降は1小節に2コード（半小節ずつ）\nconst keysIntro = chord(\"<F G C Am7>\").voicing().s(\"keys\").gain(0.07).room(0.35).during(\"0-4\")\n// Aメロ（1小節2コード）\nconst keysVerse1 = chord(\"Fmaj7 G7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-5\")\nconst keysVerse2 = chord(\"Cmaj7 Am7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"5-6\")\nconst keysVerse3 = chord(\"Fmaj7 G7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerse4 = chord(\"Cmaj7 Ab\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\n// Bメロ（1小節2コード）\nconst keysPre1 = chord(\"Em7 Am7\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"Dm7 G7\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"Em7 A7\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"Dm7 Bb\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\n// サビ（1小節2コード／1小節目の G/B は bassSlash の B で再現。B7→Emはセカンダリー・ドミナント）\nconst keysChorus1 = chord(\"C G\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-13\")\nconst keysChorus2 = chord(\"Am7 B7\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst keysChorus3 = chord(\"Em G\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"14-15\")\nconst keysChorus4 = chord(\"F G7\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"15-16\")\n\n// ---- アルペジオ（コードと同じ半小節で追随） ----\nconst arpIntro = n(\"0 1 2 3 2 1 0 2\").chord(\"<F G C Am7>\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-4\")\nconst arpVerse1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Fmaj7 G7\").voicing().s(\"gm_piano\").gain(0.12).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Cmaj7 Am7\").voicing().s(\"gm_piano\").gain(0.12).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Fmaj7 G7\").voicing().s(\"gm_piano\").gain(0.12).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Cmaj7 Ab\").voicing().s(\"gm_piano\").gain(0.12).during(\"7-8\")\nconst arpPre1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Em7 Am7\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-9\")\nconst arpPre2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dm7 G7\").voicing().s(\"gm_piano\").gain(0.12).during(\"9-10\")\nconst arpPre3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Em7 A7\").voicing().s(\"gm_piano\").gain(0.12).during(\"10-11\")\nconst arpPre4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dm7 Bb\").voicing().s(\"gm_piano\").gain(0.12).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 4 3 2 1 3\").chord(\"C G\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 4 3 2 1 3\").chord(\"Am7 B7\").voicing().s(\"gm_piano\").gain(0.12).during(\"13-14\")\nconst arpChorus3 = n(\"0 1 2 4 3 2 1 3\").chord(\"Em G\").voicing().s(\"gm_piano\").gain(0.12).during(\"14-15\")\nconst arpChorus4 = n(\"0 1 2 4 3 2 1 3\").chord(\"F G7\").voicing().s(\"gm_piano\").gain(0.12).during(\"15-16\")\n\n// ---- 彗星モチーフ＆リード（オリジナル） ----\n// イントロ：きらめく3音の呼びかけ\nconst cometIntro = n(\"7 ~ 5 ~ 7 ~ ~ ~\").scale(\"C5:major\").s(\"sine\").gain(0.13).during(\"0-4\")\n// Aメロ：静かな順次進行（スケール度数 / C major）\nconst leadVerse = n(\"3 2 1 2 3 ~ 5 ~\").scale(\"C4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"6-8\")\n// サビ：跳躍で開くフック。B7の小節はコードトーン D（3度）で受け、G7の小節は B（3度）で受ける\nconst leadChorus = n(\"<5 ~ 7 ~, 5 ~ 2 ~, 3 ~ 5 ~, 5 ~ 7 ~>\").scale(\"C4:major\").s(\"pulse\").lpf(2400).gain(0.2).during(\"12-16\")\nconst cometChorus = n(\"7 ~ ~ ~ 5 ~ ~ ~\").scale(\"C5:major\").s(\"sine\").gain(0.12).during(\"12-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・ベース・リード揃って先取り） ----\n// 小節3→4（イントロ→Aメロ、次はFmaj7）：ベースはルートF、キーズはFmaj7のスタブ、彗星モチーフはF（ルート）\nconst bassAntIntro = note(\"~ ~ ~ ~ ~ ~ ~ f1\").s(\"bass\").gain(0.3).during(\"3-4\")\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Fmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"3-4\")\nconst cometAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 3\").scale(\"C5:major\").s(\"sine\").gain(0.12).during(\"3-4\")\n// 小節7→8（Aメロ→Bメロ、次はEm7）：ベースはルートE、キーズはEm7のスタブ、リードはE（ルート）\nconst bassAntVerse = note(\"~ ~ ~ ~ ~ ~ ~ e1\").s(\"bass\").gain(0.3).during(\"7-8\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Em7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"C4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"7-8\")\n// 小節11→12（Bメロ→サビ、次はC）：ベースはルートC、キーズはCのスタブ、リードはG（Cの5度）を先取り\nconst bassAnt = note(\"~ ~ ~ ~ ~ ~ ~ c2\").s(\"bass\").gain(0.3).during(\"11-12\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<C>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadPickup = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"C4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"11-12\")\n// 小節15→ループ頭（次はF）：ベースはルートF、キーズはFのスタブ、彗星モチーフはF（ルート）\nconst bassAntLoop = note(\"~ ~ ~ ~ ~ ~ ~ f1\").s(\"bass\").gain(0.3).during(\"15-16\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<F>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"15-16\")\nconst cometAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 3\").scale(\"C5:major\").s(\"sine\").gain(0.12).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"紙の銀河\", bars: 16 }, {\n  keysIntro, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysChorus3, keysChorus4,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus, bassSlash,\n  bassAntIntro, bassAntVerse, bassAnt, bassAntLoop,\n  kickSoft, hats, cometIntro, arpIntro, kickAnt, cometAntIntro,\n  0.35: { snare, arpVerse1, arpVerse2, arpVerse3, arpVerse4 },\n  0.6: { kickFull, clapOff, hats16, openHat, arpPre1, arpPre2, arpPre3, arpPre4, arpChorus1, arpChorus2, arpChorus3, arpChorus4 },\n  0.8: { leadVerse, leadAntVerse, leadPickup, leadChorus, cometChorus, cometAntLoop }\n})"
  },
  {
    "id": "yume-no-tsuzuki",
    "name": "夢のつづき",
    "album": "composed",
    "date": "2026-12-09",
    "bpm": 113,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-09）。C# minor / BPM 113。Aメロ以降は1小節2コード（半小節ずつ：Amaj7→G#m7 など）でコードレーンが小節途中で切り替わる。食いは全セクションの切り替わりで、4拍目の裏にキーズ・ベース・リードが揃って次のコードを先取りする。高音サイン波の夢モチーフが漂う16小節。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Amaj7"
      ],
      [
        "G#m7"
      ],
      [
        "C#m7"
      ],
      [
        "F#m7"
      ],
      [
        "Amaj7"
      ],
      [
        "C#m7"
      ],
      [
        "Amaj7"
      ],
      [
        "C#m7"
      ],
      [
        "F#m7"
      ],
      [
        "Amaj7"
      ],
      [
        "F#m7"
      ],
      [
        "Amaj7"
      ],
      [
        "B"
      ],
      [
        "C#m"
      ],
      [
        "B"
      ],
      [
        "C#m"
      ]
    ],
    "legacyCode": "// 「夢のつづき」 Key: C# minor / BPM: 113 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\n// 半小節コード: Aメロ以降は1小節2コード。各小節を chord(\"Amaj7 G#m7\") のようにスペース区切りで書き、duringを1小節ずつ分ける\nsetcpm(113 / 4)\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけに置く。キックはサビ区間では小節末の裏拍（4拍目の裏）にも置く\nconst kickSoft = s(\"bd ~ ~ bd ~ ~ bd ~\").gain(0.55).during(\"4-12\")\nconst kickFull = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.7).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"8-16\")\nconst clapOff = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.3).during(\"12-16\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"4-16\")\nconst hats16 = s(\"~ hh hh ~ hh ~ hh hh ~\").gain(0.12).during(\"12-16\")\nconst openHat = s(\"~ oh ~ oh\").gain(0.16).during(\"12-16\")\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.55).during(\"11-12\")\n\n// ---- ベース ----\n// Amaj7–G#m7–C#m7 の循環ルート。サビはBを長く置く\nconst bassIntro = note(\"<c#1 ~ a1 ~>\").s(\"bass\").gain(0.25).during(\"0-4\")\nconst bassVerse = note(\"<a1 g#1 c#1 f#1>\").s(\"bass\").gain(0.35).during(\"4-8\")\nconst bassPre = note(\"<f#1 g#1 a1 b1>\").s(\"bass\").gain(0.4).during(\"8-12\")\nconst bassChorus = note(\"<b1 g#1 c#2 a1>\").s(\"bass\").gain(0.45).duck(0.3).during(\"12-16\")\n\n// ---- コード（シンセパッド） ----\n// Aメロ以降は1小節に2コード（半小節ずつ）。イントロだけ1小節1コードで静かに始める\nconst keysIntro = chord(\"<Amaj7 G#m7 C#m7 F#m7>\").voicing().s(\"keys\").gain(0.07).room(0.35).during(\"0-4\")\n// Aメロ（1小節2コード）\nconst keysVerse1 = chord(\"Amaj7 G#m7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-5\")\nconst keysVerse2 = chord(\"C#m7 F#m7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"5-6\")\nconst keysVerse3 = chord(\"Amaj7 G#m7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerse4 = chord(\"C#m7 F#m7\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\n// Bメロ（1小節2コード）\nconst keysPre1 = chord(\"F#m7 G#m7\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"Amaj7 B\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"F#m7 G#m7\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"Amaj7 B\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\n// サビ（1小節2コード）\nconst keysChorus1 = chord(\"B G#m7\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-13\")\nconst keysChorus2 = chord(\"C#m Amaj7\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst keysChorus3 = chord(\"B G#m7\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"14-15\")\nconst keysChorus4 = chord(\"C#m Amaj7\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"15-16\")\n\n// ---- アルペジオ（コードと同じ半小節で追随） ----\nconst arpIntro = n(\"0 1 2 3 2 1 0 2\").chord(\"<Amaj7 G#m7 C#m7 F#m7>\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-4\")\nconst arpVerse1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Amaj7 G#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 3 2 1 0 2\").chord(\"C#m7 F#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Amaj7 G#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 3 2 1 0 2\").chord(\"C#m7 F#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"7-8\")\nconst arpPre1 = n(\"0 1 2 3 2 1 0 2\").chord(\"F#m7 G#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-9\")\nconst arpPre2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Amaj7 B\").voicing().s(\"gm_piano\").gain(0.12).during(\"9-10\")\nconst arpPre3 = n(\"0 1 2 3 2 1 0 2\").chord(\"F#m7 G#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"10-11\")\nconst arpPre4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Amaj7 B\").voicing().s(\"gm_piano\").gain(0.12).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 4 3 2 1 3\").chord(\"B G#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 4 3 2 1 3\").chord(\"C#m Amaj7\").voicing().s(\"gm_piano\").gain(0.12).during(\"13-14\")\nconst arpChorus3 = n(\"0 1 2 4 3 2 1 3\").chord(\"B G#m7\").voicing().s(\"gm_piano\").gain(0.12).during(\"14-15\")\nconst arpChorus4 = n(\"0 1 2 4 3 2 1 3\").chord(\"C#m Amaj7\").voicing().s(\"gm_piano\").gain(0.12).during(\"15-16\")\n\n// ---- 夢のモチーフ＆リード（オリジナル） ----\n// イントロ：浮遊感のある3音の呼びかけ\nconst dreamIntro = n(\"5 ~ 3 ~ 5 ~ ~ ~\").scale(\"C#5:minor\").s(\"sine\").gain(0.13).during(\"0-4\")\n// Aメロ：静かな順次進行（スケール度数 / C# minor）\nconst leadVerse = n(\"1 2 3 2 1 ~ 7 ~\").scale(\"C#4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"6-8\")\n// サビ：短い同音反復チャント＋跳躍のフック（「you, you, you」の発想）\nconst leadChorus = n(\"<5 5 5 ~, 7 ~ 5 ~, 3 3 3 ~, 5 ~ 7 ~>\").scale(\"C#4:minor\").s(\"pulse\").lpf(2400).gain(0.2).during(\"12-16\")\nconst dreamChorus = n(\"5 ~ ~ ~ 7 ~ ~ ~\").scale(\"C#5:minor\").s(\"sine\").gain(0.12).during(\"12-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・ベース・リード揃って先取り） ----\n// 小節3→4（イントロ→Aメロ、次はAmaj7）：ベースはルートA、キーズはAmaj7のスタブ、夢モチーフはA（ルート）\nconst bassAntIntro = note(\"~ ~ ~ ~ ~ ~ ~ a1\").s(\"bass\").gain(0.3).during(\"3-4\")\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Amaj7>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"3-4\")\nconst dreamAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"C#5:minor\").s(\"sine\").gain(0.12).during(\"3-4\")\n// 小節7→8（Aメロ→Bメロ、次はF#m7）：ベースはルートF#、キーズはF#m7のスタブ、リードはF#（ルート）\nconst bassAntVerse = note(\"~ ~ ~ ~ ~ ~ ~ f#1\").s(\"bass\").gain(0.3).during(\"7-8\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<F#m7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 3\").scale(\"C#4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"7-8\")\n// 小節11→12（Bメロ→サビ、次はB）：ベースはルートB、キーズはBのスタブ、リードはB（ルート）を先取り\nconst bassAnt = note(\"~ ~ ~ ~ ~ ~ ~ b1\").s(\"bass\").gain(0.3).during(\"11-12\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<B>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadPickup = n(\"~ ~ ~ ~ ~ ~ ~ 6\").scale(\"C#4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"11-12\")\n// 小節15→ループ頭（次はAmaj7）：ベースはルートA、キーズはAmaj7のスタブ、夢モチーフはA（ルート）\nconst bassAntLoop = note(\"~ ~ ~ ~ ~ ~ ~ a1\").s(\"bass\").gain(0.3).during(\"15-16\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Amaj7>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"15-16\")\nconst dreamAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"C#5:minor\").s(\"sine\").gain(0.12).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"夢のつづき\", bars: 16 }, {\n  keysIntro, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysChorus3, keysChorus4,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus,\n  bassAntIntro, bassAntVerse, bassAnt, bassAntLoop,\n  kickSoft, kickAnt, dreamIntro, dreamAntIntro, arpIntro,\n  0.35: { hats, snare, arpVerse1, arpVerse2, arpVerse3, arpVerse4 },\n  0.6: { kickFull, clapOff, hats16, openHat, arpPre1, arpPre2, arpPre3, arpPre4, arpChorus1, arpChorus2, arpChorus3, arpChorus4 },\n  0.8: { leadVerse, leadAntVerse, leadPickup, leadChorus, dreamChorus, dreamAntLoop }\n})"
  },
  {
    "id": "kohhaku-no-shizuku",
    "name": "琥珀の雫",
    "album": "composed",
    "date": "2026-12-09",
    "bpm": 77,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ（半音転調）",
    "desc": "今日の曲（2026-12-09）。D minor / BPM 77。Aメロ以降は1小節2コード（半小節ずつ：Dm→Gm、Cadd9→F など）でコードレーンが小節途中で切り替わる。食いは全セクションの切り替わりと転調前で、4拍目の裏にキーズ・ベース・リードが揃って次のコードを先取りする。サビ終盤で半音上の D# minor へ転調する16小節。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Dm"
      ],
      [
        "Gm"
      ],
      [
        "Cadd9"
      ],
      [
        "F"
      ],
      [
        "Dm"
      ],
      [
        "Cadd9"
      ],
      [
        "Dm"
      ],
      [
        "Cadd9"
      ],
      [
        "Bb"
      ],
      [
        "Dm"
      ],
      [
        "Bb"
      ],
      [
        "A7"
      ],
      [
        "Dm"
      ],
      [
        "Cadd9"
      ],
      [
        "D#m"
      ],
      [
        "C#sus2"
      ]
    ],
    "legacyCode": "// 「琥珀の雫」 Key: D minor / BPM: 77 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15（14-15は半音上のD# minorへ転調）\n// 半小節コード: Aメロ以降は1小節2コード。各小節を chord(\"Dm Gm\") のようにスペース区切りで書き、duringを1小節ずつ分ける\nsetcpm(77 / 4)\n\n// ---- ドラム（裏打ち） ----\n// 裏打ち：ハットは8分裏だけに置く。キックは小節末の裏拍（4拍目の裏）にも置く\nconst kickSoft = s(\"bd ~ ~ ~ ~ ~ ~ bd\").gain(0.55).during(\"4-12\")\nconst kickFull = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.7).during(\"12-16\")\nconst snareHalf = s(\"~ ~ ~ ~ cp ~ ~ ~\").gain(0.5).during(\"4-12\")\nconst snare = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.5).during(\"12-16\")\nconst clapOff = s(\"~ ~ ~ cp ~ ~ ~ cp\").gain(0.28).during(\"12-16\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.18).during(\"0-16\")\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ ~\").gain(0.14).during(\"12-16\")\n\n// ---- ベース ----\nconst bassIntro = note(\"<d1 g1 c1 f1>\").s(\"bass\").gain(0.3).during(\"0-4\")\nconst bassVerse = note(\"<d1 g1 c1 f1>\").s(\"bass\").gain(0.35).during(\"4-8\")\nconst bassPre = note(\"<bb1 d1 bb1 a1>\").s(\"bass\").gain(0.4).during(\"8-12\")\nconst bassChorus = note(\"<d2 g1 c2 f1>\").s(\"bass\").gain(0.45).duck(0.3).during(\"12-14\")\nconst bassMod = note(\"<d#2 g#1 c#2 f#1>\").s(\"bass\").gain(0.45).duck(0.3).during(\"14-16\")\n\n// ---- コード（シンセパッド） ----\n// Aメロ以降は1小節に2コード（半小節ずつ）。イントロだけ1小節1コードで静かに始める\nconst keysIntro = chord(\"<Dm Gm Cadd9 F>\").voicing().s(\"keys\").gain(0.07).room(0.35).during(\"0-4\")\n// Aメロ（1小節2コード）\nconst keysVerse1 = chord(\"Dm Gm\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-5\")\nconst keysVerse2 = chord(\"Cadd9 F\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"5-6\")\nconst keysVerse3 = chord(\"Dm Gm\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerse4 = chord(\"Cadd9 F\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\n// Bメロ（1小節2コード／最終小節のみ A7 1コード）\nconst keysPre1 = chord(\"Bb Cadd9\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"Dm Bm7b5\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"Bb Cadd9\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"A7\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\n// サビ（1小節2コード／14-15小節は半音上のD# minorへ転調）\nconst keysChorus1 = chord(\"Dm Gm\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-13\")\nconst keysChorus2 = chord(\"Cadd9 F\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst keysChorus3 = chord(\"D#m G#m\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"14-15\")\nconst keysChorus4 = chord(\"C#sus2 F#\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"15-16\")\n\n// ---- アルペジオ（コードと同じ半小節で追随） ----\nconst arpIntro = n(\"0 1 2 3 2 1 0 2\").chord(\"<Dm Gm Cadd9 F>\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-4\")\nconst arpVerse1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dm Gm\").voicing().s(\"gm_piano\").gain(0.12).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Cadd9 F\").voicing().s(\"gm_piano\").gain(0.12).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dm Gm\").voicing().s(\"gm_piano\").gain(0.12).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Cadd9 F\").voicing().s(\"gm_piano\").gain(0.12).during(\"7-8\")\nconst arpPre1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bb Cadd9\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-9\")\nconst arpPre2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dm Bm7b5\").voicing().s(\"gm_piano\").gain(0.12).during(\"9-10\")\nconst arpPre3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bb Cadd9\").voicing().s(\"gm_piano\").gain(0.12).during(\"10-11\")\nconst arpPre4 = n(\"0 1 2 3 2 1 0 2\").chord(\"A7\").voicing().s(\"gm_piano\").gain(0.12).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 4 3 2 1 3\").chord(\"Dm Gm\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 4 3 2 1 3\").chord(\"Cadd9 F\").voicing().s(\"gm_piano\").gain(0.12).during(\"13-14\")\nconst arpChorus3 = n(\"0 1 2 4 3 2 1 3\").chord(\"D#m G#m\").voicing().s(\"gm_piano\").gain(0.12).during(\"14-15\")\nconst arpChorus4 = n(\"0 1 2 4 3 2 1 3\").chord(\"C#sus2 F#\").voicing().s(\"gm_piano\").gain(0.12).during(\"15-16\")\n\n// ---- リードメロディ（オリジナル） ----\n// Aメロ：ゆったりした保留音中心の静かなフレーズ（スケール度数 / D minor）\nconst leadVerse = n(\"<0 ~ ~ 2 ~ ~ 3 ~, 4 ~ ~ 3 ~ 2 ~ ~>\").scale(\"D4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"6-8\")\n// サビ：Bbへの跳躍で開くフック\nconst leadChorus = n(\"<5 ~ ~ 3 ~ ~ ~ ~, 7 ~ ~ 5 ~ ~ ~ ~>\").scale(\"D4:minor\").s(\"pulse\").lpf(2400).gain(0.2).during(\"12-14\")\n// 転調後：半音上がってさらに開く\nconst leadMod = n(\"<5 ~ ~ 3 ~ ~ ~ ~, 7 ~ 5 ~ 4 ~ 3 ~>\").scale(\"D#4:minor\").s(\"pulse\").lpf(2400).gain(0.2).during(\"14-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・ベース・リード揃って先取り） ----\n// 小節3→4（イントロ→Aメロ、次はDm）：ベースはルートD、キーズはDmのスタブを4拍目の裏に\nconst bassAntIntro = note(\"~ ~ ~ ~ ~ ~ ~ d1\").s(\"bass\").gain(0.3).during(\"3-4\")\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dm>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\n// 小節7→8（Aメロ→Bメロ、次はBb）：ベースはルートBb、キーズはBbのスタブ、リードはBb（ルート）\nconst bassAntVerse = note(\"~ ~ ~ ~ ~ ~ ~ bb1\").s(\"bass\").gain(0.3).during(\"7-8\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bb>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"D4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"7-8\")\n// 小節11→12（Bメロ→サビ、次はDm）：ベースはルートD、キーズはDmのスタブ、リードはA（Dmの5度）を先取り\nconst bassAnt = note(\"~ ~ ~ ~ ~ ~ ~ d2\").s(\"bass\").gain(0.3).during(\"11-12\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dm>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadPickup = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"D4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"11-12\")\n// 小節13→14（転調、次はD#m）：ベースはルートD#、キーズはD#mのスタブ、リードはD#（ルート）を先取り\nconst bassAntMod = note(\"~ ~ ~ ~ ~ ~ ~ d#2\").s(\"bass\").gain(0.3).during(\"13-14\")\nconst keysAntMod = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<D#m>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst leadPickupMod = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"D#4:minor\").s(\"pulse\").lpf(2400).gain(0.2).during(\"13-14\")\n// 小節15→ループ頭（次はDm）：ベースはルートD、キーズはDmのスタブ、リードはA（Dmの5度）\nconst bassAntLoop = note(\"~ ~ ~ ~ ~ ~ ~ d1\").s(\"bass\").gain(0.3).during(\"15-16\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dm>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"15-16\")\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"D4:minor\").s(\"pulse\").lpf(2400).gain(0.18).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"琥珀の雫\", bars: 16 }, {\n  keysIntro, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysChorus3, keysChorus4,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntMod, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus, bassMod,\n  bassAntIntro, bassAntVerse, bassAnt, bassAntMod, bassAntLoop,\n  hats, arpIntro,\n  0.35: { kickSoft, snareHalf, arpVerse1, arpVerse2, arpVerse3, arpVerse4 },\n  0.6: { kickFull, snare, clapOff, openHat, arpPre1, arpPre2, arpPre3, arpPre4, arpChorus1, arpChorus2, arpChorus3, arpChorus4 },\n  0.8: { leadVerse, leadAntVerse, leadPickup, leadChorus, leadPickupMod, leadMod, leadAntLoop }\n})"
  },
  {
    "id": "whistle-siren",
    "name": "ホイッスル・サイレン",
    "album": "composed",
    "date": "2026-12-09",
    "bpm": 146,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-09）。C minor / BPM 146。口笛のようなサイン波モチーフと裏打ちハット、食いは全セクションの切り替わりで、4拍目の裏にキーズ・ベース・リードが揃って次のコードを先取りする16小節。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Cm"
      ],
      [
        "Ab"
      ],
      [
        "Eb"
      ],
      [
        "Bb"
      ],
      [
        "Cm"
      ],
      [
        "Ab"
      ],
      [
        "Eb"
      ],
      [
        "Bb"
      ],
      [
        "Fm7"
      ],
      [
        "Ab"
      ],
      [
        "Db"
      ],
      [
        "G"
      ],
      [
        "Cm"
      ],
      [
        "Eb"
      ],
      [
        "Ab"
      ],
      [
        "Db9"
      ]
    ],
    "legacyCode": "// 「ホイッスル・サイレン」 Key: C minor / BPM: 146 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\nsetcpm(146 / 4)\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけに置く。キックはサビ区間では小節末の裏拍（4拍目の裏）にも置く\nconst kickSoft = s(\"bd ~ ~ bd ~ ~ bd ~\").gain(0.55).during(\"4-12\")\nconst kickFull = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.7).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"8-16\")\nconst clapOff = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.3).during(\"12-16\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"4-16\")\nconst hats16 = s(\"~ hh hh ~ hh ~ hh hh ~\").gain(0.12).during(\"12-16\")\nconst openHat = s(\"~ oh ~ oh\").gain(0.16).during(\"12-16\")\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.55).during(\"11-12\")\n\n// ---- ベース ----\nconst bassIntro = note(\"<c1 ~ g1 ~>\").s(\"bass\").gain(0.25).during(\"0-4\")\nconst bassVerse = note(\"<c1 ab1 eb1 bb1>\").s(\"bass\").gain(0.35).during(\"4-8\")\nconst bassPre = note(\"<f1 ab1 db2 g1>\").s(\"bass\").gain(0.4).during(\"8-12\")\nconst bassChorus = note(\"<c2 eb1 ab1 db2>\").s(\"bass\").gain(0.45).duck(0.3).during(\"12-16\")\n\n// ---- コード（シンセパッド） ----\nconst keysIntro = chord(\"<Cm Ab Eb Bb>\").voicing().s(\"keys\").gain(0.07).room(0.3).during(\"0-4\")\nconst keysVerse = chord(\"<Cm Ab Eb Bb>\").voicing().s(\"keys\").gain(0.08).during(\"4-8\")\nconst keysPre = chord(\"<Fm7 Ab Db G>\").voicing().s(\"keys\").gain(0.08).during(\"8-12\")\nconst keysChorus = chord(\"<Cm Eb Ab Db9>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-16\")\n\n// ---- アルペジオ（16分グリッド） ----\nconst arpVerse = n(\"0 2 1 3 2 1\").chord(\"<Cm Ab Eb Bb>\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-8\")\nconst arpChorus = n(\"0 1 2 4 3 2 1 3\").chord(\"<Cm Eb Ab Db9>\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-16\")\n\n// ---- ホイッスル・モチーフ＆リード（オリジナル） ----\n// イントロ：口笛のような3音の呼びかけ\nconst whistleIntro = n(\"7 ~ 5 ~ 7 ~ ~ ~\").scale(\"C5:minor\").s(\"sine\").gain(0.14).during(\"0-4\")\n// Aメロ：静かな順次進行（スケール度数 / C minor）\nconst leadVerse = n(\"1 2 3 2 1 ~ 7 ~\").scale(\"C4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"6-8\")\n// サビ：短い反復チャント＋跳躍のフック。Db9の小節はコードトーン Db・F・Ab で受ける\nconst leadChorus = n(\"<5 ~ 5 ~, 7 ~ 5 ~, 3 4 5 ~, 7 ~ 5 ~>\").scale(\"C4:minor\").s(\"pulse\").lpf(2400).gain(0.2).during(\"12-16\")\nconst whistleChorus = n(\"7 ~ ~ ~ 5 ~ ~ ~\").scale(\"C5:minor\").s(\"sine\").gain(0.12).during(\"12-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・ベース・リード揃って先取り） ----\n// 小節3→4（イントロ→Aメロ、次はCm）：ベースはルートC、キーズはCmのスタブ、ホイッスルはG（Cmの5度）\nconst bassAntIntro = note(\"~ ~ ~ ~ ~ ~ ~ c1\").s(\"bass\").gain(0.3).during(\"3-4\")\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Cm>\").voicing().s(\"keys\").gain(0.08).during(\"3-4\")\nconst whistleAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"C5:minor\").s(\"sine\").gain(0.13).during(\"3-4\")\n// 小節7→8（Aメロ→Bメロ、次はFm7）：ベースはルートF、キーズはFm7のスタブ、リードはF（Fm7のルート）\nconst bassAntVerse = note(\"~ ~ ~ ~ ~ ~ ~ f1\").s(\"bass\").gain(0.3).during(\"7-8\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Fm7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 3\").scale(\"C4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"7-8\")\n// 小節11→12（Bメロ→サビ、次はCm）：ベースはルートC、キーズはCmのスタブ、リードはG（Cmの5度）を先取り\nconst bassAnt = note(\"~ ~ ~ ~ ~ ~ ~ c2\").s(\"bass\").gain(0.3).during(\"11-12\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Cm>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadPickup = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"C4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"11-12\")\n// 小節15→ループ頭（次はCm）：ベースはルートC、キーズはCmのスタブ、リードはC（ルート）\nconst bassAntLoop = note(\"~ ~ ~ ~ ~ ~ ~ c1\").s(\"bass\").gain(0.3).during(\"15-16\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Cm>\").voicing().s(\"keys\").gain(0.08).during(\"15-16\")\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"C4:minor\").s(\"pulse\").lpf(2400).gain(0.18).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"ホイッスル・サイレン\", bars: 16 }, {\n  keysIntro, keysVerse, keysPre, keysChorus,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus,\n  bassAntIntro, bassAntVerse, bassAnt, bassAntLoop,\n  kickSoft, kickAnt, whistleIntro, whistleAntIntro,\n  0.35: { hats, snare, arpVerse },\n  0.6: { kickFull, clapOff, hats16, openHat, arpChorus },\n  0.8: { leadVerse, leadAntVerse, leadPickup, leadChorus, whistleChorus, leadAntLoop }\n})"
  },
  {
    "id": "neon-signal",
    "name": "ネオン・シグナル",
    "album": "composed",
    "date": "2026-12-09",
    "bpm": 132,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ（半音転調）",
    "desc": "今日の曲（2026-12-09）。G major / BPM 132。疾走するシンセポップ。食いは全セクションの切り替わりと転調前で、4拍目の裏にキーズ・ベース・リードが揃って次のコードを先取りする。サビ終盤で半音上の G# major へ転調する16小節。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "G"
      ],
      [
        "Em"
      ],
      [
        "C"
      ],
      [
        "D"
      ],
      [
        "G"
      ],
      [
        "Em"
      ],
      [
        "C"
      ],
      [
        "D"
      ],
      [
        "Em"
      ],
      [
        "C"
      ],
      [
        "Am"
      ],
      [
        "D"
      ],
      [
        "G"
      ],
      [
        "Em"
      ],
      [
        "G#"
      ],
      [
        "Fm"
      ]
    ],
    "legacyCode": "// 「ネオン・シグナル」 Key: G major / BPM: 132 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15（14-15は半音上のG# majorへ転調）\nsetcpm(132 / 4)\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけに置く。キックはサビ区間では小節末の裏拍（4拍目の裏）にも置く\nconst kickSoft = s(\"bd ~ ~ bd ~ ~ bd ~\").gain(0.55).during(\"4-12\")\nconst kickFull = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.7).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.5).during(\"8-16\")\nconst snareGhost = s(\"~ ~ ~ cp ~ ~ ~ ~\").gain(0.18).during(\"12-16\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"4-16\")\nconst openHat = s(\"~ oh ~ oh\").gain(0.16).during(\"12-16\")\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.55).during(\"11-12\")\n\n// ---- ベース ----\nconst bassIntro = note(\"<g1 ~ e1 ~>\").s(\"bass\").gain(0.25).during(\"0-4\")\nconst bassVerse = note(\"<g1 e1 c1 d1>\").s(\"bass\").gain(0.35).during(\"4-8\")\nconst bassPre = note(\"<e1 c1 a1 d1>\").s(\"bass\").gain(0.4).during(\"8-12\")\nconst bassChorus = note(\"<g2 e1 c2 d2>\").s(\"bass\").gain(0.45).duck(0.3).during(\"12-14\")\nconst bassMod = note(\"<g#2 f1 c#2 d#2>\").s(\"bass\").gain(0.45).duck(0.3).during(\"14-16\")\n\n// ---- コード（シンセパッド） ----\nconst keysIntro = chord(\"<G Em C D>\").voicing().s(\"keys\").gain(0.07).room(0.3).during(\"0-4\")\nconst keysVerse = chord(\"<G Em C D>\").voicing().s(\"keys\").gain(0.08).during(\"4-8\")\nconst keysPre = chord(\"<Em C Am D>\").voicing().s(\"keys\").gain(0.08).during(\"8-12\")\nconst keysChorus = chord(\"<G Em C D>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-14\")\nconst keysMod = chord(\"<G# Fm C# D#>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"14-16\")\n\n// ---- アルペジオ ----\nconst arpVerse = n(\"0 2 1 3\").chord(\"<G Em C D>\").voicing().s(\"gm_piano\").gain(0.13).during(\"0-8\")\nconst arpChorus = n(\"0 1 2 4 3 2\").chord(\"<G Em C D>\").voicing().s(\"gm_piano\").gain(0.13).during(\"12-14\")\nconst arpMod = n(\"0 1 2 4 3 2\").chord(\"<G# Fm C# D#>\").voicing().s(\"gm_piano\").gain(0.13).during(\"14-16\")\n\n// ---- リードメロディ（オリジナル） ----\n// Aメロ: 軽やかな順次進行（スケール度数 / G major）\nconst leadVerse = n(\"5 4 3 4 5 ~ 3 ~\").scale(\"G4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"6-8\")\n// サビ: 短い反復＋跳躍の掛け声フック\nconst leadChorus = n(\"<5 ~ 5 ~, 7 ~ 6 ~, 5 4 3 ~, 2 ~ 3 ~>\").scale(\"G4:major\").s(\"pulse\").lpf(2400).gain(0.2).during(\"12-14\")\n// 転調後: 半音上がってさらに開く\nconst leadMod = n(\"<6 ~ 5 ~, 7 ~ 6 ~>\").scale(\"G#4:major\").s(\"pulse\").lpf(2400).gain(0.2).during(\"14-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・ベース・リード揃って先取り） ----\n// 小節3→4（イントロ→Aメロ、次はG）：ベースはルートG、キーズはGのスタブを4拍目の裏に\nconst bassAntIntro = note(\"~ ~ ~ ~ ~ ~ ~ g1\").s(\"bass\").gain(0.3).during(\"3-4\")\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<G>\").voicing().s(\"keys\").gain(0.08).during(\"3-4\")\n// 小節7→8（Aメロ→Bメロ、次はEm）：ベースはルートE、キーズはEmのスタブ、リードはE（Emのルート）\nconst bassAntVerse = note(\"~ ~ ~ ~ ~ ~ ~ e1\").s(\"bass\").gain(0.3).during(\"7-8\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Em>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"G4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"7-8\")\n// 小節11→12（Bメロ→サビ、次はG）：ベースはルートG、キーズはGのスタブ、リードはD（Gの5度）\nconst bassAntChorus = note(\"~ ~ ~ ~ ~ ~ ~ g2\").s(\"bass\").gain(0.3).during(\"11-12\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<G>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"G4:major\").s(\"pulse\").lpf(2400).gain(0.18).during(\"11-12\")\n// 小節13→14（転調、次はG#）：ベースはルートG#、キーズはG#のスタブ、リードはD#（G#の5度）を先取り\nconst bassAnt = note(\"~ ~ ~ ~ ~ ~ ~ g#2\").s(\"bass\").gain(0.3).during(\"13-14\")\nconst keysAntMod = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<G#>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst leadPickup = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"G#4:major\").s(\"pulse\").lpf(2400).gain(0.2).during(\"13-14\")\n// 小節15→ループ頭（次はG）：ベースはルートG、キーズはGのスタブ、リードはD（Gの5度）\nconst bassAntLoop = note(\"~ ~ ~ ~ ~ ~ ~ g1\").s(\"bass\").gain(0.3).during(\"15-16\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<G>\").voicing().s(\"keys\").gain(0.08).during(\"15-16\")\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"G4:major\").s(\"pulse\").lpf(2400).gain(0.18).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"ネオン・シグナル\", bars: 16 }, {\n  keysIntro, keysVerse, keysPre, keysChorus, keysMod,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntMod, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus, bassMod,\n  bassAntIntro, bassAntVerse, bassAntChorus, bassAnt, bassAntLoop,\n  kickSoft, kickAnt,\n  0.35: { hats, snare, arpVerse },\n  0.6: { kickFull, snareGhost, openHat, arpChorus, arpMod },\n  0.8: { leadVerse, leadAntVerse, leadAntChorus, leadChorus, leadPickup, leadMod, leadAntLoop }\n})"
  },
  {
    "id": "hodokenai-asa",
    "name": "ほどけない朝",
    "album": "composed",
    "date": "2026-12-09",
    "bpm": 104,
    "bpmSource": "legacyCode setcpm",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "今日の曲（2026-12-09）。D major / BPM 104。順次下降のAメロから、III（F#）を効かせたサビへ開く16小節。食いは全セクションの切り替わりで、4拍目の裏にキーズ・ベース・リードが揃って次のコードを先取りする。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Gmaj7"
      ],
      [
        "F#m7"
      ],
      [
        "Em7"
      ],
      [
        "Dmaj7"
      ],
      [
        "Gmaj7"
      ],
      [
        "F#m7"
      ],
      [
        "Em7"
      ],
      [
        "Dmaj7"
      ],
      [
        "Bm7"
      ],
      [
        "F#m7"
      ],
      [
        "Gmaj7"
      ],
      [
        "A7"
      ],
      [
        "Dmaj7"
      ],
      [
        "F#"
      ],
      [
        "Bm7"
      ],
      [
        "Gmaj7"
      ]
    ],
    "legacyCode": "// 「ほどけない朝」 Key: D major / BPM: 104 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\nsetcpm(104 / 4)\n\n// ---- ドラム（裏打ち＋食いの土台） ----\n// 裏打ち：ハットは8分裏だけに置く。キックはサビ区間では小節末の裏拍（4拍目の裏）にも置く\nconst kickSoft = s(\"bd ~ ~ bd ~ ~ bd ~\").gain(0.5).during(\"4-12\")\nconst kickFull = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.7).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.45).during(\"8-16\")\nconst snareGhost = s(\"~ ~ ~ cp ~ ~ ~ ~\").gain(0.18).during(\"12-16\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.22).during(\"4-16\")\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.55).during(\"11-12\")\n\n// ---- ベース ----\nconst bassIntro = note(\"<g1 ~ e1 ~>\").s(\"bass\").gain(0.25).during(\"0-4\")\nconst bassVerse = note(\"<g1 f#1 e1 d1>\").s(\"bass\").gain(0.35).during(\"4-8\")\nconst bassPre = note(\"<b1 f#1 g1 a1>\").s(\"bass\").gain(0.4).during(\"8-12\")\nconst bassChorus = note(\"<d2 f#1 b1 g1>\").s(\"bass\").gain(0.45).duck(0.3).during(\"12-16\")\n\n// ---- コード（キーズ） ----\nconst keysIntro = chord(\"<Gmaj7 F#m7 Em7 Dmaj7>\").voicing().s(\"keys\").gain(0.07).room(0.35).during(\"0-4\")\nconst keysVerse = chord(\"<Gmaj7 F#m7 Em7 Dmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-8\")\nconst keysPre = chord(\"<Bm7 F#m7 Gmaj7 A7>\").voicing().s(\"keys\").gain(0.08).during(\"8-12\")\nconst keysChorus = chord(\"<Dmaj7 F# Bm7 Gmaj7>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-16\")\n\n// ---- アルペジオ ----\nconst arpVerse = n(\"0 2 1 3\").chord(\"<Gmaj7 F#m7 Em7 Dmaj7>\").voicing().s(\"gm_piano\").gain(0.14).during(\"0-8\")\nconst arpChorus = n(\"0 1 2 4 3 2\").chord(\"<Dmaj7 F# Bm7 Gmaj7>\").voicing().s(\"gm_piano\").gain(0.14).during(\"12-16\")\n\n// ---- リードメロディ（オリジナル） ----\n// Aメロ: 順次進行で静かに（スケール度数 / D major）\nconst leadVerse = n(\"2 3 4 3 2 ~ 1 ~\").scale(\"D4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"6-8\")\n// サビ: 跳躍で開くフック。F#（III）の小節はコードトーン F#・C# で受ける\nconst leadChorus = n(\"<7 ~ ~ ~, 9 ~ 6 ~, 5 4 5 ~, 3 ~ 5 ~>\").scale(\"D4:major\").s(\"pulse\").lpf(2400).gain(0.2).during(\"12-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・ベース・リード揃って先取り） ----\n// 小節3→4（イントロ→Aメロ、次はGmaj7）：ベースはルートG、キーズはGmaj7のスタブを4拍目の裏に\nconst bassAntIntro = note(\"~ ~ ~ ~ ~ ~ ~ g1\").s(\"bass\").gain(0.3).during(\"3-4\")\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Gmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\n// 小節7→8（Aメロ→Bメロ、次はBm7）：ベースはルートB、キーズはBm7のスタブ、リードはB（Bm7のルート）\nconst bassAntVerse = note(\"~ ~ ~ ~ ~ ~ ~ b1\").s(\"bass\").gain(0.3).during(\"7-8\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Bm7>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"D4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"7-8\")\n// 小節11→12（Bメロ→サビ、次はDmaj7）：ベースはルートD、キーズはDmaj7のスタブ、リードはD（Dmaj7のルート）を先取り\nconst bassAnt = note(\"~ ~ ~ ~ ~ ~ ~ d2\").s(\"bass\").gain(0.3).during(\"11-12\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dmaj7>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadPickup = n(\"~ ~ ~ ~ ~ ~ ~ 7\").scale(\"D4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"11-12\")\n// 小節15→ループ頭（サビ→イントロ、次はGmaj7）：ベースはルートG、キーズはGmaj7のスタブ、リードはB（Gmaj7の3度）\nconst bassAntLoop = note(\"~ ~ ~ ~ ~ ~ ~ g1\").s(\"bass\").gain(0.3).during(\"15-16\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Gmaj7>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"15-16\")\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"D4:major\").s(\"pulse\").lpf(2400).gain(0.18).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"ほどけない朝\", bars: 16 }, {\n  keysIntro, keysVerse, keysPre, keysChorus,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntLoop,\n  bassIntro, bassVerse, bassPre, bassChorus,\n  bassAntIntro, bassAntVerse, bassAnt, bassAntLoop,\n  kickSoft, kickAnt,\n  0.35: { hats, snare, arpVerse },\n  0.6: { kickFull, snareGhost, arpChorus },\n  0.8: { leadVerse, leadAntVerse, leadPickup, leadChorus, leadAntLoop }\n})"
  },
  {
    "id": "shiwaawase",
    "name": "しわあわせ",
    "album": "mimicopy",
    "date": null,
    "bpm": 80,
    "bpmSource": "preset",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ",
    "desc": "耳コピ1曲目。原曲：Vaundy『しわあわせ』（2021）。F major／BPM 80。Aメロは Am–Bb–F–C の素直なダイアトニック、サビの核は Dm–Db–Bb–C。Db（♭VI）は平行短調からの借用で、ベースの D→Db→Bb→C という半音下降が曲の顔。『Come on』のタグ Bb–F–A は副属和音 A が Dm を引く。食いは全セクションの切り替わりで、4拍目の裏にキーズ・ベース・リードが揃って次のコードを先取り。ハットは8分裏打ち。※公開コード譜からの再構成。BPMは80前後が妥当（ChordUの107表記は89小節・4分38秒と整合しないため不採用）。AメロのE表記は未確認のため採用せず。正確な小節数・拍子変化の位置は非公開のため16小節に再構成。メロディ・歌詞のコピーなし。",
    "originalTitle": "しわあわせ",
    "artist": "Vaundy",
    "keyLabel": "F major",
    "sections": "イントロ 1-4 ／ Aメロ 5-8 ／ Bメロ 9-12 ／ サビ 13-16",
    "bars": [
      [
        "F"
      ],
      [
        "Bb"
      ],
      [
        "F"
      ],
      [
        "F"
      ],
      [
        "Am"
      ],
      [
        "Bb"
      ],
      [
        "F"
      ],
      [
        "C"
      ],
      [
        "Dm"
      ],
      [
        "C"
      ],
      [
        "F"
      ],
      [
        "Dm"
      ],
      [
        "Dm"
      ],
      [
        "Db"
      ],
      [
        "Bb"
      ],
      [
        "C"
      ]
    ],
    "legacyCode": "// 「しわあわせ」（耳コピ / 原曲：Vaundy） Key: F major / BPM: 80 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15\n// Aメロの7小節目（バー6）は F→C の半小節ずつ（1小節2コード）\nsetcpm(80 / 4)\n\n// ---- ドラム（スローなバラード） ----\n// キックは控えめ。スネア／クラップは2・4拍。ハットは8分裏打ちだけに置く\nconst kickSoft = s(\"bd ~ ~ ~ ~ ~ bd ~\").gain(0.5).during(\"4-12\")\nconst kickChorus = s(\"bd ~ ~ bd ~ ~ bd ~\").gain(0.6).during(\"12-16\")\nconst snare = s(\"~ cp ~ cp\").gain(0.45).during(\"4-16\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.2).during(\"4-16\")\n\n// ---- ベース ----\n// 各セクションのルート。サビは D→Db→Bb→C の半音下降が曲の顔\nconst bassIntro = note(\"<f1 bb1 f1 f1>\").s(\"bass\").gain(0.25).during(\"0-4\")\nconst bassVerse = note(\"<a1 bb1>\").s(\"bass\").gain(0.35).during(\"4-6\")\nconst bassVerseHalf = note(\"f1 ~ ~ ~ c1 ~ ~ ~\").s(\"bass\").gain(0.35).during(\"6-7\")\nconst bassVerseEnd = note(\"<c1>\").s(\"bass\").gain(0.35).during(\"7-8\")\nconst bassPre = note(\"<d1 c1 f1 d1>\").s(\"bass\").gain(0.4).during(\"8-12\")\nconst bassChorus = note(\"<d2 db2 bb1 c2>\").s(\"bass\").gain(0.45).duck(0.3).during(\"12-16\")\n\n// ---- コード（キーズ） ----\nconst keysIntro = chord(\"<F Bb F F>\").voicing().s(\"keys\").gain(0.07).room(0.35).during(\"0-4\")\nconst keysVerse = chord(\"<Am Bb>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-6\")\n// Aメロ バー6は F→C の半小節ずつ\nconst keysVerseHalf = chord(\"F C\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerseEnd = chord(\"<C>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\nconst keysPre = chord(\"<Dm C F Dm>\").voicing().s(\"keys\").gain(0.08).during(\"8-12\")\n// サビ：Db は平行短調からの借用（♭VI）\nconst keysChorus = chord(\"<Dm Db Bb C>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-16\")\n\n// ---- アルペジオ ----\nconst arpIntro = n(\"0 1 2 3 2 1 0 2\").chord(\"<F Bb F F>\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-4\")\nconst arpVerse = n(\"0 1 2 3 2 1 0 2\").chord(\"<Am Bb>\").voicing().s(\"gm_piano\").gain(0.12).during(\"4-6\")\nconst arpVerseHalf = n(\"0 1 2 3 2 1 0 2\").chord(\"F C\").voicing().s(\"gm_piano\").gain(0.12).during(\"6-7\")\nconst arpVerseEnd = n(\"0 1 2 3 2 1 0 2\").chord(\"<C>\").voicing().s(\"gm_piano\").gain(0.12).during(\"7-8\")\nconst arpPre = n(\"0 1 2 3 2 1 0 2\").chord(\"<Dm C F Dm>\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-12\")\nconst arpChorus = n(\"0 1 2 4 3 2 1 3\").chord(\"<Dm Db Bb C>\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-16\")\n\n// ---- リード（F major スケール／サビは Db の色彩を意識した穏やかなライン） ----\n// Aメロ: 静かな順次進行\nconst leadVerse = n(\"3 2 1 2 3 ~ 5 ~\").scale(\"F4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"6-8\")\n// サビ: DmはD・C、Dbの小節はコードトーンのFで受け、Bb→Cへ穏やかに開く\nconst leadChorus = n(\"<6 ~ 5 ~, 8 ~ 1 ~, 4 ~ 5 ~, 5 ~ 3 ~>\").scale(\"F4:major\").s(\"pulse\").lpf(2400).gain(0.2).during(\"12-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・ベース・リード揃って先取り） ----\n// 小節3→4（イントロ→Aメロ、次はAm）：ベースはルートA、キーズはAmのスタブ、リードはA（Amのルート）\nconst bassAntIntro = note(\"~ ~ ~ ~ ~ ~ ~ a1\").s(\"bass\").gain(0.3).during(\"3-4\")\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Am>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"F4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"3-4\")\n// 小節7→8（Aメロ→Bメロ、次はDm）：ベースはルートD、キーズはDmのスタブ、リードはD（Dmのルート）\nconst bassAntVerse = note(\"~ ~ ~ ~ ~ ~ ~ d1\").s(\"bass\").gain(0.3).during(\"7-8\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dm>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"F4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"7-8\")\n// 小節11→12（Bメロ→サビ、次はDm）：ベースはルートD、キーズはDmのスタブ、リードはA（Dmの5度）を先取り\nconst bassAnt = note(\"~ ~ ~ ~ ~ ~ ~ d2\").s(\"bass\").gain(0.3).during(\"11-12\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dm>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadPickup = n(\"~ ~ ~ ~ ~ ~ ~ 2\").scale(\"F4:major\").s(\"pulse\").lpf(1800).gain(0.16).during(\"11-12\")\n// 小節15→ループ頭（次はF）：ベースはルートF、キーズはFのスタブ、リードはC（Fの5度）\nconst bassAntLoop = note(\"~ ~ ~ ~ ~ ~ ~ f1\").s(\"bass\").gain(0.3).during(\"15-16\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<F>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"15-16\")\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"F4:major\").s(\"pulse\").lpf(2400).gain(0.18).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"しわあわせ\", bars: 16 }, {\n  keysIntro, keysVerse, keysVerseHalf, keysVerseEnd, keysPre, keysChorus,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntLoop,\n  bassIntro, bassVerse, bassVerseHalf, bassVerseEnd, bassPre, bassChorus,\n  bassAntIntro, bassAntVerse, bassAnt, bassAntLoop,\n  kickSoft,\n  0.35: { hats, snare, arpIntro, arpVerse, arpVerseHalf, arpVerseEnd },\n  0.6: { kickChorus, arpPre, arpChorus },\n  0.8: { leadVerse, leadAntIntro, leadAntVerse, leadPickup, leadChorus, leadAntLoop }\n})"
  },
  {
    "id": "blue-amber",
    "name": "ブルーアンバー",
    "album": "mimicopy",
    "date": null,
    "bpm": 77,
    "bpmSource": "preset",
    "intensity": 0.85,
    "roman": "イントロ–Aメロ–Bメロ–サビ（半音転調）",
    "desc": "耳コピ2曲目。原曲：back number『ブルーアンバー』（ドラマ『あなたを奪ったその日から』主題歌）。D minor／BPM 77。イントロは公開コード譜の Gm7→C→Gm7→Dm→C→Bbmaj7→Dm→F、Cadd9–F のループに Bm7♭5・C#dim・A7 の経過コードが入る。サビ終盤は半音上の D# minor へ転調（D#m–G#m–C#sus2–F#）。食いは全セクションの切り替わりと転調前で、4拍目の裏にキーズ・ベース・リードが揃って次のコードを先取り。ハットは8分裏打ち。※公開コード譜・分析記事からの再構成。Mazmazikaの154 BPM表記は倍テンポ換算のため77を採用。メロディ・歌詞のコピーなし。",
    "originalTitle": "ブルーアンバー",
    "artist": "back number",
    "keyLabel": "D minor",
    "sections": "イントロ 1-4 ／ Aメロ 5-8 ／ Bメロ 9-12 ／ サビ 13-16",
    "bars": [
      [
        "Gm7"
      ],
      [
        "Gm7"
      ],
      [
        "C"
      ],
      [
        "Dm"
      ],
      [
        "Dm"
      ],
      [
        "Cadd9"
      ],
      [
        "Dm"
      ],
      [
        "Cadd9"
      ],
      [
        "Dm"
      ],
      [
        "Cadd9"
      ],
      [
        "Bbmaj7"
      ],
      [
        "C#dim"
      ],
      [
        "Dm"
      ],
      [
        "Cadd9"
      ],
      [
        "D#m"
      ],
      [
        "C#sus2"
      ]
    ],
    "legacyCode": "// 「ブルーアンバー」（耳コピ / 原曲：back number） Key: D minor / BPM: 77 / 16 bars\n// 構成: イントロ 0-3 | Aメロ 4-7 | Bメロ 8-11 | サビ 12-15（14-15は半音上のD# minorへ転調）\n// Aメロ以降は1小節2コード（半小節ずつ）。スラッシュコードは使わない\nsetcpm(77 / 4)\n\n// ---- ドラム（スローなバラード） ----\n// キックは控えめ（1拍目と4拍目の裏）。スネアはAメロ以降ハーフタイム（3拍目）、サビは2・4拍。ハットは8分裏打ちだけに置く\nconst kickSoft = s(\"bd ~ ~ ~ ~ ~ bd ~\").gain(0.55).during(\"4-12\")\nconst kickFull = s(\"bd ~ bd ~ bd ~ bd bd\").gain(0.7).during(\"12-16\")\nconst snareHalf = s(\"~ ~ ~ ~ cp ~ ~ ~\").gain(0.5).during(\"4-12\")\nconst snare = s(\"~ ~ cp ~ ~ ~ cp ~\").gain(0.5).during(\"12-16\")\nconst clapOff = s(\"~ ~ ~ cp ~ ~ ~ cp\").gain(0.28).during(\"12-16\")\nconst hats = s(\"~ hh ~ hh ~ hh ~ hh\").gain(0.18).during(\"0-16\")\nconst openHat = s(\"~ ~ ~ oh ~ ~ ~ ~\").gain(0.14).during(\"12-16\")\n// 食いの土台：サビ頭へ向けて小節11の4拍目の裏にキックを1発\nconst kickAnt = s(\"~ ~ ~ ~ ~ ~ ~ bd\").gain(0.55).during(\"11-12\")\n\n// ---- ベース ----\n// 各小節の2コードに合わせて半小節ずつルートを弾く（1小節ごとに分けて during も1小節ずつ）\nconst bassIntro1 = note(\"g1 c1\").s(\"bass\").gain(0.3).during(\"0-1\")\nconst bassIntro2 = note(\"g1 d1\").s(\"bass\").gain(0.3).during(\"1-2\")\nconst bassIntro3 = note(\"c1 bb1\").s(\"bass\").gain(0.3).during(\"2-3\")\nconst bassIntro4 = note(\"d1 f1\").s(\"bass\").gain(0.3).during(\"3-4\")\nconst bassVerse1 = note(\"d1 g1\").s(\"bass\").gain(0.35).during(\"4-5\")\nconst bassVerse2 = note(\"c1 f1\").s(\"bass\").gain(0.35).during(\"5-6\")\nconst bassVerse3 = note(\"d1 b1\").s(\"bass\").gain(0.35).during(\"6-7\")\nconst bassVerse4 = note(\"c1 f1\").s(\"bass\").gain(0.35).during(\"7-8\")\nconst bassPre1 = note(\"d1 g1\").s(\"bass\").gain(0.4).during(\"8-9\")\nconst bassPre2 = note(\"c1 a1\").s(\"bass\").gain(0.4).during(\"9-10\")\nconst bassPre3 = note(\"bb1 c1\").s(\"bass\").gain(0.4).during(\"10-11\")\nconst bassPre4 = note(\"c#1 a1\").s(\"bass\").gain(0.4).during(\"11-12\")\nconst bassChorus1 = note(\"d2 g1\").s(\"bass\").gain(0.45).duck(0.3).during(\"12-13\")\nconst bassChorus2 = note(\"c2 f1\").s(\"bass\").gain(0.45).duck(0.3).during(\"13-14\")\nconst bassChorus3 = note(\"d#2 g#1\").s(\"bass\").gain(0.45).duck(0.3).during(\"14-15\")\nconst bassChorus4 = note(\"c#2 f#1\").s(\"bass\").gain(0.45).duck(0.3).during(\"15-16\")\n\n// ---- コード（キーズ） ----\n// 1小節2コード（半小節ずつ）。各小節を chord(\"Gm7 C\") のようにスペース区切りで書き、duringを1小節ずつ分ける\n// イントロは Mazmazika の冒頭シーケンス Gm7→C→Gm7→Dm→C→Bbmaj7→Dm→F（F/C は F に置き換え）\nconst keysIntro1 = chord(\"Gm7 C\").voicing().s(\"keys\").gain(0.07).room(0.35).during(\"0-1\")\nconst keysIntro2 = chord(\"Gm7 Dm\").voicing().s(\"keys\").gain(0.07).room(0.35).during(\"1-2\")\nconst keysIntro3 = chord(\"C Bbmaj7\").voicing().s(\"keys\").gain(0.07).room(0.35).during(\"2-3\")\nconst keysIntro4 = chord(\"Dm F\").voicing().s(\"keys\").gain(0.07).room(0.35).during(\"3-4\")\n// Aメロ：6小節目後半の Bm7b5 はハーフディミニッシュの経過コード\nconst keysVerse1 = chord(\"Dm Gm\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"4-5\")\nconst keysVerse2 = chord(\"Cadd9 F\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"5-6\")\nconst keysVerse3 = chord(\"Dm Bm7b5\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"6-7\")\nconst keysVerse4 = chord(\"Cadd9 F\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"7-8\")\n// Bメロ：C#dim→A7 でサビの Dm へ半音アプローチ\nconst keysPre1 = chord(\"Dm Gm7\").voicing().s(\"keys\").gain(0.08).during(\"8-9\")\nconst keysPre2 = chord(\"Cadd9 A7\").voicing().s(\"keys\").gain(0.08).during(\"9-10\")\nconst keysPre3 = chord(\"Bbmaj7 C\").voicing().s(\"keys\").gain(0.08).during(\"10-11\")\nconst keysPre4 = chord(\"C#dim A7\").voicing().s(\"keys\").gain(0.08).during(\"11-12\")\n// サビ：14–15小節は半音上の D# minor へ転調\nconst keysChorus1 = chord(\"Dm Gm\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"12-13\")\nconst keysChorus2 = chord(\"Cadd9 F\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst keysChorus3 = chord(\"D#m G#m\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"14-15\")\nconst keysChorus4 = chord(\"C#sus2 F#\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"15-16\")\n\n// ---- アルペジオ（コードと同じ半小節で追随） ----\nconst arpIntro1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Gm7 C\").voicing().s(\"gm_piano\").gain(0.12).during(\"0-1\")\nconst arpIntro2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Gm7 Dm\").voicing().s(\"gm_piano\").gain(0.12).during(\"1-2\")\nconst arpIntro3 = n(\"0 1 2 3 2 1 0 2\").chord(\"C Bbmaj7\").voicing().s(\"gm_piano\").gain(0.12).during(\"2-3\")\nconst arpIntro4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dm F\").voicing().s(\"gm_piano\").gain(0.12).during(\"3-4\")\nconst arpVerse1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dm Gm\").voicing().s(\"gm_piano\").gain(0.12).during(\"4-5\")\nconst arpVerse2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Cadd9 F\").voicing().s(\"gm_piano\").gain(0.12).during(\"5-6\")\nconst arpVerse3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dm Bm7b5\").voicing().s(\"gm_piano\").gain(0.12).during(\"6-7\")\nconst arpVerse4 = n(\"0 1 2 3 2 1 0 2\").chord(\"Cadd9 F\").voicing().s(\"gm_piano\").gain(0.12).during(\"7-8\")\nconst arpPre1 = n(\"0 1 2 3 2 1 0 2\").chord(\"Dm Gm7\").voicing().s(\"gm_piano\").gain(0.12).during(\"8-9\")\nconst arpPre2 = n(\"0 1 2 3 2 1 0 2\").chord(\"Cadd9 A7\").voicing().s(\"gm_piano\").gain(0.12).during(\"9-10\")\nconst arpPre3 = n(\"0 1 2 3 2 1 0 2\").chord(\"Bbmaj7 C\").voicing().s(\"gm_piano\").gain(0.12).during(\"10-11\")\nconst arpPre4 = n(\"0 1 2 3 2 1 0 2\").chord(\"C#dim A7\").voicing().s(\"gm_piano\").gain(0.12).during(\"11-12\")\nconst arpChorus1 = n(\"0 1 2 4 3 2 1 3\").chord(\"Dm Gm\").voicing().s(\"gm_piano\").gain(0.12).during(\"12-13\")\nconst arpChorus2 = n(\"0 1 2 4 3 2 1 3\").chord(\"Cadd9 F\").voicing().s(\"gm_piano\").gain(0.12).during(\"13-14\")\nconst arpChorus3 = n(\"0 1 2 4 3 2 1 3\").chord(\"D#m G#m\").voicing().s(\"gm_piano\").gain(0.12).during(\"14-15\")\nconst arpChorus4 = n(\"0 1 2 4 3 2 1 3\").chord(\"C#sus2 F#\").voicing().s(\"gm_piano\").gain(0.12).during(\"15-16\")\n\n// ---- リード（D minor スケール／保留音中心のゆったりしたライン。メロディは新規作曲） ----\n// Aメロ: F→E→D の順次下降で静かに\nconst leadVerse = n(\"<2 ~ ~ 1 ~ 0 ~ ~, 1 ~ ~ 2 ~ ~ ~ ~>\").scale(\"D4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"6-8\")\n// サビ: 最高音 Bb（5度）への跳躍で開く。Bb→A は F の上での 4-3 の解決\nconst leadChorus = n(\"<5 ~ ~ 4 ~ ~ ~ ~, 6 ~ 5 ~ 4 ~ 3 ~>\").scale(\"D4:minor\").s(\"pulse\").lpf(2400).gain(0.2).during(\"12-14\")\n// 転調後: 半音上がってさらに開く\nconst leadMod = n(\"<5 ~ ~ 4 ~ ~ ~ ~, 7 ~ 6 ~ 5 ~ 4 ~>\").scale(\"D#4:minor\").s(\"pulse\").lpf(2400).gain(0.2).during(\"14-16\")\n\n// ---- 食い（4拍目の裏で次小節のコードを、コード・ベース・リード揃って先取り） ----\n// 小節3→4（イントロ→Aメロ、次はDm）：ベースはルートD、キーズはDmのスタブ、リードはA（Dmの5度）\nconst bassAntIntro = note(\"~ ~ ~ ~ ~ ~ ~ d1\").s(\"bass\").gain(0.3).during(\"3-4\")\nconst keysAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dm>\").voicing().s(\"keys\").gain(0.08).room(0.3).during(\"3-4\")\nconst leadAntIntro = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"D4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"3-4\")\n// 小節7→8（Aメロ→Bメロ、次はDm）：ベースはルートD、キーズはDmのスタブ、リードはA（Dmの5度）\nconst bassAntVerse = note(\"~ ~ ~ ~ ~ ~ ~ d1\").s(\"bass\").gain(0.3).during(\"7-8\")\nconst keysAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dm>\").voicing().s(\"keys\").gain(0.08).during(\"7-8\")\nconst leadAntVerse = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"D4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"7-8\")\n// 小節11→12（Bメロ→サビ、次はDm）：ベースはルートD、キーズはDmのスタブ、リードはA（Dmの5度）を先取り\nconst bassAnt = note(\"~ ~ ~ ~ ~ ~ ~ d2\").s(\"bass\").gain(0.3).during(\"11-12\")\nconst keysAntChorus = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Dm>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"11-12\")\nconst leadPickup = n(\"~ ~ ~ ~ ~ ~ ~ 4\").scale(\"D4:minor\").s(\"pulse\").lpf(1800).gain(0.16).during(\"11-12\")\n// 小節13→14（転調、次はD#m）：ベースはルートD#、キーズはD#mのスタブ、リードはD#（ルート）を先取り\nconst bassAntMod = note(\"~ ~ ~ ~ ~ ~ ~ d#2\").s(\"bass\").gain(0.3).during(\"13-14\")\nconst keysAntMod = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<D#m>\").voicing().s(\"keys\").gain(0.09).room(0.25).during(\"13-14\")\nconst leadPickupMod = n(\"~ ~ ~ ~ ~ ~ ~ 0\").scale(\"D#4:minor\").s(\"pulse\").lpf(2400).gain(0.2).during(\"13-14\")\n// 小節15→ループ頭（次はGm7）：ベースはルートG、キーズはGm7のスタブ、リードはBb（Gm7の3度）\nconst bassAntLoop = note(\"~ ~ ~ ~ ~ ~ ~ g1\").s(\"bass\").gain(0.3).during(\"15-16\")\nconst keysAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 0\").chord(\"<Gm7>\").voicing().s(\"keys\").gain(0.08).room(0.35).during(\"15-16\")\nconst leadAntLoop = n(\"~ ~ ~ ~ ~ ~ ~ 5\").scale(\"D4:minor\").s(\"pulse\").lpf(2400).gain(0.18).during(\"15-16\")\n\n// ---- 曲の組み立て（intensity でレイヤーを出し入れ） ----\nsong({ title: \"ブルーアンバー\", bars: 16 }, {\n  keysIntro1, keysIntro2, keysIntro3, keysIntro4, keysVerse1, keysVerse2, keysVerse3, keysVerse4, keysPre1, keysPre2, keysPre3, keysPre4, keysChorus1, keysChorus2, keysChorus3, keysChorus4,\n  keysAntIntro, keysAntVerse, keysAntChorus, keysAntMod, keysAntLoop,\n  bassIntro1, bassIntro2, bassIntro3, bassIntro4, bassVerse1, bassVerse2, bassVerse3, bassVerse4, bassPre1, bassPre2, bassPre3, bassPre4, bassChorus1, bassChorus2, bassChorus3, bassChorus4,\n  bassAntIntro, bassAntVerse, bassAnt, bassAntMod, bassAntLoop,\n  kickSoft, kickAnt, hats, arpIntro1, arpIntro2, arpIntro3, arpIntro4,\n  0.35: { snareHalf, arpVerse1, arpVerse2, arpVerse3, arpVerse4 },\n  0.6: { kickFull, snare, clapOff, openHat, arpPre1, arpPre2, arpPre3, arpPre4, arpChorus1, arpChorus2, arpChorus3, arpChorus4 },\n  0.8: { leadVerse, leadAntIntro, leadAntVerse, leadPickup, leadChorus, leadPickupMod, leadMod, leadAntLoop }\n})"
  },
  {
    "id": "odo",
    "name": "王道進行",
    "album": "study",
    "date": null,
    "bpm": 104,
    "bpmSource": "default (Space pop style)",
    "intensity": null,
    "roman": "IV–V–iii–vi",
    "desc": "J-POPの王道。明るくて少し切ない、国民的進行。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "F"
      ],
      [
        "G"
      ],
      [
        "Em"
      ],
      [
        "Am"
      ]
    ],
    "legacyCode": null
  },
  {
    "id": "canon",
    "name": "カノン進行",
    "album": "study",
    "date": null,
    "bpm": 104,
    "bpmSource": "default (Space pop style)",
    "intensity": null,
    "roman": "I–V–vi–iii–IV–I–IV–V",
    "desc": "パッヘルベルのカノン。8小節をゆるやかに下っていく。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "C"
      ],
      [
        "G"
      ],
      [
        "Am"
      ],
      [
        "Em"
      ],
      [
        "F"
      ],
      [
        "C"
      ],
      [
        "F"
      ],
      [
        "G"
      ]
    ],
    "legacyCode": null
  },
  {
    "id": "pop4",
    "name": "I–V–vi–IV（ポップ定番）",
    "album": "study",
    "date": null,
    "bpm": 104,
    "bpmSource": "default (Space pop style)",
    "intensity": null,
    "roman": "I–V–vi–IV",
    "desc": "洋楽ポップの黄金パターン。ループが気持ちいい。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "C"
      ],
      [
        "G"
      ],
      [
        "Am"
      ],
      [
        "F"
      ]
    ],
    "legacyCode": null
  },
  {
    "id": "jttou",
    "name": "Just the Two of Us 進行",
    "album": "study",
    "date": null,
    "bpm": 104,
    "bpmSource": "default (Space pop style)",
    "intensity": null,
    "roman": "Imaj7–VII7–vi7…",
    "desc": "都会的でおしゃれ。7thコードの滑らかさが命。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Cmaj7"
      ],
      [
        "B7"
      ],
      [
        "Em7"
      ],
      [
        "Dm7"
      ],
      [
        "G7"
      ],
      [
        "Cmaj7"
      ],
      [
        "B7"
      ],
      [
        "Em7"
      ]
    ],
    "legacyCode": null
  },
  {
    "id": "komuro",
    "name": "小室進行",
    "album": "study",
    "date": null,
    "bpm": 104,
    "bpmSource": "default (Space pop style)",
    "intensity": null,
    "roman": "vi–IV–V–I",
    "desc": "90年代を席巻した疾走感のあるマイナー進行。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Am"
      ],
      [
        "F"
      ],
      [
        "G"
      ],
      [
        "C"
      ]
    ],
    "legacyCode": null
  },
  {
    "id": "marusa",
    "name": "丸サ進行",
    "album": "study",
    "date": null,
    "bpm": 104,
    "bpmSource": "default (Space pop style)",
    "intensity": null,
    "roman": "IVmaj7–iii7–ii7–Imaj7",
    "desc": "椎名林檎『丸の内サディスティック』で有名な、滑らかに下降する進行。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Fmaj7"
      ],
      [
        "Em7"
      ],
      [
        "Dm7"
      ],
      [
        "Cmaj7"
      ]
    ],
    "legacyCode": null
  },
  {
    "id": "minor-loop",
    "name": "切ないマイナー・ループ",
    "album": "study",
    "date": null,
    "bpm": 104,
    "bpmSource": "default (Space pop style)",
    "intensity": null,
    "roman": "i–VI–III–VII",
    "desc": "マイナーキー定番。lo-fiとの相性が抜群。",
    "originalTitle": null,
    "artist": null,
    "keyLabel": null,
    "sections": null,
    "bars": [
      [
        "Am"
      ],
      [
        "F"
      ],
      [
        "C"
      ],
      [
        "G"
      ]
    ],
    "legacyCode": null
  }
];
