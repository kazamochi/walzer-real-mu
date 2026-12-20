// アレンジ補助（DAW化 2026-12-19）-mu
// セクションラベル（Intro/Aメロ/サビ等）・カウントイン拍・WAV描画計画の
// 純粋ロジック（DOMなし、テスト可能）。
// セクションは小節ごとの配列（ラベル文字列 or null）。小節の挿入・複製・
// 削除・移動・範囲コピペに追従させる（メロディと同じ考え方）。

export const SECTION_MAX_CHARS = 24;

// 不正・空白を null に寄せ、barCount 長へ揃えた新しい配列を返す
export function normalizeSections(input, barCount) {
  const n = Math.max(0, Math.floor(Number(barCount)) || 0);
  const out = Array.from({ length: n }, () => null);
  if (!Array.isArray(input)) return out;
  for (let i = 0; i < Math.min(n, input.length); i++) {
    const s = String(input[i] ?? "").trim().slice(0, SECTION_MAX_CHARS);
    out[i] = s || null;
  }
  return out;
}

export function setSection(sections, bar, label, barCount) {
  const out = normalizeSections(sections, barCount);
  if (!Number.isInteger(bar) || bar < 0 || bar >= out.length)
    throw new Error(`小節番号が範囲外です: ${bar}`);
  const s = String(label ?? "").trim().slice(0, SECTION_MAX_CHARS);
  out[bar] = s || null;
  return out;
}

// セクション開始位置の一覧 [{bar, label}]（ジャンプUI・MIDIマーカー用）
export function sectionList(sections, barCount) {
  return normalizeSections(sections, barCount)
    .map((label, bar) => (label ? { bar, label } : null))
    .filter(Boolean);
}

// 範囲コピー用: start〜end のラベルを相対位置のまま返す
export function copySectionRange(sections, start, end, barCount) {
  const [a, b] = start <= end ? [start, end] : [end, start];
  return normalizeSections(sections, barCount).slice(a, b + 1);
}

// 小節構造の編集にセクションを追従させる（edit-mu.js applyEdit と同じ op）。
// 複製した小節にはラベルを付けない（セクション開始が二重にならないように）。
// 貼り付けはコピー元のラベルをそのまま持ってくる。
export function shiftSectionsForEdit(sections, op, barCountAfter, pasteSections = []) {
  const cur = normalizeSections(sections, Math.max(barCountAfter, Array.isArray(sections) ? sections.length : 0));
  let out;
  switch (op?.type) {
    case "insertBar":
      out = [...cur.slice(0, op.index), null, ...cur.slice(op.index)];
      break;
    case "duplicateBar":
      out = [...cur.slice(0, op.bar + 1), null, ...cur.slice(op.bar + 1)];
      break;
    case "deleteBar":
      out = cur.filter((_, i) => i !== op.bar);
      break;
    case "deleteRange": {
      const [a, b] = op.start <= op.end ? [op.start, op.end] : [op.end, op.start];
      out = cur.filter((_, i) => i < a || i > b);
      break;
    }
    case "pasteBars": {
      const pasted = normalizeSections(pasteSections, op.bars.length);
      out = [...cur.slice(0, op.index), ...pasted, ...cur.slice(op.index)];
      break;
    }
    case "moveBar": {
      out = [...cur];
      const [moved] = out.splice(op.from, 1);
      out.splice(op.to, 0, moved);
      break;
    }
    default: // setChord / transpose 等は位置が変わらない
      out = cur;
  }
  return normalizeSections(out, barCountAfter);
}

// ---------- カウントイン／メトロノーム ----------
// カウントインのクリック拍（小節単位の相対拍）。1小節=4拍、頭だけアクセント。
export function countInClicks(countInBars) {
  const bars = Math.max(0, Math.min(2, Math.floor(Number(countInBars)) || 0));
  const clicks = [];
  for (let b = 0; b < bars; b++)
    for (let beat = 0; beat < 4; beat++)
      clicks.push({ beat: b * 4 + beat, accent: beat === 0 });
  return clicks;
}

// ---------- WAV書き出し計画 ----------
// 簡易シンセを OfflineAudioContext で描画する計画。長すぎる曲で
// ブラウザを固めないよう上限を設け、超えたら例外（理由を画面に出す）。
export const WAV_MAX_SEC = 600; // 10分
export function wavRenderPlan({ barCount, bpm, loops = 1, tailSec = 2, sampleRate = 44100 }) {
  const bars = Math.floor(Number(barCount));
  const b = Number(bpm);
  const lp = Math.max(1, Math.min(4, Math.floor(Number(loops)) || 1));
  if (!Number.isFinite(bars) || bars < 1) throw new Error(`小節数が不正です: ${barCount}`);
  if (!Number.isFinite(b) || b < 40 || b > 240) throw new Error(`BPMが不正です: ${bpm}`);
  const secPerBar = (60 / b) * 4;
  const musicSec = secPerBar * bars * lp;
  const durationSec = musicSec + Math.max(0, Number(tailSec) || 0);
  if (durationSec > WAV_MAX_SEC)
    throw new Error(
      `WAV書き出しは${WAV_MAX_SEC / 60}分までです（この曲は${lp}ループで約${Math.round(durationSec)}秒）。`
      + "ループ数を減らすか、MIDI書き出しを使ってください。");
  return {
    loops: lp, secPerBar, musicSec, durationSec,
    frames: Math.ceil(durationSec * sampleRate),
    approxBytes: 44 + Math.ceil(durationSec * sampleRate) * 2 * 2, // 16bitステレオ
  };
}

// ---------- A-Bループ範囲（2026-12-20） ----------
// start〜end（両端含む、0始まり）を繰り返す範囲。簡易シンセ再生と
// 伴奏WAV書き出しに反映される（本物エンジン／事前描画mp3には未反映）。
export function normalizeLoopRange(input, barCount) {
  const n = Math.max(1, Math.floor(Number(barCount)) || 1);
  if (!input || typeof input !== "object")
    return { enabled: false, start: 0, end: n - 1 };
  const clampBar = (v, dflt) => {
    const x = Math.floor(Number(v));
    return Number.isFinite(x) ? Math.max(0, Math.min(n - 1, x)) : dflt;
  };
  let start = clampBar(input.start, 0);
  let end = clampBar(input.end, n - 1);
  if (start > end) [start, end] = [end, start];
  return { enabled: !!input.enabled, start, end };
}
// ループ1周分の小節数（無効時は曲全体）
export function loopRangeLength(range, barCount) {
  const r = normalizeLoopRange(range, barCount);
  return r.enabled ? r.end - r.start + 1 : Math.max(1, Math.floor(Number(barCount)) || 1);
}
// barIdx の次に鳴らす小節。範囲外にいたら範囲の頭へ戻る。
export function loopNextBar(range, barIdx, barCount) {
  const n = Math.max(1, Math.floor(Number(barCount)) || 1);
  const r = normalizeLoopRange(range, n);
  if (!r.enabled) return (((barIdx + 1) % n) + n) % n;
  if (barIdx < r.start || barIdx >= r.end) return r.start;
  return barIdx + 1;
}
// 再生開始小節を範囲内へ寄せる（範囲外から始めたらA点から）
export function loopStartBar(range, barIdx, barCount) {
  const n = Math.max(1, Math.floor(Number(barCount)) || 1);
  const r = normalizeLoopRange(range, n);
  const b = ((Math.floor(barIdx) % n) + n) % n;
  if (!r.enabled) return b;
  return b >= r.start && b <= r.end ? b : r.start;
}
