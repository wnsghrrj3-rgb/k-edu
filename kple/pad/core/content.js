/* 모둠 놀이판 문제 — 맛보기의 내용 팩(kmotion/taste/packs.js)을 그대로 받아 넘기는 얇은 층(설계 11장).
 * 문제 모양: { q: '8 + 5', ans: 13, opts: [12, 13, 14] } (보기 셋 · 정답이 그 안에 한 번). 편마다 학기를 따로 고른다.
 * 같은 식이 한 판에 두 번 나오지 않는다(deck.next) · 번개 문제는 양쪽에 같은 식(deck 하나를 같이 쓴다).
 * 3학년부터(케이플 덱)는 묶음 2. 맛보기 쪽이 바뀌면 tests/content.test.mjs 가 바로 걸린다. */
import { makePack, TERMS } from '../../../kmotion/taste/packs.js';
export { TERMS };
export const DEFAULT_TERM = '1-2', LIMIT = { Q: 20, OPT: 6 };
export const termOk = id => TERMS.some(t => t.id === id);
export const labelOf = id => (TERMS.find(t => t.id === id) || TERMS[1]).label;
/** 모양 검사 → 어긋난 까닭(글) 또는 '' */
export function shapeError(x){ if (!x || typeof x.q !== 'string' || !x.q.trim()) return '식이 없음'; if (x.q.length > LIMIT.Q) return '식이 20자를 넘음'; if (!Number.isFinite(x.ans)) return '답이 수가 아님';
  if (!Array.isArray(x.opts) || x.opts.length !== 3) return '보기가 셋이 아님'; if (new Set(x.opts).size !== 3) return '보기가 겹침'; if (x.opts.filter(v => v === x.ans).length !== 1) return '정답이 보기에 한 번 있지 않음';
  if (x.opts.some(v => !Number.isFinite(v) || v < 0 || String(v).length > LIMIT.OPT)) return '보기가 수가 아니거나 김'; return ''; }
/** 한 판의 문제 줄. next() 는 이 판에 안 나온 식만 준다. */
export function makeDeck(term = DEFAULT_TERM, rnd = Math.random){ const id = termOk(term) ? term : DEFAULT_TERM, pack = makePack(id, rnd), used = new Set();
  return { term: id, label: labelOf(id), used, reset(){ used.clear(); },
    next(){ let x = null; for (let i = 0; i < 60; i++) { x = pack.pick(); if (!shapeError(x) && !used.has(x.q)) break; if (i === 40) used.clear(); } used.add(x.q); return { q: x.q, ans: x.ans, opts: x.opts.slice() }; } }; }
/** 주소의 ?l=1-1&r=1-2 → [왼쪽 학기, 오른쪽 학기] (없으면 기본) */
export function termsOf(search = (typeof location !== 'undefined' ? location.search : '')){ const q = new URLSearchParams(search), pick = k => termOk(q.get(k)) ? q.get(k) : DEFAULT_TERM; return [pick('l'), pick('r')]; }
/** 식과 답을 한 줄로(끝 화면의 「가장 오래 걸린 식」): '7 + 5' · 12 → '7 + 5 = 12' ,  '3 + □ = 10' · 7 → '3 + 7 = 10' */
export const solved = (q, ans) => q.includes('□') ? q.replace('□', ans) : `${q} = ${ans}`;
