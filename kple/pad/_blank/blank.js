/* 빈 판 — 공통 뼈대(core)를 시험하는 화면. 첫 화면에 걸지 않는다(폴더 이름이 _ 로 시작해 걷기도 건너뛴다).
 * 바다와 선착장 둘 · 아래 띠 둘 · 손가락이 닿으면 그 구역 색의 점이 따라온다(점은 자기 구역을 못 나간다).
 *   ?seat=side(기본) | face | round | own   자리 넷      ?input=cam  카메라로 자리 잡기(?mouse=1 이면 가짜 몸 둘)
 *   한 판 = 6초. 점을 아래로 끌었다 놓으면 「해냄」(멈칫 · 물방울 · 흔들림). 많이 해낸 쪽이 이긴다. */
import { createStage, LITE } from '../core/stage3d.js'; import { createSeats } from '../core/seats.js'; import { guard } from '../core/guard.js'; import { createFeel } from '../core/feel.js'; import { createSound } from '../core/sound.js';
import { createRound } from '../core/round.js'; import { makeDeck } from '../core/content.js'; import { createHand, rng, seedOf } from '../core/auto.js'; import { ICON } from '../core/woodtag.js'; import { createCamSeat } from '../core/camseat.js';
const Q = new URLSearchParams(location.search), KIND = ['side', 'face', 'round', 'own'].includes(Q.get('seat')) ? Q.get('seat') : 'side', FLAT = KIND === 'face' || KIND === 'round', CAMIN = Q.get('input') === 'cam';
const $ = s => document.querySelector(s), COL = ['#e8644f', '#3f8fe0', '#57c84d', '#f2b632'], PLAY = +Q.get('len') || 6;
document.body.classList.toggle('flat', FLAT); document.body.classList.toggle('cam', CAMIN);
$('.pad-exit').innerHTML = ICON.back; $('.pad-snd').innerHTML = ICON.sound;
const G = guard(), seats = createSeats(KIND), sound = createSound(), bandH = () => FLAT ? 0 : innerHeight * .34;
const stage = createStage({ canvas: $('#scene'), fit: () => [innerWidth, Math.round(innerHeight - bandH())] }), feel = createFeel({ stage, sound, shakeEl: $('#scene') });
feel.setBase(+Q.get('speed') || 1); $('.pad-snd').onclick = () => { sound.toggle(); $('.pad-snd').classList.toggle('off', sound.muted); };
const B = window.__blank = { kind: KIND, pucks: [], hits: [0, 0, 0, 0], t: 0, playing: false, moves: [0, 0, 0, 0], crossed: 0, deck: makeDeck('1-2', rng(seedOf() || 1)), lite: LITE };
// ── 장면: 바다 + 선착장 둘(기성 모형). 마주 보기 · 둘러앉기는 위에서 내려다본다
const dock = await stage.load('Environment_Dock'); for (const x of [-7.6, -5.5, 5.5, 7.6]) stage.put(dock, x, 0, 0, 1, 0);
function place(w, h){ if (FLAT) { stage.camera.fov = 30; stage.topView(0, 0, 24); } else { const a = w / h, half = 10.4, v = 22 * Math.PI / 180, hf = 2 * Math.atan(Math.tan(v / 2) * a), d = half / Math.tan(hf / 2); stage.camera.fov = 22; stage.camera.position.set(0, 3.2 + d * .12, d); stage.camera.lookAt(0, 1.2, 0); } stage.sun.position.set(-8, 11, 8); }
stage.onResize = place; stage.resize();
// ── 구역마다 점 하나
for (let z = 0; z < seats.count; z++) { const r = seats.rectOf(z), frame = document.createElement('div'); frame.className = 'zone'; Object.assign(frame.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.appendChild(frame);
  const p = document.createElement('div'); p.className = 'puck'; p.dataset.pad = 'touch'; p.dataset.zone = z; p.style.background = COL[z]; document.body.appendChild(p); B.pucks.push({ el: p, zone: z, x: 0, y: 0, by: null }); }
const home = z => { const r = seats.rectOf(z); return { x: r.left + r.width / 2, y: r.top + r.height * (FLAT ? .5 : .83) }; };
const setPuck = (k, x, y) => { const r = seats.rectOf(k.zone), m = Math.min(innerWidth, innerHeight) * .0825; k.x = Math.max(r.left + m, Math.min(r.left + r.width - m, x)); k.y = Math.max(r.top + m, Math.min(r.top + r.height - m, y)); k.el.style.left = k.x + 'px'; k.el.style.top = k.y + 'px'; };
const reset = () => B.pucks.forEach(k => { const h = home(k.zone); setPuck(k, h.x, h.y); }); reset(); addEventListener('resize', reset);
seats.on({
  down(f){ const k = B.pucks[f.zone]; if (!k || k.by != null || f.el.closest('button,a,[data-tap]')) return; k.by = f.id; feel.touch(k.el, f); setPuck(k, f.x, f.y); },
  move(f){ const k = B.pucks[f.zone]; if (!k || k.by !== f.id) return; if (seats.zoneAt(f.x, f.y) !== f.zone) B.crossed++; setPuck(k, f.x, f.y); B.moves[f.zone]++; sound.tension(f.zone, Math.min(1, Math.max(0, f.y - f.y0) / (innerHeight * .1))); },
  up(f){ const k = B.pucks[f.zone]; if (!k || k.by !== f.id) return; k.by = null; feel.untouch(k.el); sound.tension(f.zone, null); const far = f.y - f.y0 > innerHeight * .08; const h = home(k.zone); if (far && B.playing) { B.hits[f.zone]++; feel.hit(k.x, k.y, { semis: Math.min(6, B.hits[f.zone]) }); } setPuck(k, h.x, h.y); } });
// ── 판의 흐름
let cam = null; if (CAMIN) { try { cam = await createCamSeat({}); } catch (e) { console.warn('카메라판을 못 엶: ' + e.message); } }
const hands = [createHand('test', rng(11)), createHand('test', rng(12))];
const round = createRound({ seats, sound, feel, seat: cam ? cam.seat : null, other: '/kple/pad/',
  demo: async hand => { const h = home(0); hand.show(h.x, h.y); await hand.to(h.x, h.y + innerHeight * .1, 700); await new Promise(r => setTimeout(r, 300)); },
  begin: info => { B.t = 0; B.hits = [0, 0, 0, 0]; B.playing = true; B.info = info; hands.forEach(h => h.reset(0)); } });
stage.frame(dt => { round.tick(dt); if (!B.playing) return; B.t += dt; $('.pad-time i').style.transform = `scaleX(${Math.max(0, 1 - B.t / PLAY)})`;
  for (let s = 0; s < 2; s++) if (!round.human(s) && hands[s].due(B.t)) { hands[s].pick(B.deck.next(), B.t); B.hits[s]++; }
  if (B.t >= PLAY) { B.playing = false; const w = B.hits[0] === B.hits[1] ? (Math.random() < .5 ? 0 : 1) : (B.hits[0] > B.hits[1] ? 0 : 1); round.over({ winner: w, slowest: [null, null] }); } });
/* 도구가 읽는 것(놀이마다 같은 이름): snapshot(구역) = 그 구역에서 일어난 일을 한 줄로 · right(구역) = 「해냄」이 되는 만질 것 · pullBy = 아래로 끌 길이(px) */
window.__padGame = { name: '빈 판', zones: seats.count, snapshot: z => `${B.hits[z]}|${B.pucks[z].by == null ? 'rest' : 'held'}|${B.moves[z]}`, right: z => B.pucks[z].el, pullBy: () => innerHeight * .1, playing: () => B.playing };
round.start(); B.ready = true; const ld = $('#pad-loading'); ld.style.opacity = 0; ld.style.pointerEvents = 'none'; setTimeout(() => ld.remove(), 450);
