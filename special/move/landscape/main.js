// 몸으로 움직이는 풍경. 몸 인식 없이: 풍경이 혼자 움직이고, 화면을 위아래로 끌거나 ↑ ↓ 글쇠를 누르면 그 높이가 풍경의 값이 된다.
//   ?place=sea | field | valley | hill   풍경(기본 sea)
//   ?sense=high | mid   연출 설정(기본은 가장 낮음)
//   ?q=low | mid | high 그리는 수준
//   ?sun=0.6            바다: 해가 그만큼 뜬 데서 시작
//   ?shot               확인용: 시간을 손으로 돌린다(window.__s.run(초), __s.go('field', 5), __s.input.press(0.8) …)
import { createStage } from './stage.js?v=2';
import { createSea } from './sea.js?v=2';
import { createField } from './field.js?v=2';
import { createValley } from './valley.js?v=2';
import { createHill } from './hill.js?v=2';
import { sense } from '../../js/sense.js';

const q = new URLSearchParams(location.search);
const shot = q.has('shot');
const canvas = document.getElementById('view');

if (q.get('sense') === 'high') sense.set(sense.HIGH); else if (q.get('sense') === 'mid') sense.set({ sound: 1, motion: 1, color: 1, speed: 0 }); else sense.set(sense.LOW);

const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const stage = createStage(canvas, { quality: q.get('q') || 'high', shot, width: size()[0], height: size()[1], dpr: size()[2], sense: sense.get() });
stage.define('sea', createSea); stage.define('field', createField); stage.define('valley', createValley); stage.define('hill', createHill);
sense.on((v) => stage.applySense(v));
window.addEventListener('resize', () => stage.setSize(...size()));
const first = ['sea', 'field', 'valley', 'hill'].includes(q.get('place')) ? q.get('place') : 'sea';
stage.use(first);
if (q.has('sun')) stage.get('sea').sun = Number(q.get('sun')) || 0;

// ── 손가락 · 글쇠: 화면의 높이가 곧 풍경의 값(0~1)이다. 놓고 가만히 있으면 지금 값 언저리에서 작게 혼자 숨 쉰다.
const input = {
  held: false, y: 0.5, from: 0, since: 0, key: 0, target: 0, idle: -1, REST: 2.5, EASE: 0.45, KEY: 0.45,
  place: () => stage.next || stage.cur,
  press(v) { const p = input.place(); p.auto = false; input.held = true; input.y = v; input.from = p.level; input.since = 0; input.idle = -1; },
  move(v) { if (input.held) input.y = v; },
  release() { if (!input.held) return; input.held = false; input.idle = 0; },
  keys(dir) { const p = input.place(); if (dir && !input.key) { p.auto = false; input.target = p.level; input.idle = -1; } if (!dir && input.key) input.idle = 0; input.key = dir; },
  tick(dt) {
    const p = input.place();
    if (input.held) {
      // 처음 닿은 곳으로 물이 튀어 가지 않게, 닿은 뒤 잠깐은 지금 높이에서 손가락 높이로 미끄러져 간다
      input.since += dt; const k = Math.min(1, input.since / input.EASE), e = k * k * (3 - 2 * k);
      p.setLevel(input.from + (input.y - input.from) * e);
    } else if (input.key) {
      input.target = Math.min(1, Math.max(0, input.target + input.key * input.KEY * dt)); p.setLevel(input.target);
    } else if (input.idle >= 0) {
      input.idle += dt; if (input.idle >= input.REST) { input.idle = -1; p.rest(); }
    }
  },
};
stage.on = () => { input.held = false; input.key = 0; input.idle = -1; };
const toLevel = (e) => { const r = canvas.getBoundingClientRect(); return Math.min(1, Math.max(0, (r.top + r.height * 0.88 - e.clientY) / (r.height * 0.76))); };
canvas.addEventListener('pointerdown', (e) => { try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 잡지 못해도 끌기는 된다 */ } input.press(toLevel(e)); });
canvas.addEventListener('pointermove', (e) => input.move(toLevel(e)));
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => input.release());
const held = new Set();
const keyDir = () => (held.has('ArrowUp') ? 1 : 0) - (held.has('ArrowDown') ? 1 : 0);
window.addEventListener('keydown', (e) => { if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return; e.preventDefault(); held.add(e.key); input.keys(keyDir()); });
window.addEventListener('keyup', (e) => { if (!held.delete(e.key)) return; input.keys(keyDir()); });
window.addEventListener('blur', () => { held.clear(); input.keys(0); input.release(); });

const step = (dt) => { if (!(dt > 0)) return; input.tick(dt); stage.tick(dt); };      // 첫 장은 흐른 시간이 0 이거나 음수일 수 있다(0 으로 나누지 않게 건너뛴다)
if (shot) {
  window.__s = {
    stage, sense, input, get sea() { return stage.get('sea'); }, get place() { return stage.next || stage.cur; },
    go: (name, sec) => stage.go(name, sec),
    run(sec, d = 1 / 30) { for (let t = 0; t < sec - 1e-9; t += d) step(Math.min(d, sec - t)); stage.render(); },
  };
  window.__s.run(0.1);
} else {
  window.__stage = stage; window.__sea = stage.places.sea;
  let last = performance.now(), slow = 0, frames = 0, acc = 0;
  (function loop(now) {
    const real = Math.max(0, (now - last) / 1000), dt = Math.min(0.1, real); last = now;
    step(dt); stage.render();
    // 끊기면 그리는 수준을 한 단계 내린다(형태 · 재질 · 빛은 그대로)
    frames++; acc += real; if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; slow = fps < 26 ? slow + 1 : 0; if (slow >= 2) { stage.lower(); slow = 0; } }
    requestAnimationFrame(loop);
  })(last);
}
document.getElementById('veil').classList.add('off');
if (shot) document.title = 'ready';
