// 저장. 드나드는 길은 read() · write() 두 함수뿐이다(학급 계정의 서버 저장으로 갈아 끼울 자리).
// 동의 전: 그 창이 열려 있는 동안만(sessionStorage). 기기에는 아무것도 남지 않는다.
// 동의 뒤: 그 기기의 localStorage 열쇠 kedu.kids.v1 한 곳. 서버로는 가지 않는다. 동의 = 그 열쇠가 있는 것.
import { blank } from './reward.js';

export const KEY = 'kedu.kids.v1';
const ss = () => { try { return window.sessionStorage; } catch (e) { return null; } };
const ls = () => { try { return window.localStorage; } catch (e) { return null; } };
export const kept = () => { try { return !!(ls() && ls().getItem(KEY)); } catch (e) { return false; } };

function read() {
  const raw = (kept() ? ls().getItem(KEY) : ss() && ss().getItem(KEY)) || null;
  try { const s = raw ? JSON.parse(raw) : null; return s && s.v === 1 ? { ...blank(), ...s } : blank(); } catch (e) { return blank(); }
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
