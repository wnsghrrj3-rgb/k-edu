// 생활과 마음의 바탕: 말 · 카드 · 판의 살림. 무대와 기억은 areas/api.js 에서만 받는다.
//   say(줄…)   말 줄(voice/lines.json)을 차례로 들려준다. 줄 = '글' 이나 ['글', 'hana'](하나의 목소리). 사이는 단계의 쉼(area.rules). 새로 말하거나 누르면 거기서 끝난다
//   lc(그림, x, y, {…})   카드 하나      ctx(t, 판)   공통 makeCtx 를 이 영역의 말로 바꾼 것      act(몸짓, t)   조림이가 그 몸짓을 한다
import { area, HERE, F, J, kit, Place } from '../../api.js';
import { pic, bare, spot, soapy, ready as artReady } from '../art/art.js';
export { area, HERE, F, J, kit, Place, pic, bare, spot, soapy };
export const V = F.V, { mk, mv, glow, wobble, sfx, chk } = F, { leave, lay, at, DOG, Z, shuffle, pop, hopEl, move } = kit;
const HOME = new URL('../', import.meta.url).href, get = (f) => fetch(HOME + f, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
export const N = 1, RULE = area.rules(N), [LINES, D, VO] = await Promise.all([get('voice/lines.json'), get('s1/life.json'), get(`voice/s${N}/manifest.json`).then((m) => ({ files: {}, len: {}, groups: {}, ...m }))]);
export const ready = artReady;
export const preload = (...g) => g.forEach((k) => (VO.groups[k] || []).forEach((u) => fetch(HOME + 'voice/' + u).catch(() => {})));

const CSS = `.stage #guide .gt,.stage .fx.word{display:none!important}
.lc{background:none!important;box-shadow:none!important}.lc>.art{width:var(--w)!important}.lw>.art{width:calc(var(--w)*.8)!important}.lc>.art,.lw>.art{display:block}.lc>.art svg,.lw>.art svg{display:block;width:100%}.lc>*{transition:filter .2s}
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
.lstone{border-radius:46%/40%!important;background:#eef1f5!important;box-shadow:0 1cqw 0 #aab6c4!important}.lstone>.art{width:calc(var(--w)*.78)!important}.lstone.glow{box-shadow:0 1cqw 0 #aab6c4,0 0 0 .7cqw #ffc62e,0 0 2.4cqw 1cqw rgba(255,206,60,.8)!important}.lstone.tip{rotate:13deg;translate:0 2.4cqw}.lnext{border-radius:46%/40%;background:rgba(238,241,245,.6);box-shadow:0 .7cqw 0 rgba(170,182,196,.7);pointer-events:none}
.lnext{transition:left .45s,top .45s,opacity .3s}.lstand{background:#eef1f5;box-shadow:0 1cqw 0 #aab6c4}
.lslip{transition:left 1s cubic-bezier(.3,0,.5,1),top 1s!important;animation:lspin 1s linear}@keyframes lspin{to{rotate:720deg}}
.lheart{width:4cqw;pointer-events:none;z-index:900;animation:lheart 1.8s ease-out forwards}@keyframes lheart{0%{opacity:0;scale:.4}25%{opacity:1;scale:1}100%{opacity:0;translate:0 -7cqw}}
.chantb{opacity:.75}.chantb.glow{opacity:1;transform:translate(-50%,-57%) scale(1.14)}.lflip>.art{transform:scaleX(-1)}
.stage .fc.dim{opacity:.3}`;
export const style = () => { let s = document.getElementById('life-css'); if (!s) { s = document.createElement('style'); s.id = 'life-css'; s.textContent = CSS; } document.head.append(s); };      // 틀의 css 뒤에 놓이게, 무대가 열린 뒤 부른다

// ── 말
let gen = 0, spk = null; export const hush = () => { gen++; V.stop(); if (spk) spk.classList.remove('talk'); }, setSpeaker = (e) => { spk = e; };
const idOf = (s, who) => { const L = LINES.filter((l) => l.text === s), x = L.find((l) => l.role === (who || 'guide')) || L[0]; if (!x) throw new Error('말 줄에 없다: ' + s); return x; };
export const lenOf = (s, who) => { const x = idOf(s, who); return (VO.len[VO.files[x.role + '|' + x.text]] || 1400 + s.length * 120) / 1000; };
export async function say(...L) {
  const g = ++gen; if (spk) spk.classList.remove('talk'); L = L.filter(Boolean);
  for (const [i, l] of L.entries()) {
    if (i) { await new Promise((r) => setTimeout(r, RULE.gap * 1000 / J.speed)); if (g !== gen) return false; }
    const [s, who] = Array.isArray(l) ? l : [l], x = idOf(s, who), e = x.role === 'guide' ? null : spk; if (e) e.classList.add('talk'); try { await area.say(LINES, x.id); } finally { if (e && g === gen) e.classList.remove('talk'); } if (g !== gen) return false;
  } return true;
}
export async function talk(t, ...L) { await say(...L); chk(t); }

// ── 카드. 얼굴 딱지 · 장면 · 차례 카드는 그림이 곧 카드라 흰 바탕을 깔지 않는다
const OPEN = /^(happy|sad|who\.|[wtsaex]\.|ok\.|mark\.|\w+\.(happy|sad)$)/;
export function lc(k, x, y, o = {}) { const e = kit.card('', x, y, o); e.innerHTML = o.html || pic(k); e.classList.add(OPEN.test(k) || o.bare ? 'lc' : 'lw'); e._f = k; e.dataset.f = k; e.setAttribute('aria-label', '그림'); return e; }
export const lput = (k, p, o = {}) => lc(k, p.x, p.y, { w: p.w, h: p.h, ...o });
export const setPic = (e, k) => { e.innerHTML = pic(k); e._f = k; e.dataset.f = k; e.classList.toggle('lc', OPEN.test(k)); e.classList.toggle('lw', !OPEN.test(k)); pop(e); };
export const isSad = (k) => k === 'sad' || /\.sad$/.test(k) || D.events[k] === 'sad' || k === 'a.droop';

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
  else { await J.front(t); J.setSprite('sit3', .35); dog.breath = 2; await J.wait(1.7, t); }
  J.setSprite('sit0', .2); J.calm(); dog.lean = 0;
}
// 슬픈 얼굴을 찾았을 때: 폴짝거리지 않고 다가가 옆에 앉는다
export async function comfort(e, t) { const o = { x: 960, y: 330 }; move(e, o.x, o.y); await J.go(650, 652, 'walk', t); J.dog.flip = 1; await J.sitDown(t); J.dog.lean = .05; heart(...((p) => [p[0] + 30, p[1]])(J.point(.8, .05))); await J.wait(1.5, t); J.dog.lean = 0; }

// ── 한 판의 살림. r.step: show(손 그림이 끝까지 해 보인다) → together(누를 곳이 빛난다) → solo
const MODE = { show: 'demo', together: 'together', solo: 'alone' };
export function ctx(t, r, first) {
  const mode = MODE[r.step] || 'alone', c = kit.makeCtx(t, r, mode, first), P = c.pick, K = c.carryTo; setSpeaker(null);
  c.lines = [r.hear && [r.hear, r.who], r.say].filter(Boolean); c.again = () => { say(...c.lines); };
  c.ask = async () => { await c.enter(); if (c.demo) return talk(t, ...c.lines); say(first && mode === 'together' && '같이 해 보자', ...c.lines); };
  c.pick = async (...a) => { const e = await P(...a); if (!c.demo) hush(); return e; }; c.carryTo = async (...a) => { const g = await K(...a); if (!c.demo) hush(); return g; };
  c.wrong = async (gag) => { c.misses++; F.turn('jo'); F.miss(); await (gag ? gag() : J.hmm(t)); chk(t); c.again(); };
  c.after = async (...L) => { L = L.filter(Boolean); if (L.length) await talk(t, ...L); };
  c.good = async (sad, e, big) => { F.turn('jo', 'bright'); sfx('spark'); if (sad && e) return comfort(e, t); await J.good(t, big); };
  return c;
}
// 말하는 아이의 얼굴(왼쪽 위). 웃음 · 울음소리는 답이 보이지 않게 커튼 뒤에서 들린다
export const SOUND = /하하하|흑흑/;
export function speaker(r, x = kit.at('cue')[0], y = 226) { if (!r.hear) return null; const e = SOUND.test(r.hear) ? lc('curtain', x, y, { w: 160, tag: 'div', bare: 1, html: F.Art.html('prop.curtain') }) : lc(r.who + '.happy', x, y, { w: 156, tag: 'div' }); setSpeaker(e); return e; }
// 누르거나 정한 시간이 지나면 그냥 넘어간다(따라 부르기)
export const tapOr = (L, want, sec, t) => new Promise((res, rej) => { const fin = (v) => { clearTimeout(to); clearInterval(id); L.forEach((e) => { e.removeEventListener('pointerdown', h); delete e.dataset.tap; delete e.dataset.want; }); if (t !== J.seq) rej(new J.Stop()); else res(v); }, h = (ev) => { ev.stopPropagation(); fin(ev.currentTarget); }; L.forEach((e) => { e.dataset.tap = '1'; e.addEventListener('pointerdown', h); }); F.expect(want); const to = setTimeout(() => fin(null), sec * 1000 / Math.min(4, J.speed)), id = setInterval(() => { if (t !== J.seq) fin(null); }, 200); F.turn('me'); if (window.__auto) { F.snap(); F.autoWant(L); fin(want); } });
