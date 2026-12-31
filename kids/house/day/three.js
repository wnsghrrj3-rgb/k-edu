// 「오늘의 놀이」 차례 화면 — 오늘 할 것 셋이 영역 색 띠 · 방 그림 · 이름 · 할 일 한 줄로 먼저 보인다. 고르면 그 칸으로 간다. 셋을 다 하면 빵과 부모 한 줄.
import * as F from '../play/frame.js?v=75';
import * as S from '../store.js?v=75';
import { UI } from '../voice/ui.js?v=75';
import { AREA_COLORS, area, doorOf, go as leave } from '../areas/api.js?v=75';
import { MAP } from '../areas/registry.js?v=75';
import { pickPlace } from '../town/town.js?v=75';
import { three, fix } from './turn.js?v=75';
import * as P from './parts.js?v=75';
const { J, V, Place, Art, mk } = F, NTH = ['첫째', '둘째', '셋째'];
const CHECK = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#5fb86a"/><path d="M6.500 12.500l3.800 3.800 7.200-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// 오늘 것을 마련한다. 영역에서 뽑을 것이 없거나 옛 길로 하던 날이면 false
export async function ready(t, d) {
  if (S.DAY || (!d.areas && !d.past && !d.side && (d.ok.length || d.done))) return false; if (S.moreToday(d)) S.nextRound(d);
  if (d.areas && d.areas.length) { await fix(d); F.chk(t); return true; }
  const L = await three(); F.chk(t); if (!L.length) return false; d.areas = L; S.save(); return true;
}
async function finish(t, d, go) {
  const st = S.get(); Place.show('living', { weather: P.weatherOf(d.n) }); Place.sleepToys(); F.clearUI(); await F.bread(t); st.breads++; d.done = true; S.save(); await P.basketIn(t, st.breads); if (S.giftDue()) await P.gift(t, pickPlace); await P.parentLine(t, d); go('');
}
export async function threeToday(t, d, { go }) {
  if (S.freshDone(d)) return go('');      // 막 마친 놀이가 있으면 집 지도에서 그 방의 불이 반짝한 뒤에
  if (S.dayWait(d)) return finish(t, d, go);
  F.clearUI(); Place.show('living', { weather: P.weatherOf(d.n) }); Place.sleepToys(); const left = d.areas.filter((x) => !S.slotDone(x)), next = left[0];
  const C = d.areas.map((x, i) => {
    const k = MAP.areas.findIndex((a) => a.id === x.area), done = S.slotDone(x), bare = area.stage(x.area) === 1, e = mk('button', 'tcard' + (done ? ' did' : x === next ? ' now' : ''), 736 + (i - (d.areas.length - 1) / 2) * 348, 366, `<b class="tb"><i>${i + 1}</i>${UI.rooms[k]}</b><span class="tp">${Art.html('room.' + x.area)}</span><em>${bare ? '' : x.head}</em>${done ? `<span class="tk">${CHECK}</span>` : ''}`);
    e.style.setProperty('--ac', AREA_COLORS[x.area]); e.dataset.i = i; e.dataset.area = x.area; e.setAttribute('aria-label', `${NTH[i]} ${UI.rooms[k]} · ${x.head}${done ? ' · 했어요' : ''}`); return e; });
  const say = (s) => { F.guide(s); return F.say(s); }, line = !left.length ? UI.todayAll : left.length === d.areas.length ? UI.todayThree : UI.todayNext, can = left.length ? C.filter((e) => !S.slotDone(d.areas[+e.dataset.i])) : C;
  J.dog.fix = .62; J.dog.x = -200; J.place(116, 660, t).then(() => J.show('laugh', .12, 0, t)).catch(() => {}); say(line); F.expect(C[d.areas.indexOf(next)] || C[0]);
  const e = await F.tapIdle(can, t, 9, () => say(line)), i = +e.dataset.i, x = d.areas[i]; e.classList.add('pressed'); V.stop(); F.sfx('pop'); await J.wait(.25, t); J.dog.fix = 0; play(x, i, d);
}
export function play(x, i, d) { const q = [`c=${x.cell}`, 'from=day', `step=${i + 1}`, `of=${d.areas.length}`]; if (S.areaStage(x.area) !== x.n) q.push('stage=' + x.n); leave(doorOf(x.area) + 'play/', q.join('&')); }
