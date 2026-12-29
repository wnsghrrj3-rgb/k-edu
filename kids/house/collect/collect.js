// 모은 것을 보는 화면 넷 — 놀이 상자 · 스티커 책 · 책꽂이 · 빵 바구니. 받은 것만 보인다(빈칸을 보이지 않는다).
import * as F from '../play/frame.js?v=70';
import * as S from '../store.js?v=70';
import * as K from '../course/course.js?v=70';
import { face, card, pop } from '../play/methods/kit.js?v=70';
import { UI } from '../voice/ui.js?v=70';
import { nameSay, cover, charmSvg, gift, weatherOf } from '../day/parts.js?v=70';
import { pickPlace } from '../town/town.js?v=70';
import { back } from '../bookroom/bookroom.js?v=70';
import { EPISODES, SCENES } from '../story/data.js?v=70';
import { still, label, close } from '../story/scenes.js?v=70';
const { J, V, Place, Art, mk, sfx, guide } = F;
const say = (s) => { guide(V.plain(s)); return F.say(s); };
const AR = (d) => `<svg viewBox="0 0 24 24"><path d="M${d < 0 ? '15 4 7 12 15 20' : '9 4 17 12 9 20'}" transform="translate(0 0)" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`.replace('d="M', 'd="M').replace(/(\d+) (\d+) (\d+) (\d+) (\d+) (\d+)"/, '$1 $2 L$3 $4 L$5 $6"');
const arrows = (y = 390) => [mk('button', 'arrow', 60, y, AR(-1)), mk('button', 'arrow', 1220, y, AR(1))].map((e, i) => { e.setAttribute('aria-label', i ? '다음' : '앞'); return e; });
function room(k) { F.clearUI(); Place.show(k, { weather: weatherOf(S.get().n) }); Place.sleepToys(); }
async function empty(t, s) { say(s); await J.place(640, 610, t); await J.show('sit1', .18, 0, t); await J.wait(1.4, t); J.setSprite('sit0', .18); for (;;) await J.wait(20, t); }

export async function box(t, { go }) {
  room('living'); const L = S.get().stickers.slice().reverse(); if (!L.length) return empty(t, UI.boxEmpty); let p = 0; const N = 8, last = Math.ceil(L.length / N) - 1; const [a, b] = arrows(); say(UI.boxPick); J.place(-260, 640, t).catch(() => {});
  for (;;) {
    const C = L.slice(p * N, p * N + N).map((id, i) => { const e = mk('button', 'boxcard', 250 + (i % 4) * 260, i < 4 ? 262 : 512, `<span class="fc in">${face(K.faceOf(id))}</span><em>${K.cell(id).name}</em>`); e.dataset.id = id; return e; }); a.style.display = p ? '' : 'none'; b.style.display = p < last ? '' : 'none';
    const e = await F.tapIdle([...C, a, b], t, 12, () => say(UI.boxPick)); if (e === a) p--; else if (e === b) p++; else return go('play/', 'c=' + e.dataset.id); C.forEach((x) => x.remove());
  }
}
const SHORT = { 1: '집 안', 2: '먹을 것', 3: '동물', 4: '탈것', 5: '몸', 6: '날씨', 7: '동네', 8: '장난감', 9: '색깔' };
const PAGES = () => { const s = S.get(), by = (p) => s.stickers.filter((x) => p.includes(x[0])); return [['수', by('N')], ['한글', by('H')], ['영어', by('E')], ...K.T.groupOrder.map((g) => [SHORT[g], [...s.cards.filter((k) => K.WORDS[k].g === +g).map((k) => 'w:' + k)]])].map(([n, l], i) => (i === 3 ? [n, l.concat(by('T'))] : [n, l])).filter(([, l]) => l.length); };
export async function stickers(t) {
  room('room'); const P = PAGES(); if (!P.length) return empty(t, UI.stickersEmpty); J.dog.x = -300; const st = S.get(); let p = 0, q = 0; const N = 15; const sheet = mk('div', 'sheetbg', 640, 412, ''); const [a, b] = arrows(420); say(UI.stickers);
  const tabs = P.map(([n], i) => { const w = Math.min(150, 1080 / P.length); const e = mk('button', 'tab', 640 + (i - (P.length - 1) / 2) * (w + 4), 176, n); e.style.width = F.pc(w); e.style.fontSize = `max(13px, 1.7cqw)`; return e; });
  st.charms.slice(-9).forEach((c, i) => { const e = mk('div', 'charm', 1010 + i * 24 - st.charms.slice(-9).length * 12 + 40, 60, charmSvg(c)); e.style.width = F.pc(40); });
  for (;;) {
    tabs.forEach((e, i) => e.classList.toggle('on', i === p)); const L = P[p][1], last = Math.ceil(L.length / N) - 1; const C = L.slice(q * N, q * N + N).map((id, i) => { const w = id.startsWith('w:') ? id.slice(2) : '', e = mk('button', 'stick1', 240 + (i % 5) * 200, 290 + Math.floor(i / 5) * 146, `<span class="stk">${face(w ? 'card.' + w : K.faceOf(id))}</span>`); e._say = w ? [K.WORDS[w].ko, 'en1:' + K.WORDS[w].en] : nameSay(id); e._t = w ? `${K.WORDS[w].ko} <b class="en">${K.WORDS[w].en}</b>` : K.cell(id).name; return e; }); a.style.display = q ? '' : 'none'; b.style.display = q < last ? '' : 'none';
    for (;;) { const e = await F.tapOf([...C, ...tabs, a, b], t); if (C.includes(e)) { pop(e); sfx('pop'); guide(e._t); F.say(e._say); continue; } if (e === a) q--; else if (e === b) q++; else { p = tabs.indexOf(e); q = 0; } break; } C.forEach((x) => x.remove()); void sheet;
  }
}
export async function books(t, { no, go } = {}) {
  const B = S.get().books.slice().sort((x, y) => x - y); if (no && B.includes(+no)) return read(t, +no, go);
  room('bookroom'); back(go); if (!B.length) return empty(t, UI.shelfEmpty); J.dog.x = -300; const sh = mk('div', 'shelfb', 640, 500, ''); void sh; const C = B.map((n, i) => mk('button', 'book', 640 + (i - (B.length - 1) / 2) * 270, 346, cover(n))); C.forEach((e, i) => (e.dataset.no = B[i])); say(UI.shelf); const e = await F.tapIdle(C, t, 10, () => say(UI.shelf)); pop(e); await J.wait(.25, t); go('books/', 'no=' + e.dataset.no);
}
async function read(t, no, go) {
  const P = SCENES.filter((s) => s.ep === no); let p = 0;
  for (;;) {
    const s = await still(P[p].i, t); back(() => { close(); go('bookroom/'); }); const [a, b] = arrows(360); a.style.display = p ? '' : 'none'; if (p === P.length - 1) b.innerHTML = Art.html('card.book'); F.dots(P.length, p + 1); let live = true; (async () => { for (const l of s.say) { if (!live) return; guide(label(l)); await F.talk(l, 1.6, t); } guide(`<b>${s.name}</b>`); })().catch(() => {}); F.expect(b); const e = await F.tapOf([a, b], t); live = false; V.stop(); if (e === a) p--; else if (p < P.length - 1) p++; else break; sfx('paper'); F.run && 0; t = J.renew(); }
  close(); void EPISODES; go('books/');
}
export async function basket(t, { go }) {
  room('kitchen'); const s = S.get(); if (S.giftDue()) { await gift(t, pickPlace); return go('basket/'); } const n = s.breads - s.gifts.length * 7; if (!s.breads) return empty(t, UI.basketEmpty); await J.place(230, 640, t);
  const B = []; for (let i = 0; i < n; i++) { const e = card('card.bread', 520 + (i % 4) * 96 + (i > 3 ? 48 : 0), i > 3 ? 252 : 320, { w: 130, cls: 'thing' }); e.style.zIndex = 640 - i; e.dataset.n = i + 1; B.push(e); } const k = mk('div', 'bask big', 666, 440, Art.html('prop.basket')); k.style.zIndex = 700;
  const G = s.gifts.slice(-6).map((g, i) => { const e = card('gift.' + g.id, 1010 + (i % 2) * 140, 230 + Math.floor(i / 2) * 140, { w: 116, cls: 'thing' }); e._n = S.GIFTS.find((x) => x[0] === g.id)[1]; return e; }); const NUM = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱']; if (n) say(UI.basket); else guide('');
  for (;;) { const e = await F.tapOf([...B, ...G], t); pop(e); sfx('pop'); const w = e._n || NUM[e.dataset.n]; guide('<b>' + w + '</b>'); F.say(w); if (!e._n) J.dog.s = .05; }
}
