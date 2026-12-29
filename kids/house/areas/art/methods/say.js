// 이 영역의 말. 모두 area.say 로만 나가고, 빠르기(소리 파일)와 문장 사이 쉼은 area.rules 의 값이다
import { area, HERE, F, J } from '../../api.js';
import { light } from './word.js';
import { inst, INSTS } from '../sound/tone.js';
const { V } = F, HOME = new URL('../', import.meta.url).href, get = (f) => fetch(HOME + f).then((r) => (r.ok ? r.json() : null)).catch(() => null);
const [lines, man] = await Promise.all([get('voice/lines.json'), get(`voice/s${area.stage(HERE)}/manifest.json`)]);
const ID = new Map(lines.map((l) => [l.text, l.id])), KEYS = new Set(lines.map((l) => l.id)), FILES = (man && man.files) || {};
export const LETS = '같이 해 보자', hasLine = (s) => ID.has(s) || KEYS.has(s), hasVoice = (text) => !!FILES['guide|' + text];
let last = Promise.resolve(), endAt = -1e9, TAP = 0;      // TAP: 아이가 누른 수
export const tapped = () => { TAP++; };
let WHERE = null;      // 마지막으로 누른 카드와, 글자를 눌렀는지
addEventListener('pointerdown', (e) => { const x = e.target.closest && e.target.closest('[data-tap]'); if (x) { TAP++; WHERE = onWord(x, e) ? x : null; } }, { capture: true });
export const byWord = (e) => { const y = WHERE === e; WHERE = null; return y; };
// 말 한 줄(글이나 열쇠). 끝까지 말했으면 true, 누르거나 다른 말이 나와 끊겼으면 false
export async function speak(s) { const k = KEYS.has(s) ? s : ID.get(s); if (!k) throw new Error('말 줄에 없다: ' + s); const m = V.mark(), off = light((lines.find((l) => l.id === k) || {}).text || ''); const g = k.startsWith('song.') && area.stage(HERE) > 1 && (document.querySelector('#guide .gt') || {}), was = g && (g.innerHTML || '');      // 2단계부터 안내 줄이 보인다. 노랫말은 아래 띠에 뜨므로 안내 줄에는 하던 말을 그대로 둔다
  try { const p = area.say(lines, k); if (g) F.guide(was); await p; } finally { off(); } endAt = performance.now(); return V.mark() <= m + 1; }      // 말 하나가 V 의 번호를 하나 올린다. 더 올랐으면 도중에 끊긴 것
const rest = () => Math.max(0, area.rules(area.stage(HERE)).gap - (performance.now() - endAt) * J.speed / 1000);
export async function quiet(t) { for (let p; p !== last;) { p = last; await p; } await V.idle(); F.chk(t); }
// 낱말 하나(글자를 눌렀을 때). 영역의 소리 → 집의 소리 → 악기면 그 악기의 소리. 셋 다 없으면 글자만 빛난다
export async function sayWord(w, k = '') { const off = light(w); try { if (ID.has(w) && hasVoice(w)) await area.say(lines, ID.get(w)); else if (V.hasFile(w)) await V.say(w); else { if (INSTS.includes(k)) inst(k); await new Promise((r) => setTimeout(r, 500)); } } catch (e) { /* 다른 말에 끊김 */ } finally { off(); } endAt = performance.now(); }
export const onWord = (e, ev) => { const s = e.querySelector(':scope > .aword'); if (!s) return false; const r = s.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; };
// 끝까지 듣는 말
export async function talk(t, s, min = 0) { await quiet(t); await J.wait(rest(), t); await Promise.all([last = speak(s).catch(() => {}), J.wait(min, t)]); F.chk(t); }
// 걸어 두는 말 · 소리(글이나 약속을 주는 함수). 앞말이 끝나면 이어지고, 그 사이 아이가 누르면 하지 않는다
export function soft(t, ...L) { const k = TAP, prev = last; last = (async () => { await prev; for (const s of L.filter(Boolean)) { await V.idle(); await J.wait(rest(), t); if (TAP !== k) return; if (typeof s === 'function') await s(); else await speak(s); if (TAP !== k) return; } })().catch(() => {}); return last; }
// 곧 할 말을 미리 받아 둔다
export const warm = (...g) => { if (man) for (const x of new Set(g.flatMap((k) => (man.groups || {})[k] || []))) fetch(HOME + 'voice/' + x).catch(() => {}); };
