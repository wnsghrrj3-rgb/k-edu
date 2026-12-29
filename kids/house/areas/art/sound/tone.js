// 코드로 내는 소리 — 가락(실로폰 같은 다섯 음) · 악기 열하나 · 「톡」「슥」. 소리 파일이 없다. 브라우저의 소리 기능만 쓴다.
//   note(음 이름, 언제, 길이, 나갈 곳)   가락 한 음. '언제' 는 소리 시계(초)
//   inst(이름)  악기를 바로 친다        tick() 톡      rub() 슥(문지르는 동안 자꾸 불러도 이어 붙지 않게 띄운다)
// 소리는 아이의 첫 손짓 뒤에만 난다: 소리 틀이 아직 잠들어 있으면 아무 일도 하지 않는다(나중에 몰아서 나지 않게)
import { F } from '../../api.js';
const { V } = F;
export const HZ = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392, A: 440, c: 523.25 };      // c 는 높은 도(2단계부터 파와 함께)
export const LOG = { inst: [], note: 0 };      // 검사가 읽는다
export const live = () => { const a = V.ctx(); return a && a.state === 'running' ? a : null; };
let nb = null;
const env = (a, t, g, d, up = .004) => { const e = a.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(g, t + up); e.gain.exponentialRampToValueAtTime(.0001, t + d); return e; };
function osc(a, t, f0, f1, d, g, out, type = 'sine') { const o = a.createOscillator(), e = env(a, t, g, d); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + d * .7); o.connect(e); e.connect(out); o.start(t); o.stop(t + d + .02); }
function hiss(a, t, d, g, freq, q, out, type = 'bandpass', up) {
  if (!nb || nb.sampleRate !== a.sampleRate) { nb = a.createBuffer(1, a.sampleRate, a.sampleRate); const x = nb.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(), f = a.createBiquadFilter(), e = env(a, t, g, d, up); s.buffer = nb; f.type = type; f.frequency.value = freq; f.Q.value = q; s.connect(f); f.connect(e); e.connect(out); s.start(t, Math.random() * .5); s.stop(t + d + .02);
}
// 실로폰 한 음: 바탕음 + 두 배 음(작은 스피커에서도 음이 들리게) + 채가 닿는 짧은 높은 소리
export function note(n, t, d, out) { const a = live(); if (!a) return; const f = HZ[n]; if (!f) throw new Error('없는 음: ' + n); const len = Math.max(.42, d * 1.15); LOG.note++; osc(a, t, f, f, len, .34, out); osc(a, t, f * 2, f * 2, len * .6, .1, out); osc(a, t, f * 4, f * 4, .13, .07, out); osc(a, t, f * 10, f * 10, .035, .02, out); }
let xy = 0;
const I = {
  drum(a, t, o) { osc(a, t, 165, 62, .42, .7, o); osc(a, t, 260, 120, .12, .2, o, 'triangle'); hiss(a, t, .05, .16, 480, .8, o); },                                    // 쿵
  janggu(a, t, o) { osc(a, t, 215, 105, .3, .52, o); osc(a, t, 430, 300, .09, .16, o, 'triangle'); hiss(a, t, .06, .3, 1500, 1.1, o); },                               // 덩
  clap(a, t, o) { [0, .011, .024].forEach((d, i) => hiss(a, t + d, i > 1 ? .13 : .02, .75, 1350, 1.3, o, 'bandpass', .002)); },                                       // 짝
  sand(a, t, o) { hiss(a, t, .13, .6, 330, .7, o, 'lowpass', .012); hiss(a, t + .13, .12, .42, 300, .7, o, 'lowpass', .012); osc(a, t, 120, 85, .1, .16, o); },          // 토닥
  umb(a, t, o) { osc(a, t, 880, 560, .07, .3, o); hiss(a, t, .03, .2, 2600, 1, o); },                                                                               // 톡
  xylo(a, t, o) { note(['E', 'G', 'A'][xy++ % 3], t, .6, o); },                                                                                                     // 미 · 솔 · 라가 돌아가며
  wood(a, t, o) { osc(a, t, 940, 900, .07, .36, o, 'triangle'); osc(a, t, 2350, 2300, .03, .12, o); },                                                                 // 똑
  bell(a, t, o) { [0, .085, .17].forEach((d, i) => { const g = [.13, .1, .15][i]; osc(a, t + d, 1568, 1568, i > 1 ? .8 : .22, g, o); osc(a, t + d, 2637, 2637, i > 1 ? .5 : .14, g * .5, o); }); },      // 따릉
  pot(a, t, o) { osc(a, t, 523, 516, .36, .2, o, 'triangle'); osc(a, t, 1318, 1310, .28, .11, o); osc(a, t, 2093 * 1.03, 2093, .16, .05, o); hiss(a, t, .025, .14, 3200, 1, o); },      // 땡
  tri(a, t, o) { osc(a, t, 2093, 2093, 1.8, .13, o); osc(a, t, 3322, 3322, 1.3, .07, o); osc(a, t, 5274, 5274, .7, .03, o); },                                          // 칭(길게)
  pillow(a, t, o) { hiss(a, t, .2, .2, 210, .6, o, 'lowpass', .03); osc(a, t, 95, 68, .16, .07, o); },                                                                // 폭(아주 작게)
  bigdrum(a, t, o) { osc(a, t, 118, 44, .62, .85, o); osc(a, t, 190, 84, .2, .34, o, 'triangle'); hiss(a, t, .07, .2, 340, .8, o); },                                 // 큰 북: 낮고 크게
  smalldrum(a, t, o) { osc(a, t, 330, 205, .16, .17, o); osc(a, t, 620, 440, .05, .06, o, 'triangle'); hiss(a, t, .03, .06, 1500, 1, o); },                             // 작은 북: 높고 작게
};
export const INSTS = Object.keys(I);
export function inst(k) { if (!I[k]) throw new Error('없는 악기: ' + k); LOG.inst.push([k, performance.now()]); const a = live(); if (a && !V.isMuted()) I[k](a, a.currentTime, V.out()); }
export const tick = () => { LOG.inst.push(['tick', performance.now()]); const a = live(); if (a && !V.isMuted()) { osc(a, a.currentTime, 620, 980, .08, .2, V.out()); hiss(a, a.currentTime, .025, .1, 2200, 1, V.out()); } };
let rubAt = 0;
export const rub = () => { const w = performance.now(); if (w - rubAt < 170) return; rubAt = w; LOG.inst.push(['rub', w]); const a = live(); if (a && !V.isMuted()) hiss(a, a.currentTime, .2, .09, 2300 + Math.random() * 700, .7, V.out(), 'bandpass', .05); };
// 도장 「꾹」 · 물감이 짜이는 「쭉」
export const stampSnd = () => { LOG.inst.push(['stamp', performance.now()]); const a = live(); if (a && !V.isMuted()) { const t = a.currentTime, o = V.out(); osc(a, t, 210, 92, .13, .42, o); hiss(a, t, .07, .3, 620, .8, o, 'lowpass'); hiss(a, t + .11, .06, .12, 1700, .9, o); } };
export const pourSnd = () => { LOG.inst.push(['pour', performance.now()]); const a = live(); if (a && !V.isMuted()) { const t = a.currentTime, o = V.out(); osc(a, t, 180, 420, .3, .16, o); hiss(a, t, .3, .14, 800, 1.4, o, 'bandpass', .08); } };
if (typeof window !== 'undefined') window.__tone = LOG;
