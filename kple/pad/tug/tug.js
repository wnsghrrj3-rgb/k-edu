/* 셈 줄다리기 — 「맞는 수가 달린 줄을 잡아당기면 우리 편이 줄을 당긴다.」 (설계 「놀이 1」)
 * 규칙은 rules.js(화면 없이 도는 순수 함수), 판의 흐름은 core/round.js, 이 파일은 장면과 띠와 손이다. 장면의 수치는 맨 위 T 한 곳.
 * 장면에 있는 것(이것뿐): 선착장 둘 · 바다 · 왼편 셋(앤) · 오른편 셋(헨리) · 줄 하나 · 가운데 깃발 · 가운데 말뚝. 코드로 그리는 것은 줄과 깃발 천뿐.
 * 주소: ?n=2 전자칠판 둘 대 둘 · ?l=1-1&r=1-2 편마다 학기 · ?solo=easy|normal 혼자 연습 · ?input=cam 카메라판(?mouse=1 가짜 몸 둘)
 *       시험: ?auto=2 · ?speed=8 · ?seed=3 · ?hands=test,slow · ?nodemo · ?lite */
import { createStage, THREE, LITE } from '../core/stage3d.js'; import { createSeats } from '../core/seats.js'; import { guard } from '../core/guard.js'; import { createFeel } from '../core/feel.js'; import { createSound } from '../core/sound.js';
import { createRound } from '../core/round.js'; import { makeDeck, solved } from '../core/content.js'; import { createHand, rng, seedOf } from '../core/auto.js'; import { paintTag, ICON, handSvg } from '../core/woodtag.js';
import { R, create, start, step, pull, drain, autoPlay } from './rules.js';

const T = {
  EDGE: 2.6,          // 선착장 끝(물가)의 x — 왼쪽 −EDGE · 오른쪽 +EDGE
  D: 2.6,             // 깃발이 끝까지 갔을 때의 거리(p = ±1 ↔ x = ±D). 맨 앞 사람은 처음에 물가에서 D 만큼 떨어져 선다
  GAP: .9,            // 사람 사이
  MAN: 1.05,          // 주민 크기
  ROPE_Y: .78, ROPE_Z: .34, ROPE_R: .055, SAG: .42,   // 줄: 손 높이 · 몸 앞으로 나온 거리 · 굵기 · 느슨할 때 처지는 깊이
  LEAN: .16, LEAN_PULL: .5, LEAN_DRAG: -.14,          // 몸 기울기(뒤로 +): 평소 · 당길 때 · 끌려갈 때
  PULL_MS: 420, FOLLOW: 7,                             // 당기는 몸짓 길이 · 깃발이 규칙의 자리를 따라가는 빠르기
  HALF: 9.1, FOV: 20, CAM_Y: 3.3, LOOK_Y: 2.35,        // 카메라: 화면에 담는 반 너비 · 좁은 시야각 · 높이
  TINT: [null, null],                        // 왼편(빨간 빛) · 오른편(파란 빛) — 옅게 입힌다
  FLAG: '#ffd23f', FLAG_GOLD: '#fff3a0', ROPE: ['#e6cf9a', '#b98f52'],
  BAND: .4, THR: .2, FLICK: 900, FLICK_MIN: .1, DRAG_MAX: .34, HINT_AFTER: 4,  // 띠: 내는 문턱(띠 높이의 몫) · 빠르게 쓸어내림(px/초) · 그때 최소 길이 · 끌 수 있는 끝
  DRUM: [.52, .3],                                      // 마지막 10초 북 간격(처음 → 끝)
  CAM_HOLD: .2, CAM_PULL: .18 };                        // 카메라판: 짚는 시간(초) · 내는 길이(화면 높이의 몫)
const Q = new URLSearchParams(location.search), $ = s => document.querySelector(s), N = Q.get('n') === '2' ? 2 : 1, CAMIN = Q.get('input') === 'cam';
document.body.classList.toggle('duo', N === 2); document.body.classList.toggle('cam', CAMIN);
$('.pad-exit').innerHTML = ICON.back; $('.pad-snd').innerHTML = ICON.sound;
guard(); const seats = createSeats('side'), sound = createSound(), bandPx = () => Math.round(innerHeight * T.BAND);
const stage = createStage({ canvas: $('#scene'), fit: () => [innerWidth, innerHeight - bandPx()], shadow: { left: -12, right: 12, top: 7, bottom: -6 }, fog: [40, 110] }), feel = createFeel({ stage, sound, shakeEl: $('#scene') });
feel.setBase(+Q.get('speed') || 1); $('.pad-snd').onclick = () => { sound.toggle(); $('.pad-snd').classList.toggle('off', sound.muted); };
const seed = seedOf(), rnd = seed != null ? rng(seed) : Math.random;
const G = { s: null, playing: false, pv: 0, taut: 0, slackT: 0, team: [[], []], hands: [null, null], gold: false, last: false, drumT: 0, drags: new Map(), fallen: null, cheer: 0, busy: 0, info: null, camPulls: 0, lite: LITE };

// ───────────────────────── 띠(2D)
const band = $('#band'); const H = [[], []];   // H[편][손] = { box, eq, pulls: [{ el, rope, tag, v }] }
for (let k = 0; k < 2; k++) { const half = document.createElement('div'); half.className = 'pad-half'; half.dataset.side = k; half.innerHTML = `<div class="pad-stars"><i class="pad-star"></i><i class="pad-star"></i></div>`;
  for (let h = 0; h < N; h++) { const box = document.createElement('div'); box.className = 'pad-hand empty'; box.innerHTML = `<div class="pad-eq"><span data-pad="eq"></span></div><div class="pad-ropes">${[0, 1, 2].map(i => `<div class="pad-pull" data-i="${i}"><i class="pad-rope"></i><i class="pad-ghost">${handSvg('point')}</i><canvas class="pad-tag" data-pad="touch" data-zone="${k}" data-hand="${h}"></canvas></div>`).join('')}</div>`; half.appendChild(box);
    H[k].push({ box, eq: box.querySelector('.pad-eq span'), pulls: [...box.querySelectorAll('.pad-pull')].map(el => ({ el, rope: el.querySelector('.pad-rope'), tag: el.querySelector('.pad-tag'), v: null, side: k, hand: h })) }); }
  band.appendChild(half); }
const halfEl = k => band.children[k], tagPx = () => H[0][0].pulls[0].tag.getBoundingClientRect().width || 100, thrPx = () => bandPx() * T.THR;
const anim = (el, cls, ms) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };
function showQ(k, h, q, gold){ const U = H[k][h]; U.box.classList.remove('empty'); U.eq.textContent = q.q; U.eq.classList.remove('in'); void U.eq.offsetWidth; U.eq.classList.add('in'); fitEq(U);
  q.opts.forEach((v, i) => { const P = U.pulls[i]; P.v = v; paintTag(P.tag, v, { gold, px: tagPx() }); P.el.classList.remove('fall', 'drag', 'taut', 'ready'); P.tag.style.transform = ''; P.rope.style.height = ''; anim(P.el, 'pop', 300); });
  U.gold = !!gold; halfEl(k).classList.toggle('gold', H[k].some(u => u.gold)); }
function fitEq(U){ U.eq.style.transform = ''; const room = U.eq.parentElement.clientWidth - 6, w = U.eq.scrollWidth || U.eq.offsetWidth; if (w > room && room > 0) U.eq.style.transform = `scale(${Math.max(.72, room / w)})`; }
function clearBand(){ for (let k = 0; k < 2; k++) { halfEl(k).classList.remove('gold', 'wet'); H[k].forEach(U => { U.box.classList.add('empty'); U.gold = false; }); } }
addEventListener('resize', () => { for (const side of H) for (const U of side) { if (!U.box.classList.contains('empty')) { fitEq(U); U.pulls.forEach(P => P.v != null && paintTag(P.tag, P.v, { gold: U.gold, px: tagPx() })); } } });

// ───────────────────────── 장면(3D)
const [dockM, poleM, anne, henry] = await Promise.all(['Environment_Dock', 'Environment_Dock_Pole', 'Characters_Anne', 'Characters_Henry'].map(stage.load));
const box = new THREE.Box3().setFromObject(dockM.scene), DW = box.max.x - box.min.x, DECK = stage.dockKit(dockM).plankAt.reduce((m, c) => Math.max(m, c.y), -9) + .06;
for (let i = 0; i < 5; i++) { stage.put(dockM, -(T.EDGE + DW * i) - box.max.x, 0, 0, 1, 0); stage.put(dockM, T.EDGE + DW * i - box.min.x, 0, 0, 1, 0); }
stage.put(poleM, 0, .1, -.8, 1.45, .4);   // 가운데를 알리는 물 위 말뚝
function member(rig, k, i){ const p = stage.person(rig, { tint: T.TINT[k], scale: T.MAN }), g = new THREE.Group(); stage.scene.remove(p.obj); g.add(p.obj); stage.scene.add(g); stage.face(p, k === 0 ? 1 : -1); stage.play(p, 'Idle'); p.mixer.update(Math.random() * 2);
  return { p, g, k, i, lean: T.LEAN, leanTo: T.LEAN, dx: 0, state: 'idle', bob: Math.random() * 6 }; }
for (let i = 0; i < 3; i++) { G.team[0].push(member(henry, 0, i)); G.team[1].push(member(anne, 1, i));   /* 왼편 = 빨간 두건(띠의 빨간 줄) · 오른편 = 주황 모자(띠의 주황 줄) — 띠 빛깔과 사람 빛깔이 이어지게 */ }
const baseX = (k, i) => (k === 0 ? -1 : 1) * (T.EDGE + T.D + i * T.GAP);
// 줄(코드로 그리는 관 — 늘어나고 처져야 해서): 고리 NR 개 × 둘레 6
const NR = 96, NS = 6, ropeG = new THREE.BufferGeometry(), rp = new Float32Array(NR * NS * 3), rn = new Float32Array(NR * NS * 3), rc = new Float32Array(NR * NS * 3), ri = [];
{ const c0 = new THREE.Color(T.ROPE[0]), c1 = new THREE.Color(T.ROPE[1]), cL = new THREE.Color('#ee6a55'), cR = new THREE.Color('#f29a1f');   /* 편이 쥔 쪽 줄은 편 빛깔 띠(띠의 테두리 빛깔과 같다) */ for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) { const a = j / NS * Math.PI * 2, o = (i * NS + j) * 3, u = i / (NR - 1), c = (i + (j >> 1)) % 2 ? (u < .3 ? cL : u > .7 ? cR : c0) : c1; rn[o] = 0; rn[o + 1] = Math.cos(a); rn[o + 2] = Math.sin(a); rc[o] = c.r; rc[o + 1] = c.g; rc[o + 2] = c.b; }
  for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NS; j++) { const a = i * NS + j, b = i * NS + (j + 1) % NS, c = a + NS, d = b + NS; ri.push(a, c, b, b, c, d); } }
ropeG.setAttribute('position', new THREE.BufferAttribute(rp, 3)); ropeG.setAttribute('normal', new THREE.BufferAttribute(rn, 3)); ropeG.setAttribute('color', new THREE.BufferAttribute(rc, 3)); ropeG.setIndex(ri);
const rope = new THREE.Mesh(ropeG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, emissive: new THREE.Color('#6b4e22'), emissiveIntensity: .55 })); rope.castShadow = true; rope.frustumCulled = false; stage.scene.add(rope);
// 깃발(줄에 묶인 천 — 줄의 한 부분이라 코드로 그린다)
const flag = new THREE.Group(), flagMat = new THREE.MeshStandardMaterial({ color: T.FLAG, side: THREE.DoubleSide, roughness: .7, emissive: new THREE.Color('#ffb400'), emissiveIntensity: .12 });
{ const sh = new THREE.Shape(); sh.moveTo(-.34, 0); sh.lineTo(.34, 0); sh.lineTo(.34, -.62); sh.lineTo(0, -.92); sh.lineTo(-.34, -.62); sh.closePath(); const cloth = new THREE.Mesh(new THREE.ShapeGeometry(sh), flagMat); cloth.castShadow = true; flag.add(cloth);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 8), new THREE.MeshStandardMaterial({ color: '#c0392b', roughness: .6 })); knot.scale.set(1.5, 1, 1); flag.add(knot); const band2 = new THREE.Mesh(new THREE.PlaneGeometry(.68, .14), new THREE.MeshStandardMaterial({ color: '#c0392b', side: THREE.DoubleSide })); band2.position.set(0, -.3, .01); flag.add(band2); }
stage.scene.add(flag);
function place(w, h){ const a = w / h, v = T.FOV * Math.PI / 180, hf = Math.atan(Math.tan(v / 2) * a), d = T.HALF / Math.tan(hf); stage.camera.fov = T.FOV; stage.camera.position.set(0, T.CAM_Y + d * .06, d); stage.camera.lookAt(0, T.LOOK_Y, 0); stage.sun.position.set(-7, 12, 9); stage.sun.target.position.set(0, 0, 0); }
stage.onResize = place; stage.resize();
const ropeY = DECK + T.ROPE_Y * T.MAN / .9;
/** 줄 위의 점(x → y): 선착장 위는 손 높이, 두 맨 앞 사람 사이(물 위)는 처진다 */
function ropeAt(x, xl, xr, sag){ if (x <= xl || x >= xr) return ropeY; const u = (x - xl) / (xr - xl); return ropeY - sag * 4 * u * (1 - u); }
function drawRope(t){ const xl = G.team[0][0].g.position.x + .28, xr = G.team[1][0].g.position.x - .28, xa = G.team[0][2].g.position.x - .75, xb = G.team[1][2].g.position.x + .75, sag = T.SAG * (1 - G.taut) + G.slackT * .5, wob = G.taut > .2 ? Math.sin(t * 60) * .012 * G.taut : 0;
  for (let i = 0; i < NR; i++) { const u = i / (NR - 1), x = xa + (xb - xa) * u; let y = ropeAt(x, xl, xr, sag) + wob * Math.sin(u * 40); if (i < 4) y -= (4 - i) * .1; if (i > NR - 5) y -= (i - (NR - 5)) * .1;   // 양 끝은 바닥으로 늘어진다
    for (let j = 0; j < NS; j++) { const o = (i * NS + j) * 3; rp[o] = x; rp[o + 1] = y + rn[o + 1] * T.ROPE_R; rp[o + 2] = T.ROPE_Z + rn[o + 2] * T.ROPE_R; } }
  ropeG.attributes.position.needsUpdate = true; const fx = T.D * G.pv; flag.position.set(fx, ropeAt(fx, xl, xr, sag) - .02, T.ROPE_Z + .02); flag.rotation.z = Math.sin(t * 2.2) * .06 + (G.taut > .3 ? Math.sin(t * 30) * .03 : 0); flag.rotation.y = Math.sin(t * 1.3) * .25; }
const flagScreen = () => { const p = stage.screenOf(new THREE.Vector3(T.D * G.pv, .05, T.ROPE_Z)); return p; };

// ── 사람의 몸짓(있는 움직임만: Idle · Walk · Run · Jump · Wave · Yes · No · HitReact · Duck — 당기는 몸은 「몸 기울이기 + 걷기를 거꾸로」)
const act = (m, name, once = false, speed = 1) => { stage.play(m.p, name, once); if (m.p.acts[name]) m.p.acts[name].timeScale = speed; };
function teamPull(k, hard){ for (const m of G.team[k]) { if (m.state === 'sunk') continue; m.state = 'pull'; m.leanTo = T.LEAN_PULL + (hard ? .12 : 0); m.until = stage.st.t + T.PULL_MS / 1000 + (hard ? .18 : 0) + m.i * .03; if (hard) { act(m, 'Jump', true, 1.6); m.jumpUntil = stage.st.t + .22; } else act(m, 'Walk', false, -1.7); }
  for (const m of G.team[1 - k]) { if (m.state === 'sunk') continue; m.state = 'dragged'; m.leanTo = T.LEAN_DRAG; m.until = stage.st.t + T.PULL_MS / 1000 * .8; act(m, 'Walk', false, 1.2); } }
function teamMiss(k){ const m = G.team[k][0]; if (m.state === 'sunk') return; m.state = 'slip'; m.leanTo = -.3; m.dx = (k === 0 ? 1 : -1) * .3; m.until = stage.st.t + .55; act(m, 'HitReact', true, 1.3); for (const o of G.team[k].slice(1)) { o.state = 'slip'; o.leanTo = -.05; o.until = stage.st.t + .45; act(o, 'HitReact', true, 1.1); } }
function settle(m){ m.state = 'idle'; m.dx = 0; m.leanTo = T.LEAN; act(m, 'Idle'); }
function people(dt, t){ const edge = G.playing && G.s ? G.s.p : 0;
  for (let k = 0; k < 2; k++) for (const m of G.team[k]) { if (m.state === 'sunk') { m.g.position.y = -1.02 + Math.sin(t * 2.4 + m.bob) * .05; continue; } if (m.state === 'falling' || m.state === 'cheer') { if (m.state === 'cheer' && t > m.until) { m.until = t + .7 + Math.random() * .5; m.flip = !m.flip; act(m, m.flip ? 'Jump' : 'Wave', m.flip, 1.2); } }
    else { if (m.jumpUntil && t > m.jumpUntil) { m.jumpUntil = 0; act(m, 'Walk', false, -1.7); } if (m.state !== 'idle' && t > m.until) settle(m);
      // 물가 한 걸음 앞: 맨 앞 사람이 두 팔을 휘젓는다(조이는 것이 눈에 보인다)
      const near = m.i === 0 && G.playing && (k === 0 ? edge >= R.EDGE - .18 : edge <= -(R.EDGE - .18)); if (near && m.state === 'idle') { m.state = 'edge'; m.until = t + .5; act(m, 'Wave', false, 2.4); } if (m.state === 'edge') m.leanTo = .22 + Math.sin(t * 11) * .2; if (m.state === 'idle') m.leanTo = T.LEAN + (k === 0 ? -G.pv : G.pv) * (((k === 0) === (G.pv > 0)) ? .75 : .4);   /* 이기는 편은 뒤로 젖히고, 밀리는 편은 앞으로 끌려 숙는다 */
      m.g.position.x = baseX(k, m.i) + T.D * G.pv * ((k === 0 ? G.pv > 0 : G.pv < 0) ? 1 : .35) + m.dx;   /* 끌려가는 편은 물가까지 다 밀리고, 이기는 편은 조금만 물러난다(줄을 걷어 쥔다) — 깃발은 늘 물 위 */ m.g.position.y = DECK; }
    m.lean += (m.leanTo - m.lean) * Math.min(1, dt * 12); m.g.rotation.z = (k === 0 ? 1 : -1) * m.lean; } }
/** 풍덩: 진 편 맨 앞 사람이 물에 빠져 큰 물기둥 → 물 위로 고개를 내밀고 손을 흔든다(우스운 장면). 이긴 편은 뛰고 손을 흔든다. */
async function dunk(loser){ const m = G.team[loser][0], dir = loser === 0 ? -1 : 1; m.state = 'falling'; act(m, 'HitReact', true, 1); G.fallen = m; G.taut = 0; G.slackT = 1;
  await stage.tween(m.g.position, { x: dir * (T.EDGE - 1.15) }, 330, x => x); stage.tween(m, { lean: -1.25, leanTo: -1.25 }, 260); await stage.tween(m.g.position, { y: -1.3, x: dir * (T.EDGE - 1.5) }, 300, x => x * x);
  const sp = stage.screenOf(new THREE.Vector3(m.g.position.x, 0, 0)); sound.play('splash'); feel.splash(sp.x, sp.y, 30, 2.6); feel.splash(sp.x, sp.y, 16, 1.2); feel.shake(7, 180); feel.buzz(80);
  m.lean = m.leanTo = 0; m.g.rotation.z = 0; m.p.obj.rotation.y = 0; m.state = 'sunk'; act(m, 'Wave', false, 1.5); await stage.tween(m.g.position, { y: -1.02 }, 380); }
function cheer(winner){ sound.play('cheer'); for (const m of G.team[winner]) { m.state = 'cheer'; m.leanTo = 0; m.until = 0; } for (const m of G.team[1 - winner]) if (m.state !== 'sunk' && m.state !== 'falling') { m.state = 'sad'; m.until = 1e9; m.leanTo = -.06; act(m, 'No', false, 1); } }
function resetScene(){ G.pv = 0; G.taut = 0; G.slackT = 0; G.fallen = null; G.gold = false; G.last = false; flagMat.color.set(T.FLAG); flagMat.emissiveIntensity = .12; stage.sea.scale.y = 1; $('.pad-time').classList.remove('last'); $('.pad-time i').style.transform = 'scaleX(1)';
  for (let k = 0; k < 2; k++) for (const m of G.team[k]) { stage.face(m.p, k === 0 ? 1 : -1); m.lean = T.LEAN; settle(m); m.g.position.set(baseX(k, m.i), DECK, 0); m.g.rotation.z = 0; } }

// ───────────────────────── 규칙이 낸 일 → 장면이 답한다(글 · 표시로 말하지 않는다)
function onEvents(evs){ for (const e of evs) {
  if (e.type === 'next') showQ(e.side, e.hand, e.q, e.gold);
  else if (e.type === 'pull') { const U = H[e.side][e.hand]; U.pulls.forEach(P => { if (P.v === G.lastV[e.side]) anim(P.el, G.auto[e.side] ? 'yank' : 'back', 430); }); G.taut = 1; G.slackT = 0; const fs = flagScreen(), semis = Math.min(7, e.streak - 1) + (e.gold ? 5 : 0);
      feel.hit(fs.x, fs.y, { n: e.hard ? 20 : 14, semis, stop: feel.FEEL.HITSTOP_MS }).then(() => { teamPull(e.side, e.hard); if (e.hard) { const s2 = flagScreen(); feel.splash(s2.x, s2.y - innerHeight * .08, 10, .7); } }); if (e.gold) goldOff(); }
  else if (e.type === 'miss') { const U = H[e.side][e.hand]; U.pulls.forEach(P => { if (P.v === G.lastV[e.side]) P.el.classList.add('fall'); });   /* 틀린 꼬리표는 이 식이 끝날 때까지 떨어져 있다(같은 틀린 줄을 또 당기지 못한다) */ halfEl(e.side).classList.add('wet'); G.wetUntil[e.side] = e.until; feel.miss(); teamMiss(e.side); G.slackT = .8; G.taut = 0; }
  else if (e.type === 'wet') { H[e.side][e.hand].pulls.forEach(P => anim(P.el, 'nope', 300)); sound.play('slip'); }
  else if (e.type === 'bolt' || e.type === 'final') { G.gold = true; flagMat.color.set(T.FLAG_GOLD); flagMat.emissiveIntensity = .9; sound.play('bolt'); if (e.type === 'final') $('.pad-time').classList.add('last'); }
  else if (e.type === 'boltgone' || e.type === 'boltlost') goldOff(e.side)
  else if (e.type === 'last') { G.last = true; $('.pad-time').classList.add('last'); }
  else if (e.type === 'over') finish(e); } }
function goldOff(side){ G.gold = false; flagMat.color.set(T.FLAG); flagMat.emissiveIntensity = .12; for (let k = 0; k < 2; k++) if (side == null || side === k) { H[k].forEach(U => { U.gold = false; }); halfEl(k).classList.remove('gold'); } }
async function finish(e){ G.playing = false; G.busy++; for (const d of G.drags.values()) release(d, true); const s = G.s, slow = [0, 1].map(k => { const f = s.side[k].missed || s.side[k].slow; return f ? solved(f.q, f.ans) : null; });   // 끝 카드의 식: 틀린 식이 있으면 그것(마지막에 틀린 것), 없으면 가장 오래 걸린 식
  clearBand(); round.over({ winner: e.winner, slowest: slow, how: e.how, len: e.t }); for (let k = 0; k < 2; k++) sound.tension('z' + k, null);
  await feel.slow(); if (e.how === 'water') { cheer(e.winner); await dunk(1 - e.winner); } else { G.taut = 1; teamPull(e.winner, true); await stage.tween(G, { slackT: 0 }, 300); cheer(e.winner); } G.busy--; }

// ───────────────────────── 손(띠) — 꼬리표를 아래로(자기 몸 쪽으로) 끈다
G.lastV = [null, null]; G.wetUntil = [0, 0]; G.auto = [false, false]; G.knows = [false, false]; G.hintT = [0, 0];
function findPull(elm){ const pe = elm && elm.closest ? elm.closest('.pad-pull') : null; if (!pe) return null; for (const side of H) for (const U of side) for (const P of U.pulls) if (P.el === pe) return P; return null; }
const handBusy = (k, h) => { for (const d of G.drags.values()) if (d.P.side === k && d.P.hand === h) return true; return false; };
seats.on({
  down(f){ const P = findPull(f.el); if (!P || !G.playing || P.side !== f.zone || G.auto[P.side]) return; if (handBusy(P.side, P.hand)) return;   // 한 손 묶음에서는 한 번에 줄 하나만
    if (G.s.t < G.s.side[P.side].lock) { pull(G.s, P.side, P.hand, P.v); onEvents(drain(G.s)); return; }   // 젖은 동안: 못 잡는다(장면으로 답한다)
    if (H[P.side][P.hand].box.classList.contains('empty') || P.el.classList.contains('fall')) return; G.drags.set(f.id, { P, f, dy: 0, thr: Math.max(18, Math.min(thrPx(), (innerHeight - f.y0 - 6) * .75)) });   /* 문턱은 잡은 곳에서 화면 끝까지 남은 길을 넘지 않는다 */ P.el.classList.add('drag'); feel.touch(P.tag, f); },
  move(f){ const d = G.drags.get(f.id); if (!d) return; const max = bandPx() * T.DRAG_MAX, thr = d.thr; d.dy = Math.max(0, Math.min(max, f.y - f.y0)); d.P.tag.style.transform = `translateY(${d.dy}px)`; d.P.rope.style.height = `calc(3.4vmin + ${d.dy}px)`;
    const k = Math.min(1, d.dy / thr); d.P.el.classList.toggle('taut', k > .5); d.P.el.classList.toggle('ready', k >= 1); sound.tension('z' + d.P.side + d.P.hand, k); },
  up(f){ const d = G.drags.get(f.id); if (!d) return; const thr = d.thr, go = d.dy >= thr || (f.vy > T.FLICK && d.dy >= Math.min(thr, bandPx() * T.FLICK_MIN)); release(d, !go, !go && d.dy < thr * .5); if (go) { G.knows[d.P.side] = true; submit(d.P); } } });
function hint(P){ if (!P || P.el.classList.contains('fall')) return; P.el.style.setProperty('--thr', thrPx() + 'px'); anim(P.el, 'hint', 1100); }   // 내는 법을 그림으로: 손 그림이 꼬리표를 잡아 내린다
function release(d, back, tip){ G.drags.delete(d.f.id); const P = d.P; P.el.classList.remove('drag', 'taut', 'ready'); feel.untouch(P.tag); P.tag.style.transform = ''; P.rope.style.height = ''; sound.tension('z' + P.side + P.hand, null); if (tip) { hint(P); sound.play('tick'); } else if (back && d.dy > 4) { anim(P.el, 'back', 300); sound.play('tick'); } }
function submit(P){ if (!G.playing) return; G.lastV[P.side] = P.v; pull(G.s, P.side, P.hand, P.v); onEvents(drain(G.s)); }

// ───────────────────────── 판의 흐름
const levelOf = k => (Q.get('hands') || '').split(',')[k] || null;
// 카메라판(?input=cam): 띠가 위로 가고, 손목으로 꼬리표를 짚어 내린다. 카메라를 못 열면 손가락 판 그대로 돈다
let camIn = null;
if (CAMIN) { document.body.classList.add('cam'); try { const m = await import('./cam.js'); camIn = await m.createTugCam({ H, G, T, feel, sound, submit: P => { G.knows[P.side] = true; submit(P); },
    canGrab: P => G.playing && !G.auto[P.side] && !P.el.classList.contains('fall') && G.s.t >= G.s.side[P.side].lock && !H[P.side][P.hand].box.classList.contains('empty'),
    wet: P => { if (G.playing && G.s.t < G.s.side[P.side].lock) { pull(G.s, P.side, P.hand, P.v); onEvents(drain(G.s)); } }, right: z => window.__padGame.right(z) }); } catch (e) { console.warn('카메라판을 못 엶: ' + (e && e.message)); document.body.classList.remove('cam'); } stage.resize(); }
const round = createRound({ seats, sound, feel, seat: camIn ? camIn.seat : null, other: '/kple/pad/', busy: () => G.drags.size > 0,
  demo, sleep: ms => new Promise(r => setTimeout(r, ms / feel.st.base)),
  onPhase: ph => { if (ph === 'seat') { clearBand(); } if (ph === 'count') { resetScene(); clearBand(); } },
  begin(info){ G.info = info; const seeds = seed != null ? [rng(seed * 31 + round.S.rounds * 3 + 1), rng(seed * 31 + round.S.rounds * 3 + 2), rng(seed * 31 + round.S.rounds * 3 + 3)] : [Math.random, Math.random, Math.random];
    G.s = start(create({ decks: [makeDeck(info.terms[0], seeds[0]), makeDeck(info.terms[1], seeds[1])], bolt: makeDeck(info.terms[0] <= info.terms[1] ? info.terms[0] : info.terms[1], seeds[2]), n: N }));
    G.auto = [info.auto === 2, info.auto >= 1]; G.hands = [0, 1].map(k => G.auto[k] ? Array.from({ length: N }, (_, h) => { const hd = createHand(levelOf(k) || (info.auto === 1 ? info.solo : 'test'), seed != null ? rng(seed * 77 + round.S.rounds * 5 + k * 2 + h) : Math.random); hd.reset(0); return hd; }) : null);
    G.lastV = [null, null]; G.wetUntil = [0, 0]; G.playing = true; G.drumT = 0; onEvents(drain(G.s)); } });
async function demo(hand){   // 보여 주기 3초: 손 그림이 맞는 꼬리표를 잡아 내리고, 장면에서 편이 당긴다. 글 없음.
  const q = { q: '2 + 1', ans: 3, opts: [2, 3, 4] }, sl = ms => round.S.auto === 2 ? Promise.resolve() : new Promise(r => setTimeout(r, ms)); for (let k = 0; k < 2; k++) showQ(k, 0, q, false); await sl(350);
  for (let k = 0; k < 2; k++) { const P = H[k][0].pulls[1], b = P.tag.getBoundingClientRect(), x = b.left + b.width * .5, y = b.top + b.height * .45, thr = thrPx() * 1.05; hand.show(x, y - innerHeight * .05); await hand.to(x, y, 260); P.el.classList.add('drag'); P.tag.style.transition = 'transform .45s ease-in'; P.rope.style.transition = 'height .45s ease-in'; P.tag.style.transform = `translateY(${thr}px)`; P.rope.style.height = `calc(3.4vmin + ${thr}px)`; await hand.to(x, y + thr, 450);
    P.tag.style.transition = ''; P.rope.style.transition = ''; P.el.classList.remove('drag'); P.tag.style.transform = ''; P.rope.style.height = ''; anim(P.el, 'back', 300); hand.hide(); G.taut = 1; sound.play('pull', { semis: k * 2 }); teamPull(k, false); stage.tween(G, { pv: (k === 0 ? -1 : 1) * .12 }, 300).then(() => stage.tween(G, { pv: 0 }, 350)); await sl(620); }
  await sl(200); }

stage.frame((dt, t) => { round.tick(dt); if (camIn) camIn.tick(dt / (feel.st.base || 1));
  if (G.playing && G.s) { let acc = dt; while (acc > 1e-6 && G.playing) { const h = Math.min(.1, acc); acc -= h; step(G.s, h); if (G.hands[0] || G.hands[1]) { const qs = [0, 1].map(k => G.s.side[k].hands.map(x => x.q)); autoPlay(G.s, G.hands); for (const e of G.s.ev) if (e.type === 'pull' || e.type === 'miss') { const q = qs[e.side][e.hand]; G.lastV[e.side] = e.type === 'pull' ? q.ans : q.opts.find(v => v !== q.ans); } } onEvents(drain(G.s)); }
    if (G.s) { $('.pad-time i').style.transform = `scaleX(${G.s.final ? 1 : Math.max(0, 1 - G.s.t / R.ROUND)})`; for (let k = 0; k < 2; k++) if (G.wetUntil[k] && G.s.t >= G.wetUntil[k]) { G.wetUntil[k] = 0; halfEl(k).classList.remove('wet'); }
      for (let k = 0; k < 2; k++) { if (G.auto[k] || G.knows[k] || document.body.classList.contains('cam')) continue; G.hintT[k] += dt / feel.st.base; if (G.hintT[k] >= T.HINT_AFTER && !handBusy(k, 0) && G.s.t >= G.s.side[k].lock) { G.hintT[k] = 0; hint(H[k][0].pulls.find(P => !P.el.classList.contains('fall') && P.el.dataset.i === '1') || H[k][0].pulls.find(P => !P.el.classList.contains('fall'))); } }
      if (G.last && G.playing) { G.drumT -= dt; if (G.drumT <= 0) { const left = Math.max(0, R.ROUND - G.s.t) / R.LAST; G.drumT = T.DRUM[1] + (T.DRUM[0] - T.DRUM[1]) * left; sound.play('drum'); } stage.sea.scale.y += (3.2 - stage.sea.scale.y) * Math.min(1, dt * 2); } } }
  if (G.s && (round.S.phase === 'play' || round.S.phase === 'end')) G.pv += (G.s.p - G.pv) * Math.min(1, dt * T.FOLLOW);
  G.taut = Math.max(0, G.taut - dt * .9); G.slackT = Math.max(0, G.slackT - dt * 1.4); people(dt, t); drawRope(t); });

// 도구가 읽는 것
window.__padGame = { name: '셈 줄다리기', zones: 2, G, R, T, H,
  snapshot: z => { const s = G.s; return s ? `${s.side[z].pulls}|${s.side[z].misses}|${[...G.drags.values()].filter(d => d.P.side === z).length}` : '-'; },
  right: z => { const s = G.s; if (!s || !G.playing || s.t < s.side[z].lock) return null; const q = s.side[z].hands[0].q; if (!q || s.side[z].hands[0].next != null) return null; const P = H[z][0].pulls.find(P => P.v === q.ans); return P ? P.tag : null; },
  wrong: z => { const s = G.s; if (!s || !G.playing) return null; const q = s.side[z].hands[0].q; if (!q) return null; const P = H[z][0].pulls.find(P => P.v !== q.ans); return P ? P.tag : null; },
  fitEq, pullBy: () => thrPx(), time: () => G.s ? G.s.t : 0, playing: () => G.playing, calm: () => {}, fast: k => feel.setBase(k), camPulls: () => G.camPulls, camPlan: () => camIn ? camIn.plan() : null, camCross: () => camIn ? camIn.cross() : null, camHeld: () => camIn ? camIn.held() : [] };
resetScene(); round.start(); const ld = $('#pad-loading'); ld.style.opacity = 0; ld.style.pointerEvents = 'none'; setTimeout(() => ld.remove(), 450);
