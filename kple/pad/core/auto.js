/* 모둠 놀이판 「스스로 두는 손」 — 시험(도구)과 「혼자 연습」의 상대. 화면 없이도 돈다(node 에서 그대로 쓴다).
 *   rng(seed) → 0~1 을 내는 함수(같은 씨앗이면 같은 판) · seedOf(주소) → ?seed= 값
 *   createHand('easy' | 'normal' | { every, miss, jitter }, rnd) → 손. hand.due(t) 가 참이면 hand.pick(문제) 로 낼 값을 받는다(맞는 값 또는 틀린 보기). */
export function rng(seed = 1){ let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function seedOf(search = (typeof location !== 'undefined' ? location.search : '')){ const v = new URLSearchParams(search).get('seed'); return v == null ? null : (parseInt(v, 10) || 1); }
export const LEVELS = {
  easy:   { every: 6,   miss: .2, jitter: .35 },    // 쉬움: 6초에 한 번 · 다섯 번에 한 번 틀림
  normal: { every: 3.5, miss: 0,  jitter: .35 },    // 보통: 3.5초에 한 번
  test:   { every: 3.5, miss: .1, jitter: .5 },    // 시험용(치우침 시험): 사람처럼 들쭉날쭉 · 열에 한 번 틀림
  slow:   { every: 5.25, miss: .1, jitter: .5 } };  // 시험용: 1.5배 느린 손
export function createHand(level = 'normal', rnd = Math.random){
  const L = typeof level === 'string' ? LEVELS[level] || LEVELS.normal : { jitter: .35, miss: 0, ...level }; let next = 0;
  const gap = () => L.every * (1 - L.jitter + rnd() * L.jitter * 2);
  return { level: L, reset(t = 0){ next = t + gap(); }, due(t){ return t >= next; }, wait(t, extra = 0){ next = Math.max(next, t + extra); },
    /** 낼 값. q = { ans, opts } */ pick(q, t){ next = t + gap(); if (rnd() < L.miss) { const wrong = q.opts.filter(v => v !== q.ans); return wrong[Math.floor(rnd() * wrong.length)]; } return q.ans; } }; }
