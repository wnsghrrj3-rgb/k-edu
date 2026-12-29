// 수와 모양의 놀이가 같이 쓰는 살림: 말(모두 area.say) · 한 판의 흐름 · 짚으며 세기 · 자리.
// 틀의 makeCtx 를 그대로 받아, 말하는 곳만 영역의 말 줄로 바꾸고 문장 사이를 area.rules 의 값만큼 띄운다
import { area, HERE, F, J, kit } from '../../api.js';
export { area, HERE, F, J, kit };
export const { V } = F, N = ['', '하나', '둘', '셋', '넷', '다섯'], ALL = N.map((w) => w && `모두 ${w}!`), LETS = '같이 해 보자', { UI } = kit;
export const { lay, at, put, card, move, glow, sfx, leave, shuffle, pop, dogHit, DOG, Z } = kit, { mk } = F;
const lines = await fetch(new URL('../voice/lines.json', import.meta.url)).then((r) => r.json()), ID = new Map(lines.map((l) => [l.text, l.id]));
export const hasLine = (s) => ID.has(s);
let last = Promise.resolve(), endAt = -1e9, TAP = 0;      // TAP: 아이가 누른 수
const speak = (s) => { if (!ID.has(s)) throw new Error('말 줄에 없다: ' + s); return area.say(lines, ID.get(s)).finally(() => { endAt = performance.now(); }); };
const rest = () => Math.max(0, area.rules(area.stage(HERE)).gap - (performance.now() - endAt) * J.speed / 1000);
// 하던 말이 다 끝날 때까지
export async function quiet(t) { for (let p; p !== last;) { p = last; await p; } await V.idle(); F.chk(t); }
// 끝까지 듣는 말. tight = 수 낱말처럼 앞말과 붙여서
export async function talk(t, s, { min = 0, tight } = {}) { await quiet(t); if (!tight) await J.wait(rest(), t); await Promise.all([last = speak(s), J.wait(min, t)]); F.chk(t); }
// 걸어 두는 말(하나나 여럿). 하던 말이 끝나면 이어 말하고, 그 사이 아이가 누르면 하지 않는다
export function soft(t, ...L) {
  const k = TAP, prev = last;
  last = (async () => { await prev; for (const s of L) { await V.idle(); await J.wait(rest(), t); if (TAP !== k) return; await speak(s); if (TAP !== k) return; } })().catch(() => {});
}
// 누르는 때마다 바로 나는 수 낱말
export const word = (s) => { last = speak(s).catch(() => {}); return last; };

export function makeNum(t, r, mode) {
  const c = kit.makeCtx(t, r, mode, false);
  const pick0 = c.pick; c.pick = async (...a) => { const e = await pick0(...a); TAP++; return e; };
  c.talk = (s, min) => talk(t, s, { min }); c.say = (s) => soft(t, s); c.tell = (s) => (c.demo ? c.talk(s) : c.say(s)); c.again = () => soft(t, c.line);
  c.count = (n) => (c.demo ? talk(t, N[n], { tight: true, min: .5 }) : void word(N[n]));
  c.ask = async (s = r.say) => { c.line = s; await c.enter(); if (c.demo) { if (!c.shown) await c.talk(UI.demo); c.shown = 1; await c.talk(s); } else if (mode === 'together' && !c.shown) { c.shown = 1; soft(t, LETS, s); } else soft(t, s); };
  // 틀림: 소리도 표시도 없다. 갸웃하고 「같이 해 보자」. 두 번째부터는 다음 고르기에서 답이 빛난다
  c.wrong = async (s = LETS) => { c.misses++; F.turn('jo'); F.miss(); await Promise.all([J.hmm(t), s ? c.talk(s) : null]); };
  c.right = async (big) => { await quiet(t); F.turn('jo', 'bright'); sfx('spark'); await J.good(t, big); };
  return c;
}
// 조림이 발이 하나씩 짚는다
const paw = (x, y) => { const e = mk('div', 'npaw', x, y, kit.Art.html('paw')); return e; };
export async function point(c, e, fn) { const p = paw(e._x + (e._pw || 34), e._y + (e._ph || 34)); glow(e, true); kit.hopEl(e); try { await fn(); } finally { p.remove(); glow(e, false); } }
// 처음부터 짚으며 세고 「모두 셋!」
export async function recount(c, els, after) { for (const [i, e] of els.entries()) await point(c, e, () => talk(c.t, N[i + 1], { tight: true, min: .75 })); if (after) await c.talk(after); }
// 조림이가 「멍」으로 센다(말로는 몇이라고 하지 않는다). 센 만큼 점 카드가 선다
export async function barks(c, n, els) { for (let i = 0; i < n; i++) { J.dog.s = .08; const say = () => talk(c.t, '멍', { tight: true, min: .6 }); if (els) await point(c, els[Math.min(i, els.length - 1)], say); else { const b = card('num.woof', ...at('play'), { w: 210, tag: 'div', cls: 'thing' }); pop(b); await say(); b.remove(); await J.wait(.25, c.t); } } }
export const dotsCard = (n) => { const e = card('num.dots.' + n, ...at('cue'), { w: 160, tag: 'div' }); pop(e); return e; };
// 끄덕 · 도리도리
export async function yesNo(c, right, check) {
  const P = lay('hold', 2, { w: 200, gap: 160 }), B = ['num.yes', 'num.no'].map((f, i) => { const e = put(f, P[i], { cls: 'inn' }); e.setAttribute('aria-label', i ? '아니야' : '맞아'); return e; }), R = B[right ? 0 : 1]; await c.ask();
  for (;;) { const e = await c.pick(B, R); if (e === R) break; await c.wrong(); await check(); c.again(); }
  glow(R, true); await quiet(c.t); await J.wait(.3, c.t); leave(B);
}
// 둘 가운데 하나. opts 는 이름, 놓이는 자리는 섞는다
export function two(opts, face, z = 'hold', o = {}) { const P = lay(z, 2, { w: 190, gap: 130, ...o }), L = shuffle(opts); const C = L.map((k, i) => { const e = put(face(k), P[i], { cls: o.cls }); e._k = k; return e; }); return { C, of: (k) => C.find((e) => e._k === k) }; }

const css = document.createElement('style'); css.textContent = `#dots{display:none!important}.ndots{position:absolute;left:50%;top:1.1cqw;transform:translateX(-50%);display:flex;gap:.8cqw;z-index:960;pointer-events:none}.ndots i{width:1.9cqw;height:1.9cqw;border-radius:50%;background:rgba(255,255,255,.75);box-shadow:inset 0 0 0 .25cqw #fff}.ndots i.on{background:var(--gold);box-shadow:inset 0 0 0 .25cqw #fff,0 .2cqw 0 #d79a1e}
.aband .ic svg{visibility:hidden}.ui.npaw{width:4.6cqw;pointer-events:none;z-index:900;animation:pop .25s}.nset{position:relative;width:100%;height:100%;display:block}.nset>span{position:absolute;transform:translate(-50%,-50%);transition:left .5s,top .5s}.nset .art{width:100%!important;display:block}.nset>span.ex{filter:drop-shadow(0 0 .5cqw #ffb300) drop-shadow(0 0 .9cqw #ffd84d)}
.nplate{border-radius:50%!important;background:radial-gradient(ellipse at 50% 46%,#fff 0 56%,#eef3f8 57% 64%,#fff 65%)!important;box-shadow:0 .6cqw 0 #cfd8e2!important}.nrow{border-radius:2cqw!important;background:rgba(255,255,255,.93)!important}.fc.nplate,.fc.nrow{transition:left .5s,top .5s,width .5s,height .5s,transform .3s}
.ui.nmat{border-radius:50%;background:rgba(255,255,255,.8);box-shadow:0 .5cqw 0 rgba(120,90,40,.14);pointer-events:none;z-index:300}.ncnt{pointer-events:none}.ncnt::after{content:"";position:absolute;left:18%;right:18%;bottom:-8%;height:10%;border-radius:50%;background:var(--gold)}.bob>*{animation:nbob 1.8s ease-in-out infinite}@keyframes nbob{50%{translate:0 -.9cqw;rotate:4deg}}.nstone .art{width:calc(var(--w)*.66)}.twk2{box-shadow:0 0 0 .4cqw #fff,0 0 0 .8cqw var(--gold)!important}
.nroad{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}`; document.head.append(css);
