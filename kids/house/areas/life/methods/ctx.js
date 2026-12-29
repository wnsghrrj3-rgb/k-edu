// 생활과 마음의 바탕: 말 · 카드 · 판의 살림. 무대와 기억은 areas/api.js 에서만 받는다.
// 단계(N)마다 자료 · 말 줄 · 빠르기 · 그림이 다르다. 화면(index.html · play/index.html)이 주소의 stage 를 맞춘 뒤에 이 파일을 부른다
//   say(줄…)   말 줄(voice/lines.json)을 차례로 들려준다. 줄 = '글' 이나 ['글', 'hana'](하나의 목소리). 사이는 단계의 쉼(area.rules). 새로 말하거나 누르면 거기서 끝난다
//   lc(그림, x, y, {…})   카드 하나. 자리표에 word 가 있으면 그림 아래에 낱말 글자가 얹힌다(얼굴은 맞힌 뒤 nameIt 으로, nw: 1 이면 얹지 않는다)      ctx(t, 판)   공통 makeCtx 를 이 영역의 말로 바꾼 것      act(몸짓, t)   조림이가 그 몸짓을 한다
import { area, HERE, F, J, kit, Place } from '../../api.js';
import { pic, bare, spot, soapy, jacket, shirt, knob, wordOf, nameOf, ready as artReady } from '../art/art.js';
export { area, HERE, F, J, kit, Place, pic, bare, spot, soapy, jacket, shirt, knob, wordOf };
export const V = F.V, { mk, mv, glow, wobble, sfx, chk } = F, { leave, lay, at, DOG, Z, shuffle, pop, hopEl, move } = kit;
const HOME = new URL('../', import.meta.url).href, get = (f) => fetch(HOME + f, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
export const N = area.stage(HERE), RULE = area.rules(N), [ALL, D0, VO] = await Promise.all([get('voice/lines.json'), get(`s${N}/life.json`), get(`voice/s${N}/manifest.json`).then((m) => ({ files: {}, len: {}, groups: {}, ...m }))]);
export const LINES = (ALL || []).filter((l) => (l.stage || 1) === N), D = { owners: {}, greet: [], events: {}, home: {}, spots: {}, step: {}, ...D0, feelings: { happy: '기뻐요', sad: '슬퍼요', ...(D0 || {}).feelings } };
export const ready = artReady;
export const preload = (...g) => g.forEach((k) => (VO.groups[k] || []).forEach((u) => fetch(HOME + 'voice/' + u).catch(() => {})));

const CSS = `.stage .fx.word{display:none!important}
.lc{background:none!important;box-shadow:none!important}.lc>.art{width:var(--w)!important}.lw>.art{width:calc(var(--w)*.8)!important}.lc>.art,.lw>.art{display:block}.lc>.art svg,.lw>.art svg{display:block;width:100%}.lc>*{transition:filter .2s}
.haswd>.wpic{top:0;height:74%}.haswd.lc>.wpic>.art{width:var(--w)!important}.haswd.lw>.wpic>.art{width:calc(var(--w)*.94)!important}.haswd>.wpic>.art{display:block}.haswd>.wpic>.art svg{display:block;width:100%}
.aword{bottom:.3cqw}.lc>.aword{background:rgba(255,255,255,.94)}.lc.face>.wpic{height:100%}.lc.face>.aword{bottom:auto;top:97%}.aword.llit,.lc>.aword.lit{background:#ffe07a;box-shadow:0 0 0 .3cqw #ffc62e,0 0 1.4cqw .5cqw rgba(255,206,60,.75)}
.lsay{background:#fff;color:#3b2f25;border:.3cqw solid #ffb84d;border-radius:1.8cqw;padding:.25cqw 1.3cqw;font:900 2.9cqw/1.25 "Noto Sans KR",sans-serif;white-space:nowrap;pointer-events:none;z-index:905;animation:pop .25s}.lsay::before{content:"";position:absolute;left:50%;top:-1.5cqw;margin-left:-.9cqw;border:.9cqw solid transparent;border-bottom-color:#ffb84d;border-top:0;border-bottom-width:1.3cqw}
.lc.glow>*{filter:drop-shadow(0 0 .45cqw #ffb700) drop-shadow(0 0 1.1cqw #ffd84d)}
.talk{animation:ltalk .42s ease-in-out infinite alternate}@keyframes ltalk{from{translate:0 .3cqw}to{translate:0 -1.5cqw;scale:1.05}}
.lsad{animation:none!important}
.pk{position:relative;display:block;width:100%;height:100%}.pk>i{position:absolute;left:50%;transform:translateX(-50%);transition:all .45s cubic-bezier(.3,1.3,.5,1)}.pk .art{display:block;width:100%!important}.pk .art svg{display:block;width:100%}.pk>.fcx{top:0;width:82%}.pk>.cv{bottom:0;width:100%}.pk.op>.cv{bottom:-16%;opacity:.35;transform:translateX(-50%) rotate(10deg) scale(.7)}.pk.op>.fcx{top:8%;width:96%}
.pk.fin>.cv{opacity:0}
.bx{position:relative;display:block;width:var(--w)}.bx .art{display:block;width:100%!important}.bx .art svg{display:block;width:100%}.bx>i{position:absolute;left:26%;top:43%;width:48%}
.nod{position:relative;display:grid;place-items:center;width:82%;height:82%}.nod{overflow:hidden;border-radius:1.6cqw}.nod img{position:absolute;left:0;top:4%;width:78%;height:92%;object-fit:contain}.nod svg{position:absolute;right:0;top:50%;width:34%;transform:translateY(-50%)}.lyes{background:#e3f7d6!important;border:.5cqw solid #6cc274}.lno{background:#ffe9e2!important;border:.5cqw solid #ff9f86}.lyes img{animation:lnod .9s ease-in-out infinite}@keyframes lnod{40%{transform:translateY(9%) rotate(4deg)}}.lno img{animation:lshake .9s ease-in-out infinite}@keyframes lshake{25%{transform:translateX(-8%) rotate(-5deg)}75%{transform:translateX(8%) rotate(5deg)}}
.lhand{pointer-events:none}.lhand svg{display:block;width:100%}.lspot{background:none;touch-action:none;display:grid;place-items:center;z-index:830!important}.lspot svg{width:84%;transition:opacity .25s}.lspot.glow{box-shadow:none!important}.lspot.glow svg{filter:drop-shadow(0 0 .5cqw #ffd000) drop-shadow(0 0 1cqw #ffe26a)}
.lfoam{border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0 22%,#e2f5fd 60%,#b7e1f5);pointer-events:none;z-index:860;animation:lfoam 1s ease-out forwards}@keyframes lfoam{0%{opacity:0;scale:.3}25%{opacity:1;scale:1}100%{opacity:0;scale:1.15;translate:0 -3cqw}}
.lbub{display:flex;gap:1.2cqw;pointer-events:none}.lbub i{width:4.8cqw;height:4.8cqw;border-radius:50%;background:rgba(255,255,255,.6);box-shadow:inset 0 0 0 .35cqw #bfe0f0;transition:all .25s}.lbub i.on{background:radial-gradient(circle at 35% 30%,#fff 0 20%,#aee0fa 60%,#6cc0ee);transform:scale(1.1)}
.lhole{border:.45cqw dashed #e0b464;background:rgba(255,255,255,.6);border-radius:2.4cqw;pointer-events:none}.lhole.glow{box-shadow:0 0 0 .4cqw #ffd84d!important}
.lpaw{width:7.4cqw;pointer-events:none;z-index:880;rotate:-14deg;animation:pop .3s}.lpaw svg{display:block;width:100%}
.lpaper{border-radius:1.6cqw;background:rgba(255,253,246,.93);box-shadow:0 .5cqw 0 rgba(120,90,40,.16);pointer-events:none;z-index:780!important}
.lstone{border-radius:46%/40%!important;background:#eef1f5!important;box-shadow:0 1cqw 0 #aab6c4!important}.lstone>.art{width:calc(var(--w)*.78)!important}.lstone.haswd>.wpic{height:70%;top:2%}.lstone.haswd>.wpic>.art{width:calc(var(--w)*.86)!important}.lstone>.aword{background:none;bottom:.9cqw}.lstone.glow{box-shadow:0 1cqw 0 #aab6c4,0 0 0 .7cqw #ffc62e,0 0 2.4cqw 1cqw rgba(255,206,60,.8)!important}.lstone.tip{rotate:13deg;translate:0 2.4cqw}.lnext{border-radius:46%/40%;background:rgba(238,241,245,.6);box-shadow:0 .7cqw 0 rgba(170,182,196,.7);pointer-events:none}
.lnext{transition:left .45s,top .45s,opacity .3s}.lstand{background:#eef1f5;box-shadow:0 1cqw 0 #aab6c4}
.lslip{transition:left 1s cubic-bezier(.3,0,.5,1),top 1s!important;animation:lspin 1s linear}@keyframes lspin{to{rotate:720deg}}
.lheart{width:4cqw;pointer-events:none;z-index:900;animation:lheart 1.8s ease-out forwards}@keyframes lheart{0%{opacity:0;scale:.4}25%{opacity:1;scale:1}100%{opacity:0;translate:0 -7cqw}}
.chantb{opacity:.75}.chantb.glow{opacity:1;transform:translate(-50%,-57%) scale(1.14)}.lflip>.art{transform:scaleX(-1)}
.stage .fc.dim{opacity:.3}.lfade{opacity:.35!important}.lfly>.aword{visibility:hidden}
.larm{scale:1.1;filter:drop-shadow(0 0 .7cqw #ffb700)}.fc.lsayb.haswd>.wpic{height:100%}.fc.lsayb.haswd>.wpic>.art{width:100%!important}.fc.lsayb>.aword{background:none;box-shadow:none;bottom:auto;top:26%}.fc.lsayb>.aword.llit,.fc.lsayb>.aword.lit{background:none;box-shadow:none;color:#c9341a}
.lcut{transition:transform 1.2s ease-in-out}.fixd .lcut{transform:var(--to)}
.lsmall{scale:.62;transition:left .5s,top .5s,scale .5s!important}.lslide{transition:left .75s cubic-bezier(.5,0,.9,.6),top .75s cubic-bezier(.5,0,.9,.6)!important}
.lknob{background:none!important;box-shadow:none!important;touch-action:none;display:grid;place-items:center;z-index:870!important}.lknob svg{width:100%;display:block;overflow:visible}.lknob.glow svg{filter:drop-shadow(0 0 .5cqw #ffd000) drop-shadow(0 0 1cqw #ffe26a)}
.lbrush{width:15cqw;pointer-events:none;z-index:890;transition:left .08s,top .08s}.lbrush svg{display:block;width:100%;overflow:visible}`;
export const style = () => { let s = document.getElementById('life-css'); if (!s) { s = document.createElement('style'); s.id = 'life-css'; s.textContent = CSS; } document.head.append(s); };      // 틀의 css 뒤에 놓이게, 무대가 열린 뒤 부른다

// ── 말. 소리가 나는 동안: 그 말에 든 낱말의 글자가 빛나고(「비누 찾아 봐」 → 비누), 하나와 두리의 말은 그 아이 곁의 말풍선에 글자로 뜬다
// 조사가 붙은 낱말까지만 같은 낱말로 본다(「물어 와」의 물은 아니다). 졸업선의 물음에서는 빛나지 않는다: 답을 알려 준다
const TAIL = '(?:칠|이야|이면|이랑|으로|에서|한테|부터|까지|[을를이가은는에로도엔의과와야])?(?=[\\s.,!?]|$)', KEY = new Map(), inside = (w, s) => { if (!KEY.has(w)) KEY.set(w, new RegExp('(?:^|[\\s!,.])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + TAIL)); return KEY.get(w).test(s); };
let bub = null, dark = false; export const beatOnly = { on: false };
const quiet = () => { if (bub) bub.remove(); bub = null; document.querySelectorAll('.aword.llit').forEach((e) => e.classList.remove('llit')); };
export const light = (s) => { if (!dark && !beatOnly.on) document.querySelectorAll('#ui > :not(.bye):not(.dim) > .aword').forEach((e) => { if (inside(e.dataset.word, s)) e.classList.add('llit'); }); };
const bubble = (e, s) => { if (!e.isConnected) return; const w = s.length * 34 + 40, x = Math.max(w / 2 + 12, Math.min(1268 - w / 2, e._x)); bub = mk('div', 'lsay', x, e._y + (e._h || 150) / 2 + 22, s); bub.dataset.word = s; };
let gen = 0, spk = null; export const hush = () => { gen++; V.stop(); quiet(); if (spk) spk.classList.remove('talk'); }, setSpeaker = (e) => { spk = e; };
const idOf = (s, who) => { const L = LINES.filter((l) => l.text === s), x = L.find((l) => l.role === (who || 'guide')) || L[0]; if (!x) throw new Error('말 줄에 없다: ' + s); return x; };
export const lenOf = (s, who) => { const x = idOf(s, who); return (VO.len[VO.files[x.role + '|' + x.text]] || 1400 + s.length * 120) / 1000; };
export async function say(...L) {
  const g = ++gen; if (spk) spk.classList.remove('talk'); L = L.filter(Boolean);
  for (const [i, l] of L.entries()) {
    if (i) { await new Promise((r) => setTimeout(r, RULE.gap * 1000 / J.speed)); if (g !== gen) return false; }
    const [s, who] = Array.isArray(l) ? l : [l], x = idOf(s, who), e = x.role === 'guide' ? null : spk; quiet(); if (e) { e.classList.add('talk'); if (!SOUND.test(s)) bubble(e, s); } light(s); try { await area.say(LINES, x.id); } finally { if (g === gen) { quiet(); if (e) e.classList.remove('talk'); } } if (g !== gen) return false;
  } return true;
}
export async function talk(t, ...L) { await say(...L); chk(t); }

// ── 카드. 얼굴 딱지 · 장면 · 차례 카드는 그림이 곧 카드라 흰 바탕을 깔지 않는다
const OPEN = /^(happy|sad|angry|scared|surprised|shy|who\.|[wtsaexlrkqb]\.|tw\.|ok\.|mark\.|say\.|teeth\.|d\.(under|shirt|pants|socks|shoes)$|\w+\.(happy|sad|angry|scared|surprised|shy)$)/;
export const mood = (k) => (/^(?:\w+\.)?(happy|sad|angry|scared|surprised|shy)$/.exec(k || '') || [])[1] || '', isFace = (k) => /\./.test(k || '') && !!mood(k);
// 낱말 글자를 얹는다. 얼굴은 부를 때만(고르는 동안 보이면 글자가 답을 알려 준다), 때 그림(s.*)은 말풍선에만
function put(e, w) { const W = e._w, H = e._h, s = area.word(e, { text: w, lang: 'ko' }), p = e.querySelector(':scope > .wpic'), f = isFace(e._f); if (!s) return e; e.classList.toggle('face', f); p.style.setProperty('--w', F.pc(f ? W : Math.min(W, H * .74 * (e._ar || 1)))); s.style.fontSize = F.pc(Math.min(f ? W * .24 : H * (/^say\./.test(e._f) ? .3 : .23), /^say\./.test(e._f) ? W * .8 / (w.length * .94 + .3) : W * 1.12 / (w.length * .94 + .3))); return e; }
export const nameIt = (e, w = wordOf(e._f)) => (w ? put(e, w) : e), named = (e) => { const k = e._f; return isFace(k) || /^s\./.test(k) ? e : nameIt(e); };
export function lc(k, x, y, o = {}) { const e = kit.card('', x, y, o); e.innerHTML = o.html || pic(k, o.me); e.classList.add(OPEN.test(k) || o.bare ? 'lc' : 'lw'); e._f = k; e._me = o.me; e._w = o.w || 150; e._h = o.h || e._w; e._nw = !!o.nw; e._ar = o.ar; e.dataset.f = k; e.setAttribute('aria-label', nameOf(k) || '그림'); return o.nw ? e : named(e); }
export const lput = (k, p, o = {}) => lc(k, p.x, p.y, { w: p.w, h: p.h, ...o });
export const redraw = (e, k) => { e.classList.remove('haswd', 'wlit', 'face'); e.innerHTML = pic(k, e._me); if (!e._nw && k === e._f) named(e); };      // 잠깐 다른 그림으로(장난). 되돌릴 때는 제 이름으로
export const setPic = (e, k, me = e._me) => { e._me = me; e._f = k; e.dataset.f = k; e.classList.toggle('lc', OPEN.test(k)); e.classList.toggle('lw', !OPEN.test(k)); redraw(e, k); pop(e); };
// 폴짝거리지 않고 다가가 가만히 옆에 앉는 마음
export const isSad = (k) => /^(sad|angry|scared)$/.test(mood(k) || D.events[k] || '') || k === 'a.droop';

// 거품 · 하트 · 반짝
export const foam = (x, y, n = 5, r = 60) => { for (let i = 0; i < n; i++) { const e = mk('div', 'lfoam', x + (Math.random() - .5) * r * 2, y + (Math.random() - .5) * r * 1.4), w = F.pc(26 + Math.random() * 34); e.style.width = e.style.height = w; setTimeout(() => e.remove(), 1000); } };
const heart = (x, y) => { const e = mk('div', 'lheart', x, y, '<svg viewBox="0 0 40 40"><path d="M20 35 Q0 21 4 11 Q10 1 20 11 Q30 1 36 11 Q40 21 20 35z" fill="#ff7d92" stroke="#fff" stroke-width="2.4"/></svg>'); setTimeout(() => e.remove(), 1800 / J.speed + 60); };
export function squeak() { sfx('bubble'); const a = V.isMuted() ? null : V.ctx(); if (!a) return; const t0 = a.currentTime + .02; [[0, 760, 1250, .13], [.17, 980, 1720, .17]].forEach(([d, f0, f1, s]) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f0, t0 + d); o.frequency.exponentialRampToValueAtTime(f1, t0 + d + s); g.gain.setValueAtTime(.0001, t0 + d); g.gain.exponentialRampToValueAtTime(.16, t0 + d + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + d + s); o.connect(g); g.connect(V.out()); o.start(t0 + d); o.stop(t0 + d + s + .02); }); }      // 「뽀득」

// ── 조림이의 몸짓
export async function act(k, t) {
  const n = k.slice(2), { dog } = J; if (n === 'wave') { await J.want(['wave'], t); await J.front(t); J.setSprite('wave', .14); for (let i = 0; i < 4; i++) { dog.lean = i % 2 ? .05 : -.05; await J.wait(.32, t); } dog.lean = 0; }
  else if (n === 'bow') { await J.want(['bow'], t); await J.front(t); J.setSprite('bow', .22); await J.wait(1.3, t); }
  else if (n === 'clap') { await J.want(['laugh'], t); await J.front(t); J.setSprite('laugh', .12); for (let i = 0; i < 4; i++) { sfx('tak'); dog.s = -.1; J.sparks(...J.point(.5, .55)); await J.wait(.3, t); } }
  else if (n === 'hooray') { await J.front(t); await J.hopUp(t, 120); await J.hopUp(t, 120); }
  else if (n === 'wait' || n === 'stop') { await J.front(t); if (n === 'stop') sfx('tak'); dog.s = -.12; dog.breath = 1.6; for (let i = 0; i < 3; i++) { dog.lean = i % 2 ? .035 : -.035; await J.wait(.42, t); } }      // 가만히 앉아 기다린다
  else if (n === 'rush') { const [x, y] = [dog.x, dog.y]; await J.go(x + 230, y, 'run', t); J.puffs(3); sfx('boing'); await J.wait(.3, t); await J.go(x, y, 'walk', t); dog.flip = 1; await J.sitDown(t); }      // 뛰어가다 멈칫, 돌아와 앉는다
  else if (n === 'stomp') { await J.front(t); J.setSprite('sit1', .14); for (let i = 0; i < 4; i++) { sfx('thud'); dog.s = -.15; J.puffs(1); dog.lean = i % 2 ? .06 : -.06; await J.wait(.32, t); } }
  else if (n === 'curl') { await J.front(t); J.setSprite('sit3', .2); for (let i = 0; i < 10; i++) { dog.s = -.17; dog.lean = i % 2 ? .02 : -.02; await J.wait(.13, t); } }
  else if (n === 'go') { const [x, y] = [dog.x, dog.y]; await J.go(x + 240, y, 'walk', t); await J.wait(.3, t); await J.go(x, y, 'walk', t); dog.flip = 1; await J.sitDown(t); }
  else { await J.front(t); J.setSprite('sit3', .35); dog.breath = 2; await J.wait(1.7, t); }
  J.setSprite('sit0', .2); J.calm(); dog.lean = 0;
}
// 길에서만은 장난 대신 막아선다: 조림이가 그 앞으로 달려가 앉아 고개를 젓는다. 다치는 그림도 꾸중도 없다
export const risky = (k) => /^(a\.dash|r\.(alone|chase|carplay|road))$/.test(k || '');
export async function block(e, t, near) { const { dog } = J, [x, y] = [dog.x, dog.y]; if (e) e.classList.add('lfade'); sfx('tak'); await J.go(near ? x + (e._x < x ? -210 : 210) : Math.min(1090, e._x), near ? 640 : 664, 'run', t); await J.sitDown(t); for (let i = 0; i < 4; i++) { dog.lean = i % 2 ? .07 : -.07; await J.wait(.2, t); } dog.lean = 0; await J.wait(.5, t); if (e) e.classList.remove('lfade'); await J.go(x, y, 'walk', t); dog.flip = 1; await J.sitDown(t); }
// 차례가 있는 것: 손 씻기 넷 · 옷 다섯 · 이 닦기 넷 · 건너기 셋. 카드 하나를 주면 그것이 든 차례를 돌려준다
export const ORDER = (k) => [D.wash, D.dress, D.brush, D.cross].find((l) => l && l.includes(k)) || (/^(a\.dash|l\.|r\.)/.test(k) ? D.cross : []) || [];
// 슬픈 얼굴을 찾았을 때: 폴짝거리지 않고 다가가 옆에 앉는다
export async function comfort(e, t) { const o = { x: 960, y: 330 }; move(e, o.x, o.y); await J.go(650, 652, 'walk', t); J.dog.flip = 1; await J.sitDown(t); J.dog.lean = .05; heart(...((p) => [p[0] + 30, p[1]])(J.point(.8, .05))); await J.wait(1.5, t); J.dog.lean = 0; }

// ── 한 판의 살림. r.step: show(손 그림이 끝까지 해 보인다) → together(누를 곳이 빛난다) → solo
const MODE = { show: 'demo', together: 'together', solo: 'alone' };
export function ctx(t, r, first) {
  const mode = MODE[r.step] || 'alone', c = kit.makeCtx(t, r, mode, first), P = c.pick, K = c.carryTo; setSpeaker(null);
  c.lines = [r.hear && [r.hear, r.who], r.say].filter(Boolean); const ask = (...L) => { dark = !!c.grad; return say(...L); }; c.again = () => { ask(...c.lines); };
  c.ask = async () => { await c.enter(); if (c.demo) return talk(t, ...c.lines); ask(first && mode === 'together' && '같이 해 보자', ...c.lines); };
  c.pick = async (...a) => { const e = await P(...a); if (!c.demo) hush(); return e; }; c.carryTo = async (...a) => { const g = await K(...a); if (!c.demo) hush(); return g; };
  c.wrong = async (gag) => { c.misses++; F.turn('jo'); F.miss(); await (gag ? gag() : J.hmm(t)); chk(t); c.again(); };
  c.after = async (...L) => { dark = false; L = L.filter(Boolean); if (L.length) await talk(t, ...L); };
  c.good = async (sad, e, big) => { F.turn('jo', 'bright'); sfx('spark'); if (sad && e) return comfort(e, t); await J.good(t, big); };
  return c;
}
// 말하는 아이의 얼굴(왼쪽 위). 웃음 · 울음소리는 답이 보이지 않게 커튼 뒤에서 들린다
export const SOUND = /하하하|흑흑|흥! 화났어|으으, 무서워|깜짝이야|아이, 부끄러워/;
export function speaker(r, x = kit.at('cue')[0], y = 226) { if (!r.hear) return null; const e = SOUND.test(r.hear) ? lc('curtain', x, y, { w: 160, tag: 'div', bare: 1, nw: 1, html: F.Art.html('prop.curtain') }) : lc(r.who + (N > 2 && /미안|죄송/.test(r.hear) ? '.sad' : '.happy'), x, y, { w: 156, tag: 'div' }); setSpeaker(e); return e; }
// 누르거나 정한 시간이 지나면 그냥 넘어간다(따라 부르기)
export const tapOr = (L, want, sec, t) => new Promise((res, rej) => { const fin = (v) => { clearTimeout(to); clearInterval(id); L.forEach((e) => { e.removeEventListener('pointerdown', h); delete e.dataset.tap; delete e.dataset.want; }); if (t !== J.seq) rej(new J.Stop()); else res(v); }, h = (ev) => { ev.stopPropagation(); fin(ev.currentTarget); }; L.forEach((e) => { e.dataset.tap = '1'; e.addEventListener('pointerdown', h); }); F.expect(want); const to = setTimeout(() => fin(null), sec * 1000 / Math.min(4, J.speed)), id = setInterval(() => { if (t !== J.seq) fin(null); }, 200); F.turn('me'); if (window.__auto) { F.snap(); F.autoWant(L); fin(want); } });
