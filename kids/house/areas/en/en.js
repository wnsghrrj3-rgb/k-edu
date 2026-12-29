// 영어 1단계(씨앗)의 바탕 — 말 줄 · 그림 · 1단계의 말하는 차례. 무대와 기억은 areas/api.js 에서만 받는다.
//   say(열쇠…)   말 줄을 차례로(사이는 단계의 쉼 0.8초). 누르거나 다른 말이 나오면 거기서 끝난다. 끝까지 말했으면 참
//   ctx(t, r, 모드)   공통 방법(play/methods/)에 넘기는 살림. 공통의 우리말 안내(「먼저 조림이가 보여 줄게」)는 말하지 않고, 이 단계의 차례로 바꾼다:
//                    낱말 → 쉼 → 물음 · 맞으면 Yes! → 낱말 · 틀리면 누른 것의 이름 → 갸웃 → 물음 다시 · 두 번째는 답이 빛난다
import { area, start, go, HERE, F, J, Place, kit, manifest, doorOf } from '../api.js?v=75';
export { area, start, go, HERE, F, J, Place, kit, manifest, doorOf };
export const N = 1, V = F.V, { sfx } = F, DOOR = doorOf(HERE), RULE = area.rules(N), HOME = new URL('./', import.meta.url).href;
// 공통 방법의 표. api.js 가 넘겨주는 것은 play 뿐이라, api.js 가 부르는 바로 그 주소로 부른다(판 번호가 바뀌어도 무대가 두 벌이 되지 않는다)
const API = new URL('../api.js?v=75', import.meta.url).href;
export const { METHODS } = await fetch(API).then((r) => r.text()).then((s) => import(new URL(/from '([^']*methods\/index\.js[^']*)'/.exec(s)[1], API).href));

const get = (f) => fetch(HOME + f, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null));
const [L, W, C, G, VO] = await Promise.all([get('voice/lines.json'), get('s1/words.json'), get('s1/chants.json'), get('s1/grad.json'), get(`voice/s${N}/manifest.json`)]);
export const LINE = Object.fromEntries(L.map((l) => [l.id, l])), WORD = Object.fromEntries(W.map((w) => [w.en, w])), WORDS = W, CHANT = Object.fromEntries(C.chants.map((c) => [c.id, c])), GRAD = G.grad, PROBE = G.probe;
const files = (VO && VO.files) || {}, lens = (VO && VO.len) || {};

// 이 영역은 1단계만 있다. 나이를 안 물은 아이(3단계)나 졸업한 아이가 들어와도 1단계를 본다: 기억은 바꾸지 않고 주소의 꼬리로만
export const stay = () => { if (area.stage(HERE) === N) return true; const q = new URLSearchParams(location.search); q.set('stage', N); location.replace(location.pathname + '?' + q); return false; };
// 한 것(읽기만)
export const doneOf = () => ((F.load().areas || {})[HERE] || {}).done || {};
export const passed = () => !!(((F.load().areas || {})[HERE] || {}).grad || {})[N];

// ── 모양
const CSS = `.stage svg text,.stage .fx.word{display:none!important}
.fz .fj{display:block}.binl .fz .art,.binl .fj{width:7cqw}.binl .fj{max-height:8cqw}.stone .fj{max-width:62%;max-height:74%}.fc .fwith,.fc .fact{pointer-events:none}
.stage .stone{background:#fff}
.estone{width:100%;height:100%;border-radius:50%}
.eyn{overflow:visible!important}.eyn>.fj{height:78%}.eyn>svg{position:absolute;right:-4%;top:-6%;width:44%;overflow:visible}
.eyn.y{box-shadow:0 .6cqw 0 rgba(60,120,60,.3),inset 0 0 0 .6cqw #7fcf86!important}.eyn.n{box-shadow:0 .6cqw 0 rgba(150,90,30,.3),inset 0 0 0 .6cqw #ffb765!important}.eyn.glow{box-shadow:0 0 0 .7cqw #ffc62e,0 0 2.6cqw 1cqw rgba(255,206,60,.85)!important}
.eyn.y>.fj{animation:enod 1.5s ease-in-out infinite}.eyn.n>.fj{animation:eshake 1.5s ease-in-out infinite}
@keyframes enod{0%,60%,100%{translate:0 0}15%,45%{translate:0 9%}30%{translate:0 -4%}}@keyframes eshake{0%,60%,100%{translate:0 0;rotate:0deg}12%,36%{translate:-8% 0;rotate:-7deg}24%,48%{translate:8% 0;rotate:7deg}}
.ebeat{animation:ebeat .34s ease-out}@keyframes ebeat{40%{scale:1.1}}
.epaw{width:7cqw;pointer-events:none;z-index:900;--w:7cqw}.epaw .art{display:block;width:100%}
.esky{position:absolute;transform:translate(-50%,-50%);border-radius:2.4cqw;background:linear-gradient(#1d2759,#3b4a9c 75%,#6470bd);box-shadow:0 0 0 .7cqw #fff,0 .9cqw 0 .5cqw rgba(60,40,10,.18);pointer-events:none;z-index:300}
.estar{background:none;border-radius:50%;z-index:810;display:grid;place-items:center}.estar svg{width:62%;overflow:visible;transition:transform .3s,opacity .3s;opacity:.2}.estar svg path{fill:#fff}
.estar.on svg{opacity:1;transform:scale(1.2)}.estar.on svg path{fill:#ffd84d;stroke:#fff3b8;stroke-width:4;stroke-linejoin:round}.estar.glow{box-shadow:none!important}.estar.now svg{transform:scale(1.55);filter:drop-shadow(0 0 1cqw #ffe98a)}.estar.tw{animation:etw .6s ease-out}@keyframes etw{40%{scale:1.5;rotate:36deg}}
@media (prefers-reduced-motion:reduce){.eyn>.fj{animation:none}}`;
{ const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }

// ── 말
export const spec = (id) => { const l = LINE[id]; if (!l) throw new Error('말 줄에 없다: ' + id); return l.role === 'en' ? 'en1:' + l.text : l.text; };
export const lenOf = (id) => (lens[files[LINE[id].role + '|' + LINE[id].text]] || 0) / 1000;
const nap = (s) => new Promise((r) => setTimeout(r, s * 1000 / J.speed));
export async function say(...keys) {
  keys = keys.flat().filter(Boolean);
  for (const [i, k] of keys.entries()) { if (i) { const m = V.mark(); await nap(RULE.gap); if (m !== V.mark()) return false; } const m = V.mark(); await V.say(spec(k)); if (V.mark() > m + 1) return false; }
  return true;
}
// 물음: 낱말 → 쉼 → 물음. 앉아 있으면 말이 들리는 동안 귀를 쫑긋 세운다(듣는 몸짓)
export async function ask(...keys) { const up = J.dog.sprite === 'sit0'; if (up) J.setSprite('sit2', .14); try { return await say(...keys); } finally { if (up && J.dog.sprite === 'sit2') J.setSprite('sit0', .16); } }
// 머리말이 들리는 동안에도 첫 판의 것은 놓여 있다. 말하고 누르는 것은 머리말이 끝난 뒤에(누를 것은 그때까지 흐리다)
let head = null; export const opening = (p) => { head = p; p.catch(() => {}); }; export const opened = async (t) => { if (head) { await head; head = null; F.chk(t); } };
// 박자: 진짜 시계를 따라간다. 그림이 느린 기기에서도 소리와 별이 어긋나지 않는다. at(몇 초) 까지 기다린다
export function clock(t) { const t0 = performance.now(); return async (s) => { const end = t0 + s * 1000 / J.speed; do await J.wait(Math.min(.03, Math.max(.001, (end - performance.now()) / 1000 * J.speed)), t); while (performance.now() < end); }; }
const warm = new Set();
export function preload(ids) { for (const id of ids) { const l = LINE[id], u = l && files[l.role + '|' + l.text]; if (!u || warm.has(u)) continue; warm.add(u); fetch(HOME + 'voice/' + u).catch(() => {}); } }
// 낱말만 말하는 줄: 인사말은 그 말이 곧 낱말이다
export const wordLine = (w) => ({ hello: 'p.hello', 'bye-bye': 'p.bye' })[w] || 'w.' + w;

// ── 그림. 크기 말은 크기만 다른 같은 것(판마다 다른 물건)
const SIZED = ['card.bear', 'card.ball', 'card.apple', 'card.balloon'];
export const pic = (w, i = 0) => (w === 'big' ? 'x1.1:' + SIZED[i % 4] : w === 'small' ? 'x0.5:' + SIZED[i % 4] : w === 'hello' ? 'jo:wave' : w === 'bye-bye' ? 'jo:bow' : WORD[w].f);
export const ear = (z = 'low', fy = .45) => { const e = kit.card('spk', ...kit.at(z, .5, fy), { w: 124, cls: 'ear' }); e.setAttribute('aria-label', '다시 듣기'); return e; };
// 누르면 입에 물고 다니는 카드
export function bite(e) { let on = true; e.classList.add('bite'); const f = () => { if (!on || !e.isConnected) return; const [x, y] = J.point(1.04, .5); e.style.left = F.pc(x); e.style.top = (y / 7.2) + '%'; requestAnimationFrame(f); }; f(); return () => { on = false; e.classList.remove('bite'); }; }

// ── 1단계의 살림
const EN = (s) => typeof s === 'string' && s.startsWith('en1:');
export function ctx(t, r, mode) {
  const c = kit.makeCtx(t, r, mode, false); c.mode = mode; c.hard = 0;
  Object.defineProperty(c, 'help', { get: () => c.misses >= 2 || c.mode === 'together' });
  // 지금 묻는 것. 징검다리는 돌마다 바뀐다
  c.aim = (a) => { c.target = a.target; c.word = wordLine(a.target); c.name = spec(c.word); c.q = a.qid || a.say; c.hit = c.praised = c.told = false; c.missed = null; c.praising = null; }; if (r.target) c.aim(r);
  const quiz = () => ask(c.word, c.q), enter = c.enter; c.enter = async () => { await enter(); await opened(t); };
  c.ask = async (s = r.say) => { await c.enter(); if (s && !EN(s)) return; if (c.demo) { await quiz(); F.chk(t); await J.wait(.3, t); } else c.asked = quiz(); };
  c.again = () => { F.ui.querySelectorAll('.fc.dim').forEach((e) => e.classList.remove('dim')); if (c.q) { if (r.explore) return; F.guide('<i></i>'); ask(c.q); } };
  c.heard = async () => { await c.asked; await V.idle(); F.chk(t); };
  c.later = async () => {}; c.back = () => {};
  c.praise = () => { c.praised = true; return (c.praising = say(r.no ? 'p.no' : 'p.yes', c.word)); };
  c.talk = (s, min = 0) => {
    if (!EN(s)) return J.wait(min, t);
    if (r.explore) return F.talk(s, min, t);
    if (c.hit && s === c.name) return c.praised ? J.wait(min, t) : Promise.all([c.praise(), J.wait(min, t)]).then(() => F.chk(t));
    if (!c.hit) c.told = true; return F.talk(s, min, t);
  };
  c.tell = (s, min) => (c.onTell ? c.onTell(s, min) : c.talk(s, min));
  const press = (e) => { e.classList.add('press'); setTimeout(() => e.classList.remove('press'), 170); };
  const mark = (e, wants) => { if (wants.includes(e)) { c.hit = true; if (r.quick) c.praise(); } else if (e._f !== 'spk') { const w = r.nameOf && r.nameOf(e); c.missed = w ? spec(wordLine(w)) : null; c.told = false; } return e; };
  c.pick = async (list, wants, o = {}) => {
    wants = [wants].flat().filter(Boolean); if (r.auto) { const a = await r.auto(c, wants, list); if (a) return a; }
    list = list.filter((e) => !e.classList.contains('dim') && !(r.skip && r.skip(e)));
    if (c.demo) { const e = wants[0]; await J.wait(o.pause == null ? .35 : o.pause, t); await F.showTap(e._x, e._y, t); press(e); return mark(e, wants); }
    const lit = c.help && !o.quiet; if (lit) wants.forEach((e) => F.glow(e, true)); if (c.mode === 'together' && !o.quiet) F.nudge(wants[0]._x, wants[0]._y);
    F.expect(wants);
    try { return mark(await F.tapIdle(list, t, o.sec || 6, (one) => { c.again(); if (one) wants.forEach(kit.hopEl); }), wants); } finally { F.stopNudge(); if (lit && !o.keep) wants.forEach((e) => F.glow(e, false)); }
  };
  // 옮기기: 한 번에 하나만 나오므로 상자를 바로 눌러도 되고, 끌어다 놓아도 된다
  c.carryTo = async (items, spots, want) => {
    const it = items[0], to = want(it); let got;
    if (c.demo) { await J.wait(.3, t); await F.showTap(it._x, it._y, t); kit.lift(it, true); await J.wait(.2, t); await F.showTap(to._x, to._y, t); kit.lift(it, false); got = to; }
    while (!got) {
      const lit = c.help; if (lit) F.glow(to, true); if (c.mode === 'together') F.nudge(to._x, to._y); F.expect(to); let g;
      try { g = await F.grab([...items, ...spots], items, spots, t, (one) => { c.again(); if (one) kit.hopEl(to); }); } finally { F.stopNudge(); if (lit) F.glow(to, false); }
      if (g.to) got = g.to; else if (spots.includes(g.item)) got = g.item; else { kit.lift(it, !it.classList.contains('lift')); sfx('pop'); }
    }
    kit.lift(it, false); if (got === to) c.hit = true; else { c.missed = spec(wordLine(r.bwords[spots.indexOf(got)])); c.told = false; } return { item: it, to: got };
  };
  // 틀림: 누른 것의 이름과 갸웃. 틀렸다는 소리와 표시는 없다
  c.wrong = async (o = {}) => { c.misses++; F.turn('jo'); F.miss(); const s = EN(o.say) ? o.say : c.told ? null : c.missed; c.told = false; await Promise.all([o.still ? null : J.hmm(t), s ? F.talk(s, .6, t) : null]); };
  c.right = async (big) => { if (r.explore) return; if (!c.praised) c.praise(); await c.praising; F.chk(t); await V.idle(); F.turn('jo', 'bright'); sfx('spark'); await J.good(t, big); };
  return c;
}
