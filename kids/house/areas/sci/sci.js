// 자연과 과학의 바탕(단계마다 같이 쓴다) — 말 · 그림 · 판 하나의 살림 · 날씨. 무대와 기억은 areas/api.js 에서만 받는다.
//   tell(t, [열쇠…])  말 줄을 차례로(사이는 단계의 쉼). 누르면 거기서 끝난다. 열쇠는 말 줄의 id 이거나 그 글이다
//   pic(이름)         그림의 html: 진짜 그림(file) → 공통 그림(use) → 조림이 사진(jo) → 코드(draw)      pcard(이름, x, y, { w })  그림 카드
//   makeRound(…)      판 하나의 살림(kit.makeCtx 의 말 부분을 이 영역의 소리로 바꾼 것)      playRounds(…)  다섯 판을 끝까지
import { area, start, go, HERE, F, J, Place, kit, doorOf, METHOD_NAMES, methodNo } from '../api.js';
import { draw } from './art/draw.js';
export { area, start, go, HERE, F, J, Place, kit, doorOf };
export const DOOR = doorOf(HERE), V = F.V, { mk, glow, wobble, sfx } = F, { lay, move, leave, shuffle, at, Z, DOG } = kit;
const HOME = new URL('./', import.meta.url).href, get = (f) => fetch(HOME + f, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
// 지금 볼 단계: 주소가 말하면(?stage= · ?grad=2 · 칸 번호) 그것, 아니면 아이의 단계. 아직 안 만든 단계의 아이는 만든 것 가운데 가장 가까운 앞 단계를 본다. 기억은 바꾸지 않고 주소의 꼬리로만
const MF = (await get('manifest.json')) || { stages: {} }, QS = new URLSearchParams(location.search), said = +QS.get('stage') || +(/^sci-(\d)-/.exec(QS.get('c') || '') || [])[1] || Math.max(+QS.get('grad'), +QS.get('peek')) || 0;
const best = (n) => { while (n > 1 && !(MF.stages[n] && MF.stages[n].ready)) n--; return n; };
export const N = MF.stages[said] ? said : best(area.stage(HERE)), RULE = area.rules(N), ready = (n) => !!(MF.stages[n] && MF.stages[n].ready), mine = () => ((F.load().areas || {})[HERE] || {}).stage || 1;
if (N > 1) await import('./art/draw2.js'); if (N > 2) await import('./art/draw3.js');
export const [LINES, REG, QUIZ, MORE, VO, WORDS] = await Promise.all([get('voice/lines.json').then((L) => L.filter((l) => l.stages.includes(N))), get('art/registry.json').then((r) => r.items), get(`s${N}/grad.json`), N > 1 ? get(`s${N}/more.json`) : null, get(`voice/s${N}/manifest.json`), get(`s${N}/words.json`).then((w) => w || {})]);
const IDS = new Set(LINES.map((l) => l.id)), BYTEXT = new Map(LINES.map((l) => [l.text, l.id])), has = (k) => IDS.has(k);
const bare = (s) => s.replace(/[!?.,\s]+$/, ''), BYWORD = new Map(LINES.map((l) => [bare(l.text), l.id]));      // 「멍멍!」 = 「멍멍」
const idOf = (k) => (has(k) ? k : BYTEXT.get(k) || k);

export const stay = () => { if (area.stage(HERE) === N) return true; const q = new URLSearchParams(location.search); q.set('stage', N); location.replace(location.pathname + '?' + q); return false; };
// 마친 칸(읽기만). 적는 것은 area.done 으로
export const doneMap = () => ((F.load().areas || {})[HERE] || {}).done || {};
export const isOpen = (place) => { const s = F.load(); return place !== 'park' || !s.setup || (s.opened || []).includes(place); };
export const placeOf = (c) => (c.place_alt && !isOpen(c.place) ? c.place_alt : c.place);

// ── 말
let tok = 0; export const cutTell = () => { tok++; };
const nap = (sec) => new Promise((r) => setTimeout(r, sec * 1000 / J.speed));
export async function tell(t, list, o = {}) {      // o.lit: 이 말에 든 낱말의 글자가 함께 빛난다(「소는 뿔이 있어」 → 소 · 뿔). 물음에는 쓰지 않는다(답을 알려 준다)
  const my = ++tok, on = () => my === tok && t === J.seq; list = list.filter(Boolean);
  for (const [i, k] of list.entries()) { if (i) { await nap(RULE.gap); if (!on()) return false; } if (k === 'snd.rain') rainSound(2.4); const off = o.lit ? litIn((LINES.find((l) => l.id === idOf(k)) || {}).text || '') : null; try { await area.say(LINES, idOf(k)); } finally { if (off) off(); } if (!on()) return false; } return true;
}
const base = (k) => k.replace(/\.sit$/, '').replace(/^(shadow|part)\./, ''), CMD = { hop: 'rabbit', crawl: 'turtle' };
export const nameOf = (k) => { k = base(k); const c = /^cmd\.(.+)$/.exec(k); if (c && CMD[c[1]] && BYWORD.has(WORDS[k])) return BYWORD.get(WORDS[k]); const id = 'name.' + (c ? CMD[c[1]] || 'body.' + c[1] : k.replace(/^j\./, 'body.')); return has(id) ? id : BYWORD.get(bare(WORDS[k] || '')) || id; };
export const soundOf = (k) => { const s = k.startsWith('snd.') ? k : 'snd.' + base(k); return k !== 'rain' && has(s) ? s : ''; };
export const voiceOf = (k) => soundOf(k) || nameOf(k);
// 말하는 동안 그 단계의 소리를 미리 받아 둔다(누르고 나서 늦게 나오지 않게)
export function preload(keys) { const F1 = (VO && VO.files) || {}; new Set(keys.filter(Boolean).map(idOf)).forEach((k) => { const l = LINES.find((x) => x.id === k), u = l && F1['guide|' + l.text]; if (u) fetch(HOME + 'voice/' + u).catch(() => {}); }); }

// 코드로 만든 잔잔한 빗소리와 북의 「톡」(작게)
let nb = null; function hiss(a) { if (!nb) { nb = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = a.createBufferSource(); s.buffer = nb; s.loop = true; return s; }
export function rainSound(sec = 3) { const a = V.isMuted() ? null : V.ctx(); if (!a || !V.out()) return; sec /= J.speed; const s = hiss(a), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .5; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.022, t + .5 / J.speed); g.gain.setValueAtTime(.022, t + Math.max(.6 / J.speed, sec - .6)); g.gain.linearRampToValueAtTime(.0001, t + sec); s.connect(f); f.connect(g); g.connect(V.out()); s.start(t); s.stop(t + sec + .05); }
export function tokSound() { const a = V.isMuted() ? null : V.ctx(); if (!a || !V.out()) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(260, t + .09); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.2, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + .16); o.connect(g); g.connect(V.out()); o.start(t); o.stop(t + .18); }

// ── 그림
const SZ = { sit0: [390, 425], wave: [0, 0], side0: [572, 405] };
const crop = ([n, u, v, s]) => { const [w, h] = SZ[n]; return `<span class="jc"><img src="${J.img(n)}" alt="" draggable="false" style="width:${w / s * 100}%;left:${50 - u * w / s * 100}%;top:${50 - v * h / s * 100}%"></span>`; };
const paw = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-11 34 C-15 8 -14 -14 0 -15 C14 -14 15 8 11 34 Q0 46 -11 34z" fill="#f6c67c" stroke="#d1954a" stroke-width="2.4"/><ellipse cy="1" rx="6" ry="5" fill="#8a5a3a"/><circle cx="-7" cy="-7" r="2.6" fill="#8a5a3a"/><circle cy="-10" r="2.6" fill="#8a5a3a"/><circle cx="7" cy="-7" r="2.6" fill="#8a5a3a"/></g>`, ln = (d, c = '#ef6f5a') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="4.4" stroke-linecap="round"/>`;
const OVER = { nose: paw(84, 48, -28) + ln('M56 22 l-5 -7 M84 22 l5 -7'), ear: paw(112, 52, -14) + ln('M116 24 l6 -6 M100 18 l1 -9'), head: paw(64, 12, -160) + ln('M34 10 l-7 -6 M92 10 l7 -6'), belly: paw(84, 88, -62) + ln('M44 78 l-8 -4 M44 94 l-9 2'), hand: ln('M112 22 q9 11 6 25 M104 12 q-6 -5 -12 -5'), foot: ln('M66 118 h12 M88 118 h14 M108 104 l9 5 M112 92 l9 0'), hop: ln('M22 118 q38 -13 76 0', '#4fb556') + ln('M8 96 v16 M112 96 v16', '#4fb556'), look: ln('M36 30 q9 -11 18 0 M66 28 q9 -11 18 0', '#ef6f5a') + ln('M24 38 l-10 -4 M96 34 l10 -5 M46 14 l-3 -9 M76 12 l3 -9', '#ffb01f'), listen: paw(18, 66, 24) + ln('M4 22 q-9 12 0 26 M-8 14 q-15 20 0 42', '#ef6f5a'), sniff: ln('M88 26 q8 -7 0 -14 q-8 -7 0 -14 M104 32 q8 -7 0 -14 q-8 -7 0 -14', '#7fae35') + ln('M88 42 l12 3'), taste: ln('M92 62 q12 -4 14 8 M96 50 l12 -5 M22 58 l-12 -5'), touch: paw(98, 64, 52) + ln('M112 40 l7 -6 M118 54 l9 -1 M100 34 l2 -9', '#ffb01f'), crawl: ln('M4 106 h16 M30 106 h16 M56 106 h16 M82 106 h16', '#4fb556') };
export const paper = () => paw(0, 0);
export function pic(k) {
  if (k === 'spk') return kit.face('spk'); if (/^(cover|face|ic|sign)\./.test(k)) return `<span class="art">${draw(k)}</span>`;
  const r = REG['sci.' + k]; if (!r) throw new Error('그림 자리표가 없다: sci.' + k);
  if (r.shade) return `<span class="sh">${pic(r.shade.slice(4))}</span>`;
  if (r.file) return `<img class="art" src="${HOME}art/${r.file}" alt="" draggable="false">`;
  if (r.use) return kit.face(r.use); if (r.draw) return `<span class="art">${draw(r.draw)}</span>`;
  if (r.jo.length > 1) return `<span class="art">${crop(r.jo)}</span>`; const o = k.startsWith('cmd.') ? OVER[k.slice(4)] : '';
  return `<span class="art jw"><img src="${J.img(r.jo[0])}" alt="" draggable="false">${o ? `<svg viewBox="0 0 120 120" overflow="visible" aria-hidden="true">${o}</svg>` : ''}</span>`;
}
// ── 낱말 글자(자료의 words): 그림 아래의 둥근 흰 딱지. 이름이 들릴 때 빛나고(틀의 lit), 들려주는 말에 들어 있을 때도 빛난다(litIn). 누르면 그 낱말이 한 번 더 들린다. 지금 고를 카드의 글자는 그 카드를 누른 것과 같다
export const wordOf = (k) => (k.startsWith('shadow.') ? '' : WORDS[k] || '');      // 까만 그림의 이름은 맞힌 뒤 온몸이 되면 보인다
const JOSA = '(은|는|이|가|을|를|의|도|에|에는|에서|로|으로|와|과|야|이야|요)?', inLine = (w, s) => new RegExp(`(^|\\s)${w.length > 1 ? w.replace(/요$/, '') : w}${JOSA}(?=$|[\\s!?.,])`).test(s);
function litIn(s) { const L = [...document.querySelectorAll('.aword')].filter((e) => inLine(e.dataset.word, s)); L.forEach((e) => e.classList.add('slit')); return () => L.forEach((e) => e.classList.remove('slit')); }
const hearWord = (s, e, w) => s.addEventListener('pointerdown', (ev) => { if (e.dataset.tap) return; ev.stopPropagation(); if (F.stage.dataset.turn !== 'me' || !BYWORD.has(w)) return; V.stop(); cutTell(); tell(J.seq, [BYWORD.get(w)]); });
// 카드에 얹기. 틀의 부품보다 그림을 조금 크게, 글자를 조금 작게(생김새 한 곳을 보아야 하는 놀이라서)
export function putWord(e, w, W, H = W) { if (!w) return null; const s = area.word(e, { text: w, lang: 'ko', lead: false }), p = e.querySelector('.wpic'), S = Math.min(W, H); s.style.fontSize = F.pc(Math.max(31, Math.min(H * .235, W * .94 / (w.length * .94 + .7)))); p.style.height = '71%'; p.style.setProperty('--w', F.pc(S * (e.classList.contains('thing') ? .71 : .84))); hearWord(s, e, w); return s; }
// 따로 뜨는 딱지(큰 그림의 자리 · 숨은 곳 · 상자). own: 누를 것 위에 얹힌 딱지(누름을 가로채지 않는다)
export function tag(w, x, y, o = {}) { const f = o.size || 46, e = mk('div', 'thing stag' + (o.own ? ' own' : ''), x, y); e.style.width = F.pc(f * (w.length * .94 + .7)); e.style.height = F.pc(f * 1.3); const s = area.word(e, { text: w, lang: 'ko', lead: false }); s.style.fontSize = F.pc(f); if (o.own) o.own._tag = e; else hearWord(s, e, w); return e; }
export const line = (x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0), e = mk('div', 'thing sline', (x0 + x1) / 2, (y0 + y1) / 2); e.style.width = F.pc(d); e.style.transform = `translate(-50%,-50%) rotate(${Math.atan2(y1 - y0, x1 - x0)}rad)`; return e; };
export function pcard(k, x, y, o = {}) { const e = kit.card('none', x, y, { ...o, cls: 'sc ' + (o.cls || '') }); e.innerHTML = o.html || pic(k); e._k = e._f = e.dataset.f = k; e.setAttribute('aria-label', (REG['sci.' + k] || {}).name || '단추'); if (!o.noword) putWord(e, o.word === undefined ? wordOf(k) : o.word, o.w || 150, o.h || o.w || 150); return e; }
export const pput = (k, p, o = {}) => pcard(k, p.x, p.y, { w: p.w, h: p.h, ...o });
const again = (e, c, ms) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); setTimeout(() => e.classList.remove(c), ms / J.speed); };
export const jump = (e) => again(e, 'sjump', 900);
// 말하는 그 한 곳만 살짝 커진다. 나눠 그린 그림이 아니면(진짜 그림) 통째로
export const grow = (e, k) => { const L = k ? [...e.querySelectorAll(`[data-p="${k}"]`)] : [...e.querySelectorAll('.pt')]; (L.length ? L : [e.firstElementChild || e]).forEach((x) => again(x, 'grow', 2200)); };

// ── 날씨: 「해와 비」 칸은 맞힌 뒤에 창밖이 바뀐다. 물음을 내는 동안에는 해도 비도 보이지 않는다(해 그림은 맞힌 뒤에만 얹는다)
const WIN = { door: [858, 170, 84], living: [712, 158, 96], kitchen: [676, 88, 84], room: [246, 118, 84], bath: [1034, 100, 70], yard: [1080, 196, 150], park: [1080, 196, 150] };
export const wxOf = (k) => (/(^|\.)rain$/.test(k) ? 'rain' : /(^|\.)sun$/.test(k) ? 'sun' : '');
export function setSky(w) {
  const want = w === 'rain' ? 'rain' : 'sunny'; if (w === 'winter') { if (Place.weather !== 'snow') Place.setWeather('snow'); } else if (Place.weather !== want) Place.setWeather(want); document.querySelectorAll('.ssun,.spud,.sfall').forEach((e) => e.remove()); if (w === 'rain') { rainSound(3.5); if (/yard|park/.test(Place.cur)) { const p = document.createElement('div'); p.className = 'spud'; p.innerHTML = '<svg viewBox="0 0 300 70"><path d="M16 40 C6 18 70 6 130 10 C190 0 292 12 288 38 C284 62 190 66 140 62 C80 70 24 62 16 40z" fill="#8fcdf2" stroke="#5aa9dc" stroke-width="3"/>' + [[90, 34, 0], [190, 30, .5], [140, 48, 1]].map(([x, y, d]) => `<ellipse cx="${x}" cy="${y}" rx="30" ry="8" style="animation-delay:${d}s" fill="none" stroke="#fff" stroke-width="2.6"/>`).join('') + '</svg>'; document.querySelector('#place').append(p); } } if (w === 'spring' || w === 'fall') { for (let i = 0; i < 12; i++) { const p = document.createElement('div'); p.className = 'sfall'; p.style.cssText = `left:${(i * 37 + 9) % 98}%;animation-delay:${-(i * .83) % 6}s;--dx:${i % 2 ? 5 : -5}cqw`; p.innerHTML = w === 'spring' ? '<svg viewBox="0 0 20 20"><ellipse cx="10" cy="10" rx="6" ry="9" fill="#ffc2d6" stroke="#f08db0" stroke-width="1"/></svg>' : `<svg viewBox="0 0 20 20"><path d="M10 19 V10 C1 9 3 1 10 1 C17 1 19 9 10 10" fill="${['#ef5a2e', '#ffb52e', '#d8341f'][i % 3]}" stroke="#a84d0c" stroke-width="1"/></svg>`; document.querySelector('#place').append(p); } } if (w !== 'sun') return;
  const [x, y, s] = WIN[Place.cur] || WIN.yard, e = document.createElement('div'); e.className = 'ssun'; e.style.cssText = `left:${F.pc(x)};top:${y / 7.2}%;width:${F.pc(s)}`; let r = ''; for (let i = 0; i < 12; i++) r += `<path d="M60 14 v-11" transform="rotate(${i * 30} 60 60)" stroke="#ffb01f" stroke-width="7" stroke-linecap="round"/>`; e.innerHTML = `<svg viewBox="0 0 120 120"><g class="ray">${r}</g><circle cx="60" cy="60" r="36" fill="#ffd23c" stroke="#ffb01f" stroke-width="3"/></svg>`; document.querySelector('#place').append(e);
}

const CSS = `.sc>.aword,.stag>.aword{pointer-events:auto;border-radius:99px;padding:0 .34em .04em}.sc>.aword{bottom:3%}.sc.thing>.aword,.stag>.aword{background:#fff;box-shadow:0 .25cqw 0 rgba(120,90,40,.22)}.stag{pointer-events:none;z-index:808;animation:pop .3s}.stag>.aword{bottom:auto;top:0;line-height:1.24}.stag.own>.aword{pointer-events:none}.sline{height:.42cqw;border-radius:9px;background:#ffb01f!important;box-shadow:0 0 0 .16cqw #fff!important;pointer-events:none;z-index:785}
#stage .aword.lit,#stage .aword.slit{background:#ffe07a;box-shadow:0 0 0 .3cqw #ffc62e,0 0 1.4cqw .5cqw rgba(255,206,60,.75)}.aword.wait{opacity:0;pointer-events:none!important}.aword{transition:opacity .25s,background .15s}.sndw{position:absolute;left:50%;bottom:-5%;transform:translateX(-50%);font:900 3cqw/1.2 "Noto Sans KR",sans-serif;color:#c4502f;background:#fff4d6;border-radius:99px;padding:0 .9cqw;white-space:nowrap;pointer-events:none;animation:sndw 1.9s ease-out both}@keyframes sndw{0%{opacity:0;scale:.7}14%,62%{opacity:1;scale:1}100%{opacity:0}}
.sc .art{width:calc(var(--w)*.84);display:block}.sc.thing .art{width:var(--w)}.sc .art svg,.sc .art{overflow:visible}.sh{filter:brightness(0) opacity(.82);display:block}.sh>*{margin:auto}
.jc,.jw{position:relative;display:block;aspect-ratio:1}.jc{overflow:hidden;border-radius:50%}.jc img{position:absolute;max-width:none}.jw img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}.jw svg{position:absolute;inset:0;width:100%;height:100%}
.sjump{animation:sjump .85s cubic-bezier(.3,1.3,.5,1)}@keyframes sjump{25%{translate:0 -3.4cqw;rotate:-4deg}50%{translate:0 0}70%{translate:0 -1.6cqw;rotate:4deg}}
.pt,.bp{transform-box:fill-box;transform-origin:center}.grow{animation:sgrow 1.05s ease-in-out 2}@keyframes sgrow{45%{scale:1.24}}.bp.grow{animation-name:sgrow2}@keyframes sgrow2{45%{scale:1.1}}
.sb{animation:sb .7s ease-in-out infinite!important}@keyframes sb{40%{translate:0 -1.7cqw}70%{translate:0 0}85%{translate:0 -.5cqw}}
.stw{animation:stw .9s ease-in-out infinite}@keyframes stw{50%{box-shadow:0 0 0 .45cqw #fff,0 0 1.6cqw .5cqw rgba(255,216,77,.75);scale:1.03}}.stw.thing>*{animation:stw2 .9s ease-in-out infinite}@keyframes stw2{50%{filter:drop-shadow(0 0 .8cqw #ffd84d)}}
.off2{opacity:.34;pointer-events:none}.hot{border-radius:var(--hr,50%)!important;background:rgba(255,255,255,.01)!important;box-shadow:inset 0 0 0 .28cqw rgba(255,255,255,.55)!important;z-index:806}.hot i{position:absolute;inset:0;border-radius:50%}.hot.glow,.hot.glow i{box-shadow:inset 0 0 0 .6cqw #ffc62e,0 0 1.6cqw .6cqw rgba(255,206,60,.7)!important}.hot.stw i{animation:stw .9s ease-in-out infinite}.hot.stw{box-shadow:inset 0 0 0 .4cqw #fff!important}
.fig{z-index:780}.fig .art{width:var(--w)}.fig .jw{aspect-ratio:572/405}.mirror{background:rgba(255,255,255,.62)!important;border-radius:3cqw}
.yn img{position:absolute;inset:0;margin:auto;height:82%;max-width:88%;object-fit:contain}.yn svg{position:absolute;inset:0}.yes{box-shadow:0 .6cqw 0 #8bc98f,inset 0 0 0 .5cqw #4fb556!important}.no{box-shadow:0 .6cqw 0 #efb39b,inset 0 0 0 .5cqw #ef8a5a!important}.yes img{animation:nod 1s ease-in-out infinite}.no img{animation:shk 1.1s ease-in-out infinite}@keyframes nod{50%{translate:0 .9cqw}}@keyframes shk{25%{translate:-.8cqw 0}75%{translate:.8cqw 0}}.yes svg,.no svg{width:100%;height:100%}.yes.glow,.no.glow{box-shadow:0 0 0 .6cqw #ffd84d,0 0 2.4cqw .6cqw rgba(255,216,77,.8)!important}
.tapjo{position:absolute;transform:translate(-50%,-50%);width:20cqw;height:24cqw;border-radius:50%;z-index:690;pointer-events:auto}.ssun{position:absolute;transform:translate(-50%,-50%);z-index:3;pointer-events:none;animation:pop .5s}.ray{transform-origin:60px 60px;animation:ray 24s linear infinite}@keyframes ray{to{transform:rotate(360deg)}}
.sfall{position:absolute;top:-6%;width:2.6cqw;z-index:4;pointer-events:none;animation:sfall 6s linear infinite}.sfall svg{display:block;width:100%}@keyframes sfall{to{transform:translate(var(--dx),60cqw) rotate(300deg)}}.spud{position:absolute;left:62%;top:86%;width:24cqw;z-index:3;pointer-events:none;animation:pop .5s}.spud ellipse{transform-box:fill-box;transform-origin:center;animation:rip 1.5s ease-out infinite both}@keyframes rip{from{scale:.1;opacity:1}to{scale:1;opacity:0}}.sc[data-f="cloud"]:not(.thing){background:#a9dcf7!important}.pawp{width:9cqw;pointer-events:none;z-index:890}.pawp svg{display:block;width:100%;overflow:visible}.pawp.tap{animation:ptap .5s ease-in-out infinite}@keyframes ptap{50%{translate:.5cqw 1cqw}}.spotr{width:8.4cqw;height:8.4cqw;border-radius:50%;box-shadow:0 0 0 .5cqw #ffc62e,0 0 1.8cqw .7cqw rgba(255,206,60,.8);pointer-events:none;z-index:888;animation:pop .3s}
.fall{width:5cqw;pointer-events:none;z-index:870;transition:top .45s ease-in,opacity .3s!important}.dropn{width:7.4cqw;pointer-events:none;opacity:.3}.dropn.on{opacity:1;animation:pop .3s}.dropn svg,.fall svg{display:block;width:100%}.wv{position:absolute;pointer-events:none;z-index:889;width:9cqw}.wv path{animation:wv .8s ease-in-out infinite alternate}@keyframes wv{from{opacity:.15}}
.stonep{background:#efe3cd!important;border-radius:50%/52%!important;box-shadow:0 1cqw 0 #c9b48e}.peekb{z-index:790;pointer-events:none}.covr{z-index:810}.stage.notext .fx.word{display:none}
@media (prefers-reduced-motion:reduce){.sb,.stw,.yes img,.no img{animation:none!important}}`;
{ const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }

// ── 판 하나의 살림. 고르기 · 끌기의 바탕은 공통(kit.makeCtx), 말과 틀렸을 때는 이 영역의 것
export function makeRound(t, r, i, n, cell) {
  const mode = { show: 'demo', together: 'together' }[r.step] || 'alone', c = kit.makeCtx(t, r, mode, false); Object.assign(c, { i, n, cell, sky: cell.strand === '해와 비', extra: [], q: [r.say, r.play], opts: r.opts ? shuffle(r.opts) : null });
  c.again = () => { tell(t, c.q); }; c.tell = (L) => tell(t, [L].flat()); c.after = (a) => tell(t, [a].flat(), { lit: true });
  // 물음. 보여 주기에서는 끝까지 듣고, 그 뒤에는 말하는 동안에도 누를 수 있다
  c.ask = async (q) => { if (q) c.q = q; await c.enter(); if (!c.demo) return void tell(t, c.q); await tell(t, c.q); F.chk(t); await J.wait(.2, t); };
  const pick0 = c.pick, carry0 = c.carryTo; c.pick = async (...a) => { const e = await pick0(...a); cutTell(); return e; }; c.carryTo = async (...a) => { const g = await carry0(...a); cutTell(); return g; };
  // 틀림 하나: 누른 것의 소리(이름)와 갸웃 → 물음을 다시. 두 번째부터 답이 통통 뛴다. 틀렸다는 소리와 표시는 없다
  c.slip = async (say, right) => { c.misses++; F.miss(); F.turn('jo'); await Promise.all([J.hmm(t), c.tell(say)]); F.chk(t); await J.wait(.25, t); if (c.misses >= 2) [right].flat().forEach((x) => x.classList.add('sb')); c.again(); };
  c.choose = async (list, right, o = {}) => { for (;;) { const e = await c.pick(list, right, o); if (e === right) { list.forEach((x) => x.classList.remove('sb', 'stw')); return e; } wobble(e); await c.slip(o.sayOf ? o.sayOf(e) : voiceOf(e._k), right); } };
  // 맞음: 누른 것이 폴짝하며 소리(이름)를 내고, 뒤에 들려주는 말에는 그 한 곳이 커진다
  c.well = async (e, k = e._k, o = {}) => {
    glow(e, true); jump(e); const s = o.say !== undefined ? o.say : (soundOf(k) || (r.after ? '' : nameOf(k))); if (c.sky && wxOf(k)) setSky(wxOf(k)); if (s) { await c.tell(o.say === undefined && !r.after && soundOf(k) ? [s, nameOf(k)] : s); F.chk(t); } const a = o.after === undefined ? r.after : o.after;
    if (a) { if (s) await J.wait(RULE.gap * .6, t); if (o.part) grow(...o.part); else grow(e); await c.after(a); F.chk(t); } glow(e, false); await J.wait(.3, t);
  };
  c.good = async (big) => { F.turn('jo', 'bright'); sfx('spark'); await J.good(t, big); };
  // 조림이가 왼쪽에 앉고, 그 위에 다시 듣기(귀). 귀나 조림이를 누르면 물음과 소리가 다시 들린다
  c.dog = async (o = {}) => {
    const L = []; if (!o.away) await J.place(...(o.at || DOG.left), t); else if (J.dog.x > -200) await J.go(-280, 640, 'run', t); const hear = (ev) => { ev.stopPropagation(); if (F.stage.dataset.turn !== 'me') return; V.stop(); cutTell(); J.dog.s = .06; c.again(); };
    if (!o.noear) { const e = kit.card('spk', ...at('cue'), { w: 124, cls: 'ear corner0' }); e.setAttribute('aria-label', '다시 듣기'); e.addEventListener('pointerdown', hear); L.push(e); }
    if (!o.away && !o.nohit) { const [x, y] = o.at || DOG.left, d = mk('div', 'tapjo doghit', x, y - 152); d.addEventListener('pointerdown', hear); L.push(d); } return L;
  };
  return c;
}
export const methodOf = (name) => (methodNo(name) ? METHOD_NAMES[methodNo(name)] : name);
// 칸 하나의 판들. 돌려주는 것 = 틀린 횟수와 한 번에 맞힌 판의 수
export async function playRounds(M, cell, t) {
  const R = cell.items.rounds; let tries = 0, first = 0; F.clearUI(); Place.sleepToys(); F.dots(R.length, 0);
  preload(R.flatMap((r) => [r.say, r.after, r.play, ...(r.opts || r.spots || r.paper || []).filter((k) => typeof k === 'string').map(voiceOf), ...(r.asks || []).flatMap((a) => [a.say, a.play]), ...(r.beats || []).map(voiceOf), ...['tapsay', 'afters', 'says'].flatMap((k) => Object.values(r[k] || {}))].filter((k) => k && has(idOf(k)))));
  for (const [i, r] of R.entries()) {
    F.round(cell.id, i + 1); if (cell.strand === '해와 비') setSky(['umbrella', 'boots'].includes(r.ans) && /^비가 와/.test(r.say) || r.m === 'drum' ? 'rain' : '');
    if (cell.strand === '계절') setSky(''); const c = makeRound(t, r, i, R.length, cell); if (M.setup) M.setup(c, r); await M[methodOf(r.m)](c, r); cutTell(); tries += c.misses; if (!c.misses) first++; F.dots(R.length, i + 1); await V.idle(); F.chk(t); await J.wait(.55, t);
  }
  return { tries, first, n: R.length };
}
