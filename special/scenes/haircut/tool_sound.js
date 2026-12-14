// 도구 소리 셋(분무기 칙 · 가위 싹둑 · 이발기 윙). 기기에서 만든다(파일 · 바깥 서비스 없음).
// 모든 소리는 작게 시작해 부드럽게 커진다. 크기는 연출 설정의 「소리」 단계를 따른다: 끔이면 나지 않는다(화면이 떨리는 선 그림으로 대신한다).
//   toolSound(name, how, level)   how: 'far' 멀리서 작게 한 번 · 'near' 가까이서 한 번 · 'stop' 그친다 · level: 소리 단계 0~3
let ctx = null, noiseBuf = null; const live = new Set();
function audio() { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; try { if (!ctx) ctx = new AC(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { return null; } return ctx; }
function noise(ac) { if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; return s; }
function burst(ac, at, len, vol, type, freq, q = 1) {
  const s = noise(ac), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.05, len * 0.4)); g.gain.linearRampToValueAtTime(0, t + len);
  s.connect(f).connect(g).connect(ac.destination); s.start(t); s.stop(t + len + 0.03); live.add(g); s.onended = () => live.delete(g);
}
function buzz(ac, len, vol) {
  const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; o.type = 'sawtooth'; o.frequency.value = 118; o2.type = 'square'; o2.frequency.value = 236.5; f.type = 'lowpass'; f.frequency.value = 900;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.12); g.gain.setValueAtTime(vol, t + len - 0.15); g.gain.linearRampToValueAtTime(0, t + len);
  o.connect(f); o2.connect(f); f.connect(g).connect(ac.destination); o.start(t); o2.start(t); o.stop(t + len + 0.03); o2.stop(t + len + 0.03); live.add(g); o.onended = () => live.delete(g);
}
export function toolSound(name, how, level) {
  if (how === 'stop') { if (ctx) for (const g of live) { try { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, 0.04); } catch (e) { /* 이미 끝남 */ } } return true; }
  if (!level || level < 1) return false; const ac = audio(); if (!ac) return false;
  const v = [0, 0.5, 0.75, 1][Math.min(3, level)] * (how === 'far' ? 0.3 : 1);
  if (name === 'spray') burst(ac, 0, 0.32, 0.09 * v, 'highpass', 3200);
  else if (name === 'scissors') { burst(ac, 0, 0.09, 0.1 * v, 'bandpass', 4200, 2); burst(ac, 0.16, 0.11, 0.12 * v, 'bandpass', 3000, 2); }
  else if (name === 'clipper') buzz(ac, how === 'far' ? 0.9 : 0.62, 0.035 * v);
  return true;
}
