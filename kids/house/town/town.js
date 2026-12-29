// 동네 지도 — 열한 곳. 열린 곳만 켜진다. 누르면 그곳에 가서 눌러 보며 논다(놀이 없음, 틀림 없음).
import * as F from '../play/frame.js?v=75';
import { PLACES, ORDER, Place } from '../place/place.js?v=75';
import { UI } from '../voice/ui.js?v=75';
const { J, mk, Art } = F;
const AT = { living: [130, 262], kitchen: [334, 262], room: [538, 262], bookroom: [742, 262], bath: [232, 462], door: [436, 462], yard: [640, 462], walk: [962, 262], bakery: [1170, 262], park: [962, 462], market: [1170, 462] };
const LAND = `<svg class="townbg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><rect width="1280" height="720" fill="#bfe6ff"/><path d="M0 300 Q320 230 640 290 T1280 270 V720 H0z" fill="#b8e4a2"/><path d="M0 430 Q400 390 760 440 T1280 410 V720 H0z" fill="#98d584"/><path d="M14 172 L436 92 L858 172z" fill="#e8806a"/><rect x="18" y="166" width="836" height="404" rx="22" fill="#fff1d6"/><rect x="18" y="166" width="836" height="404" rx="22" fill="none" stroke="#e8c796" stroke-width="8"/><path d="M700 628 Q880 650 962 540 M962 360 V380 M1056 262 H1076 M1056 462 H1076 M436 570 Q560 670 720 624" stroke="#f4e2b6" stroke-width="34" fill="none" stroke-linecap="round"/></svg>`;
export const MAP = '<svg viewBox="0 0 24 24"><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z" fill="#8fd07a"/><path d="M9 4v13.5M15 6.5V20" stroke="#fff" stroke-width="1.6"/><path d="M6 14q3-5 6-2t6-3" stroke="#ef6f5a" stroke-width="1.8" fill="none" stroke-dasharray="2.4 1.8"/></svg>';
const hint = (h) => (h ? `<span class="hintg">${Art.html(h)}</span>` : '');
// 지도를 펼치고 한 곳을 누를 때까지. open 만 켜지고, isNew 는 폴짝거린다. only 이면 새 곳만 누를 수 있다
export async function pickPlace(t, { open = ORDER, isNew = [], say = UI.townPick, hint: h, only } = {}) {
  F.clearUI(); Place.sleepToys(); J.dog.x = -300; J.dog.y = 640;
  const bg = mk('div', 'townland', 640, 360, LAND); bg.style.cssText = 'left:0;top:0;width:100%;height:100%;transform:none;z-index:780;pointer-events:none';
  const spots = ORDER.map((k) => { const on = open.includes(k), b = mk('button', 'spot' + (on ? '' : ' shut') + (isNew.includes(k) ? ' new' : ''), ...AT[k], `<span class="th">${Art.html('bg.' + k)}</span>${on ? PLACES[k].name : '아직'}`); b.dataset.spot = k; return b; }); if (h) mk('div', 'hintw', 1190, 60, hint(h)).style.zIndex = 960;
  F.guide(say); F.say(say); const list = spots.filter((b) => !b.classList.contains('shut') && (!only || isNew.includes(b.dataset.spot))); F.expect(isNew.length ? list.filter((b) => b.classList.contains('new')) : list);
  const e = await F.tapIdle(list, t, 8, () => F.say(say)); return e.dataset.spot;
}
// 새 곳이 열린 날: 지도에 그곳이 켜지고, 누르면 다음으로
export async function newPlace(t, k, open) { await pickPlace(t, { open, isNew: [k], only: true, say: UI.placeNew(PLACES[k].name) }); F.sfx('spark'); J.sparks(...AT[k]); await J.wait(.6, t); F.clearUI(); }
export async function town(t, { open = ORDER, isNew = [], onVisit, weather, at, go } = {}) {
  const pick = at && open.includes(at) ? at : await pickPlace(t, { open, isNew });
  onVisit && onVisit(pick); if (pick === 'bookroom' && go) return go('bookroom/');
  F.clearUI(); J.dog.x = -300; Place.show(pick, weather ? { weather } : {}); Place.free = true; Place.wakeToys();
  F.corner(MAP, '동네 지도', () => { Place.free = false; F.run((t2) => town(t2, { open, isNew: isNew.filter((x) => x !== pick), onVisit, weather, go })); });
  F.guide(PLACES[pick].name); F.say(PLACES[pick].name);
  await J.place(640, 610, t); await J.wait(1.2, t); await F.V.idle(); F.guide(UI.townTouch); F.say(UI.townTouch); await J.wait(3, t); await F.V.idle(); F.guide('');
  for (;;) { await J.wait(9, t); await [() => J.show('wave', .16, 0, t), () => J.show('wink', .12, .08, t), () => J.show('laugh', .12, 0, t)][Math.floor(Math.random() * 3)](); await J.wait(1.3, t); J.setSprite('sit0', .18); }
}
