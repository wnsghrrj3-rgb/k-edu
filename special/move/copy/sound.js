// 소리: 풀과 바람, 무언가 생길 때의 부드러운 소리. 연출 설정의 「소리」 값이 허락할 때만 난다(처음 값은 끔).
// 모든 소리는 천천히 커지고 천천히 줄어든다. 갑자기 나는 소리는 없다. 밖에서 받아 오는 소리 파일은 없다(이 기기에서 만든다).
//   소리 0 끔 · 1 생길 때의 소리 · 2 말 안내까지 · 3 풀과 바람까지
import { sense } from '../../js/sense.js';

export function createSound() {
  let ac = null, master = null, wind = null, pad = null, air = null, hum = null, ok = false;
  const S = { level: 0, tick, note, wake, get on() { return ok; } };
  const NOTES = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99];      // 솔 라 도 레 미 솔: 어느 것이 겹쳐도 거슬리지 않는다
  function wake() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ac = new AC(); } catch (_) { return; }
    master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
    const noise = () => { const b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * 0.985 + (Math.random() * 2 - 1) * 0.12; d[i] = l; } const s = ac.createBufferSource(); s.buffer = b; s.loop = true; return s; };
    const chain = (src, type, freq, q) => { const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ac.createGain(); g.gain.value = 0; src.connect(f).connect(g).connect(master); src.start(); return { g, f }; };
    wind = chain(noise(), 'lowpass', 520, 0.3); air = chain(noise(), 'bandpass', 1400, 0.8);
    // 무지개: 세 음이 겹친 긴 소리. 팔을 들고 있는 동안 또렷해진다
    pad = ac.createGain(); pad.gain.value = 0; pad.connect(master); for (const f of [196.0, 293.66, 392.0, 493.88]) { const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f; const g = ac.createGain(); g.gain.value = f > 400 ? 0.10 : 0.16; o.connect(g).connect(pad); o.start(); }
    // 빛 구슬: 낮고 둥근 소리
    { const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = 174.6; hum = { o, g: ac.createGain() }; hum.g.gain.value = 0; o.connect(hum.g).connect(master); o.start(); }
    ok = true; if (ac.state === 'suspended') ac.resume().catch(() => {});
  }
  // 부드러운 음 하나(천천히 시작하고 길게 사라진다)
  function note(i = 0, vol = 0.10, len = 1.8, at = 0) {
    if (!ok || S.level < 1 || ac.state !== 'running') return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = 'sine'; o.frequency.value = NOTES[((i % NOTES.length) + NOTES.length) % NOTES.length];
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(g).connect(master); o.start(t); o.stop(t + len + 0.05);
  }
  const to = (param, v, tc) => { try { param.setTargetAtTime(v, ac.currentTime, tc); } catch (_) { /* 값이 조금 늦어도 된다 */ } };
  // 장마다: 장면의 값을 소리의 크기로
  function tick(v) {
    S.level = sense.get().sound ?? 0; if (!ok) return; const run = ac.state === 'running', fxOn = S.level >= 1 && !v.calm ? 1 : 0, bg = S.level >= 3 ? 1 : 0;
    if (!run) return;
    to(wind.g.gain, bg * (v.calm ? 0.05 : 0.09 + 0.07 * (v.gust || 0)), 1.6); to(wind.f.frequency, 420 + 380 * (v.gust || 0), 1.2);
    to(pad.gain, fxOn * 0.16 * (v.rainbow || 0), 0.9);
    to(air.g.gain, fxOn * 0.05 * (v.kite || 0), 0.9); to(air.f.frequency, 900 + 900 * (v.kite || 0), 0.8);
    to(hum.g.gain, fxOn * (v.rolling ? 0.10 : 0), 0.5); to(hum.o.frequency, 174.6 + 60 * (v.roll || 0), 0.4);
  }
  return S;
}
