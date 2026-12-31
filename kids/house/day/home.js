// 첫 화면 — 집 지도(설계 96번 2절). 집을 옆에서 자른 그림에 방 여섯, 방 하나가 영역 하나. 집 앞에 「오늘의 놀이」, 위에 「?」 · 「차례」 · 「더 보기」, 맨 아래 오늘 한 놀이 띠.
//   방의 자리와 그림은 art/temp/house.js 의 ROOM · room.<영역>, 이름과 열린 단계는 영역의 명함(areas/registry.js)에서. 명함이 없는 방은 불이 꺼져 있고 누르면 조림이가 도리도리
import * as F from '../play/frame.js?v=75';
import * as S from '../store.js?v=75';
import { UI } from '../voice/ui.js?v=75';
import { AREA_COLORS, area, doorOf, registry, go as leave } from '../areas/api.js?v=75';
import { MAP, openStage } from '../areas/registry.js?v=75';
import { ROOM } from '../art/temp/house.js';
import { road } from './road.js?v=75';
import { more } from './more.js?v=75';
import { intro, askAge, needAge } from './intro.js?v=75';
const { J, Place, Art, mk, pc } = F;
const LIST = '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2.4" fill="#fff" stroke="#8a7560" stroke-width="1.8"/><path d="M3 9.500h18M3 14.700h18M9 4v16M15 4v16" stroke="#8a7560" stroke-width="1.6"/><rect x="9.800" y="10.300" width="4.400" height="3.600" fill="#f5b83d"/></svg>';
const DOTS = '<svg viewBox="0 0 24 24"><rect x="3.500" y="3.500" width="7" height="7" rx="2" fill="#ef6f5a"/><rect x="13.500" y="3.500" width="7" height="7" rx="2" fill="#f5b83d"/><rect x="3.500" y="13.500" width="7" height="7" rx="2" fill="#5fb86a"/><rect x="13.500" y="13.500" width="7" height="7" rx="2" fill="#3f8fd6"/></svg>';
export const FRONT = [398, 676, .42];
const at = (id) => (id && ROOM[id] ? ROOM[id].dog : FRONT);
// 조림이를 그 자리에 바로 앉힌다 · 그 자리로 걸어가게 한다(크기도 가는 동안 바뀐다)
const seat = ([x, y, k]) => { J.calm(); J.dog.fix = k; J.dog.x = x; J.dog.y = y; J.dog.flip = 1; J.dog.hop = 0; J.setSprite('sit0', 0); };
async function walk([x, y, k], t) { const a = J.dog.fix || k, D = Math.hypot(x - J.dog.x, y - J.dog.y) || 1; let on = true; (async () => { while (on) { await J.frame(t); J.dog.fix = k + (a - k) * Math.min(1, Math.hypot(x - J.dog.x, y - J.dog.y) / D); } })().catch(() => {}); try { await J.go(x, y, 'walk', t); } finally { on = false; } J.dog.fix = k; await J.sitDown(t); }
const shake = async (t) => { await J.front(t); await J.show('sit1', .1, 0, t); for (let i = 0; i < 4; i++) { J.dog.flip *= -1; await J.wait(.2, t); } J.dog.flip = 1; J.setSprite('sit0', .16); await J.wait(.2, t); };
// 방 하나의 지금: { id, m 명함, name 딱지, n 노는 단계(제 단계 mine 이 아직 안 만들어졌으면 그 아래 열린 단계), stage 이름, all 칸 수, did 한 수 }
export function roomOf({ id, manifest: m }) { const i = MAP.areas.findIndex((a) => a.id === id), mine = area.stage(id), n = openStage(m, mine) || mine, s = m && m.stages[n], all = (s && s.cells) || 0; return { id, m, name: UI.rooms[i], mine, n, stage: MAP.stages[n - 1].name, all, did: Math.min(all, S.areaCount(id, n)) }; }
function draw(R) {
  const bg = mk('div', 'townland hmap', 0, 0, Art.html('bg.house')); bg.style.cssText = 'left:0;top:0;width:100%;height:100%;transform:none;z-index:2;pointer-events:none';
  mk('div', 'hplate', 452, 88, '조림이네 집');
  return R.map((r) => {
    const { x, y, w, h } = ROOM[r.id], c = AREA_COLORS[r.id], b = mk('button', 'room' + (r.m ? '' : ' dark'), x + w / 2, y + h / 2, Art.html('room.' + r.id) + (Art.isTemp('room.' + r.id) ? '' : { ko: '<span class="rtx ko">가</span>', en: '<span class="rtx en">ABC</span>' }[r.id] || '')); b.style.width = pc(w); b.style.height = pc(h); b.style.setProperty('--ac', c); b.dataset.room = r.id; b.setAttribute('aria-label', r.name + (r.m ? '' : ' (준비 중)'));
    const g = mk('span', 'rtag', x + 8, y + 7, r.name); g.style.setProperty('--ac', c); if (!r.m) g.classList.add('dark');
    const p = mk('span', 'rbar', x + w / 2, y + h - 13, r.m ? `<b>${r.stage}</b><i><u style="width:${r.all ? Math.max(r.did ? 3 : 0, r.did / r.all * 100) : 0}%"></u></i><em>${r.all ? r.did + ' / ' + r.all : '준비 중'}</em>` : '<em>준비 중</em>'); p.style.width = pc(w - 16); p.style.setProperty('--ac', c); return b;
  });
}
const top = (cls, label, ic, x, txt) => { const b = mk('button', 'htop ' + cls, x, 49, ic + (txt ? `<em>${txt}</em>` : '')); b.setAttribute('aria-label', label); return b; };
export async function home(t, { go }) {
  F.clearUI(); Place.sleepToys(); const st = S.get(), set = st.setup, d = set ? S.today() : null, reg = await registry(); F.chk(t);
  const R = reg.map(roomOf), T = d ? S.dayMarks(d) : { n: 0, of: 3 }, back = d && S.freshDone(d), B = draw(R), room = (id) => B.find((b) => b.dataset.room === id);
  mk('div', 'htitle', 20, 14, '<b>케이키즈</b><span>조림이네 집에서 놀면서 배워요 · 만 3~5세</span>');
  const help = top('q', '소개 다시 보기', '', 812, '?'), list = top('l', '차례(어른용 표)', LIST, 920, '차례'), more_ = top('m', '더 보기', DOTS, 1084, '더 보기');
  const big = mk('button', 'todaybig' + (T.done ? ' done' : ''), 612, 616, `<span class="ic">${F.ICON.play}</span><em>${T.done ? '한 번 더' : '오늘의 놀이'}</em>`);
  const strip = mk('div', 'hstrip', 640, 703, `<span>오늘 한 놀이</span>${Array.from({ length: T.of }, (_, i) => `<i class="${i < T.n ? 'on' : ''}"></i>`).join('')}`); strip.setAttribute('aria-label', `오늘 한 놀이 ${T.of} 가운데 ${T.n}`);
  const say = (s) => { F.stage.querySelectorAll('.hsay').forEach((e) => e.remove()); if (!s) return null; mk('div', 'hsay', 1010, 616, s); return F.say(s); };
  // 처음 왔거나(동의 전이면 올 때마다) 소개를 다시 볼 때
  const welcome = async (again) => { const w = await intro(t, { again }); if (w === 'map') return go('map/'); seat(FRONT); await point(); return ''; };
  const point = async () => { F.expect(big); say(UI.mapPoint); const [x, y] = [470, 616]; J.dog.flip = 1; await J.show('wave', .16, 0, t); big.classList.add('here'); F.nudge(x + 60, y + 8); await J.wait(1.6, t); J.setSprite('sit0', .18); J.calm(); };
  // 오늘 막 마친 놀이가 있으면: 떠난 자리에서 그 방으로 걸어가고 불이 반짝한다
  seat(at(back ? S.seenLast(d) : st.lastArea));
  if (S.introDue() && !window.__introShut) { if (await welcome(false) !== '') return; window.__introShut = true; } else if (back) {
    const b = room(back.area); b.classList.add('flash'); F.sfx('spark'); const [x, y] = ROOM[back.area].dog; await walk(ROOM[back.area].dog, t); J.sparks(x - 30, y - 90); J.sparks(x + 40, y - 80); await J.show('laugh', .12, 0, t); S.markSeen(d, back); await J.wait(.9, t); J.setSprite('sit0', .18); b.classList.remove('flash');
    if (T.n >= T.of && !T.done) return go('day/'); say(UI.mapMore);
  } else say(T.done ? UI.mapDone : T.n ? UI.mapMore : UI.mapHello);
  let busy = false; (async () => { for (;;) { await J.wait(9, t); if (busy) continue; await J.show(['wink', 'laugh', 'wave'][Math.floor(Math.random() * 3)], .14, 0, t); await J.wait(1.2, t); if (!busy) J.setSprite('sit0', .18); } })().catch(() => {});
  for (;;) {
    F.expect(big); const e = await F.tapIdle([big, ...B, help, list, more_], t, 10, () => say(T.done ? UI.mapDone : UI.mapPoint)); say(''); busy = true; big.classList.remove('here');
    if (e === help) { if (await welcome(true) !== '') return; } else if (e === list) return go('map/'); else if (e === more_) { const p = await more(t); if (p) return go(...[p].flat()); }
    else if (e === big) { e.classList.add('pressed'); await J.wait(.15, t); if (needAge()) await askAge(t); return go('day/'); }
    else { const r = R.find((x) => x.id === e.dataset.room); if (!r.m) { say(UI.roomShut); await shake(t); } else { F.say(r.name); if (await road(t, r)) { if (needAge()) await askAge(t); return leave(doorOf(r.id)); } } }
    busy = false;
  }
}
