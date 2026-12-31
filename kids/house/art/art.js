// 그림 자리표 — 모든 그림은 이름(자리표)으로 부른다. registry.json 에 file(진짜 그림)이 있으면 그것을, 없으면 코드로 그린 임시 그림을 준다.
//   Art.el('card.apple')  →  <span class="art"><svg …></span> 또는 <img class="art">     Art.html(이름) → 같은 것을 글로
//   Art.has(이름) · Art.isTemp(이름) · Art.names()
//   코드가 늘 그리는 것(뽑지 않는 그림): 'shape.<모양>.<색>' · 'sock.<색>' · 'tile.<색>' · 'paw' — 자리표 목록에 없다
import { CARDS } from './temp/cards.js';
import { BG } from './temp/bg.js';
import { TOYS, PROPS, GIFTS, PAWMARK } from './temp/toys.js';
import { WORDART } from './temp/words.js';
import { TALES, FIGS } from './temp/tales.js';
import { HOUSE, ROOMS, roomSvg } from './temp/house.js';
import { C, P, R } from './temp/kit.js';
const BASE = new URL('./', import.meta.url).href;
let REG = {};
export const ready = fetch(BASE + 'registry.json?v=75', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : {})).then((j) => { REG = j.items || {}; }).catch(() => {});
export const COL = { red: ['#ef4a3e', '#c93529'], yellow: ['#ffd42e', '#e0aa10'], blue: ['#3f86e0', '#2c66b4'], green: ['#4fb556', '#358a3c'], orange: ['#ff9130', '#dc6f10'], pink: ['#ff94bd', '#e0668f'], white: ['#ffffff', '#cfc4b4'], black: ['#3a3a40', '#1c1c20'], purple: ['#a07be0', '#7a55bd'], brown: ['#9a6238', '#744420'], gray: ['#a4abb5', '#7d8590'], sky: ['#8fd6f8', '#5fb4e4'], gold: ['#f2c230', '#c4931a'], silver: ['#d5dbe2', '#a9b3bf'] };
const SHAPE = { diamond: (f, d) => P('M60 6 L104 60 L60 114 L16 60z', f, d, 6), circle: (f, d) => C(60, 60, 46, f, d, 6), triangle: (f, d) => P('M60 12 L110 102 H10z', f, d, 6), square: (f, d) => R(16, 16, 88, 88, 6, f, d, 6), heart: (f, d) => P('M60 106 q-52 -34 -48 -66 q8 -32 48 -8 q40 -24 48 8 q4 32 -48 66z', f, d, 6), star: (f, d) => P('M60 6 l16 33 l37 5 l-27 26 l7 37 l-33 -18 l-33 18 l7 -37 l-27 -26 l37 -5z', f, d, 5) };
const plain = (c) => { const [f, d] = COL[c]; return P('M42 8 h40 v52 q22 14 28 26 q6 22 -18 22 q-24 0 -44 -22 q-8 -10 -6 -28z', f) + P('M92 70 q24 8 22 24 q-2 16 -18 14 q-12 -18 -4 -38z', d) + R(38, 6, 48, 16, 6, d); };
function inner(name) {
  const [g, ...r] = name.split('.'), k = r.join('.');
  if (g === 'card') return CARDS[k] && CARDS[k](); if (g === 'toy') return TOYS[k] && TOYS[k](); if (g === 'prop') return PROPS[k] && PROPS[k](); if (g === 'word') return WORDART[k] && WORDART[k](); if (g === 'gift') return GIFTS[k] && GIFTS[k](); if (g === 'fig') return FIGS[k] && FIGS[k]();
  if (g === 'shape') return SHAPE[r[0]](...COL[r[1] || 'blue']); if (g === 'sock') return plain(r[0]); if (g === 'tile') return R(8, 8, 104, 104, 14, COL[r[0]][0], COL[r[0]][1], 5); if (g === 'paw') return PAWMARK(COL[r[0]] ? COL[r[0]][0] : '#ef6f5a');
  return null;
}
let uid = 0;
const temp = {};
export function tempSvg(name) {
  if (name === 'bg.house') return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${HOUSE()}</svg>`; if (name.startsWith('room.')) return ROOMS[name.slice(5)] ? roomSvg(name.slice(5)) : '';
  if (name.startsWith('bg.')) return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${BG[name.slice(3)]()}</svg>`;
  if (name.startsWith('tale.')) return TALES[name.slice(5)] ? `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMax slice" class="tl" aria-hidden="true">${TALES[name.slice(5)]()}</svg>` : '';
  const s = temp[name] || (temp[name] = inner(name)); if (!s) return '';
  uid++; return `<svg viewBox="0 0 120 120" overflow="visible" aria-hidden="true">${s.replace(/(id="|url\(#)sk/g, `$1u${uid}sk`)}</svg>`;      // 무늬 틀의 이름이 겹치지 않게
}
export const has = (name) => !!REG[name] || name === 'bg.house' || (name.startsWith('room.') && !!ROOMS[name.slice(5)]) || (name.startsWith('bg.') ? !!BG[name.slice(3)] : name.startsWith('tale.') ? !!TALES[name.slice(5)] : !!inner(name));
export const isTemp = (name) => !(REG[name] && REG[name].file);
export const names = () => Object.keys(REG);
export const html = (name, cls = '') => (isTemp(name) ? `<span class="art ${cls}">${tempSvg(name)}</span>` : `<img class="art ${cls}" src="${BASE + REG[name].file}" alt="" draggable="false">`);
export function el(name, cls) { const d = document.createElement('div'); d.innerHTML = html(name, cls); return d.firstChild; }
export const Art = { ready, el, html, has, isTemp, names, tempSvg, COL };
