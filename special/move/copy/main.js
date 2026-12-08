// 따라 하기 놀이. 화면 속 친구와 마주 서서 서로의 몸짓을 따라 한다.
//   ?look=byeol | haneul | sol   주인공의 모습
//   ?sense=high | mid            연출 설정(기본은 가장 낮음)
//   ?q=low | mid | high          그리는 수준
//   ?shot                        확인용: 시간을 손으로 돌린다(window.__s.run(초))
import { createStage } from '../landscape/stage.js?v=2';
import { sense } from '../../js/sense.js';
import { loadCast } from './actors.js?v=1';
import { createCopy } from './place.js?v=1';
import { createBody, puppet } from './body.js?v=1';

const q = new URLSearchParams(location.search);
const shot = q.has('shot');
const canvas = document.getElementById('view');
if (q.get('sense') === 'high') sense.set(sense.HIGH); else if (q.get('sense') === 'mid') sense.set({ sound: 1, motion: 1, color: 1, speed: 0 }); else sense.set(sense.LOW);

const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const cast = await loadCast();
const stage = createStage(canvas, { quality: q.get('q') || 'high', shot, width: size()[0], height: size()[1], dpr: size()[2], sense: sense.get() });
stage.define('copy', (s) => createCopy(s, cast, { look: q.get('look'), demo: q.has('demo') ? (q.get('demo') || null) : 'all', demoHero: q.has('hero') ? +q.get('hero') : undefined, trees: +q.get('trees') || 0 }));
sense.on((v) => stage.applySense(v));
window.addEventListener('resize', () => stage.setSize(...size()));
const place = stage.use('copy');

// ── 몸 인식: 아이의 팔이 주인공의 팔이 된다. 쓸 수 없으면(카메라가 없거나 막혔으면) 누르기로 하는 길로 간다
const body = createBody(); place.body = body;
const wantBody = q.get('input') !== 'cards' && !shot;
if (wantBody) body.start();

let simT = 0, act = null;
const step = (dt) => { if (!(dt > 0)) return; if (shot) { simT += dt * 1000; if (act) body.feed(act(simT / 1000), simT); body.tick(simT); } else body.tick(); stage.tick(dt); };
if (shot) {
  window.__s = { stage, sense, place, body, puppet, child(fn) { act = fn; }, run(sec, d = 1 / 30) { for (let t = 0; t < sec - 1e-9; t += d) step(Math.min(d, sec - t)); stage.render(); } };
  window.__s.run(0.1);
} else {
  window.__copy = place;
  let last = performance.now(), slow = 0, frames = 0, acc = 0;
  (function loop(now) {
    const real = Math.max(0, (now - last) / 1000), dt = Math.min(0.1, real); last = now;
    step(dt); stage.render();
    frames++; acc += real; if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; slow = fps < 26 ? slow + 1 : 0; if (slow >= 2) { stage.lower(); slow = 0; } }
    requestAnimationFrame(loop);
  })(last);
}
document.getElementById('veil').classList.add('off');
document.title = 'ready';
