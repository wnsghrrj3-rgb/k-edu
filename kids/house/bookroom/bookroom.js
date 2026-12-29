// 책방 — 열한 번째 곳(85번 2절). 낮은 책장 위에 넷: 옛이야기 책장 · 낱말 책 · 글자 공책 · 조림이 그림책. 조림이는 방석에 엎드려 기다린다.
import * as F from '../play/frame.js?v=73';
import * as S from '../store.js?v=73';
import { UI } from '../voice/ui.js?v=73';
import { weatherOf } from '../day/parts.js?v=73';
const { J, Place, mk } = F;
const V = (s) => `<svg viewBox="0 0 120 120" aria-hidden="true">${s}</svg>`, book = (x, y, r, a, b, in2 = '') => `<g transform="translate(${x} ${y}) rotate(${r})"><rect width="50" height="66" rx="5" fill="${a}"/><rect width="8" height="66" rx="3" fill="${b}"/>${in2}</g>`;
export const PIC = {
  tales: V(book(6, 34, -10, '#6fa96a', '#4c8450', '<ellipse cx="30" cy="42" rx="13" ry="9" fill="#cfe8a8"/><circle cx="43" cy="38" r="4.6" fill="#cfe8a8"/><path d="M18 42a12 11 0 0 1 24 0z" fill="#a9743c"/>') + book(60, 22, 9, '#8f6fb8', '#6b4e93', '<path d="M29 14c14 6 15 34 0 40c-15-6-14-34 0-40z" fill="#fff"/><path d="M29 16l-6-9M29 16l6-9" stroke="#8fd07a" stroke-width="4" stroke-linecap="round"/>') + book(35, 44, -1, '#f0a23c', '#c97b1c', '<path d="M13 44V32l16-13 16 13v12z" fill="#fff6e2"/><path d="M10 33 29 17l19 16" fill="none" stroke="#c94f3c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>')),
  words: V('<rect x="14" y="26" width="56" height="70" rx="8" fill="#7cb7ea" transform="rotate(-12 42 61)"/><rect x="32" y="22" width="56" height="70" rx="8" fill="#ffd34d"/><g transform="rotate(10 78 66)"><rect x="48" y="28" width="60" height="74" rx="8" fill="#fff" stroke="#e6cfa4" stroke-width="3"/><path d="M78 50q-19-9-23 7-2 17 11 28 6 4 12 0 6 4 12 0 13-11 11-28-4-16-23-7z" fill="#ef5a4a"/><path d="M78 51q0-8 5-13" stroke="#8a5a34" stroke-width="4" fill="none" stroke-linecap="round"/></g>'),
  letters: V('<rect x="16" y="18" width="78" height="88" rx="8" fill="#fff" stroke="#d8c39a" stroke-width="3"/><path d="M16 18h16v88H24a8 8 0 0 1-8-8z" fill="#ef6f5a"/><path d="M42 38h42M42 88h42" stroke="#cfe0ee" stroke-width="3"/><path d="M46 50h30v26" fill="none" stroke="#3b2f25" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><g transform="rotate(38 92 74)"><rect x="85" y="34" width="14" height="52" fill="#f5b83d"/><rect x="85" y="28" width="14" height="9" rx="3" fill="#ff94bd"/><path d="M85 86h14l-7 15z" fill="#f4dcb4"/><path d="M89.500 95h5l-2.500 6z" fill="#3b2f25"/></g>'),
  jorim: () => `<span class="jbook"><i></i><img src="${J.img('laugh')}" alt=""></span>`,
};
// 아직 안 만든 것은 흐리게 두고, 누르면 조림이가 도리도리만 한다
const THINGS = [['tales/', '옛이야기 책장', () => PIC.tales, S.READY.tales], ['words/', '낱말 책', () => PIC.words, S.READY.words], ['letters/', '글자 공책', () => PIC.letters, S.READY.letters], ['books/', '조림이 그림책', PIC.jorim, true]];
export const BACK = V('<rect x="16" y="80" width="88" height="12" rx="5" fill="#a9673a"/><rect x="26" y="28" width="18" height="52" rx="4" fill="#ef6f5a"/><rect x="47" y="38" width="17" height="42" rx="4" fill="#f5b83d"/><path d="m68 34 17-5 14 47-17 5z" fill="#5fb86a"/>');
// 책방에서 들어간 화면의 구석 단추: 책방으로 돌아간다
export const back = (go) => F.corner(BACK, '책방으로', () => go('bookroom/'));
const noNo = async (t) => { await J.front(t); await J.show('sit1', .1, 0, t); for (let i = 0; i < 4; i++) { J.dog.flip *= -1; await J.wait(.2, t); } J.dog.flip = 1; J.setSprite('sit0', .16); await J.wait(.2, t); };
const lie = async (t) => { await J.sitDown(t); await J.lieDown(t); };
export async function bookroom(t, { go }) {
  F.clearUI(); Place.show('bookroom', { weather: weatherOf(S.get().setup ? S.today().n : 1) }); Place.wakeToys(); F.V.preload('common', 'bookroom');
  const B = THINGS.map(([p, n, pic, on], i) => { const e = mk('button', 'bthing' + (on ? '' : ' notyet'), 310 + i * 220, 286, `<span class="ic">${pic()}</span><em>${n}</em>`); e.dataset.go = p; return e; }), ready = B.filter((_, i) => THINGS[i][3]);
  J.dog.x = -300; J.dog.y = 612; let shaking = false;
  F.guide(UI.bookroom); F.say(UI.bookroom);
  // 넷이 차례로 한 번씩 통통. 그다음부터는 조림이가 방석에 엎드려 기다린다
  (async () => { await J.wait(.5, t); for (const e of B) { e.classList.add('hopel'); await J.wait(.42, t); } })().catch(() => {});
  (async () => { await J.place(640, 612, t); await lie(t); for (;;) { await J.wait(8, t); if (shaking || Place.rolling) continue; J.dog.s = .05; } })().catch(() => {});
  for (;;) {
    F.expect(ready); const e = await F.tapIdle(B, t, 8, () => F.say(UI.bookroom)); if (ready.includes(e)) { F.sfx('paper'); e.classList.add('pressed'); await J.wait(.18, t); return go(e.dataset.go); }
    if (shaking || Place.rolling || J.dog.x < 0 || J.dog.cyc) continue; shaking = true; noNo(t).then(() => lie(t)).catch(() => {}).finally(() => { shaking = false; });
  }
}
