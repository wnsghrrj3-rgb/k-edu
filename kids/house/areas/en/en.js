// 영어 영역의 바탕(1~3단계) — 단계 · 말 줄 · 그림 · 낱말 글자 · 말하는 차례. 무대와 기억은 areas/api.js 에서만 받는다.
//   N               지금 보는 단계(주소의 ?stage= 나 아이의 단계. 아직 없는 단계면 있는 것 가운데 가장 가까운 아래)
//   say(열쇠…)      말 줄을 차례로(사이는 단계의 쉼). 누르거나 다른 말이 나오면 거기서 끝난다. 끝까지 말했으면 참
//   word(카드, 글)  그림 아래에 낱말 글자(area.word). 그 낱말이 나오는 말이 들리는 동안 빛난다
//   ctx(t, r, 모드) 공통 방법(play/methods/)에 넘기는 살림. 공통의 우리말 안내는 말하지 않고, 이 영역의 차례로 바꾼다:
//                   물음 → 맞으면 Yes! → 그 말 한 번 더 · 틀리면 누른 것의 이름 → 갸웃 → 물음 다시 · 두 번째는 답이 빛난다
import { area, start as open0, go, HERE, F, J, Place, kit, manifest, doorOf } from '../api.js?v=75';
import { drawn } from './art/draw.js';
export { area, go, HERE, F, J, Place, kit, manifest, doorOf };
// api.js 가 넘겨주지 않는 공통 부품(방법의 표 · 마이크 · 획)은 api.js 가 부르는 바로 그 판 번호로 부른다(무대가 두 벌이 되지 않는다)
const API = new URL('../api.js?v=75', import.meta.url).href, MI = new URL(/from '([^']*methods\/index\.js[^']*)'/.exec(await fetch(API).then((r) => r.text()))[1], API), ver = MI.search;
export const [{ METHODS }, Mic, { strokesOf }] = await Promise.all([import(MI.href), import(new URL('../voice/mic.js' + ver, API).href), import(new URL('strokes.js' + ver, MI).href)]);
export const V = F.V, { sfx } = F, DOOR = doorOf(HERE), HOME = new URL('./', import.meta.url).href;

// ── 단계
const man = await manifest(HERE), peek = +new URLSearchParams(location.search).get('stage') || 0, wantN = area.stage(HERE);
export const STAGES = Object.keys(man.stages).map(Number).filter((n) => man.stages[n].ready || n === peek), N = STAGES.filter((n) => n <= wantN).at(-1) || STAGES[0], RULE = area.rules(N), TWICE = N === 1;      // TWICE: 물음 앞에 낱말만 한 번 먼저(1단계)
// 아이의 진짜 단계(주소의 꼬리와 상관없이)
export const realStage = () => { const a = (F.load().areas || {})[HERE]; return (a && a.stage) || area.stage('_'); };
// 없는 단계로 들어왔으면 있는 단계를 보여 준다. 기억은 바꾸지 않고 주소의 꼬리로만
export const stay = () => { if (wantN === N) return true; const q = new URLSearchParams(location.search); q.set('stage', N); location.replace(location.pathname + '?' + q); return false; };
export const doneOf = () => ((F.load().areas || {})[HERE] || {}).done || {};
export const passed = (n = N) => !!(((F.load().areas || {})[HERE] || {}).grad || {})[n];

// ── 자료
const get = (f) => fetch(HOME + f, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
const [L, W, C, G, VO, BK, TM] = await Promise.all([get(N === 1 ? 'voice/lines.json' : `voice/lines.s${N}.json`), get(`s${N}/words.json`), get(`s${N}/chants.json`), get(`s${N}/grad.json`), get(`voice/s${N}/manifest.json`), N > 2 ? get(`s${N}/books.json`) : null, N > 1 ? get(`voice/s${N}/times.json`) : null]);
export const key = (w) => w.replace(/[ -]/g, '_'), LINE = Object.fromEntries(L.map((l) => [l.id, l])), WORD = Object.fromEntries(W.map((w) => [w.en, w])), WORDS = W.filter((w) => w.kind !== 'ph'), CHANT = Object.fromEntries(C.chants.map((c) => [c.id, c])), GRAD = G.grad, PROBE = G.probe, BOOKS = BK || [];
const files = (VO && VO.files) || {}, lens = (VO && VO.len) || {}, BYKEY = Object.fromEntries(W.map((w) => [key(w.en), w])), BYTEXT = {}; for (const l of L) (BYTEXT[l.text] = BYTEXT[l.text] || []).push(l.id);
export const textOf = (w) => (WORD[w] && WORD[w].text) || w;

// ── 모양
const CSS = `.stage .fx.word{display:none!important}
.fz .fj{display:block}.binl{width:11.4cqw;height:11.4cqw}.binl .fz .art,.binl .fj{width:8cqw}.binl .fj{max-height:8cqw}.stone .fj{max-width:62%;max-height:74%}.fc .fwith,.fc .fact{pointer-events:none}
.stage .stone{background:#fff}.wpic .fj{max-width:84%;max-height:none;height:calc(var(--w)*.86)}.wpic .fz{transform-origin:50% 60%}
.aword .el{display:inline-block}.elead .aword.lit .el,.elead .aword.lit b{display:inline-block;animation:elead .5s ease-in-out 3}@keyframes elead{40%{translate:0 -.28em;scale:1.3}70%{translate:0 0;scale:1}}
.aword.two{white-space:pre;line-height:.98;text-align:center}.aword.est{position:static;transform:none;display:inline-block;padding:0 .16em}.clab.ecl{padding:0;background:none;font-size:3.4cqw}.clab.ecl .aword{background:rgba(255,255,255,.95)}.clab.ecl .aword.lit{background:#ffe07a}
.eglyph svg{display:block;width:100%;overflow:visible}.eglyph path{fill:none;stroke:#3f8fd6;stroke-width:12.5;stroke-linecap:round;stroke-linejoin:round;transition:stroke .15s}.eglyph.lit path{stroke:#ef6f5a}.fc.wlit:has(.eglyph.lit){background:#fff3c4!important}.fc .eglyph{width:calc(var(--w)*.74)}.stone .eglyph{width:calc(var(--w)*.56)}.binl .eglyph{width:8cqw}
.eglyph.g2,.eglyph.g3{display:flex;gap:4%}.eglyph.g2 svg,.eglyph.g3 svg{flex:1 1 0;min-width:0}.fc .eglyph.g2{width:calc(var(--w)*.86)}
.eref{background:#fff;border-radius:2.4cqw}.ebig .fj{max-height:none}.eline{pointer-events:none;border-radius:2.4cqw;background:rgba(255,255,255,.95);padding:.5cqw 2cqw;text-align:center;font:700 5cqw/1.25 "Andika","Jua",sans-serif;color:var(--en);width:max-content;max-width:none;white-space:nowrap;z-index:816}
.ehole{border-radius:50%;border:.4cqw dashed rgba(255,255,255,.95);background:rgba(255,255,255,.35);pointer-events:none;z-index:300}.ehole.full{opacity:0}
.elabel{display:grid;place-items:center;border-radius:1.8cqw;background:#fff}.elabel .aword{background:none;box-shadow:none}
.stage .fc.peek:not(.inn):not(.bye){animation:none}      /* 장소 그림의 .peek 움직임(1.5초 뒤 사라짐)이 숨바꼭질 카드에 걸리지 않게 */
.peek:has(.eglyph){margin-top:-4.2cqw}.bye .eglyph{animation:none}
.fc:is([data-f="word.pillow"],[data-f="prop.plate"],[data-f="word.soft"],[data-f="word.paper"]) .art{filter:drop-shadow(0 0 .12cqw #5f7f9f) drop-shadow(0 0 .3cqw #8fb0cf)}      /* 흰 카드 위의 흰 그림: 가장자리를 또렷하게 */
.esent{white-space:pre}.esent i{font-style:normal;border-radius:.22em;padding:0 .08em;margin:0 -.08em;transition:background .12s}.esent i.v{color:var(--coral)}.esent i.on{background:#ffe07a}.ear.haswd>.wpic{top:0!important;height:100%!important}.ear>.aword{left:50%;right:auto;top:calc(100% + .7cqw);bottom:auto;transform:translateX(-50%);width:max-content;font-size:3cqw!important;padding:.1em .4em;border-radius:1.2cqw;background:#fff}.ear>.aword.lit{background:#ffe07a}.eanc{display:inline-grid;place-items:center;width:4.4cqw;height:4.4cqw;--w:4.4cqw;margin-left:.8cqw;vertical-align:middle}.eanc .art,.eanc .fj{width:4.4cqw;max-height:4.4cqw}.eblank{display:inline-block;width:.95em;height:.95em;border-radius:50%;border:.12em dashed #9cc3e6;vertical-align:-.14em;margin:0 .1em}
.stage #guide .gt:has(.esent){font-family:"Andika","Jua",sans-serif;font-weight:700;color:var(--en);font-size:1.3em;line-height:1.35}.stage #guide.mute{padding:.25cqw 1.4cqw .25cqw .5cqw}
.estone{width:100%;height:100%;border-radius:50%}
.eyn{overflow:visible!important}.eyn>.fj{height:78%}.eyn>svg{position:absolute;right:-4%;top:-6%;width:44%;overflow:visible}
.eyn.y{box-shadow:0 .6cqw 0 rgba(60,120,60,.3),inset 0 0 0 .6cqw #7fcf86!important}.eyn.n{box-shadow:0 .6cqw 0 rgba(150,90,30,.3),inset 0 0 0 .6cqw #ffb765!important}.eyn.glow{box-shadow:0 0 0 .7cqw #ffc62e,0 0 2.6cqw 1cqw rgba(255,206,60,.85)!important}
.eyn.y>.fj{animation:enod 1.5s ease-in-out infinite}.eyn.n>.fj{animation:eshake 1.5s ease-in-out infinite}
@keyframes enod{0%,60%,100%{translate:0 0}15%,45%{translate:0 9%}30%{translate:0 -4%}}@keyframes eshake{0%,60%,100%{translate:0 0;rotate:0deg}12%,36%{translate:-8% 0;rotate:-7deg}24%,48%{translate:8% 0;rotate:7deg}}
.ebeat{animation:ebeat .34s ease-out}@keyframes ebeat{40%{scale:1.1}}
.epaw{width:7cqw;pointer-events:none;z-index:900;--w:7cqw}.epaw .art{display:block;width:100%}
.esky{position:absolute;transform:translate(-50%,-50%);border-radius:2.4cqw;background:linear-gradient(#1d2759,#3b4a9c 75%,#6470bd);box-shadow:0 0 0 .7cqw #fff,0 .9cqw 0 .5cqw rgba(60,40,10,.18);pointer-events:none;z-index:300}
.estar{background:none;border-radius:50%;z-index:810;display:grid;place-items:center}.estar>svg{grid-area:1/1;width:100%;overflow:visible;transition:transform .3s,opacity .3s;opacity:.26}.estar>svg path{fill:#fff}
.estar .elt{grid-area:1/1;z-index:1;width:42%;display:flex;gap:4%;align-items:center;justify-content:center;transition:transform .3s;margin-top:7%}.estar .elt.two{width:60%}.estar .elt svg{flex:1 1 0;min-width:0;width:100%;overflow:visible}.estar .elt path{fill:none;stroke:#fff;stroke-width:14;stroke-linecap:round;stroke-linejoin:round}
.estar.on>svg{opacity:1}.estar.on>svg path{fill:#ffd84d;stroke:#fff3b8;stroke-width:4;stroke-linejoin:round}.estar.on .elt path{stroke:#2c4a86}.estar.glow{box-shadow:none!important}.estar.now>svg{transform:scale(1.22);filter:drop-shadow(0 0 1cqw #ffe98a)}.estar.now .elt{transform:scale(1.25)}.estar.now .elt path{stroke:#e2452f}.estar.now{z-index:820}.estar.tw{animation:etw .6s ease-out}@keyframes etw{40%{scale:1.3;rotate:24deg}}.estar.call>svg{opacity:.75;animation:ecall .9s ease-in-out infinite}@keyframes ecall{50%{transform:scale(1.12);filter:drop-shadow(0 0 1cqw #ffe98a)}}
@media (prefers-reduced-motion:reduce){.eyn>.fj{animation:none}}`;
{ const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }

// ── 그림. 'en.<이름>' 은 이 영역의 임시 그림(art/draw.js), 'abc.B' 'abc.b' 는 글자 카드. 나머지는 공통 자리표
const FOUR = '-12 -4 124 148', UP = '-6 -6 112 112';
export const glyph = (ch, box) => `<svg viewBox="${box || (N > 2 ? FOUR : UP)}" aria-hidden="true">${strokesOf(ch).map((d) => `<path d="${d}"/>`).join('')}${/[bdpq]/.test(ch) ? '<circle cx="50" cy="112" r="4.2" fill="#ef6f5a"/>' : ''}</svg>`;      // b d p q 는 바닥 줄에 작은 점 하나
{ const house = F.Art.html; F.Art.html = (n, cls = '') => (n.startsWith('abc.') ? `<span class="art eglyph g${n.length - 4} ${cls}" data-word="${n[4]}">${[...n.slice(4)].map((x) => glyph(x)).join('')}</span>` : n.startsWith('en.') ? drawn(n.slice(3), cls) : house(n, cls)); }
// 크기 말은 크기만 다른 같은 것(판마다 다른 물건)
const SIZED = ['card.bear', 'card.ball', 'card.apple', 'card.balloon'];
export const pic = (w, i = 0) => (w === 'big' ? 'x1.1:' + SIZED[i % 4] : w === 'small' ? 'x0.5:' + SIZED[i % 4] : w === 'hello' ? 'jo:wave' : w === 'bye-bye' ? 'jo:bow' : WORD[w].f);
export const ear = (z = 'low', fy = .45, fx = .5) => { const e = kit.card('spk', ...kit.at(z, fx, fy), { w: 124, cls: 'ear' }); e.setAttribute('aria-label', '다시 듣기'); return e; };
// 누르면 입에 물고 다니는 카드
export function bite(e) { let on = true; e.classList.add('bite'); const f = () => { if (!on || !e.isConnected) return; const [x, y] = J.point(1.04, .5); e.style.left = F.pc(x); e.style.top = (y / 7.2) + '%'; requestAnimationFrame(f); }; f(); return () => { on = false; e.classList.remove('bite'); }; }

// ── 낱말 글자
const bare = (s) => String(s || '').replace(/[\s.,!?]+$/g, '').trim().toLowerCase(), esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function word(e, text) {
  const s = area.word(e, { text, lang: 'en', lead: true }); if (!s) return null; const P = text.split(' '), st = e.closest('.stage'), u = st && st.clientWidth ? 1280 / st.clientWidth : 1, W0 = e.offsetWidth * u, H = e.offsetHeight * u, fit = (n, h) => F.pc(Math.min(H * h, (W0 > 260 ? W0 * .94 : W0 + 40) / (n * .6 + .3)));      // 긴 낱말은 카드보다 조금 넓어도 된다(작아지지 않게)
  if (P.length > 1 && text.length > 8) { s.classList.add('two'); s.innerHTML = '<b>' + esc(P[0][0]) + '</b>' + esc(P[0].slice(1)) + '\n' + esc(P.slice(1).join(' ')); s.style.fontSize = fit(Math.max(P[0].length, text.length - P[0].length - 1), .18); } else s.style.fontSize = fit(text.length, .33);
  paint(); return s;
}
export const wordHtml = (text) => `<span class="aword en est" data-word="${esc(text)}" lang="en"><b>${esc(text[0])}</b>${esc(text.slice(1))}</span>`;
const LIT = new Map(); const paint = () => { for (const s of document.querySelectorAll('.aword,.eglyph')) { const on = LIT.has(bare(s.dataset.word)); s.classList.toggle('lit', on); if (s.parentElement) s.parentElement.classList.toggle('wlit', on); } };
export const lit = (...L0) => { const K = L0.map(bare); K.forEach((k) => LIT.set(k, (LIT.get(k) || 0) + 1)); paint(); return () => { K.forEach((k) => { const n = LIT.get(k) - 1; if (n > 0) LIT.set(k, n); else LIT.delete(k); }); paint(); }; };
// 그 말 줄에 나오는 낱말(글자가 빛날 것)
export function wordsIn(id) {
  const [p, a, b] = id.split('.'); if (id === 'p.hello') return ['hello']; if (id === 'p.bye') return ['bye-bye']; if (/^(ln|lq)$/.test(p)) return [a]; if (/^(w|q|g|o|c|t|cmd)$/.test(p)) return BYKEY[a] ? [textOf(BYKEY[a].en)] : []; if (p === 'lf' || p === 'f') return BYKEY[b] ? [textOf(BYKEY[b].en)] : []; if (p === 'tw') return BYKEY[a] ? [BYKEY[a].text] : []; return [];
}
// 말 하나가 시작될 때: 그 낱말의 글자가 빛나고, 문장은 읽히는 낱말이 차례로 빛난다. 혼자 듣고 고르는 물음에서는(dark) 카드의 글자를 빛내지 않는다: 답을 알려 주는 셈이라서(1단계는 빛난다)
let dark = false, mask = '', blank = false;
export const hide = (o) => { ({ dark = false, mask = '', blank = false } = o); };
const timesOf = (id, n) => { const l = LINE[id], f = files[l.role + '|' + l.text], T = f && TM && TM[f]; if (T && T.length === n) return T; const P = l.text.split(' '), all = P.reduce((a, p) => a + p.length + 2, 0), len = f ? lens[f] / 1000 : V.dwell(l.text) * J.speed / 1000; let s = 0; const R = P.map((p) => { const at = s / all * len; s += p.length + 2; return at; }); return R; };
function hear(text) {
  const id = (BYTEXT[text] || [])[0]; if (!id) return () => {}; const off = [], tm = [], later = (s, f) => { tm.push(setTimeout(f, s * 1000 / J.speed)); };
  if (id.startsWith('l3.')) { const P = text.replace(/\.$/, '').split(', '), T = timesOf(id, text.split(' ').length); let k = 0, cur = null; P.forEach((p) => { const at = T[k]; k += p.split(' ').length; later(at, () => { if (cur) cur(); cur = lit(p); }); }); off.push(() => cur && cur()); } else { const w = wordsIn(id); if (w.length && window.__heard) window.__heard(w, id); if (w.length && !dark) off.push(lit(...w)); }
  if (/^lf\./.test(id)) { F.stage.classList.add('elead'); off.push(() => F.stage.classList.remove('elead')); }
  for (const s of F.stage.querySelectorAll(`.esent[data-k="${id}"]`)) { const I = [...s.querySelectorAll('i')], T = timesOf(id, I.length); I.forEach((e, i) => later(T[i] || 0, () => { I.forEach((x) => x.classList.toggle('on', x === e)); })); off.push(() => I.forEach((x) => x.classList.remove('on'))); }
  return () => { tm.forEach(clearTimeout); off.forEach((f) => f()); };
}

// ── 안내 줄(2단계부터): 들리는 영어 말이 글자로 보인다. 공통 방법이 적는 우리말 안내(「그건 ○○야」)는 보이지 않는다. 1단계는 안내 글이 숨는다
const FRAME = /^(I see an? |I like |It is |I have (?:an? )?|I can |I want (?:an? )?)(.+)$/;
export function sentence(id) {
  const l = LINE[id]; if (!l) return ''; if (l.role !== 'en') return esc(l.text); const P = l.text.split(' '), m = id.startsWith('f.') && FRAME.exec(l.text), w = wordsIn(id)[0], [p] = id.split('.'); let v0 = P.length, v1 = P.length;
  if (m) v0 = m[1].trim().split(' ').length; else if (w && !/^(w|tw|ln|cmd)$/.test(p)) { const n = w.split(' ').length, k = P.findIndex((_, i) => bare(P.slice(i, i + n).join(' ')).replace(/s$/, '') === bare(w).replace(/s$/, '')); if (k >= 0) { v0 = k; v1 = k + n; } }
  return `<span class="esent" data-k="${id}">${P.map((x, i) => { let s = esc(x); if (blank && /^(ln|lq)$/.test(p) && /^[A-Z][.?]$/.test(x)) s = '<b class="eblank"></b>' + x.slice(1); if (mask && bare(x) === bare(mask)) s = '_' + esc(x.slice(1)); return `<i${i >= v0 && i < v1 ? ' class="v"' : ''}>${s}</i>`; }).join(' ')}</span>` + (p === 'lf' && BYKEY[id.split('.')[2]] ? `<span class="eanc">${kit.face(pic(BYKEY[id.split('.')[2]].en))}</span>` : '');      // 「C is for cat.」: 닻 낱말의 그림도 띠에
}
let shown = '';
export const show = (html) => { if (N === 1) return; shown = html || ''; F.guide(shown || '<i></i>'); };
function watchGuide() {
  if (N === 1) return; const g = F.stage.querySelector('#guide'), fix = () => { const e = g.querySelector('.gt'); g.classList.toggle('mute', !!e && !shown); if (!e || e.dataset.en) return; e.dataset.en = '1'; e.style.display = shown ? '' : 'none'; e.innerHTML = shown; }; new MutationObserver(fix).observe(g, { childList: true }); fix();
}
export const start = (fn, o) => open0(async (t) => { V.setHear(hear); watchGuide(); await fn(t); }, o);

// ── 말
export const spec = (id) => { const l = LINE[id]; if (!l) throw new Error('말 줄에 없다: ' + id); return l.role === 'en' ? 'en1:' + l.text : l.text; };
export const lenOf = (id) => (lens[files[LINE[id].role + '|' + LINE[id].text]] || 0) / 1000;
const nap = (s) => new Promise((r) => setTimeout(r, s * 1000 / J.speed));
export async function say(...keys) {
  keys = keys.flat().filter(Boolean);
  for (const [i, k] of keys.entries()) { if (i) { const m = V.mark(); await nap(RULE.gap); if (m !== V.mark()) return false; } show(sentence(k)); const m = V.mark(); await V.say(spec(k)); if (V.mark() > m + 1) return false; }
  return true;
}
// 물음. 앉아 있으면 말이 들리는 동안 귀를 쫑긋 세운다(듣는 몸짓)
export async function ask(...keys) { const up = J.dog.sprite === 'sit0'; if (up) J.setSprite('sit2', .14); try { return await say(...keys); } finally { if (up && J.dog.sprite === 'sit2') J.setSprite('sit0', .16); } }
// 머리말이 들리는 동안에도 첫 판의 것은 놓여 있다. 말하고 누르는 것은 머리말이 끝난 뒤에(누를 것은 그때까지 흐리다)
let head = null; export const opening = (p) => { head = p; p.catch(() => {}); }; export const opened = async (t) => { if (head) { await head; head = null; F.chk(t); } };
export const headText = (s) => { shown = esc(s); };
// 박자: 진짜 시계를 따라간다. 그림이 느린 기기에서도 소리와 별이 어긋나지 않는다. at(몇 초) 까지 기다린다
export function clock(t) { const t0 = performance.now(); return async (s) => { const end = t0 + s * 1000 / J.speed; do await J.wait(Math.min(.03, Math.max(.001, (end - performance.now()) / 1000 * J.speed)), t); while (performance.now() < end); }; }
const warm = new Set();
export function preload(ids) { for (const id of ids) { const l = LINE[id], u = l && files[l.role + '|' + l.text]; if (!u || warm.has(u)) continue; warm.add(u); fetch(HOME + 'voice/' + u).catch(() => {}); } }
// 낱말만 말하는 줄: 인사말은 그 말이 곧 낱말이다. 두 낱말 말은 tw.
export const wordLine = (w) => ({ hello: 'p.hello', 'bye-bye': 'p.bye' })[w] || (WORD[w] && WORD[w].kind === 'ph' ? 'tw.' : 'w.') + key(w);

// ── 살림
const EN = (s) => typeof s === 'string' && s.startsWith('en1:');
// 카드마다 글자를 얹는다: r.texts = { 얼굴: 글 }. 공통 방법이 이미 얹은 것은 그대로. 숨바꼭질은 가리개 아래에, 상자는 딱지에
export function dress(r) {
  const T = r.texts || {}; F.ui.querySelectorAll('.fc').forEach((e) => { const w = T[e._f]; if (w && !e.classList.contains('peek') && !e.querySelector(':scope>.aword')) { const s = word(e, w); if (s && r.maskText === w) { s.querySelector('b').textContent = '_'; e._mask = s; } } });
  F.ui.querySelectorAll('.binl').forEach((e, i) => { const w = (r.btexts || [])[i]; if (!w) return; const l = F.mk('div', 'clab ecl', e.offsetLeft / F.stage.clientWidth * 1280, 0, wordHtml(w)); l.style.left = e.style.left; l.style.top = (parseFloat(e.style.top) + 9.6) + '%'; l.style.zIndex = 813; l._bin = e; });      // 상자의 딱지 아래에
  F.ui.querySelectorAll('.clab:not(.ecl)').forEach((e, i) => { e.classList.add('ecl'); e.innerHTML = wordHtml(r.labels[i]); });
}
export function ctx(t, r, mode) {
  const c = kit.makeCtx(t, r, mode, false); c.mode = mode; c.hard = 0;
  Object.defineProperty(c, 'help', { get: () => c.misses >= 2 || c.mode === 'together' });
  // 지금 묻는 것. 징검다리는 돌마다 바뀐다. asks 물음의 말 줄들 · again 다시 물을 때 · cheer 맞았을 때 Yes! 뒤에
  c.aim = (a) => { Object.assign(c, { target: a.target, name: a.names && a.names[a.ans], asks: a.asks || [], back0: a.again || a.asks || [], cheer: a.cheer || [], look: { dark: !!a.dark, mask: a.mask, blank: !!a.blank }, opts0: a.opts || [], names0: a.names || [], hit: false, praised: false, told: false, missed: null, praising: null }); }; c.aim(r);
  const quiz = async (L0) => { hide(c.look); try { return await ask(...L0); } finally { if (!c.praised) hide({ mask: c.look.mask }); } }, enter = c.enter;
  c.enter = async () => { if (!c.inn) dress(r); await enter(); await opened(t); };
  c.ask = async (s = r.say) => { await c.enter(); if (s && !EN(s)) return; if (c.demo) { await quiz(c.asks); F.chk(t); await J.wait(.3, t); } else c.asked = quiz(c.asks); };
  c.quiz = () => quiz(c.asks); c.say = (s) => (EN(s) ? F.say(s) : undefined);
  c.again = () => { F.ui.querySelectorAll('.fc.dim').forEach((e) => e.classList.remove('dim')); if (c.back0.length) { if (r.explore) return; if (N === 1) F.guide('<i></i>'); quiz(c.back0); } };
  c.heard = async () => { await c.asked; await V.idle(); F.chk(t); };
  c.later = async () => {}; c.back = () => {};
  c.praise = () => { c.praised = true; hide({}); for (const e of F.ui.querySelectorAll('.fc')) if (e._mask) e._mask.querySelector('b').textContent = r.maskText[0]; return (c.praising = say(r.no ? 'p.no' : 'p.yes', ...c.cheer)); };
  c.talk = (s, min = 0) => {
    if (!EN(s)) return J.wait(min, t); if (r.map && r.map[s]) s = r.map[s];
    if (r.explore) { show(sentence((BYTEXT[s.slice(4)] || [])[0])); return F.talk(s, min, t); }
    if (c.hit && s === c.name) return c.praised ? J.wait(min, t) : Promise.all([c.praise(), J.wait(min, t)]).then(() => F.chk(t));
    if (!c.hit) c.told = true; show(sentence((BYTEXT[s.slice(4)] || [])[0])); return F.talk(s, min, t);
  };
  c.tell = (s, min) => (c.onTell ? c.onTell(s, min) : c.talk(s, min));
  const press = (e) => { e.classList.add('press'); setTimeout(() => e.classList.remove('press'), 170); };
  const mark = (e, wants) => { if (wants.includes(e)) { c.hit = true; if (r.quick) c.praise(); } else if (e._f !== 'spk') { const k = c.opts0.indexOf(e._f); c.missed = k >= 0 ? c.names0[k] : null; c.told = false; } return e; };
  c.pick = async (list, wants, o = {}) => {
    wants = [wants].flat().filter(Boolean); if (r.auto) { const a = await r.auto(c, wants, list); if (a) return a; }
    list = list.filter((e) => !e.classList.contains('dim') && !(r.skip && r.skip(e)));
    if (c.demo) { const e = wants[0]; await J.wait(o.pause == null ? .35 : o.pause, t); await F.showTap(e._x, e._y, t); press(e); return mark(e, wants); }
    const on = c.help && !o.quiet; if (on) wants.forEach((e) => F.glow(e, true)); if (c.mode === 'together' && !o.quiet) F.nudge(wants[0]._x, wants[0]._y);
    F.expect(wants);
    try { return mark(await F.tapIdle(list, t, o.sec || 6, (one) => { c.again(); if (one) wants.forEach(kit.hopEl); }), wants); } finally { F.stopNudge(); if (on && !o.keep) wants.forEach((e) => F.glow(e, false)); }
  };
  // 옮기기: 한 번에 하나만 나오므로 상자를 바로 눌러도 되고, 끌어다 놓아도 된다
  c.carryTo = async (items, spots, want) => {
    const it = items[0], to = want(it); let got;
    if (c.demo) { await J.wait(.3, t); await F.showTap(it._x, it._y, t); kit.lift(it, true); await J.wait(.2, t); await F.showTap(to._x, to._y, t); kit.lift(it, false); got = to; }
    while (!got) {
      const on = c.help; if (on) F.glow(to, true); if (c.mode === 'together') F.nudge(to._x, to._y); F.expect(to); let g;
      try { g = await F.grab([...items, ...spots], items, spots, t, (one) => { c.again(); if (one) kit.hopEl(to); }); } finally { F.stopNudge(); if (on) F.glow(to, false); }
      if (g.to) got = g.to; else if (spots.includes(g.item)) got = g.item; else { kit.lift(it, !it.classList.contains('lift')); sfx('pop'); }
    }
    kit.lift(it, false); if (got === to) c.hit = true; else { c.missed = c.names0[spots.indexOf(got)]; c.told = false; } return { item: it, to: got };
  };
  // 틀림: 누른 것의 이름과 갸웃. 틀렸다는 소리와 표시는 없다. 첫소리 글자는 이름 대신 그 글자의 닻 낱말(「D is for desk.」)
  c.wrong = async (o = {}) => { c.misses++; F.turn('jo'); F.miss(); const s = EN(o.say) ? o.say : c.told ? null : c.missed; c.told = false; if (s) show(sentence((BYTEXT[s.slice(4)] || [])[0])); await Promise.all([o.still ? null : J.hmm(t), s ? F.talk(s, .6, t) : null]); };
  c.right = async (big) => { if (r.explore) return; if (!c.praised) c.praise(); await c.praising; F.chk(t); await V.idle(); F.turn('jo', 'bright'); sfx('spark'); await J.good(t, big); };
  return c;
}
