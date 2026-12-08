// 첫 화면: 가게 앞. 문을 누르면 자동문이 열리고 아이가 들어가며 카메라가 따라 들어간다.
import { createScene } from './scene.js?v=5';
import { createMotion } from './motion.js?v=5';
import { sense } from '../js/sense.js';
import { sound } from '../js/sound.js';

const q = new URLSearchParams(location.search);
const shot = q.has('shot');
const canvas = document.getElementById('view');

// 연출 설정: 아이 고르기(들어오기)는 뒤 관문에서 만든다. 그때까지는 가장 낮은 자극으로 열리고, 확인할 때만 ?sense=high 로 가장 높은 값을 본다.
if (q.get('sense') === 'high') sense.set(sense.HIGH); else if (q.get('sense') === 'mid') sense.set({ sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 }); else sense.set(sense.LOW);

const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const s = await createScene(canvas, { quality: q.get('q') || 'high', shot, move: q.get('move'), say: (t) => (q.has('mute') || shot ? false : sound.say(t)), width: size()[0], height: size()[1], dpr: size()[2] });
s.applySense(sense.get());
sense.on((v) => s.applySense(v));
window.addEventListener('resize', () => s.setSize(...size()));

// 순서 띠와 쉬기 버튼의 그림은 이 장면을 작게 찍은 것이다
{
  const strip = document.getElementById('strip');
  s.spots.thumbs.forEach((v, i) => { const im = new Image(); im.src = s.snapshot(v); im.alt = ''; if (i === 0) im.className = 'now'; strip.append(im); });
  const im = new Image(); im.src = s.snapshot(s.spots.rest_view, 200, 150); im.alt = ''; document.getElementById('rest').append(im);
  document.body.classList.add('on');
  // 순서 띠: 지금 단계만 밝고, 끝낸 단계는 채워진다. 끝나면 다음에 할 일 둘을 그림으로 보여 준다
  const imgs = [...strip.querySelectorAll('img')];
  s.flow.on((n) => {
    imgs.forEach((im, i) => { im.className = i + 1 === n ? 'now' : i + 1 < n ? 'done' : ''; });
    strip.setAttribute('aria-label', n > 8 ? '순서: 여덟 단계를 모두 마침' : `순서: 여덟 단계 가운데 ${n}째 단계`);
    if (n > 8) {
      const end = document.getElementById('end'), again = end.querySelector('[data-a="again"]'), back = end.querySelector('[data-a="back"]');
      again.prepend(Object.assign(new Image(), { src: s.snapshot(s.spots.thumbs[0], 240, 180), alt: '' })); back.prepend(Object.assign(new Image(), { src: s.snapshot(s.spots.rest_view, 240, 180), alt: '' }));
      again.onclick = () => location.reload(); back.onclick = () => { if (history.length > 1) history.back(); else location.href = '/'; };
      end.hidden = false; requestAnimationFrame(() => end.classList.add('on'));
    }
  });
}

// 누르기: 손가락이든, 케이모션의 손이든 같은 길로 들어온다
const tapAt = (x, y) => { const r = canvas.getBoundingClientRect(); return s.tap(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); };
canvas.addEventListener('pointerup', (e) => tapAt(e.clientX, e.clientY));
const motion = createMotion({ button: document.getElementById('hand'), box: document.getElementById('handbox'), cursor: document.getElementById('cursor'), tapAt, calm: () => sense.get().motion === 0 });
if (q.has('hand')) motion.start();

if (shot) {
  // 확인용: 시간을 손으로 돌린다
  window.__s = { scene: s, motion, run(sec, step = 1 / 30) { for (let t = 0; t < sec; t += step) s.tick(step); s.render(); }, sense };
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
