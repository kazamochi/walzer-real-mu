// MIDI書き出し（SMF）＋ベースステム音高推定-mu
//
// 背景（2026-12-16）: mochi「解析してMIDIにもできるようにすれば
// 今まで私たちが目指してたものができあがるのでは？」
// 解析したコード進行を Cubase 等で開ける標準SMF（format 1）にする。
//
// トラック構成:
//  0: コンダクター（テンポ／4/4拍子／小節マーカー）
//  1: コード（伴奏。食い判別を反映し、食う小節は次コードを前倒し）
//  2: ベース（分離したベースステムから音高推定できれば実音寄り、
//     無ければコードのルート音パターン）
//  3: ドラム（裏打ちスネア含む伴奏パターン。原曲の採譜ではない）
//
// 正直な限界:
//  - コード自体はBTC/自前解析の推定。外れている所はMIDIでも外れる。
//  - ドラムと裏打ちスタブは伴奏パターンの演出で、原曲の演奏の採譜ではない。
//  - ベース音高推定は8分音符グリッドの単音推定。速いフレーズ・
//    スラップ・オクターブ跳躍・分離の漏れで外れる。同じ音の連打は
//    最大2拍まで1音にまとまる。
//  - BPM・拍位置（曲頭＝1小節頭）の推定がずれていれば全体がずれる。
import { barEvents, chordMidis, bassMidi } from "./synth-mu.js";
import { normalizeMixer, mixerGain } from "./daw-mu.js";
import { melodyEvents } from "./melody-mu.js";
import { normalizeTempoMap, bpmForBar } from "./arrange-mu.js";

export const MIDI_PPQ = 480; // 1拍のティック数

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---------- SMF書き出し ----------

function vlq(value) {
  let v = Math.max(0, Math.floor(value));
  const bytes = [v & 0x7f];
  v >>= 7;
  while (v > 0) {
    bytes.unshift((v & 0x7f) | 0x80);
    v >>= 7;
  }
  return bytes;
}

function textBytes(s) {
  // トラック名・マーカーはUTF-8（セクション名の日本語を残すため。
  // 古いDAWでは文字化けする可能性あり）
  return [...new TextEncoder().encode(String(s))];
}

// events: [{tick, order, bytes}] をデルタタイム付きバイト列へ。
// order: 同ティック内の並び（ノートオフ < メタ/プログラム < ノートオン）
function buildTrack(events, endTick) {
  const sorted = [...events].sort((a, b) => a.tick - b.tick || a.order - b.order);
  const out = [];
  let last = 0;
  for (const e of sorted) {
    out.push(...vlq(e.tick - last), ...e.bytes);
    last = e.tick;
  }
  out.push(...vlq(Math.max(0, endTick - last)), 0xff, 0x2f, 0x00); // End of Track
  const header = [
    0x4d, 0x54, 0x72, 0x6b, // "MTrk"
    (out.length >>> 24) & 0xff, (out.length >>> 16) & 0xff,
    (out.length >>> 8) & 0xff, out.length & 0xff,
  ];
  return [...header, ...out];
}

const metaText = (type, s) => {
  const b = textBytes(s);
  return [0xff, type, ...vlq(b.length), ...b];
};

// bars: [[コード,...],...], bpm, kuiFlags: 小節ごとの食い有無（bool配列）
// kuiAdvances: 食う小節の前倒し量（拍、null可。既定0.25拍）
// bassNotes: [{beat（通算拍）, durBeats, midi, velocity}] あればベースに使う
// intensity: 0.5以上で裏打ちスタブをコードトラックに入れる
// 戻り値: { bytes: Uint8Array, stats: {bars, chordNotes, bassNotes, drumNotes, kuiBars} }
export function buildMidi({
  bars, bpm, kuiFlags = null, kuiAdvances = null,
  bassNotes = null, intensity = 0.7, title = "Walzer Mu",
  drumPattern = null, mixer = null, melody = null, swing = 0, sections = null,
  tempoMap = null, voicing = "close",
}) {
  // ミキサーはMIDIではベロシティに反映（ミュート/ソロ外は書き出さない。
  // パンはMIDIのCC10で近似する）
  const mix = normalizeMixer(mixer);
  const vel = (track, v) => Math.round(v * mixerGain(mix, track));
  const n = bars.length;
  const totalTicks = n * 4 * MIDI_PPQ;
  const beatToTick = (beat) => Math.round(beat * MIDI_PPQ);

  const conductor = [];
  const mpqn = Math.round(60000000 / bpm); // microseconds per quarter note
  conductor.push({ tick: 0, order: 0, bytes: metaText(0x03, title) });
  conductor.push({
    tick: 0, order: 1,
    bytes: [0xff, 0x58, 0x04, 4, 2, 24, 8], // 4/4拍子
  });
  conductor.push({
    tick: 0, order: 2,
    bytes: [0xff, 0x51, 0x03, (mpqn >> 16) & 0xff, (mpqn >> 8) & 0xff, mpqn & 0xff],
  });
  // テンポマップ: BPMが変わる小節頭にテンポイベントを置く
  const tmap = normalizeTempoMap(tempoMap, n);
  let prevBpm = bpm;
  bars.forEach((b, i) => {
    const barBpm = bpmForBar(tmap, i, bpm);
    if (i > 0 && barBpm !== prevBpm) {
      const m = Math.round(60000000 / barBpm);
      conductor.push({
        tick: i * 4 * MIDI_PPQ, order: 2,
        bytes: [0xff, 0x51, 0x03, (m >> 16) & 0xff, (m >> 8) & 0xff, m & 0xff],
      });
    } else if (i === 0 && barBpm !== bpm) {
      const m = Math.round(60000000 / barBpm);
      conductor.push({
        tick: 0, order: 2,
        bytes: [0xff, 0x51, 0x03, (m >> 16) & 0xff, (m >> 8) & 0xff, m & 0xff],
      });
    }
    prevBpm = barBpm;
  });
  bars.forEach((b, i) => {
    const label = Array.isArray(sections) ? String(sections[i] ?? "").trim() : "";
    conductor.push({
      tick: i * 4 * MIDI_PPQ, order: 3,
      // セクション名があればマーカー先頭に付ける
      bytes: metaText(0x06, label ? `${label} | ${i + 1}: ${b.join(" ")}` : `${i + 1}: ${b.join(" ")}`),
    });
  });

  const chordTrack = [{ tick: 0, order: 0, bytes: metaText(0x03, "Chords (mu)") },
    { tick: 0, order: 1, bytes: [0xc0, 4] }]; // Electric Piano 1
  const bassTrack = [{ tick: 0, order: 0, bytes: metaText(0x03, "Bass (mu)") },
    { tick: 0, order: 1, bytes: [0xc1, 33] }]; // Electric Bass (finger)
  const drumTrack = [{ tick: 0, order: 0, bytes: metaText(0x03, "Drums (mu)") }];
  const melodyTrack = [{ tick: 0, order: 0, bytes: metaText(0x03, "Melody (mu)") },
    { tick: 0, order: 1, bytes: [0xc2, 80] }]; // Lead 1 (square) ch3
  const panCc = (track, channel, trackId) => {
    if (mixer) track.push({ tick: 0, order: 2,
      bytes: [0xb0 | channel, 10, Math.round((mix[trackId].pan + 1) * 63.5)] });
  };
  panCc(chordTrack, 0, "chord"); panCc(bassTrack, 1, "bass"); panCc(drumTrack, 9, "drums"); panCc(melodyTrack, 2, "melody");

  const addNote = (track, channel, midi, startBeat, durBeats, velocity) => {
    const start = beatToTick(startBeat);
    const end = Math.min(totalTicks, Math.max(start + 1, beatToTick(startBeat + durBeats)));
    if (start >= totalTicks || midi < 0 || midi > 127) return 0;
    track.push({ tick: start, order: 10, bytes: [0x90 | channel, midi, clamp(velocity, 1, 127)] });
    track.push({ tick: end, order: 0, bytes: [0x80 | channel, midi, 0] });
    return 1;
  };

  let chordNotes = 0, bassCount = 0, drumNotes = 0, kuiBars = 0, melodyCount = 0;
  const useEstimatedBass = Array.isArray(bassNotes) && bassNotes.length > 0;

  for (let i = 0; i < n; i++) {
    // 最後の小節は次が無いので食わない（ループ前提の先取りを入れない）
    const kui = i < n - 1 && (kuiFlags ? !!kuiFlags[i] : false);
    if (kui) kuiBars++;
    const events = barEvents(bars, i, kui, drumPattern, swing).map((e) => ({ ...e }));

    // 食いの前倒し量を判別結果に合わせる（既定は4拍目末尾＝0.25拍）
    if (kui && kuiAdvances?.[i] != null) {
      const adv = clamp(kuiAdvances[i], 0.125, 0.75);
      const start = 4 - adv;
      for (const e of events) {
        if ((e.type === "chord" || e.type === "bass") && e.beat === 3.75) {
          e.beat = start;
          e.durBeats = e.type === "chord" ? adv : Math.min(0.24, adv);
        } else if (e.type === "chord" && Math.abs(e.beat + e.durBeats - 3.75) < 1e-6) {
          e.durBeats = start - e.beat;
        }
      }
    }

    for (const e of events) {
      const beat = i * 4 + e.beat;
      if (e.type === "chord") {
        for (const midi of chordMidis(e.chord, voicing))
          if (vel("chord", 80) > 0) chordNotes += addNote(chordTrack, 0, midi, beat, e.durBeats, vel("chord", 80));
      } else if (e.type === "stab" && intensity >= 0.5) {
        for (const midi of chordMidis(e.chord, voicing))
          if (vel("stab", 62) > 0) chordNotes += addNote(chordTrack, 0, midi, beat, e.durBeats, vel("stab", 62));
      } else if (e.type === "bass" && !useEstimatedBass) {
        const midi = bassMidi(e.chord);
        if (midi !== null && vel("bass", 96) > 0) bassCount += addNote(bassTrack, 1, midi, beat, e.durBeats, vel("bass", 96));
      } else if (e.type === "kick") {
        const v = e.accent ? 127 : 110;
        if (vel("drums", v) > 0) drumNotes += addNote(drumTrack, 9, 36, beat, 0.25, vel("drums", v));
      } else if (e.type === "snare") {
        const v = e.accent ? 122 : 100;
        if (vel("drums", v) > 0) drumNotes += addNote(drumTrack, 9, 38, beat, 0.25, vel("drums", v));
      } else if (e.type === "hat") {
        const v = (e.open ? 80 : 68) + (e.accent ? 28 : 0);
        if (vel("drums", v) > 0) drumNotes += addNote(drumTrack, 9, e.open ? 46 : 42, beat, 0.25, vel("drums", v));
      }
    }
  }

  if (useEstimatedBass) {
    for (const note of bassNotes)
      if (vel("bass", note.velocity ?? 96) > 0)
        bassCount += addNote(bassTrack, 1, note.midi, note.beat, note.durBeats, vel("bass", note.velocity ?? 96));
  }

  // メロディ（ピアノロール）。ミキサーのメロディ音量/ミュート/ソロを反映。
  for (const e of melodyEvents(melody ?? [], swing)) {
    if (e.bar < 0 || e.bar >= n) continue;
    if (vel("melody", 96) > 0)
      melodyCount += addNote(melodyTrack, 2, e.midi, e.bar * 4 + e.beat, e.durBeats, vel("melody", 96));
  }

  // メロディが無い時は空トラックを増やさない（従来の4トラックのまま）
  const tracks = (melodyCount > 0
    ? [conductor, chordTrack, bassTrack, drumTrack, melodyTrack]
    : [conductor, chordTrack, bassTrack, drumTrack])
    .map((events) => buildTrack(events, totalTicks));
  const header = [
    0x4d, 0x54, 0x68, 0x64, // "MThd"
    0, 0, 0, 6, // ヘッダ長
    0, 1, // format 1
    (tracks.length >> 8) & 0xff, tracks.length & 0xff,
    (MIDI_PPQ >> 8) & 0xff, MIDI_PPQ & 0xff,
  ];
  const bytes = new Uint8Array(header.length + tracks.reduce((s, t) => s + t.length, 0));
  bytes.set(header, 0);
  let off = header.length;
  for (const t of tracks) { bytes.set(t, off); off += t.length; }
  return {
    bytes,
    stats: { bars: n, chordNotes, bassNotes: bassCount, drumNotes, kuiBars, melodyNotes: melodyCount },
  };
}

// ---------- ベースステム音高推定 ----------

// 反復FFT（radix-2）。re/im は同じ長さ（2の冪）のFloat64Array。
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cwr = 1, cwi = 0;
      for (let k = 0; k < len / 2; k++) {
        const ur = re[i + k], ui = im[i + k];
        const vr = re[i + k + len / 2] * cwr - im[i + k + len / 2] * cwi;
        const vi = re[i + k + len / 2] * cwi + im[i + k + len / 2] * cwr;
        re[i + k] = ur + vr; im[i + k] = ui + vi;
        re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi;
        const nwr = cwr * wr - cwi * wi;
        cwi = cwr * wi + cwi * wr;
        cwr = nwr;
      }
    }
  }
}

const midiFreq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

// channels: [Float32Array, ...]（ステムのL/R等）, sampleRate, bpm, barCount
// 8分音符グリッド（0.5拍）ごとに単音の音高を推定する。
// 戻り値: { notes: [{beat, durBeats, midi, velocity}],
//           coverage: 音が取れたスロット割合, slots: 全スロット数 }
export function estimateBassNotes(channels, sampleRate, bpm, barCount) {
  const slots = Math.max(0, barCount * 8);
  if (!slots || !channels?.length || !channels[0]?.length)
    return { notes: [], coverage: 0, slots };

  // mono化＋約11025Hzへ間引き（平均化で簡易ローパス）
  const factor = Math.max(1, Math.round(sampleRate / 11025));
  const sr = sampleRate / factor;
  const srcLen = Math.min(...channels.map((c) => c.length));
  const mono = new Float32Array(Math.floor(srcLen / factor));
  for (let i = 0; i < mono.length; i++) {
    let v = 0;
    for (let k = 0; k < factor; k++)
      for (const ch of channels) v += ch[i * factor + k] || 0;
    mono[i] = v / (factor * channels.length);
  }

  const secPerSlot = 30 / bpm; // 0.5拍
  // 低音域はFFTの周波数分解能（11025/2048≒5.4Hz）では半音を分けられない
  // （55Hz付近の半音は約3Hz）ため、自己相関で周期を測る。
  const FFT_N = 4096;
  const re = new Float64Array(FFT_N);
  const im = new Float64Array(FFT_N);

  // スロットごとのRMS（無音判定とベロシティ用）
  const rmsList = new Float64Array(slots);
  for (let s = 0; s < slots; s++) {
    const center = Math.floor((s + 0.5) * secPerSlot * sr);
    const half = Math.floor((secPerSlot * sr) / 2);
    let sum = 0, count = 0;
    for (let i = Math.max(0, center - half); i < Math.min(mono.length, center + half); i++) {
      sum += mono[i] * mono[i]; count++;
    }
    rmsList[s] = count ? Math.sqrt(sum / count) : 0;
  }
  const sortedRms = [...rmsList].sort((a, b) => a - b);
  const p90 = sortedRms[Math.floor(sortedRms.length * 0.9)] || 0;
  const rmsThreshold = Math.max(0.004, p90 * 0.12);

  const MIN_MIDI = 26, MAX_MIDI = 55; // D1〜G3
  const slotMidi = new Array(slots).fill(null);
  const slotVel = new Array(slots).fill(0);
  let covered = 0;

  const segLen = clamp(Math.round(secPerSlot * sr * 0.9), 1024, 2048);
  const minLag = Math.floor(sr / midiFreq(MAX_MIDI));
  const maxLag = Math.ceil(sr / midiFreq(MIN_MIDI));
  for (let s = 0; s < slots; s++) {
    if (rmsList[s] < rmsThreshold) continue;
    const center = Math.floor((s + 0.5) * secPerSlot * sr);
    // スロット中心の区間を切り出し、FFT経由で自己相関を取る
    re.fill(0); im.fill(0);
    let mean = 0;
    for (let i = 0; i < segLen; i++) {
      const idx = center - Math.floor(segLen / 2) + i;
      re[i] = idx >= 0 && idx < mono.length ? mono[idx] : 0;
      mean += re[i];
    }
    mean /= segLen;
    for (let i = 0; i < segLen; i++) re[i] -= mean;
    fft(re, im);
    for (let i = 0; i < FFT_N; i++) {
      re[i] = re[i] * re[i] + im[i] * im[i];
      im[i] = 0;
    }
    // 逆FFT（共役トリック）: ifft(x) = conj(fft(conj(x))) / N
    fft(re, im);
    const r0 = re[0] / FFT_N;
    if (!(r0 > 0)) continue;
    const corr = (lag) => (re[lag] / FFT_N) / r0;
    // 探索範囲で最大のピークを探し、それに近い最初のピーク（基本周期）を取る。
    // 倍周期のピークも高いため、最大値そのままではオクターブ下に落ちる。
    let maxCorr = -Infinity;
    for (let lag = minLag; lag <= maxLag; lag++) maxCorr = Math.max(maxCorr, corr(lag));
    if (maxCorr < 0.5) continue; // 周期性が弱い（ノイズ・分離の漏れ等）
    let bestLag = -1;
    for (let lag = minLag + 1; lag < maxLag; lag++) {
      if (corr(lag) >= corr(lag - 1) && corr(lag) >= corr(lag + 1) &&
          corr(lag) >= maxCorr * 0.92) {
        bestLag = lag;
        break;
      }
    }
    if (bestLag < 0) continue;
    // 放物線補間で周期を細かくする
    const a = corr(bestLag - 1), b = corr(bestLag), c = corr(bestLag + 1);
    const denom = a - 2 * b + c;
    const shift = denom !== 0 ? clamp(0.5 * (a - c) / denom, -1, 1) : 0;
    const freq = sr / (bestLag + shift);
    const midi = Math.round(69 + 12 * Math.log2(freq / 440));
    if (midi < MIN_MIDI || midi > MAX_MIDI) continue;
    slotMidi[s] = midi;
    slotVel[s] = Math.round(clamp(55 + (rmsList[s] / (p90 || 1)) * 55, 50, 115));
    covered++;
  }

  // 連続する同音スロットをまとめる（最大2拍＝4スロットで打ち直す）
  const notes = [];
  let s = 0;
  while (s < slots) {
    if (slotMidi[s] === null) { s++; continue; }
    let len = 1;
    while (s + len < slots && slotMidi[s + len] === slotMidi[s] && len < 4) len++;
    notes.push({
      beat: s * 0.5,
      durBeats: len * 0.5 - 0.04,
      midi: slotMidi[s],
      velocity: slotVel[s],
    });
    s += len;
  }
  return { notes, coverage: slots ? covered / slots : 0, slots };
}
