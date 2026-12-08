// 종이가 넘어가는 작은 소리 하나. 파일 없이 그 자리에서 만든다(짧은 바람 소리를 걸러 부드럽게 올렸다 내린다).
let ctx = null;
function audio() {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  try { if (!ctx) ctx = new AC(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { return null; }   // 소리를 못 내는 기기에서도 화면은 그대로 간다
  return ctx;
}
// 누를 때 미리 깨워 둔다(브라우저는 누른 뒤에만 소리를 허락한다)
export function wake() { audio(); }

export function paperSound(slow = 1) {
  const ac = audio(); if (!ac) return false;
  const len = 0.34 * slow, n = Math.floor(ac.sampleRate * len), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  let last = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; last = last * 0.6 + w * 0.4; d[i] = last; }
  const src = ac.createBufferSource(); src.buffer = buf;
  const band = ac.createBiquadFilter(); band.type = 'bandpass'; band.Q.value = 0.7;
  const high = ac.createBiquadFilter(); high.type = 'highpass'; high.frequency.value = 420;
  const g = ac.createGain(), t = ac.currentTime + 0.02;
  band.frequency.setValueAtTime(1500, t); band.frequency.exponentialRampToValueAtTime(3200, t + len * 0.45); band.frequency.exponentialRampToValueAtTime(1100, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.075, t + len * 0.3); g.gain.linearRampToValueAtTime(0.03, t + len * 0.6); g.gain.linearRampToValueAtTime(0, t + len);
  src.connect(band).connect(high).connect(g).connect(ac.destination);
  src.start(t); src.stop(t + len + 0.02);
  return true;
}
