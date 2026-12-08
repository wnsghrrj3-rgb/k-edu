// 몸으로 움직이는 풍경 · 바다. 관문 1: 몸 인식 없이, 물이 혼자 오르내리고 해가 뜬다.
//   ?sense=high | mid   연출 설정(기본은 가장 낮음)
//   ?q=low | mid | high 그리는 수준
//   ?shot               확인용: 시간을 손으로 돌린다(window.__s.run(초))
import { createSea } from './sea.js?v=1';
import { sense } from '../../js/sense.js';

const q = new URLSearchParams(location.search);
const shot = q.has('shot');
const canvas = document.getElementById('view');

if (q.get('sense') === 'high') sense.set(sense.HIGH); else if (q.get('sense') === 'mid') sense.set({ sound: 1, motion: 1, color: 1, speed: 0 }); else sense.set(sense.LOW);

const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const sea = createSea(canvas, { quality: q.get('q') || 'high', shot, width: size()[0], height: size()[1], dpr: size()[2], sense: sense.get() });
sense.on((v) => sea.applySense(v));
window.addEventListener('resize', () => sea.setSize(...size()));
if (q.has('sun')) sea.sun = Number(q.get('sun')) || 0;

if (shot) {
  window.__s = { sea, sense, run(sec, step = 1 / 30) { for (let t = 0; t < sec - 1e-9; t += step) sea.tick(Math.min(step, sec - t)); sea.render(); } };
  window.__s.run(0.1);
} else {
  window.__sea = sea;
  let last = performance.now(), slow = 0, frames = 0, acc = 0;
  (function loop(now) {
    const real = (now - last) / 1000, dt = Math.min(0.1, real); last = now;
    sea.tick(dt); sea.render();
    // 끊기면 그리는 수준을 한 단계 내린다(형태 · 재질 · 빛은 그대로)
    frames++; acc += real; if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; slow = fps < 26 ? slow + 1 : 0; if (slow >= 2) { sea.lower(); slow = 0; } }
    requestAnimationFrame(loop);
  })(last);
}
document.getElementById('veil').classList.add('off');
document.title = 'ready';
