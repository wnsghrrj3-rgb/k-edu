// 케이키즈 — 화면 길잡이. 모든 화면은 같은 문서 안에서 바꿔 끼운다(무대와 조림이가 그대로 남고, 한 번 열린 소리가 닫히지 않는다). 주소는 화면마다 따로 있다.
// 바로 그 주소로 들어오면 소리를 열기 위해 한 번 누르게 한다(브라우저는 누르기 전에는 소리를 막는다).
import * as F from './play/frame.js?v=2';
import { Place } from './place/place.js?v=1';
import { hub } from './hub.js?v=1';
import { OLD } from './play/old.js?v=1';
import { play } from './play/methods/index.js?v=1';

const BASE = new URL('./', import.meta.url), HOME = new URL('../', BASE).pathname;
export const GAMES = Object.values(OLD).map((g) => ({ ...g, path: `play/${g.id}/` }));
const Q = () => new URLSearchParams(location.search);
// 확인용 꼬리(speed · nogl · day · w)는 화면이 바뀌어도 따라다닌다
const keep = () => location.search.split(/[?&]/).filter((x) => /^(speed|nogl|day|w)\b/.test(x)).join('&');
export function go(path = '', q = '') { const k = [q, keep()].filter(Boolean).join('&'); history.pushState({}, '', (path ? BASE.pathname + path : HOME) + (k ? '?' + k : '')); show(); }
const W = () => Q().get('w') || undefined;
const SCREENS = [
  ['lab/', '놀이 방법 견본판', async (t) => (await import('./lab/lab.js?v=1')).lab(t, { m: Q().get('m'), weather: W(), go })],
  ['town/', '동네 지도', async (t) => (await import('./town/town.js?v=1')).town(t, { at: Q().get('at'), weather: W() })],
];
async function playOld(g, t) {
  F.clearUI(); Place.show(g.place, { weather: W() }); await play(g, t, { finale: false }); await F.bread(t); const sv = F.load(); sv.done = { ...sv.done, [g.id]: true }; F.save(sv); if (await F.end(t) === 'stop') return go(); const done = F.load().done, i = GAMES.indexOf(g);
  go((GAMES.slice(i + 1).concat(GAMES.slice(0, i)).find((x) => !done[x.id]) || GAMES[(i + 1) % GAMES.length]).path);
}
function show() {
  const p = location.pathname.slice(BASE.pathname.length), g = GAMES.find((x) => p.startsWith(x.path)), s = SCREENS.find((x) => p.startsWith(x[0]));
  const name = g ? g.title : s ? s[1] : ''; document.title = name ? name + ' — 케이키즈' : '케이키즈'; Place.free = false; F.stage.dataset.screen = s ? s[0] : g ? 'play' : 'home';
  F.run(async (t) => { if (g) return playOld(g, t); if (s) return s[2](t); Place.show('door', { weather: W() }); Place.wakeToys(); return hub(t, { games: GAMES, go: (x) => go(x.path) }); });
}
addEventListener('popstate', show);
await F.build({ onHome: () => { if (F.stage.dataset.screen !== 'home') go(); } });
if (F.V.unlocked()) show();
else {      // 소리 열기: 큰 단추 한 번
  const c = document.createElement('div'); c.className = 'startcover'; c.dataset.start = '1';
  c.innerHTML = '<button class="play" aria-label="시작">' + F.ICON.play + '</button>';
  F.stage.append(c);
  c.addEventListener('pointerdown', () => { F.V.unlock(); c.remove(); show(); }, { once: true });
}
