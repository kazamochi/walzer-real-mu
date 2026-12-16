// ステム個別試聴のための純粋関数（ソロ/ミュート判定・WAV書き出し）-mu
// ブラウザAPIに依存しないので Node でも検証できる（test-stem-tools-mu.mjs）。

// 鳴らすステムの判定:
//  - ソロが1つでもあれば、ソロのステムだけ（ただしミュートは消える）
//  - ソロが無ければ、ミュート以外全部
export function audibleStems(names, muted, solo) {
  return names.filter((name) =>
    !muted.has(name) && (solo.size === 0 || solo.has(name)));
}

// Float32チャンネル配列（各チャンネル同長）を16bit PCM WAVへ。
// 戻り値は Uint8Array（Blob化は呼び出し側）。
export function encodeWavPcm16(channels, sampleRate) {
  const numCh = channels.length;
  const frames = numCh ? channels[0].length : 0;
  const bytesPerSample = 2;
  const blockAlign = numCh * bytesPerSample;
  const dataBytes = frames * blockAlign;
  const buf = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buf);
  const writeStr = (off, s) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // fmtチャンク長
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numCh, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true); // byte rate
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // bits per sample
  writeStr(36, "data");
  view.setUint32(40, dataBytes, true);
  let off = 44;
  for (let i = 0; i < frames; i++) {
    for (let ch = 0; ch < numCh; ch++) {
      const v = Math.max(-1, Math.min(1, channels[ch][i] || 0));
      view.setInt16(off, Math.round(v * 32767), true);
      off += 2;
    }
  }
  return new Uint8Array(buf);
}

// 複数ステム（各 [L, R] のFloat32Array）を足し合わせたステレオを返す。
// 「ボーカルを抜いたバージョン」等のミックス保存用。クリップはWAV化時に丸める。
export function mixStems(stemPairs) {
  const frames = stemPairs.length ? stemPairs[0][0].length : 0;
  const left = new Float32Array(frames);
  const right = new Float32Array(frames);
  for (const [l, r] of stemPairs) {
    const n = Math.min(frames, l.length);
    for (let i = 0; i < n; i++) {
      left[i] += l[i];
      right[i] += r[i];
    }
  }
  return [left, right];
}
