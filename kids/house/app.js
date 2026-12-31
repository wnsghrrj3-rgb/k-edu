// 케이키즈 — 화면 길잡이. 모든 화면은 같은 문서 안에서 바꿔 끼운다(무대와 조림이가 그대로 남고, 한 번 열린 소리가 닫히지 않는다). 주소는 화면마다 따로 있다.
// 바로 그 주소로 들어오면 소리를 열기 위해 한 번 누르게 한다(브라우저는 누르기 전에는 소리를 막는다).
import * as F from './play/frame.js?v=75';
import { Place } from './place/place.js?v=75';
import { OLD } from './play/old.js?v=75';
import { play } from './play/methods/index.js?v=75';
import * as S from './store.js?v=75';
import * as K from './course/course.js?v=75';
import { UI } from './voice/ui.js?v=75';
import { INK } from './play/methods/strokes.js?v=75';
import { home } from './day/home.js?v=75';
import { headBand } from './day/band.js?v=75';
import { clearHeader } from './areas/api.js?v=75';
import { weatherOf } from './day/parts.js?v=75';

const BASE = new URL('./', import.meta.url), HOME = new URL('../', BASE).pathname;
export const GAMES = Object.values(OLD).map((g) => ({ ...g, path: `play/${g.id}/` }));
const Q = () => new URLSearchParams(location.search), get = (k) => Q().get(k) || undefined;
// 확인용 꼬리(speed · nogl · day · w)는 화면이 바뀌어도 따라다닌다
const keep = () => location.search.split(/[?&]/).filter((x) => /^(speed|nogl|day|w)\b/.test(x)).join('&');
export function go(path = '', q = '') { const k = [q, keep()].filter(Boolean).join('&'); history.pushState({}, '', (path ? BASE.pathname + path : HOME) + (k ? '?' + k : '')); show(); }
const W = () => get('w'), col = () => import('./collect/collect.js?v=75');
const SCREENS = [
  ['lab/words/', '낱말 모두 듣기', async (t) => (await import('./words/words.js?v=75')).labWords(t)],
  ['words/board/', '눌러 보는 그림판', async (t) => (await import('./words/words.js?v=75')).board(t, { p: get('p'), go })],
  ['words/', '낱말 책', async (t) => (await import('./words/words.js?v=75')).words(t, { go })],
  ['tales/', '옛이야기 책장', async (t) => { await headBand(t, 'tales', { quiet: !get('b') }); return (await import('./tales/tales.js?v=75')).tales(t, { b: get('b'), lang: get('lang'), l: get('l'), go }); }],
  ['lab/tales/', '옛이야기 모두 보기', async (t) => (await import('./tales/tales.js?v=75')).labTales(t)],
  ['letters/book/', '글자 공책', async (t) => (await import('./letters/letters.js?v=75')).book(t, { go })],
  ['letters/', '글자 방', async (t) => { await headBand(t, 'letters', { quiet: !get('c') }); return (await import('./letters/letters.js?v=75')).letters(t, { c: get('c'), plan: get('plan'), go }); }],
  ['voice/pick/letters/', '글자 소리 듣기', async (t) => (await import('./letters/letters.js?v=75')).pickLetters(t)],
  ['lab/strokes/', '획 차례 모두 보기', async (t) => (await import('./letters/letters.js?v=75')).labStrokes(t)],
  ['lab/', '놀이 방법 견본판', async (t) => (await import('./lab/lab.js?v=75')).lab(t, { m: get('m'), weather: W(), go })],
  ['town/', '동네 지도', async (t) => { const st = S.get(), n = st.setup ? st.n : 1; return (await import('./town/town.js?v=75')).town(t, { go, at: get('at'), weather: W() || weatherOf(n), open: get('at') ? undefined : S.ORDER.filter((k) => S.isPlaceOpen(k, n)) }); }],
  ['day/', '오늘의 놀이', async (t) => (await import('./day/day.js?v=75')).day(t, { go, way: get('way') })],
  ['box/', '놀이 상자', async (t) => (await col()).box(t, { go })],
  ['stickers/', '스티커 책', async (t) => (await col()).stickers(t, { go })],
  ['bookroom/', '책방', async (t) => (await import('./bookroom/bookroom.js?v=75')).bookroom(t, { go })],
  ['books/', '조림이 그림책', async (t) => (await col()).books(t, { no: get('no'), go })],
  ['basket/', '빵 바구니', async (t) => (await col()).basket(t, { go })],
  ['map/', '차례', async (t) => (await import('./map/map.js?v=75')).map(t, { go })],
  ['parent/', '부모 화면', async (t) => (await import('./parent/parent.js?v=75')).parent(t, { go })],
];
// 놀이 끝의 두 단추(다시 하기 화면에서 쓴다)
async function playOld(g, t) {
  F.clearUI(); F.V.preload('common', g.id); Place.show(g.place, { weather: W() || 'sunny' }); await play(g, t, { finale: false }); await F.bread(t); const sv = F.load(); sv.done = { ...sv.done, [g.id]: true }; F.save(); if (await F.end(t) === 'stop') return go(); const done = F.load().done, i = GAMES.indexOf(g);
  go((GAMES.slice(i + 1).concat(GAMES.slice(0, i)).find((x) => !done[x.id]) || GAMES[(i + 1) % GAMES.length]).path);
}
// 다시 하는 놀이 하나(놀이 상자 · 확인용 주소 play/?c=칸번호, b=1 이면 둘째 방법). 길은 나아가지 않고 「다시 한 놀이」로만 남는다
async function again(t, id) {
  const st = S.get(), c = K.cell(id), second = get('b') === '1', places = c.places.filter((p) => S.isPlaceOpen(p, st.setup ? st.n : 99)), g = K.gameOf({ id, second, place: get('at') || places[0] || 'living' }, st); F.clearUI(); Place.show(g.place, { weather: W() || 'sunny' }); window.__cell = null; await headBand(t, id);
  const r = await play(g, t, { first: false }); window.__cell = { id, ...r }; clearHeader(); st.replays.push({ id, n: st.n }); st.replays = st.replays.slice(-60); S.save(); go(await F.end(t, UI.againEnd) === 'stop' ? '' : 'box/');
}
function show() {
  const p = location.pathname.slice(BASE.pathname.length), g = GAMES.find((x) => p.startsWith(x.path)), s = SCREENS.find((x) => p.startsWith(x[0])), c = p === 'play/' && K.cell(get('c')) ? get('c') : '';
  const name = g ? g.title : c ? K.cell(c).name : s ? s[1] : ''; document.title = name ? name + ' — 케이키즈' : '케이키즈'; Place.free = false; F.J.dog.fix = 0; clearHeader(); document.querySelectorAll('.amap').forEach((e) => e.remove()); F.stage.classList.remove('telling'); F.stage.dataset.screen = s ? s[0] : g || c ? 'play' : 'home'; Place.setGifts(S.giftMap());
  F.run(async (t) => { if (g) return playOld(g, t); if (c) return again(t, c); if (s) return s[2](t); return home(t, { go }); });
}
addEventListener('popstate', show);
await Promise.all([F.build({ onHome: () => { if (F.stage.dataset.screen !== 'home') go(); } }), K.load()]);
F.V.setVolume(S.get().vol); if (S.get().consent) await (await import('./voice/family.js?v=75')).open(); INK.save = (g, L) => { if (S.get().setup) S.saveInk(g, L); };
if (F.V.unlocked() || /\/house\/map\//.test(location.pathname)) show();      // 차례는 어른의 글 화면이라 소리를 열지 않아도 된다
else {      // 소리 열기: 큰 단추 한 번
  const c = document.createElement('div'); c.className = 'startcover'; c.dataset.start = '1';
  c.innerHTML = '<button class="play" aria-label="시작">' + F.ICON.play + '</button>';
  F.stage.append(c);
  c.addEventListener('pointerdown', () => { F.V.unlock(); c.remove(); show(); }, { once: true });
}
