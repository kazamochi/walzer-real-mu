// 食い判別-mu: 原曲でコードチェンジが小節頭より前に起きているか判別する
//
// 背景（2026-12-16）: 以前は伴奏パターンとして全小節に食い（4拍目末尾で
// 次コード先取り）を強制適用し、表示も全小節に出していた。mochi指摘:
// 「今まで読み込んだ曲全部食いが入ってるけどうそだよねこれ」
// 「いや、食ってるのを判別しなきゃ」。
//
// 手法: クロマ特徴（analyze-mu.js chromagram、hop約46ms）でフレームごとに
// 「前のコード」と「次の小節頭コード」のテンプレート照合スコア差を取り、
// 小節境界±0.75拍の窓で差が負→正に転じる時刻（コード変化時刻）を推定する。
// 変化が境界より前なら、その前倒し量（拍）を食いとして報告する。
// BTCのフレーム列は9フレーム平滑化（約0.84秒）で変化時刻がぼやけるため、
// 時刻推定にはクロマ側を使う。コード自体はBTC/自前解析の結果を使う。
//
// 限界:
//  - BPM推定・拍位置（曲頭＝1小節頭の前提）がずれると判別も崩れる。
//    ずれ調整（offset）で表示を合わせても、判別は解析時のグリッド基準。
//  - 同じコードが続く小節境界では変化が無いため判別できない（"same"）。
//  - コード解析自体が外れている境界では判別も当てにならない。
//  - 残響・持続音で変化がなだらかな曲では変化時刻が後ろに寄りやすい。
import { chromagram, chordScores } from "./analyze-mu.js";

// 表示用コード名 → テンプレート照合できる名前に寄せる
export function toTemplateChord(name) {
  const s = String(name ?? "").split("/")[0].trim();
  const m = s.match(/^([A-G](?:#|b)?)(.*)$/);
  if (!m) return null;
  const root = m[1].replace("Db", "C#").replace("Eb", "D#").replace("Gb", "F#")
    .replace("Ab", "G#").replace("Bb", "A#");
  const q = m[2].replace(/\([^)]*\)/g, "");
  if (/^m(?!aj)/.test(q)) return root + (/(7|9|11)/.test(q) ? "m7" : "m");
  if (/maj7|maj9|M7/.test(q)) return root + "maj7";
  if (/(^|[^a-z])7|9|11|13/.test(q)) return root + "7";
  return root;
}

// samples: mono, sr: サンプルレート, bars: [[コード,...],...], bpm
// 戻り値: 小節ごとの判別結果配列（bars と同じ長さ。最後の小節は次が無いので null）
//   { status: "kui"|"none"|"same"|"unknown",
//     advanceBeats: 前倒し量（拍、kui時のみ意味あり）,
//     changeBeat: 小節内の変化位置（拍、4=小節頭ちょうど）,
//     confidence: スコア差の大きさ（目安） }
export function detectKui(samples, sr, bars, bpm, opts = {}) {
  const threshold = opts.thresholdBeats ?? 0.15; // これ以上前倒しなら食い
  const windowBeats = opts.windowBeats ?? 0.75;
  const { frames, hopSec } = chromagram(samples, sr);
  const spb = 60 / bpm;
  const barSec = spb * 4;
  // フレーム中心時刻（窓4096の中心 ≒ 開始+2048サンプル）
  const frameTime = (i) => i * hopSec + 2048 / sr;

  // コード名ごとのフレーム別スコアをキャッシュ
  const scoreCache = new Map();
  const scoresFor = (name) => {
    const tname = toTemplateChord(name);
    if (!tname) return null;
    if (!scoreCache.has(tname)) {
      const arr = new Float32Array(frames.length);
      for (let i = 0; i < frames.length; i++) {
        const bassPc = frames[i].bass.indexOf(Math.max(...frames[i].bass));
        const found = chordScores(frames[i].c, bassPc).find((s) => s.name === tname);
        arr[i] = found ? found.score : 0;
      }
      scoreCache.set(tname, arr);
    }
    return scoreCache.get(tname);
  };

  const results = [];
  for (let b = 0; b < bars.length; b++) {
    if (b >= bars.length - 1) { results.push(null); continue; }
    const prevName = bars[b][bars[b].length - 1];
    const nextName = bars[b + 1][0];
    if (toTemplateChord(prevName) === toTemplateChord(nextName)) {
      results.push({ status: "same", advanceBeats: 0, changeBeat: 4, confidence: 0 });
      continue;
    }
    const prevScores = scoresFor(prevName);
    const nextScores = scoresFor(nextName);
    if (!prevScores || !nextScores) {
      results.push({ status: "unknown", advanceBeats: 0, changeBeat: 4, confidence: 0 });
      continue;
    }
    const boundary = (b + 1) * barSec;
    const t0 = boundary - windowBeats * spb;
    const t1 = boundary + windowBeats * spb;
    const i0 = Math.max(0, Math.floor((t0 - 2048 / sr) / hopSec));
    const i1 = Math.min(frames.length - 1, Math.ceil((t1 - 2048 / sr) / hopSec));
    // スコア差（次-前）を3フレーム移動平均で平滑化
    const diff = [];
    for (let i = i0; i <= i1; i++) {
      let s = 0, n = 0;
      for (let j = Math.max(i0, i - 1); j <= Math.min(i1, i + 1); j++) {
        s += nextScores[j] - prevScores[j]; n++;
      }
      diff.push({ t: frameTime(i), d: s / n });
    }
    if (diff.length < 3) {
      results.push({ status: "unknown", advanceBeats: 0, changeBeat: 4, confidence: 0 });
      continue;
    }
    // 負→正の交差で、その後も正が続く（2フレーム以上）ものを探す。
    // 複数あれば境界に最も近いものを採用。
    let cross = null;
    for (let k = 1; k < diff.length; k++) {
      if (diff[k - 1].d < 0 && diff[k].d >= 0) {
        const stays = diff.slice(k, k + 3).filter((x) => x.d >= 0).length >= 2;
        if (!stays) continue;
        const { t: ta, d: da } = diff[k - 1];
        const { t: tb, d: db } = diff[k];
        const tc = db === da ? tb : ta + (tb - ta) * (-da / (db - da));
        if (!cross || Math.abs(tc - boundary) < Math.abs(cross - boundary)) cross = tc;
      }
    }
    const conf = Math.max(...diff.map((x) => Math.abs(x.d)));
    if (cross === null) {
      // 窓の最初から次コード優位＝窓より前に変化（大きな食いか、解析のずれ）
      if (diff[0].d > 0 && diff[diff.length - 1].d > 0) {
        results.push({
          status: "kui", advanceBeats: windowBeats, changeBeat: 4 - windowBeats,
          confidence: conf, capped: true,
        });
      } else {
        results.push({ status: "unknown", advanceBeats: 0, changeBeat: 4, confidence: conf });
      }
      continue;
    }
    const advanceBeats = (boundary - cross) / spb;
    results.push({
      status: advanceBeats >= threshold ? "kui" : "none",
      advanceBeats,
      changeBeat: 4 - advanceBeats,
      confidence: conf,
    });
  }
  return results;
}

// 判別結果の要約文（画面表示用）
export function kuiSummary(kui) {
  if (!kui) return "";
  const counts = { kui: 0, none: 0, same: 0, unknown: 0 };
  for (const k of kui) if (k) counts[k.status]++;
  const total = counts.kui + counts.none + counts.same + counts.unknown;
  if (!total) return "";
  return `食い判別: ${total}境界中 食いあり${counts.kui} / なし${counts.none}` +
    (counts.same ? ` / 同一コード${counts.same}` : "") +
    (counts.unknown ? ` / 不明${counts.unknown}` : "");
}
