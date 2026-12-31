// 노래와 그리기의 방법들이 같이 쓰는 살림: 한 판의 흐름 · 조림이의 손 놀이 · 발과 손가락 · 벽에 걸 그림.
// 틀의 makeCtx 를 그대로 받아, 말하는 곳만 영역의 말 줄(say.js)로 바꾼다. 틀린 소리와 표시는 없다: 갸웃하고 「같이 해 보자」, 두 번째에는 맞는 것이 빛난다
import { area, HERE, F, J, Place, kit } from '../../api.js';
import { ownHtml, COLORS, REG } from '../art/art.js';
import { LETS, hasLine, quiet, talk, soft, tapped, sayWord, byWord } from './say.js';
import { tag, plate, wordOf } from './word.js';
import * as Tone from '../sound/tone.js';
import { setSign } from '../sound/song.js';
import '../art/more.js';
export { area, HERE, F, J, Place, kit, Tone, COLORS, LETS, quiet, talk, soft, tapped, hasLine, sayWord, tag, plate, wordOf };
export const { V, mk } = F, { lay, at, glow, sfx, leave, shuffle, pop, hopEl, DOG, Z } = kit, art = (k) => 'art.' + k, nameOf = (k) => (REG.items['art.' + k] || {}).name || k;
// 카드 하나. 자리표에 낱말이 있으면 그림 아래에 글자가 붙는다(word: false 면 붙이지 않는다)
export const card = (f, x, y, o = {}) => { const e = kit.card(f, x, y, o); if (o.word === false) e.dataset.noword = 1; return o.word === false || !f.startsWith('art.') ? e : tag(e, f.slice(4).replace(/^(stp|tube)\./, ''), o.text ? { text: o.text } : {}); }, put = (f, p, o = {}) => card(f, p.x, p.y, { w: p.w, h: p.h, ...o });
setSign((k) => { const e = card('art.' + k, 1150, 430, { w: 150, tag: 'div', z: 870 }); e.classList.add('speedsign'); return e; });
export const AUTO = () => !!window.__auto;      // 자리 검사가 스스로 누를 때

export function makeArt(t, r, mode, o = {}) {
  const c = kit.makeCtx(t, r, mode, false); c.once = !!o.once; c.ok = true;      // once: 졸업선 · 살펴보기(한 번씩만). ok: 이 판이 된 것인가
  const pick0 = c.pick; c.pick = async (...a) => { const e = await pick0(...a), w = byWord(e) && e.querySelector(':scope > .aword'); tapped(); if (w) await sayWord(w.dataset.word, (e._f || '').slice(4)); return e; };      // 글자를 눌렀으면 그 낱말을 한 번 더 들려주고 이어 간다
  const carry0 = c.carryTo; c.carryTo = async (...a) => { const e = await carry0(...a); tapped(); return e; };
  c.talk = (s, min) => (hasLine(s) ? talk(t, s, min) : J.wait(min || .3, t)); c.say = (s) => { if (hasLine(s)) soft(t, s); };
  // 물음. after = 말 뒤에 이어 들려줄 것(노래 한 줄 · 악기 소리). 다시 들려줄 때도 같이 나온다
  // before = 말 앞에 들려줄 것
  c.ask = async (s = r.say, after, before) => { Object.assign(c, { line: s, after, before }); await c.enter(); if (c.demo) { if (before) await before(); await c.talk(s, .5); if (after) await after(); } else soft(t, mode === 'together' && !c.lets ? LETS : '', before, s, after); c.lets = 1; };
  c.again = () => soft(t, c.before, c.line, c.after);
  // 끝까지 듣고 시작하는 물음(노래가 나오는 판)
  c.tellAll = async (s = r.say) => { c.line = s; await c.enter(); if (mode === 'together' && s !== LETS) await c.talk(LETS); await c.talk(s); };
  c.wrong = async (s = LETS) => { c.misses++; c.ok = false; F.turn('jo'); F.miss(); await quiet(t); await Promise.all([J.hmm(t), s ? c.talk(s) : null]); };
  c.right = async (big) => { await quiet(t); F.turn('jo', 'bright'); sfx('spark'); await J.good(t, big); };
  return c;
}
// 내 차례를 연다: 누를 것에 표를 달고(자리 검사가 읽는다), 닫는 함수를 돌려준다
export function mine(...els) { els = els.flat(); els.forEach((e) => { e.dataset.tap = '1'; e.dataset.want = '1'; }); F.turn('me'); F.snap(); return () => { els.forEach((e) => { delete e.dataset.tap; delete e.dataset.want; }); F.turn('jo', true); }; }
// 검사가 읽는 할 일: { kind, pts() → 화면의 점들, 끌 것이면 drag: true }
export const todo = (x) => { window.__art = x || null; };
export const board = () => F.stage.getBoundingClientRect();
export const toStage = (ev) => { const b = board(); return [(ev.clientX - b.left) / b.width * 1280, (ev.clientY - b.top) / b.height * 720]; };
export const toPage = ([x, y]) => { const b = board(); return [b.left + x / 1280 * b.width, b.top + y / 720 * b.height]; };

// ── 조림이의 손 놀이. 새 것이 시작되면 앞의 것은 그친다. beat 는 한 박의 초
let turnNo = 0;
export const stopMotion = () => { turnNo++; J.dog.rock = false; if (J.dog.cyc == null) J.dog.lean = 0; };
const show = (k, my) => { const e = mk('div', 'ashow', 0, 0, ownHtml(k)); (async () => { while (e.isConnected && my === turnNo) { const [x, y] = J.point(1.02, .3); F.mv(e, Math.min(1180, x + 40), Math.max(230, y)); await new Promise((r) => setTimeout(r, 60)); } e.remove(); })(); return e; };
export async function motion(k, t, sec = 3, beat = .75) {
  const my = ++turnNo, on = () => my === turnNo, d = J.dog; await J.want(['laugh', 'wave', 'wink', 'sit0', 'sit1', 'sit2', 'sit3', 'sleep', 'jump', 'side0'], t); if (!on()) return; J.calm(); d.rock = true;
  const each = async (fn) => { const n = Math.max(1, Math.round(sec / beat)); for (let i = 0; i < n && on(); i++) { fn(i); await J.wait(beat, t); } }, sway = async (deg, f = 1) => J.tween(sec, (p) => { if (on()) d.lean = Math.sin(p * sec / beat * Math.PI * f) * deg; }, t), hit = () => { d.s = .1; };
  let e = null; const set = (s) => { if (d.sprite !== s) J.setSprite(s, .1); };
  if (k === 'dori') { set('sit0'); await sway(.2, 2); }                                                                                     // 고개를 도리도리
  else if (k === 'jjak' || k === 'clap') { set('laugh'); await each(() => { hit(); const [x, y] = J.point(.5, .74); J.sparks(x, y); }); }              // 짝짜꿍
  else if (k === 'gonji') { await each((i) => { set(i % 2 ? 'sit1' : 'wave'); hit(); }); }                                                       // 콕콕
  else if (k === 'jaem') { await each((i) => { set(i % 2 ? 'wink' : 'laugh'); d.s = i % 2 ? -.12 : .12; }); }                                       // 쥐었다 폈다
  else if (k === 'sleep' || k === 'baby') { set('sleep'); await sway(.05); }
  else if (k === 'smile') { set('laugh'); await sway(.09); }
  else if (k === 'hide') { set('sit3'); await each((i) => { d.s = i % 2 ? .05 : -.18; }); }
  else if (k === 'yum') { set('laugh'); await each(() => { hit(); J.fx('crumb', ...J.point(.6, .42), null, { '--dx': (Math.random() * 6 - 3) + 'cqw', '--dy': '4cqw' }); }); }
  else if (k === 'jorim' || k === 'all' || k === 'drum' || k === 'janggu' || k === 'pat') { set('laugh'); if (k !== 'jorim') e = show(k, my); await each(() => { hit(); if (e) hopEl(e); }); }
  else if (k === 'hop' || k === 'hurray' || k === 'boo') { e = show(k, my); await each((i) => { set(i % 2 ? 'laugh' : 'jump'); d.s = i % 2 ? .12 : -.16; }); }                  // 폴짝 · 만세 · 왁
  else if (k === 'turn') { e = show(k, my); await each((i) => { set(['sit1', 'side0', 'sit2', 'sit0'][i % 4]); }); }                                          // 뒤를 돈다
  else if (k === 'ground' || k === 'sit') { e = show(k, my); set('sit3'); await each((i) => { d.s = i % 2 ? .04 : .2; }); }                                      // 땅을 짚는다
  else if (k === 'legs' || k === 'knee') { e = show(k, my); set('laugh'); await each(() => { hit(); if (e) hopEl(e); const [x, y] = J.point(k === 'knee' ? .3 : .6, .92); J.sparks(x, y); }); }
  else if (k === 'loud' || k === 'soft') { e = show(k, my); set(k === 'loud' ? 'laugh' : 'sit0'); await each(() => { d.s = k === 'loud' ? .16 : .04; if (e) hopEl(e); Tone.inst(k === 'loud' ? 'bigdrum' : 'smalldrum'); }); }      // 크게 · 작게 친다
  else { e = show(k, my); set('laugh'); await Promise.all([sway(.08), each(() => { if (e) hopEl(e); })]); }                                              // 그 줄의 그림을 들어 보인다
  if (e) e.remove(); if (on()) { d.rock = false; d.lean = 0; J.setSprite('sit0', .14); J.calm(); }
}

// ── 조림이 발(치기) · 손가락(누르고 끄는 시늉)
export function paw(x, y) { const e = mk('div', 'apaw', x, y - 120, kit.Art.html('paw')); return { el: e, hit(px = x, py = y) { F.mv(e, px, py); e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }, remove() { e.remove(); } }; }
const HAND = '<svg viewBox="0 0 60 76"><path d="M20 40 V11 a6.5 6.5 0 0 1 13 0 V32 l3 .4 a6 6 0 0 1 7 2 a6 6 0 0 1 7 3 a6 6 0 0 1 6 6 V54 q0 18 -18 18 H32 q-9 0 -14 -8 L6 48 q-3 -5 1 -8 q5 -3 9 1z" fill="#fff" stroke="#4a3a2a" stroke-width="3.4" stroke-linejoin="round"/></svg>';
export function finger(x, y, html) { const e = mk('div', 'afinger' + (html ? ' own' : ''), x, y, html || HAND); return { el: e, to: (px, py) => F.mv(e, px, py), remove() { e.remove(); } }; }
export const crayon = (k, cls = '') => ownHtml(k, cls);

// ── 벽에 걸 것: 칠하거나 그린 것을 모아 두었다가 끝 장면에서 벽에 건다(많아야 셋)
export const WALL = [];
export const hang = (html) => { WALL.push(html); if (WALL.length > 3) WALL.shift(); };
export const framed = (html) => `<div class="aframe"><div>${html}</div></div>`;
export function hangAll() { const X = [300, 640, 980]; WALL.forEach((h, i) => { const e = mk('div', 'ahang', WALL.length === 1 ? 640 : WALL.length === 2 ? [430, 850][i] : X[i], 262, framed(h)); e.style.animationDelay = i * .15 + 's'; }); }

const css = document.createElement('style'); css.textContent = `.ui.ashow{width:9.4cqw;pointer-events:none;z-index:860;transition:none;background:#fff;border-radius:50%;padding:1cqw;box-shadow:0 .4cqw 0 rgba(120,90,40,.2)}.ashow .art{display:block;width:100%}
.ui.apaw{width:8cqw;pointer-events:none;z-index:900;transition:left .09s,top .09s}.apaw.hit{animation:apaw .28s}@keyframes apaw{0%{translate:0 -4cqw}40%{translate:0 0}100%{translate:0 -4cqw}}.apaw{translate:0 -4cqw}
.ui.afinger{width:5.6cqw;pointer-events:none;z-index:990;transition:none;transform:translate(-34%,-6%);filter:drop-shadow(0 .4cqw .3cqw rgba(60,40,10,.35))}.afinger.own{width:8cqw;transform:translate(-22%,-78%)}.afinger svg{display:block;width:100%}
.ui.asheet{border-radius:2.6cqw;background:#fff;box-shadow:0 .7cqw 0 rgba(120,90,40,.22);touch-action:none;cursor:pointer;overflow:hidden;padding:0}.asheet svg,.asheet canvas{display:block;width:100%;height:100%;pointer-events:none}.asheet.hopa,.hopa{animation:hopa .42s ease-in-out 3 alternate}@keyframes hopa{to{translate:0 -1.3cqw;scale:1.03}}
.cell.want{stroke:#ffc400!important;stroke-width:12!important;animation:cwant .7s ease-in-out infinite alternate}@keyframes cwant{to{stroke:#ff9a3d}}
.fc.patc .wpic .art{width:94%!important}.fc.patc .wpic svg{width:100%;height:auto}.speedsign{animation:hopa .4s ease-in-out 4 alternate}.ui.floatw{pointer-events:none;z-index:950;transition:none}
.crb{border-radius:2cqw}.fc.crb .wpic .art{width:calc(var(--w)*.9)!important}.fc.crb.sel{box-shadow:0 0 0 .5cqw var(--gold),0 .6cqw 0 .5cqw rgba(120,90,40,.2);transform:translate(-50%,-58%) scale(1.06)}
.ainst{background:none!important;box-shadow:none!important}.ainst .art{width:calc(var(--w)*.96)!important}.ainst.beat .art{animation:abeat .32s}.ainst.beat::after{content:"";position:absolute;inset:4%;border-radius:50%;box-shadow:0 0 0 1cqw #ffd84d,0 0 4cqw 1.6cqw rgba(255,216,77,.85);animation:aring .5s both;pointer-events:none}.ainst.hitt .art{animation:hitt .16s}@keyframes abeat{40%{scale:1.05}}@keyframes aring{to{opacity:0;scale:1.1}}@keyframes hitt{40%{scale:1.04 .92}}
.ui.apaw{filter:drop-shadow(0 0 .3cqw #fff) drop-shadow(0 0 .3cqw #fff) drop-shadow(0 .3cqw .3cqw rgba(60,30,10,.4))!important}.ui.anote{width:5cqw;pointer-events:none;z-index:930;animation:anote .9s ease-out both;transition:none}@keyframes anote{0%{opacity:0;translate:0 2cqw;scale:.4}25%{opacity:1;scale:1.1}100%{opacity:0;translate:var(--nx) -13cqw;scale:.9}}
.aframe{padding:.9cqw;border-radius:1cqw;background:#c98a52;box-shadow:inset 0 0 0 .35cqw #e6b27a,0 .6cqw .8cqw rgba(60,40,10,.3)}.aframe>div{background:#fffdf6;border-radius:.4cqw;overflow:hidden;aspect-ratio:708/570;display:grid;place-items:center}.aframe img,.aframe svg{display:block;width:100%;height:100%;object-fit:contain}
.ui.ahang{width:19cqw;pointer-events:none;z-index:420;animation:ahang .6s cubic-bezier(.3,1.5,.5,1) both}@keyframes ahang{0%{translate:0 -8cqw;opacity:0}}.ui.aflyf{pointer-events:none;z-index:940;transition:left .8s,top .8s,width .8s}.amark{position:absolute;transform:translate(-50%,-50%);width:14.4cqw;height:14.4cqw;pointer-events:none;animation:pop .3s}.amark svg{overflow:visible}.amark.twa{animation:hopa .35s ease-in-out 4 alternate}
.aroad{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke:rgba(255,255,255,.72)}.aguide{fill:none;stroke-linecap:round;stroke:#f5b83d;stroke-width:9;stroke-dasharray:.1 26}.adot{fill:#f5b83d;stroke:#fff;stroke-width:9;animation:adot .8s ease-in-out infinite alternate}@keyframes adot{to{r:36}}
.chb{transition:transform .15s,opacity .2s}.chb.glow{transform:translate(-50%,-55%) scale(1.1)}.stage #ui .fc.chb.off{opacity:.62}.stage.rest #ui .fc.ainst,.stage.rest #ui .fc.chb:not(.off),.stage.rest #ui .fc.crb.sel{filter:none!important}`; document.head.append(css);
