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
import { analyzeChords, estimateBpm, parseChordText, detectAudioCodec } from "./analyze-mu.js";
import { analyzeBtc } from "./btc-mu.js";

const $ = (id) => document.getElementById(id);
const statusEl = $("status");
const playBtn = $("play");
const stopBtn = $("stop");
const slider = $("intensity");
const ival = $("ival");
const counterEl = $("counter");
const meterEl = $("meter");

// 取り込みで変わる現在曲の状態
let curBars = CHART.map(([a, b]) => [a, b]);
let curBpm = BPM;
let curInstrument = "keys";
let isDefaultSong = true;
const secPerBar = () => (60 / curBpm) * BEATS_PER_BAR;
const loopSec = () => secPerBar() * curBars.length;
const KUI_AT = 0.9375; // 小節内の食い位置（4拍目裏＝最後の16分）

// ---------- コードチャート構築 ----------
const chartEl = $("chart");
let barEls = [];
function buildChart() {
  chartEl.innerHTML = ""; barEls = [];
  curBars.forEach((chordsInBar, i) => {
    const a = chordsInBar[0];
    const b = chordsInBar[Math.min(1, chordsInBar.length - 1)];
    const next = curBars[(i + 1) % curBars.length][0];
    const bar = document.createElement("div");
    bar.className = "bar";
    const cells = [1, 2, 3, 4].map((n) => `
      <div class="beatCell${n % 2 === 0 ? " snare" : ""}" data-beat="${n - 1}">
        <span class="num">${n}</span><span class="ura"></span>
        ${n % 2 === 0 ? '<span class="snareTag">スネア</span>' : ""}
        ${n === 4 ? '<span class="kuiZone">食い↪</span>' : ""}
      </div>`).join("");
    bar.innerHTML = `
    <div class="barNo">${i + 1}小節目</div>
    <div class="chords">
      <div class="chord" data-half="0">${a}<small>1拍目</small></div>
      <div class="chord" data-half="1">${b}<small>3拍目</small></div>
    </div>
    <div class="timeline">${cells}<div class="playhead"></div></div>
    <div class="kuiBanner">↪ 4拍目末尾で食って ${next} へ</div>
    <div class="barProgress"></div>`;
    chartEl.appendChild(bar);
    barEls.push({ bar, chords: [...bar.querySelectorAll(".chord")],
      cells: [...bar.querySelectorAll(".beatCell")], uras: [...bar.querySelectorAll(".ura")],
      kuiZone: bar.querySelector(".kuiZone"), kuiBanner: bar.querySelector(".kuiBanner"),
      playhead: bar.querySelector(".playhead"), progress: bar.querySelector(".barProgress") });
  });
  counterEl.innerHTML = `小節 – / ${curBars.length}　拍 – <small>ループ 0回目</small>`;
}
buildChart();

function setStatus(text, kind = "") {
  statusEl.textContent = text;
  statusEl.className = kind;
}

function clearHighlights() {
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
let fallbackMode = false;
let fallbackAudio = null;
let rafId = null;
// position() は約42ms間隔で更新されるので、間を補間する
let anchor = { pos: 0, at: 0 };

slider.addEventListener("input", () => {
  const v = Number(slider.value);
  ival.textContent = v.toFixed(2);
  if (player) player.setIntensity(v);
});

function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`${label} が ${ms / 1000}秒以内に終わりませんでした`)), ms),
    ),
  ]);
}

playBtn.addEventListener("click", async () => {
  playBtn.disabled = true;
  if (fallbackMode && fallbackAudio) {
    await fallbackAudio.play(); playing = true; stopBtn.disabled = false;
    setStatus("▶ 再生中（フォールバックmp3）。", "playing"); startVisuals(); return;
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
      await withTimeout(player.load(makeSongFromBars(curBars, curBpm, curInstrument)), 30000, "エンジン読み込み（load）");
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
    // AudioWorklet が使えない環境では、本物エンジンで事前描画した
    // 同じ曲の mp3 に切り替える（チャート表示はそのまま同期）。
    if (isDefaultSong && /AudioWorklet|エンジン読み込み/.test(String(err?.message ?? err))) {
      try { player?.dispose(); } catch {}
      player = null; loaded = false;
      fallbackAudio ??= Object.assign(new Audio("./walzer-real-mu.mp3"), { loop: true });
      await fallbackAudio.play();
      fallbackMode = true; playing = true;
      stopBtn.disabled = false;
      $("meterLabel").textContent = "フォールバック再生中（事前描画mp3）のためレベルメーターは表示しません";
      setStatus("▶ 再生中（フォールバック）。このブラウザでは AudioWorklet 登録が完了しなかったため、本物のWalzerエンジンで事前に描画した同じ曲（2ループ入りmp3）を再生しています。コードチャートは同期します。強度スライダーは効きません（強度0.70で描画済み）。", "playing");
      startVisuals();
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

stopBtn.addEventListener("click", async () => {
  if (fallbackMode && fallbackAudio) fallbackAudio.pause();
  else if (player) await player.pause();
  playing = false;
  stopVisuals();
  setStatus("■ 停止中。「▶ 再生」で続きから再開します。");
  playBtn.disabled = false;
  stopBtn.disabled = true;
});

// ---------- 視覚表示 ----------
const meterData = new Uint8Array(2048);

const stabArmed = () => Number(slider.value) >= 0.5;

function draw() {
  if (!playing || (!player && !fallbackMode)) return;

  if (fallbackMode && fallbackAudio) {
    const t = fallbackAudio.currentTime;
    drawAt(t % loopSec(), Math.floor(t / loopSec()));
    rafId = requestAnimationFrame(draw);
    return;
  }
  // 位置: エンジン報告値をアンカーに補間
  const reported = player.position();
  const now = performance.now();
  if (Math.abs(reported - anchor.pos) > 0.001) anchor = { pos: reported, at: now };
  let pos = anchor.pos + (now - anchor.at) / 1000;
  if (pos >= loopSec()) pos %= loopSec();
  drawAt(pos, player.loops());
  // 出力レベルメーター（音が出ている証拠）
  const analyser = player.analyser();
  if (analyser) {
    analyser.getByteTimeDomainData(meterData);
    let sum = 0;
    for (let i = 0; i < meterData.length; i++) {
      const v = (meterData[i] - 128) / 128;
      sum += v * v;
    }
    const rms = Math.sqrt(sum / meterData.length);
    meterEl.style.width = `${Math.min(100, rms * 220)}%`;
  }
  rafId = requestAnimationFrame(draw);
}

function drawAt(pos, loops) {

  const barFloat = pos / secPerBar();
  const barIdx = Math.floor(barFloat) % curBars.length;
  const barPhase = barFloat - Math.floor(barFloat); // 0..1（小節内）
  const beatFloat = barPhase * BEATS_PER_BAR;
  const beatIdx = Math.floor(beatFloat);
  const kui = barPhase >= KUI_AT - 1e-4;

  counterEl.innerHTML =
    `小節 ${barIdx + 1} / ${curBars.length}　拍 ${beatIdx + 1}` +
    (kui ? ` <small>↪ 食い！次コード先取り中</small>` : "") +
    ` <small>ループ ${loops + 1}回目 / ${pos.toFixed(1)}秒</small>`;

  const armed = stabArmed();
  barEls.forEach((e, i) => {
    const isNow = i === barIdx;
    e.bar.classList.toggle("now", isNow);
    e.progress.style.width = isNow ? `${barPhase * 100}%` : "0%";
    e.playhead.style.left = `${barPhase * 100}%`;
    e.kuiBanner.classList.toggle("flash", isNow && kui);
    if (isNow && kui) e.kuiBanner.textContent = `↪ ここで食ってる！ ${curBars[(barIdx + 1) % curBars.length][0]} を先取り中`;
    else e.kuiBanner.textContent = `↪ 4拍目末尾で食って ${curBars[(i + 1) % curBars.length][0]} へ`;
    e.kuiZone.classList.toggle("on", isNow && kui);
    e.cells.forEach((cell, beat) => {
      cell.classList.toggle("on", isNow && beat === beatIdx);
      // 裏打ちスタブ: 各拍の裏半分（8分の裏）で紫に光る
      const inUra = beatFloat - beatIdx >= 0.5;
      e.uras[beat].classList.toggle("stab", isNow && armed && beat === beatIdx && inUra);
    });
    e.chords.forEach((c, half) => {
      const active = isNow && !kui && (half === 0 ? barPhase < 0.5 : barPhase >= 0.5);
      c.classList.toggle("now", active);
      const kuiTarget = kui && i === (barIdx + 1) % curBars.length && half === 0;
      c.classList.toggle("kui", kuiTarget);
    });
  });
}

function startVisuals() {
  stopVisuals();
  rafId = requestAnimationFrame(draw);
}
function stopVisuals() {
  if (rafId !== null) cancelAnimationFrame(rafId);
  rafId = null;
  meterEl.style.width = "0%";
}


// ---------- 取り込み ----------
async function setSong(bars, bpm, info) {
  if (!bars.length) { setStatus("✕ コードが読み取れませんでした。", "error"); return; }
  if (playing) stopBtn.click();
  curBars = bars; curBpm = bpm; isDefaultSong = false;
  $("bpmInput").value = bpm;
  $("songInfo").textContent = info;
  loaded = false; anchor = { pos: 0, at: 0 };
  buildChart();
  setStatus(`取り込み完了: ${bars.length}小節 / BPM${bpm}。「▶ 再生」で鳴らします。`);
}
$("importTextBtn").addEventListener("click", () => {
  const bars = parseChordText($("chordText").value);
  setSong(bars, Number($("bpmInput").value) || 112, `テキスト取り込み: ${bars.length}小節`);
});
$("bpmInput").addEventListener("change", () => { curBpm = Number($("bpmInput").value) || 112; loaded = false; });
$("instrument").addEventListener("change", (e) => { curInstrument = e.target.value; loaded = false; });
$("audioFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = ""; // 同じファイルを選び直しても再実行できるように
  if (!file) return;
  const fmtMB = (n) => `${(n / 1048576).toFixed(1)}MB`;
  const fileInfo = `${file.name}（${file.type || "MIME不明"}, ${fmtMB(file.size)}）`;
  let stage = "ファイル読み込み";
  let detail = fileInfo;
  try {
    setStatus(`解析中… ${fileInfo}\n段階: ${stage}`, "loading");
    const bytes = await file.arrayBuffer();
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
    detail += ` / 長さ ${buf.duration.toFixed(1)}秒 / ${buf.sampleRate}Hz / ${buf.numberOfChannels}ch`;
    if (!(buf.duration > 0.3)) throw new Error(`音声が短すぎます（${buf.duration.toFixed(2)}秒）。`);
    // 22050Hz monoへ変換（OfflineAudioContextのリサンプルを使う）
    stage = "22050Hz mono変換";
    setStatus(`解析中… ${detail}\n段階: ${stage}`, "loading");
    const MAX_SEC = 300;
    const useSec = Math.min(buf.duration, MAX_SEC);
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
    if (buf.duration > MAX_SEC) detail += ` / 解析は先頭${MAX_SEC}秒まで`;
    stage = "BPM推定";
    setStatus(`解析中… ${detail}\n段階: ${stage}`, "loading");
    const bpm = estimateBpm(mono, 22050);
    detail += ` / 推定BPM${bpm}`;
    try {
      stage = "BTCモデル解析";
      // BTCモデル（個人利用・非商用。重みライセンス不透明のため）
      const { bars, meanScore } = await analyzeBtc(mono, bpm, (m) =>
        setStatus(`${m}\n${detail}`, "loading"));
      if (!bars.length) throw new Error(`BTC解析で小節が0件（長さ${buf.duration.toFixed(1)}秒, BPM${bpm}）`);
      await setSong(bars, bpm,
        `${file.name}: BTCモデル解析 / ${detail} / 平均確信度 ${meanScore.toFixed(2)}（外れることもあります）`);
    } catch (btcErr) {
      console.warn("BTC解析失敗、テンプレート方式へフォールバック:", btcErr);
      stage = "自前解析（BTC失敗のため）";
      setStatus(`解析中… ${detail}\n段階: ${stage}\nBTC失敗理由: ${btcErr?.message ?? btcErr}`, "loading");
      const { bars, key, meanScore } = analyzeChords(mono, 22050, bpm);
      if (!bars.length)
        throw new Error(`コードが読み取れませんでした（${detail} / BTC失敗: ${btcErr?.message ?? btcErr}）`);
      await setSong(bars, bpm,
        `${file.name}: 自前解析（BTC失敗: ${btcErr?.message ?? btcErr}）/ ${detail} / キー推定 ${key} / 照合スコア ${meanScore.toFixed(2)}`);
    }
  } catch (err) {
    console.error(err);
    setStatus(`✕ 解析エラー（段階: ${stage}）\n${detail}\n${err?.message ?? err}`, "error");
  }
});
