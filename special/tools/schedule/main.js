// 시각 일과표 · 관문 2: 벽에 걸린 판과 카드 넘기기.
//   ?cards=a,b,c        판에 놓을 카드(차례대로). 기본은 등교 · 공부 · 쉬는 시간 · 급식 · 집에 가기
//   ?sense=high | mid   연출 설정(기본은 가장 낮음)
//   ?q=low | mid | high 그리는 수준
//   ?wait=180           열릴 때 기다리기를 켠다(초)
//   ?only=wait&after=lunch  혼자 쓰기: 판 없이 그릇만 크게, 기다린 뒤에 할 일의 카드 한 장이 옆에
//   ?mute               소리 없이
//   확인용 글쇠: W 기다리기 3분 · M 조금 더 · P 멈춤/이어 가기
//   ?shot               확인용: 시간을 손으로 돌린다(window.__s.run(초))
import { createBoard } from './board.js?v=2';
import { paperSound, wake } from './paper.js?v=1';
import { sense } from '../../js/sense.js';
import { sound } from '../../js/sound.js';

const q = new URLSearchParams(location.search);
const shot = q.has('shot');
const canvas = document.getElementById('view');

// 연출 설정: 아이 고르기(들어오기)는 뒤 관문에서 잇는다. 그때까지는 가장 낮은 자극으로 열리고, 확인할 때만 ?sense=high 로 가장 높은 값을 본다.
if (q.get('sense') === 'high') sense.set(sense.HIGH); else if (q.get('sense') === 'mid') sense.set({ sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 }); else sense.set(sense.LOW);

const quiet = shot || q.has('mute');
const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const cards = (q.get('cards') || '').split(',').map((s) => s.trim()).filter(Boolean);
const board = await createBoard(canvas, {
  quality: q.get('q') || 'high', shot, cards, width: size()[0], height: size()[1], dpr: size()[2],
  only: q.get('only'), after: q.get('after') || 'lunch',
  onBloom: () => { if (!quiet) sound.fx('done'); },     // 꽃이 필 때 부드러운 소리 하나(소리가 끔이면 없다)
  onFlip: () => { if (!quiet && sense.derived().fx) paperSound(sense.get().speed === 0 ? 1.2 : 1); },
});
board.applySense(sense.get());
sense.on((v) => board.applySense(v));
window.addEventListener('resize', () => board.setSize(...size()));

// 누르기: 「지금」 카드를 누르면 넘어간다
canvas.addEventListener('pointerup', (e) => {
  const r = canvas.getBoundingClientRect();
  if (!quiet && sense.derived().fx) wake();
  board.tap(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
});
canvas.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); board.next(); } });
// 교사가 누르는 단추는 뒤 관문에서 만든다. 그때까지 확인용 글쇠만 둔다
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase(), w = board.wait;
  if (k === 'w') { if (!quiet && sense.derived().fx) wake(); w.start(180000); } else if (k === 'm') w.more(30000); else if (k === 'p') { if (w.state.paused) w.resume(); else w.pause(); }
});
if (Number(q.get('wait')) > 0) board.wait.start(Number(q.get('wait')) * 1000);

if (shot) {
  // 확인용: 시간을 손으로 돌린다
  window.__s = { board, sense, run(sec, step = 1 / 30) { for (let t = 0; t < sec - 1e-9; t += step) board.tick(Math.min(step, sec - t)); board.render(); } };   // 기다리기 시간도 이 시간으로 흐른다
  window.__s.run(0.1);
} else {
  let last = performance.now(), slow = 0, frames = 0, acc = 0;
  (function loop(now) {
    const real = (now - last) / 1000, dt = Math.min(0.1, real); last = now;
    board.tick(dt, Math.min(real, 600)); board.render();
    // 끊기면 그리는 수준을 한 단계 내린다(형태 · 재질 · 빛은 그대로)
    frames++; acc += real; if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; slow = fps < 26 ? slow + 1 : 0; if (slow >= 2) { board.lower(); slow = 0; } }
    requestAnimationFrame(loop);
  })(last);
}
document.getElementById('veil').classList.add('off');
document.title = 'ready';
