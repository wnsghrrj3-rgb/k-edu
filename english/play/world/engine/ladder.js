/* 공통 엔진 · 낱말 사다리 — 낱말 하나가 자라는 다섯 칸(학습설계 v1 · 2장 · 자료 data/learn.js 의 ladder · T).
 *   1 듣는다(씨앗) → 2 알아듣는다(새싹) → 3 골라 듣는다(꽃봉오리) → 4 다른 곳에서 알아듣는다(꽃) → 5 문장 속에서 알아듣는다(열매)
 * · 칸은 올라가기만 한다(못 들어줘도, 오래 안 와도 내려가지 않는다) · 아이 화면에는 수가 없다(정원의 식물이 자랄 뿐 — zones/garden/).
 * · 자유 놀이의 누름(겪어 봄)은 1칸까지만. 2칸부터는 부탁을 몸짓 도움 전에 들어줘야 한다.
 * · 판(round): 그 활동의 1판 낱말이 모두 새싹이면 2판이 열린다(메뉴 · 잠금 없음 — 다음에 들어가면 새 것이 와 있다). 확인용 ?round=2.
 * · 다시 만나기: 부탁을 혼자 들어줄 때마다 다음 만남이 1 → 3 → 7 → 14 → 30일 뒤로 밀린다(도움받았으면 그 칸에 머문다). 수레(zones/intro/cart.js)가 날이 된 낱말 셋을 싣는다.
 * 저장: 기기의 저장소(/kedu_scope.js 가 계정별로 가르고, **동의 전에는 기기에 쓰지 않는다** — 그때는 탭이 닫히면 사라지는 자리(sessionStorage)에만 두어
 *   「그날 한 것」으로 수레 · 정원이 돈다). 서버로는 보내지 않는다. 자동 확인(?auto) · 가짜 기록(?fake) 중에는 읽지도 쓰지도 않는다.
 * 확인용 주소: ?fake=big:2,small:2(낱말:칸) · ?fake=act:T1:2(그 활동의 1판 낱말 전부) · ?fake=act2:T1:2(2판 낱말 전부) · ?round=2 · ?day=3(오늘을 사흘 뒤로)
 * 쓰는 법: import { ladder } from './ladder.js';  ladder.feed('big', 'listen', 'independent') · ladder.rung('big') · ladder.round('T1') · ladder.cart() · ladder.summary() */
import { AUTO, Q } from './stage.js';
import { LEARN } from '../data/learn.js';

export const LADDER = { KEY: 'kedu-en-world-ladder', VER: 1, KEEP_DAYS: 6, AUTO_DAY: '2026-01-05' };      // 저장 자리 · 꼴의 판 · 낱말마다 적어 두는 「들어준 날」 수 · 자동 확인의 오늘(늘 같은 결과가 나오게)
const T = LEARN.T, DAYS = LEARN.review.days, ACTS = LEARN.acts;
const pad = n => ('0' + n).slice(-2), fmt = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const addDays = (day, n) => { const [y, m, d] = day.split('-').map(Number); return fmt(new Date(y, m - 1, d + n)); };
/** 배움에 넣는 낱말(자료의 known + added). 그 밖의 말(Choo choo · Thank you)은 사다리에 올리지 않는다. */
export const VOCAB = new Set([...LEARN.known, ...LEARN.added.core, ...LEARN.added.name]);
/** 낱말 → 그 낱말을 처음 배우는 활동(1판 · 2판의 것). 이름(apple · duck)은 없다. */
export const HOME = {}; for (const [id, a] of Object.entries(ACTS)) { for (const w of a.r1) if (!HOME[w]) HOME[w] = id; } for (const [id, a] of Object.entries(ACTS)) for (const x of a.r2.words) if (!HOME[x.w]) HOME[x.w] = id;
/** 1판에 부탁이 없는 활동(식당 둘 — 자료에 1판 부탁이 없다). 사다리 2칸에 오를 길이 수레뿐이라, 낱말이 모두 씨앗이고 T.NO_ASK_DAYS 날에 왔으면 2판을 연다. */
export const NO_ASK = new Set(['restaurant', 'burger']);

function createLadder() {
  const volatile = AUTO || Q.has('fake');                 // 읽지도 쓰지도 않는다
  let off = +(Q.get('day') || 0) || 0;
  const today = () => addDays(AUTO ? LADDER.AUTO_DAY : fmt(new Date()), off);
  const blank = () => ({ v: LADDER.VER, w: {}, visit: {}, grew: { day: '', w: {} }, cart: '' });
  let S = blank();
  const read = st => { try { const j = JSON.parse(st.getItem(LADDER.KEY)); return j && j.v === LADDER.VER && j.w ? j : null; } catch (_) { return null; } };
  if (!volatile) { try { S = read(localStorage) || read(sessionStorage) || blank(); } catch (_) {} if (!S.visit) S.visit = {}; if (!S.grew) S.grew = { day: '', w: {} }; }
  /** 기기에 적는다 — localStorage 는 kedu_scope 가 동의 전이면 화면 동안의 기억으로 돌린다(기기에 안 남는다). sessionStorage 는 탭이 닫히면 사라진다. */
  function save() { if (volatile) return; const j = JSON.stringify(S); try { localStorage.setItem(LADDER.KEY, j); } catch (_) {} try { sessionStorage.setItem(LADDER.KEY, j); } catch (_) {} }
  const id = w => String(w).toLowerCase().replace(/[!?.,]/g, '').trim();
  const get = w => S.w[w] || (S.w[w] = { n: 0, h: 0, l: [], p: 0, x: 0, s: 0, box: 0, due: '', last: '' });
  /** 지금 증거로 닿는 칸(앞 칸이 다 차야 다음 칸). */
  function reach(e) {
    const days = new Set(e.l).size, c = [e.h >= T.HEARD || e.l.length > 0, days >= T.LISTEN || e.l.length >= T.LISTEN_SAME_DAY, e.p >= T.PICK, e.x >= T.CROSS, e.s >= T.SENTENCE];
    let n = 0; while (n < 5 && c[n]) n++; return n;
  }
  const listeners = [];
  /** 증거 하나. kind = 'heard'(자유 놀이에서 내가 한 일로 나왔다) | 'listen'(부탁) | 'pick'(골라 듣기) | 'cross'(다른 곳에서) | 'sentence'(문장 속에서)
   *  outcome = 'attempted' | 'assisted' | 'independent'. 올라갔으면 새 칸을, 아니면 0 을 돌려준다. */
  function feed(word, kind = 'heard', outcome = 'attempted') {
    const w = id(word); if (!VOCAB.has(w)) return 0; const e = get(w), day = today(), was = e.n; e.last = day;
    if (kind === 'heard' || outcome === 'attempted') e.h = Math.min(e.h + 1, 99);
    else if (outcome === 'independent') {
      e.l.push(day); if (e.l.length > LADDER.KEEP_DAYS) e.l.splice(1, e.l.length - LADDER.KEEP_DAYS);       // 첫 날은 남긴다(서로 다른 날을 세려고)
      if (kind === 'pick') e.p++; else if (kind === 'cross') e.x++; else if (kind === 'sentence') e.s++;
      e.due = addDays(day, DAYS[Math.min(e.box, DAYS.length - 1)]); e.box = Math.min(e.box + 1, DAYS.length - 1);     // 다음 만남이 한 칸 뒤로
    } else { e.h = Math.min(e.h + 1, 99); e.due = addDays(day, DAYS[Math.max(0, Math.min(e.box, DAYS.length - 1) - 1)]); }   // 도움받았다 — 그 칸에 머문다
    e.n = Math.max(e.n, reach(e));                                                                          // 내려가지 않는다
    if (e.n > was) { if (S.grew.day !== day) S.grew = { day, w: {} }; if (!(w in S.grew.w)) S.grew.w[w] = was; }
    save(); if (e.n > was) for (const f of listeners) f(w, e.n, was); return e.n > was ? e.n : 0;
  }
  const rung = w => (S.w[id(w)] || { n: 0 }).n;
  /** 그 활동의 지금 판(1 · 2). ?round=n 이면 그것. */
  function round(act) {
    const q = +(Q.get('round') || 0); if (q) return Math.min(q, T.ROUND_MAX); const a = ACTS[act]; if (!a) return 1;
    const all = (ws, n) => ws.every(w => rung(w) >= n);
    let r = 1; if (all(a.r1, T.ROUND_OPEN) || (NO_ASK.has(act) && all(a.r1, 1) && (S.visit[act] || []).length >= T.NO_ASK_DAYS)) r = 2;
    if (r === 2 && all(a.r2.words.map(x => x.w), T.ROUND_OPEN)) r = 3;
    return Math.min(r, T.ROUND_MAX);
  }
  /** 그 활동에 들어왔다(온 날을 적는다 — 「요즘 가장 덜 간 놀이」 · 부탁 없는 활동의 2판). */
  function visit(act) { const v = S.visit[act] || (S.visit[act] = []), d = today(); if (v[v.length - 1] !== d) { v.push(d); if (v.length > 4) v.shift(); save(); } }
  /** 요즘 가장 덜 간 활동(마을에서 반짝일 집). ids = 견줄 활동들. */
  function least(ids) { let best = null, bd = 'z'; for (const k of ids) { const v = S.visit[k], d = v && v.length ? v[v.length - 1] : ''; if (d < bd) { bd = d; best = k; } } return best; }
  /** 오늘 수레에 실을 낱말(자료 review.pick): 날이 된 것 가운데 오래된 것부터 · 배운 곳이 겹치지 않게 · T.CART_PICK 개는 새싹(2칸)인 것을 골라 듣기로.
   *  날이 된 것이 모자라면 오늘 겪은 낱말로 채운다(동의 전에는 그날 한 것뿐이다). can(w) = 수레가 그 낱말을 낼 수 있나(그릴 수 있는 낱말만). */
  function cart(can = () => true) {
    const day = today(), E = Object.entries(S.w).filter(([w, e]) => e.n >= 1 && can(w, e.n));
    const due = E.filter(([, e]) => e.due && e.due <= day).sort((a, b) => a[1].due < b[1].due ? -1 : a[1].due > b[1].due ? 1 : a[0] < b[0] ? -1 : 1);
    const rest = E.filter(([, e]) => !(e.due && e.due <= day) && e.last === day).sort((a, b) => a[1].n - b[1].n || (a[0] < b[0] ? -1 : 1));
    const out = [], homes = new Set(), take = (list, strict) => { for (const [w, e] of list) { if (out.length >= T.CART) break; if (out.some(x => x.w === w)) continue; const h = HOME[w] || 'name:' + w; if (strict && homes.has(h)) continue; homes.add(h); out.push({ w, n: e.n, mode: 'plain' }); } };
    take(due, true); take(rest, true); take(due, false); take(rest, false);
    let picks = 0; for (const x of out) if (picks < T.CART_PICK && x.n === T.ROUND_OPEN && can(x.w, x.n, 'pick')) { x.mode = 'pick'; picks++; }
    return out;
  }
  /** 가짜 기록(확인용): 낱말을 그 칸으로 만든다(그 칸에 닿는 가장 적은 증거를 넣는다). */
  function fakeWord(w, n) {
    w = id(w); if (!VOCAB.has(w)) return; const e = get(w), d = today(), y = addDays(d, -1); n = Math.max(0, Math.min(5, +n || 0));
    e.h = n >= 1 ? T.HEARD : 0; e.l = n >= 2 ? [y, d] : []; e.p = n >= 3 ? T.PICK : 0; e.x = n >= 4 ? T.CROSS : 0; e.s = n >= 5 ? T.SENTENCE : 0; e.n = n; e.last = d; e.due = n >= 2 ? d : ''; e.box = n >= 2 ? 1 : 0;
  }
  function fake(spec) {
    for (const part of String(spec || '').split(',')) { const p = part.split(':'); if (!p[0]) continue;
      if (p[0] === 'act' && ACTS[p[1]]) ACTS[p[1]].r1.forEach(w => fakeWord(w, p[2] ?? 2)); else if (p[0] === 'act2' && ACTS[p[1]]) ACTS[p[1]].r2.words.forEach(x => fakeWord(x.w, p[2] ?? 2));
      else if (p[0] === 'all') Object.values(ACTS).forEach(a => a.r1.forEach(w => fakeWord(w, p[1] ?? 2))); else fakeWord(p[0], p[1] ?? 1); }
  }
  if (Q.has('fake')) fake(Q.get('fake'));
  return { feed, rung, round, visit, least, cart, fake, fakeWord, today,
    /** 낱말이 올라갈 때 부를 것 (낱말, 새 칸, 앞 칸). */
    onGrow(f) { listeners.push(f); },
    /** 낱말의 기록(없으면 null). */
    of: w => S.w[id(w)] || null,
    /** 한 번이라도 겪은 낱말들 [낱말, 칸]. */
    words: () => Object.entries(S.w).filter(([, e]) => e.n >= 1 || e.h > 0).map(([w, e]) => [w, e.n]),
    /** 오늘 자란 낱말 { 낱말: 자라기 전 칸 }. */
    grewToday: () => S.grew.day === today() ? { ...S.grew.w } : {},
    /** 확인용: 오늘을 n 일 뒤로. */
    shiftDay(n) { off += +n || 0; },
    /** 수레를 오늘 봤다 / 오늘 봤나. */
    cartSeen(set) { if (set) { S.cart = today(); save(); } return S.cart === today(); },
    volatile,
    /** 기기에 무엇이 남았나(확인용 — 동의 전 저장 0 을 본다). kedu_scope 를 거치지 않은 날것의 열쇠를 센다. */
    stored() { let n = 0; try { for (const k of Object.keys(localStorage)) if (k.indexOf(LADDER.KEY) >= 0) n++; } catch (_) {} return n; },
    summary: () => ({ day: today(), rungs: Object.fromEntries(Object.entries(S.w).map(([w, e]) => [w, e.n])), due: Object.entries(S.w).filter(([, e]) => e.due && e.due <= today()).map(([w]) => w), grew: S.grew.day === today() ? S.grew.w : {} }),
    _state: () => S,
  };
}
/** 하나뿐인 사다리(페이지마다 하나). */
export const ladder = window.__ladder || (window.__ladder = createLadder());
