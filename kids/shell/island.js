// /kids/island/?subject=math | ?s=math-1&from=M01 — 섬 하나의 한 구간(한 단계). 길 위에 차시 자리 열 개와 끝의 큰 놀이 자리.
//   마친 차시: 금빛 + 받은 별 · 오늘 차시: 산호색이 숨 쉬고 단짝이 서 있다 · 아직: 연보라(누르면 까딱, 단짝이 오늘 쪽을 본다)
//   새싹 자리: 옆 판도 못 한 차시 · 차시 자료가 아직 없는 자리(M04~ · K03~)도 연보라(「곧 만나요」)
// 번호를 쓰지 않는다. 자리마다 그 차시의 재료 그림이 작게 놓인다. 왼쪽 위 집 = 내 마당, 오른쪽 위 퍼즐(누르면 크게).
import { installDefs, svg } from '../art/defs.js';
import { buddySvg, setFace, hop, tilt } from '../art/buddy.js';
import { thingSvg, letterGlyph } from '../art/things.js';
import { button, star, sprout, piece, rotate, hand } from '../art/ui.js';
import { placeUrl, slot, SLOTS, workSign } from '../art/places.js';
import { boardSvg } from '../art/puzzles.js';
import { TIMES, el, sleep, q, onTap, onHold, wiggle, fx, audioUnlock, loadData, go, noMenus, rotateGuard } from './kit.js';
import * as voice from './voice_pick.js';
import { LINES } from './lines.js';
import { open, puzzleBoard, growth, dayKey } from './reward.js';
import { applySettings } from './settings.js';
import { load } from './state.js';
import { span } from '../engine/voice.js';

installDefs(); noMenus(); rotateGuard(svg(rotate(), 120, 120));
const D = await loadData(); await voice.init(); voice.preload('shell');
const state = load(); if (!state.buddy) go('../isle/');
applySettings(state);
const subject = q.get('subject') || (q.get('s') || 'math-1').split('-')[0];
const stage = D.stage(q.get('s')) || D.stages.find((s) => s.subject === subject && s.n === 1) || D.stages[0];
const from = q.get('from');
const stageEl = el('div', { cls: 'k-stage' }); document.body.append(stageEl); document.body.classList.add('island');
// 만든 차시까지만: 안 만든 자리는 그리지 않고, 길은 만든 차시의 자리까지만, 그 끝에 「공사 중」 팻말 하나
const normalN = stage.lessons.filter((x) => x !== stage.boss).length;
const slotIndex = (id, i) => (id === stage.boss ? SLOTS.length - 1 : stage.boss && normalN > 1 && normalN < 10 ? Math.round((i * 9) / (normalN - 1)) : i);      // 고비 판이 있는(다 짜인) 단계에서 차시가 아홉보다 적으면 길 위에 고르게
const built = stage.lessons.map((id, i) => [id, slotIndex(id, i)]).filter(([id]) => !!D.lesson(id));
const upTo = built.length ? Math.max(...built.map(([, k]) => k)) : 0;
stageEl.append(el('img', { cls: 'k-bg', src: placeUrl(stage.scene + '@' + upTo), alt: '' }));
const disc = (name, label, cls = '') => el('button', { type: 'button', cls: 'k-btn k-' + name + ' ' + cls, ariaLabel: label, html: svg(button(name), 100, 100) });
let opened = !!(navigator.userActivation && navigator.userActivation.hasBeenActive);
let pending = null;      // 소리가 아직 막혀 있을 때 한 마디는 첫 누름에(그 누름이 자리를 눌러 떠나는 것이 아니면)
document.addEventListener('pointerdown', (e) => { if (!opened) { opened = true; voice.unlock(); audioUnlock(); if (pending && !e.target.closest('.k-slot, .k-btn')) { const t = pending; setTimeout(() => say(t), 50); } pending = null; } }, { capture: true });
const say = (t) => { if (!opened) { pending = t; return 600; } const ok = voice.say(t); return ok ? voice.ms(ok, span(t, TIMES.rate)) : 600; };

// ── 자리
const playable = (id) => !!D.lesson(id);
const o = open(state, stage.lessons), opened_ = new Set(o.open);
const todayId = stage.lessons.find((id) => playable(id) && opened_.has(id) && !((state.lessons[id] || {}).stars > 0) && !(state.lessons[id] || {}).forced)
  || null;
// 단짝이 서는 자리: 오늘 차시. 없으면(할 수 있는 것을 다 마침) 마지막으로 마친 자리
const lastDone = [...stage.lessons].reverse().find((id) => state.lessons[id] && state.lessons[id].done);
const standId = todayId || lastDone || stage.lessons[0];
const iconOf = (id) => { const L = D.lesson(id); const ic = (L && L.icon) || (stage.icons || {})[id]; return ic || (stage.subject === 'math' ? 'fish' : 'letter:ㅏ'); };
const iconSvg = (ic) => ic.startsWith('letter:') ? svg(`<g transform="translate(15 0) scale(1)">${letterGlyph(ic.slice(7), 'coral', 15)}</g>`, 120, 120) : thingSvg(ic);
const slots = {};
stage.lessons.forEach((id, i) => {
  if (!playable(id)) return;      // 아직 안 만든 차시는 섬 지도에 없다(놀이 지도 /kids/map/ 에서 어른이 본다)
  const L = state.lessons[id] || {}, boss = id === stage.boss, can = playable(id), isOpen = can && opened_.has(id);
  const kind = boss ? (isOpen ? 'boss' : 'bosslocked') : !can || !isOpen ? 'locked' : L.stars > 0 ? 'done' : L.sprout ? 'sprout' : id === todayId ? 'today' : 'done';
  const [x, y] = boss ? SLOTS[10] : SLOTS[slotIndex(id, i)], w = boss ? 11 : 8.4;
  const b = el('button', { type: 'button', cls: `k-slot s-${kind}`, ariaLabel: can ? (L.stars > 0 ? '마친 놀이' : '놀이') : '곧 만나요' });
  b.innerHTML = svg(slot(kind), 120, 120) + `<span class="k-ic">${boss ? svg(piece('url(#k-white)'), 120, 120) : iconSvg(iconOf(id))}</span>`
    + (L.stars > 0 ? `<span class="k-st">${Array.from({ length: L.stars }, () => svg(star(), 120, 120)).join('')}</span>` : '')
    + (kind === 'sprout' ? `<span class="k-sp">${svg(sprout(), 120, 120)}</span>` : '');
  b.style.left = (x - w / 2) + '%'; b.style.top = (y - w * 16 / 9 / 2 * 0.9) + '%'; b.style.width = w + '%'; b.dataset.id = id; stageEl.append(b); slots[id] = b;
  onTap(b, () => {
    if (boss && L.failDay && L.failDay === dayKey() && !((state.stages[stage.id] || {}).cleared)) { wiggle(b); fx('pop'); setFace(B, 'joy'); say(LINES.tomorrow); return; }      // 고비 판을 못 한 날: 「내일 또 하자」
    if (can && isOpen) { fx('tap'); b.classList.add('go'); setTimeout(() => go(`../play/?id=${id}`), TIMES.tapGo); return; }
    wiggle(b); fx('pop'); const t = slots[standId]; if (t) { const r1 = b.getBoundingClientRect(), r2 = t.getBoundingClientRect(); bd.classList.toggle('look-l', r1.left < r2.left); }
    setFace(B, 'curious'); tilt(B); if (!can) say(LINES.soon);
  });
});
{ // 「공사 중」: 만든 차시가 끝나는 곳 다음 자리(단계를 다 만들었으면 큰 놀이 자리 너머)
  const allBuilt = built.length === stage.lessons.length, a0 = SLOTS[upTo], a1 = SLOTS[Math.min(upTo + 1, SLOTS.length - 1)];
  const at = allBuilt ? [93, 12] : [a0[0] + (a1[0] - a0[0]) * 0.62, a0[1] + (a1[1] - a0[1]) * 0.62];      // 길이 끝난 자리에서 다음 자리 쪽으로 조금
  const w = 6.4, sign = el('div', { cls: 'k-worksign', ariaHidden: 'true', html: svg(workSign(), 120, 150) });
  sign.style.left = (at[0] - w / 2) + '%'; sign.style.top = (at[1] - w * 1.25 * 16 / 9 * 0.8) + '%'; sign.style.width = w + '%'; stageEl.append(sign);
}
// ── 단짝: 오늘 자리 위에 서 있다. 차시를 마치고 돌아오면 다음 자리로 걸어간다(1.2초) → 그 자리가 산호색으로
const bd = el('div', { cls: 'k-ibuddy', ariaHidden: 'true', html: buddySvg(state.buddy.kind, growth(state), { all: true, wear: state.buddy.wear }) }); stageEl.append(bd);
const B = bd.firstChild;
const placeBuddy = (id) => { const s = slots[id]; if (!s) return; bd.style.left = (parseFloat(s.style.left) + parseFloat(s.style.width) / 2 - 3.6) + '%'; bd.style.top = (parseFloat(s.style.top) - 9.5) + '%'; };
const walking = !!(from && slots[from] && from !== standId);
if (walking) {
  placeBuddy(from); const t = slots[standId]; if (t && t.classList.contains('s-today')) { t.classList.remove('s-today'); t.classList.add('s-wait'); }
  setTimeout(() => { bd.classList.add('walk'); placeBuddy(standId); fx('pop'); setTimeout(() => { bd.classList.remove('walk'); hop(B); if (t) { t.classList.remove('s-wait'); t.classList.add('s-today'); t.querySelector('svg').outerHTML; } }, TIMES.walk); }, TIMES.walkDelay);
} else placeBuddy(standId);
onTap(bd, () => hop(B));

// ── 왼쪽 위 집 · 오른쪽 위 퍼즐(누르면 크게) · 아래 구간 구슬(단계 수만큼. 지금 구간만 있고 나머지는 「곧 만나요」)
const home = disc('home', '내 마당'); document.body.append(home); onTap(home, () => go('../isle/'));
const pb = puzzleBoard(stage.cells || stage.lessons.length, stage.hero), have = Math.min(pb.cells, (state.stages[stage.id] || {}).pieces || 0);
const pz = el('button', { type: 'button', cls: 'k-pz k-pzbtn', ariaLabel: '퍼즐 그림', html: boardSvg(stage.id, state.buddy.kind, { cols: pb.cols, rows: pb.rows, have, order: pb.order }) }); document.body.append(pz);
onTap(pz, () => {
  const big = el('div', { cls: 'k-big' }, [el('div', { cls: 'k-bigpz', html: boardSvg(stage.id, state.buddy.kind, { cols: pb.cols, rows: pb.rows, have, order: pb.order }) })]);
  const x = disc('ok', '닫기'); big.append(x); document.body.append(big); fx('pop'); onTap(big, () => big.remove());
});
// 구간 구슬(옆 구간으로 가기)은 구간이 둘 이상 생길 때 놓는다. 지금은 단계마다 한 구간뿐이라 누를 곳이 없는 구슬 일곱이 되므로 뺐다(다섯 숨 문장에 없는 것)
if (D.stages.filter((s) => s.subject === stage.subject && !s.soon).length > 1) {
  const secs = el('div', { cls: 'k-secs', ariaHidden: 'true' }); for (let i = 1; i <= D.subjects[stage.subject].stages; i++) { const s = el('button', { type: 'button', cls: 'k-sec' + (i === stage.n ? ' on' : ''), tabIndex: -1 }); secs.append(s); if (i !== stage.n) onTap(s, () => { wiggle(s); say(LINES.soon); }); }
  document.body.append(secs);
}
// 12초 동안 아무것도 안 하면 손 그림이 오늘 자리를 가리킨다
const handEl = el('div', { cls: 'k-hand', ariaHidden: 'true', html: svg(hand(state.buddy.kind), 200, 200) });
const pointToday = () => { if (!todayId || !slots[todayId]) return false; const s = slots[todayId]; handEl.style.left = (parseFloat(s.style.left) + 3) + '%'; handEl.style.top = (parseFloat(s.style.top) + 4) + '%'; stageEl.append(handEl); handEl.classList.add('on'); return true; };
let idle = 0; document.addEventListener('pointerdown', () => { idle = 0; handEl.classList.remove('on'); });
setInterval(() => { idle += 1000; if (idle === TIMES.idleHint) pointToday(); }, 1000);
// 짧은 설명: 들어오자마자 「오늘은 여기야!」 + 손 그림이 오늘 자리를 가리킨다(돌아와 걸어갈 때는 걸음 뒤). 오늘 자리가 없으면(다 마침) 말도 손도 없다
setTimeout(() => { if (todayId && slots[todayId]) { say(LINES.hereToday); pointToday(); } }, walking ? TIMES.walkDelay + TIMES.walk + 300 : TIMES.hintAfter);
// 어른 단추(꾹): 이 단계에서 할 수 있게 되는 것 한 줄(글은 어른에게만)
const lock = disc('lock', '어른(꾹 누르기)', 'k-adult k-adult-br'); document.body.append(lock);
onHold(lock, TIMES.adultHold, () => {
  const card = el('div', { cls: 'k-adultnote', role: 'dialog' }, [el('b', { textContent: `${D.subjects[stage.subject].name} ${stage.n}단계 「${stage.name}」` }), el('p', { textContent: `이 단계를 마치면: ${stage.can_do}` }), el('a', { href: '../about/', textContent: '이곳 소개' })]);
  const x = disc('ok', '닫기'); card.append(x); document.body.append(card); onTap(x, () => card.remove());
}, () => wiggle(lock));
window.__i = { todayId, standId, open: o.open, slots: Object.fromEntries(Object.entries(slots).map(([k, v]) => [k, v.className])) };
