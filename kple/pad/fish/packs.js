/* 통통 물고기 조건(팻말) — 학기마다 「맞는 수 · 안 맞는 수」를 가르는 조건(설계 「놀이 2」 3장). 화면 없이 돈다(node 에서도 그대로).
 * 조건의 말은 그 학기 자기주도 수학 차시에 나오는 말만 쓴다(2026-12-29 에 차시 파일을 열어 확인):
 *   1-1  「5보다 큰 수」(1단원 9까지의 수) · 「모으면」(3단원 모으기와 가르기)
 *   1-2  「짝수」「홀수」(1단원, 20까지) · 10이 되는 더하기 「6 + □ = 10」(2단원) · 「8 + 5」(4단원 받아올림) · 「50보다 큰 수」(1단원)
 *   2-1  「5씩 묶어 센 수」(6단원 곱셈) · 세 자리 수 「450보다 큰 수 · 작은 수」(1단원). 설계의 「30보다 크고 50보다 작은 수」는 팻말에 큰 글자로 안 들어가 뺐다
 *   2-2  「3단 곱셈구구」(2단원 — 그 단에 있는 수. 팻말에 큰 글자로 들어가게 줄였다) · 「3 × 4」
 * 조건 하나: { id, sign() → [{ n: '5' } | { w: '보다 큰 수' }](n = 크게 쓰는 수 · w = 말), test(수) → 맞나, gen(맞게?, rnd, 피할 수들) → 수, turn(rnd)(팻말의 수를 바꾼다 · 없으면 안 바뀜), every(바뀌는 초) }
 * 토씨는 받침에 맞게(「6과」「4와」). 맛보기의 packs.js 는 고치지 않는다. */
export const TERM_IDS = ['1-1', '1-2', '2-1', '2-2'];
const bat = n => [0, 1, 3, 6, 7, 8].includes(Math.abs(n) % 10);                  // 수를 읽었을 때 받침이 있나
const wa = n => (bat(n) ? '과' : '와'), R = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1)), one = (rnd, arr) => arr[Math.floor(rnd() * arr.length)];
/** 맞는(또는 안 맞는) 수를 후보에서 하나 — 지금 떠 있는 수(avoid)는 피한다 */
function from(rnd, cands, ok, avoid){ const pool = cands.filter(ok), fresh = pool.filter(v => !avoid || !avoid.includes(v)), use = fresh.length ? fresh : pool; return use[Math.floor(rnd() * use.length)]; }
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
function simple(id, sign, test, cands){ return { id, every: 0, sign: () => sign, test, cands: () => cands, gen: (match, rnd, avoid) => from(rnd, cands, v => test(v) === match, avoid) }; }

const MAKE = {
  '1-1': [
    rnd => { const a = R(rnd, 3, 6); return simple('gt', [{ n: String(a) }, { w: '보다 큰 수' }], v => v > a, range(1, 9)); },
    rnd => { const a = R(rnd, 4, 7); return simple('lt', [{ n: String(a) }, { w: '보다 작은 수' }], v => v < a, range(1, 9)); },
    rnd => { const N = R(rnd, 6, 9); let a = R(rnd, 1, N - 1); const c = { id: 'join', every: 8, sign: () => [{ n: String(a) }, { w: wa(a) + ' 모으면' }, { n: String(N) }], test: v => v === N - a, cands: () => range(1, 9),
        gen: (match, r, avoid) => match ? N - a : from(r, range(1, 9), v => v !== N - a, avoid), turn: r => { let b = a; for (let i = 0; i < 20 && b === a; i++) b = R(r, 1, N - 1); a = b; } }; return c; } ],
  '1-2': [
    () => simple('even', [{ n: '짝수' }], v => v % 2 === 0, range(1, 20)),
    () => simple('odd', [{ n: '홀수' }], v => v % 2 === 1, range(1, 20)),
    rnd => { let a = R(rnd, 1, 9); return { id: 'ten', every: 8, sign: () => [{ n: String(a) }, { op: '+' }, { n: '□' }, { op: '=' }, { n: '10' }], test: v => v === 10 - a, cands: () => range(1, 9),
        gen: (match, r, avoid) => match ? 10 - a : from(r, range(1, 9), v => v !== 10 - a, avoid), turn: r => { let b = a; for (let i = 0; i < 20 && b === a; i++) b = R(r, 1, 9); a = b; } }; },
    rnd => { let a, b; const roll = r => { a = R(r, 5, 9); b = R(r, 11 - a, 9); }; roll(rnd); return { id: 'sum', every: 8, sign: () => [{ n: String(a) }, { op: '+' }, { n: String(b) }, { w: wa(b) + ' 같은 수' }], test: v => v === a + b, cands: () => range(11, 18),
        gen: (match, r, avoid) => match ? a + b : from(r, range(10, 19), v => v !== a + b && Math.abs(v - (a + b)) <= 3, avoid), turn: r => { const s = a + b; for (let i = 0; i < 20 && a + b === s; i++) roll(r); } }; },
    rnd => { const a = one(rnd, [30, 40, 50, 60, 70]); return simple('gt2', [{ n: String(a) }, { w: '보다 큰 수' }], v => v > a, range(a - 14, a + 14)); } ],
  '2-1': [
    () => simple('skip5', [{ n: '5' }, { w: '씩 묶어 센 수' }], v => v % 5 === 0, range(5, 50).filter(v => v % 5 === 0 || v % 5 === 1 || v % 5 === 4 || v % 10 === 2 || v % 10 === 8)),
    rnd => { const a = one(rnd, [250, 350, 450, 550, 650, 750]); return simple('gt3', [{ n: String(a) }, { w: '보다 큰 수' }], v => v > a, range(a - 60, a + 60).filter(v => v % 7 === 0 || v % 10 === 5 || Math.abs(v - a) < 6)); },
    rnd => { const a = one(rnd, [250, 350, 450, 550, 650, 750]); return simple('lt3', [{ n: String(a) }, { w: '보다 작은 수' }], v => v < a, range(a - 60, a + 60).filter(v => v % 7 === 0 || v % 10 === 5 || Math.abs(v - a) < 6)); } ],
  '2-2': [
    ...[2, 5, 3, 6, 4, 8, 7, 9].map(d => () => { const tab = range(1, 9).map(i => d * i), near = [...new Set(tab.flatMap(v => [v - 1, v + 1, v + 2, v - 2]).filter(v => v > 0 && v % d !== 0))]; return simple('dan' + d, [{ n: d + '단' }, { w: '곱셈구구의 값' }], v => v % d === 0 && v <= d * 9 && v >= d, [...tab, ...near]); }),
    rnd => { let a, b; const roll = r => { a = R(r, 2, 9); b = R(r, 2, 9); }; roll(rnd); return { id: 'prod', every: 8, sign: () => [{ n: String(a) }, { op: '×' }, { n: String(b) }, { w: wa(b) + ' 같은 수' }], test: v => v === a * b, cands: () => range(4, 81),
        gen: (match, r, avoid) => match ? a * b : from(r, [...new Set([a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, a * b + 1, a * b - 1, a + b, a * b + 10])].filter(v => v > 0), v => v !== a * b, avoid), turn: r => { const s = a * b; for (let i = 0; i < 20 && a * b === s; i++) roll(r); } }; } ] };
export const termOk = id => TERM_IDS.includes(id);
/** 그 학기의 조건 수 */
export const kinds = term => MAKE[termOk(term) ? term : '1-2'].length;
/** 한 판의 조건. no = 몇째 판(판마다 다른 조건이 오게 차례로 돈다 · 처음은 씨앗이 정한다) */
export function makeCond(term = '1-2', rnd = Math.random, no = 0, first = null){ const list = MAKE[termOk(term) ? term : '1-2'], start = first != null ? first : Math.floor(rnd() * list.length); return list[(start + no) % list.length](rnd); }
/** 그 학기의 조건을 하나씩 다(시험용) */
export const allConds = (term, rnd = Math.random) => MAKE[termOk(term) ? term : '1-2'].map(f => f(rnd));
/** 팻말 글(끝 카드 · 시험): [{n},{w}] → '5보다 큰 수' */
export const signText = parts => parts.map(p => (p.n != null ? p.n : p.op != null ? p.op : p.w)).join(' ').replace(/ (보다|씩|과|와|를)( |$)/g, '$1$2').replace(/ +/g, ' ').trim();
