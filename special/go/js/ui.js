// 함께 쓰는 작은 것들: 요소 만들기 · 카드 · 그림 자리 · 꾹 누르기 · 고르는 판
import { ART_KEYS } from './data.js';

export const $ = (s, el = document) => el.querySelector(s);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }

// 그림이 들어온 카드(cards/have.json — tools/cards_in.mjs 가 만든다). 없는 열쇠는 글자 카드
let have = new Set();
export async function loadArt() {
  try { const r = await fetch(new URL('../cards/have.json', import.meta.url)); if (r.ok) have = new Set((await r.json()).filter((k) => ART_KEYS.includes(k))); } catch {}
  return have;
}
export const artOf = (key) => (have.has(key) ? new URL(`../cards/${key}.webp`, import.meta.url).href : null);

// 글자 크기를 정할 숫자: --l 가장 긴 덩이의 글자 수 · --n 줄 수(띄어쓰기에서 줄을 바꾼다)
export function fit(w) { const parts = String(w).split(' '); return `--l:${Math.max(2, ...parts.map((p) => p.length))};--n:${parts.length}`; }

// 카드 하나. img 가 있으면 그림 + 아래 낱말, 없으면 글자 카드
export function cardEl({ key, w, g, img }, extra = '') {
  const src = img || artOf(key);
  return h(`<button class="card ${src ? 'art' : 'text'} g-${g}" data-key="${esc(key)}" style="${fit(w)}" ${extra}>
    ${src ? `<img class="pic" src="${esc(src)}" alt="" draggable="false">` : ''}<span class="w">${esc(w)}</span></button>`);
}

// 꾹 누르기: ms 동안 누르고 있어야 열린다(아이 손에 안 열리게). 손을 떼거나 밀면 취소
export function holdable(el, fn, ms = 1000) {
  el.classList.add('hold'); el.style.setProperty('--hold', ms + 'ms');
  if (!el.querySelector('.fill')) el.prepend(h('<span class="fill"></span>'));
  let t = null, x0 = 0, y0 = 0;
  const off = () => { clearTimeout(t); t = null; el.classList.remove('down'); };
  el.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; el.classList.add('down'); clearTimeout(t); t = setTimeout(() => { off(); fn(); }, ms); });
  el.addEventListener('pointermove', (e) => { if (t && Math.hypot(e.clientX - x0, e.clientY - y0) > 24) off(); });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(ev, off);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('click', (e) => e.preventDefault());
  return el;
}

// 아래에서 올라오는 판. body = 요소. 닫으면 onClose
export const sheet = {
  open(title, body, onClose) {
    const s = $('#sheet'); s.innerHTML = ''; const box = h(`<div class="box" role="dialog" aria-label="${esc(title)}"><h3>${esc(title)}</h3></div>`);
    box.append(body); box.append(h('<button class="btn ghost wide" data-close style="margin-top:12px">닫기</button>'));
    s.append(box); s.classList.add('on'); this._close = onClose;
    s.onclick = (e) => { if (e.target === s || e.target.closest('[data-close]')) this.close(); };
  },
  close() { const s = $('#sheet'); s.classList.remove('on'); s.innerHTML = ''; const f = this._close; this._close = null; f?.(); },
};

// 화면 꺼짐 막기(기다려요 · 찾아요 · 미리 봐요). 되면 true
let lock = null;
export async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator) { if (!lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } return true; }
    if (!on && lock) { await lock.release(); lock = null; }
  } catch {}
  return !!lock;
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && window.__go?.awake) keepAwake(true); });
