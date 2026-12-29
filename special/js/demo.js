// 시연 기억: 일과표 · 편의점 · 선생님 · 가정이 주고받는 것은 이 파일 하나를 거친다.
// 자리는 sessionStorage 하나뿐이다. 창(탭)을 닫으면 사라지고, 서버로 가지 않고, localStorage 는 쓰지 않는다.
// 아이는 예시 「별이」 하나로 못 박는다. 실제 아이의 것을 담는 그릇이 아니다.
const KEY = 'kedu-sp:demo:v1';
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const blank = () => ({ v: 1, child: 'byeol', day: today(), board: null, runs: [], word: '', sent: null, visit: null, plan: null, garden: null, guide: null, shop: null });
let mem = null;   // 저장 자리를 못 쓰는 곳(막아 둔 브라우저)에서는 이 화면 안에서만 기억한다
function read() {
  try { const o = JSON.parse(sessionStorage.getItem(KEY)); if (o && o.v === 1 && o.day === today()) return { ...blank(), ...o }; } catch (_) { if (mem) return mem; }
  return mem || blank();
}
const fns = [];
let seen = '';
function write(o) { mem = o; const s = JSON.stringify(o); try { sessionStorage.setItem(KEY, s); } catch (_) { /* 이 화면 안에서만 기억한다 */ } seen = s; fns.forEach((f) => f(o)); return o; }
// 같은 창의 다른 틀이 고쳤는지: 다시 보일 때와 알림이 올 때 다시 읽는다
function check() { let s = ''; try { s = sessionStorage.getItem(KEY) || ''; } catch (_) { return; } if (s === seen) return; seen = s; const o = read(); fns.forEach((f) => f(o)); }
try { seen = sessionStorage.getItem(KEY) || ''; } catch (_) { /* 없음 */ }
window.addEventListener('storage', check); window.addEventListener('pageshow', check); window.addEventListener('focus', check);
document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });

export const demo = {
  get: read,
  addRun(run) { const o = read(); o.runs = [...o.runs, { scene: 'store', at: new Date().toISOString(), where: 'school', rest: 0, stair: (window.__kStair && window.__kStair.n) || 0, ...run }].slice(-12); return write(o); },      // stair: 그 판의 계단(1 쉬움 · 2 보통 · 3 스스로, js/stairs.js). 창이 열린 동안만
  setBoard(board) { const o = read(); o.board = board; return write(o); },
  setWord(word) { const o = read(); o.word = String(word || '').slice(0, 120); return write(o); },
  setPlan(plan) { const o = read(); o.plan = plan; return write(o); },
  // 텃밭의 날: { day 1~6, doneToday, arrived, crop: 'tomato', log: [{ day, at }] }. 창을 닫으면 처음으로 돌아간다
  // 보이는 것(할 일 카드 · 글씨 · 말소리 · 물어보기)과 살 것: { card, text, voice, ask, item }. 어른이 고른 것을 창이 열려 있는 동안 기억한다
  setGuide(g) { const o = read(); o.guide = { ...(o.guide || {}), ...g }; return write(o); },
  // 편의점의 산 것 선반(골라 사기 설계 9장): 이 창에서 지금까지 산 물건이 종류마다 하나씩. n 은 이 창에서 끝까지 간 판의 수(판마다 가게가 조금 달라진다). 창을 닫으면 비워진다. 기기에도 서버에도 적지 않는다
  shop() { const o = read().shop; return { shelf: o && Array.isArray(o.shelf) ? o.shelf.slice() : [], n: (o && o.n) || 0 }; },
  addBought(ids) { const o = read(), was = (o.shop && Array.isArray(o.shop.shelf)) ? o.shop.shelf : [], shelf = was.slice(); for (const id of ids || []) if (typeof id === 'string' && id && !shelf.includes(id)) shelf.push(id); o.shop = { shelf: shelf.slice(0, 40), n: ((o.shop && o.shop.n) || 0) + 1 }; return write(o); },
  setGarden(g) { const o = read(); o.garden = g; return write(o); },
  // 가장 최근 기록 한 줄에 덧적는다(따는 날에 「급식실로 · 집에」 고른 것)
  patchRun(patch) { const o = read(); if (!o.runs.length) return o; o.runs = [...o.runs.slice(0, -1), { ...o.runs[o.runs.length - 1], ...patch }]; return write(o); },
  send(line, tryit, pic = '') { const o = read(); o.sent = { line: String(line || '').slice(0, 200), tryit: String(tryit || '').slice(0, 200), pic: ['learn', 'garden', 'clinic', 'crossing', 'haircut', 'bus', 'subway'].includes(pic) ? pic : '', at: new Date().toISOString() }; return write(o); },   // pic: 소식 위의 그림(학습이면 바구니 그림)
  visit(v) { const o = read(); o.visit = { did: [], word: '', ...v, at: new Date().toISOString() }; return write(o); },
  clear() { mem = null; try { sessionStorage.removeItem(KEY); } catch (_) { /* 없음 */ } seen = ''; const o = blank(); fns.forEach((f) => f(o)); return o; },
  on(fn) { fns.push(fn); return () => fns.splice(fns.indexOf(fn), 1); },
  check,
};
