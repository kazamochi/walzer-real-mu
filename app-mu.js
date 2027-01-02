// Walzer本物エンジン試作-mu: 再生配線＋進行の視覚表示
//
// 再生が止まっていた問題への対策（2026-12-16）:
//  症状: サンプル読み込み done 4/4 のまま無反応・エラーなし。
//  原因の見立て: Player.load() はサンプル取得の後に
//    context.audioWorklet.addModule() を呼ぶが、AudioContext が
//    suspended のままだと Chrome では addModule の Promise が
//    解決せず、タイムアウトも無いため永遠に止まる。
//    旧コードは AudioContext の生成・resume を Player 任せにし、
//    load() 前に resume していなかった。
//  対策:
//    1. クリック直後に自前で AudioContext を作り、await resume() して
//       state === "running" を確認してから Player に渡す。
//    2. running にならなければ load に進まず、大きく表示して再クリックを促す。
//    3. load 全体にタイムアウトを付け、止まっても無言で固まらない。
//       失敗時は Player を破棄して再試行できる状態に戻す。
//    4. 読み込みの各段階と context.state を画面に大きく表示する。
import { Player } from "walzerjs";
import { makeSong, makeSongFromBars, BPM, BEATS_PER_BAR, CHART } from "./song-mu.js";
import { analyzeChords, estimateBpm, parseChordText, formatChordText, detectAudioCodec } from "./analyze-mu.js";
import { analyzeBtc } from "./btc-mu.js";
import { createSynthPlayer, normalizeVoicing } from "./synth-mu.js";
import { separateStems, STEM_NAMES, STEM_LABELS } from "./demucs-mu.js";
import { audibleStems, encodeWavPcm16, mixStems } from "./stem-tools-mu.js";
import { detectKui, kuiSummary } from "./kui-mu.js";
import { buildMidi, estimateBassNotes } from "./midi-mu.js";
import { buildWalzerData, serializeWalzerData, parseWalzerData } from "./walzer-file-mu.js";
import {
  EDIT_ROOTS, EDIT_QUALITIES, parseChordForEdit, composeChord,
  applyEdit, EditHistory, slotBeats, copyRange,
} from "./edit-mu.js";
import {
  MIXER_TRACKS, DRUM_ROWS, defaultMixer, defaultDrumPattern,
  normalizeMixer, normalizeDrumPattern, toggleDrumStep, cycleDrumStep,
  AUTOSAVE_KEY, buildAutosave, parseAutosave,
  defaultFx, normalizeFx, normalizeSwing, tapTempoBpm,
  DRUM_PRESETS, drumPresetPattern,
  PROJECTS_KEY, parseProjects, serializeProjects, upsertProject, deleteProject,
} from "./daw-mu.js";
import {
  ROLL_WINDOWS, midiName, isBlackKey,
  normalizeMelody, toggleMelodyNote, clearMelodyBar, melodyInBar,
  copyMelodyRange, shiftMelodyForEdit, moveMelodyNote, resizeMelodyNote,
} from "./melody-mu.js";
import { ALBUMS, LIBRARY_SONGS } from "./library-mu.js";
import {
  normalizeSections, setSection, sectionList, copySectionRange,
  shiftSectionsForEdit, wavRenderPlan,
  normalizeLoopRange, loopRangeLength, loopNextBar,
  normalizeTempoMap, setBarTempo, bpmForBar, shiftTempoForEdit, copyTempoRange,
  barPhaseToPos,
} from "./arrange-mu.js";

const $ = (id) => document.getElementById(id);
const statusEl = $("status");
const playBtn = $("play");
const stopBtn = $("stop");
const slider = $("intensity");
const ival = $("ival");
const counterEl = $("counter");
const meterEl = $("meter");
const autoScrollEl = $("autoScroll");
const transportNoteEl = $("transportNote");
// 動きを減らす設定の人には、自動スクロールを滑らせず即座に移す
const scrollBehavior = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
// BPM入力は40〜240に収め、直した時は黙らず知らせる（setStatus定義後に使う）
function clampBpm(raw, fallback = 112) {
  const v = Number(raw);
  if (!Number.isFinite(v) || v === 0) return { bpm: fallback, fixed: true };
  const bpm = Math.max(40, Math.min(240, Math.round(v)));
  return { bpm, fixed: bpm !== v };
}

// 小節範囲入力（1始まり）は曲の範囲に収め、逆順は入れ替え、直したか返す
function clampBarRange(rawA, rawB, barCount) {
  const n = Math.max(1, Math.floor(Number(barCount)) || 1);
  const fix = (raw, dflt) => {
    const v = Math.floor(Number(raw));
    return Number.isFinite(v) && Number(raw) !== 0
      ? Math.max(1, Math.min(n, v)) : dflt;
  };
  let a = fix(rawA, 1), b = fix(rawB, n);
  if (a > b) [a, b] = [b, a];
  const fixed = a !== Number(rawA) || b !== Number(rawB);
  return { start: a - 1, end: b - 1, fixed };
}
// 再生/停止ボタンの押せる状態と理由を、playingに合わせてそろえる。
// 曲を変えた時（setSong）に再生ボタンを押せないまま残さないため。
function syncTransportButtons() {
  playBtn.disabled = playing;
  stopBtn.disabled = !playing;
  playBtn.title = playing
    ? "再生中です。止める時は「■ 停止」を押してください"
    : "いまの曲を再生します（スペースキーでも可）";
  stopBtn.title = playing
    ? "再生を止めます（スペースキーでも可）。続きは「▶ 再生」で再開"
    : "まだ再生していません。先に「▶ 再生」を押してください";
}
// 0〜1のつまみは%で見せる（0.70より70%の方が勢いが伝わる）
function percentLabel(v) {
  const n = Math.max(0, Math.min(1, Number(v) || 0));
  return `${Math.round(n * 100)}%`;
}
function intensityLabel(v) {
  return `${percentLabel(v)}（裏打ちスタブ${Number(v) >= 0.5 ? "入り" : "なし"}）`;
}
function syncIntensityUi() {
  const v = Number(slider.value);
  ival.textContent = intensityLabel(v);
  slider.setAttribute("aria-valuetext", `強度 ${intensityLabel(v)}`);
}
// ミキサーのパンの言葉（-1=左端 / 0=中央 / 1=右端）
function panLabel(v) {
  const n = Math.round(Math.abs(Number(v) || 0) * 100);
  return n === 0 ? "中央" : Number(v) < 0 ? `左${n}` : `右${n}`;
}
// いまの曲の表示は、復元・プロジェクト・BPM変更・編集で古くならないようにする
function editedSongInfo(base, hasEdits) {
  const b = String(base || "").replace(/（編集中）$/, "");
  return hasEdits ? `${b}（編集中）` : b;
}
function songInfoWithBpm(base, bpm) {
  return String(base || "").replace(/BPM\d+(?:\.\d+)?/, `BPM${bpm}`);
}
function rangeTargetLabel(start, end) {
  const a = Math.min(start, end), b = Math.max(start, end);
  return `対象: ${a + 1}〜${b + 1}小節目（${b - a + 1}小節）`;
}
// 元音源のずれ調整は-30〜30秒。空・文字は0に戻し、直したか返す
function clampOffset(raw) {
  if (raw === "" || raw === null || raw === undefined || !Number.isFinite(Number(raw)))
    return { offset: 0, fixed: true };
  const v = Number(raw);
  const offset = Math.max(-30, Math.min(30, v));
  return { offset, fixed: offset !== v };
}
function offsetLabel(v) {
  const n = Number(v) || 0;
  if (n === 0) return "ずれなし（0秒）";
  return n > 0 ? `チャートを${n}秒進める` : `チャートを${Math.abs(n)}秒遅らせる`;
}
// チェックを変えた時に、効く範囲まで知らせる文（無言で効かない迷いをなくす）
function toggleNotice(kind, on) {
  if (kind === "metronome") return on
    ? "メトロノームをONにしました（拍ごとにクリック。簡易シンセ再生の時だけ効き、本物エンジン・元音源・事前描画mp3では鳴りません）。"
    : "メトロノームをOFFにしました。";
  if (kind === "countIn") return on
    ? "カウントインをONにしました（次に再生を始める時に4拍数えます。簡易シンセ再生の時だけ効きます）。"
    : "カウントインをOFFにしました（次から数えずに始まります）。";
  if (kind === "useDemucs") return on
    ? "ステム分離をONにしました（次の音声解析から。初回のみモデル約176MBを取得し、解析に時間がかかります）。"
    : "ステム分離をOFFにしました（次の音声解析は分離なしです。速くなりますが、ドラム等が混ざる分コードが外れやすくなります）。";
  if (kind === "autoScroll") return on
    ? "自動スクロールをONにしました（再生中の小節へ画面が動きます／スペースキーで停止）"
    : "自動スクロールをOFFにしました（画面は動きません／スペースキーで停止）";
  return "";
}
// ソロ/ミュートで「いま何が鳴るか」を知らせる文（無言で無音にしない）
function audibleLabels(items) {
  const list = Array.isArray(items) ? items : [];
  const anySolo = list.some((t) => t.solo && !t.mute);
  return list.filter((t) => !t.mute && (!anySolo || t.solo)).map((t) => t.label);
}
function soloMuteNotice(subject, label, kind, on, items, scope) {
  const audible = audibleLabels(items);
  const now = audible.length ? `いま鳴るのは ${audible.join("＋")} です` : "いま鳴るものがありません（全部消えています）";
  return `${subject}: ${label}を${kind === "solo" ? "ソロ" : "ミュート"}${on ? "にしました" : "を外しました"}。${now}（${scope}）。`;
}
// つまみを離した時に、値と効く範囲を知らせる文（動かす間は表示だけ更新）
function sliderNotice(kind, label, valueText) {
  const scope = {
    intensity: "伴奏の勢いです。事前描画mp3には効きません",
    reverb: "簡易シンセ再生の時だけ効き、MIDI・本物エンジンには入りません",
    delay: "簡易シンセ再生の時だけ効き、MIDI・本物エンジンには入りません",
    swing: "簡易シンセ再生とMIDIに反映（本物エンジン再生には未反映）",
    mixerVolume: "簡易シンセ再生とMIDIのベロシティに反映（本物エンジン再生には未反映）",
    mixerPan: "簡易シンセ再生とMIDIに反映（本物エンジン再生には未反映）",
  }[kind] ?? "";
  return `${label}: ${valueText} にしました（${scope}）。`;
}
// 選択欄を変えた時に、次に何へ効くかを知らせる文
function selectNotice(kind, text) {
  if (kind === "rollLength")
    return `メロディの音の長さ: 次に置く音は${text}です（置いてある音の長さは変わりません）。`;
  if (kind === "wavLoops")
    return `伴奏WAV: 次に保存する時は曲を${text}繰り返して入れます（末尾に残響用2秒、最大10分）。`;
  return "";
}
// 押したのに何が起きたか分からない操作を減らす知らせ文
function albumNotice(label, count, already) {
  return already
    ? `アルバム「${label}」を既に表示しています（${count}曲）。曲をクリックすると読み込みます。`
    : `アルバム「${label}」の曲一覧を表示しました（${count}曲）。いまの曲はまだ変わっていません。曲をクリックすると読み込みます。`;
}
function chordSelectNotice(bar, beat, chord) {
  return `${bar + 1}小節目 ${beat + 1}拍目の ${chord} を選びました（まだ変わっていません）。直す時は下の「コードを直す」でルート・種類・ベース音を変えてください。`;
}
function barSeekNotice(bar, kind, playingNow) {
  if (kind === "original")
    return playingNow
      ? `${bar + 1}小節目へ移動しました（元音源の再生位置を合わせました）。`
      : `${bar + 1}小節目を選びました。次に「▶ 再生」を押すと、元音源はここから流れます。`;
  if (kind === "synth")
    return playingNow
      ? `${bar + 1}小節目へ移動しました（簡易シンセの再生位置を合わせました）。`
      : `${bar + 1}小節目を選びました。次に「▶ 再生」を押すと、簡易シンセはここから鳴ります。`;
  return `${bar + 1}小節目を選びました。いまの再生方法では小節クリックで再生位置は動かないため、再生位置は変わっていません。`;
}
function cancelNotice(action) {
  return `${action}をやめました。いまの内容はそのままです。`;
}
function dragNoopNotice(kind) {
  if (kind === "chordOutside")
    return "コードの入れ替えをやめました。入れ替え先のコードの上で離してください（いまの進行はそのままです）。";
  if (kind === "chordSame")
    return "同じコードの上だったので、入れ替えていません（いまの進行はそのままです）。";
  return "同じ小節の位置だったので、並べ替えていません（いまの進行はそのままです）。";
}
function undoRedoEmptyNotice(which) {
  return which === "undo"
    ? "戻せる編集がまだありません（いまの内容はそのままです）。"
    : "やり直せる編集がありません（いまの内容はそのままです）。";
}
function sameValueNotice(what) {
  return `${what}は既にその値なので、変えていません（履歴にも入れていません）。`;
}
function resizeNoopNotice(bar, name, lenSteps) {
  return `メロディ: ${bar + 1}小節目 ${name} の長さは${lenSteps}ステップのままです（長さは16分・8分・4分・2分のどれかに寄せます）。`;
}
function playModeNotice(mode, wasPlaying, originalNameText) {
  const stopped = wasPlaying ? "（切替のため再生を止めました）" : "";
  if (mode === "original")
    return originalNameText
      ? `元音源モード: ${originalNameText} を流しながらコード進行を追います。「▶ 再生」を押してください。${stopped}`
      : `元音源モード: まだ元音源がありません。先に音声ファイルを解析してください。${stopped}`;
  return `伴奏モード: 解析したコード進行を鳴らします。「▶ 再生」を押してください。${stopped}`;
}
function rangeCopyNotice(start, end, melodyCount) {
  return `${start + 1}〜${end + 1}小節目（${end - start + 1}小節、メロディ${melodyCount}音、セクション・テンポも一緒に）をコピーしました。貼り付けは、その時に選択中の小節の後ろに入ります。`;
}
// 保存に失敗した時に、保存できたつもりにさせない知らせ文
function autosaveFailureNotice(reason) {
  return `⚠ 自動保存できませんでした${reason ? `（${reason}）` : ""}。`
    + "このまま閉じると次回は復元されません。残したい時は「Walzer形式で保存」か「プロジェクト」へ保存してください。";
}
function storageDeleteFailureNotice(what, reason) {
  return `✕ ${what}を消せませんでした${reason ? `: ${reason}` : ""}（まだ残っています）。`;
}
// 曲を変えたら、前の曲の案内（アルバム説明・タップ結果）を残さない
let tapTimes = [];
function clearStaleSongNotes() {
  tapTimes = [];
  const lib = $("libraryInfo"); if (lib) lib.textContent = "";
  const tap = $("tapInfo");
  if (tap) tap.textContent = "曲に合わせて数回叩くとBPM欄に入ります（2秒空くと数え直し）";
}
let songInfoBase = $("songInfo")?.textContent ?? "";
function syncSongInfo() {
  const el = $("songInfo");
  if (el) el.textContent = editedSongInfo(songInfoBase,
    editHistory.canUndo || editHistory.canRedo);
}
// 編集した曲を、曲切替で黙って失わないための確認文（編集が無ければnull）
function discardConfirmMessage(hasEdits, action) {
  if (!hasEdits) return null;
  return `${action}すると、いま編集した内容は消えます（自動保存も新しい曲で上書きされます）。\n残したい時は先に「プロジェクト」へ名前を付けて保存するか、Walzer形式で保存してください。\n続けますか？`;
}
function confirmDiscardEdits(action) {
  const msg = discardConfirmMessage(editHistory.canUndo || editHistory.canRedo, action);
  if (msg && !confirm(msg)) {
    setStatus(`${action}をやめました。いまの曲と編集はそのままです。`);
    return false;
  }
  return true;
}
// プロジェクト保存で同名上書き／上限で最古が落ちる時の確認文（無ければnull）
function projectSaveWarning(names, name, max) {
  const list = Array.isArray(names) ? names : [];
  if (list.includes(name))
    return `プロジェクト「${name}」は既にあります。上書きすると前の保存は元に戻せません。\n続けますか？`;
  if (list.length >= max)
    return `プロジェクトは最大${max}件です。保存すると、いちばん古い「${list[list.length - 1]}」が消えます（元に戻せません）。\n続けますか？`;
  return null;
}
// 取り込みで変わる現在曲の状態
let curBars = CHART.map(([a, b]) => [a, b]);
let curKui = null; // 原曲の食い判別結果（kui-mu.js）。null=判別なし
let kuiMode = "detected"; // detected=判別結果に従う / on=全小節ON / off=OFF
// 伴奏で実際に食う小節のフラグ。食いは解析結果ではなく伴奏パターンの演出。
function effectiveKuiFlags() {
  if (kuiMode === "on") return curBars.map(() => true);
  if (kuiMode === "off") return curBars.map(() => false);
  if (curKui) return curBars.map((_, i) => curKui[i]?.status === "kui");
  return curBars.map(() => isDefaultSong); // デフォルト曲は作曲時点で食い入り
}
let curBpm = BPM;
let curInstrument = "keys";
let curExportBase = "walzer-song"; // 書き出しファイル名の元（Walzer形式読み込み時に更新）
let isDefaultSong = true;
// 編集（DAW化）: 選択中の小節・コード位置とUndo履歴
let selBar = 0;
let selSlot = 0;
const editHistory = new EditHistory(100);
// 小節数を変える編集をしたら、ベースステム音高推定（元曲のタイミング前提）は
// MIDI書き出しに使わない（ずれたベースを嘘として出さない）
let bassEstimateValid = true;
// DAWブラッシュアップ（2026-12-17）: ミキサー/ドラムパターン/範囲クリップボード
let curMixer = defaultMixer();
let curDrumPattern = defaultDrumPattern();
let rangeClipboard = null;
let rangeMelodyClipboard = [];
// DAWブラッシュアップ（2026-12-18）: メロディ/エフェクト/スウィング
let curMelody = [];
let curSections = []; // 小節ごとのセクション名（null可）
let rangeSectionClipboard = [];
let rollWindowLow = 60; // ピアノロール表示窓の下限（C4〜）
let curFx = defaultFx();
let curSwing = 0;
let curLoopRange = { enabled: false, start: 0, end: 7 }; // A-Bループ（シンセ/WAVのみ）
let curTempoMap = []; // 小節ごとのBPM上書き（null=基本BPM。シンセ/MIDI/WAVのみ）
let curVoicing = "close"; // コードのボイシング（シンセ/MIDIのみ）
let rollBars = 1; // ピアノロール表示小節数（1 or 4）
let rangeTempoClipboard = [];
function currentStateForSave() {
  return {
    bars: curBars, bpm: curBpm, kui: curKui, kuiMode,
    instrument: curInstrument, intensity: Number(slider.value),
    exportBase: curExportBase, mixer: curMixer, drumPattern: curDrumPattern,
    melody: curMelody, sections: curSections, fx: curFx, swing: curSwing,
    loopRange: curLoopRange, tempoMap: curTempoMap, voicing: curVoicing,
  };
}
// 範囲コピペ／A-Bループの小節番号欄に、いまの全小節数を伝える
const RANGE_INPUT_LABELS = {
  rangeStart: "範囲コピー／削除の始まりの小節",
  rangeEnd: "範囲コピー／削除の終わりの小節",
  loopStart: "A-Bループの始まり（A）の小節",
  loopEnd: "A-Bループの終わり（B）の小節",
};
function syncRangeUi() {
  for (const [id, label] of Object.entries(RANGE_INPUT_LABELS)) {
    const el = $(id);
    if (!el) continue;
    el.max = curBars.length;
    el.title = `${label}。1〜${curBars.length}小節目で入れてください（全${curBars.length}小節）`;
    el.setAttribute("aria-label", el.title);
  }
  const info = $("rangeInfo");
  if (info && !info.dataset.copied) {
    const r = clampBarRange($("rangeStart")?.value, $("rangeEnd")?.value, curBars.length);
    info.textContent = rangeTargetLabel(r.start, r.end);
  }
}
// 曲が変わったら、前の曲でコピーした範囲を貼り付けられないようにする。
// 範囲の小節番号も新しい曲の小節数に収める（入力欄に古い数字を残さない）。
function clearRangeClipboard() {
  rangeClipboard = null;
  rangeMelodyClipboard = [];
  rangeSectionClipboard = [];
  rangeTempoClipboard = [];
  const pasteBtn = $("rangePasteBtn");
  if (pasteBtn) {
    pasteBtn.disabled = true;
    pasteBtn.title = "先に「範囲をコピー」を押してください（曲を変えたので前のコピーは消しました）";
  }
  const info = $("rangeInfo");
  if (info) delete info.dataset.copied;
  const r = clampBarRange($("rangeStart")?.value, $("rangeEnd")?.value, curBars.length);
  if ($("rangeStart")) $("rangeStart").value = r.start + 1;
  if ($("rangeEnd")) $("rangeEnd").value = r.end + 1;
  syncRangeUi();
}
function syncLoopUi() {
  curLoopRange = normalizeLoopRange(curLoopRange, curBars.length);
  const en = $("loopEnabled"), a = $("loopStart"), b = $("loopEnd"), info = $("loopInfo");
  if (!en) return;
  en.checked = curLoopRange.enabled;
  a.value = curLoopRange.start + 1;
  b.value = curLoopRange.end + 1;
  a.max = curBars.length; b.max = curBars.length;
  if (info) info.textContent = curLoopRange.enabled
    ? `${curLoopRange.start + 1}〜${curLoopRange.end + 1}小節目（${loopRangeLength(curLoopRange, curBars.length)}小節）を繰り返します`
    : "OFF（曲全体をループ）";
}
// 自動保存: 編集・取り込み・設定変更のたびにlocalStorageへ（音声/ステムは含まない）
function saveAutosave() {
  try {
    localStorage.setItem(AUTOSAVE_KEY, buildAutosave(currentStateForSave()));
    const el = $("autosaveInfo");
    if (el) el.textContent = `自動保存済み（${new Date().toLocaleTimeString("ja-JP")}、${curBars.length}小節/BPM${curBpm}）。次回開いた時に復元します（音声・ステムは含みません）`;
  } catch (err) {
    // 作業は止めないが、保存できたつもりにはさせない
    const el = $("autosaveInfo");
    if (el) el.textContent = autosaveFailureNotice(err?.message ?? err);
  }
}
const secPerBar = () => (60 / curBpm) * BEATS_PER_BAR;
const loopSec = () => secPerBar() * curBars.length;
const KUI_AT = 0.9375; // 小節内の食い位置（4拍目裏＝最後の16分）

// ---------- コードチャート構築 ----------
const chartEl = $("chart");
let barEls = [];
let lastDrawnBar = -1, lastKuiTarget = -1, lastCounterText = "";
// 原曲の食い判別バッジ（解析結果。伴奏パターンの食い表示とは別物）
function kuiBadgeHtml(i) {
  if (!curKui || i >= curBars.length - 1) return "";
  const k = curKui[i];
  if (!k) return "";
  if (k.status === "kui")
    return `<div class="kuiBadge kui">食い判別: あり（${k.advanceBeats.toFixed(2)}拍前倒しで次コード）</div>`;
  if (k.status === "none") return `<div class="kuiBadge">食い判別: なし（小節頭で変化）</div>`;
  if (k.status === "same") return `<div class="kuiBadge">食い判別: 同一コードで不明</div>`;
  return `<div class="kuiBadge">食い判別: 不明</div>`;
}
function buildChart() {
  chartEl.innerHTML = ""; barEls = [];
  lastDrawnBar = -1; lastKuiTarget = -1; lastCounterText = "";
  const frag = document.createDocumentFragment();
  curBars.forEach((chordsInBar, i) => {
    const next = curBars[(i + 1) % curBars.length][0];
    const bar = document.createElement("div");
    bar.className = "bar" + (i === selBar ? " selected" : "");
    bar.draggable = true;
    bar.dataset.barIndex = String(i);
    bar.title = "ドラッグで小節を並べ替えできます";
    const cells = [1, 2, 3, 4].map((n) => `
      <div class="beatCell${n % 2 === 0 ? " snare" : ""}" data-beat="${n - 1}">
        <span class="num">${n}</span><span class="ura"></span>
        ${n % 2 === 0 ? '<span class="snareTag">スネア</span>' : ""}
        ${n === 4 ? '<span class="kuiZone">食い↪</span>' : ""}
      </div>`).join("");
    // コードは小節内の全スロットを表示し、クリックで編集選択できる。
    // 1コード小節は後半（3拍目）も同じコードとして出し、そこを編集すると
    // 2コード小節に広がる（edit-mu.js setChord）。
    const beats = slotBeats(chordsInBar);
    const slots = chordsInBar.length === 1
      ? [{ chord: chordsInBar[0], slot: 0, beat: 0 },
         { chord: chordsInBar[0], slot: 1, beat: 2 }]
      : chordsInBar.map((chord, slot) => ({ chord, slot, beat: beats[slot] }));
    const chordHtml = slots.map(({ chord, slot, beat }) => `
      <div class="chord${i === selBar && slot === selSlot ? " selected" : ""}"
           data-slot="${slot}" draggable="true" role="button" tabindex="0"
           aria-pressed="${i === selBar && slot === selSlot}"
           aria-label="${i + 1}小節目 ${beat + 1}拍目 ${chord}。選ぶとコードを直す欄が開きます"
           title="クリックで編集選択／別のコードへドラッグで入れ替え">${chord}<small>${beat + 1}拍目</small></div>`).join("");
    const sectionLabel = curSections[i];
    bar.innerHTML = `
    <div class="barNo">${i + 1}小節目</div>${sectionLabel ? `<span class="sectionBadge"></span>` : ""}${curTempoMap[i] ? `<span class="tempoBadge">BPM${curTempoMap[i]}</span>` : ""}<span class="barTools">
      <button type="button" class="barToolBtn" data-bar-action="insert" aria-label="${i + 1}小節目の後ろに小節を追加" title="この小節の後ろに小節を追加">＋追加</button>
      <button type="button" class="barToolBtn" data-bar-action="duplicate" aria-label="${i + 1}小節目を複製" title="この小節を複製">複製</button>
      <button type="button" class="barToolBtn" data-bar-action="delete" aria-label="${i + 1}小節目を削除（元に戻すで戻せます）" title="${curBars.length <= 1 ? "最後の1小節は削除できません" : "この小節を削除（元に戻すで戻せます）"}"
        ${curBars.length <= 1 ? "disabled" : ""}>削除</button>
    </span>
    <div class="chords">${chordHtml}
    </div>
    <div class="timeline">${cells}<div class="playhead"></div></div>
    ${kuiBadgeHtml(i)}
    <div class="kuiBanner">↪ 4拍目末尾で食って ${next} へ</div>
    <div class="barProgress"></div>`;
    if (sectionLabel) bar.querySelector(".sectionBadge").textContent = sectionLabel;
    frag.appendChild(bar);
    barEls.push({ bar, chords: [...bar.querySelectorAll(".chord")],
      cells: [...bar.querySelectorAll(".beatCell")], uras: [...bar.querySelectorAll(".ura")],
      kuiZone: bar.querySelector(".kuiZone"), kuiBanner: bar.querySelector(".kuiBanner"),
      playhead: bar.querySelector(".playhead"), progress: bar.querySelector(".barProgress") });
  });
  chartEl.appendChild(frag);
  counterEl.innerHTML = `小節 – / ${curBars.length}　拍 – <small>ループ 0回目</small>`;
}
buildChart();

function setStatus(text, kind = "") {
  statusEl.textContent = text;
  statusEl.className = kind;
}

function clearHighlights() {
  lastDrawnBar = -1; lastKuiTarget = -1;
  for (const e of barEls) {
    e.bar.classList.remove("now");
    e.chords.forEach((c) => c.classList.remove("now", "kui"));
    e.cells.forEach((c) => c.classList.remove("on"));
    e.uras.forEach((u) => u.classList.remove("stab"));
    e.kuiZone.classList.remove("on");
    e.kuiBanner.classList.remove("flash");
    e.progress.style.width = "0%";
  }
}

// ---------- 状態 ----------
let player = null;
let audioCtx = null;
let loaded = false;
let engineReady = false;
let playing = false;
let fallbackMode = null; // null | "mp3"（デフォルト曲の事前描画） | "synth"（簡易シンセ）
let fallbackAudio = null;
let synthPlayer = null;
let synthPausedTotal = null; // シンセ一時停止位置（通算秒）
let engineBroken = false; // addModule/load失敗を覚えて、毎回6秒待たない
// 再生モード: "accomp"=伴奏再生（解析した進行を鳴らす）/ "original"=元音源再生（元の曲を流して進行を追う）
let playMode = "accomp";
let originalAudio = null; // 解析した元ファイルのAudio要素
let originalUrl = null;
let originalName = "";
let originalPlaying = false;
let originalOffset = 0; // 秒。+でチャート表示を進める（小節頭のずれ調整）
let rafId = null;
// Demucsステム（分離できた場合のみ）。ソロ/ミュートで個別に聴ける
let stemBuffers = null, stemGains = null, stemSources = null, stemDurSec = 0;
let stemPlaying = false, stemOffset = 0, stemStartedAt = 0;
const stemMuted = new Set();
const stemSolo = new Set();
let stemRowEls = {}; // name -> {row, soloBtn, muteBtn}
// position() は約42ms間隔で更新されるので、間を補間する
let anchor = { pos: 0, at: 0 };

syncIntensityUi();
slider.addEventListener("input", () => {
  const v = Number(slider.value);
  syncIntensityUi();
  if (player) player.setIntensity(v);
  saveAutosave();
});
slider.addEventListener("change", () =>
  setStatus(sliderNotice("intensity", "強度", intensityLabel(Number(slider.value)))));

function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`${label} が ${ms / 1000}秒以内に終わりませんでした`)), ms),
    ),
  ]);
}

// フォールバック再生の開始（デフォルト曲=事前描画mp3 / 取り込んだ進行=簡易シンセ）
// 解析後の進行にはmp3が無いので、WebAudioシンセでその場で鳴らす。
async function startFallback(reason) {
  try { player?.dispose(); } catch {}
  player = null; loaded = false;
  if (isDefaultSong) {
    fallbackAudio ??= Object.assign(new Audio("./walzer-real-mu.mp3"), { loop: true });
    await fallbackAudio.play();
    fallbackMode = "mp3"; playing = true;
    stopBtn.disabled = false;
    $("meterLabel").textContent = "フォールバック再生中（事前描画mp3）のためレベルメーターは表示しません";
    setStatus("▶ 再生中（フォールバックmp3）。このブラウザでは AudioWorklet 登録が完了しなかったため、本物のWalzerエンジンで事前に描画した同じ曲（2ループ入りmp3）を再生しています。コードチャートは同期します。強度スライダーと食いパターン切替は効きません（強度70%・全小節食い入りで描画済み）。", "playing");
  } else {
    synthPlayer ??= createSynthPlayer(audioCtx, () => ({
      bars: curBars, bpm: curBpm,
      intensity: Number(slider.value), instrument: curInstrument,
      kuiFlags: effectiveKuiFlags(),
      mixer: curMixer, drumPattern: curDrumPattern,
      melody: curMelody, fx: curFx, swing: curSwing, loopRange: curLoopRange,
      tempoMap: curTempoMap, voicing: curVoicing,
      metronome: $("metronome")?.checked ?? false,
    }));
    synthPlayer.start(synthPausedTotal ?? 0,
      { countInBars: $("countIn")?.checked ? 1 : 0 });
    synthPausedTotal = null;
    fallbackMode = "synth"; playing = true;
    stopBtn.disabled = false;
    $("meterLabel").textContent = "出力レベル（analyser）: 音が出ていればここが動きます";
    setStatus(
      `▶ 再生中（フォールバック・簡易シンセ / ${curBars.length}小節ループ / BPM${curBpm}）。` +
        `このブラウザでは AudioWorklet 登録が完了しなかったため、本物エンジンではなく` +
        `WebAudioの簡易シンセで取り込んだ進行を鳴らしています。食いは判別結果に基づく伴奏パターンで、裏打ちと合わせて演出です（解析結果そのものではありません）。` +
        `強度スライダー（50%以上で裏打ちスタブ）も効きます。` +
        (reason ? `\nエンジン失敗理由: ${reason}` : ""),
      "playing",
    );
  }
  startVisuals();
}

playBtn.addEventListener("click", async () => {
  playBtn.disabled = true;
  // 元音源モード: 解析した元の曲を再生し、チャートを再生位置に同期する
  if (playMode === "original") {
    if (!originalAudio && !stemBuffers) {
      setStatus("✕ 元音源がありません。先に音声ファイルを解析してください（解析した元の曲を再生しながらコード進行を追えます）。", "error");
      playBtn.disabled = false;
      return;
    }
    if (stemBuffers) {
      try {
        await playStems();
        originalPlaying = true; playing = true; stopBtn.disabled = false;
        $("meterLabel").textContent = "ステム再生中（レベルメーターは表示しません）";
        setStatus(
          `▶ ステム再生中: ${originalName}（推定BPM${curBpm} / ${curBars.length}小節分のチャートが同期します）。\n` +
            `上のステムのソロ／ミュートで個別に聴けます。小節頭がずれる場合は「ずれ調整」で合わせてください。`,
          "playing",
        );
        startVisuals();
      } catch (err) {
        setStatus(`✕ ステムを再生できませんでした: ${err?.message ?? err}`, "error");
        playBtn.disabled = false;
      }
      return;
    }
    try {
      if (originalAudio.ended ||
          (originalAudio.duration && originalAudio.currentTime >= originalAudio.duration - 0.05)) {
        originalAudio.currentTime = 0;
      }
      await originalAudio.play();
      originalPlaying = true; playing = true; stopBtn.disabled = false;
      $("meterLabel").textContent = "元音源再生中（レベルメーターは表示しません）";
      setStatus(
        `▶ 元音源再生中: ${originalName}（推定BPM${curBpm} / ${curBars.length}小節分のチャートが同期します）。\n` +
          `小節頭がずれる場合は下の「ずれ調整」で合わせてください。BPM推定が外れていると後半ほどずれます（BPM欄でも調整可）。`,
        "playing",
      );
      startVisuals();
    } catch (err) {
      setStatus(`✕ 元音源を再生できませんでした: ${err?.message ?? err}`, "error");
      playBtn.disabled = false;
    }
    return;
  }
  // フォールバックの一時停止からの再開
  if (fallbackMode === "mp3" && fallbackAudio && isDefaultSong) {
    await fallbackAudio.play(); playing = true; stopBtn.disabled = false;
    setStatus("▶ 再生中（フォールバックmp3）。", "playing"); startVisuals(); return;
  }
  if (fallbackMode === "synth" && synthPlayer && synthPausedTotal !== null) {
    await audioCtx?.resume().catch(() => {});
    synthPlayer.start(synthPausedTotal,
      { countInBars: $("countIn")?.checked ? 1 : 0 });
    synthPausedTotal = null;
    playing = true; stopBtn.disabled = false;
    setStatus(`▶ 再生中（フォールバック・簡易シンセ / ${curBars.length}小節ループ / BPM${curBpm}）。`, "playing");
    startVisuals(); return;
  }
  try {
    // 1) クリック直後（ユーザー操作の文脈内）に AudioContext を起こす
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)({
        latencyHint: "interactive",
      });
    }
    setStatus(`AudioContext を起動中…（state: ${audioCtx.state}）`, "loading");
    await withTimeout(audioCtx.resume(), 3000, "AudioContext.resume()").catch(() => {});
    if (audioCtx.state !== "running") {
      setStatus(
        `⚠ 音声がまだ有効になっていません（AudioContext: ${audioCtx.state}）。\n` +
          `もう一度「▶ 再生」を押してください。`,
        "error",
      );
      playBtn.disabled = false;
      return;
    }

    // エンジンが一度失敗したら、毎回タイムアウトを待たず即フォールバック
    // （エンジンを再試行したい場合はページを再読み込み）
    if (engineBroken) {
      await startFallback(null);
      return;
    }

    // 2) エンジンの事前読み込み（段階表示で、どこで止まるか分かるように）
    //    公式エディタと同じ配置: ページ直下 engine/worklet.js + engine/music-engine.wasm
    const base = new URL("./", import.meta.url);
    if (!engineReady) {
      setStatus("エンジン取得中…（1/3 WASMダウンロード）", "loading");
      const wasmRes = await withTimeout(
        fetch(new URL("engine/music-engine.wasm", base)),
        15000,
        "WASM取得",
      );
      if (!wasmRes.ok) throw new Error(`WASM取得失敗: HTTP ${wasmRes.status}`);
      setStatus("エンジン取得中…（2/3 WASMコンパイル）", "loading");
      await withTimeout(
        WebAssembly.compile(await wasmRes.arrayBuffer()),
        15000,
        "WASMコンパイル",
      );
      setStatus("エンジン取得中…（3/3 AudioWorklet登録）", "loading");
      await withTimeout(
        audioCtx.audioWorklet.addModule(new URL("engine/worklet.js", base).href),
        6000,
        "AudioWorklet登録（addModule）",
      );
      engineReady = true;
    }

    // 3) Player 生成（起動済み context を渡す）と読み込み
    if (!player) {
      player = new Player({
        context: audioCtx,
        base,
        cache: false,
        intensity: Number(slider.value),
        onProgress: (p) => {
          setStatus(
            `サンプル読み込み中… ${p.done} / ${p.total} 件` +
              (p.bytes ? `（${(p.bytes / 1024).toFixed(0)} KB取得）` : "") +
              `\nAudioContext: ${audioCtx.state}`,
            "loading",
          );
        },
      });
    }
    if (!loaded) {
      setStatus("楽曲をコンパイルしてエンジンを読み込み中…", "loading");
      await withTimeout(player.load(makeSongFromBars(curBars, curBpm, curInstrument, effectiveKuiFlags())), 30000, "エンジン読み込み（load）");
      loaded = true;
      if (player.warnings.length) console.warn("warnings:", player.warnings);
      if (player.missing.length) console.warn("missing:", player.missing);
    }

    // 3) 再生開始
    setStatus("再生開始中…", "loading");
    if (playing === false && anchor.pos > 0) {
      await player.resume();
    } else {
      await player.play(0);
      anchor = { pos: 0, at: performance.now() };
    }
    playing = true;
    stopBtn.disabled = false;
    setStatus(
      `▶ 再生中（${curBars.length}小節ループ / BPM${curBpm}）。コードチャートの青い所がいまのコードです。` +
        (player.missing.length
          ? `\n⚠ 読み込めなかった音: ${player.missing.join(", ")}（その音だけ鳴りません）`
          : ""),
      "playing",
    );
    startVisuals();
  } catch (err) {
    console.error(err);
    // AudioWorklet が使えない環境ではエラーで止めずフォールバック再生へ。
    // デフォルト曲=事前描画mp3、取り込んだ進行=簡易シンセ（startFallback）。
    if (/AudioWorklet|エンジン読み込み|WASM/.test(String(err?.message ?? err))) {
      engineBroken = true;
      try {
        await startFallback(String(err?.message ?? err));
      } catch (fbErr) {
        console.error(fbErr);
        playing = false;
        stopVisuals();
        setStatus(
          `✕ フォールバック再生も失敗しました: ${fbErr?.message ?? fbErr}\n` +
            `エンジン失敗理由: ${err?.message ?? err}`,
          "error",
        );
        playBtn.disabled = false;
      }
      return;
    }
    // 固まった Player は捨てて、次回クリックで作り直せるようにする
    try { player?.dispose(); } catch {}
    player = null;
    loaded = false;
    playing = false;
    stopVisuals();
    clearHighlights();
    setStatus(
      `✕ エラー: ${err?.message ?? err}\n` +
        `AudioContext: ${audioCtx?.state ?? "なし"}。もう一度「▶ 再生」で再試行できます。`,
      "error",
    );
    playBtn.disabled = false;
  }
});

// いま鳴っているものを止める（再開位置は各方式で保持）
async function pauseCurrent() {
  if (stemPlaying) {
    pauseStems();
    originalPlaying = false;
  } else if (originalPlaying && originalAudio) {
    originalAudio.pause();
    originalPlaying = false;
  } else if (fallbackMode === "synth" && synthPlayer && playing) {
    synthPausedTotal = synthPlayer.pause();
  } else if (fallbackMode === "mp3" && fallbackAudio) {
    fallbackAudio.pause();
  } else if (player && playing) {
    await player.pause();
  }
  playing = false;
  stopVisuals();
}

stopBtn.addEventListener("click", async () => {
  await pauseCurrent();
  setStatus("■ 停止中。「▶ 再生」で続きから再開します。");
  syncTransportButtons();
});

// ---------- いつでも止められる操作（下部固定バー＋スペースキー） ----------
// mochi指摘: 再生が始まると自動スクロールで画面がコード表示に張り付き、
// 停止ボタンまで戻るのが苦労する。ボタンは下部固定（index.html #transport）。
const isFormTarget = (el) =>
  el && (el.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));

// スペースキーで再生/停止（入力欄・選択欄にフォーカスがある時は除く。
// ボタンにフォーカスがある時はブラウザ標準のボタン操作に任せて二重発火を防ぐ）
window.addEventListener("keydown", (e) => {
  if (e.code !== "Space" || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.defaultPrevented || isFormTarget(e.target) || e.target?.tagName === "BUTTON"
      || e.target?.closest?.(".chord")) return; // コード選択のスペースと二重にしない
  e.preventDefault(); // ページスクロールを止める
  if (!stopBtn.disabled) stopBtn.click();
  else if (!playBtn.disabled) playBtn.click();
});

// 手動スクロールしたら自動スクロールを止める（勝手に引き戻されない）。
// 再開は下部固定バーのチェックを入れ直すだけ。プログラムによる
// scrollIntoView では wheel/touchmove は発火しないので誤検知しない。
function suspendAutoScrollByUser() {
  if (!playing || !autoScrollEl?.checked) return;
  autoScrollEl.checked = false;
  if (transportNoteEl)
    transportNoteEl.textContent =
      "手動スクロールで自動スクロールを止めました（チェックで再開／スペースキーで停止）";
}
window.addEventListener("wheel", suspendAutoScrollByUser, { passive: true });
window.addEventListener("touchmove", suspendAutoScrollByUser, { passive: true });
window.addEventListener("keydown", (e) => {
  if (isFormTarget(e.target)) return;
  if (["PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown"].includes(e.key))
    suspendAutoScrollByUser();
});
autoScrollEl?.addEventListener("change", () => {
  if (transportNoteEl)
    transportNoteEl.textContent = toggleNotice("autoScroll", autoScrollEl.checked);
});

// ---------- 視覚表示 ----------
const meterData = new Uint8Array(2048);

const stabArmed = () => Number(slider.value) >= 0.5;

function drawMeter(analyser) {
  if (!analyser) return;
  analyser.getByteTimeDomainData(meterData);
  let sum = 0;
  for (let i = 0; i < meterData.length; i++) {
    const v = (meterData[i] - 128) / 128;
    sum += v * v;
  }
  const rms = Math.sqrt(sum / meterData.length);
  meterEl.style.width = `${Math.min(100, rms * 220)}%`;
}

function draw() {
  if (!playing) return;

  // 元音源: 再生位置＋ずれ調整をそのまま小節位置にする（ループしない）
  if (originalPlaying && (stemBuffers || originalAudio)) {
    const t = stemBuffers ? stemCurrentTime() : originalAudio.currentTime;
    drawAt(Math.max(0, t + originalOffset), false);
    rafId = requestAnimationFrame(draw);
    return;
  }
  if (fallbackMode === "mp3" && fallbackAudio) {
    drawAt(fallbackAudio.currentTime, true);
    rafId = requestAnimationFrame(draw);
    return;
  }
  if (fallbackMode === "synth" && synthPlayer) {
    const pos = synthPlayer.totalPos();
    if (pos < 0) { // カウントイン中
      const beat = Math.floor((pos + secPerBar()) / (secPerBar() / BEATS_PER_BAR)) + 1;
      const text = `カウントイン ${Math.max(1, Math.min(4, beat))} / 4`;
      if (text !== lastCounterText) { lastCounterText = text; counterEl.textContent = text; }
      drawMeter(synthPlayer.analyser);
      rafId = requestAnimationFrame(draw);
      return;
    }
    const info = synthPlayer.positionInfo();
    if (info) {
      // テンポマップで小節長が違うため、秒換算せず小節/位相をそのまま渡す
      drawAt(barPhaseToPos(curTempoMap, curBpm, curBars.length, info.bar, info.phase), true, {
        loops: info.loops, bar: info.bar, phase: info.phase,
        nextBar: loopNextBar(curLoopRange, info.bar, curBars.length),
      });
    } else drawAt(pos, true);
    drawMeter(synthPlayer.analyser);
    rafId = requestAnimationFrame(draw);
    return;
  }
  if (!player) return;
  // 位置: エンジン報告値をアンカーに補間
  const reported = player.position();
  const now = performance.now();
  if (Math.abs(reported - anchor.pos) > 0.001) anchor = { pos: reported, at: now };
  let pos = anchor.pos + (now - anchor.at) / 1000;
  if (pos >= loopSec()) pos %= loopSec();
  drawAt(player.loops() * loopSec() + pos, true);
  drawMeter(player.analyser());
  rafId = requestAnimationFrame(draw);
}

// totalPos: 通算秒。wrap=true はループ再生（伴奏）、false は元音源（範囲外あり）
// 一曲通し（100小節超）でも重くならないよう、毎フレーム触るのは
// 「いまの小節」だけにし、前の小節・食い先は小節が変わった時だけ戻す。
function resetBarVisual(i) {
  const e = barEls[i];
  if (!e) return;
  e.bar.classList.remove("now");
  e.progress.style.width = "0%";
  e.kuiBanner.classList.remove("flash");
  e.kuiBanner.textContent = `↪ 4拍目末尾で食って ${curBars[(i + 1) % curBars.length][0]} へ`;
  e.kuiZone.classList.remove("on");
  e.cells.forEach((c) => c.classList.remove("on"));
  e.uras.forEach((u) => u.classList.remove("stab"));
  e.chords.forEach((c) => c.classList.remove("now", "kui"));
}
const chartWrapEl = $("chartWrap");
function updatePatternVisibility(nowBar = -1) {
  const accompPlaying = playing && playMode === "accomp";
  chartWrapEl.classList.toggle("hidePattern", !accompPlaying);
  const flags = effectiveKuiFlags();
  const kuiHere = accompPlaying && nowBar >= 0 &&
    (fallbackMode === "mp3" || !!flags[nowBar]); // mp3は食い入りで描画済み
  chartWrapEl.classList.toggle("hideKui", !kuiHere);
  return kuiHere;
}
function drawAt(totalPos, wrap, opts = {}) {
  const n = curBars.length;
  const barFloat = totalPos / secPerBar();
  const absBar = opts.bar ?? Math.floor(barFloat);
  const barPhase = opts.phase ?? (barFloat - Math.floor(barFloat)); // 0..1（小節内）
  const beatFloat = barPhase * BEATS_PER_BAR;
  const beatIdx = Math.floor(beatFloat);
  const kuiHere = updatePatternVisibility(wrap ? ((absBar % n) + n) % n : -1);
  const kui = kuiHere && barPhase >= KUI_AT - 1e-4;
  const inRange = wrap || absBar < n;
  const barIdx = wrap ? ((absBar % n) + n) % n : absBar;
  const loops = opts.loops ?? (wrap ? Math.floor(absBar / n) : 0);
  const dispSec = opts.bar != null ? totalPos : (wrap ? totalPos % loopSec() : totalPos);

  const counterText = inRange
    ? `小節 ${barIdx + 1} / ${n}　拍 ${beatIdx + 1}` +
      (kui ? ` <small>↪ 食い！次コード先取り中</small>` : "") +
      (wrap
        ? ` <small>ループ ${loops + 1}回目 / ${dispSec.toFixed(1)}秒` +
          (curLoopRange.enabled && fallbackMode === "synth"
            ? ` / A-B ${curLoopRange.start + 1}〜${curLoopRange.end + 1}小節` : "") +
          `</small>`
        : ` <small>元音源 ${dispSec.toFixed(1)}秒</small>`)
    : `小節 ${absBar + 1} / ${n}　拍 ${beatIdx + 1}` +
      ` <small>チャート範囲外（解析は${n}小節まで）/ 元音源 ${dispSec.toFixed(1)}秒</small>`;
  if (counterText !== lastCounterText) {
    lastCounterText = counterText;
    counterEl.innerHTML = counterText;
  }

  const nowBar = inRange ? barIdx : -1;
  const nextIdx = opts.nextBar ?? (wrap ? (barIdx + 1) % n : barIdx + 1);
  const kuiTarget = kui && inRange && nextIdx < n ? nextIdx : -1;

  if (nowBar !== lastDrawnBar) {
    if (lastDrawnBar >= 0) resetBarVisual(lastDrawnBar);
    lastDrawnBar = nowBar;
    // 一曲通し再生では現在小節が見えるよう自動スクロール（切替可）
    if (nowBar >= 0 && playing && autoScrollEl?.checked)
      barEls[nowBar].bar.scrollIntoView({ block: "nearest", behavior: scrollBehavior() });
  }
  if (kuiTarget !== lastKuiTarget) {
    if (lastKuiTarget >= 0 && lastKuiTarget !== nowBar)
      barEls[lastKuiTarget].chords[0].classList.remove("kui");
    lastKuiTarget = kuiTarget;
  }
  if (nowBar < 0) return;

  const e = barEls[nowBar];
  const armed = stabArmed();
  e.bar.classList.add("now");
  e.progress.style.width = `${barPhase * 100}%`;
  e.playhead.style.left = `${barPhase * 100}%`;
  e.kuiBanner.classList.toggle("flash", kui);
  const banner = kui
    ? `↪ ここで食ってる！ ${curBars[nextIdx % n][0]} を先取り中`
    : `↪ 4拍目末尾で食って ${curBars[nextIdx % n][0]} へ`;
  if (e.kuiBanner.textContent !== banner) e.kuiBanner.textContent = banner;
  e.kuiZone.classList.toggle("on", kui);
  const inUra = beatFloat - beatIdx >= 0.5;
  e.cells.forEach((cell, beat) => {
    cell.classList.toggle("on", beat === beatIdx);
    e.uras[beat].classList.toggle("stab", armed && beat === beatIdx && inUra);
  });
  // コードスロットごとの担当範囲（拍）でハイライトする
  const beats = slotBeats(curBars[nowBar]);
  const slotRanges = curBars[nowBar].length === 1
    ? [[0, 2], [2, 4]]
    : beats.map((b, s) => [b, beats[s + 1] ?? 4]);
  e.chords.forEach((c, slot) => {
    const [from, to] = slotRanges[slot] ?? [0, 4];
    c.classList.toggle("now", !kui && beatFloat >= from && beatFloat < to);
    if (slot === 0 && kuiTarget !== nowBar) c.classList.remove("kui");
  });
  if (kuiTarget >= 0) barEls[kuiTarget].chords[0].classList.add("kui");
}

function startVisuals() {
  stopVisuals();
  rafId = requestAnimationFrame(draw);
}
function stopVisuals() {
  chartWrapEl.classList.add("hideKui", "hidePattern");
  if (rafId !== null) cancelAnimationFrame(rafId);
  rafId = null;
  meterEl.style.width = "0%";
}


// ---------- 元音源（解析した元の曲） ----------
// 元音源が無いのに元音源モードを選べて、再生で初めて弾かれる迷いをなくす。
// 無くなったら伴奏モードへ戻し、ずれ調整も止めて理由をtitleで出す。
function syncOriginalAvailability() {
  const has = !!(originalAudio || stemBuffers);
  const radio = $("playModeOriginal");
  if (radio) {
    radio.disabled = !has;
    radio.title = has
      ? "元の曲を流しながらコード進行を追います"
      : "元音源がありません。先に音声ファイルを解析してください";
  }
  const off = $("offsetInput");
  if (off) {
    off.disabled = !has;
    off.title = has
      ? "小節頭がずれる時に、チャート表示を秒単位で進め／遅らせます"
      : "元音源を解析すると、ずれ調整が使えます";
  }
  if (!has && playMode === "original") {
    playMode = "accomp";
    document.querySelectorAll('input[name="playMode"]').forEach((r) => {
      r.checked = r.value === "accomp";
    });
  }
  return has;
}
function clearOriginalAudio(keepPlayMode = false) {
  const hadOffset = originalOffset !== 0;
  originalOffset = 0; // 前の曲のずれ調整を次の曲へ持ち越さない
  const offInput = $("offsetInput");
  if (offInput) offInput.value = 0;
  clearStems();
  $("compareBox").style.display = "none";
  if (originalAudio) originalAudio.pause();
  if (originalUrl) URL.revokeObjectURL(originalUrl);
  originalAudio = null; originalUrl = null; originalName = "";
  originalPlaying = false;
  $("originalInfo").textContent = "元音源: なし（音声ファイルを解析すると、元の曲を流しながら進行を追えます）";
  if (!keepPlayMode) syncOriginalAvailability();
  return hadOffset;
}
function setOriginalAudio(file, durationSec) {
  const hadOffset = clearOriginalAudio(true); // 入れ替えの途中で伴奏モードへ戻さない
  originalUrl = URL.createObjectURL(file);
  originalAudio = new Audio(originalUrl);
  originalName = file.name;
  originalAudio.addEventListener("ended", () => {
    if (!originalPlaying) return;
    originalPlaying = false; playing = false;
    stopVisuals();
    playBtn.disabled = false; stopBtn.disabled = true;
    setStatus("■ 元音源の再生が終わりました。「▶ 再生」で最初から流せます。");
  });
  $("originalInfo").textContent =
    `元音源: ${file.name}（${durationSec.toFixed(1)}秒）。再生モードを「元音源再生」にすると、元の曲に合わせてチャートが進みます。`
    + (hadOffset ? "ずれ調整は前の曲のものだったので0秒に戻しました。" : "");
  syncOriginalAvailability();
}
syncOriginalAvailability();

// 再生モード切替（伴奏 ⇄ 元音源）。再生中なら止めてから切り替える。
document.querySelectorAll('input[name="playMode"]').forEach((radio) => {
  radio.addEventListener("change", async (e) => {
    if (!e.target.checked) return;
    const wasPlaying = playing;
    if (playing) await pauseCurrent();
    playMode = e.target.value;
    playBtn.disabled = false; stopBtn.disabled = true;
    setStatus(playModeNotice(playMode, wasPlaying,
      playMode === "original" && (originalAudio || stemBuffers) ? originalName : ""));
  });
});
document.querySelectorAll('input[name="kuiMode"]').forEach((radio) => {
  radio.addEventListener("change", (e) => {
    if (!e.target.checked) return;
    kuiMode = e.target.value;
    loaded = false; // エンジン曲は次回再生時に作り直す（シンセは即反映）
    saveAutosave();
    setStatus(
      kuiMode === "detected"
        ? "伴奏の食い: 判別結果に従います（原曲で食ってると判別した小節だけ先取り）。"
        : kuiMode === "on"
          ? "伴奏の食い: 全小節ON（演出。原曲が食ってるという意味ではありません）。"
          : "伴奏の食い: OFF（次コードは小節頭で鳴ります）。",
    );
  });
});
$("offsetInput").addEventListener("input", (e) => {
  originalOffset = clampOffset(e.target.value).offset;
});
$("offsetInput").addEventListener("change", (e) => {
  const { offset, fixed } = clampOffset(e.target.value);
  e.target.value = offset;
  originalOffset = offset;
  setStatus(fixed
    ? `ずれ調整は-30〜30秒で入れてください。${offsetLabel(offset)}に直しました。`
    : `ずれ調整: ${offsetLabel(offset)}ようにしました（元音源再生のチャート表示に効きます）。`);
});
for (const [id, kind] of [["metronome", "metronome"], ["countIn", "countIn"],
    ["useDemucs", "useDemucs"]])
  $(id)?.addEventListener("change", (e) => setStatus(toggleNotice(kind, e.target.checked)));

// 小節カードのクリック: コード=編集選択 / 小節ボタン=追加・複製・削除 /
// それ以外=その小節へ移動（元音源／シンセ）
chartEl.addEventListener("click", (e) => {
  const barEl = e.target.closest(".bar");
  if (!barEl) return;
  const idx = barEls.findIndex((x) => x.bar === barEl);
  if (idx < 0) return;
  const toolBtn = e.target.closest("[data-bar-action]");
  if (toolBtn) {
    const action = toolBtn.dataset.barAction;
    if (action === "insert") doEdit({ type: "insertBar", index: idx + 1 }, `${idx + 1}小節目の後ろに小節を追加`);
    else if (action === "duplicate") doEdit({ type: "duplicateBar", bar: idx }, `${idx + 1}小節目を複製`);
    else if (action === "delete") doEdit({ type: "deleteBar", bar: idx }, `${idx + 1}小節目を削除`);
    return;
  }
  const chordEl = e.target.closest(".chord");
  if (chordEl) {
    const slot = Number(chordEl.dataset.slot) || 0;
    selectChord(idx, slot);
    const panel = $("editPanel");
    if (panel) panel.open = true; // 直す場所を開いておく（画面は動かさない）
    setStatus(chordSelectNotice(idx,
      slotBeats(curBars[idx])[slot] ?? slot * 2,
      curBars[idx][slot] ?? curBars[idx][0]));
    return;
  }
  selectChord(idx, 0);
  const targetPos = idx * secPerBar();
  const seekKind = playMode === "original" && (stemBuffers || originalAudio)
    ? "original"
    : playMode !== "original" && fallbackMode === "synth" && synthPlayer
      ? "synth" : "none";
  setStatus(barSeekNotice(idx, seekKind, playing));
  if (playMode === "original" && stemBuffers) {
    stemOffset = Math.max(0, targetPos - originalOffset);
    if (stemPlaying) { stopStemSources(); startStemSources(); }
    else drawAt(Math.max(0, stemOffset + originalOffset), false);
  } else if (playMode === "original" && originalAudio) {
    originalAudio.currentTime = Math.max(0, targetPos - originalOffset);
    if (!playing) drawAt(Math.max(0, originalAudio.currentTime + originalOffset), false);
  } else if (fallbackMode === "synth" && synthPlayer) {
    const synthPos = barPhaseToPos(curTempoMap, curBpm, curBars.length, idx, 0);
    if (playing) synthPlayer.start(synthPos);
    else { synthPausedTotal = synthPos; drawAt(synthPos, true, { bar: idx, phase: 0, loops: 0 }); }
  }
});


// コードはキーボードでも選べる（Enter／スペース。スペース再生と二重にしない）
chartEl.addEventListener("keydown", (e) => {
  const chordEl = e.target.closest?.(".chord");
  if (!chordEl || (e.key !== "Enter" && e.key !== " ")) return;
  e.preventDefault();
  const barEl = e.target.closest(".bar");
  const idx = barEls.findIndex((x) => x.bar === barEl);
  if (idx < 0) return;
  const slot = Number(chordEl.dataset.slot) || 0;
  selectChord(idx, slot);
  const panel = $("editPanel");
  if (panel) panel.open = true;
  setStatus(chordSelectNotice(idx,
    slotBeats(curBars[idx])[slot] ?? slot * 2,
    curBars[idx][slot] ?? curBars[idx][0]));
  // 再描画でフォーカスが消えるため、同じコードへ戻す
  barEls[idx]?.chords[Number(chordEl.dataset.slot) || 0]?.focus();
});

// 小節カードのドラッグ並べ替え（HTML5 drag&drop）。移動先カードの位置へ
// moveBar する（メロディ・セクション追従、食い判別は無効化）。
let dragBarIdx = null;
let dragChord = null; // {bar, slot} コード入れ替え用
chartEl.addEventListener("dragstart", (e) => {
  const barEl = e.target.closest(".bar");
  if (!barEl || e.target.closest("button")) { e.preventDefault(); return; }
  const chordEl = e.target.closest(".chord");
  e.dataTransfer.effectAllowed = "move";
  if (chordEl) {
    dragChord = { bar: Number(barEl.dataset.barIndex), slot: Number(chordEl.dataset.slot) || 0 };
    dragBarIdx = null;
    try { e.dataTransfer.setData("text/plain", `chord:${dragChord.bar}/${dragChord.slot}`); } catch {}
    return;
  }
  dragBarIdx = Number(barEl.dataset.barIndex);
  try { e.dataTransfer.setData("text/plain", String(dragBarIdx)); } catch {}
});
chartEl.addEventListener("dragover", (e) => {
  const barEl = e.target.closest(".bar");
  if (!barEl || (dragBarIdx === null && !dragChord)) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = "move";
  if (dragChord) {
    const chordEl = e.target.closest(".chord");
    for (const x of barEls) x.chords.forEach((c) =>
      c.classList.toggle("dragOverChord", c === chordEl));
  } else {
    for (const x of barEls) x.bar.classList.toggle("dragOver", x.bar === barEl);
  }
});
chartEl.addEventListener("dragleave", (e) => {
  if (!chartEl.contains(e.relatedTarget))
    for (const x of barEls) x.bar.classList.remove("dragOver");
});
chartEl.addEventListener("drop", (e) => {
  const barEl = e.target.closest(".bar");
  for (const x of barEls) {
    x.bar.classList.remove("dragOver");
    x.chords.forEach((c) => c.classList.remove("dragOverChord"));
  }
  if (!barEl || (dragBarIdx === null && !dragChord)) return;
  e.preventDefault();
  const to = Number(barEl.dataset.barIndex);
  if (dragChord) {
    const chordEl = e.target.closest(".chord");
    const from = dragChord;
    dragChord = null;
    if (!chordEl) { setStatus(dragNoopNotice("chordOutside")); return; }
    const toSlot = Number(chordEl.dataset.slot) || 0;
    if (from.bar === to && from.slot === toSlot) {
      setStatus(dragNoopNotice("chordSame")); return;
    }
    doEdit({ type: "swapChords", fromBar: from.bar, fromSlot: from.slot, toBar: to, toSlot },
      `${from.bar + 1}小節目のコードと${to + 1}小節目のコードを入れ替え`);
    return;
  }
  const from = dragBarIdx;
  dragBarIdx = null;
  if (from !== to)
    doEdit({ type: "moveBar", from, to },
      `${from + 1}小節目を${to + 1}小節目の位置へドラッグ移動`);
  else setStatus(dragNoopNotice("barSame"));
});
chartEl.addEventListener("dragend", () => {
  dragBarIdx = null;
  dragChord = null;
  for (const x of barEls) {
    x.bar.classList.remove("dragOver");
    x.chords.forEach((c) => c.classList.remove("dragOverChord"));
  }
});

// ---------- 編集（DAW化の核） ----------
// mochi「きみは自分でいじれるDAW完成させなきゃいけないんだから」
// コード選択→ルート/種類/ベース音の変更、小節の追加・複製・削除、Undo/Redo。
// 編集は curBars を直接書き換えるので、伴奏再生（シンセは次の小節から、
// エンジンは再読み込み）・MIDI・Walzer書き出しにそのまま反映される。
const editRootEl = $("editRoot");
const editQualityEl = $("editQuality");
const editBassEl = $("editBass");
for (const root of EDIT_ROOTS) {
  editRootEl.add(new Option(root, root));
  editBassEl.add(new Option(root, root));
}
editBassEl.insertBefore(new Option("（ルートと同じ）", ""), editBassEl.firstChild);
for (const [value, label] of EDIT_QUALITIES)
  editQualityEl.add(new Option(label ? `${value || "（なし）"} ${label}` : value, value));

function snapshotForHistory() {
  return { bars: curBars, kui: curKui, selBar, selSlot, isDefaultSong, bassEstimateValid, melody: curMelody, sections: curSections, tempoMap: curTempoMap };
}
function selectedChordName() {
  const bar = curBars[selBar] ?? ["C"];
  return bar[Math.min(selSlot, bar.length - 1)] ?? "C";
}
function refreshEditUi() {
  selBar = Math.max(0, Math.min(selBar, curBars.length - 1));
  const bar = curBars[selBar];
  selSlot = Math.max(0, Math.min(selSlot, Math.max(1, bar.length - 1)));
  const name = selectedChordName();
  const beats = slotBeats(bar);
  const beat = bar.length === 1 ? selSlot * 2 : (beats[selSlot] ?? 0);
  $("editSelected").textContent =
    `選択中: ${selBar + 1}小節目 ${beat + 1}拍目「${name}」（全${curBars.length}小節）`;
  const parsed = parseChordForEdit(name);
  const editable = !!parsed;
  for (const el of [editRootEl, editQualityEl, editBassEl]) el.disabled = !editable;
  if (parsed) {
    editRootEl.value = parsed.root;
    editQualityEl.value = parsed.quality;
    editBassEl.value = parsed.bass;
  } else {
    $("editSelected").textContent += " ※このコード表記は編集UI未対応（追加・複製・削除は可）";
  }
  const delBtn = $("editDeleteBtn");
  delBtn.disabled = curBars.length <= 1;
  delBtn.title = delBtn.disabled ? "最後の1小節は削除できません" : "選択中の小節を削除します（元に戻すで戻せます）";
  const ml = $("editMoveLeftBtn"), mr = $("editMoveRightBtn");
  if (ml) { ml.disabled = selBar <= 0; ml.title = ml.disabled ? "先頭の小節なので前へ動かせません" : "選択中の小節を1つ前へ動かします"; }
  if (mr) { mr.disabled = selBar >= curBars.length - 1; mr.title = mr.disabled ? "最後の小節なので後ろへ動かせません" : "選択中の小節を1つ後ろへ動かします"; }
  const editTitles = [
    [editRootEl, "選択中のコードのルート（土台の音）を変えます"],
    [editQualityEl, "選択中のコードの種類（響き方）を変えます"],
    [editBassEl, "ベース音を別に付けると分数コード（例: C/E）になります"],
  ];
  for (const [el, ok] of editTitles) {
    el.title = editable ? ok : "このコード表記はここでは直せません（小節の追加・複製・削除はできます）";
    el.setAttribute("aria-label", el.title);
  }
  const dynTitles = [
    ["editInsertBtn", `${selBar + 1}小節目の後ろに小節を追加します（元に戻すで戻せます）`],
    ["editDuplicateBtn", `${selBar + 1}小節目を複製します（元に戻すで戻せます）`],
    ["sectionSetBtn", `${selBar + 1}小節目にセクション名を付けます`],
    ["loopSetABtn", `${selBar + 1}小節目をA-Bループの始まり（A）にします`],
    ["loopSetBBtn", `${selBar + 1}小節目をA-Bループの終わり（B）にします`],
    ["barTempoSetBtn", `${selBar + 1}小節目だけ速さ（BPM）を変えます`],
  ];
  for (const [id, title] of dynTitles) { const el = $(id); if (el) el.title = title; }
  if (typeof renderRoll === "function") renderRoll();
  const secInput = $("sectionInput");
  if (secInput && document.activeElement !== secInput)
    secInput.value = curSections[selBar] ?? "";
  const jump = $("sectionJump");
  if (jump) {
    jump.innerHTML = "";
    for (const { bar, label } of sectionList(curSections, curBars.length)) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "editBtn";
      btn.textContent = `${label}（${bar + 1}小節目）`;
      btn.title = `${bar + 1}小節目「${label}」へ移動します`;
      btn.setAttribute("aria-label", `${bar + 1}小節目「${label}」へ移動`);
      btn.addEventListener("click", () => {
        selectChord(bar, 0);
        barEls[bar]?.bar.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
        setStatus(`${bar + 1}小節目「${label}」へ移動しました（コードを直す欄でこの小節を編集できます）。`);
      });
      jump.appendChild(btn);
    }
  }
  const tempoInput = $("barTempoInput"), tempoInfo = $("tempoInfo");
  if (tempoInput && document.activeElement !== tempoInput)
    tempoInput.value = curTempoMap[selBar] ?? "";
  if (tempoInfo) {
    const changed = curTempoMap.filter(Boolean).length;
    tempoInfo.textContent = curTempoMap[selBar]
      ? `${selBar + 1}小節目はBPM${curTempoMap[selBar]}（基本BPM${curBpm}、変更${changed}小節）`
      : `${selBar + 1}小節目は基本BPM${curBpm}（変更${changed}小節）`;
  }
  const voicingSel = $("voicingSelect");
  if (voicingSel && voicingSel.value !== curVoicing) voicingSel.value = curVoicing;
  const secClear = $("sectionClearBtn");
  if (secClear) { secClear.disabled = !curSections[selBar];
    secClear.title = secClear.disabled ? "この小節にはセクション名が付いていません" : "この小節のセクション名を消します"; }
  const tempoClear = $("barTempoClearBtn");
  if (tempoClear) { tempoClear.disabled = !curTempoMap[selBar];
    tempoClear.title = tempoClear.disabled ? "この小節は基本BPMのままです" : "この小節を基本BPMに戻します"; }
  syncRangeUi();
  syncSongInfo();
  const undoBtn = $("undoBtn"), redoBtn = $("redoBtn");
  undoBtn.disabled = !editHistory.canUndo;
  redoBtn.disabled = !editHistory.canRedo;
  undoBtn.title = undoBtn.disabled ? "戻せる編集がまだありません" : "直前の編集を取り消します（Ctrl+Z）";
  redoBtn.title = redoBtn.disabled ? "やり直せる編集がまだありません" : "取り消した編集をやり直します（Ctrl+Shift+Z）";
}
function selectChord(barIdx, slot) {
  selBar = barIdx;
  selSlot = slot;
  buildChart();
  refreshEditUi();
}

// 編集後に再生へ反映する。シンセは getState 経由で次の小節から新進行、
// エンジンは同じ位置で再読み込み、事前描画mp3は編集で無効になるため
// シンセへ切り替える。元音源/ステム再生は止めない（位置対応がずれる旨は表示）。
let engineReloading = false;
async function reflectEditInPlayback() {
  loaded = false;
  if (fallbackMode === "mp3") {
    const wasPlaying = playing;
    fallbackAudio?.pause();
    fallbackMode = null;
    if (wasPlaying && playMode === "accomp") {
      await startFallback("編集したため事前描画mp3は使えません");
    }
    return;
  }
  if (player && playing && playMode === "accomp" && !engineReloading) {
    engineReloading = true;
    try {
      const pos = player.position() % loopSec();
      await player.pause();
      await withTimeout(
        player.load(makeSongFromBars(curBars, curBpm, curInstrument, effectiveKuiFlags())),
        30000, "編集反映のエンジン再読み込み");
      loaded = true;
      anchor = { pos, at: performance.now() };
      await player.play(pos);
    } catch (err) {
      console.error(err);
      playing = false;
      stopVisuals();
      playBtn.disabled = false; stopBtn.disabled = true;
      setStatus(`編集は反映済みですが、エンジン再読み込みに失敗しました: ${err?.message ?? err}\n「▶ 再生」で鳴らし直してください。`, "error");
    } finally {
      engineReloading = false;
    }
  }
}

async function doEdit(op, description) {
  let next;
  try {
    next = applyEdit({ bars: curBars, kui: curKui }, op);
  } catch (err) {
    setStatus(`✕ 編集できませんでした: ${err?.message ?? err}`, "error");
    return;
  }
  editHistory.push(snapshotForHistory());
  curMelody = shiftMelodyForEdit(curMelody, op, rangeMelodyClipboard);
  curSections = shiftSectionsForEdit(curSections, op, next.bars.length, rangeSectionClipboard);
  curTempoMap = shiftTempoForEdit(curTempoMap, op, next.bars.length, rangeTempoClipboard);
  curBars = next.bars;
  curKui = next.kui;
  curMelody = normalizeMelody(curMelody, curBars.length);
  isDefaultSong = false; // 編集したらデフォルト曲の事前描画mp3とは別物
  if (!["setChord", "transpose", "moveBar", "swapChords"].includes(op.type)) bassEstimateValid = false;
  if (op.type === "insertBar") { selBar = op.index; selSlot = 0; }
  if (op.type === "duplicateBar") { selBar = op.bar + 1; selSlot = 0; }
  if (op.type === "deleteBar") { selBar = Math.min(op.bar, curBars.length - 1); selSlot = 0; }
  if (op.type === "pasteBars") { selBar = op.index; selSlot = 0; }
  if (op.type === "deleteRange") { selBar = Math.min(op.start, curBars.length - 1); selSlot = 0; }
  if (op.type === "moveBar") { selBar = op.to; selSlot = 0; }
  if (op.type === "swapChords") { selBar = op.toBar; selSlot = op.toSlot; }
  syncLoopUi(); // 小節数が変わったらA-B範囲を収める
  buildChart();
  refreshEditUi();
  setStatus(
    `✏ 編集: ${description}（全${curBars.length}小節）。伴奏・MIDI・Walzer書き出しに反映されます。` +
      (op.type !== "setChord" && op.type !== "transpose" && (originalAudio || stemBuffers)
        ? "\n※小節数を変えたため、元音源・ステムとの位置対応はずれます（MIDIのベース推定も使わなくなります）。"
        : ""),
  );
  saveAutosave();
  await reflectEditInPlayback();
}

async function doUndoRedo(which) {
  const restored = which === "undo"
    ? editHistory.undo(snapshotForHistory())
    : editHistory.redo(snapshotForHistory());
  if (!restored) { setStatus(undoRedoEmptyNotice(which)); return; }
  curBars = restored.bars;
  curKui = restored.kui;
  curMelody = normalizeMelody(restored.melody ?? [], curBars.length);
  curSections = normalizeSections(restored.sections ?? [], curBars.length);
  curTempoMap = normalizeTempoMap(restored.tempoMap ?? [], curBars.length);
  selBar = restored.selBar; selSlot = restored.selSlot;
  isDefaultSong = restored.isDefaultSong;
  bassEstimateValid = restored.bassEstimateValid;
  buildChart();
  refreshEditUi();
  setStatus(which === "undo"
    ? `↩ 元に戻しました（全${curBars.length}小節）。`
    : `↪ やり直しました（全${curBars.length}小節）。`);
  saveAutosave();
  await reflectEditInPlayback();
}

for (const el of [editRootEl, editQualityEl, editBassEl]) {
  el.addEventListener("change", () => {
    const chord = composeChord(editRootEl.value, editQualityEl.value, editBassEl.value);
    if (chord === selectedChordName()) {
      setStatus(sameValueNotice(`${selBar + 1}小節目のコード「${chord}」`)); return;
    }
    doEdit(
      { type: "setChord", bar: selBar, slot: selSlot, chord },
      `${selBar + 1}小節目を ${chord} に変更`,
    );
  });
}
$("editInsertBtn").addEventListener("click", () =>
  doEdit({ type: "insertBar", index: selBar + 1 }, `${selBar + 1}小節目の後ろに小節を追加`));
$("editDuplicateBtn").addEventListener("click", () =>
  doEdit({ type: "duplicateBar", bar: selBar }, `${selBar + 1}小節目を複製`));
$("editDeleteBtn").addEventListener("click", () =>
  doEdit({ type: "deleteBar", bar: selBar }, `${selBar + 1}小節目を削除`));
$("editMoveLeftBtn").addEventListener("click", () => {
  if (selBar > 0) doEdit({ type: "moveBar", from: selBar, to: selBar - 1 },
    `${selBar + 1}小節目を前へ移動（メロディも追従、食い判別は無効化）`);
});
$("editMoveRightBtn").addEventListener("click", () => {
  if (selBar < curBars.length - 1) doEdit({ type: "moveBar", from: selBar, to: selBar + 1 },
    `${selBar + 1}小節目を後ろへ移動（メロディも追従、食い判別は無効化）`);
});
$("sectionSetBtn").addEventListener("click", () => {
  const label = $("sectionInput").value.trim();
  if (!label) { setStatus("✕ セクション名を入れてください（例: Intro / Aメロ / サビ）。", "error"); $("sectionInput").focus(); return; }
  if (curSections[selBar] === label) {
    setStatus(sameValueNotice(`${selBar + 1}小節目のセクション名「${label}」`)); return;
  }
  editHistory.push(snapshotForHistory());
  curSections = setSection(curSections, selBar, label, curBars.length);
  buildChart(); refreshEditUi(); saveAutosave();
  setStatus(`セクション: ${selBar + 1}小節目に「${label}」を付けました（MIDIマーカー・Walzer形式・自動保存に反映。Undo可）。`);
});
$("sectionClearBtn").addEventListener("click", () => {
  if (!curSections[selBar]) return;
  editHistory.push(snapshotForHistory());
  curSections = setSection(curSections, selBar, null, curBars.length);
  buildChart(); refreshEditUi(); saveAutosave();
  setStatus(`セクション: ${selBar + 1}小節目の名前を消しました。Undo可。`);
});
$("undoBtn").addEventListener("click", () => doUndoRedo("undo"));
$("redoBtn").addEventListener("click", () => doUndoRedo("redo"));
window.addEventListener("keydown", (e) => {
  if (!(e.metaKey || e.ctrlKey) || isFormTarget(e.target)) return;
  const key = e.key.toLowerCase();
  if (key === "z" && !e.shiftKey) { e.preventDefault(); doUndoRedo("undo"); }
  else if ((key === "z" && e.shiftKey) || key === "y") { e.preventDefault(); doUndoRedo("redo"); }
});
refreshEditUi();

// ---------- DAWブラッシュアップUI（2026-12-17） ----------
// ミキサー／ドラムパターン／移調／範囲コピペ／自動保存復元。
// ミキサー・ドラムは簡易シンセとMIDIに反映（本物エンジン再生には未反映、画面に明記）。
function renderMixer() {
  const wrap = $("mixerRows");
  wrap.innerHTML = "";
  for (const [id, label] of MIXER_TRACKS) {
    const t = curMixer[id];
    const row = document.createElement("div");
    row.className = "mixerRow";
    row.innerHTML = `<span class="tname">${label}</span>
      <label style="margin:0">音量 <input type="range" min="0" max="1.5" step="0.01" value="${t.volume}" data-mix="volume" aria-label="${label}の音量"> <span data-mix="volumeVal">${Math.round(t.volume * 100)}%</span></label>
      <label style="margin:0">パン <input type="range" min="-1" max="1" step="0.01" value="${t.pan}" data-mix="pan" aria-label="${label}のパン（左・中央・右）"> <span data-mix="panVal">${panLabel(t.pan)}</span></label>
      <button type="button" class="mixerBtn${t.mute ? " muteOn" : ""}" data-mix="mute" data-mix-track="${id}" aria-pressed="${!!t.mute}" aria-label="${label}をミュート" title="${label}を消します／戻します">ミュート</button>
      <button type="button" class="mixerBtn${t.solo ? " soloOn" : ""}" data-mix="solo" data-mix-track="${id}" aria-pressed="${!!t.solo}" aria-label="${label}だけ鳴らす（ソロ）" title="${label}だけ鳴らします／戻します">ソロ</button>`;
    const volEl = row.querySelector('[data-mix="volume"]');
    const panEl = row.querySelector('[data-mix="pan"]');
    volEl.setAttribute("aria-valuetext", `${Math.round(t.volume * 100)}%`);
    panEl.setAttribute("aria-valuetext", panLabel(t.pan));
    volEl.title = `${label}の音量（簡易シンセ再生とMIDIのベロシティに反映。本物エンジン再生には未反映）`;
    panEl.title = `${label}のパン、左・中央・右（簡易シンセ再生とMIDIに反映。本物エンジン再生には未反映）`;
    volEl.addEventListener("change", (e) =>
      setStatus(sliderNotice("mixerVolume", `${label}の音量`,
        `${Math.round(Number(e.target.value) * 100)}%`)));
    volEl.addEventListener("input", (e) => {
      curMixer[id].volume = Number(e.target.value);
      row.querySelector('[data-mix="volumeVal"]').textContent =
        `${Math.round(curMixer[id].volume * 100)}%`;
      e.target.setAttribute("aria-valuetext",
        `${Math.round(curMixer[id].volume * 100)}%`);
      saveAutosave();
    });
    panEl.addEventListener("change", (e) =>
      setStatus(sliderNotice("mixerPan", `${label}のパン`, panLabel(Number(e.target.value)))));
    panEl.addEventListener("input", (e) => {
      curMixer[id].pan = Number(e.target.value);
      row.querySelector('[data-mix="panVal"]').textContent = panLabel(curMixer[id].pan);
      e.target.setAttribute("aria-valuetext", panLabel(curMixer[id].pan));
      saveAutosave();
    });
    const mixerItems = () => MIXER_TRACKS.map(([tid, tlabel]) =>
      ({ label: tlabel, mute: curMixer[tid].mute, solo: curMixer[tid].solo }));
    row.querySelector('[data-mix="mute"]').addEventListener("click", () => {
      curMixer[id].mute = !curMixer[id].mute;
      if (curMixer[id].mute) curMixer[id].solo = false;
      renderMixer(); saveAutosave();
      document.querySelector(`[data-mix-track="${id}"][data-mix="mute"]`)
        ?.focus({ preventScroll: true }); // 作り直しでキーボードの居場所を失わない
      setStatus(soloMuteNotice("ミキサー", label, "mute", curMixer[id].mute,
        mixerItems(), "簡易シンセ再生とMIDIに反映。本物エンジン再生には未反映"));
    });
    row.querySelector('[data-mix="solo"]').addEventListener("click", () => {
      curMixer[id].solo = !curMixer[id].solo;
      if (curMixer[id].solo) curMixer[id].mute = false;
      renderMixer(); saveAutosave();
      document.querySelector(`[data-mix-track="${id}"][data-mix="solo"]`)
        ?.focus({ preventScroll: true });
      setStatus(soloMuteNotice("ミキサー", label, "solo", curMixer[id].solo,
        mixerItems(), "簡易シンセ再生とMIDIに反映。本物エンジン再生には未反映"));
    });
    wrap.appendChild(row);
  }
}
function renderDrumGrid() {
  const grid = $("drumGrid");
  grid.innerHTML = "";
  for (const [id, label] of DRUM_ROWS) {
    const name = document.createElement("span");
    name.textContent = label;
    name.style.fontWeight = "700";
    grid.appendChild(name);
    curDrumPattern[id].forEach((on, step) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "drumStep" + (step % 4 === 0 ? " beatHead" : "")
        + (on === 2 ? " accent" : on ? " on" : "") + (id === "snare" ? " snareStep" : "");
      btn.textContent = on === 2 ? "強" : step % 4 === 0 ? String(step / 4 + 1) : "・";
      btn.title = `${label} ${Math.floor(step / 4) + 1}拍目${step % 4 ? `+${step % 4}/4` : ""}`
        + (on === 2 ? "（アクセント）" : on ? "（ON）" : "（OFF）");
      btn.setAttribute("aria-pressed", String(!!on));
      btn.setAttribute("aria-label", btn.title + "。押すとOFF→ON→アクセント→OFF");
      btn.dataset.drumRow = id; btn.dataset.drumStep = String(step);
      btn.addEventListener("click", () => {
        curDrumPattern = cycleDrumStep(curDrumPattern, id, step);
        renderDrumGrid(); saveAutosave();
        document.querySelector(`[data-drum-row="${id}"][data-drum-step="${step}"]`)
          ?.focus({ preventScroll: true });
        const v = curDrumPattern[id][step];
        setStatus(`ドラムパターン: ${label} ${Math.floor(step / 4) + 1}拍目を${v === 2 ? "アクセント（強く鳴る）" : v ? "ON" : "OFF"}にしました（クリックで OFF→ON→アクセント→OFF。簡易シンセの次の小節から・MIDIのベロシティに反映。本物エンジン再生には未反映）。`);
      });
      grid.appendChild(btn);
    });
  }
}
$("drumResetBtn").addEventListener("click", () => {
  if (!confirm("ドラムパターンを既定に戻しますか？\nいまのパターンは上書きされ、元に戻せません。")) {
    setStatus(cancelNotice("ドラムを既定に戻すこと")); return;
  }
  curDrumPattern = defaultDrumPattern();
  renderDrumGrid(); saveAutosave();
  setStatus("ドラムパターンを既定に戻しました（キック0/1.75/2.5拍、スネア1/3/3.75拍＝裏打ち、ハット8分）。");
});
$("transposeUpBtn").addEventListener("click", () =>
  doEdit({ type: "transpose", semitones: 1 }, "全コードを+1半音移調"));
$("transposeDownBtn").addEventListener("click", () =>
  doEdit({ type: "transpose", semitones: -1 }, "全コードを-1半音移調"));
const rangeIdx = () => {
  const r = clampBarRange($("rangeStart").value, $("rangeEnd").value, curBars.length);
  $("rangeStart").value = r.start + 1; $("rangeEnd").value = r.end + 1;
  $("rangeStart").max = curBars.length; $("rangeEnd").max = curBars.length;
  if (r.fixed) {
    $("rangeInfo").dataset.copied = "1";
    $("rangeInfo").textContent =
      `小節番号は1〜${curBars.length}で入れてください（${r.start + 1}〜${r.end + 1}小節目に直しました）`;
  }
  return [r.start, r.end];
};
for (const id of ["rangeStart", "rangeEnd"])
  $(id)?.addEventListener("input", () => {
    delete $("rangeInfo").dataset.copied;
    syncRangeUi();
  });
$("rangeCopyBtn").addEventListener("click", () => {
  try {
    const [a, b] = rangeIdx();
    rangeClipboard = copyRange({ bars: curBars }, a, b);
    rangeMelodyClipboard = copyMelodyRange(curMelody, a, b);
    rangeSectionClipboard = copySectionRange(curSections, a, b, curBars.length);
    rangeTempoClipboard = copyTempoRange(curTempoMap, a, b, curBars.length);
    const pasteBtn = $("rangePasteBtn");
    pasteBtn.disabled = false;
    pasteBtn.title = "コピーした範囲を選択中の小節の後ろに入れます（元に戻すで戻せます）";
    $("rangeInfo").dataset.copied = "1";
    $("rangeInfo").textContent = `${a + 1}〜${b + 1}小節目（${rangeClipboard.length}小節、メロディ${rangeMelodyClipboard.length}音）をコピー済み`;
    setStatus(rangeCopyNotice(a, b, rangeMelodyClipboard.length));
  } catch (err) { setStatus(`✕ コピーできませんでした: ${err?.message ?? err}`, "error"); }
});
$("rangePasteBtn").addEventListener("click", () => {
  if (!rangeClipboard) return;
  doEdit({ type: "pasteBars", index: selBar + 1, bars: rangeClipboard },
    `${rangeClipboard.length}小節を${selBar + 1}小節目の後ろに貼り付け`);
});
$("rangeDeleteBtn").addEventListener("click", () => {
  const [a, b] = rangeIdx();
  doEdit({ type: "deleteRange", start: a, end: b },
    `${a + 1}〜${b + 1}小節目を削除`);
});
$("autosaveClearBtn").addEventListener("click", () => {
  if (!confirm("自動保存を消しますか？\n次に開いた時は、保存していた曲ではなくデフォルト曲から始まります。")) {
    setStatus(cancelNotice("自動保存を消すこと")); return;
  }
  try {
    localStorage.removeItem(AUTOSAVE_KEY);
  } catch (err) {
    setStatus(storageDeleteFailureNotice("自動保存", err?.message ?? err), "error");
    return;
  }
  $("autosaveInfo").textContent = "自動保存を消しました（次の編集・取り込みでまた保存されます）";
  setStatus("自動保存を消しました。いまの曲はそのままで、次の編集・取り込みでまた保存されます。");
});
renderMixer();
renderDrumGrid();
// 保存状態（自動保存／プロジェクト）の適用
function applySavedState(saved, infoLabel = "復元した曲") {
  curBars = saved.bars; curBpm = saved.bpm; curKui = saved.kui;
  kuiMode = saved.kuiMode; curInstrument = saved.instrument;
  curExportBase = saved.exportBase;
  curMixer = normalizeMixer(saved.mixer);
  curDrumPattern = normalizeDrumPattern(saved.drumPattern);
  curMelody = normalizeMelody(saved.melody, saved.bars.length);
  curSections = normalizeSections(saved.sections, saved.bars.length);
  curFx = normalizeFx(saved.fx);
  curSwing = normalizeSwing(saved.swing);
  curLoopRange = normalizeLoopRange(saved.loopRange, saved.bars.length);
  curTempoMap = normalizeTempoMap(saved.tempoMap ?? [], saved.bars.length);
  curVoicing = normalizeVoicing(saved.voicing);
  syncFxSwingUi(); syncLoopUi();
  isDefaultSong = false; selBar = 0; selSlot = 0;
  editHistory.clear(); bassEstimateValid = false;
  loaded = false; synthPausedTotal = null;
  if (fallbackMode === "mp3") fallbackMode = null;
  $("bpmInput").value = saved.bpm;
  $("instrument").value = saved.instrument;
  slider.value = saved.intensity;
  syncIntensityUi();
  document.querySelectorAll('input[name="kuiMode"]').forEach((radio) => {
    radio.checked = radio.value === kuiMode;
  });
  songInfoBase = `${infoLabel}（${saved.bars.length}小節 / BPM${saved.bpm}）`;
  clearRangeClipboard();
  clearStaleSongNotes();
  buildChart(); refreshEditUi(); renderMixer(); renderDrumGrid();
}
// 自動保存の復元（壊れていたら捨てて通常起動）
try {
  const savedText = localStorage.getItem(AUTOSAVE_KEY);
  if (savedText) {
    const saved = parseAutosave(savedText);
    applySavedState(saved);
    $("autosaveInfo").textContent =
      `自動保存を復元しました（${saved.savedAt ? new Date(saved.savedAt).toLocaleString("ja-JP") : "日時不明"}保存、${saved.bars.length}小節/BPM${saved.bpm}）。音声・ステムは含まれていません。`;
    setStatus(`自動保存を復元しました: ${saved.bars.length}小節 / BPM${saved.bpm}。「▶ 再生」で伴奏再生できます（元音源・ステムは再解析が必要です）。`);
  }
} catch (err) {
  try { localStorage.removeItem(AUTOSAVE_KEY); } catch {}
  console.warn("自動保存の復元に失敗、破棄しました:", err);
}

// ---------- A-Bループ／ドラムプリセット／プロジェクト（2026-12-20） ----------
function readLoopUi() {
  const r = clampBarRange($("loopStart").value, $("loopEnd").value, curBars.length);
  curLoopRange = normalizeLoopRange({
    enabled: $("loopEnabled").checked, start: r.start, end: r.end,
  }, curBars.length);
  syncLoopUi(); saveAutosave();
  const note = r.fixed
    ? `小節番号は1〜${curBars.length}で入れてください（${r.start + 1}〜${r.end + 1}小節目に直しました）。` : "";
  setStatus(note + (curLoopRange.enabled
    ? `A-Bループ: ${curLoopRange.start + 1}〜${curLoopRange.end + 1}小節目を繰り返します（簡易シンセ再生と伴奏WAV書き出しに反映。本物エンジン再生・事前描画mp3には未反映です）。再生中なら次の折り返しから効きます。`
    : "A-BループをOFFにしました（曲全体をループします）。"));
}
for (const id of ["loopEnabled", "loopStart", "loopEnd"])
  $(id)?.addEventListener("change", readLoopUi);
$("loopSetABtn")?.addEventListener("click", () => {
  $("loopStart").value = selBar + 1;
  if (Number($("loopEnd").value) < selBar + 1) $("loopEnd").value = selBar + 1;
  $("loopEnabled").checked = true;
  readLoopUi();
});
$("loopSetBBtn")?.addEventListener("click", () => {
  $("loopEnd").value = selBar + 1;
  if (Number($("loopStart").value) > selBar + 1) $("loopStart").value = selBar + 1;
  $("loopEnabled").checked = true;
  readLoopUi();
});
syncLoopUi();

// テンポマップ／ボイシング（2026-12-21。シンセ/MIDI/WAVのみ、本物エンジン未反映）
$("barTempoSetBtn")?.addEventListener("click", () => {
  if (!$("barTempoInput").value.trim()) {
    setStatus("✕ この小節のBPMを入れてください（40〜240。例: 90）。基本に戻す時は「基本BPMに戻す」です。", "error");
    $("barTempoInput").focus(); return;
  }
  const { bpm: v, fixed } = clampBpm($("barTempoInput").value, curBpm);
  if (fixed) $("barTempoInput").value = v;
  if (!fixed && curTempoMap[selBar] === v) {
    setStatus(sameValueNotice(`${selBar + 1}小節目のBPM${v}`)); return;
  }
  try {
    const next = setBarTempo(curTempoMap, selBar, v, curBars.length);
    editHistory.push(snapshotForHistory());
    curTempoMap = next;
    isDefaultSong = false;
    buildChart(); refreshEditUi(); saveAutosave();
    setStatus(`${fixed ? "BPMは40〜240で入れてください（直しました）。" : ""}テンポマップ: ${selBar + 1}小節目だけBPM${v}にしました（基本BPM${curBpm}）。簡易シンセ再生・MIDI・伴奏WAVに反映されます（本物エンジン再生・元音源同期には未反映）。Undo可。`);
  } catch (err) { setStatus(`✕ テンポを変更できませんでした: ${err?.message ?? err}`, "error"); }
});
$("barTempoClearBtn")?.addEventListener("click", () => {
  if (!curTempoMap[selBar]) return;
  editHistory.push(snapshotForHistory());
  curTempoMap = setBarTempo(curTempoMap, selBar, null, curBars.length);
  buildChart(); refreshEditUi(); saveAutosave();
  setStatus(`テンポマップ: ${selBar + 1}小節目を基本BPM${curBpm}に戻しました。Undo可。`);
});
$("voicingSelect")?.addEventListener("change", (e) => {
  curVoicing = normalizeVoicing(e.target.value);
  saveAutosave();
  setStatus(`ボイシング: ${e.target.selectedOptions[0]?.textContent ?? curVoicing} にしました（簡易シンセの次のコードから・MIDIに反映。本物エンジン再生には未反映）。`);
});

// ドラムプリセット（現在のパターンを上書きする）
function renderDrumPresets() {
  const wrap = $("drumPresets");
  if (!wrap) return;
  wrap.innerHTML = "";
  for (const p of DRUM_PRESETS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "editBtn";
    btn.textContent = p.label;
    btn.title = `ドラムパターンを「${p.label}」にします（いまのパターンは上書きされ、元に戻せません）`;
    btn.setAttribute("aria-label", btn.title);
    btn.addEventListener("click", () => {
      if (!confirm(`ドラムパターンを「${p.label}」にしますか？\nいまのパターンは上書きされ、元に戻せません。`)) {
        setStatus(cancelNotice(`ドラムパターンを「${p.label}」にすること`)); return;
      }
      curDrumPattern = drumPresetPattern(p.id);
      renderDrumGrid(); saveAutosave();
      setStatus(`ドラムパターンを「${p.label}」にしました（前のパターンは上書き。簡易シンセの次の小節から・MIDIに反映。本物エンジン再生には未反映）。`);
    });
    wrap.appendChild(btn);
  }
}
renderDrumPresets();

// 名前付きプロジェクトスロット（このブラウザのlocalStorage、最大20件）
function loadProjects() {
  try { return parseProjects(localStorage.getItem(PROJECTS_KEY)); }
  catch { return []; }
}
function renderProjects() {
  const wrap = $("projectList");
  if (!wrap) return;
  const list = loadProjects();
  wrap.innerHTML = "";
  if (!list.length) {
    wrap.textContent = "（まだありません）";
    return;
  }
  for (const p of list) {
    const row = document.createElement("span");
    row.style.cssText = "display:inline-flex;gap:.3rem;align-items:center;margin:.15rem .4rem .15rem 0";
    const label = document.createElement("span");
    let meta = "";
    try {
      const d = parseAutosave(p.payload);
      meta = `（${d.bars.length}小節/BPM${d.bpm}）`;
    } catch {}
    label.textContent = `${p.name}${meta}`;
    const loadBtn = document.createElement("button");
    loadBtn.type = "button"; loadBtn.className = "editBtn"; loadBtn.textContent = "読み込む";
    loadBtn.title = `プロジェクト「${p.name}」${meta}を読み込みます（音声・ステムは含まれていません）`;
    loadBtn.setAttribute("aria-label", loadBtn.title);
    loadBtn.addEventListener("click", async () => {
      if (!confirmDiscardEdits(`プロジェクト「${p.name}」を読み込む`)) return;
      try {
        if (playing) await pauseCurrent();
        applySavedState(parseAutosave(p.payload), `プロジェクト「${p.name}」`);
        clearOriginalAudio(); // プロジェクトに元音源は含まれない
        saveAutosave();
        setStatus(`プロジェクト「${p.name}」を読み込みました（${curBars.length}小節 / BPM${curBpm}）。音声・ステムは含まれていません。「▶ 再生」で伴奏再生できます。`);
      } catch (err) {
        setStatus(`✕ プロジェクトを読み込めませんでした: ${err?.message ?? err}`, "error");
      }
    });
    const delBtn = document.createElement("button");
    delBtn.type = "button"; delBtn.className = "editBtn"; delBtn.textContent = "削除";
    delBtn.title = `プロジェクト「${p.name}」を削除します（元に戻せません）`;
    delBtn.setAttribute("aria-label", delBtn.title);
    delBtn.addEventListener("click", () => {
      if (!confirm(`プロジェクト「${p.name}」を削除しますか？\n元に戻せません。`)) {
        setStatus(cancelNotice(`プロジェクト「${p.name}」の削除`)); return;
      }
      try {
        localStorage.setItem(PROJECTS_KEY,
          serializeProjects(deleteProject(loadProjects(), p.name)));
      } catch (err) {
        renderProjects(); // まだ残っていることを一覧でも見せる
        setStatus(storageDeleteFailureNotice(`プロジェクト「${p.name}」`,
          err?.message ?? err), "error");
        return;
      }
      renderProjects();
      setStatus(`プロジェクト「${p.name}」を削除しました。`);
    });
    row.append(label, loadBtn, delBtn);
    wrap.appendChild(row);
  }
}
$("projectSaveBtn")?.addEventListener("click", () => {
  const typedName = $("projectName").value.trim();
  const name = typedName || curExportBase;
  const warning = projectSaveWarning(loadProjects().map((p) => p.name), name, 20);
  if (warning && !confirm(warning)) {
    setStatus(`プロジェクト「${name}」の保存をやめました。既存の保存はそのままです。`);
    return;
  }
  try {
    const list = upsertProject(loadProjects(), name, buildAutosave(currentStateForSave()));
    localStorage.setItem(PROJECTS_KEY, serializeProjects(list));
    renderProjects();
    setStatus(`${typedName ? "" : `名前が空だったので「${name}」で保存しました。`}プロジェクト「${name}」を保存しました（${curBars.length}小節 / BPM${curBpm}、全${list.length}件。同名は上書き、音声・ステムは含みません）。`);
  } catch (err) {
    setStatus(`✕ プロジェクトを保存できませんでした: ${err?.message ?? err}（ブラウザの保存容量不足の可能性もあります）`, "error");
  }
});
renderProjects();

// ---------- ピアノロール／エフェクト／スウィング／タップ（2026-12-18） ----------
function syncFxSwingUi() {
  const r = $("fxReverb"), d = $("fxDelay"), sw = $("swingRange");
  if (!r) return;
  r.value = curFx.reverb; d.value = curFx.delay; sw.value = curSwing;
  $("fxReverbVal").textContent = percentLabel(curFx.reverb);
  $("fxDelayVal").textContent = percentLabel(curFx.delay);
  $("swingVal").textContent = percentLabel(curSwing);
  r.setAttribute("aria-label", "リバーブ（部屋の響き）の量");
  r.setAttribute("aria-valuetext", `リバーブ ${percentLabel(curFx.reverb)}`);
  d.setAttribute("aria-label", "ディレイ（やまびこ）の量");
  d.setAttribute("aria-valuetext", `ディレイ ${percentLabel(curFx.delay)}`);
  sw.setAttribute("aria-label", "スウィング（跳ねるリズム）の量");
  sw.setAttribute("aria-valuetext", `スウィング ${percentLabel(curSwing)}`);
  r.title = "リバーブ（部屋の響き）の量。簡易シンセ再生の時だけ効きます（MIDI・本物エンジンには入りません）";
  d.title = "ディレイ（やまびこ）の量。簡易シンセ再生の時だけ効きます（MIDI・本物エンジンには入りません）";
  sw.title = "スウィング（跳ねるリズム）の量。簡易シンセ再生とMIDIに反映（本物エンジン再生には未反映）";
}
function previewNote(midi) {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    audioCtx.resume();
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    osc.connect(g); g.connect(audioCtx.destination);
    osc.start(t); osc.stop(t + 0.5);
  } catch { /* 鳴らせなくても編集は続ける */ }
}
let suppressRollClickUntil = 0;
function renderRoll() {
  const grid = $("rollGrid");
  if (!grid) return;
  const bar = Math.max(0, Math.min(selBar, curBars.length - 1));
  // 表示小節数（1 or 4）。4小節時は選択小節から4小節分（末尾では手前へ寄せる）
  const viewBars = rollBars === 4 ? Math.min(4, curBars.length) : 1;
  const firstBar = Math.max(0, Math.min(bar, curBars.length - viewBars));
  const totalSteps = viewBars * 16;
  grid.style.gridTemplateColumns = `3.2rem repeat(${totalSteps},1fr)`;
  $("rollTitle").textContent = viewBars === 1
    ? `ピアノロール: ${bar + 1}小節目「${(curBars[bar] ?? []).join(" ")}」（全${curBars.length}小節）`
    : `ピアノロール: ${firstBar + 1}〜${firstBar + viewBars}小節目（選択は${bar + 1}小節目、全${curBars.length}小節）`;
  const viewNotes = curMelody.filter((n) => n.bar >= firstBar && n.bar < firstBar + viewBars);
  $("rollInfo").textContent =
    `表示範囲${viewNotes.length}音 / 全体${curMelody.length}音 / 表示 ${midiName(rollWindowLow)}〜${midiName(rollWindowLow + 23)}`
    + (viewBars === 4 ? " / 黄色の縦線が小節頭、ドラッグで小節をまたいで移動可" : "");
  const rollBtnState = (id, disabled, reason, ok) => {
    const el = $(id); if (!el) return;
    el.disabled = disabled; el.title = disabled ? reason : ok;
  };
  rollBtnState("rollPrevBtn", bar <= 0, "先頭の小節なので前へ行けません", "前の小節を表示します");
  rollBtnState("rollNextBtn", bar >= curBars.length - 1, "最後の小節なので次へ行けません", "次の小節を表示します");
  rollBtnState("rollOctDownBtn", rollWindowLow <= ROLL_WINDOWS[0], "表示はいちばん低い窓です", "表示する音域を1オクターブ下げます");
  rollBtnState("rollOctUpBtn", rollWindowLow >= ROLL_WINDOWS[ROLL_WINDOWS.length - 1], "表示はいちばん高い窓です", "表示する音域を1オクターブ上げます");
  rollBtnState("rollClearBarBtn", !melodyInBar(curMelody, bar).length, "この小節にメロディがありません", "この小節のメロディを消します（元に戻すで戻せます）");
  rollBtnState("rollClearAllBtn", !curMelody.length, "メロディがまだありません", "メロディを全部消します（元に戻すで戻せます）");
  grid.innerHTML = "";
  const notesByBar = new Map();
  for (let b = firstBar; b < firstBar + viewBars; b++)
    notesByBar.set(b, melodyInBar(curMelody, b));
  const frag = document.createDocumentFragment();
  for (let midi = rollWindowLow + 23; midi >= rollWindowLow; midi--) {
    const label = document.createElement("span");
    label.className = "rollLabel" + (isBlackKey(midi) ? " black" : "");
    label.textContent = midiName(midi);
    frag.appendChild(label);
    for (let gs = 0; gs < totalSteps; gs++) {
      const cellBar = firstBar + Math.floor(gs / 16);
      const step = gs % 16;
      const notes = notesByBar.get(cellBar) ?? [];
      const head = notes.find((n) => n.step === step && n.midi === midi);
      const tail = !head && notes.some((n) =>
        n.midi === midi && step > n.step && step < n.step + n.lenSteps);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rollCell" + (isBlackKey(midi) ? " blackRow" : "")
        + (step % 4 === 0 ? " beatHead" : "")
        + (step === 0 && viewBars > 1 ? " barHead" : "")
        + (cellBar === bar && viewBars > 1 ? " selBarCell" : "")
        + (head ? " on" : tail ? " tail" : "");
      btn.textContent = step % 4 === 0 ? String(step / 4 + 1) : "・";
      btn.title = `${cellBar + 1}小節目 ${midiName(midi)} ${Math.floor(step / 4) + 1}拍目${step % 4 ? `+${step % 4}/4` : ""}`
        + (head ? "（ドラッグで移動 / Shift+ドラッグで長さ変更）" : "");
      btn.setAttribute("aria-pressed", String(!!head));
      btn.setAttribute("aria-label", btn.title + (head ? "。押すと消えます" : "。押すと音を置きます"));
      btn.dataset.bar = String(cellBar);
      btn.dataset.step = String(step);
      btn.dataset.midi = String(midi);
      if (head) btn.addEventListener("pointerdown", (e) => {
        // ドラッグ移動（Shift併用で長さ変更）。離した位置のセルで確定する。
        // 4小節表示では小節をまたいだ移動もできる。
        const from = { bar: cellBar, step, midi };
        let hover = null;
        btn.setPointerCapture?.(e.pointerId);
        const onMove = (ev) => {
          const el = document.elementFromPoint(ev.clientX, ev.clientY)
            ?.closest?.("[data-step][data-midi]");
          hover = el ? { bar: Number(el.dataset.bar ?? cellBar),
            step: Number(el.dataset.step), midi: Number(el.dataset.midi) } : null;
        };
        const onUp = (ev) => {
          btn.removeEventListener("pointermove", onMove);
          btn.removeEventListener("pointerup", onUp);
          if (!hover || (hover.bar === cellBar && hover.step === step && hover.midi === midi)) return;
          suppressRollClickUntil = Date.now() + 400; // 直後のclickで消さない
          if (ev.shiftKey) {
            const r = resizeMelodyNote(curMelody, from,
              (hover.bar - cellBar) * 16 + hover.step - step + 1);
            if (!r.resized) {
              setStatus(resizeNoopNotice(cellBar, midiName(midi), r.lenSteps)); return;
            }
            editHistory.push(snapshotForHistory());
            curMelody = r.melody;
            renderRoll(); refreshEditUi(); saveAutosave();
            setStatus(`メロディ: ${cellBar + 1}小節目 ${midiName(midi)} の長さを${r.lenSteps}ステップにしました。Undo可。`);
          } else {
            const r = moveMelodyNote(curMelody, from,
              { bar: hover.bar, step: hover.step, midi: hover.midi });
            if (!r.moved) {
              setStatus("メロディ: 移動先に別のノートがあるため動かしませんでした。");
              return;
            }
            editHistory.push(snapshotForHistory());
            curMelody = r.melody;
            isDefaultSong = false;
            previewNote(hover.midi);
            renderRoll(); refreshEditUi(); saveAutosave();
            setStatus(`メロディ: ノートを ${hover.bar + 1}小節目 ${midiName(hover.midi)} へ移動しました。Undo可。`);
          }
        };
        btn.addEventListener("pointermove", onMove);
        btn.addEventListener("pointerup", onUp);
      });
      btn.addEventListener("click", () => {
        if (Date.now() < suppressRollClickUntil) return;
        const len = Number($("rollLength").value) || 2;
        editHistory.push(snapshotForHistory());
        const r = toggleMelodyNote(curMelody, cellBar, step, midi, len);
        curMelody = r.melody;
        isDefaultSong = false;
        if (r.placed) previewNote(midi);
        renderRoll(); refreshEditUi(); saveAutosave();
        document.querySelector(
          `[data-bar="${cellBar}"][data-step="${step}"][data-midi="${midi}"]`)
          ?.focus({ preventScroll: true }); // 作り直しでキーボードの居場所を失わない
        setStatus(r.placed
          ? `メロディ: ${cellBar + 1}小節目 ${midiName(midi)} に置きました（全体${curMelody.length}音）。簡易シンセの次の小節から・MIDIに反映されます（本物エンジン再生には未反映）。`
          : `メロディ: ${cellBar + 1}小節目 ${midiName(midi)} を消しました（全体${curMelody.length}音）。`);
      });
      frag.appendChild(btn);
    }
  }
  grid.appendChild(frag);
}
$("rollLength")?.addEventListener("change", (e) =>
  setStatus(selectNotice("rollLength", e.target.selectedOptions[0]?.textContent ?? "")));
$("wavLoops")?.addEventListener("change", (e) =>
  setStatus(selectNotice("wavLoops", e.target.selectedOptions[0]?.textContent ?? "")));
$("rollBarsSelect")?.addEventListener("change", (e) => {
  rollBars = Number(e.target.value) === 4 ? 4 : 1;
  renderRoll();
  setStatus(rollBars === 4
    ? "ピアノロールを4小節表示にしました（選択小節から4小節分。ドラッグで小節をまたいで移動できます）。"
    : "ピアノロールを1小節表示に戻しました。");
});

const rollWindowNotice = () =>
  `ピアノロールの表示を ${midiName(rollWindowLow)}〜${midiName(rollWindowLow + 23)} にしました（表示だけの変更で、置いてある音は消えません。音域はC3〜B6）。`;
$("rollOctDownBtn").addEventListener("click", () => {
  const i = ROLL_WINDOWS.indexOf(rollWindowLow);
  rollWindowLow = ROLL_WINDOWS[Math.max(0, i - 1)];
  renderRoll(); setStatus(rollWindowNotice());
});
$("rollOctUpBtn").addEventListener("click", () => {
  const i = ROLL_WINDOWS.indexOf(rollWindowLow);
  rollWindowLow = ROLL_WINDOWS[Math.min(ROLL_WINDOWS.length - 1, i + 1)];
  renderRoll(); setStatus(rollWindowNotice());
});
$("rollPrevBtn").addEventListener("click", () => {
  selectChord(Math.max(0, selBar - 1), 0);
  setStatus(`ピアノロール: ${selBar + 1}小節目を表示しています（全${curBars.length}小節）。`);
});
$("rollNextBtn").addEventListener("click", () => {
  selectChord(Math.min(curBars.length - 1, selBar + 1), 0);
  setStatus(`ピアノロール: ${selBar + 1}小節目を表示しています（全${curBars.length}小節）。`);
});
$("rollClearBarBtn").addEventListener("click", () => {
  if (!melodyInBar(curMelody, selBar).length) return;
  editHistory.push(snapshotForHistory());
  curMelody = clearMelodyBar(curMelody, selBar);
  renderRoll(); refreshEditUi(); saveAutosave();
  setStatus(`メロディ: ${selBar + 1}小節目を消しました（全体${curMelody.length}音）。Undo可。`);
});
$("rollClearAllBtn").addEventListener("click", () => {
  if (!curMelody.length) return;
  editHistory.push(snapshotForHistory());
  curMelody = [];
  renderRoll(); refreshEditUi(); saveAutosave();
  setStatus("メロディを全消去しました。Undo可。");
});
$("fxReverb").addEventListener("input", (e) => {
  curFx = normalizeFx({ ...curFx, reverb: Number(e.target.value) });
  syncFxSwingUi(); saveAutosave();
});
$("fxDelay").addEventListener("input", (e) => {
  curFx = normalizeFx({ ...curFx, delay: Number(e.target.value) });
  syncFxSwingUi(); saveAutosave();
});
$("swingRange").addEventListener("input", (e) => {
  curSwing = normalizeSwing(Number(e.target.value));
  syncFxSwingUi(); saveAutosave();
});
$("fxReverb").addEventListener("change", () =>
  setStatus(sliderNotice("reverb", "リバーブ（部屋の響き）", percentLabel(curFx.reverb))));
$("fxDelay").addEventListener("change", () =>
  setStatus(sliderNotice("delay", "ディレイ（やまびこ）", percentLabel(curFx.delay))));
$("swingRange").addEventListener("change", () =>
  setStatus(sliderNotice("swing", "スウィング（跳ねるリズム）", percentLabel(curSwing))));
$("tapBtn").addEventListener("click", () => {
  const now = performance.now();
  if (tapTimes.length && now - tapTimes[tapTimes.length - 1] > 2000) tapTimes = [];
  tapTimes.push(now);
  if (tapTimes.length > 16) tapTimes = tapTimes.slice(-16);
  const bpm = tapTempoBpm(tapTimes);
  if (bpm) {
    $("bpmInput").value = bpm;
    $("bpmInput").dispatchEvent(new Event("change"));
    $("tapInfo").textContent = `${tapTimes.length}回タップ → BPM${bpm}（BPM欄に入れました）`;
  } else {
    $("tapInfo").textContent = `${tapTimes.length}回タップ（あと数回叩いてください）`;
  }
});
// 入力欄でEnter＝隣の実行ボタン（フォームが無いので自分でつなぐ）
for (const [inputId, btnId] of [["sectionInput", "sectionSetBtn"],
    ["projectName", "projectSaveBtn"], ["barTempoInput", "barTempoSetBtn"]])
  $(inputId)?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); $(btnId)?.click(); }
  });
syncFxSwingUi();
renderRoll();

// ---------- Demucsステム再生 ----------
function clearStems() {
  stopStemSources();
  stemBuffers = null; stemGains = null; stemDurSec = 0;
  stemPlaying = false; stemOffset = 0; stemMuted.clear(); stemSolo.clear();
  stemRowEls = {};
  $("stemBox").style.display = "none";
}
function stopStemSources() {
  if (stemSources) for (const src of stemSources) { try { src.stop(); } catch {} }
  stemSources = null;
}
function stemDuration() { return stemDurSec; }
function stemCurrentTime() {
  return stemPlaying ? stemOffset + (audioCtx.currentTime - stemStartedAt) : stemOffset;
}
function startStemSources() {
  stemSources = STEM_NAMES.map((name) => {
    const src = audioCtx.createBufferSource();
    src.buffer = stemBuffers[name];
    src.connect(stemGains[name]);
    src.start(0, Math.min(stemOffset, Math.max(0, stemDuration() - 0.05)));
    return src;
  });
  stemStartedAt = audioCtx.currentTime;
  stemSources[0].onended = () => {
    if (!stemPlaying || stemCurrentTime() < stemDuration() - 0.2) return;
    stemPlaying = false; originalPlaying = false; playing = false; stemOffset = 0;
    stopVisuals();
    playBtn.disabled = false; stopBtn.disabled = true;
    setStatus("■ ステム再生が終わりました。「▶ 再生」で最初から流せます。");
  };
}
async function playStems() {
  audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
  await audioCtx.resume().catch(() => {});
  if (stemOffset >= stemDuration() - 0.05) stemOffset = 0;
  stopStemSources();
  startStemSources();
  stemPlaying = true;
}
function pauseStems() {
  stemOffset = Math.min(stemCurrentTime(), stemDuration());
  stopStemSources();
  stemPlaying = false;
}
function setStems(newStems) {
  clearStems();
  audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
  stemBuffers = {}; stemGains = {};
  stemDurSec = newStems.other[0].length / 44100;
  for (const name of STEM_NAMES) {
    const [l, r] = newStems[name];
    const buf = audioCtx.createBuffer(2, l.length, 44100);
    buf.copyToChannel(l, 0); buf.copyToChannel(r, 1);
    stemBuffers[name] = buf;
    const g = audioCtx.createGain();
    g.connect(audioCtx.destination);
    stemGains[name] = g;
  }
  const box = $("stemRows");
  box.innerHTML = "";
  stemRowEls = {};
  for (const name of STEM_NAMES) {
    const row = document.createElement("div");
    row.className = "stemRow";
    const nameEl = document.createElement("span");
    nameEl.className = "stemName";
    nameEl.textContent = STEM_LABELS[name];
    const listenBtn = document.createElement("button");
    listenBtn.type = "button"; listenBtn.className = "stemBtn listen";
    listenBtn.textContent = "▶聴く";
    listenBtn.title = `${STEM_LABELS[name]}だけをすぐ再生`;
    listenBtn.setAttribute("aria-label", `${STEM_LABELS[name]}だけをすぐ再生`);
    listenBtn.addEventListener("click", () => playStemSolo(name));
    const soloBtn = document.createElement("button");
    soloBtn.type = "button"; soloBtn.className = "stemBtn";
    soloBtn.textContent = "ソロ";
    soloBtn.setAttribute("aria-pressed", "false");
    soloBtn.title = `${STEM_LABELS[name]}だけ鳴らします／戻します`;
    soloBtn.setAttribute("aria-label", `${STEM_LABELS[name]}だけ鳴らす（ソロ）`);
    soloBtn.addEventListener("click", () => {
      if (stemSolo.has(name)) stemSolo.delete(name);
      else { stemSolo.add(name); stemMuted.delete(name); }
      applyStemGains();
      setStatus(soloMuteNotice("ステム", STEM_LABELS[name], "solo", stemSolo.has(name),
        STEM_NAMES.map((n) => ({ label: STEM_LABELS[n], mute: stemMuted.has(n), solo: stemSolo.has(n) })),
        "元音源（ステム）再生と「いま鳴る組み合わせ」WAV保存に反映"));
    });
    const muteBtn = document.createElement("button");
    muteBtn.type = "button"; muteBtn.className = "stemBtn";
    muteBtn.textContent = "ミュート";
    muteBtn.setAttribute("aria-pressed", "false");
    muteBtn.title = `${STEM_LABELS[name]}を消します／戻します`;
    muteBtn.setAttribute("aria-label", `${STEM_LABELS[name]}をミュート`);
    muteBtn.addEventListener("click", () => {
      if (stemMuted.has(name)) stemMuted.delete(name);
      else { stemMuted.add(name); stemSolo.delete(name); }
      applyStemGains();
      setStatus(soloMuteNotice("ステム", STEM_LABELS[name], "mute", stemMuted.has(name),
        STEM_NAMES.map((n) => ({ label: STEM_LABELS[n], mute: stemMuted.has(n), solo: stemSolo.has(n) })),
        "元音源（ステム）再生と「いま鳴る組み合わせ」WAV保存に反映"));
    });
    const dlBtn = document.createElement("button");
    dlBtn.type = "button"; dlBtn.className = "stemBtn";
    dlBtn.textContent = "WAV保存";
    dlBtn.title = `${STEM_LABELS[name]}だけをWAVで保存`;
    dlBtn.setAttribute("aria-label", `${STEM_LABELS[name]}だけをWAVで保存`);
    dlBtn.addEventListener("click", () => downloadStemWav(name));
    row.append(nameEl, listenBtn, soloBtn, muteBtn, dlBtn);
    box.appendChild(row);
    stemRowEls[name] = { row, soloBtn, muteBtn };
  }
  $("stemBox").style.display = "block";
  applyStemGains();
  syncOriginalAvailability();
  // newStems の配列はAudioBufferへコピー済み。呼び出し側の参照が切れれば解放される
  // （曲全体分を配列とAudioBufferの両方で持たない）。
}

// ソロ/ミュート判定をゲインとボタン表示に反映する
function applyStemGains() {
  const audible = new Set(audibleStems(STEM_NAMES, stemMuted, stemSolo));
  for (const name of STEM_NAMES) {
    const on = audible.has(name);
    if (stemGains?.[name] && audioCtx) {
      const g = stemGains[name].gain;
      g.cancelScheduledValues(audioCtx.currentTime);
      g.setTargetAtTime(on ? 1 : 0, audioCtx.currentTime, 0.01);
    }
    const els = stemRowEls[name];
    if (els) {
      els.row.classList.toggle("silent", !on);
      els.soloBtn.classList.toggle("soloOn", stemSolo.has(name));
      els.soloBtn.setAttribute("aria-pressed", String(stemSolo.has(name)));
      els.muteBtn.classList.toggle("muteOn", stemMuted.has(name));
      els.muteBtn.setAttribute("aria-pressed", String(stemMuted.has(name)));
    }
  }
}

// 解析後すぐステムを聴く。soloName指定時はそのステムだけ、nullは全ステム。
// 伴奏再生中なら止めて元音源モードへ切り替える。ステム再生中なら
// 位置はそのままでソロ切替だけ行う。
async function playStemSolo(soloName) {
  if (!stemBuffers) return;
  stemSolo.clear();
  if (soloName) { stemSolo.add(soloName); stemMuted.delete(soloName); }
  else stemMuted.clear();
  applyStemGains();
  if (stemPlaying) {
    setStatus(
      soloName
        ? `▶ ${STEM_LABELS[soloName]}だけ再生中: ${originalName}`
        : `▶ 全ステム再生中: ${originalName}`,
      "playing",
    );
    return;
  }
  if (playing) await pauseCurrent();
  playMode = "original";
  document.querySelectorAll('input[name="playMode"]').forEach((r) => {
    r.checked = r.value === "original";
  });
  try {
    await playStems();
    originalPlaying = true; playing = true;
    playBtn.disabled = true; stopBtn.disabled = false;
    $("meterLabel").textContent = "ステム再生中（レベルメーターは表示しません）";
    setStatus(
      (soloName
        ? `▶ ${STEM_LABELS[soloName]}だけ再生中: ${originalName}\n`
        : `▶ 全ステム再生中: ${originalName}\n`) +
        `ソロ／ミュートで切り替えられます（推定BPM${curBpm} / ${curBars.length}小節分のチャートが同期します）。`,
      "playing",
    );
    startVisuals();
  } catch (err) {
    setStatus(`✕ ステムを再生できませんでした: ${err?.message ?? err}`, "error");
    playBtn.disabled = false;
  }
}

function stemFileBase() {
  const base = (originalName || "stem").replace(/\.[^.]+$/, "");
  return base || "stem";
}
function downloadWav(channels, filename) {
  const wav = encodeWavPcm16(channels, 44100);
  const url = URL.createObjectURL(new Blob([wav], { type: "audio/wav" }));
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
function downloadStemWav(name) {
  if (!stemBuffers?.[name]) return;
  const buf = stemBuffers[name];
  downloadWav(
    [buf.getChannelData(0), buf.getChannelData(1)],
    `${stemFileBase()}_${name}-mu.wav`,
  );
  setStatus(`${STEM_LABELS[name]}をWAV保存しました: ${stemFileBase()}_${name}-mu.wav`);
}
$("stemPlayAllBtn").addEventListener("click", () => playStemSolo(null));
$("stemMixDownloadBtn").addEventListener("click", () => {
  if (!stemBuffers) return;
  const audible = audibleStems(STEM_NAMES, stemMuted, stemSolo);
  if (!audible.length) {
    setStatus("✕ 鳴るステムがありません。ソロ／ミュートを見直してください。", "error");
    return;
  }
  const pairs = audible.map((name) => [
    stemBuffers[name].getChannelData(0),
    stemBuffers[name].getChannelData(1),
  ]);
  downloadWav(mixStems(pairs), `${stemFileBase()}_mix-mu.wav`);
  setStatus(
    `いま鳴る組み合わせ（${audible.map((n) => STEM_LABELS[n]).join("＋")}）をWAV保存しました: ${stemFileBase()}_mix-mu.wav`,
  );
});

// ---------- 書き出し（MIDI / Walzer形式） ----------
// mochi「解析してMIDIにもできるようにすれば今まで私たちが目指してたものが
// できあがるのでは？」「で、そのMIDIが生きるのがWalzerなわけで」
// MIDI=Cubase等のDAW用、Walzer形式=このページで伴奏再生できる保存形式。
function exportFileBase() {
  return originalName ? stemFileBase() : (curExportBase || "walzer-song");
}
function downloadBytes(bytes, filename, type) {
  const url = URL.createObjectURL(new Blob([bytes], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
// 食い判別の前倒し量（判別結果に従うモードの時だけ実測値を使う）
function effectiveKuiAdvances() {
  if (kuiMode !== "detected" || !curKui) return null;
  return curBars.map((_, i) =>
    curKui[i]?.status === "kui" ? curKui[i].advanceBeats : null);
}
$("exportMidiBtn").addEventListener("click", () => {
  try {
    // ベースは分離できていればベースステムから音高推定、無ければルート音
    let bassNotes = null;
    let bassNote = "ベース: コードのルート音パターン（ステム分離なし）";
    if (stemBuffers?.bass && !bassEstimateValid) {
      bassNote = "ベース: 小節数を編集したため音高推定は使わず、コードのルート音パターン";
    } else if (stemBuffers?.bass) {
      const buf = stemBuffers.bass;
      const est = estimateBassNotes(
        [buf.getChannelData(0), buf.getChannelData(1)],
        buf.sampleRate, curBpm, curBars.length);
      if (est.notes.length && est.coverage >= 0.2) {
        bassNotes = est.notes;
        bassNote = `ベース: ベースステムから音高推定（${est.notes.length}音、`
          + `8分グリッドの${Math.round(est.coverage * 100)}%で音を検出。外れることもあります）`;
      } else {
        bassNote = `ベース: 音高推定が弱い（検出${Math.round(est.coverage * 100)}%）ため`
          + "コードのルート音パターンに切り替え";
      }
    }
    const { bytes, stats } = buildMidi({
      bars: curBars, bpm: curBpm,
      kuiFlags: effectiveKuiFlags(), kuiAdvances: effectiveKuiAdvances(),
      bassNotes, intensity: Number(slider.value),
      title: exportFileBase(), drumPattern: curDrumPattern, mixer: curMixer,
      melody: curMelody, swing: curSwing, sections: curSections,
      tempoMap: curTempoMap, voicing: curVoicing,
    });
    const filename = `${exportFileBase()}-mu.mid`;
    downloadBytes(bytes, filename, "audio/midi");
    setStatus(
      `MIDIを保存しました: ${filename}\n`
      + `${stats.bars}小節 / BPM${curBpm} / コード${stats.chordNotes}音・`
      + `ベース${stats.bassNotes}音・ドラム${stats.drumNotes}音・メロディ${stats.melodyNotes}音 / 食い${stats.kuiBars}小節\n`
      + `${bassNote}。ドラムは編集したパターン、ミキサーはベロシティ/パンに反映済みです。ドラムと裏打ちスタブは伴奏パターンで、原曲の採譜ではありません。`);
  } catch (err) {
    setStatus(`✕ MIDI書き出しに失敗しました: ${err?.message ?? err}`, "error");
  }
});
$("exportWavBtn").addEventListener("click", async () => {
  const btn = $("exportWavBtn");
  try {
    const loops = Number($("wavLoops").value) || 1;
    const wavBars = loopRangeLength(curLoopRange, curBars.length);
    const wavSeq = curLoopRange.enabled
      ? Array.from({ length: wavBars }, (_, i) => curLoopRange.start + i)
      : curBars.map((_, i) => i);
    const plan = wavRenderPlan({ barCount: wavBars, bpm: curBpm, loops,
      barBpms: wavSeq.map((i) => bpmForBar(curTempoMap, i, curBpm)) });
    btn.disabled = true;
    btn.title = "伴奏WAVを描画中です。終わるまで待ってください";
    btn.setAttribute("aria-busy", "true");
    setStatus(`伴奏WAVを描画中…（${curLoopRange.enabled ? `A-B ${curLoopRange.start + 1}〜${curLoopRange.end + 1}小節目の` : ""}${wavBars}小節×${loops}ループ / BPM${curBpm} / 約${plan.durationSec.toFixed(1)}秒 / 約${(plan.approxBytes / 1048576).toFixed(1)}MB）`);
    const offline = new OfflineAudioContext(2, plan.frames, 44100);
    const renderer = createSynthPlayer(offline, () => ({
      bars: curBars, bpm: curBpm,
      intensity: Number(slider.value), instrument: curInstrument,
      kuiFlags: effectiveKuiFlags(),
      mixer: curMixer, drumPattern: curDrumPattern,
      melody: curMelody, fx: curFx, swing: curSwing, loopRange: curLoopRange,
      tempoMap: curTempoMap, voicing: curVoicing,
      metronome: false, // クリックは書き出さない
    }));
    renderer.renderOffline(plan.loops);
    const rendered = await offline.startRendering();
    const bytes = encodeWavPcm16(
      [rendered.getChannelData(0), rendered.getChannelData(1)], rendered.sampleRate);
    const filename = `${exportFileBase()}_accomp-mu.wav`;
    downloadBytes(bytes, filename, "audio/wav");
    setStatus(
      `伴奏WAVを保存しました: ${filename}\n`
      + `${curLoopRange.enabled ? `A-B ${curLoopRange.start + 1}〜${curLoopRange.end + 1}小節目の` : ""}${wavBars}小節×${loops}ループ / BPM${curBpm} / ${plan.durationSec.toFixed(1)}秒（末尾2秒は残響）\n`
      + "音は簡易シンセです（本物エンジンの音ではありません）。ミキサー・エフェクト・スウィング・メロディ・食い設定は反映済みです。");
  } catch (err) {
    setStatus(`✕ 伴奏WAV書き出しに失敗しました: ${err?.message ?? err}`, "error");
  } finally {
    btn.disabled = false;
    btn.title = "簡易シンセの音で伴奏WAVを保存します";
    btn.removeAttribute("aria-busy");
  }
});
function chordTextForExport() {
  return formatChordText(curBars, { bpm: curBpm, sections: curSections });
}
function chordTextNote() {
  const hasNc = curBars.some((b) => b.some((c) => /^n\.?c\.?$/i.test(c)));
  return hasNc
    ? "※N.C.（休符）小節はテキスト再取り込みでは拾えず消えます。"
    : "テキスト取り込み欄に貼ればそのまま読み戻せます。";
}
$("exportTextCopyBtn")?.addEventListener("click", async () => {
  const text = chordTextForExport();
  try {
    await navigator.clipboard.writeText(text);
    setStatus(`コード進行テキストをコピーしました（${curBars.length}小節 / BPM${curBpm}）。${chordTextNote()}`);
  } catch {
    const ta = $("chordText");
    if (ta) { ta.value = text; ta.focus(); ta.select(); }
    setStatus(`クリップボードへコピーできなかったため、テキスト取り込み欄に入れました（選択中なのでCtrl+Cでコピーできます）。${chordTextNote()}`);
  }
});
$("exportTextBtn")?.addEventListener("click", () => {
  const filename = `${exportFileBase()}_chords-mu.txt`;
  downloadBytes(chordTextForExport(), filename, "text/plain;charset=utf-8");
  setStatus(`コード進行テキストを保存しました: ${filename}（${curBars.length}小節 / BPM${curBpm}）。${chordTextNote()}`);
});
$("exportWalzerBtn").addEventListener("click", () => {
  try {
    const data = buildWalzerData({
      bars: curBars, bpm: curBpm, kui: curKui, kuiMode,
      instrument: curInstrument, title: exportFileBase(),
      mixer: curMixer, drumPattern: curDrumPattern,
      melody: curMelody, fx: curFx, swing: curSwing, sections: curSections,
      loopRange: curLoopRange, tempoMap: curTempoMap, voicing: curVoicing,
    });
    const filename = `${exportFileBase()}_walzer-mu.json`;
    downloadBytes(serializeWalzerData(data), filename, "application/json");
    setStatus(
      `Walzer形式を保存しました: ${filename}\n`
      + `${curBars.length}小節 / BPM${curBpm}`
      + `${curKui ? ` / ${kuiSummary(curKui)}` : " / 食い判別なし"}`
      + "。読み込むとこのページで伴奏再生できます（音声・ステムは含まれません）。");
  } catch (err) {
    setStatus(`✕ Walzer形式の書き出しに失敗しました: ${err?.message ?? err}`, "error");
  }
});
$("importWalzerFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = ""; // 同じファイルを選び直しても再実行できるように
  if (!file) return;
  try {
    const parsed = parseWalzerData(await file.text());
    if (!confirmDiscardEdits("Walzer形式を読み込む")) return;
    if (await setSong(parsed.bars, parsed.bpm,
      `Walzer形式読み込み: ${parsed.title || file.name}（${parsed.bars.length}小節 / BPM${parsed.bpm}`
      + `${parsed.kui ? ` / ${kuiSummary(parsed.kui)}` : " / 食い判別なし"}）`,
      parsed.kui)) {
      clearOriginalAudio(); // Walzer形式には元音源が含まれない
      curExportBase = (parsed.title || file.name.replace(/\.json$/i, ""))
        .replace(/_walzer-mu$/, "") || "walzer-song";
      curInstrument = parsed.instrument;
      $("instrument").value = parsed.instrument;
      kuiMode = parsed.kuiMode;
      document.querySelectorAll('input[name="kuiMode"]').forEach((radio) => {
        radio.checked = radio.value === kuiMode;
      });
      if (parsed.mixer) curMixer = parsed.mixer;
      if (parsed.drumPattern) curDrumPattern = parsed.drumPattern;
      curMelody = normalizeMelody(parsed.melody ?? [], curBars.length);
      curSections = normalizeSections(parsed.sections ?? [], curBars.length);
      if (parsed.fx) curFx = parsed.fx;
      curSwing = normalizeSwing(parsed.swing);
      if (parsed.loopRange) curLoopRange = parsed.loopRange;
      curTempoMap = normalizeTempoMap(parsed.tempoMap ?? [], curBars.length);
      curVoicing = normalizeVoicing(parsed.voicing);
      syncLoopUi();
      renderMixer(); renderDrumGrid(); syncFxSwingUi(); refreshEditUi();
      loaded = false;
      saveAutosave();
      setStatus(
        `Walzer形式を読み込みました: ${file.name}（${parsed.bars.length}小節 / BPM${parsed.bpm}）。`
        + "「▶ 再生」で伴奏再生できます。");
    }
  } catch (err) {
    setStatus(`✕ Walzer形式を読み込めませんでした: ${err?.message ?? err}`, "error");
  }
});

// ---------- 取り込み ----------
async function setSong(bars, bpm, info, kui = null) {
  if (!bars.length) { setStatus("✕ コードが読み取れませんでした。", "error"); return false; }
  if (playing) await pauseCurrent();
  curBars = bars; curBpm = bpm; isDefaultSong = false; curKui = kui;
  curMelody = []; // 新しい曲に前のメロディを残さない（Walzer読み込み時は後で復元）
  curSections = normalizeSections([], bars.length);
  curLoopRange = { enabled: false, start: 0, end: bars.length - 1 };
  curTempoMap = normalizeTempoMap([], bars.length);
  curVoicing = "close";
  syncLoopUi();
  editHistory.clear(); selBar = 0; selSlot = 0; bassEstimateValid = true;
  $("bpmInput").value = bpm;
  songInfoBase = info; clearRangeClipboard(); syncSongInfo();
  clearStaleSongNotes();
  curLibrarySongId = null; // ライブラリ以外・再取り込みでは選択表示を外す（ライブラリ側で付け直す）
  for (const b of document.querySelectorAll(".librarySong"))
    b.setAttribute("aria-pressed", "false");
  loaded = false; anchor = { pos: 0, at: 0 };
  synthPausedTotal = null;
  if (fallbackMode === "mp3") fallbackMode = null; // mp3はデフォルト曲専用
  buildChart();
  refreshEditUi();
  syncTransportButtons(); // 再生中に曲を変えても「▶ 再生」を押せる状態に戻す
  saveAutosave();
  setStatus(`取り込み完了: ${bars.length}小節 / BPM${bpm}。「▶ 再生」で鳴らします（元音源モードなら元の曲で追えます）。`);
  return true;
}
// ---------- アルバム（旧Space「Walzerスタジオ」から統合移行） ----------
// 統合の判断（2026-12-16）: 本物エンジン＋解析＋編集＋書き出しがある
// このGitHub Pages版を本体とし、旧Spaceのアルバム39曲を library-mu.js へ移行。
// 旧SpaceとムーOS内コピーは統合前の保存版（新規追加・修正はここだけ）。
let curAlbum = "composed";
let curLibrarySongId = null; // いま選んでいるアルバム曲（他の取り込みで外れる）
function renderLibrary() {
  const btnWrap = $("albumButtons");
  btnWrap.innerHTML = "";
  for (const album of ALBUMS) {
    const count = LIBRARY_SONGS.filter((s) => s.album === album.id).length;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "stemBtn" + (album.id === curAlbum ? " listen" : "");
    btn.setAttribute("aria-pressed", String(album.id === curAlbum));
    btn.textContent = `${album.label}（${count}曲）`;
    btn.title = `アルバム「${album.label}」の曲一覧を表示します（${count}曲）`;
    btn.setAttribute("aria-label", btn.title);
    btn.dataset.albumId = album.id;
    btn.addEventListener("click", () => {
      const already = curAlbum === album.id;
      curAlbum = album.id; renderLibrary();
      setStatus(albumNotice(album.label, count, already));
      // 一覧を作り直すとフォーカスが消えるため、同じアルバムボタンへ戻す
      document.querySelector(`[data-album-id="${album.id}"]`)?.focus();
    });
    btnWrap.appendChild(btn);
  }
  $("albumSub").textContent = ALBUMS.find((a) => a.id === curAlbum)?.sub ?? "";
  const wrap = $("librarySongs");
  wrap.innerHTML = "";
  for (const song of LIBRARY_SONGS.filter((s) => s.album === curAlbum)) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "librarySong";
    btn.dataset.songId = song.id;
    btn.setAttribute("aria-pressed", String(song.id === curLibrarySongId));
    btn.style.cssText = "text-align:left;background:#232838;color:#e8eaf0;border:1px solid #333a4a;padding:.6rem .7rem";
    const meta = [song.date, `${song.bars.length}小節`, `BPM${song.bpm}`].filter(Boolean).join(" ・ ");
    const origin = song.originalTitle
      ? `<br><small>原曲: ${song.originalTitle}${song.artist ? ` ／ ${song.artist}` : ""}${song.keyLabel ? ` ・ ${song.keyLabel}` : ""}</small>`
      : "";
    btn.innerHTML = `<strong></strong><br><small>${meta}</small>${origin}`
      + `<br><small style="color:#aab3c5">${song.bars.map((b) => b[0]).join(" → ")}</small>`;
    btn.querySelector("strong").textContent = song.name;
    btn.title = `「${song.name}」を読み込んで「いまの曲」へ移動します（${song.bars.length}小節 / BPM${song.bpm}）`;
    btn.setAttribute("aria-label", btn.title);
    btn.addEventListener("click", async () => {
      if (!confirmDiscardEdits(`「${song.name}」を読み込む`)) return;
      const info = `${ALBUMS.find((a) => a.id === song.album)?.label ?? song.album}: ${song.name}`
        + `（${song.bars.length}小節 / BPM${song.bpm}）`;
      if (await setSong(song.bars.map((b) => [...b]), song.bpm, info)) {
        curLibrarySongId = song.id;
        for (const b of wrap.querySelectorAll(".librarySong"))
          b.setAttribute("aria-pressed", String(b.dataset.songId === song.id));
        clearOriginalAudio(); // ライブラリ曲に元音源は無い
        curExportBase = song.id;
        if (typeof song.intensity === "number") {
          slider.value = song.intensity;
          syncIntensityUi();
        }
        $("libraryInfo").textContent =
          `${song.name}${song.roman ? `（${song.roman}）` : ""} ${song.desc}`;
        setStatus(`アルバムから読み込みました: ${song.name}（${song.bars.length}小節 / BPM${song.bpm}）。`
          + "「▶ 再生」で伴奏再生できます。食い・裏打ちは伴奏パターンの演出設定に従います"
          + "（旧Spaceの専用パターンコードは保存のみで、そのままは鳴りません）。");
        // 次の手順（再生・コードを見る）へ案内する
        $("nowPlaying")?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      }
    });
    wrap.appendChild(btn);
  }
}
renderLibrary();

$("importTextBtn").addEventListener("click", async () => {
  const text = $("chordText").value.trim();
  if (!text) {
    setStatus("✕ コード進行が空です。例のように貼ってください: | Am7 Dm7 | G7 Cmaj7 |（1小節を | で区切ります）。", "error");
    $("chordText").focus();
    return;
  }
  const bars = parseChordText(text);
  if (!bars.length) {
    setStatus("✕ コードとして読み取れませんでした。Am7・G7・Cmaj7 のような書き方で、| Am7 Dm7 | の形にしてみてください。", "error");
    $("chordText").focus();
    return;
  }
  if (!confirmDiscardEdits("テキストを取り込む")) return;
  const { bpm, fixed } = clampBpm($("bpmInput").value);
  $("bpmInput").value = bpm;
  if (await setSong(bars, bpm, `テキスト取り込み: ${bars.length}小節`)) {
    if (fixed) setStatus(`取り込み完了: ${bars.length}小節。BPMは40〜240の範囲に直して${bpm}にしました。「▶ 再生」で鳴らします。`);
    clearOriginalAudio(); // テキスト取り込みには元音源が無い
    curExportBase = "walzer-song";
  }
});
$("bpmInput").addEventListener("change", () => {
  const oldBpm = curBpm;
  const { bpm: newBpm, fixed } = clampBpm($("bpmInput").value, curBpm);
  $("bpmInput").value = newBpm;
  if (fixed) setStatus(`BPMは40〜240で入れてください。${newBpm}に直しました。`);
  else if (newBpm !== oldBpm)
    setStatus(`BPMを${oldBpm}→${newBpm}にしました（簡易シンセ再生中は小節位置を保って続きます。本物エンジン再生は次の再生から）。`);
  else setStatus(sameValueNotice(`BPM${newBpm}`));
  // シンセ再生中は小節位置を保ったまま新しいBPMで再開
  if (fallbackMode === "synth" && synthPlayer && playing) {
    const info = synthPlayer.positionInfo();
    curBpm = newBpm;
    synthPlayer.start(info
      ? barPhaseToPos(curTempoMap, curBpm, curBars.length, info.bar, info.phase)
      : synthPlayer.totalPos());
  } else {
    curBpm = newBpm;
  }
  songInfoBase = songInfoWithBpm(songInfoBase, curBpm);
  syncSongInfo();
  loaded = false;
  saveAutosave();
});
$("instrument").addEventListener("change", (e) => {
  curInstrument = e.target.value; loaded = false; saveAutosave();
  const label = e.target.selectedOptions[0]?.textContent ?? curInstrument;
  setStatus(`楽器を「${label}」にしました（簡易シンセ再生は次の小節から、本物エンジン再生は次の再生から効きます。事前描画mp3には効きません）。`);
});
let analysisBusy = false; // 解析中の二重実行で結果が競合しないように
$("audioFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = ""; // 同じファイルを選び直しても再実行できるように
  if (!file) return;
  if (analysisBusy) {
    setStatus("解析中です。終わってから次のファイルを選んでください。", "loading");
    return;
  }
  if (!confirmDiscardEdits("音声ファイルを解析する")) return;
  analysisBusy = true;
  const fileEl = $("audioFile"), demucsEl = $("useDemucs");
  fileEl.disabled = true;
  fileEl.title = "解析中です。終わるまで次のファイルは選べません";
  if (demucsEl) {
    demucsEl.disabled = true;
    demucsEl.title = "解析中です。終わるまでステム分離の有無は変えられません";
  }
  const fmtMB = (n) => `${(n / 1048576).toFixed(1)}MB`;
  const fileInfo = `${file.name}（${file.type || "MIME不明"}, ${fmtMB(file.size)}）`;
  let stage = "ファイル読み込み";
  let detail = fileInfo;
  try {
    setStatus(`解析中… ${fileInfo}\n段階: ${stage}`, "loading");
    let bytes = await file.arrayBuffer();
    // moovボックスが末尾にあるm4aもあるため全体を見る（コピーはしない）
    const codec = detectAudioCodec(new Uint8Array(bytes));
    detail = `${fileInfo} / 形式判定: ${codec.label}`;
    // デコード（m4a=AACはChrome可、ALACは不可）。失敗時はOfflineAudioContextでも試す
    stage = "音声デコード";
    setStatus(`解析中… ${detail}\n段階: ${stage}`, "loading");
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    let buf;
    try {
      buf = await audioCtx.decodeAudioData(bytes.slice(0));
    } catch (err1) {
      try {
        buf = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(bytes.slice(0));
      } catch {
        const hint = codec.codec === "alac"
          ? "中身がALAC（Appleロスレス）のm4aはChromeでデコードできません。mp3 / wav / AACのm4aに変換してください。"
          : "ブラウザがこの形式をデコードできませんでした。mp3 / wav / AACのm4aで試してください。";
        throw new Error(`デコード失敗（${codec.label}）: ${err1?.message ?? err1}\n${hint}`);
      }
    }
    bytes = null; // デコード後は元バイト列を持たない
    const durSec = buf.duration;
    detail += ` / 長さ ${durSec.toFixed(1)}秒 / ${buf.sampleRate}Hz / ${buf.numberOfChannels}ch`;
    if (!(buf.duration > 0.3)) throw new Error(`音声が短すぎます（${buf.duration.toFixed(2)}秒）。`);
    // 22050Hz monoへ変換（OfflineAudioContextのリサンプルを使う）
    stage = "22050Hz mono変換";
    setStatus(`解析中… ${detail}\n段階: ${stage}`, "loading");
    const useSec = durSec; // 一曲通して解析する（先頭だけに切らない）
    let mono;
    try {
      const off = new OfflineAudioContext(1, Math.ceil(useSec * 22050), 22050);
      const src = off.createBufferSource();
      src.buffer = buf;
      src.connect(off.destination);
      src.start(0, 0, useSec);
      mono = (await off.startRendering()).getChannelData(0);
    } catch {
      const ratio = buf.sampleRate / 22050;
      mono = new Float32Array(Math.floor(Math.min(buf.length, useSec * buf.sampleRate) / ratio));
      for (let i = 0; i < mono.length; i++) {
        let v = 0;
        for (let ch = 0; ch < buf.numberOfChannels; ch++) v += buf.getChannelData(ch)[Math.floor(i * ratio)];
        mono[i] = v / buf.numberOfChannels;
      }
    }
    let peak = 0;
    for (let i = 0; i < mono.length; i += 16) peak = Math.max(peak, Math.abs(mono[i]));
    if (peak < 1e-4) throw new Error("音声がほぼ無音です（ピークが検出できません）。");
    detail += ` / 一曲通して解析`;
    stage = "BPM推定";
    setStatus(`解析中… ${detail}\n段階: ${stage}`, "loading");
    const bpm = estimateBpm(mono, 22050);
    detail += ` / 推定BPM${bpm}`;
    // BTC解析（失敗時は自前解析）。戻り値 {bars, info}
    const runAnalysis = async (monoIn, label) => {
      try {
        const { bars, meanScore } = await analyzeBtc(monoIn, bpm, (m) =>
          setStatus(`${m}\n${detail}`, "loading"));
        if (!bars.length) throw new Error(`BTC解析で小節が0件（BPM${bpm}）`);
        return { bars, info: `${label}BTCモデル解析 / 平均確信度 ${meanScore.toFixed(2)}` };
      } catch (btcErr) {
        console.warn("BTC解析失敗、テンプレート方式へフォールバック:", btcErr);
        setStatus(`解析中… ${detail}\n段階: 自前解析（BTC失敗のため）\nBTC失敗理由: ${btcErr?.message ?? btcErr}`, "loading");
        const { bars, key, meanScore } = analyzeChords(monoIn, 22050, bpm);
        if (!bars.length)
          throw new Error(`コードが読み取れませんでした（${detail} / BTC失敗: ${btcErr?.message ?? btcErr}）`);
        return { bars, info: `${label}自前解析（BTC失敗: ${btcErr?.message ?? btcErr}）/ キー推定 ${key} / 照合スコア ${meanScore.toFixed(2)}` };
      }
    };
    const barsText = (bars) => bars.map(([a, b]) => (a === b ? a : `${a} ${b}`)).join(" | ");

    let result = null;
    let demucsNote = "";
    if ($("useDemucs").checked) {
      try {
        stage = "ステム分離（Demucs）";
        const demucsChunks = Math.max(1, Math.ceil(durSec / (257985 / 44100)));
        setStatus(`解析中… ${detail}\n段階: ${stage}（全${demucsChunks}チャンク、初回はモデル約176MB取得。長い曲ほど時間がかかります）`, "loading");
        // 44100Hz stereoへ変換（Demucsの前提）。曲全体を分離する
        const off44 = new OfflineAudioContext(2, Math.ceil(useSec * 44100), 44100);
        const src44 = off44.createBufferSource();
        src44.buffer = buf;
        src44.connect(off44.destination);
        src44.start(0, 0, useSec);
        const buf44 = await off44.startRendering();
        buf = null; // 以後は mono と buf44 のみ（曲全体分の重複を持たない）
        const left = buf44.getChannelData(0);
        const right = buf44.numberOfChannels > 1 ? buf44.getChannelData(1) : left;
        const separated = await separateStems(left, right, (m) =>
          setStatus(`${m}\n${detail}`, "loading"));
        // 「その他＋ベース」を22050Hz monoへ（算術平均ダウンミックス）
        const obL = separated.other[0], obR = separated.other[1];
        const bsL = separated.bass[0], bsR = separated.bass[1];
        const monoSep = new Float32Array(Math.floor(obL.length / 2));
        for (let i = 0; i < monoSep.length; i++)
          monoSep[i] = (obL[2*i] + bsL[2*i] + obR[2*i] + bsR[2*i] +
                        obL[2*i+1] + bsL[2*i+1] + obR[2*i+1] + bsR[2*i+1]) / 4;
        stage = "分離後BTC解析（その他＋ベース）";
        const after = await runAnalysis(monoSep, "分離後（その他＋ベース）");
        stage = "分離前BTC解析（比較用）";
        const before = await runAnalysis(mono, "分離前");
        result = after;
        demucsNote = "ステム分離あり（その他＋ベースで解析）";
        stage = "食い判別（その他＋ベース）";
        setStatus(`解析中… ${detail}\n段階: ${stage}`, "loading");
        result.kui = detectKui(monoSep, 22050, result.bars, bpm);
        const cmp = $("compareBox");
        cmp.style.display = "block";
        cmp.style.maxHeight = "12rem";
        cmp.style.overflowY = "auto";
        cmp.innerHTML =
          `<strong>分離前後の比較</strong>（採用は分離後）<br>` +
          `分離前: ${barsText(before.bars)}<br>分離後: ${barsText(after.bars)}`;
        if (await setSong(result.bars, bpm,
          `${file.name}: ${result.info} / ${detail} / ${demucsNote} / ${kuiSummary(result.kui)}（外れることもあります）`,
          result.kui)) {
          setOriginalAudio(file, durSec);
          setStems(separated);
        }
      } catch (demucsErr) {
        console.warn("ステム分離失敗、分離なし解析へフォールバック:", demucsErr);
        demucsNote = `ステム分離失敗のため分離なし解析（理由: ${demucsErr?.message ?? demucsErr}）`;
        setStatus(`解析中… ${detail}\n${demucsNote}`, "loading");
        result = null;
      }
    }
    if (!result) {
      stage = "BTCモデル解析";
      result = await runAnalysis(mono, "");
      stage = "食い判別";
      setStatus(`解析中… ${detail}\n段階: ${stage}`, "loading");
      result.kui = detectKui(mono, 22050, result.bars, bpm);
      if (await setSong(result.bars, bpm,
        `${file.name}: ${result.info} / ${detail}${demucsNote ? ` / ${demucsNote}` : ""} / ${kuiSummary(result.kui)}（外れることもあります）`,
        result.kui)) {
        setOriginalAudio(file, durSec);
      }
    }
  } catch (err) {
    console.error(err);
    setStatus(`✕ 解析エラー（段階: ${stage}）\n${detail}\n${err?.message ?? err}`, "error");
  } finally {
    analysisBusy = false;
    fileEl.disabled = false;
    fileEl.title = "音声ファイルを選ぶとコード解析が始まります";
    if (demucsEl) {
      demucsEl.disabled = false;
      demucsEl.title = "曲をドラム／ベース／その他／ボーカルに分けてから解析します（初回のみモデル約176MB）";
    }
  }
});
