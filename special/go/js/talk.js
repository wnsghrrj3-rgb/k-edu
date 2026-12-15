// 말해요(설계 4장). 단계 1 · 2 · 3. 한 단계 안에서는 카드의 자리가 바뀌지 않는다.
// 누르면: 가운데로 커짐(0.2초) + 아이 목소리 한 번 → 위에 돌보는 사람 한 줄 → 2초 뒤 제자리. 커진 카드를 또 누르면 말만 다시.
// 「아파요」는 커진 뒤 몸 그림으로 넘어간다(body.js).
import { CARDS, CARD, GROUPS, sayOf } from './data.js';
import { $, h, esc, cardEl } from './ui.js';
import { voice } from './voice.js';
import { store } from './store.js';
import { go } from './app.js';

const T = (window.__go = window.__go || {});
export const boardKeys = (S = store.get()) => (S.stage === 1 ? S.two : S.stage === 3 ? CARDS.map((c) => c.key) : S.six).filter((k) => CARD[k]);

// 돌보는 사람 한 줄을 만든다(말해요 · 몸 그림이 같이 쓴다)
export function careEl(c, { line = c.care, doors = true } = {}) {
  const el = h(`<div class="care" role="status" style="--gc:${GROUPS[c.g].color}"><div class="who">아이가 <b>「${esc(c.w)}」</b> 했어요</div><p>${esc(line)}</p></div>`);
  if (doors) {
    const d = h('<div class="doors"></div>');
    if (c.breathe) d.append(btn('숨 쉬어요 열기', () => go('breathe')));
    if (c.next) d.append(btn('지금-다음 열기', () => go('next')));
    if (d.children.length) el.append(d);
  }
  return el;
}
const btn = (w, fn) => { const b = h(`<button class="btn small ghost">${esc(w)}</button>`); b.onclick = fn; return b; };

export function screen() {
  let el, zoomT = 0, careT = 0, off;
  const S = () => store.get();
  function render() {
    const s = S(); el.classList.add('talk'); el.innerHTML = '';
    el.append(h(`<div class="care-zone"><div class="name">길잡이</div><div class="idle">${s.care ? '아이가 누르면 여기에 어른을 위한 한 줄이 떠요' : ''}</div></div>`));
    const board = h(`<div class="board s${s.stage}" aria-label="말해요 카드 판"></div>`);
    for (const k of boardKeys(s)) { const c = cardEl(CARD[k], `aria-label="${esc(CARD[k].w)}"`); c.addEventListener('pointerdown', () => voice.mark()); c.onclick = () => press(CARD[k]); board.append(c); }
    el.append(board);
    el.append(h('<div class="hint">말하면서 같이 눌러 주세요</div>'));
  }
  function press(c) {
    voice.say(sayOf(c), 'child');
    const z = $('#zoom'); z.innerHTML = ''; const big = cardEl(c, `aria-label="${esc(c.w)}"`); z.append(big); z.classList.add('on');
    big.addEventListener('pointerdown', () => voice.mark());
    big.onclick = (e) => { e.stopPropagation(); voice.say(sayOf(c), 'child'); clearTimeout(zoomT); zoomT = setTimeout(done, 2000); };
    z.onclick = () => done();
    clearTimeout(zoomT);
    const done = () => { clearTimeout(zoomT); z.classList.remove('on'); z.innerHTML = ''; if (c.key === 'hurt') go('body'); };
    zoomT = setTimeout(done, c.key === 'hurt' ? 1300 : 2000);
    if (S().care) showCare(c);
    T.last = c.key;
  }
  function showCare(c) {
    const zone = el.querySelector('.care-zone'); if (!zone) return;
    zone.querySelector('.care')?.remove(); zone.querySelector('.idle').hidden = true;
    zone.append(careEl(c));
    clearTimeout(careT); careT = setTimeout(() => { zone.querySelector('.care')?.remove(); const i = zone.querySelector('.idle'); if (i) i.hidden = false; }, 12000);
  }
  return {
    mount(e) { el = e; render(); off = store.on(() => render()); },
    unmount() { off?.(); clearTimeout(zoomT); clearTimeout(careT); const z = $('#zoom'); z.classList.remove('on'); z.innerHTML = ''; },
    state() { const s = S(); return { stage: s.stage, cards: boardKeys(s), care: !!el.querySelector('.care'), careText: el.querySelector('.care p')?.textContent || '', zoom: $('#zoom').classList.contains('on') }; },
  };
}
