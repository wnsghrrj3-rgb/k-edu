// 시각 일과표: 벽에 걸린 판과 카드 넘기기, 기다리기 그릇, 보는 층, 일과 바뀜, 마지막 카드, 조각으로 이어지기, 쉬기.
//   ?cards=a,b,c        판에 놓을 카드(차례대로). 기본은 등교 · 공부 · 쉬는 시간 · 급식 · 집에 가기
//   ?level=one|two|day  보는 층: 한 장 · 두 장 · 하루(기본)
//   ?change=2:music     열리고 3초 뒤에 2째 자리(0부터 셈)의 카드를 바꾼다
//   ?at=2&back=store    조각에서 돌아왔을 때: 2째 카드(0부터 셈)가 지금이고, 그 카드가 저절로 「끝」 주머니로 들어간다
//   ?wait=180           열릴 때 기다리기를 켠다(초)
//   ?only=wait&after=lunch  혼자 쓰기: 판 없이 그릇만 크게, 기다린 뒤에 할 일의 카드 한 장이 옆에
//   ?sense=high | mid   연출 설정(기본은 가장 낮음)
//   ?q=low | mid | high 그리는 수준
//   ?mute               소리 없이
//   ?shot               확인용: 시간을 손으로 돌린다(window.__s.run(초))
//   확인용 글쇠: W 기다리기 3분 · M 조금 더 · P 멈춤/이어 가기 · C 다음 카드를 음악으로 바꿈 · 1 2 3 보는 층
import { createBoard } from './board.js?v=3';
import { paperSound, wake } from './paper.js?v=1';
import { sense } from '../../js/sense.js';
import { sound } from '../../js/sound.js';

const q = new URLSearchParams(location.search);
const shot = q.has('shot');
const canvas = document.getElementById('view');
const restBtn = document.getElementById('rest');

// 연출 설정: 아이 고르기(들어오기)는 뒤 관문에서 잇는다. 그때까지는 가장 낮은 자극으로 열리고, 확인할 때만 ?sense=high 로 가장 높은 값을 본다.
if (q.get('sense') === 'high') sense.set(sense.HIGH); else if (q.get('sense') === 'mid') sense.set({ sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 1 }); else sense.set(sense.LOW);

// 이 프로그램의 조각으로 가는 길
const PIECE = { store: '../../scenes/store/?mode=child&from=schedule', landscape: '../../move/landscape/?from=schedule' };

const quiet = shot || q.has('mute');
const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const cards = (q.get('cards') || '').split(',').map((s) => s.trim()).filter(Boolean);
const at = Math.max(0, Number(q.get('at')) | 0), back = q.get('back') || '';
const board = await createBoard(canvas, {
  quality: q.get('q') || 'high', shot, cards, width: size()[0], height: size()[1], dpr: size()[2],
  only: q.get('only'), after: q.get('after') || 'lunch', level: q.get('level') || 'day',
  at, flipped: sense.get().motion > 0,
  onBloom: () => { if (!quiet) sound.fx('done'); },                         // 꽃이 필 때 부드러운 소리 하나(소리가 끔이면 없다)
  onPraise: (praise) => { if (!quiet && praise >= 1) sound.fx('done'); },  // 다 넘겼을 때: 칭찬이 「소리」 이상이면 부드러운 소리 하나. 조용한 표시(주머니 둘레의 빛)는 늘 있다
  onFlip: () => { if (!quiet && sense.derived().fx) paperSound(sense.get().speed === 0 ? 1.2 : 1); },
  // 조각 카드가 화면을 채운 뒤: 돌아올 주소(지금 몇 번째 · 어느 카드)를 적어 두고 그 조각으로 간다
  onEnter: (key, index) => {
    const u = new URL(location.href); u.searchParams.set('cards', board.cards.map((c) => c.key).join(',')); u.searchParams.set('at', index); u.searchParams.set('back', key); u.searchParams.delete('change');
    if (shot) { window.__s.went = { to: PIECE[key], back: u.search }; return; }
    try { history.replaceState(null, '', u); } catch (e) { /* 주소를 못 바꿔도 조각으로는 간다 */ }
    location.href = PIECE[key];
  },
});
board.applySense(sense.get());
sense.on((v) => board.applySense(v));
window.addEventListener('resize', () => board.setSize(...size()));
// 뒤로 가기로 멈춰 있던 화면이 그대로 되살아나면, 적어 둔 주소대로 다시 연다(그 카드가 주머니로 들어간다)
window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });

// 조각에서 돌아왔다: 그 카드가 저절로 「끝」 주머니로 들어간다. 다시 열어도 또 넘어가지 않게 주소에서 지운다
if (back && board.cards[at] && board.cards[at].key === back) {
  board.later(1.4, () => {
    if (!board.next()) return;
    if (!shot) { const u = new URL(location.href); u.searchParams.set('at', at + 1); u.searchParams.delete('back'); try { history.replaceState(null, '', u); } catch (e) { /* 그대로 둔다 */ } }
  });
}
{ const m = /^(\d+):([a-z]+)$/.exec(q.get('change') || ''); if (m) board.later(3, () => board.change(Number(m[1]), m[2])); }
if (Number(q.get('wait')) > 0) board.wait.start(Number(q.get('wait')) * 1000);

// 누르기: 「지금」 카드를 누르면 넘어간다
canvas.addEventListener('pointerup', (e) => {
  const r = canvas.getBoundingClientRect();
  if (!quiet && sense.derived().fx) wake();
  board.tap(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
});
canvas.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); board.next(); } });
// 쉬기: 늘 왼쪽 아래. 누르면 판이 흐려지고 창가의 빛만 남는다. 다시 누르면 돌아온다
restBtn.addEventListener('click', () => { restBtn.setAttribute('aria-pressed', String(board.rest())); });
// 교사가 누르는 단추는 뒤 관문에서 만든다. 그때까지 확인용 글쇠만 둔다
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase(), w = board.wait;
  if (k === 'w') { if (!quiet && sense.derived().fx) wake(); w.start(180000); } else if (k === 'm') w.more(30000); else if (k === 'p') { if (w.state.paused) w.resume(); else w.pause(); }
  else if (k === 'c') board.change(board.state.index + 1, 'music');
  else if (k === '1') board.setLevel('one'); else if (k === '2') board.setLevel('two'); else if (k === '3') board.setLevel('day');
});

if (shot) {
  // 확인용: 시간을 손으로 돌린다. 기다리기 시간도 이 시간으로 흐른다
  window.__s = { board, sense, went: null, run(sec, step = 1 / 30) { for (let t = 0; t < sec - 1e-9; t += step) board.tick(Math.min(step, sec - t)); board.render(); } };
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
