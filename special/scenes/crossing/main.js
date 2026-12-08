// 관문 1: 인도 끝에서 본 횡단보도(화면 「나」) 한 장. 건너편에 햇살 편의점이 보인다.
// 아직 누르는 곳도, 단계도 없다. 그림이 통과한 뒤에 얹는다.
import { createScene } from './scene.js?v=1';
import { sense } from '../../js/sense.js';

const q = new URLSearchParams(location.search);
const shot = q.has('shot');
const canvas = document.getElementById('view');

// 연출 설정(편의점과 같은 값을 읽는다). 처음은 가장 낮은 자극이고, 확인할 때만 ?sense=high · mid 로 본다.
if (q.get('sense') === 'high') sense.set(sense.HIGH); else if (q.get('sense') === 'mid') sense.set({ sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 }); else sense.set(sense.LOW);

const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
// ?light=green 이면 초록불(차가 멈춤선 앞에 선 모습). 기본은 빨간불.
const s = await createScene(canvas, { quality: q.get('q') || 'high', shot, light: q.get('light'), width: size()[0], height: size()[1], dpr: size()[2] });
s.applySense(sense.get());
sense.on((v) => s.applySense(v));
window.addEventListener('resize', () => s.setSize(...size()));

if (shot) {
  // 확인용: 시간을 손으로 돌린다
  window.__s = { scene: s, run(sec, step = 1 / 30) { for (let t = 0; t < sec; t += step) s.tick(step); s.render(); }, sense };
  window.__s.run(0.1);
} else {
  let last = performance.now(), slow = 0, frames = 0, acc = 0;
  (function loop(now) {
    const dt = Math.min(0.25, (now - last) / 1000); last = now;
    s.tick(dt); s.render();
    // 끊기면 그리는 수준을 한 단계 내린다(형태 · 재질 · 빛은 그대로)
    frames++; acc += dt; if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; slow = fps < 26 ? slow + 1 : 0; if (slow >= 2) { s.lower(); slow = 0; } }
    requestAnimationFrame(loop);
  })(last);
}
document.getElementById('veil').classList.add('off');
document.title = 'ready';
