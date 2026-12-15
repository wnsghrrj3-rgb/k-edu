// 조림이네 집 — 화면 길잡이. 처음 화면(kids/house/)과 놀이 셋(play/count/ · play/hangul-build/ · play/eng-act/)은
// 같은 문서 안에서 바꿔 끼운다(무대와 조림이가 그대로 남고, 한 번 열린 소리가 닫히지 않는다). 주소는 놀이마다 따로 있다.
// 바로 그 주소로 들어오면 소리를 열기 위해 한 번 누르게 한다(브라우저는 누르기 전에는 소리를 막는다).
import * as F from './play/frame.js?v=1';
import { hub } from './hub.js?v=1';

const BASE = new URL('./', import.meta.url);
export const GAMES = [
  { id: 'count', path: 'play/count/', title: '수 세기', sub: '다섯까지', load: () => import('./play/count/count.js?v=1') },
  { id: 'hangul-build', path: 'play/hangul-build/', title: '글자 만들기', sub: '한글', load: () => import('./play/hangul-build/hangul.js?v=1') },
  { id: 'eng-act', path: 'play/eng-act/', title: '조림이, 해 봐!', sub: '영어', load: () => import('./play/eng-act/eng.js?v=1') },
];
const keep = () => location.search.split(/[?&]/).filter((x) => /^(speed|nogl)\b/.test(x)).join('&');
const routeOf = () => { const p = location.pathname.slice(BASE.pathname.length); return GAMES.find((g) => p.startsWith(g.path)) || null; };
export function go(game) {
  const q = keep(); history.pushState({}, '', BASE.pathname + (game ? game.path : '') + (q ? '?' + q : ''));
  show();
}
function show() {
  const g = routeOf();
  document.title = g ? g.title + ' — 조림이네 집' : '조림이네 집';
  F.run(async (t) => {
    if (!g) return hub(t, { games: GAMES, go });
    F.clearUI();
    const mod = await g.load(); F.chk(t);
    await mod.default(t);      // 놀이 하나(끝은 빵과 부비부비)
    const pick = await F.end(g.id, t);
    if (pick === 'stop') return go(null);
    const done = F.load().done, i = GAMES.indexOf(g);
    const next = GAMES.slice(i + 1).concat(GAMES.slice(0, i)).find((x) => !done[x.id]) || GAMES[(i + 1) % GAMES.length];
    go(next);
  });
}
addEventListener('popstate', show);
await F.build({ onHome: () => (routeOf() ? go(null) : (location.href = new URL('../', BASE).href)) });
if (F.V.unlocked()) show();
else {      // 소리 열기: 큰 단추 한 번
  const c = document.createElement('div'); c.className = 'startcover'; c.dataset.start = '1';
  c.innerHTML = '<button class="play" aria-label="시작">' + F.ICON.play + '</button>';
  F.stage.append(c);
  c.addEventListener('pointerdown', () => { F.V.unlock(); c.remove(); show(); }, { once: true });
}
