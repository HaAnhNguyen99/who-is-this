// Tiếng dao chặt "cộc" trên thớt gỗ, tạo bằng Web Audio (không cần file âm thanh)
let ctx = null;
let lastAt = 0;
const MIN_GAP = 0.07; // tối đa ~14 tiếng mỗi giây cho đỡ ồn

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
// trình duyệt chỉ cho phát tiếng sau khi người dùng bấm/gõ phím
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => audio(), { capture: true });

let noiseBuf = null;
function noise(ac) {
  if (!noiseBuf) {
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

export function playChop(volume = 0.6, force = false) {
  const ac = audio();
  if (!ac || volume <= 0) return;
  const t = ac.currentTime;
  if (!force && t - lastAt < MIN_GAP) return;
  lastAt = t;
  const v = volume * (0.85 + Math.random() * 0.3);
  const pitch = 0.9 + Math.random() * 0.2;
  const out = ac.createGain();
  out.gain.value = v;
  out.connect(ac.destination);

  // thân tiếng "cộc": nốt trầm tụt nhanh
  const o = ac.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(190 * pitch, t);
  o.frequency.exponentialRampToValueAtTime(70 * pitch, t + 0.09);
  const og = ac.createGain();
  og.gain.setValueAtTime(0.9, t);
  og.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
  o.connect(og).connect(out);
  o.start(t);
  o.stop(t + 0.13);

  // cộng hưởng gỗ
  const w = ac.createOscillator();
  w.type = 'triangle';
  w.frequency.setValueAtTime(520 * pitch, t);
  const wg = ac.createGain();
  wg.gain.setValueAtTime(0.25, t);
  wg.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  w.connect(wg).connect(out);
  w.start(t);
  w.stop(t + 0.06);

  // tiếng lưỡi dao chạm thớt
  const n = ac.createBufferSource();
  n.buffer = noise(ac);
  const bp = ac.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 2200 * pitch;
  bp.Q.value = 1.2;
  const ng = ac.createGain();
  ng.gain.setValueAtTime(0.5, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
  n.connect(bp).connect(ng).connect(out);
  n.start(t);
  n.stop(t + 0.04);
}
