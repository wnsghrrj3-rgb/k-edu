/* 놓기 본보기 「다리 놓아 건너기」 규칙 — 화면 없이 도는 부분(하네스가 그대로 불러 3000회 돌린다 · R01).
 * 설계: 핸드오프 kedu/math-play-work/R01_놓기_본보기.md · 정본 kmotion/math-wizard/28_수학놀이터_읽히는화면과_놀이셋_설계_v1.md(2 · 4 · 5절) · 27 문서 5-3절(문제 내는 규칙).
 * 판 = 문제 다섯. 한 판에는 한 수준만.
 *   수준 1 세어 놓기  : 낱 판자(누를 때마다 한 장) · 틈 1~9
 *   수준 2 모으기     : 판자 묶음 넷(1~5장) · 틈 2~9 · 두 묶음을 모아야 딱 맞고, 그런 짝은 하나뿐
 *   수준 3 10 만들기  : 다리는 열 칸 · 몇 칸이 이미 놓임 · 빈 칸 1~9 · 묶음 넷(1~9장) 가운데 하나가 딱 맞음
 * 판정은 다리 길의 place() 를 그대로 쓴다(딱 fit · 넘침 over · 모자람 short).
 * 내는 순간은 「건너기」 한 번. 첫 「건너기」에서 딱 맞은 문제만 별이 된다. */
import { place, SLOTS } from '../bridge/rules.js';
export { place, SLOTS };

// ── 내가 정한 수치(준호가 해 보고 바꾼다) — 이 놀이의 수치는 모두 여기 한 곳
export const T = {
  ROUNDS: 5,            // 판 = 문제 다섯
  PASS_CLEAN: 2,        // 통과 = 별 다섯 판을 두 번(common/map.js RULE.PASS_CLEAN 과 같게)
  BACK: 3,              // 별을 못 딴 문제는 두 문제를 사이에 두고 다시(셋째 뒤 자리)
  STORY_FIRST_S: 3,     // 사정 장면: 첫 문제 3초
  STORY_NEXT_S: 1,      // 그 뒤 문제는 1초
  TELL_TIMES: 2,        // 말 한 줄 「다리를 놓아 줘!」는 처음 두 판만
  WALK: 1.5,            // 걷는 빠르기(1초에 가는 길이 · 판자 한 장 폭 = 0.4)
  RUN: 3.6,             // 다음 틈으로 달려가는 빠르기(카메라가 같이 옆으로 민다)
  FLY_MS: 300,          // 판자 한 장이 쟁반에서 틈까지 날아가는 시간
  FLY_GAP_MS: 90,       // 묶음의 판자가 한 장씩 뒤따르는 사이
  BACK_MS: 220,         // 물린 판자가 쟁반으로 돌아가는 시간
  WOBBLE_S: .8,         // 풍덩: 끝에서 휘청
  FALL_S: .45,          //       떨어짐
  SWIM: 1.8,            //       헤엄쳐 돌아오는 빠르기
  CLIMB_S: .55,         //       벼랑으로 올라옴
  SHAKE_S: .7,          //       몸 털기
  CHEER_S: 1.4,         // 딱 건너 손뼉 · 폴짝
  OVER_DROP_S: .7,      // 넘침: 남은 판자가 물에 떨어지는 시간
  HINT_AFTER_S: 6,      // 가만히 있으면 길잡이 손이 뜨는 때
  HINT_EARLY_S: 2,      // 모자람(풍덩) 뒤에는 일찍
  SAY_MS: 2800,         // 한 줄 말이 떠 있는 시간
  BUSY_SAY_MS: 1600,    // 바쁜 동안 누르면 뜨는 한 줄이 떠 있는 시간
  STOP_MS: 520,         // 사정: 틈 앞에서 멈칫하는 시간
  SINK_MS: 250,         // 풍덩: 물에 빠진 뒤 헤엄치기 전 잠깐
  SPLASH_MS: 700,       //       물결 고리가 퍼지는 시간
  OVER_STAY_MS: 900,    // 넘침: 건넌 뒤 다음 틈으로 가기 전 잠깐
  END_MS: 500,          // 다섯째 틈 뒤 끝 화면이 뜨기까지
  FADE_MS: 380,         // 「한 번 더」: 화면이 하얗게 바뀌는 시간
  NOTE: [300, 40] };    // 놓는 소리: 첫 음 · 한 장마다 올라가는 높이(Hz)

/** ?cell= → 수준(한 판에는 한 수준만). 모르는 낱칸은 0. */
export const LEVEL_OF = { A02: 1, B01: 2, B02: 2, B03: 2, C02: 3 };
export const levelOf = cell => LEVEL_OF[cell] || 0;
/** 수준마다: 틈의 수(빈 칸 수) 범위 · 묶음 한 개의 장 수 범위(수준 1 은 묶음 없음) */
export const RANGE = { 1: { n: [1, 9], pack: null }, 2: { n: [2, 9], pack: [1, 5] }, 3: { n: [1, 9], pack: [1, 9] } };
export const PACKS = 4;

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const pick = (a, rnd) => a[Math.floor(rnd() * a.length)];
export function shuffle(a, rnd = Math.random){ const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/** 틈의 수로 나올 수 있는 값 전부. */
export const values = level => RANGE[level] ? range(...RANGE[level].n) : [];
/** 묶음들(자리로 센다) 가운데 합이 n 인 고르는 길 전부 → [[자리…]…] */
export function fits(packs, n){ const out = []; for (let m = 1; m < (1 << packs.length); m++) { let s = 0; const ix = []; for (let i = 0; i < packs.length; i++) if (m >> i & 1) { s += packs[i]; ix.push(i); } if (s === n) out.push(ix); } return out; }

// ── 수준 2: 두 수를 모아 n — 짝은 (a, b) · 묶음 넷은 「딱 맞는 길이 그 짝 하나뿐」인 것만
/** n 을 만드는 짝 전부(a ≤ b · 둘 다 1~5). */
export function pairs(n){ const [lo, hi] = RANGE[2].pack, out = []; for (let a = lo; a <= hi; a++) { const b = n - a; if (b >= a && b <= hi) out.push([a, b]); } return out; }
const SETS2 = new Map();
/** 짝 (a, b) 에 붙일 수 있는 묶음 넷 전부(크기 차례) — 딱 맞는 길은 그 두 묶음 하나뿐. 값이 서로 다른 것이 있으면 그런 것만. */
export function sets2(a, b){ const k = a + ',' + b; if (SETS2.has(k)) return SETS2.get(k); const [lo, hi] = RANGE[2].pack, n = a + b, all = [];
  for (let x = lo; x <= hi; x++) for (let y = x; y <= hi; y++) { const s = [a, b, x, y], f = fits(s, n); if (f.length === 1 && f[0].length === 2) all.push(s.slice().sort((p, q) => p - q)); }
  const kinds = s => new Set(s).size, best = Math.max(0, ...all.map(kinds)), out = all.filter(s => kinds(s) === best); SETS2.set(k, out); return out; }

// ── 수준 3: 빈 칸 n(= 10 − 이미 놓인 수) — 묶음 넷 가운데 하나만 딱 맞는다. 나머지 셋은 「1 차이 나는 수 · 이미 놓인 수(화면에 보이는 다른 수)」를 먼저(27 문서 5-3절)
const SETS3 = new Map();
export function sets3(n){ if (SETS3.has(n)) return SETS3.get(n); const [lo, hi] = RANGE[3].pack, filled = SLOTS - n, all = [];
  const others = range(lo, hi).filter(v => v !== n);
  for (let i = 0; i < others.length; i++) for (let j = i + 1; j < others.length; j++) for (let k = j + 1; k < others.length; k++) { const s = [n, others[i], others[j], others[k]]; if (fits(s, n).length !== 1) continue;
    const near = s.includes(n - 1) || s.includes(n + 1) ? 1 : 0, seen = filled !== n && s.includes(filled) ? 1 : 0; all.push({ s: s.slice().sort((p, q) => p - q), score: near + seen }); }
  const best = Math.max(0, ...all.map(o => o.score)), out = all.filter(o => o.score === best).map(o => o.s); SETS3.set(n, out); return out; }

/** 문제 하나를 만든다. n = 틈의 수(빈 칸 수). opt.pair = 수준 2 에서 쓸 짝(다시 낼 때 같은 짝). */
export function make(level, n, rnd = Math.random, opt = {}){ const p = { level, n, slots: level === 3 ? SLOTS : n, filled: level === 3 ? SLOTS - n : 0, packs: null, pair: null };
  if (level === 2) { p.pair = opt.pair || pick(pairs(n), rnd); p.packs = shuffle(pick(sets2(p.pair[0], p.pair[1]), rnd), rnd); }
  if (level === 3) p.packs = shuffle(pick(sets3(n), rnd), rnd);
  if (opt.retry) p.retry = true; return p; }
/** 같은 문제인가(틈의 수가 같으면 같은 문제로 본다). */
export const same = (a, b) => !!a && !!b && a.level === b.level && a.n === b.n;
export const val = p => p.n;

/** 한 판(문제 다섯)을 낸다. hist = 앞 판의 문제들(차례대로) · opt.carry = 앞 판에서 넘어온 「다시 낼 문제」들 · opt.first = 첫 문제의 수(하네스 · 맨 처음 판) · opt.small = 작은 수부터
 *  고르게: 범위를 셋(작은 · 가운데 · 큰)으로 나눠 어느 쪽도 빠지지 않게 · 다섯이 서로 다름 · 앞 판에 안 나온 수를 먼저 · 첫 문제는 작은 쪽에서 · 앞 판의 끝 문제와 다르게. */
export function deal(level, hist = [], rnd = Math.random, opt = {}){ const vs = values(level), k = Math.ceil(vs.length / 3), bands = [vs.slice(0, k), vs.slice(k, vs.length - k), vs.slice(vs.length - k)];
  const seen = new Set(hist.map(val)), last = hist.length ? val(hist[hist.length - 1]) : null, carry = (opt.carry || []).filter(c => c && c.level === level && vs.includes(c.n)).slice(0, 2);
  const fresh = b => { const a = shuffle(b, rnd); return a.filter(v => !seen.has(v)).concat(a.filter(v => seen.has(v))); };   /* 앞 판에 안 나온 수를 앞에 */
  const want = shuffle([2, 2, 1], rnd), pool = bands.map(fresh), got = [];
  const first = vs.includes(opt.first) ? opt.first : null; if (first != null) got.push(first);
  for (const c of carry) if (!got.includes(c.n)) got.push(c.n);
  bands.forEach((b, i) => { let need = want[i] - got.filter(v => b.includes(v)).length; for (const v of pool[i]) { if (need <= 0) break; if (!got.includes(v)) { got.push(v); need--; } } });
  for (const v of shuffle(vs, rnd)) { if (got.length >= T.ROUNDS) break; if (!got.includes(v)) got.push(v); }
  let ns = got.slice(0, T.ROUNDS);
  // 차례: 넘어온 문제 · 정해 둔 첫 문제가 앞 · 그다음은 작은 쪽 하나 · 나머지는 섞는다(작은 수부터면 차례대로)
  const head = []; if (first != null) head.push(first); for (const c of carry) if (!head.includes(c.n) && ns.includes(c.n)) head.push(c.n);
  let rest = ns.filter(v => !head.includes(v)); rest = opt.small ? rest.sort((a, b) => a - b) : shuffle(rest, rnd);
  if (!head.length && !opt.small) { const lows = rest.filter(v => bands[0].includes(v) && v !== last); if (lows.length) { const f = pick(lows, rnd); rest = [f, ...rest.filter(v => v !== f)]; } }
  ns = head.concat(rest);
  if (ns[0] === last) { const j = ns.findIndex((v, i) => i > 0 && v !== last && !(first != null && i === 0)); if (j > 0) [ns[0], ns[j]] = [ns[j], ns[0]]; }   /* 앞 판의 끝 문제와 연달아 같지 않게(넘어온 문제가 그 수면 둘째로) */
  const cn = new Map(carry.map(c => [c.n, c])); return ns.map(n => make(level, n, rnd, cn.has(n) ? { pair: cn.get(n).pair, retry: true } : {})); }

/** 별을 못 딴 문제 q[at] 을 다시 낸다: 두 문제를 사이에 두고(at + BACK 자리의 문제와 바꿔 끼움 · 길이 그대로). 판 안에 자리가 없으면(셋째~다섯째 문제) 다음 판으로 넘긴다 → { q, carry } */
export function requeue(q, at, rnd = Math.random){ const p = q[at], to = at + T.BACK; if (!p) return { q, carry: null };
  if (to >= q.length) return { q, carry: { level: p.level, n: p.n, pair: p.pair } };
  const out = q.slice(); out[to] = make(p.level, p.n, rnd, { pair: p.pair, retry: true }); return { q: out, carry: null }; }

/** 놓은 장 수(put)로 「건너기」를 눌렀을 때: 'fit' · 'over' · 'short' */
export const judge = (p, put) => place(p.filled, put, p.slots).kind;
/** 더 놓을 자리가 있는가(빈 칸이 남았는가). 다 찼거나 넘쳤으면 더 못 놓는다. */
export const room = (p, put) => Math.max(0, p.n - put);
/** 풀 수 있는가: 수준 1 = 낱 판자 n 장 · 수준 2 · 3 = 묶음으로 딱 맞는 길이 있다. */
export const solvable = p => p.level === 1 ? p.n >= 1 && p.n <= RANGE[1].n[1] : fits(p.packs, p.n).length >= 1;
/** 한 문제를 끝까지: tries = 「건너기」를 누를 때마다의 놓은 장 수. 모자람이면 같은 틈을 다시 · 딱 · 넘침이면 건넌다. → { star, crossed, kinds } (별은 첫 「건너기」가 딱일 때만) */
export function run(p, tries){ const kinds = []; for (const put of tries) { const k = judge(p, put); kinds.push(k); if (k !== 'short') return { star: kinds.length === 1 && k === 'fit', crossed: true, kinds }; } return { star: false, crossed: false, kinds }; }
/** 판의 별 수 · 별 다섯 판인가. results = [{ star }…] */
export const stars = results => results.filter(r => r && r.star).length;
export const full = results => results.length >= T.ROUNDS && stars(results) === T.ROUNDS;
