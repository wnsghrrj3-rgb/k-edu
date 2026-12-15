// 저장. 드나드는 길은 read() · write() 두 함수뿐이다(학급 계정의 서버 저장으로 갈아 끼울 자리).
// 동의 전: 그 창이 열려 있는 동안만(sessionStorage). 기기에는 아무것도 남지 않는다.
// 동의 뒤: 그 기기의 localStorage 열쇠 kedu.kids.v1 한 곳. 서버로는 가지 않는다. 동의 = 그 열쇠가 있는 것.
import { blank } from './reward.js';

export const KEY = 'kedu.kids.v1';
const ss = () => { try { return window.sessionStorage; } catch (e) { return null; } };
const ls = () => { try { return window.localStorage; } catch (e) { return null; } };
export const kept = () => { try { return !!(ls() && ls().getItem(KEY)); } catch (e) { return false; } };

// 합친 차시(셋째 묶음): M03 → M02, M09 → M08. 이미 한 아이의 별은 앞 차시로 옮긴다(예전 기록은 지우지 않고 moved 만 적는다)
export const MERGED = { M03: ['M02', 'math-1'], M09: ['M08', 'math-1'] };
export function migrate(s) {
  for (const [from, [to, sid]] of Object.entries(MERGED)) {
    const a = s.lessons && s.lessons[from]; if (!a || a.moved) continue;
    const b = s.lessons[to] || null;
    if (a.done && b && b.done && s.stages && s.stages[sid]) s.stages[sid] = { ...s.stages[sid], pieces: Math.max(0, (s.stages[sid].pieces || 0) - 1) };      // 조각은 차시마다 하나: 둘을 다 했으면 하나를 뺀다
    s.lessons = { ...s.lessons, [to]: b ? { ...b, stars: Math.max(b.stars || 0, a.stars || 0), done: !!(b.done || a.done), forced: !!(b.forced && a.forced) } : { ...a }, [from]: { ...a, moved: to } };
  }
  return s;
}
function read() {
  const raw = (kept() ? ls().getItem(KEY) : ss() && ss().getItem(KEY)) || null;
  try { const s = raw ? JSON.parse(raw) : null; return s && s.v === 1 ? migrate({ ...blank(), ...s }) : blank(); } catch (e) { return blank(); }
}
function write(s) {
  const raw = JSON.stringify(s);
  try { if (kept()) ls().setItem(KEY, raw); else if (ss()) ss().setItem(KEY, raw); } catch (e) { /* 꽉 참 · 막힘: 화면은 그대로 간다 */ }
}
export const load = () => read();
export const save = (s) => { write(s); return s; };
// 어른이 「이 기기에 기록 남기기」를 켜고 끈다. 끄면 기기의 것을 지우고 창의 기억으로 돌아간다
export function keep(on) {
  const s = read();
  try { if (on) { ls().setItem(KEY, JSON.stringify(s)); } else { ls().removeItem(KEY); if (ss()) ss().setItem(KEY, JSON.stringify(s)); } } catch (e) { return false; }
  return kept() === !!on;
}
// 처음부터: 기기 · 창 둘 다 비운다(동의도 함께 풀린다)
export function reset() { try { ls() && ls().removeItem(KEY); ss() && ss().removeItem(KEY); } catch (e) { /* 없음 */ } return blank(); }
