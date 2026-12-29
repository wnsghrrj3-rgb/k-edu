// 수와 모양의 놀이가 같이 쓰는 살림: 말(모두 area.say) · 한 판의 흐름 · 짚으며 세기 · 자리.
// 틀의 makeCtx 를 그대로 받아, 말하는 곳만 영역의 말 줄로 바꾸고 문장 사이를 area.rules 의 값만큼 띄운다
import { area, HERE, F, J, kit } from '../../api.js';
export { area, HERE, F, J, kit };
export const { V } = F, N = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열하나', '열둘', '열셋', '열넷', '열다섯', '열여섯', '열일곱', '열여덟', '열아홉', '스물'], RN = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구', '십'], NTH = ['', '첫째', '둘째', '셋째', '넷째', '다섯째'], ALL = N.map((w) => w && `모두 ${w}!`), LETS = '같이 해 보자', { UI } = kit;
export const { lay, at, put, card, move, glow, sfx, leave, shuffle, pop, dogHit, DOG, Z } = kit, { mk } = F;
// 숫자 카드를 누르면 읽는 이름과 세는 이름이 이어서 들린다. 0 은 「영, 하나도 없어!」
export const dsay = (n) => (n ? `${RN[n]}, ${N[n]}!` : '영, 하나도 없어!'), STAGE = Math.max(1, Math.min(3, area.stage(HERE)));
const lines = await fetch(new URL('../voice/lines.json', import.meta.url)).then((r) => r.json()), ID = new Map(lines.map((l) => [l.text, l.id]));
export const hasLine = (s) => ID.has(s);
let last = Promise.resolve(), endAt = -1e9, TAP = 0;      // TAP: 아이가 누른 수
const speak = (s) => { if (!ID.has(s)) throw new Error('말 줄에 없다: ' + s); const m = /^모두 (.+)!$/.exec(s), off = m ? big(m[1]) : null; return area.say(lines, ID.get(s)).finally(() => { endAt = performance.now(); if (off) off(); }); };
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

// ── 낱말 글자(지도 7절 5 · 6: 안내 글은 숨겨도 낱말 글자는 늘 보인다). 글자는 틀의 area.word 로 얹고, 첫 낱자 빛깔(lead)은 쓰지 않는다
const WORDS = Object.assign({ 'w.long': '길다', 'w.short': '짧다', 'w.heavy': '무겁다', 'w.light': '가볍다', 'w.tall': '크다', 'w.small': '작다' }, ...await Promise.all([...new Set([1, STAGE])].map((n) => fetch(new URL(`../s${n}/words.json`, import.meta.url)).then((r) => (r.ok ? r.json() : {})).catch(() => ({})))));
export const relWord = (k) => WORDS['w.' + k];
// 그림 이름 → 글자. 점 카드 · 손 · 숫자 카드는 수 낱말
export const wordOf = (f) => { const k = String(f || '').replace(/^num\./, '').replace(/@.*$/, ''), m = /^(dots|hand2?|digit)\.(\d+)$/.exec(k), l = /^len\.(\w+)\./.exec(k); return m ? (+m[2] ? N[m[2]] : m[1] === 'digit' ? RN[0] : '') : WORDS['num.' + (l ? l[1] : k)] || ''; };
// 말 속의 낱말이 들리는 동안 그 글자가 빛난다(「빵 셋 주세요」의 「빵」). 혼자 하는 판의 물음에서는 답을 알려 주지 않도록 보기의 글자는 빛나지 않는다
const REL = { 많다: /많/, 적다: /적/, 같다: /둘이 똑같|똑같이 나/, 길다: /길/, 짧다: /짧/, 무겁다: /무거/, 가볍다: /가벼/, 크다: /큰|커|크/, 작다: /작/ }, JOSA = /^(은|는|이|가|을|를|만|하고|와|과|로|도|엔)?$/; let said = '', hush = null;
const inSay = (w) => (REL[w] ? REL[w].test(said) : /^(둘이 똑|하나도)|짝을 찾/.test(said) ? false : w.includes(' ') ? said.includes(w) : said.split(/[\s,.!?]+/).some((x) => x.startsWith(w) && JOSA.test(x.slice(w.length)))), bareSay = (s) => s.replace(/[\s.,!?]/g, '');
const show = () => { for (const s of document.querySelectorAll('.aword')) { const on = !!said && inSay(s.dataset.word) && !(s._q && hush && bareSay(hush) === bareSay(said)); s.classList.toggle('lit', on); if (s.parentElement) s.parentElement.classList.toggle('wlit', on); } };
let hearN = 0; export function hear() { kit.words.on = false; V.setHear((text) => { const k = ++hearN; said = String(text || ''); show(); return () => { if (k === hearN) { said = ''; show(); } }; }); }      // 틀의 글자 얹기(첫 낱자 빛깔이 있다)를 끄고 여기서 얹는다
export const hushFor = (line) => { hush = line; };
// 카드에 얹기. q = 보기(고를 것)
export function tag(e, text = wordOf(e._f), o = {}) { if (!text) return e; const s = area.word(e, { text, lang: 'ko', lead: false }); if (s) { if (parseFloat(s.style.fontSize) < 2.4) s.style.fontSize = '2.4cqw'; s._q = !!o.q; if (said) show(); } return e; }
// 무리의 이름이나 견주는 말: 따로 놓이는 딱지. 누르면 그 말이 한 번 더 들린다
export function gtag(text, x, y, o = {}) {
  if (!text) return null; const e = mk('div', 'ngl ' + (o.cls || ''), x, y, `<span class="aword" data-word="${text}" lang="ko">${text}</span>`), line = o.line || text; e._x = x; e._y = y; if (hasLine(line)) { e.setAttribute('aria-label', text); e.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); if (!V.busy()) word(line); }); } else e.style.pointerEvents = 'none'; if (said) show(); return e;
}
// 누른 물건 위에 떴다가 1초 뒤 옅어지는 수 낱말
export function fly(text, x, y) { F.ui.querySelectorAll('.nfly').forEach((e) => e.remove()); const e = mk('div', 'nfly', x, Math.max(158, y), `<span class="aword" data-word="${text}" lang="ko">${text}</span>`); setTimeout(() => e.classList.add('off'), 1000 / J.speed); setTimeout(() => e.remove(), 1400 / J.speed); if (said) show(); return e; }
const above = (e) => (e._fh || (parseFloat(e.style.height) || 9) * 12.8 / 2) + 14;
export const flyOn = (e, text) => fly(text, e._x, e._y - above(e));
// 맺는 말 「모두 셋!」: 말하는 동안 가운데 위에 크게
function big(text) { const e = document.createElement('div'); e.className = 'nbig'; e.innerHTML = `<span data-word="${text}" lang="ko">${text}</span>`; F.stage.append(e); F.stage.classList.add('nbigon'); return () => { e.remove(); if (!F.stage.querySelector('.nbig')) F.stage.classList.remove('nbigon'); }; }

export function makeNum(t, r, mode) {
  const c = kit.makeCtx(t, r, mode, false);
  const pick0 = c.pick; c.pick = async (...a) => { const e = await pick0(...a); TAP++; return e; };
  c.talk = (s, min) => talk(t, s, { min }); c.say = (s) => soft(t, s); c.tell = (s) => (c.demo ? c.talk(s) : c.say(s)); c.again = () => { hushFor(mode === 'alone' && c.misses < 2 ? c.line : null); soft(t, c.line); };
  c.count = (n, e, w = N[n]) => { if (e) flyOn(e, w); return c.demo ? talk(t, w, { tight: true, min: c.fast ? .2 : .5 }) : void word(w); };
  c.ask = async (s = r.say) => { c.line = s; hushFor(mode === 'alone' ? s : null); await c.enter(); if (c.demo) { if (!c.shown) await c.talk(UI.demo); c.shown = 1; await c.talk(s); } else if (mode === 'together' && !c.shown) { c.shown = 1; soft(t, LETS, s); } else soft(t, s); };
  // 틀림: 소리도 표시도 없다. 갸웃하고 「같이 해 보자」. 두 번째부터는 다음 고르기에서 답이 빛난다
  c.wrong = async (s = LETS) => { c.misses++; F.turn('jo'); F.miss(); await Promise.all([J.hmm(t), s ? c.talk(s) : null]); };
  c.right = async (big) => { await quiet(t); F.turn('jo', 'bright'); sfx('spark'); await J.good(t, big); };
  return c;
}
// 조림이 발이 하나씩 짚는다
const paw = (x, y) => { const e = mk('div', 'npaw', x, y, kit.Art.html('paw')); return e; };
export async function point(c, e, fn) { const p = paw(e._x + (e._pw || 34), e._y + (e._ph || 34)); glow(e, true); kit.hopEl(e); try { await fn(); } finally { p.remove(); glow(e, false); } }
// 처음부터 짚으며 세고 「모두 셋!」
export async function recount(c, els, after, names) { for (const [i, e] of els.entries()) { const w = names ? names[i] : N[i + 1]; await point(c, e, () => { flyOn(e, w); return talk(c.t, w, { tight: true, min: .75 }); }); } if (after) await c.talk(after); }
// 조림이가 「멍」으로 센다(말로는 몇이라고 하지 않는다). 센 만큼 점 카드가 선다
export async function barks(c, n, els) { for (let i = 0; i < n; i++) { J.dog.s = .08; const say = () => talk(c.t, '멍', { tight: true, min: .6 }); if (els) await point(c, els[Math.min(i, els.length - 1)], say); else { const b = card('num.woof', ...at('play'), { w: 210, tag: 'div', cls: 'thing' }); pop(b); await say(); b.remove(); await J.wait(.25, c.t); } } }
export const noteCard = (n, kind = 'dots') => { const e = tag(card(`num.${kind}.${n}`, ...at('cue'), { w: 160, tag: 'div' })); pop(e); return e; }, dotsCard = (n) => noteCard(n);
export const reface = (e, f) => { kit.setFace(e, f); tag(e); pop(e); };
// 끄덕 · 도리도리
export async function yesNo(c, right, check) {
  const P = lay('hold', 2, { w: 200, gap: 160 }), B = ['num.yes', 'num.no'].map((f, i) => { const e = put(f, P[i], { cls: 'inn' }); e.setAttribute('aria-label', i ? '아니야' : '맞아'); return e; }), R = B[right ? 0 : 1]; await c.ask();
  for (;;) { const e = await c.pick(B, R); if (e === R) break; await c.wrong(); await check(); c.again(); }
  glow(R, true); await quiet(c.t); await J.wait(.3, c.t); leave(B);
}
// 둘(셋) 가운데 하나. opts 는 이름, 놓이는 자리는 섞는다. 그림 아래에 이름이 뜬다
export function two(opts, face, z = 'hold', o = {}) { const P = lay(z, opts.length, { w: 190, gap: opts.length > 2 ? 70 : 130, ...o }), L = shuffle(opts); const C = L.map((k, i) => { const e = put(face(k), P[i], { cls: o.cls }); e._k = k; return tag(e, o.word ? o.word(k) : wordOf(face(k)), { q: true }); }); return { C, of: (k) => C.find((e) => e._k === k) }; }
// 고른 카드의 이름을 말한다(글자가 같이 빛난다). 숫자 카드는 「삼, 셋!」
export async function name(c, e, o = {}) { const m = /^num\.digit\.(\d+)$/.exec(e._f || ''), s = m ? dsay(+m[1]) : wordOf(e._f); if (s && hasLine(s)) await talk(c.t, s, { tight: true, min: .4, ...o }); }

const css = document.createElement('style'); css.textContent = `#dots{display:none!important}.ndots{position:absolute;left:50%;top:1.1cqw;transform:translateX(-50%);display:flex;gap:.8cqw;z-index:960;pointer-events:none}.ndots i{width:1.9cqw;height:1.9cqw;border-radius:50%;background:rgba(255,255,255,.75);box-shadow:inset 0 0 0 .25cqw #fff}.ndots i.on{background:var(--gold);box-shadow:inset 0 0 0 .25cqw #fff,0 .2cqw 0 #d79a1e}
.aband .ic svg{visibility:hidden}.ui.npaw{width:4.6cqw;pointer-events:none;z-index:900;animation:pop .25s}.nset{position:relative;width:100%;height:100%;display:block}.nset>span{position:absolute;transform:translate(-50%,-50%);transition:left .5s,top .5s}.nset .art{width:100%!important;display:block}.nset>span.ex{filter:drop-shadow(0 0 .5cqw #ffb300) drop-shadow(0 0 .9cqw #ffd84d)}
.nplate{border-radius:50%!important;background:radial-gradient(ellipse at 50% 46%,#fff 0 56%,#eef3f8 57% 64%,#fff 65%)!important;box-shadow:0 .6cqw 0 #cfd8e2!important}.nrow{border-radius:2cqw!important;background:rgba(255,255,255,.93)!important}.fc.nplate,.fc.nrow{transition:left .5s,top .5s,width .5s,height .5s,transform .3s}
.ui.nmat{border-radius:50%;background:rgba(255,255,255,.8);box-shadow:0 .5cqw 0 rgba(120,90,40,.14);pointer-events:none;z-index:300}.ncnt{pointer-events:none}.ncnt::after{content:"";position:absolute;left:18%;right:18%;bottom:-8%;height:10%;border-radius:50%;background:var(--gold)}.bob>*{animation:nbob 1.8s ease-in-out infinite}@keyframes nbob{50%{translate:0 -.9cqw;rotate:4deg}}.nstone .art{width:calc(var(--w)*.66)}.twk2{box-shadow:0 0 0 .4cqw #fff,0 0 0 .8cqw var(--gold)!important}
.fc.haswd:not(.thing):not(.binl) .art{width:calc(var(--w)*.96)}.nrot{display:grid;place-items:center;width:100%}.binl{width:11cqw;height:9.8cqw}.binl.haswd .art{width:6.4cqw}
.aword{font-size:2.7cqw}.ui.ngl{z-index:830}.ngl>.aword,.nfly>.aword{position:static;display:block;transform:none;background:rgba(255,255,255,.95);border-radius:99px;padding:.1em .55em;box-shadow:0 .2cqw .5cqw rgba(90,60,20,.18)}.ngl>.aword.lit,.nfly>.aword.lit{background:#ffe07a}
.ui.nfly{z-index:905;pointer-events:none;transition:opacity .35s}.nfly>.aword{font-size:3.2cqw}.nfly.off{opacity:0}
.nbig{position:absolute;left:50%;top:4.6cqw;transform:translateX(-50%);z-index:970;pointer-events:none;animation:pop .3s}.nbig>span{display:block;font:900 4.4cqw/1.1 "Noto Sans KR",sans-serif;color:#3b2f25;background:#ffe07a;border-radius:99px;padding:.02em .7em .08em;box-shadow:0 0 0 .4cqw #fff,0 .5cqw 1.2cqw rgba(120,80,0,.3)}.nbigon #guide{visibility:hidden}
.ui.nten{display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:1fr 1fr;background:rgba(255,255,255,.94);border-radius:1.2cqw;box-shadow:0 .5cqw 0 rgba(120,90,40,.2);z-index:300;pointer-events:none;overflow:hidden}.nten i{background:#f1f8fd;box-shadow:inset 0 0 0 .14cqw #dcc7a2}.nten.full10{box-shadow:0 0 0 .5cqw var(--gold),0 0 2cqw .5cqw #ffd84d}.nten.full10 i{background:#fff6d6}
.nit{transition:left .3s,top .3s,opacity .3s,width .3s,height .3s}.ui.nback{background:none;border:0;padding:0;z-index:700;border-radius:50%;cursor:pointer}.nback::after{content:"";position:absolute;inset:.8cqw;border-radius:50%;border:.35cqw dashed rgba(239,111,90,.75)}.ui.nnum{font:900 3.6cqw/1.2 "Noto Sans KR",sans-serif;color:#8a6a3c;background:rgba(255,255,255,.9);border-radius:99px;padding:0 1.6cqw;pointer-events:none;z-index:400}
.nload{position:absolute;left:18%;right:18%;top:30%;display:flex;justify-content:center;pointer-events:none}.nload .art{width:5cqw!important;margin:0 -.9cqw}.nbasket.press{scale:.94}.ui.nghost{border:.35cqw dashed #cdbd9f;border-radius:50%;pointer-events:none;z-index:500}
.nstrip .ngrid{display:grid;grid-template-columns:repeat(10,1fr);width:96%;height:92%;align-items:center;justify-items:center}.ngrid>span{width:92%;height:100%;display:grid;place-items:center;border-radius:.8cqw}.ngrid .art{width:100%!important;max-width:5.6cqw}.nstrip .ngrid>span{max-height:6.6cqw}.ngrid>span.ex{background:#ffe9a6}
.nstrip,.ntray{background:#f1f8fd!important}.nopen{translate:0 -13cqw;rotate:24deg;opacity:0;transition:translate .5s,rotate .5s,opacity .6s .2s}.ui.nbond{display:flex;gap:1cqw;background:rgba(255,255,255,.92);border-radius:99px;padding:.8cqw 1.4cqw;pointer-events:none;z-index:400}.nbond i{width:3.06cqw;height:3.06cqw;border-radius:50%;box-shadow:inset 0 0 0 .3cqw #d9c8a6}.nbond i.a{background:#ef6f5a;box-shadow:none}.nbond i.b{background:#5aa7e6;box-shadow:none}
.ui.nstair{display:grid;grid-auto-rows:1fr;z-index:420;pointer-events:none}.nstair i{background:#ffc05c;box-shadow:inset 0 0 0 .2cqw #d98d1c;border-radius:.5cqw}.nstair.empty{border:.4cqw dashed #cdbd9f;border-radius:.8cqw;background:rgba(255,255,255,.5)}.ngrow{animation:ngrow .6s ease-out}@keyframes ngrow{from{clip-path:inset(100% 0 0 0)}to{clip-path:inset(0)}}
.nfoot{transition:left .3s,top .3s;z-index:640!important}.nwent{filter:brightness(1.12) saturate(1.2)}.ui.nline{width:62cqw;height:1.2cqw;border-radius:99px;background:rgba(150,110,60,.28);pointer-events:none;z-index:300}.nblast{animation:nblast 1s ease-in forwards}@keyframes nblast{20%{translate:0 .8cqw}100%{translate:0 -60cqw}}
.ui.ncase{background:#b77f48;border-radius:1.4cqw;box-shadow:0 .7cqw 0 #8a5a2c;pointer-events:none;z-index:300}.fc.ndraw{border-radius:.9cqw!important;background:#e9c08c!important;box-shadow:inset 0 0 0 .25cqw #b77f48!important}.fc.ndraw.can{background:#ffd9a3!important;box-shadow:inset 0 0 0 .4cqw var(--gold)!important}.ndraw>i{width:6cqw;height:1.5cqw;border-radius:99px;background:#9b6735}.ndraw>span{display:flex}.ndraw>span .art{width:6cqw!important}.fc.ndraw.nout{background:#7a5230!important}
.nlong{justify-items:start!important;padding-left:1.2cqw!important}.nlong .nlen{translate:var(--off,0) 0;transition:translate .6s}.nlong.nends::before{content:"";position:absolute;left:1.1cqw;top:6%;bottom:6%;width:.35cqw;background:var(--coral);border-radius:9px}.ndoll{align-items:end!important;padding-bottom:.6cqw!important}.ndoll.nends::before{content:"";position:absolute;left:8%;right:8%;bottom:.4cqw;height:.35cqw;background:var(--coral);border-radius:9px}.nbtn{font:800 2.1cqw "Noto Sans KR",sans-serif;color:#4a3a2a;white-space:nowrap}
.ui.npost{width:3cqw;height:12cqw;background:#b77f48;border-radius:.6cqw;z-index:380;pointer-events:none}.npost::after{content:"";position:absolute;left:-4cqw;right:-4cqw;bottom:-1.2cqw;height:1.8cqw;background:#9b6735;border-radius:.8cqw}.ui.nbeam{width:38cqw;height:1.5cqw;border-radius:99px;background:#d99a58;box-shadow:0 .3cqw 0 #a86b30;transition:rotate .7s;z-index:400;pointer-events:none}.ui.npan{width:14.5cqw;height:2.6cqw;border-radius:.6cqw .6cqw 9cqw 9cqw;background:#ffd34d;box-shadow:0 .3cqw 0 #c99516;transition:left .7s,top .7s;z-index:410;pointer-events:none}
.ntrace{width:50cqw!important;height:42cqw!important}.w-free .road{stroke-width:15;opacity:.14}.nhop{animation:nhop .5s ease-in-out 2}@keyframes nhop{40%{translate:0 -1.6cqw;scale:1.04}}
#guide .n{display:none!important}.thing.twk2{box-shadow:none!important}.thing.twk2>.art{filter:drop-shadow(0 0 .4cqw #ffb300) drop-shadow(0 0 .8cqw #ffd84d)}
.fc.haswd:has(.ndigit){--dw:calc(var(--w)*.72)}.fc.haswd:has(.ndigit) .wpic{height:76%}.fc.haswd:has(.ndigit) .wpic .art{width:var(--dw)!important}.fc.haswd:has(.ndigit)>.aword{font-size:max(2.3cqw,calc(var(--w)*.17))!important}
.fc[data-f^="num.len."] .art{width:calc(var(--w)*.98)!important}
.nroad{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}`; document.head.append(css);
