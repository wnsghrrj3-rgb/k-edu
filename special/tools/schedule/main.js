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
//   어른 손잡이: 오른쪽 아래의 나무 못을 꾹(0.6초) 누르면 선반이 올라온다. 다음으로 · 기다리기 · 다음 카드 바꾸기 · 보는 층 · 처음으로
//   글쇠(그대로 둔다): W 기다리기 3분 · M 조금 더 · P 멈춤/이어 가기 · C 다음 카드를 음악으로 바꿈 · 1 2 3 보는 층
import { createBoard } from './board.js?v=7';
import { demo } from '../../js/demo.js?v=1';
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
const PIECE = { store: '../../scenes/store/?mode=child&ease=one&from=schedule', landscape: '../../move/landscape/?from=schedule', study: '../../learn/play/?id=M01&mode=child&from=schedule', garden: '../../scenes/garden/?mode=child&ease=one&from=schedule', clinic: '../../scenes/clinic/?mode=child&ease=one&from=schedule', crossing: '../../scenes/crossing/?mode=child&ease=one&from=schedule', haircut: '../../scenes/haircut/?mode=child&ease=one&from=schedule', bus: '../../scenes/bus/?mode=child&ease=one&from=schedule', subway: '../../scenes/subway/?mode=child&ease=one&from=schedule' };

const quiet = shot || q.has('mute');
const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const cards = (q.get('cards') || '').split(',').map((s) => s.trim()).filter(Boolean);
const at = Math.max(0, Number(q.get('at')) | 0), back = q.get('back') || '';
// 3D 가 뜨기 전에(먼저 깔린 그림 위에서) 누른 것은 적어 두었다가 뜨자마자 받는다
let early = null; const keep = (e) => { early = e; }; canvas.addEventListener('pointerup', keep);
let backTo = '';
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
    backTo = u.search; demo.setBoard({ cards: board.cards.map((c) => c.key), index, entering: key, back: backTo });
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
const ndc = (e) => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1]; };
// 손이 닿자마자 그 카드가 밝아진다(넘어가는 중이어도 「받았다」는 표시는 준다)
canvas.addEventListener('pointerdown', (e) => { board.press(...ndc(e)); });
canvas.addEventListener('pointerup', (e) => {
  if (!quiet && sense.derived().fx) wake();
  board.tap(...ndc(e));
});
canvas.removeEventListener('pointerup', keep); if (early) { board.press(...ndc(early)); board.later(0.25, () => board.tap(...ndc(early))); }
canvas.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); board.next(); } });
// 쉬기: 늘 왼쪽 아래. 누르면 판이 흐려지고 창가의 빛만 남는다. 다시 누르면 돌아온다
// 흐려진 판 가운데에 쉬는 자리 카드가 크게 뜬다. 그 카드를 눌러도, 밝아진 의자 단추를 눌러도 돌아온다
const restCard = document.getElementById('restcard');
const setRest = (on) => { on = board.rest(on); restBtn.setAttribute('aria-pressed', String(on)); restCard.classList.toggle('on', on); restCard.tabIndex = on ? 0 : -1; };
restBtn.addEventListener('click', () => setRest(!board.state.resting));
restCard.addEventListener('click', () => setRest(false));

// ── 어른 손잡이: 나무 못을 꾹 누르면 선반이 올라온다. 5초 동안 안 누르면 내려간다. 모두 board 에 이미 있는 것을 부른다
{
  const $ = (id) => document.getElementById(id), peg = $('peg'), tray = $('tray'), tip = $('pegtip'), picker = $('picker');
  const img = (key) => { const c = board.all.find((x) => x.key === key); return c ? '../../cards/' + c.img : ''; };
  let open = false, hideT = 0, holdT = 0, tipT = 0;
  // 넘어가는 중이면 끝나기를 기다렸다가 한다(눌렀는데 아무 일도 없는 단추가 없게)
  const whenFree = (fn) => { let n = 0; (function go() { if (!board.state.busy || n++ > 100) fn(); else setTimeout(go, 100); })(); };
  const refresh = () => {
    const st = board.state, w = board.wait.state, now = board.cards[st.index], nx = board.cards[st.index + 1];
    $('t-next').hidden = !now; if (now) $('t-next-img').src = img(now.key);
    $('g-change').hidden = !nx; if (nx) $('t-change-img').src = img(nx.key);
    if (board.cards[0]) $('t-first-img').src = img(board.cards[0].key);
    const on = w.on && !w.done;
    tray.querySelectorAll('[data-wait]').forEach((b) => { b.hidden = on; });
    $('t-more').hidden = !on; $('t-pause').hidden = !on; $('t-stop').hidden = !w.on; $('t-pause').textContent = w.paused ? '이어 가기' : '멈춤';
    tray.querySelectorAll('[data-level]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.level === st.level)));
  };
  const stay = () => { clearTimeout(hideT); hideT = setTimeout(() => show(false), picker.classList.contains('on') ? 12000 : 5000); };
  const show = (on) => { open = on; clearTimeout(hideT); tip.classList.remove('on'); tray.classList.toggle('on', on); tray.setAttribute('aria-hidden', String(!on)); peg.classList.toggle('open', on); peg.setAttribute('aria-expanded', String(on)); if (on) { refresh(); stay(); } else picker.classList.remove('on'); };
  const say = (t) => { tip.textContent = t; tip.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => tip.classList.remove('on'), 2200); };
  let wasOpen = false;
  peg.addEventListener('pointerdown', (e) => { e.preventDefault(); wasOpen = open; if (open) return; peg.classList.add('hold'); holdT = setTimeout(() => { holdT = 0; peg.classList.remove('hold'); show(true); }, 600); });
  const up = (e) => { if (holdT) { clearTimeout(holdT); holdT = 0; peg.classList.remove('hold'); say('선생님 손잡이 · 꾹 눌러요'); } else if (e.type === 'pointerup' && wasOpen && open) show(false); };
  peg.addEventListener('pointerup', up); peg.addEventListener('pointerleave', up); peg.addEventListener('pointercancel', up);
  peg.addEventListener('click', (e) => { if (!e.detail) show(!open); });   // 글쇠(엔터)로는 바로 열린다
  peg.addEventListener('contextmenu', (e) => e.preventDefault());
  tray.addEventListener('pointerdown', stay);
  const act = (fn) => { stay(); whenFree(() => { fn(); setTimeout(refresh, 60); }); };
  $('t-next').onclick = () => act(() => { const c = board.cards[board.state.index]; if (c && board.pieces.includes(c.key)) board.enter(); else board.next(); });
  tray.querySelectorAll('[data-wait]').forEach((b) => { b.onclick = () => { if (!quiet && sense.derived().fx) wake(); board.wait.start(Number(b.dataset.wait) * 1000); stay(); refresh(); }; });
  $('t-more').onclick = () => { board.wait.more(30000); stay(); refresh(); };
  $('t-pause').onclick = () => { const w = board.wait; if (w.state.paused) w.resume(); else w.pause(); stay(); refresh(); };
  $('t-stop').onclick = () => { board.wait.stop(); stay(); refresh(); };
  tray.querySelectorAll('[data-level]').forEach((b) => { b.onclick = () => { board.setLevel(b.dataset.level); stay(); refresh(); }; });
  $('t-change').onclick = () => {
    if (picker.classList.toggle('on')) {
      const nx = board.cards[board.state.index + 1], have = nx ? nx.key : '';
      picker.innerHTML = '<h2>다음 카드를 무엇으로 바꿀까요</h2>' + board.all.filter((c) => c.key !== have).map((c) => `<button class="tb" type="button" data-key="${c.key}"><img src="../../cards/${c.img}" alt="">${c.name}</button>`).join('');
    }
    stay();
  };
  picker.addEventListener('click', (e) => { const b = e.target.closest('[data-key]'); if (!b) return; picker.classList.remove('on'); act(() => board.change(board.state.index + 1, b.dataset.key)); });
  $('t-first').onclick = () => { const u = new URL(location.href); ['at', 'back', 'change', 'wait'].forEach((k) => u.searchParams.delete(k)); demo.setBoard(null); location.replace(u); };
  // 기다리기가 끝나거나 카드가 넘어가면 선반의 단추도 맞춘다
  setInterval(() => { if (open) refresh(); }, 500);
  // 나무결: 판의 틀과 같은 나무를 그대로 입힌다
  try { const cv = board.textures.wood.image; document.documentElement.style.setProperty('--wood', `url(${cv.toDataURL('image/jpeg', 0.82)})`); } catch (_) { /* 그러데이션 나무결 그대로 */ }
}
// 시연 기억: 어디까지 넘어갔는지 적어 둔다(따라 해 보기의 길잡이가 본다)
{ let seen = -1, ent = ''; setInterval(() => { const st = board.state; if (st.index === seen && st.entering === ent) return; seen = st.index; ent = st.entering; demo.setBoard({ cards: board.cards.map((c) => c.key), index: st.index, entering: ent, back: backTo }); }, 300); }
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
document.body.classList.add('ready');
// 3D 가 첫 장을 그렸다: 먼저 깔아 둔 그림을 0.4초에 걷는다
{ const p = document.getElementById('poster'); if (p) requestAnimationFrame(() => requestAnimationFrame(() => { p.classList.add('off'); setTimeout(() => p.remove(), 600); })); }
if (shot) document.title = 'ready';
