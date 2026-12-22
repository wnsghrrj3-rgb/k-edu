// 동네 지도 — 열 곳. 열린 곳만 켜진다. 누르면 그곳에 가서 눌러 보며 논다(놀이 없음, 틀림 없음).
import * as F from '../play/frame.js?v=2';
import { PLACES, ORDER, Place } from '../place/place.js?v=1';
import { UI } from '../voice/ui.js?v=1';
const { J, mk, Art } = F;
const AT = { living: [150, 262], kitchen: [386, 262], room: [622, 262], bath: [150, 470], door: [386, 470], yard: [622, 470], walk: [900, 262], bakery: [1136, 262], park: [900, 470], market: [1136, 470] };
const LAND = `<svg class="townbg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><rect width="1280" height="720" fill="#bfe6ff"/><path d="M0 300 Q320 230 640 290 T1280 270 V720 H0z" fill="#b8e4a2"/><path d="M0 430 Q400 390 760 440 T1280 410 V720 H0z" fill="#98d584"/><path d="M34 172 L386 96 L738 172z" fill="#e8806a"/><rect x="36" y="166" width="702" height="426" rx="22" fill="#fff1d6"/><rect x="36" y="166" width="702" height="426" rx="22" fill="none" stroke="#e8c796" stroke-width="8"/><path d="M738 610 Q840 640 900 560 M900 380 V400 M1016 262 H1040 M1016 470 H1040 M386 592 Q560 690 760 620" stroke="#f4e2b6" stroke-width="34" fill="none" stroke-linecap="round"/></svg>`;
export const MAP = '<svg viewBox="0 0 24 24"><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z" fill="#8fd07a"/><path d="M9 4v13.5M15 6.5V20" stroke="#fff" stroke-width="1.6"/><path d="M6 14q3-5 6-2t6-3" stroke="#ef6f5a" stroke-width="1.8" fill="none" stroke-dasharray="2.4 1.8"/></svg>';
export async function town(t, { open = ORDER, isNew = [], onVisit, weather, at } = {}) {
  let pick = at && open.includes(at) ? at : null;
  if (!pick) {
    F.clearUI(); Place.sleepToys(); J.dog.x = -300; J.dog.y = 640;
    const bg = mk('div', 'townland', 640, 360, LAND); bg.style.cssText = 'left:0;top:0;width:100%;height:100%;transform:none;z-index:780;pointer-events:none';
    const spots = ORDER.map((k) => { const on = open.includes(k), b = mk('button', 'spot' + (on ? '' : ' shut') + (isNew.includes(k) ? ' new' : ''), ...AT[k], `<span class="th">${Art.html('bg.' + k)}</span>${on ? PLACES[k].name : '아직'}`); b.dataset.spot = k; return b; });
    F.guide(UI.townPick); F.say(UI.townPick); const list = spots.filter((b) => !b.classList.contains('shut')); F.expect(isNew.length ? list.filter((b) => b.classList.contains('new')) : list);
    const e = await F.tapIdle(list, t, 8, () => F.say(UI.townPick)); pick = e.dataset.spot;
  }
  onVisit && onVisit(pick);
  F.clearUI(); J.dog.x = -300; Place.show(pick, weather ? { weather } : {}); Place.free = true; Place.wakeToys();
  F.corner(MAP, '동네 지도', () => { Place.free = false; F.run((t2) => town(t2, { open, isNew: isNew.filter((x) => x !== pick), onVisit, weather })); });
  F.guide(PLACES[pick].name); F.say(PLACES[pick].name);
  await J.place(640, 610, t); await J.wait(1.2, t); F.guide(UI.townTouch); F.say(UI.townTouch); await J.wait(3, t); F.guide('');
  for (;;) { await J.wait(9, t); await [() => J.show('wave', .16, 0, t), () => J.show('wink', .12, .08, t), () => J.show('laugh', .12, 0, t)][Math.floor(Math.random() * 3)](); await J.wait(1.3, t); J.setSprite('sit0', .18); }
}
