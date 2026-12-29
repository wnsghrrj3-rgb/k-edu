// 오늘의 놀이 — 가방 → 놀이 셋(세 곳) → 오늘의 카드 둘 → 이야기 한 장면 → 빵과 부비부비 → 부모 한 줄. 어디서 그만해도 한 데까지 남고, 다음에 그 뒤부터 잇는다.
import * as F from '../play/frame.js?v=70';
import * as S from '../store.js?v=70';
import * as K from '../course/course.js?v=70';
import { play } from '../play/methods/index.js?v=70';
import { tell } from '../story/scenes.js?v=70';
import { pickPlace, newPlace } from '../town/town.js?v=70';
import * as P from './parts.js?v=70';
const { J, Place } = F;
const LOG = (window.__house.day = { steps: [] });
export async function day(t, { go }) {
  const st = S.get(); if (!st.setup) return go(''); const d = S.today(); if (d.done) return go(''); const w = P.weatherOf(d.n); let bagged = false; Place.show('door', { weather: w }); Place.sleepToys(); F.clearUI(); F.V.preload('common', 'day', 'story', d.plan.map((x) => (x.id[0] === 'T' ? 'T' : x.id)), d.cards);   // 오늘 나올 말을 미리 받는다
  const mark = (k, x = {}) => LOG.steps.push({ n: d.n, k, ...x });
  for (let k = S.nextStep(d); k; k = S.nextStep(d)) {
    if (k[0] === 'g') {
      const i = +k[1], left = d.plan.map((x, q) => [x, q]).filter(([, q]) => !d.ok.includes('g' + q)).map(([x]) => x);
      if (!bagged) { for (const p of S.newPlaces()) { await newPlace(t, p, S.ORDER.filter((q) => S.isPlaceOpen(q, st.n))); st.opened.push(p); S.save(); mark('open', { place: p }); } Place.show('door', { weather: w }); await P.bag(t, left, left.length < 3); bagged = true; }
      const slot = d.plan[i], g = K.gameOf(slot, st); F.clearUI(); if (Place.weather !== w) Place.show(Place.cur, { weather: w }); if (Place.cur !== slot.place) await Place.travel(slot.place, t); const r = await play(g, t, { first: !st.methods.includes(slot.m) });
      const got = S.gameDone(i, r.again); S.stepDone(k); mark(k, { id: slot.id, m: slot.m, place: slot.place, hard: r.hard }); F.clearUI(); Place.sleepToys(); await P.stickerGet(t, K.faceOf(slot.id)); if (got.stage) await P.charm(t, got.stage);
      if (left.length > 1 && await F.end(t) === 'stop') return go('');
    } else if (k[0] === 'c') { const c = d.cards[+k[1]]; Place.sleepToys(); const r = await P.cardShow(t, c, st.write); t = r.t; if (!r.skipped && !st.cards.includes(c)) st.cards.push(c); S.stepDone(k); mark(k, { card: c, skipped: r.skipped }); }
    else if (k === 'story') { const no = S.storyNo(d.n); F.clearUI(); await tell(no - 1, t); const b = S.storyDone(d.n); S.stepDone(k); mark(k, { scene: no, book: b }); if (b) await P.bookNew(t, b); }
    else if (k === 'bread') { F.clearUI(); Place.sleepToys(); await F.bread(t); st.breads++; S.stepDone(k); mark(k, { breads: st.breads }); await P.basketIn(t, st.breads); if (S.giftDue()) { await P.gift(t, pickPlace); mark('gift', { gift: st.gifts.at(-1) }); } await P.parentLine(t, d); }
  }
  void J; go('');
}
