// /kids/book/ — 내 도감. 갈피 넷(글자 「가」 · 수 「3」 · 낱말 사과 · 그림 퍼즐 조각). 받은 카드만 차례대로(빈칸 없음).
// 한 쪽에 여덟 장, 옆으로 넘긴다(화살표 · 손가락으로 밀기). 누르면 소리: 글자는 소리 · 수는 「셋」과 점이 하나씩 · 낱말은 그림이 움직이며 읽는다. 판정도 보상도 없다.
import { installDefs, svg } from '../art/defs.js';
import { cardSvg, thingSvg } from '../art/things.js';
import { glyph, button, piece, rotate, hand } from '../art/ui.js';
import { LINES } from './lines.js';
import { boardSvg, HERO } from '../art/puzzles.js';
import { TIMES, PER_PAGE, el, sleep, onTap, wiggle, fx, audioUnlock, loadData, go, noMenus, rotateGuard } from './kit.js';
import * as voice from './voice_pick.js';
import { puzzleBoard } from './reward.js';
import { COUNT } from '../engine/voice.js';
import { applySettings } from './settings.js';
import { load, save } from './state.js';

installDefs(); noMenus(); rotateGuard(svg(rotate(), 120, 120));
const D = await loadData(); await voice.init(); voice.preload('book', 'shell');
const state = load(); applySettings(state); if (!state.buddy) go('../isle/');
document.body.classList.add('book');
let opened = !!(navigator.userActivation && navigator.userActivation.hasBeenActive);
let pending = null;      // 소리가 막혀 있을 때 한 마디는 첫 누름에
document.addEventListener('pointerdown', () => { if (!opened) { opened = true; voice.unlock(); audioUnlock(); if (pending) { const t = pending; setTimeout(() => voice.say(t), 50); } pending = null; } }, { capture: true });
const disc = (name, label, cls = '') => el('button', { type: 'button', cls: 'k-btn k-' + name + ' ' + cls, ariaLabel: label, html: svg(button(name), 100, 100) });

// 받은 카드(받은 차례대로)
const all = {}; for (const L of D.lessons) for (const c of L.cards || []) all[c.id] = { ...c, lesson: L.id };
const got = state.cards.map((id) => all[id]).filter(Boolean);
const TABS = [
  { key: 'letter', label: '글자', icon: svg(`<g transform="translate(60 62) scale(.95)">${glyph('korean', 14)}</g>`, 120, 120), cards: got.filter((c) => c.kind === 'letter') },
  { key: 'number', label: '수', icon: svg(`<g transform="translate(60 62) scale(.95)">${glyph('math', 14)}</g>`, 120, 120), cards: (() => { const nums = new Set(got.filter((c) => c.kind === 'number' && c.numeral).map((c) => c.n)); return got.filter((c) => c.kind === 'number' && !c.numeral).map((c) => (nums.has(c.n) ? { ...c, numeral: true } : c)); })() },      // M06 뒤에는 점 카드에 숫자가 붙는다(카드가 늘지 않는다)
  { key: 'word', label: '낱말', icon: thingSvg('apple'), cards: got.filter((c) => c.kind === 'word') },
  { key: 'pic', label: '그림', icon: svg(piece(), 120, 120), cards: D.stages.filter((s) => state.stages[s.id] && state.stages[s.id].cleared).map((s) => ({ id: 'pz-' + s.id, kind: 'pic', stage: s.id })) },
];
const stageEl = el('div', { cls: 'k-stage k-bookstage' }); document.body.append(stageEl);
const pageEl = el('div', { cls: 'k-page' }), tabsEl = el('div', { cls: 'k-tabs' });
stageEl.append(el('div', { cls: 'k-cover' }), pageEl, tabsEl);
const prev = disc('back', '앞 쪽', 'k-prev'), next = disc('next', '뒤 쪽', 'k-next'), home = disc('home', '내 마당');
document.body.append(home, prev, next); onTap(home, () => go('../isle/'));
let tab = Math.max(0, TABS.findIndex((t) => t.cards.length)), page = 0;
const PER = PER_PAGE;
TABS.forEach((t, i) => { const b = el('button', { type: 'button', cls: 'k-tab', ariaLabel: t.label, html: t.icon }); b.dataset.i = i; tabsEl.append(b); onTap(b, () => { tab = i; page = 0; draw(); fx('tap'); }); });
function draw() {
  const t = TABS[tab], pages = Math.max(1, Math.ceil(t.cards.length / PER)); page = Math.min(page, pages - 1);
  [...tabsEl.children].forEach((b, i) => b.classList.toggle('on', i === tab));
  pageEl.replaceChildren(); pageEl.classList.toggle('pics', t.key === 'pic');
  for (const c of t.cards.slice(page * PER, page * PER + PER)) {
    const b = el('button', { type: 'button', cls: 'k-card', ariaLabel: c.say || c.text || (c.n ? COUNT[c.n] : '그림') });
    b.innerHTML = c.kind === 'pic' ? boardSvg(c.stage, state.buddy.kind, { ...(() => { const pb = puzzleBoard(D.stage(c.stage).cells || D.stage(c.stage).lessons.length, HERO[c.stage]); return { cols: pb.cols, rows: pb.rows, have: pb.cells, order: pb.order, alive: true }; })() }) : cardSvg(c);
    pageEl.append(b); onTap(b, () => sound(c, b));
  }
  prev.classList.toggle('off', page === 0); next.classList.toggle('off', page >= pages - 1);
}
async function sound(c, b) {
  b.classList.remove('hopc'); void b.offsetWidth; b.classList.add('hopc'); fx('tap');
  if (c.kind === 'letter') voice.say(c.say || c.text);
  else if (c.kind === 'number') {
    voice.say(COUNT[c.n]); const dots = b.querySelectorAll('svg circle[r="10"]:not([opacity])'); dots.forEach((d) => d.style.opacity = '0');
    for (const d of dots) { await sleep(TIMES.dotGap); d.style.opacity = '1'; fx('pop'); }
  } else if (c.kind === 'word') voice.say(c.en ? { en: c.en } : c.text);
}
onTap(prev, () => { if (page > 0) { page--; draw(); fx('tap'); } else wiggle(prev); });
onTap(next, () => { const t = TABS[tab]; if ((page + 1) * PER < t.cards.length) { page++; draw(); fx('tap'); } else wiggle(next); });
// 손가락으로 밀기
let sx = null; pageEl.addEventListener('pointerdown', (e) => { sx = e.clientX; }); pageEl.addEventListener('pointerup', (e) => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > TIMES.swipe) (dx < 0 ? next : prev).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, isPrimary: true })); });
draw();
// 짧은 설명: 처음 한 번만 「눌러 봐!」 + 손 그림이 첫 카드를 눌러 보인다
const firstTime = !(state.seen && state.seen.bookHint) && got.length > 0;
// 새 카드를 본 것으로(내 마당의 책이 더는 반짝이지 않는다)
state.seen = { ...state.seen, cards: state.cards.length, bookHint: true }; save(state);
if (firstTime) setTimeout(async () => {
  const card = pageEl.querySelector('.k-card'); if (!card) return;
  if (opened) voice.say(LINES.tapMe); else pending = LINES.tapMe;
  const r = card.getBoundingClientRect(), w = Math.max(64, r.width * 0.55);
  const h = el('div', { cls: 'k-hand on', ariaHidden: 'true', html: svg(hand(state.buddy.kind), 200, 200) });
  Object.assign(h.style, { position: 'fixed', width: w + 'px', left: (r.left + r.width * 0.45) + 'px', top: (r.top + r.height * 0.45) + 'px' });
  document.body.append(h); await sleep(1400);
  h.classList.remove('on'); h.classList.add('tapme'); await sleep(500);
  const c0 = TABS[tab].cards[page * PER]; if (c0 && TABS[tab].key !== 'pic') sound(c0, card); else { card.classList.remove('hopc'); void card.offsetWidth; card.classList.add('hopc'); }
  await sleep(1400); h.style.opacity = '0'; setTimeout(() => h.remove(), 500);
}, TIMES.hintAfter);
window.__b = { tabs: TABS.map((t) => [t.key, t.cards.map((c) => c.id)]) };
