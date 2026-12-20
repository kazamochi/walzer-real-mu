// メロディ・ピアノロール（DAW化 2026-12-18）-mu
// 選択小節を16ステップ×表示2オクターブで編集する純粋ロジック。
// 音域はC3=48〜B6=95（2026-12-19拡張。表示窓はオクターブ切替で動かす）。
// ノート: { bar, step(0-15), midi(48-95), lenSteps(1|2|4|8) }
// 小節の挿入・複製・削除・移動・貼り付け・移調に追従させる（置き去りにしない）。

export const MELODY_MIN_MIDI = 48; // C3
export const MELODY_MAX_MIDI = 95; // B6
// ピアノロール表示窓（2オクターブ）の下限候補
export const ROLL_WINDOWS = [48, 60, 72]; // C3〜 / C4〜 / C5〜
export const MELODY_LENGTHS = [1, 2, 4, 8];
const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
export const midiName = (midi) => `${NOTE_NAMES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
export const isBlackKey = (midi) => [1, 3, 6, 8, 10].includes(((midi % 12) + 12) % 12);

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// 不正ノートを捨て、重複（同小節・同ステップ・同音高）を除き、
// 小節内に収まる長さへ丸めた新しい配列を返す。barCount指定時は範囲外小節も捨てる。
export function normalizeMelody(input, barCount = null) {
  if (!Array.isArray(input)) return [];
  const seen = new Set();
  const out = [];
  for (const n of input) {
    if (!n || typeof n !== "object") continue;
    const bar = Math.floor(Number(n.bar));
    const step = Math.floor(Number(n.step));
    const midi = Math.floor(Number(n.midi));
    let lenSteps = Math.floor(Number(n.lenSteps));
    if (!Number.isFinite(bar) || bar < 0) continue;
    if (barCount != null && bar >= barCount) continue;
    if (!Number.isFinite(step) || step < 0 || step > 15) continue;
    if (!Number.isFinite(midi) || midi < MELODY_MIN_MIDI || midi > MELODY_MAX_MIDI) continue;
    if (!MELODY_LENGTHS.includes(lenSteps)) lenSteps = 1;
    lenSteps = Math.min(lenSteps, 16 - step);
    const key = `${bar}/${step}/${midi}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ bar, step, midi, lenSteps });
  }
  return out.sort((a, b) => a.bar - b.bar || a.step - b.step || a.midi - b.midi);
}

export function melodyNoteAt(melody, bar, step, midi) {
  return normalizeMelody(melody).find((n) => n.bar === bar && n.step === step && n.midi === midi) ?? null;
}

// クリックで置く／消す。置いた時は同じステップの同音高だけを対象にし、
// 他の音（和音）は残す。戻り値 { melody, placed }
export function toggleMelodyNote(melody, bar, step, midi, lenSteps = 2) {
  const cur = normalizeMelody(melody);
  if (!Number.isInteger(bar) || bar < 0) throw new Error(`小節番号が範囲外です: ${bar}`);
  if (!Number.isInteger(step) || step < 0 || step > 15) throw new Error(`ステップが範囲外です: ${step}`);
  if (!Number.isInteger(midi) || midi < MELODY_MIN_MIDI || midi > MELODY_MAX_MIDI)
    throw new Error(`音高が範囲外です: ${midi}（C3〜B6）`);
  const exists = cur.some((n) => n.bar === bar && n.step === step && n.midi === midi);
  if (exists)
    return { melody: cur.filter((n) => !(n.bar === bar && n.step === step && n.midi === midi)), placed: false };
  const len = MELODY_LENGTHS.includes(lenSteps) ? Math.min(lenSteps, 16 - step) : 1;
  return { melody: normalizeMelody([...cur, { bar, step, midi, lenSteps: len }]), placed: true };
}

export const clearMelodyBar = (melody, bar) =>
  normalizeMelody(melody).filter((n) => n.bar !== bar);
export const melodyInBar = (melody, bar) =>
  normalizeMelody(melody).filter((n) => n.bar === bar);
// 再生・MIDI用イベント（拍単位）。swingは8分裏（step 2,6,10,14）を遅らせる。
export function melodyEvents(melody, swing = 0) {
  const delay = clamp(Number(swing) || 0, 0, 1) / 6; // 最大で三連符の裏（2/3拍）まで
  return normalizeMelody(melody).map((n) => ({
    bar: n.bar, midi: n.midi,
    beat: n.step * 0.25 + (n.step % 4 === 2 ? delay : 0),
    durBeats: Math.max(0.2, n.lenSteps * 0.25 - 0.03),
  }));
}

export function transposeMelody(melody, semitones) {
  // 範囲外へ出る音は落とさず端に寄せるのではなく、移調をその音だけ諦めて
  // 元の音高に残すと嘘になるため、範囲外は除去して件数を返せる形にする。
  const kept = [];
  let dropped = 0;
  for (const n of normalizeMelody(melody)) {
    const midi = n.midi + semitones;
    if (midi < MELODY_MIN_MIDI || midi > MELODY_MAX_MIDI) { dropped++; continue; }
    kept.push({ ...n, midi });
  }
  return { melody: normalizeMelody(kept), dropped };
}

// 範囲コピー用: start〜end小節のメロディを相対小節で返す
export function copyMelodyRange(melody, start, end) {
  const [a, b] = start <= end ? [start, end] : [end, start];
  return normalizeMelody(melody)
    .filter((n) => n.bar >= a && n.bar <= b)
    .map((n) => ({ ...n, bar: n.bar - a }));
}

// 小節構造の編集にメロディを追従させる。
// opは edit-mu.js applyEdit と同じ形。pasteMelody は相対小節のノート列。
export function shiftMelodyForEdit(melody, op, pasteMelody = []) {
  const cur = normalizeMelody(melody);
  switch (op?.type) {
    case "setChord":
      return cur;
    case "insertBar":
      return normalizeMelody(cur.map((n) => (n.bar >= op.index ? { ...n, bar: n.bar + 1 } : n)));
    case "duplicateBar": {
      const copied = cur.filter((n) => n.bar === op.bar).map((n) => ({ ...n, bar: op.bar + 1 }));
      const shifted = cur.map((n) => (n.bar > op.bar ? { ...n, bar: n.bar + 1 } : n));
      return normalizeMelody([...shifted, ...copied]);
    }
    case "deleteBar":
      return normalizeMelody(cur.filter((n) => n.bar !== op.bar)
        .map((n) => (n.bar > op.bar ? { ...n, bar: n.bar - 1 } : n)));
    case "deleteRange": {
      const [a, b] = op.start <= op.end ? [op.start, op.end] : [op.end, op.start];
      const len = b - a + 1;
      return normalizeMelody(cur.filter((n) => n.bar < a || n.bar > b)
        .map((n) => (n.bar > b ? { ...n, bar: n.bar - len } : n)));
    }
    case "pasteBars": {
      const count = op.bars.length;
      const shifted = cur.map((n) => (n.bar >= op.index ? { ...n, bar: n.bar + count } : n));
      const pasted = normalizeMelody(pasteMelody).map((n) => ({ ...n, bar: n.bar + op.index }));
      return normalizeMelody([...shifted, ...pasted]);
    }
    case "moveBar": {
      // from小節を to の位置へ（applyEdit moveBar と同じ意味）
      return normalizeMelody(cur.map((n) => {
        if (n.bar === op.from) return { ...n, bar: op.to };
        if (op.from < op.to && n.bar > op.from && n.bar <= op.to) return { ...n, bar: n.bar - 1 };
        if (op.to < op.from && n.bar >= op.to && n.bar < op.from) return { ...n, bar: n.bar + 1 };
        return n;
      }));
    }
    case "transpose":
      return transposeMelody(cur, op.semitones).melody;
    default:
      return cur;
  }
}

// ---------- ノートのドラッグ移動・長さ変更（2026-12-20） ----------
// 移動先に別のノートがある場合は動かさない（上書きで消さない）。
export function moveMelodyNote(melody, from, to) {
  const cur = normalizeMelody(melody);
  const src = cur.find((n) => n.bar === from?.bar && n.step === from?.step && n.midi === from?.midi);
  if (!src) return { melody: cur, moved: false };
  const bar = Math.max(0, Math.floor(Number(to?.bar ?? src.bar)) || 0);
  const step = clamp(Math.floor(Number(to?.step)) || 0, 0, 15);
  const midi = clamp(Math.floor(Number(to?.midi)) || src.midi, MELODY_MIN_MIDI, MELODY_MAX_MIDI);
  if (bar === src.bar && step === src.step && midi === src.midi)
    return { melody: cur, moved: false };
  const occupied = cur.some((n) => n !== src && n.bar === bar && n.step === step && n.midi === midi);
  if (occupied) return { melody: cur, moved: false };
  const lenSteps = Math.min(src.lenSteps, 16 - step);
  return {
    melody: normalizeMelody(cur.map((n) => (n === src ? { bar, step, midi, lenSteps } : n))),
    moved: true,
  };
}
// 長さ変更。要求ステップ数を 1/2/4/8 のうち収まる最大へ丸める（小節末でも切る）。
export function resizeMelodyNote(melody, at, lenStepsWanted) {
  const cur = normalizeMelody(melody);
  const src = cur.find((n) => n.bar === at?.bar && n.step === at?.step && n.midi === at?.midi);
  if (!src) return { melody: cur, resized: false, lenSteps: 0 };
  const wanted = Math.max(1, Math.floor(Number(lenStepsWanted)) || 1);
  const snapped = [...MELODY_LENGTHS].reverse().find((l) => l <= wanted) ?? 1;
  const lenSteps = Math.min(snapped, 16 - src.step);
  if (lenSteps === src.lenSteps) return { melody: cur, resized: false, lenSteps };
  return {
    melody: normalizeMelody(cur.map((n) => (n === src ? { ...n, lenSteps } : n))),
    resized: true, lenSteps,
  };
}
