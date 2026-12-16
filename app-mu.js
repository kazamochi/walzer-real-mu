import { Player } from "walzerjs";
import { makeSong } from "./song-mu.js";

const status = document.getElementById("status");
const playBtn = document.getElementById("play");
const stopBtn = document.getElementById("stop");
const slider = document.getElementById("intensity");
const ival = document.getElementById("ival");

let player = null;

slider.addEventListener("input", () => {
  ival.textContent = Number(slider.value).toFixed(2);
  if (player) player.setIntensity(Number(slider.value));
});

playBtn.addEventListener("click", async () => {
  playBtn.disabled = true;
  status.textContent = "エンジン読み込み中…";
  try {
    if (!player) {
      player = new Player({
        // engine/music-engine.wasm と engine/worklet.js の置き場
        base: new URL("./node_modules/walzerjs/public/", import.meta.url),
        intensity: Number(slider.value),
        onProgress: (p) => {
          status.textContent = `サンプル読み込み中… ${JSON.stringify(p)}`;
        },
      });
      await player.load(makeSong());
      if (player.warnings.length) console.warn("warnings:", player.warnings);
      if (player.missing.length) console.warn("missing:", player.missing);
    }
    await player.play();
    status.textContent =
      "再生中（8小節ループ）。強度スライダーで裏打ちスタブが出入りします。" +
      (player.missing.length ? `\n読み込めなかった音: ${player.missing.join(", ")}` : "");
    stopBtn.disabled = false;
  } catch (err) {
    console.error(err);
    status.textContent = `エラー: ${err?.message ?? err}`;
    playBtn.disabled = false;
  }
});

stopBtn.addEventListener("click", async () => {
  if (player) await player.pause();
  status.textContent = "停止中。";
  playBtn.disabled = false;
  stopBtn.disabled = true;
});
