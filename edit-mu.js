// コード進行の編集（DAW化の核）-mu
//
// 背景（2026-12-16）: mochi「あれで満足しちゃいかんよ。きみは自分で
// いじれるDAW完成させなきゃいけないんだから」
// 解析結果を眺めるだけではDAWではない。まずコードを直せる・小節を
// 足せる/消せる/複製できる・Undoできる、という編集の核を入れる。
// ここはDOMに触らない純粋ロジック（テスト可能）に分離する。
//
// 状態: { bars: [[コード,...],...], kui: [判別|null,...] | null }
// 編集で判別が無効になる境界は kui を null に落とす（嘘の判別を残さない）。

import { transposeBars } from "./daw-mu.js";

export const EDIT_ROOTS = [
  "C", "C#", "Db", "D", "D#", "Eb", "E", "F", "F#", "Gb",
  "G", "G#", "Ab", "A", "A#", "Bb", "B",
];

// value は synth-mu.js / walzerjs の両方で解釈できるクオリティ表記。
// label は選択UI用。
export const EDIT_QUALITIES = [
  ["", "メジャー"],
  ["m", "マイナー"],
  ["maj7", "maj7"],
  ["m7", "m7"],
  ["7", "7（ドミナント）"],
  ["m7b5", "m7b5（ハーフディミニッシュ）"],
  ["dim7", "dim7"],
  ["dim", "dim"],
  ["aug", "aug"],
  ["sus4", "sus4"],
  ["sus2", "sus2"],
  ["6", "6"],
  ["m6", "m6"],
  ["add9", "add9"],
  ["madd9", "madd9"],
  ["9", "9"],
  ["maj9", "maj9"],
  ["m9", "m9"],
  ["11", "11"],
  ["m11", "m11"],
  ["13", "13"],
  ["7sus4", "7sus4"],
  // mmaj7 は walzerjs が Unknown chord になるため候補に入れない（検証済み）
  ["5", "5（パワーコード）"],
];
const QUALITY_SET = new Set(EDIT_QUALITIES.map(([v]) => v));
const ROOT_SET = new Set(EDIT_ROOTS);

// コード名 → { root, quality, bass }。編集UIに載せられない形
// （N.C.、未知クオリティ、括弧付きテンション等）は null。
export function parseChordForEdit(name) {
  const s = String(name ?? "").trim();
  const m = s.match(/^([A-G](?:#|b)?)([^/]*)(?:\/([A-G](?:#|b)?))?$/);
  if (!m || !ROOT_SET.has(m[1])) return null;
  const quality = (m[2] ?? "").trim();
  if (!QUALITY_SET.has(quality)) return null;
  const bass = m[3] ?? "";
  if (bass && !ROOT_SET.has(bass)) return null;
  return { root: m[1], quality, bass };
}

export function composeChord(root, quality, bass = "") {
  if (!ROOT_SET.has(root)) throw new Error(`ルートが不正です: ${root}`);
  if (!QUALITY_SET.has(quality)) throw new Error(`コード種類が不正です: ${quality}`);
  if (bass && !ROOT_SET.has(bass)) throw new Error(`ベース音が不正です: ${bass}`);
  return root + quality + (bass && bass !== root ? `/${bass}` : "");
}

export function cloneEditState(state) {
  return {
    bars: state.bars.map((b) => [...b]),
    kui: state.kui ? state.kui.map((k) => (k ? { ...k } : null)) : null,
  };
}

// 小節内のコード位置（拍）。表示・ハイライトと共有する。
export function slotBeats(bar) {
  if (bar.length >= 4) return [0, 1, 2, 3];
  if (bar.length === 3) return [0, 2, 3];
  if (bar.length === 2) return [0, 2];
  return [0];
}

// 編集操作を適用した新しい状態を返す（元の状態は変えない）。
// op:
//  { type:"setChord", bar, slot, chord }  slot は小節内の何番目のコードか。
//      1コード小節の slot=1（3拍目）を編集すると2コード小節に広がる。
//  { type:"insertBar", index, bar? }     index の位置に挿入（既定は直前小節の複製でなく C 1小節）
//  { type:"duplicateBar", bar }
//  { type:"deleteBar", bar }             最後の1小節は消せない
export function applyEdit(state, op) {
  const next = cloneEditState(state);
  const n = next.bars.length;
  const checkBar = (i) => {
    if (!Number.isInteger(i) || i < 0 || i >= n)
      throw new Error(`小節番号が範囲外です: ${i}`);
  };
  const clearKuiAround = (i) => {
    if (!next.kui) return;
    if (i - 1 >= 0) next.kui[i - 1] = null; // 前小節→この小節の境界
    if (i < next.kui.length) next.kui[i] = null; // この小節→次小節の境界
  };

  switch (op?.type) {
    case "setChord": {
      checkBar(op.bar);
      if (!parseChordForEdit(op.chord))
        throw new Error(`編集できないコード名です: ${op.chord}`);
      const bar = next.bars[op.bar];
      if (op.slot === 1 && bar.length === 1) {
        // 1コード小節の後半（3拍目）を変える＝2コード小節にする
        next.bars[op.bar] = [bar[0], op.chord];
      } else {
        if (!Number.isInteger(op.slot) || op.slot < 0 || op.slot >= bar.length)
          throw new Error(`コード位置が範囲外です: ${op.slot}`);
        bar[op.slot] = op.chord;
      }
      clearKuiAround(op.bar);
      return next;
    }
    case "insertBar": {
      if (!Number.isInteger(op.index) || op.index < 0 || op.index > n)
        throw new Error(`挿入位置が範囲外です: ${op.index}`);
      const bar = op.bar ? [...op.bar] : ["C", "C"];
      if (!bar.length || bar.length > 4 || bar.some((c) => !parseChordForEdit(c)))
        throw new Error("挿入する小節の形式が不正です。");
      next.bars.splice(op.index, 0, bar);
      if (next.kui) next.kui.splice(op.index, 0, null);
      clearKuiAround(op.index);
      return next;
    }
    case "duplicateBar": {
      checkBar(op.bar);
      next.bars.splice(op.bar + 1, 0, [...next.bars[op.bar]]);
      // 複製先の境界判別は元曲のものではないので null。元小節の判別も
      // 「次小節」が変わるため無効化する。
      if (next.kui) next.kui.splice(op.bar + 1, 0, null);
      clearKuiAround(op.bar + 1);
      if (next.kui && op.bar < next.kui.length) next.kui[op.bar] = null;
      return next;
    }
    case "deleteBar": {
      checkBar(op.bar);
      if (n <= 1) throw new Error("最後の1小節は削除できません。");
      next.bars.splice(op.bar, 1);
      if (next.kui) next.kui.splice(op.bar, 1);
      clearKuiAround(op.bar);
      return next;
    }
    case "transpose": {
      // 全コード移調。原曲の食い判別は移調後も境界タイミング自体は同じだが、
      // コードが変わるため判別バッジは嘘になる → 全て無効化する。
      next.bars = transposeBars(next.bars, op.semitones);
      if (next.kui) next.kui = next.kui.map(() => null);
      return next;
    }
    case "pasteBars": {
      // 範囲コピーした小節群を index の位置へ挿入（コピペ）
      if (!Number.isInteger(op.index) || op.index < 0 || op.index > n)
        throw new Error(`貼り付け位置が範囲外です: ${op.index}`);
      if (!Array.isArray(op.bars) || !op.bars.length ||
          op.bars.some((b) => !Array.isArray(b) || !b.length || b.length > 4 ||
            b.some((c) => !String(c ?? "").trim())))
        throw new Error("貼り付ける小節の形式が不正です。");
      const copied = op.bars.map((b) => b.map(String));
      next.bars.splice(op.index, 0, ...copied);
      if (next.kui) next.kui.splice(op.index, 0, ...copied.map(() => null));
      clearKuiAround(op.index);
      clearKuiAround(op.index + copied.length - 1);
      return next;
    }
    case "deleteRange": {
      // start〜end（両端含む）を削除。全小節削除は不可（最低1小節残す）
      checkBar(op.start); checkBar(op.end);
      const [a, b] = op.start <= op.end ? [op.start, op.end] : [op.end, op.start];
      if (b - a + 1 >= n) throw new Error("全小節は削除できません（最低1小節残してください）。");
      next.bars.splice(a, b - a + 1);
      if (next.kui) next.kui.splice(a, b - a + 1);
      clearKuiAround(a);
      return next;
    }
    case "swapChords": {
      // コード同士をドラッグで入れ替える（2026-12-21）。
      // 1コード小節のslot=1（3拍目、表示だけの複製）は実体化してから替える。
      checkBar(op.fromBar); checkBar(op.toBar);
      const materialize = (barIdx, slot) => {
        const bar = next.bars[barIdx];
        if (slot === 1 && bar.length === 1) next.bars[barIdx] = [bar[0], bar[0]];
        if (!Number.isInteger(slot) || slot < 0 || slot >= next.bars[barIdx].length)
          throw new Error(`コード位置が範囲外です: ${slot}`);
      };
      materialize(op.fromBar, op.fromSlot);
      materialize(op.toBar, op.toSlot);
      const a = next.bars[op.fromBar][op.fromSlot];
      next.bars[op.fromBar][op.fromSlot] = next.bars[op.toBar][op.toSlot];
      next.bars[op.toBar][op.toSlot] = a;
      clearKuiAround(op.fromBar);
      clearKuiAround(op.toBar);
      return next;
    }
    case "moveBar": {
      // 小節を並べ替える（ドラッグ移動／←→ボタン）。境界の食い判別は
      // 並びが変わるため全て無効化する（嘘の判別を残さない）。
      checkBar(op.from); checkBar(op.to);
      const [moved] = next.bars.splice(op.from, 1);
      next.bars.splice(op.to, 0, moved);
      if (next.kui) next.kui = next.kui.map(() => null);
      return next;
    }
    default:
      throw new Error(`不明な編集操作です: ${op?.type}`);
  }
}

// Undo/Redo 履歴。snapshot は呼び出し側が用意する任意の状態オブジェクト
// （ここでは深いコピーを保持する）。上限を超えたら古いものから捨てる。
export class EditHistory {
  constructor(limit = 100) {
    this.limit = limit;
    this.undoStack = [];
    this.redoStack = [];
  }
  get canUndo() { return this.undoStack.length > 0; }
  get canRedo() { return this.redoStack.length > 0; }
  // 編集前の状態を積む（新しい編集でRedoは消える）
  push(snapshot) {
    this.undoStack.push(structuredClone(snapshot));
    if (this.undoStack.length > this.limit) this.undoStack.shift();
    this.redoStack = [];
  }
  // 現在の状態を渡すと、戻る先の状態を返す（無ければ null）
  undo(current) {
    if (!this.canUndo) return null;
    this.redoStack.push(structuredClone(current));
    return this.undoStack.pop();
  }
  redo(current) {
    if (!this.canRedo) return null;
    this.undoStack.push(structuredClone(current));
    return this.redoStack.pop();
  }
  clear() {
    this.undoStack = [];
    this.redoStack = [];
  }
}

// 範囲コピー: start〜end（両端含む）の小節群を深いコピーで返す
export function copyRange(state, start, end) {
  const n = state.bars.length;
  for (const i of [start, end])
    if (!Number.isInteger(i) || i < 0 || i >= n) throw new Error(`小節番号が範囲外です: ${i}`);
  const [a, b] = start <= end ? [start, end] : [end, start];
  return state.bars.slice(a, b + 1).map((bar) => [...bar]);
}
