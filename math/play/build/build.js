/* 놓기 본보기 「다리 놓아 건너기」(3D, R01) — 2D 견본(sample2d)의 놀이를 3D 꾸러미로 그대로 옮긴 것.
 * 설계: 핸드오프 kedu/math-play-work/R01_놓기_본보기.md · 정본 kmotion/math-wizard/28_수학놀이터_읽히는화면과_놀이셋_설계_v1.md. 규칙 = ./rules.js(화면 없음 · 수치 T 도 거기).
 * 한 화면에 목표 하나: 주인공 하나 · 틈 하나 · 틈 위의 수 · 빈 칸 자리 · 아래 띠(재료 쟁반 + 「건너기」) · 위 구슬 다섯. 구경꾼 · 배 · 통 없음.
 * 옆에서 보는 고정 화면(좁은 시야각 · 돌리기 · 확대 없음). 문제 사이에 옆으로만 민다. 수 · 구슬 · 말 한 줄 · 아래 띠는 화면 위 표시(DOM).
 * 내는 순간은 「건너기」 한 번 — 누르면 못 물린다. 딱 = 건너가 손뼉 · 별 / 모자람 = 휘청 · 풍덩 · 헤엄쳐 돌아옴 · 같은 틈 다시 / 넘침 = 건너지만 남은 판자가 물에 떨어짐. 가위표 · 깎이는 수 · 시계는 없다.
 * 그림은 기성 3D 재료만(Quaternius Pirate Kit, CC0 — ./assets · 이름표는 ./art.js). 코드로 그리는 것은 물 튐과 빈 칸 자리뿐. */
import { createStage, THREE, CALM } from '../common/stage3d.js?v=2';
import * as H from '../common/hint.js?v=5';
import { wallet, audio, tone, confetti } from '../common/kit.js?v=8';
import { art } from '../common/art.js?v=11';
import * as M from '../common/map.js?v=13';
import * as R from './rules.js?v=1';
import { ASSETS, MODEL, FRIEND_TINT, LAND, GHOST, SPLASH, ICON } from './art.js?v=1';

// ── 화면 짜임 수치(자리 · 크기 — 박자 · 빠르기 수치는 모두 ./rules.js 의 T)
const V = { DECK: .9, SLOT: .4, PLANK_W: 1.3, PLANK_Z: .62, FOV: 4, ELEV: 15, SPAN_W: 7.0, Y0: -.45, Y1: 3.0, NUM_Y: 1.6, STAND: .7, MEET: .34, FRIEND: .88, START: 1.9,
  ROCK: { s: .55, y: -.5, z: -.25, step: 2.3, edge: .12, min: -2.56, max: 3.07 }, LAND_MIN: 8, LAND_LEFT: 15.2, WATER: -.6, TOP_UI: 104, TOP_UI_LOW: 50, BAR_H: 122, MAN: .62 };
const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search), T = R.T;
const LEVEL = R.levelOf(Q.get('cell') || ''); if (!LEVEL) location.replace('/math/play/');
const stage = createStage({ canvas: $('c'), assets: ASSETS, fog: [140, 260], seaW: 240, seaX: 50, shadow: { left: -9, right: 9, top: 6, bottom: -6, far: 60 } }), { scene, camera, sun } = stage;
const S = { level: LEVEL, q: [], qi: 0, res: [], p: null, groups: [], put: 0, busy: true, ended: false, ready: false, tries: 0, short: false, site: null, old: [], hero: null, cam: { x: 0, ppu: 100, dist: 30 }, hist: [], carry: [], boards: 0, speed: 1, freeAt: 0, lastDown: 0, log: [], ripples: 0, calm: CALM, nudge: null, lands: [] };
const SAVE = wallet.island('build');
window.__build = { S, R, V, T, stage, H, spots, SAVE };

// ── 움직임(장면 시계로 — 느린 기기에서도 차례가 어긋나지 않는다)
const anims = [];
stage.frame(dt => { for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i]; a.t += dt * 1000 * S.speed; const k = Math.min(1, a.t / a.ms); a.f(k); if (k >= 1) { anims.splice(i, 1); a.res(); } } });
const run = (ms, f = () => {}) => new Promise(res => anims.push({ t: 0, ms: Math.max(1, ms), f, res }));
const ease = k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, out3 = k => 1 - (1 - k) ** 3;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ── 재료
let KIT = null;
async function build(){
  const [hero, friend, cliff, dock] = await Promise.all([MODEL.hero, MODEL.friend, MODEL.cliff, MODEL.dock].map(stage.load));
  const dk = stage.dockKit(dock), wide = g => { g.computeBoundingBox(); return g.boundingBox.max.x - g.boundingBox.min.x; }, straight = dk.planks.slice().sort((a, b) => wide(a) - wide(b))[0];   /* 판자는 가장 반듯한 조각 하나로만(세기 쉽게) */
  KIT = { hero, friend, cliff, geo: [straight], plankH: dk.plankH, mat: dk.mat, plankW: wide(straight) };
  KIT.land = dk.mat.clone(); KIT.land.color.set(LAND);
  KIT.ghost = dk.mat.clone(); Object.assign(KIT.ghost, { transparent: true, opacity: GHOST.opacity, depthWrite: false }); KIT.ghost.emissive = new THREE.Color(GHOST.glow); KIT.ghost.emissiveIntensity = .55;
  KIT.drop = new THREE.Mesh(new THREE.IcosahedronGeometry(.07, 1), new THREE.MeshBasicMaterial({ color: SPLASH.color, transparent: true }));
  KIT.ring = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: SPLASH.ring, transparent: true, depthWrite: false }));
  stage.sea.receiveShadow = false; S.hero = stage.person(hero, { scale: V.MAN }); stage.play(S.hero, 'Idle');
  stage.onResize = aim; stage.frame(tick); newBoard(true);
  $('loading').style.opacity = 0; setTimeout(() => { $('loading').hidden = true; }, 500); S.ready = true;
  if (!wallet.persists()) $('endNote').hidden = false;
  story(true); }

// ── 카메라: 옆에서 고정. 한 화면에 틈 전체 · 양쪽 벼랑 끝 · 주인공 · 친구가 들어오는 거리 하나로 — 문제마다 바뀌지 않는다
function aim(w, h){ const low = h < 520, top = (low ? V.TOP_UI_LOW : w <= 600 ? V.TOP_UI + 40 : V.TOP_UI), barH = $('bar').getBoundingClientRect().height || V.BAR_H, free = Math.max(120, h - barH - top);
  const ppu = Math.min(w / V.SPAN_W, free / (V.Y1 - V.Y0)), half = V.FOV * Math.PI / 360, dist = h / (2 * ppu * Math.tan(half)), el = V.ELEV * Math.PI / 180;
  Object.assign(S.cam, { ppu, dist, el, top, free, barH, yMid: (V.Y0 + V.Y1) / 2, off: (top + free / 2) - h / 2, w, h }); camera.fov = V.FOV; camera.near = Math.max(.5, dist - 30); camera.far = dist + 260; scene.fog.near = dist + 40; scene.fog.far = dist + 150;
  camera.setViewOffset(w, h, 0, -S.cam.off, w, h); place(); const px = Math.round(Math.max(30, Math.min(150, ppu * .5))); $('num').style.fontSize = px + 'px'; $('had').style.fontSize = Math.round(px * .86) + 'px'; }
function place(){ const c = S.cam; camera.position.set(c.x, c.yMid + c.dist * Math.sin(c.el), c.dist * Math.cos(c.el)); camera.lookAt(c.x, c.yMid, 0); sun.position.set(c.x - 7, 12, 9); sun.target.position.set(c.x, 0, 0); camera.updateMatrixWorld(); }
/** 지금 화면에 보이는 가로 길이(벼랑 길이를 정할 때 — 틈은 한 화면에 하나만) */
const visW = () => S.cam.w / S.cam.ppu;

// ── 판자 · 벼랑
const plankY = () => V.DECK - KIT.plankH / 2, standY = () => V.DECK + .18 * V.MAN;
const slotX = i => S.site.gapL + V.SLOT * (i + .5);
function plank(i, mat = KIT.mat){ const m = new THREE.Mesh(KIT.geo[Math.abs(i) % KIT.geo.length], mat); m.scale.set(V.PLANK_W, 1, V.PLANK_Z); m.castShadow = mat !== KIT.ghost; m.receiveShadow = mat !== KIT.ghost; scene.add(m); return m; }
/** 벼랑 하나: x0 ~ x1 사이에 바위를 늘어놓고 그 위에 길(어두운 판자)을 깐다. */
function land(x0, x1){ const g = new THREE.Group(), K = V.ROCK, wide = (K.max - K.min) * K.s, n = Math.max(1, Math.ceil((x1 - x0 - 2 * K.edge - wide) / K.step) + 1);
  for (let i = 0; i < n; i++) { const flip = i % 2 === 1, lo = flip ? -K.max * K.s : K.min * K.s, a = x0 + K.edge - lo, b = x1 - K.edge - (lo + wide), x = n === 1 ? (a + b) / 2 : a + (b - a) * i / (n - 1);
    const c = KIT.cliff.scene.clone(); c.position.set(x, K.y, K.z + (i % 3 - 1) * .06); c.scale.setScalar(K.s); c.rotation.y = flip ? Math.PI : 0; stage.shadows(c, false); g.add(c); }
  const cnt = Math.round((x1 - x0) / V.SLOT), deck = new THREE.InstancedMesh(KIT.geo[0], KIT.land, cnt), m4 = new THREE.Matrix4(), sc = v3(V.PLANK_W, 1, V.PLANK_Z + .06), qt = new THREE.Quaternion();
  for (let i = 0; i < cnt; i++) { m4.compose(v3(x0 + V.SLOT * (i + .5), plankY(), 0), qt, sc); deck.setMatrixAt(i, m4); } deck.castShadow = false; deck.receiveShadow = true; deck.frustumCulled = false; g.add(deck);
  g.userData = { x0, x1 }; scene.add(g); S.lands.push(g); return g; }
/** 틈 하나(문제 하나의 자리): 왼쪽 끝 gapL 에서 칸 수만큼. 이미 놓인 판자 · 빈 칸 자리 · 건너편 친구. */
function site(gapL, p, k){ const st = { gapL, gapR: gapL + p.slots * V.SLOT, pre: [], ghosts: [], friend: null, right: null };
  S.site = st;
  for (let i = 0; i < p.slots; i++) { if (i < p.filled) { const m = plank(i); m.position.set(slotX(i), plankY(), 0); st.pre.push(m); } else { const m = plank(i, KIT.ghost); m.position.set(slotX(i), plankY() - .012, 0); st.ghosts[i] = m; } }
  st.right = land(st.gapR, st.gapR + Math.ceil(Math.max(V.LAND_MIN, visW() / 2 + 1.6) / V.SLOT) * V.SLOT);
  st.friend = stage.person(KIT.friend, { scale: V.MAN, tint: FRIEND_TINT[k % FRIEND_TINT.length] }); st.friend.obj.position.set(st.gapR + V.FRIEND, standY(), 0); stage.face(st.friend, -1); stage.play(st.friend, 'Wave');
  return st; }
function clearSite(st){ if (!st) return; for (const m of [...st.pre, ...st.ghosts]) if (m) scene.remove(m); if (st.friend) stage.unperson(st.friend); }
const camX = st => (st.gapL + st.gapR) / 2;

// ── 물 튐(코드로)
function splash(x, z = 0, big = 1){ const ring = KIT.ring.clone(); ring.material = KIT.ring.material.clone(); ring.position.set(x, .07, z); scene.add(ring); run(T.SPLASH_MS, k => { ring.scale.setScalar(.25 + k * .9 * big); ring.material.opacity = .85 * (1 - k); }).then(() => scene.remove(ring));
  for (let i = 0; i < Math.round(9 * big); i++) { const d = KIT.drop.clone(); d.material = KIT.drop.material.clone(); const a = Math.random() * 6.28, vx = Math.cos(a) * (.25 + Math.random() * .5), vz = Math.sin(a) * .35, up = .7 + Math.random() * .8 * big; scene.add(d);
    run(520 + Math.random() * 260, k => { d.position.set(x + vx * k, .05 + up * 4 * k * (1 - k), z + vz * k); d.material.opacity = 1 - k * k; }).then(() => scene.remove(d)); } }
function drips(o){ for (let i = 0; i < 10; i++) { const d = KIT.drop.clone(); d.material = KIT.drop.material.clone(); d.scale.setScalar(.6); const a = Math.random() * 6.28, r = .35 + Math.random() * .4, y0 = o.position.y + .35 + Math.random() * .5; scene.add(d);
    run(380 + Math.random() * 300, k => { d.position.set(o.position.x + Math.cos(a) * r * k, y0 + .5 * k - 1.3 * k * k, Math.sin(a) * r * k); d.material.opacity = 1 - k; }).then(() => scene.remove(d)); } }

// ── 화면 위 표시: 구슬 · 수 · 말 한 줄 · 쟁반
function dots(){ const e = $('dots'); if (e.children.length !== T.ROUNDS) e.innerHTML = '<i></i>'.repeat(T.ROUNDS);
  [...e.children].forEach((d, k) => { const r = S.res[k], on = !!(r && r.star), was = d.classList.contains('on'); d.className = on ? 'on' : r ? 'off' : k === S.qi && !S.ended ? 'now' : ''; if (on && !was) d.innerHTML = art(ICON.star); if (!on) d.innerHTML = ''; }); }
let sayT = 0;
function say(text, ms = T.SAY_MS){ const t = document.getElementById('tell'); if (t) t.classList.remove('on'); const e = $('say'); e.textContent = text; e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), ms); S.said = text; }
const hush = () => { $('say').classList.remove('on'); };
function nums(on){ const p = S.p; $('num').textContent = p ? p.n : ''; $('num').classList.toggle('on', !!on && !!p); $('had').textContent = p && p.filled ? p.filled : ''; $('had').classList.toggle('on', !!on && !!p && p.filled > 0); }
const plankPic = n => { const row = k => '<span>' + '<b></b>'.repeat(k) + '</span>'; return `<span class="pl${n > 5 ? ' two' : ''}">${n > 5 ? row(5) + row(n - 5) : row(n)}</span>`; };   /* 다섯씩 한 줄(여섯부터는 윗줄 다섯 + 아랫줄) */
function shelf(){ const e = $('shelf'), p = S.p; e.innerHTML = ''; e.className = p.packs ? 'packs' : '';
  if (!p.packs) { const b = document.createElement('button'); b.type = 'button'; b.className = 'pack one'; b.dataset.k = '0'; b.setAttribute('aria-label', '판자 한 장 놓기'); b.innerHTML = '<span class="pl"><b></b><b></b><b></b></span>'; b.addEventListener('click', () => press(0, b)); e.appendChild(b); return; }
  p.packs.forEach((n, k) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pack'; b.dataset.k = k; b.dataset.n = n; b.setAttribute('aria-label', `판자 ${n}장`); b.innerHTML = `${plankPic(n)}<em>${n}</em>`; b.addEventListener('click', () => press(k, b)); e.appendChild(b); }); }
const packBtn = k => $('shelf').querySelector(`.pack[data-k="${k}"]`);
function bump(node){ if (!node) return; node.classList.remove('bump'); void node.offsetWidth; node.classList.add('bump'); }

// ── 화면 좌표(수 · 물리기 누름 자리 · 하네스)
function spots(){ const st = S.site; if (!st || !S.p) return null; const y = V.DECK, sc = (x, yy) => stage.screenOf(v3(x, yy, 0)), p = S.p, filledEnd = st.gapL + p.filled * V.SLOT;
  const o = { gapL: sc(st.gapL, y), gapR: sc(st.gapR, y), hero: sc(S.hero.obj.position.x, S.hero.obj.position.y + .5), heroTop: sc(S.hero.obj.position.x, S.hero.obj.position.y + 1.02), heroFoot: sc(S.hero.obj.position.x, S.hero.obj.position.y), friend: sc(st.friend.obj.position.x, st.friend.obj.position.y + .5), friendTop: sc(st.friend.obj.position.x, st.friend.obj.position.y + 1.02),
    num: sc((filledEnd + st.gapR) / 2, y + V.NUM_Y), had: p.filled ? sc((st.gapL + filledEnd) / 2, y + V.NUM_Y) : null, water: sc(camX(st), 0), ppu: S.cam.ppu };
  return o; }
function tick(){ if (!S.site || !S.p) return; const o = spots(), n = $('num'), h = $('had'); let nx = o.num.x, hx = o.had ? o.had.x : 0;
  if (o.had) { const need = n.offsetWidth / 2 + h.offsetWidth / 2 + 8, gap = nx - hx; if (gap < need) { nx += (need - gap) / 2; hx -= (need - gap) / 2; } }
  n.style.left = nx + 'px'; n.style.top = o.num.y + 'px'; if (o.had) { h.style.left = hx + 'px'; h.style.top = o.had.y + 'px'; }
  // 물리기 누름 자리: 아이가 놓은 판자 위(넉넉하게)
  const u = $('undo'), on = S.put > 0 && !S.busy && !S.ended; u.classList.toggle('on', on);
  if (on) { const p = S.p, a = stage.screenOf(v3(S.site.gapL + p.filled * V.SLOT, V.DECK, 0)), b = stage.screenOf(v3(S.site.gapL + Math.min(p.slots, p.filled + S.put) * V.SLOT, V.DECK, 0)), w = Math.max(56, b.x - a.x + 16), hh = Math.max(64, S.cam.ppu * .7), cx = (a.x + b.x) / 2; u.style.left = (cx - w / 2) + 'px'; u.style.width = w + 'px'; u.style.top = (a.y - hh * .62) + 'px'; u.style.height = hh + 'px'; }
  // 길잡이 손: 가만히 있으면 그다음 누를 곳(답 묶음은 짚지 않는다). 풍덩 뒤에는 일찍
  if (!S.busy && !S.ended && !H.shown()) { const now = performance.now(), wait = (S.short ? T.HINT_EARLY_S : T.HINT_AFTER_S) * 1000 / S.speed; if (now - Math.max(S.lastDown, S.freeAt) > wait) { H.at(nextSpot()); S.handed = (S.handed | 0) + 1; } } }
/** 그다음 누를 곳: 아직 아무것도 안 놓았으면 쟁반 · 놓았으면 「건너기」(수준 1 은 빈 칸이 남았으면 판자 더미 · 풍덩 뒤에는 쟁반). 맞는 묶음은 짚지 않는다. */
function nextSpot(){ if (S.ended) return $('again'); const p = S.p; if (!p) return null; const tray = p.packs ? $('shelf') : packBtn(0);
  if (S.put === 0) return tray; if (p.level === 1) return R.room(p, S.put) > 0 ? tray : $('go'); if (S.short && R.room(p, S.put) > 0) return tray; return $('go'); }

// ── 5-11: 누름에는 늘 답이 있다 — 물결 + 그다음 누를 곳 + 한 줄
const LINE = { tell: '판자를 눌러 다리를 놓아 줘!', lay1: '아래 판자를 눌러 다리를 놓아 줘!', lay2: '아래 판자 묶음을 눌러 다리를 놓아 줘!', go: '다 놓았으면 건너기를 눌러!', busy: '지금 건너는 중이야. 잠깐만!', wait: '친구가 기다려. 잠깐만!', full: '더 놓을 자리가 없어. 건너기를 눌러!', full1: '다 놓았어. 이제 건너기를 눌러!', used: '이 묶음은 벌써 놓았어!', none: '먼저 판자를 놓아 줘!', end: '한 번 더 할까?',
  fit: '딱 맞아! 건넜다!', over: '판자가 남아서 물에 빠졌어!', short: '풍덩! 판자가 모자라!' };
function nudge(kind){ S.nudge = kind; S.log.push('nudge.' + kind); const p = S.p;
  if (kind === 'busy') { say(S.storying ? LINE.wait : LINE.busy, T.BUSY_SAY_MS); return; }
  const line = kind === 'end' ? LINE.end : kind === 'full' ? (p.level === 1 ? LINE.full1 : LINE.full) : kind === 'used' ? LINE.used : kind === 'none' ? LINE.none : S.put > 0 && !(p.level === 1 && R.room(p, S.put) > 0) && !S.short ? LINE.go : p.level === 1 ? LINE.lay1 : LINE.lay2;
  say(line); const to = kind === 'full' ? $('go') : kind === 'used' ? (S.put > 0 && !S.short ? $('go') : $('shelf')) : nextSpot(); setTimeout(() => { H.at(to); bump(to && to.id === 'shelf' ? null : to); }, 40); }
addEventListener('pointerdown', e => { audio(); S.lastDown = performance.now(); H.ripple(e.clientX, e.clientY); S.ripples++; if (!S.ready) return;
  const t = e.target && e.target.closest ? e.target.closest('button, a') : null; if (t) return;   /* 단추는 저마다 답한다 */
  if (S.ended) { nudge('end'); return; } nudge(S.busy ? 'busy' : 'empty'); }, true);

// ── 놓기 · 물리기
function trayPoint(node){ const r = node.getBoundingClientRect(), ray = stage.pointerRay({ clientX: r.left + r.width / 2, clientY: r.top - 6 }).ray, t = (.3 - ray.origin.y) / ray.direction.y; return ray.origin.clone().addScaledVector(ray.direction, t); }
/** 쟁반 단추 k 를 눌렀다. 수준 1 = 한 장 · 수준 2 · 3 = 그 묶음의 판자가 모두 날아가 왼쪽부터 놓인다. 빈 칸보다 많으면 남는 판자는 다리 끝에 쌓인다. */
function press(k, btn){ if (S.ended) return; if (S.busy) { nudge('busy'); return; } const p = S.p, n = p.packs ? p.packs[k] : 1;
  if (p.packs && S.groups.some(g => g.k === k)) { nudge('used'); return; }
  if (R.room(p, S.put) <= 0) { nudge('full'); return; }
  H.hide(); hush(); const from = trayPoint(btn), g = { k, n, planks: [], at: S.put }; S.groups.push(g); const base = S.put; S.put += n; S.log.push('put.' + n); if (p.packs) btn.classList.add('used');
  for (let j = 0; j < n; j++) { const i = p.filled + base + j, over = i - p.slots, m = plank(i), to = over < 0 ? v3(slotX(i), plankY(), 0) : v3(S.site.gapR - V.SLOT * .5 - (over % 2) * .1, plankY() + KIT.plankH * 1.08 * (over + 1), 0), ry = over < 0 ? 0 : (over % 2 ? .22 : -.18);
    m.position.copy(from); m.scale.set(V.PLANK_W * .7, 1, V.PLANK_Z * .7); m.visible = false; g.planks.push(m); m.userData.i = i;
    run(j * T.FLY_GAP_MS).then(() => { m.visible = true; if (over < 0 && S.site.ghosts[i]) S.site.ghosts[i].visible = false;
      return run(T.FLY_MS, q => { const e = out3(q); m.position.lerpVectors(from, to, e); m.position.y += Math.sin(q * Math.PI) * .55; m.rotation.set(0, ry * e, (1 - e) * -.5); const s = .7 + .3 * e; m.scale.set(V.PLANK_W * s, 1, V.PLANK_Z * s); }); })
      .then(() => { m.position.copy(to); m.rotation.set(0, ry, 0); m.userData.set = true; tone(T.NOTE[0] + (base + j) * T.NOTE[1], .09, 'triangle', .1); }); } }
/** 놓인 판자를 눌렀다 — 마지막에 놓은 것(수준 1 = 한 장 · 수준 2 · 3 = 그 묶음)이 쟁반으로 돌아간다. */
function undo(){ if (S.ended) return; if (S.busy) { nudge('busy'); return; } const g = S.groups.pop(); if (!g) { nudge('empty'); return; } H.hide(); hush(); S.put -= g.n; S.log.push('back.' + g.n); const p = S.p, btn = packBtn(g.k), to = trayPoint(btn); if (p.packs) btn.classList.remove('used'); tone(300, .08, 'triangle', .08);
  g.planks.forEach(m => { const from = m.position.clone(), i = m.userData.i; if (i < p.slots && S.site.ghosts[i]) S.site.ghosts[i].visible = true; run(T.BACK_MS, q => { m.position.lerpVectors(from, to, ease(q)); m.position.y += Math.sin(q * Math.PI) * .3; }).then(() => scene.remove(m)); }); }
$('undo').addEventListener('click', undo);
/** 놓인 판자가 모두 제자리에 닿았는가(날아가는 중이 아님). */
const settled = () => S.groups.every(g => g.planks.every(m => m.userData.set));

// ── 사람
const hero = () => S.hero.obj;
async function walk(p, x, speed, clip = 'Walk'){ const o = p.obj, from = o.position.x, d = Math.abs(x - from); if (d < .02) return; stage.face(p, x - from); stage.play(p, clip); await run(d / speed * 1000, k => { o.position.x = from + (x - from) * k; }); stage.play(p, 'Idle'); }
async function hop(p, n = 2, h = .32){ const o = p.obj, y0 = o.position.y; for (let i = 0; i < n; i++) { stage.play(p, 'Jump'); await run(T.CHEER_S * 1000 / n / 1.4, k => { o.position.y = y0 + Math.sin(k * Math.PI) * h; }); } o.position.y = y0; stage.play(p, 'Idle'); }

// ── 사정: 건너편 친구가 손을 흔든다 → 주인공이 틈 앞까지 와서 멈칫 → (처음 두 판만) 말 한 줄
async function story(first){ S.busy = true; S.storying = true; const st = S.site, o = hero(), total = (first ? T.STORY_FIRST_S : T.STORY_NEXT_S) * 1000, edge = st.gapL - V.STAND;
  nums(true); stage.play(st.friend, 'Wave'); let used = 0;
  if (first) { const d = Math.abs(edge - o.position.x); used = d / T.WALK * 1000; await walk(S.hero, edge, T.WALK); }
  stage.face(S.hero, 1); stage.play(S.hero, 'Idle');
  const stop = Math.min(T.STOP_MS, total * .5); used += stop; await run(stop, k => { const b = Math.sin(k * Math.PI); o.rotation.z = b * .16; o.position.x = edge - b * .12; }); o.rotation.z = 0; o.position.x = edge;   /* 멈칫: 뒤로 살짝 젖혔다 돌아옴 */
  if (S.qi === 0 && H.tell('build', LINE.tell, { times: T.TELL_TIMES })) S.told = (S.told | 0) + 1;
  await run(Math.max(0, total - used));
  S.storying = false; S.busy = false; S.freeAt = performance.now(); $('go').classList.remove('wait'); }

// ── 내는 순간: 「건너기」 — 누르면 못 물린다
$('go').addEventListener('click', cross);
async function cross(){ if (S.ended) return; if (S.busy) { nudge('busy'); return; } if (!S.put) { nudge('none'); return; }
  S.busy = true; H.hide(); hush(); $('go').classList.add('wait'); while (!settled()) await run(40);
  const p = S.p, st = S.site, kind = R.judge(p, S.put), first = S.tries === 0; S.tries++; S.log.push('go.' + kind); const o = hero();
  if (kind === 'short') { const end = p.filled + S.put > 0 ? st.gapL + (p.filled + S.put) * V.SLOT - .1 : st.gapL - .08;
    await walk(S.hero, end, T.WALK); S.log.push('wobble'); stage.play(S.hero, 'Jump_Idle'); tone(520, .25, 'sine', .1, 0, 700);
    await run(T.WOBBLE_S * 1000, k => { o.rotation.z = Math.sin(k * Math.PI * 5) * .3 * (1 - k * .3); o.position.x = end + k * .1; });   /* 끝에서 휘청 */
    const x1 = Math.min(end + .36, st.gapR - .2); await run(T.FALL_S * 1000, k => { o.position.x = end + .1 + (x1 - end - .1) * k; o.position.y = standY() + (V.WATER - standY()) * k * k; o.rotation.z = -1.1 * k; });   /* 풍덩 */
    S.log.push('splash'); S.fell = x1; splash(x1, 0, 1.3); tone(240, .28, 'sine', .12, 0, 110); tone(900, .08, 'triangle', .05, .05); o.rotation.z = 0; say(LINE.short);
    if (first) miss();
    stage.face(S.hero, -1); stage.play(S.hero, 'Idle'); const back = st.gapL + .3, d = Math.max(0, x1 - back); let bob = 0;
    await run(T.SINK_MS); S.log.push('swim'); await run(d / T.SWIM * 1000 + 1, k => { o.position.x = x1 - d * k; bob = Math.sin(k * d * 9); o.position.y = V.WATER + bob * .06; o.rotation.z = bob * .12; if (Math.random() < .08) splash(o.position.x + .2, .1, .35); });   /* 헤엄쳐 돌아옴 */
    o.rotation.z = 0; stage.face(S.hero, 1); stage.play(S.hero, 'Jump'); S.log.push('climb'); const home = st.gapL - V.STAND; await run(T.CLIMB_S * 1000, k => { o.position.x = back + (home - back) * k; o.position.y = V.WATER + (standY() - V.WATER) * k + Math.sin(k * Math.PI) * .7; });
    o.position.set(home, standY(), 0); stage.play(S.hero, 'Idle'); S.log.push('shake'); drips(o); tone(700, .06, 'triangle', .06); await run(T.SHAKE_S * 1000, k => { o.rotation.y = Math.PI / 2 + Math.sin(k * Math.PI * 8) * .7 * (1 - k); o.scale.set(V.MAN * (1 + Math.sin(k * Math.PI * 8) * .05), V.MAN, V.MAN); if (k > .3 && k < .34) drips(o); });   /* 몸을 턴다 */
    o.scale.setScalar(V.MAN); stage.face(S.hero, 1); stage.play(S.hero, 'Yes', true);
    S.short = true; S.busy = false; S.freeAt = performance.now(); $('go').classList.remove('wait'); return; }   /* 같은 틈을 다시(판자는 그대로) */
  if (kind === 'over') { const extra = S.groups.flatMap(g => g.planks).filter(m => m.userData.i >= p.slots); tone(200, .2, 'square', .06);
    S.log.push('drop.' + extra.length); extra.forEach((m, j) => { const from = m.position.clone(), z = 1.1 + (j % 3) * .25, dx = (j % 2 ? .3 : -.3) - .2; run(j * 90).then(() => run(T.OVER_DROP_S * 1000, k => { m.position.set(from.x + dx * k, from.y + .5 * k - (from.y + .5 + .35) * k * k, z * k); m.rotation.set(k * 2.2, m.rotation.y, k * (j % 2 ? 1.4 : -1.4)); })).then(() => { splash(m.position.x, m.position.z, .7); tone(300 - j * 12, .12, 'sine', .07, 0, 140); scene.remove(m); }); });   /* 남은 판자가 물에 떨어진다 */
    await run(T.OVER_DROP_S * 1000 * .6); await walk(S.hero, st.gapR + V.MEET, T.WALK); say(LINE.over); if (first) miss(); stage.play(S.hero, 'Idle'); await run(T.OVER_STAY_MS); }
  else { await walk(S.hero, st.gapR + V.MEET, T.WALK); if (first) { S.res[S.qi] = { star: true, n: p.n }; dots(); confetti(); say(LINE.fit); [0, 1, 2].forEach(i => tone(620 + i * 160, .12, 'triangle', .1, i * .16)); } else tone(620, .12, 'triangle', .08);
    S.log.push('clap'); await Promise.all([hop(S.hero, first ? 2 : 1), hop(st.friend, first ? 2 : 1)]); }   /* 건너가 친구와 손뼉 · 폴짝 */
  if (!S.res[S.qi]) { S.res[S.qi] = { star: false, n: p.n }; dots(); }
  next(); }
/** 별을 못 딴 문제: 구슬은 빈 채 · 두 문제 뒤에 다시(자리가 없으면 다음 판으로). */
function miss(){ S.res[S.qi] = { star: false, n: S.p.n }; dots(); const rq = R.requeue(S.q, S.qi); S.q = rq.q; if (rq.carry) S.carry.push(rq.carry); }

// ── 다음 틈으로(카메라는 옆으로만 민다) · 끝
async function next(){ S.qi++; if (S.qi >= T.ROUNDS) return finish(); const prev = S.site, o = hero(); nums(false); hush(); S.groups.flatMap(g => g.planks).forEach(m => prev.pre.push(m)); S.old.push(prev);
  setProblem(prev.gapR + (prev.right.userData.x1 - prev.right.userData.x0), S.qi); dots(); const st = S.site, x0 = S.cam.x, x1 = camX(st), edge = st.gapL - V.STAND, d = edge - o.position.x;
  stage.play(prev.friend, 'Wave'); stage.face(S.hero, 1); stage.play(S.hero, 'Run'); const hx = o.position.x;
  await run(d / T.RUN * 1000, k => { o.position.x = hx + d * k; S.cam.x = x0 + (x1 - x0) * ease(k); place(); }); S.cam.x = x1; place(); stage.play(S.hero, 'Idle');
  while (S.old.length) { const s = S.old.shift(); clearSite(s); } while (S.lands.length > 2) scene.remove(S.lands.shift());
  story(false); }
function setProblem(gapL, k){ S.p = S.q[k]; S.groups = []; S.put = 0; S.tries = 0; S.short = false; site(gapL, S.p, S.boards * T.ROUNDS + k); shelf(); }
function newBoard(firstEver){ const first = window.__buildFirst; S.q = R.deal(S.level, S.hist, Math.random, { carry: S.carry, first: firstEver && first != null ? first : undefined }); S.carry = []; S.qi = 0; S.res = []; S.ended = false;
  for (const s of [S.site, ...S.old]) clearSite(s); S.old = []; if (S.site) S.groups.flatMap(g => g.planks).forEach(m => scene.remove(m)); S.site = null; while (S.lands.length) scene.remove(S.lands.shift());
  const gapL = 0; S.cam.x = 0; stage.resize(); S.p = S.q[0]; const w = S.p.slots * V.SLOT; S.cam.x = gapL + w / 2; place();
  land(gapL - V.LAND_LEFT, gapL); setProblem(gapL, 0); hero().position.set(gapL - V.STAND - V.START, standY(), 0); hero().rotation.z = 0; stage.face(S.hero, 1); dots(); nums(false); }
function finish(){ S.ended = true; S.busy = true; H.hide(); const n = R.stars(S.res), day = M.dayKey(), key = 'L' + S.level; SAVE.lv = SAVE.lv || {};
  SAVE.lv[key] = M.record(SAVE.lv[key], S.res.map(r => ({ clean: !!r.star })), day, { counts: true, cell: 'build.' + key }); SAVE.mat = (SAVE.mat | 0) + n; SAVE.boards = (SAVE.boards | 0) + 1; if (R.full(S.res)) SAVE.full = (SAVE.full | 0) + 1; wallet.save();   /* 별 = 재료로 쌓기만(내 섬은 R04) · 통과 기록은 남기기만 */
  S.hist = S.q.slice(); S.boards++; dots(); nums(false); hush();
  $('endStars').innerHTML = S.res.map((r, i) => `<i class="${r.star ? 'on' : ''}" style="animation-delay:${(i * .12).toFixed(2)}s">${r.star ? art(ICON.star) : ''}</i>`).join(''); $('endTitle').textContent = n > 0 ? `별 ${n}개!` : '다리 다섯 개를 건넜어!';
  setTimeout(() => { $('end').classList.add('on'); S.endShown = true; if (n === T.ROUNDS) confetti(); tone(880, .3, 'triangle', .1); }, T.END_MS / S.speed); }
$('again').addEventListener('click', async () => { if (!S.ended) return; $('end').classList.remove('on'); S.endShown = false; H.hide(); hush(); $('fade').style.opacity = 1; await run(T.FADE_MS); newBoard(false); $('fade').style.opacity = 0; story(true); });

if (LEVEL) build();
