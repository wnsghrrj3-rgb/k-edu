// 화면 「다」: 화장실 안 전체. 바닥이나 정한 곳을 누르면 아이가 걸어가고 카메라가 어깨 뒤에서 따라간다. 단계 · 도움 · 순서 띠는 그림이 통과한 뒤에 얹는다.
import { createScene } from './scene.js?v=2';
import { sense } from '../../js/sense.js';   // 설정값은 편의점과 함께 쓰는 한 곳에서 읽는다(고치지 않는다)

const q = new URLSearchParams(location.search);
const shot = q.has('shot');
const canvas = document.getElementById('view');

// 연출 설정: 아이 고르기는 뒤 관문에서. 그때까지는 가장 낮은 자극으로 열리고, 확인할 때만 ?sense=high 로 가장 높은 값을 본다.
if (q.get('sense') === 'high') sense.set(sense.HIGH); else if (q.get('sense') === 'mid') sense.set({ sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 }); else sense.set(sense.LOW);

const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const s = await createScene(canvas, { quality: q.get('q') || 'high', shot, width: size()[0], height: size()[1], dpr: size()[2] });
s.applySense(sense.get());
sense.on((v) => s.applySense(v));
window.addEventListener('resize', () => s.setSize(...size()));

// 누르기: 바닥이나 정한 곳을 누르면 아이가 걸어간다. 아이를 누르면 뒤로 돈다
canvas.addEventListener('pointerup', (e) => { const r = canvas.getBoundingClientRect(); s.tap(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); });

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
