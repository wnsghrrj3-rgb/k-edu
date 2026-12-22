// 길잡이의 뼈대: 아래 띠 넷(말해요 · 지금-다음 · 미리 봐요 · 더)과 화면 바꾸기.
// 열면 늘 말해요(설계 2장 2). 주소 뒤의 #… 는 열 때 보지 않는다(뒤로 가기만 쓴다). ?to=safe 만은 안전 화면을 바로 연다(멈춰요 놀이에서 오는 길).
import { $, h, loadArt, chooseArt, keepAwake } from './ui.js';
import { voice } from './voice.js';
import { store } from './store.js';

const T = (window.__go = window.__go || {});
const ICON = {
  talk: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  next: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="7" rx="2"/><rect x="4" y="14" width="16" height="7" rx="2"/></svg>',
  look: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 9l5 3-5 3z"/></svg>',
  more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></svg>',
};
const TABS = [['talk', '말해요'], ['next', '지금-다음'], ['look', '미리 봐요'], ['more', '더']];
// 화면 → [모듈, 아래 띠에서 밝힐 칸, 화면 꺼짐 막기]
const SCREENS = {
  talk: ['./talk.js', 'talk'],
  body: ['./body.js', 'talk'],
  doctor: ['./body.js', 'talk'],
  next: ['./next.js', 'next', true],
  look: ['./look.js', 'look', true],
  more: ['./more.js', 'more'],
  set: ['./settings.js', 'more'],
  wait: ['./wait.js', 'more', true],
  safe: ['./safe.js', 'more'],
  contact: ['./safe.js', 'more'],
  find: ['./find.js', 'more', true],
  breathe: ['./breathe.js', 'more', true],
  first: ['./first.js', 'more'],
  tips: ['./first.js', 'more'],
  apps: ['./first.js', 'more'],
};
let cur = null, curName = '';

export async function go(name, arg, { push = true } = {}) {
  const S = SCREENS[name] || SCREENS.talk; if (!SCREENS[name]) name = 'talk';
  voice.stop();
  try { cur?.unmount?.(); } catch {}
  const view = $('#view'); view.innerHTML = '';
  const el = h(`<section class="screen" data-screen="${name}"></section>`); view.append(el);
  for (const b of $('#bar').children) { if (b.dataset.go === S[1]) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }
  T.awake = !!S[2]; keepAwake(T.awake);
  let mod; try { mod = await import(S[0]); } catch (e) { console.error(e); el.append(h('<p class="soon">아직 만드는 중이에요</p>')); cur = null; curName = name; return; }
  cur = mod.screen(name); curName = name;
  await cur.mount(el, arg);
  if (push) history.pushState({ name, arg: arg ?? null }, '', '#' + name); else history.replaceState({ name, arg: arg ?? null }, '', '#' + name);
}
addEventListener('popstate', (e) => { const s = e.state; go(s?.name || 'talk', s?.arg ?? undefined, { push: false }); });
T.go = go;
T.state = () => ({ screen: curName, ...(cur?.state?.() || {}), keep: store.keep() });

async function start() {
  const bar = $('#bar');
  for (const [k, w] of TABS) { const b = h(`<button data-go="${k}" aria-label="${w}">${ICON[k]}<span>${w}</span></button>`); b.onclick = () => go(k); bar.append(b); }
  const v = voice.init();
  await loadArt(); chooseArt(store.get().artSet);
  await go('talk', undefined, { push: false });
  if (new URLSearchParams(location.search).get('to') === 'safe') await go('safe');      // 멈춰요 놀이의 끝 화면에서 온 길(안전 화면을 바로 연다)
  await v;
  T.ready = performance.now();
  document.body.classList.add('ready');
  // 한 번 열면 인터넷 없이도(설계 13장)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register(new URL('../sw.js', import.meta.url)).then(() => (T.sw = true)).catch(() => (T.sw = false));
}
start();
