// 함께 쓰는 작은 것들: 요소 만들기 · 카드 · 그림 자리 · 꾹 누르기 · 고르는 판
import { ART_KEYS } from './data.js';

export const $ = (s, el = document) => el.querySelector(s);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }

// 그림 두 벌(cards/have.json = { made: [...], raw: [...] } — tools/have.mjs 가 만든다). 화면에는 늘 한 벌만 보인다(한 벌 규칙).
//   made = 스스로 찍은 입체 그림(cards/made/<열쇠>.webp) · raw = 넣어 준 그림(cards/<열쇠>.webp)
//   raw 가 말해요 스무 장을 모두 채우면 raw 벌, 그전에는 made 벌. 보이는 벌에 없는 열쇠는 다른 벌의 것, 그것도 없으면 글자 카드.
const TALK_KEYS = ART_KEYS.slice(0, 20);
let art = { made: new Set(), raw: new Set() }, shown = 'made', choice = null;
const full = (set) => TALK_KEYS.every((k) => art[set].has(k));
const settle = () => { shown = full('raw') ? (full('made') && choice === 'made' ? 'made' : 'raw') : 'made'; };
export async function loadArt() {
  try {
    const r = await fetch(new URL('../cards/have.json', import.meta.url));
    if (r.ok) { let j = await r.json(); if (Array.isArray(j)) j = { made: [], raw: j }; for (const k of ['made', 'raw']) art[k] = new Set((j[k] || []).filter((x) => ART_KEYS.includes(x))); }
  } catch {}
  settle();
  return art;
}
// 두 벌이 모두 스무 장을 채웠을 때만 차림에서 고를 수 있다
export const artSets = () => ({ both: full('made') && full('raw'), shown });
export function chooseArt(v) { choice = v === 'made' || v === 'raw' ? v : null; settle(); }
const artUrl = (set, key) => new URL(set === 'made' ? `../cards/made/${key}.webp` : `../cards/${key}.webp`, import.meta.url).href;
export const artOf = (key) => { const other = shown === 'made' ? 'raw' : 'made'; return art[shown].has(key) ? artUrl(shown, key) : art[other].has(key) ? artUrl(other, key) : null; };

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
