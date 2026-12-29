// 이 영역의 말. 모두 area.say 로만 나가고, 빠르기(소리 파일)와 문장 사이 쉼은 area.rules 의 값이다
import { area, HERE, F, J } from '../../api.js';
const { V } = F, HOME = new URL('../', import.meta.url).href, get = (f) => fetch(HOME + f).then((r) => (r.ok ? r.json() : null)).catch(() => null);
const [lines, man] = await Promise.all([get('voice/lines.json'), get(`voice/s${area.stage(HERE)}/manifest.json`)]);
const ID = new Map(lines.map((l) => [l.text, l.id])), KEYS = new Set(lines.map((l) => l.id)), FILES = (man && man.files) || {};
export const LETS = '같이 해 보자', hasLine = (s) => ID.has(s) || KEYS.has(s), hasVoice = (text) => !!FILES['guide|' + text];
let last = Promise.resolve(), endAt = -1e9, TAP = 0;      // TAP: 아이가 누른 수
export const tapped = () => { TAP++; };
addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('[data-tap]')) TAP++; }, { capture: true });
// 말 한 줄(글이나 열쇠). 끝까지 말했으면 true, 누르거나 다른 말이 나와 끊겼으면 false
export async function speak(s) { const k = KEYS.has(s) ? s : ID.get(s); if (!k) throw new Error('말 줄에 없다: ' + s); const m = V.mark(); await area.say(lines, k); endAt = performance.now(); return V.mark() <= m + 1; }      // 말 하나가 V 의 번호를 하나 올린다. 더 올랐으면 도중에 끊긴 것
const rest = () => Math.max(0, area.rules(area.stage(HERE)).gap - (performance.now() - endAt) * J.speed / 1000);
export async function quiet(t) { for (let p; p !== last;) { p = last; await p; } await V.idle(); F.chk(t); }
// 끝까지 듣는 말
export async function talk(t, s, min = 0) { await quiet(t); await J.wait(rest(), t); await Promise.all([last = speak(s).catch(() => {}), J.wait(min, t)]); F.chk(t); }
// 걸어 두는 말 · 소리(글이나 약속을 주는 함수). 앞말이 끝나면 이어지고, 그 사이 아이가 누르면 하지 않는다
export function soft(t, ...L) { const k = TAP, prev = last; last = (async () => { await prev; for (const s of L.filter(Boolean)) { await V.idle(); await J.wait(rest(), t); if (TAP !== k) return; if (typeof s === 'function') await s(); else await speak(s); if (TAP !== k) return; } })().catch(() => {}); return last; }
// 곧 할 말을 미리 받아 둔다
export const warm = (...g) => { if (man) for (const x of new Set(g.flatMap((k) => (man.groups || {})[k] || []))) fetch(HOME + 'voice/' + x).catch(() => {}); };
