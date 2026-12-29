// 살림 소리 · 동물 소리 · 북 — 모두 코드로 낸다(파일 없음). sfx(이름) 은 소리가 끝날 때쯤 풀리는 약속을 돌려준다.
// 소리를 껐으면 소리 없이 지나간다. 틀렸을 때 내는 소리는 없다.
import * as V from './voice.js?v=74';
const SPEED = Math.max(1, Math.min(8, +((/[?&]speed=(\d+)/.exec(location.search) || [])[1] || 1)));
function tone(a, t, f0, f1, d, g = .2, type = 'sine') { const o = a.createOscillator(), e = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(g, t + Math.min(.02, d / 4)); e.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(e); e.connect(V.out()); o.start(t); o.stop(t + d + .02); }
let nb = null;
function noise(a, t, d, g = .2, freq = 1200, q = .8, type = 'bandpass', f1) { if (!nb) { nb = a.createBuffer(1, a.sampleRate, a.sampleRate); const x = nb.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = a.createBufferSource(), f = a.createBiquadFilter(), e = a.createGain(); s.buffer = nb; s.loop = true; f.type = type; f.frequency.setValueAtTime(freq, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + d); f.Q.value = q; e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(g, t + Math.min(.03, d / 3)); e.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(e); e.connect(V.out()); s.start(t); s.stop(t + d + .02); }
const S = {
  pop: [.15, (a, t) => tone(a, t, 420, 880, .12, .16)],
  spark: [.4, (a, t) => [1320, 1760, 2090].forEach((f, i) => tone(a, t + i * .07, f, f, .22, .07))],
  drum: [.3, (a, t) => { tone(a, t, 150, 62, .28, .5); noise(a, t, .06, .12, 500); }],
  tak: [.2, (a, t) => { noise(a, t, .07, .28, 2400, 1.4); tone(a, t, 520, 420, .08, .12, 'triangle'); }],
  doorbell: [1.1, (a, t) => { tone(a, t, 784, 784, .5, .2); tone(a, t + .42, 622, 622, .7, .2); }],
  bell: [.9, (a, t) => { tone(a, t, 1568, 1568, .8, .14); tone(a, t, 2350, 2350, .5, .06); tone(a, t + .13, 1760, 1760, .7, .09); }],
  kettle: [1.5, (a, t) => { noise(a, t, 1.4, .07, 3000, .6); tone(a, t + .2, 1100, 1900, .5, .1); tone(a, t + .7, 1900, 1950, .8, .12); }],
  drawer: [.6, (a, t) => { noise(a, t, .22, .12, 700); [0, .06, .11, .19].forEach((d, i) => tone(a, t + .2 + d, 2300 + i * 310, 2200 + i * 300, .13, .06, 'triangle')); }],
  spring: [.5, (a, t) => { tone(a, t, 180, 520, .16, .2, 'triangle'); tone(a, t + .16, 520, 240, .26, .14, 'triangle'); }],
  click: [.12, (a, t) => { tone(a, t, 900, 500, .05, .16, 'square'); }],
  quack: [.7, (a, t) => [0, .28].forEach((d) => { tone(a, t + d, 420, 250, .2, .17, 'sawtooth'); noise(a, t + d, .18, .08, 1100, 2); })],
  meow: [.9, (a, t) => { tone(a, t, 460, 760, .28, .13, 'triangle'); tone(a, t + .27, 760, 380, .5, .13, 'triangle'); }],
  bark: [.6, (a, t) => [0, .3].forEach((d) => { tone(a, t + d, 380, 170, .14, .28, 'sawtooth'); noise(a, t + d, .1, .15, 800); })],
  tweet: [.8, (a, t) => [0, .17, .34, .5].forEach((d) => tone(a, t + d, 2300, 3200, .1, .1))],
  ribbit: [.8, (a, t) => [0, .06, .12, .4, .46, .52].forEach((d) => tone(a, t + d, 210, 290, .06, .2, 'sawtooth'))],
  bus: [1, (a, t) => { [0, .4].forEach((d) => { tone(a, t + d, 350, 350, .28, .12, 'square'); tone(a, t + d, 440, 440, .28, .1, 'square'); }); }],
  water: [1.2, (a, t) => { noise(a, t, 1.1, .16, 1500, .5); noise(a, t, 1.1, .08, 4200, .7); }],
  splash: [.7, (a, t) => { noise(a, t, .5, .3, 2200, .5, 'bandpass', 500); tone(a, t + .1, 300, 700, .12, .1); }],
  bubble: [.4, (a, t) => [0, .08, .17].forEach((d, i) => tone(a, t + d, 500 + i * 160, 1000 + i * 200, .08, .12))],
  tick: [1, (a, t) => [0, .25, .5, .75].forEach((d, i) => tone(a, t + d, i % 2 ? 1500 : 1900, 1400, .035, .2, 'square'))],
  knock: [.5, (a, t) => [0, .17].forEach((d) => tone(a, t + d, 230, 120, .09, .35, 'triangle'))],
  thunder: [1.6, (a, t) => { noise(a, t, 1.5, .1, 130, .7, 'lowpass', 60); }],      // 작고 낮게
  wind: [1.2, (a, t) => noise(a, t, 1.1, .08, 500, 1.2, 'bandpass', 1200)],
  paper: [.4, (a, t) => { noise(a, t, .14, .12, 4200, .8); noise(a, t + .16, .16, .1, 3400, .8); }],
  thud: [.3, (a, t) => { tone(a, t, 170, 90, .2, .3, 'triangle'); }],
  boing: [.5, (a, t) => { tone(a, t, 240, 620, .22, .16); tone(a, t + .2, 620, 300, .22, .12); }],
};
export const NAMES = Object.keys(S);
export function sfx(name) {
  V.log.sfx.push(name); const x = S[name] || S.pop, a = V.isMuted() ? null : V.ctx(); if (a) try { x[1](a, a.currentTime + .01); } catch (e) { /* 소리 없이 */ }
  return new Promise((r) => setTimeout(r, x[0] * 1000 / SPEED));
}
V.setSfx(sfx);
