/* 농장 운동장 · B2 「따라 해 봐!」(Clap · Dance) — 몸으로 하는 놀이(새 구역 넷 설계 부록 B-B2 · 자료 data/zones.js 의 acts.B2).
 * 등불 켠 저녁의 헛간 안을 정면에서 본다. 고고가 가운데, 소 · 닭 · 돼지가 반원으로 둘러서서 아이를 본다. 다락 위에서 몬스터 악단(식당의 셋)이 가락을 튼다.
 * 손: 고고(의 손)를 누르면 손뼉 "Clap!"(손이 마주치는 순간) → 모두 따라 친다(닭 파닥 · 돼지 짝 · 소 발굽 쿵 — 저마다 늦다) · 마루를 누르면 춤 "Dance!"(춤이 시작되는 순간) → 모두 따라 춘다.
 *     한 번 누르면 춤 한 가지(빙글 → 좌우 → 폴짝을 돌려 가며), 이어 누르거나 누르고 있으면 계속 춘다. 아이가 대장이다.
 * 될까 말까: 아이가 멈추면 가락이 뚝 끊기고 모두 굳어서 아이를 빤히 본다(고고는 한쪽 눈썹을 올린다). 동물마다 솜씨가 달라 — 소는 빙글 돌다 엉덩방아, 닭은 놀라 알을 낳고, 자던 돼지는 벌떡 일어나 잠결에 제일 신나게 춘다.
 * 낱말 · 부탁 · 수치(CLAP_GAP · FAST_CLAPS · DANCE_HOLD · FOLLOW_LAG)는 자료에서만 온다(C.shout('clap') · C.T.…). 여기 T 는 자료에 없는 것(구도 · 자리 · 연출의 때)이다.
 * 고고의 상태는 R 하나(step 이 읽는다). 해 보이기 · 일으켜 주기(brain.run)는 R 을 바꾸는 단추만 누른다 — 끊겨도 막다른 상태가 남지 않는다.
 * thing 이 있는 부탁("Clap!" · "Dance, Gogo!")은 이번 묶음에서 조르지 않는다 — 다음 묶음이 쓰게 play.askSt(read('did') · at · mime · self)만 내놓는다.
 * 소리는 전부 합성 · 임시(engine/sound.js 의 tone · hiss). 헛간 춤곡은 음표 목록(TUNE)이고 박에 맞춰 한 음씩 낸다.
 * 2판(학습설계 v1 · 자료 data/learn.js 의 acts.B2.r2 — 판이 2 일 때만 만들고 받는다): 헛간 마루에 「북 달린 발판과 리본」이 와 있다.
 *     북을 누르면 고고가 밟개를 쿵 밟는다 "Stomp!" · 발밑의 둥근 발판을 누르면 발판째 한 바퀴 돈다 "Spin!" · 리본을 누르면 리본이 날아와 고고가 흔든다 "Wave!" — 모두가 저마다 늦게 따라 한다.
 *     1판의 손뼉 · 춤 · 발견 거리는 그대로 다 된다. 새 부탁(자료 r2.asks)은 play.asks2 로 내놓는다(did=stomp | spin | wave).
 * 확인: ?auto=clap · dance:초 · stomp · spin · wave(2판) · drag:가로0:세로0:가로1:세로1 (+ 공통 enter · tapRing · press:gogo|floor|cow|chicken|pig|stack|band|ball · tap:가로:세로 · acts:수 · step:초) · ?nofirst · ?mute */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createAct } from '../../engine/act.js?v=81';
import { createCritter } from '../../engine/critter.js?v=81';
import { createActor } from '../../engine/actor.js';      // 껍데기(act.js)가 읽은 것과 같은 파일이어야 동작 클립을 나눠 쓴다(주소 꼬리 없이)
import { sfx, tone, hiss, chirp } from '../../engine/sound.js';
import { clamp } from '../../engine/stage.js';

// ───────────────────────── 수치(자료에 없는 것) ─────────────────────────
const T = {
  CAM: { TILT: 5, FOV: 30, MIN_DIST: 9, WIDE: { AIM: [0, 1.62, 0], HALF_W: 3.55 }, TALL: { AIM: [0, 2.35, 0], HALF_W: 2.7 } },   // 가로 · 세로 화면의 구도(정면 — 고고가 가운데)
  SKY: ['#4a2c22', '#c98a5a', '#6e4028'], HEMI: ['#ffd7a6', '#70432e', 0.78], SUN: { color: '#ffdfb4', power: 2.1, pos: [-2.6, 8.5, 7], box: [-5.5, 5.5, 5, -5] }, EXPOSURE: 0.98,
  HX: 4.8, ZB: -3.8, LOFT: 2.5, LOFT_Z: -2.3,                    // 헛간의 치수(tools/make_barn.py 와 맞춘다)
  SWAG: { A: [-4.7, 4.7, 4.05, 0.42, 0.9, 10], B: [-3.9, 3.9, 2.42, 0.34, -2.24, 9] },   // 등불 줄: x0 · x1 · 걸린 높이 · 처짐 · z · 알전구 수(make_barn.py SWAGS 와 같다)
  LANTERNS: [[-1.95, 2.28, -2.16], [1.95, 2.28, -2.16], [-4.25, 2.6, 0.6], [4.25, 2.6, 0.6]],
  HOME: [0, 0.85], GOGO: 1.18, BOUNDS: { X: 3.2, Z0: -1.6, Z1: 2.2 },
  COW: { at: [-1.9, -0.25], size: 1.72, face: 0.32 }, CHICKEN: { at: [1.85, -0.5], y: 0.5, size: 1.2, face: -0.3 }, PIG: { at: [1.3, 1.05], size: 1.3, face: -0.22 },   // 동물이 서는 자리 · 크기 · 보는 쪽(닭은 궤짝 위)
  BAND: [['momo', -1.5, -3.05], ['bobo', 0.15, -2.95], ['toto', 1.35, -3.0]], BAND_SIZE: 0.74,
  STACK_AT: { WIDE: [3.0, -2.45], TALL: [2.5, -2.45] }, STACK_K: 0.95,   // 건초 더미의 자리(세로 화면에서는 안쪽으로 당긴다) · 크기
  BPM: 116,                                                     // 헛간 춤곡의 빠르기
  CLAP_DUR: 0.42, FAST_GAP: 0.7,                                // 손뼉 한 번의 길이 · 「빠르게」로 치는 손뼉 사이(초)
  DANCE_TAP: 1.6, MOVE_SEC: 1.6, SPIN_SEC: 0.8, STARE_MIN: 1.2, STARE_SEEN: 0.6, STARE_SEC: 2.4,   // 한 번 누르면 추는 초 · 춤 한 가지의 길이 · 멈추면 굳는 일(이만큼은 췄어야 · 굳은 것으로 치는 때 · 굳어 있는 초)
  COW_FALL: 2.2, COW_AGAIN: 7, COW_DOWN: 12, COW_TIP: 0.3,       // 소: 따라 춘 지 이만큼이면 엉덩방아 · 다시 넘어지기까지 · 혼자 일어나기까지 · 넘어가는 초
  EGG_COOL: 4, EGG_MAX: 4, EGG_AT: [0.55, 0.95, 2.1],           // 닭: 알 낳는 사이 · 마루에 남는 알 수 · 알을 돌아봄 · 제가 더 놀람 · 진정(초)
  PIG_WINDOW: 3.5, PIG_WILD: 3.2, TANGLE_AT: 1.1, TANGLE_SEC: 3.3, PIG_SLEEP: 16,   // 돼지: 손뼉 둘이 이 안에 · 잠결에 추는 초 · 고고가 따라 하다 꼬이는 때 · 꼬여 있는 초 · 가만두면 다시 잠들기까지
  POP_SWELL: 0.28, POP_BACK: 3.2, POP_COOL: 6, FLAKES: 72, RAIN: 6,   // 건초: 부푸는 초 · 다시 쌓이기까지 · 다음에 터지기까지 · 지푸라기 수 · 내리는 초
  BALL_UP: 7.4, BALL_Y: { WIDE: 3.6, TALL: 4.75 }, BALL_R: 0.32, BALL_STAY: 5, DOTS: 44, DIM: 0.62,   // 거울 공: 숨은 높이 · 내려온 높이 · 반지름 · 춤이 끝나고 머무는 초 · 빛 점 수 · 등불이 어두워지는 정도
  TANGLE_EVERY: 5,                                              // 돼지가 깰 때 고고가 따라 하다 꼬이는 것은 처음 한 번, 그 뒤로는 이만큼에 한 번(나머지는 웃으며 구경)
  PRACTICE_AFTER: 11, HELP_AFTER: 0.5, RING_R: 0.5, DID_SEC: 2,   // 가만두면 혼자 스텝 연습 · 넘어진 소에게 가기까지 · 빛 고리 · 「방금 한 일」이 남는 초
};
// 2판의 수치(판이 2 일 때만 쓴다)
const T2 = { BOARD_R: 0.9, BOARD_H: 0.08, DRUM: [-1.06, 1.12], DRUM_Y: 0.42, DRUM_R: 0.4, STAND: [0.95, 1.42], PIG_X: 1.7,      // 발판(tools/make_barn_r2.py 와 맞춘다) · 북 · 리본 통의 자리 · 돼지가 비켜서는 자리
  STOMP_K: 1.6, STOMP_GAP: 0.3, SPIN_SEC: 0.9, WAVE_SEC: 1.7, FLY: 0.16,                                                         // 밟기 클립의 배속 · 밟기 사이 · 한 바퀴 · 흔드는 초 · 리본이 손까지 날아오는 초
  RIBBON: 1.25, RIB_W: 0.11, SEGS: 14, GLINT: 2.8, RING_R: 0.44 };                                                              // 리본 띠의 길이 · 너비 · 마디 · 아직 안 써 본 새 것이 반짝이는 사이 · 빛 고리
const TAU = Math.PI * 2, HALF = Math.PI / 2;

// ───────────────────────── 무대 ─────────────────────────
const C = await createAct('B2', { cam: { AIM: T.CAM.WIDE.AIM, TILT: T.CAM.TILT, FOV: T.CAM.FOV, HALF_W: T.CAM.WIDE.HALF_W, MIN_DIST: T.CAM.MIN_DIST }, sky: T.SKY, hemi: T.HEMI, sun: T.SUN, exposure: T.EXPOSURE,
  home: [T.HOME[0], T.HOME[1], 0], bounds: T.BOUNDS, game: 'barn-clap-dance', sparks: 320 });
const { stage, scene, camera, gogo, s, brain, fx, seen, P, voice } = C, D = C.T, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const tall = () => innerWidth < innerHeight;
let stack = null; T.STACK = T.STACK_AT.WIDE;
const fit = () => { const v = tall() ? T.CAM.TALL : T.CAM.WIDE; stage.view({ AIM: v.AIM, HALF_W: v.HALF_W, TILT: T.CAM.TILT }, 5, true); T.STACK = tall() ? T.STACK_AT.TALL : T.STACK_AT.WIDE; if (stack) stack.position.set(T.STACK[0], 0, T.STACK[1]); };
stage.st.onResize = fit; fit();
s.size = s.sizeTo = T.GOGO;
const has = n => !!gogo.acts[n], info = n => gogo.info[n] || {}, ease = (r, dt) => 1 - Math.exp(-r * dt), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const vA = V(), vB = V(), vC = V(), vD = V();

// ── 모형(tools/make_barn.py)
const glb = await new GLTFLoader().loadAsync(new URL('../../assets/barn.glb?v=1', import.meta.url).href), band = [];
for (const b of T.BAND) band.push(await createActor(scene, { model: b[0] }));      // 하나씩 차례로 받는다(느린 망에서 한꺼번에 여럿을 받다 끊기지 않게)
const part = {}; for (const o of [...glb.scene.children]) { part[o.name] = o; o.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } }); }
part.room.receiveShadow = true; scene.add(part.room);
const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), duskMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: THREE.DoubleSide });
part.dusk.material = duskMat; scene.add(part.dusk);
// 빛 번짐 한 장(등불 · 빛 점이 같이 쓴다)
const haloTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,240,200,.55)'); g.addColorStop(1, 'rgba(255,220,160,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const haloMat = new THREE.PointsMaterial({ size: 2.3, map: haloTex, color: '#ffc27a', transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending });
const swagAt = k => { const [x0, x1, y0, sag, z, n] = T.SWAG[k]; return Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * (i + 0.5) / n, -sag * (1 - (2 * (i + 0.5) / n - 1) ** 2) - 0.14, 0]); };
const lamps = ['A', 'B'].map(k => { const o = part['lamps' + k]; o.material = glowMat; scene.add(o); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(swagAt(k).flat(), 3)); const p = new THREE.Points(g, haloMat); p.frustumCulled = false; o.add(p); return { o, a: 0, v: 0, ph: k === 'A' ? 0 : 1.7 }; });
const lanterns = T.LANTERNS.map(([x, y, z], i) => { const o = part.lantern.clone(); o.material = glowMat; o.position.set(x, y, z); scene.add(o); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: '#ffb866', transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })); sp.position.y = -0.36; sp.scale.setScalar(1.25); o.add(sp); return { o, a: 0, v: 0, ph: i * 1.3 }; });
stack = part.haystack; stack.position.set(T.STACK[0], 0, T.STACK[1]); stack.receiveShadow = true; scene.add(stack);
const Hs = { sq: 0, sqV: 0, pop: -1, cool: 0, k: 1 };          // 건초 더미: 출렁임 · 터진 뒤 흐른 초(-1 = 멀쩡) · 다음에 터질 수 있을 때까지 · 지금 크기

// ── 악단(다락 위 — 그림자 없이 작게)
band.forEach((m, i) => { const [, x, z] = T.BAND[i]; m.state.size = m.state.sizeTo = T.BAND_SIZE; m.place(x, z, 0); m.state.y = T.LOFT; m.root.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); m.lookAt(camera.position); m.state.busy = true; });

// ── 동물 셋(둥근 몸 — engine/critter.js · tools/make_barnyard.py)
async function animal(kind, o) { const c = await createCritter(scene, kind, { size: o.size }); c.place(o.at[0], o.at[1], o.face); c.state.y = o.y || 0; c.root.rotation.order = 'YXZ'; c.lookAt(camera.position);
  return { c, kind, o, r2In: -1, r2What: null, spin1: -1, wave1: 0, clapIn: -1, danceIn: -1, dancing: false, t: 0, spin: 0, head: o.face, frozen: false, freezeIn: -1, mode: 'idle', beat: 0 }; }
const cow = await animal('cow', T.COW), hen = await animal('chicken', T.CHICKEN), pig = await animal('pig', C.round >= 2 && C.R2 ? { ...T.PIG, at: [T2.PIG_X, T.PIG.at[1]] } : T.PIG), crew = [hen, pig, cow];      // 따라 하는 차례(자료 FOLLOW_LAG 의 차례): 닭 → 돼지 → 소
cow.fallIn = T.COW_FALL; hen.eggCool = 0; hen.egg = -1; pig.mode = 'sleep'; pig.c.mood('sleep'); pig.zzz = 1; pig.wake = -1; pig.awake = 0;
const headOf = (f, out) => f.c.head(out);

// ── 알 · 지푸라기 · 거울 공(작은 것들은 여기서 빚는다)
const eggGeo = new THREE.SphereGeometry(0.085, 12, 9); eggGeo.scale(1, 1.28, 1);
const eggs = Array.from({ length: T.EGG_MAX }, (_, i) => { const m = new THREE.Mesh(eggGeo, new THREE.MeshStandardMaterial({ color: '#fff4e0', roughness: 0.55 })); m.castShadow = true; m.visible = false; scene.add(m); return { m, p: V(), v: V(), t: -1, roll: 0, rest: false, to: 0 }; });
let eggN = 0;
const flakes = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.035), new THREE.MeshBasicMaterial({ color: '#ffe08a', side: THREE.DoubleSide, toneMapped: false }), T.FLAKES); flakes.frustumCulled = false; flakes.visible = false; scene.add(flakes);
const FL = Array.from({ length: T.FLAKES }, (_, i) => ({ p: V(), v: V(), a: i * 2.4, w: 3 + (i % 5), live: 0 })), fm = new THREE.Matrix4(), fq = new THREE.Quaternion(), fe = new THREE.Euler(), fs = V(1, 1, 1); let rain = 0;
const ballG = new THREE.Group(), ballGeo = new THREE.IcosahedronGeometry(T.BALL_R, 2); { const n = ballGeo.attributes.position.count, col = new Float32Array(n * 3), tint = [[1, 1, 1], [0.8, 0.9, 1], [1, 0.9, 0.75], [0.72, 0.8, 0.95]];
  for (let i = 0; i < n; i += 3) { const c = tint[(i / 3 * 7) % 4 | 0]; for (let j = 0; j < 3; j++) col.set(c, (i + j) * 3); } ballGeo.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
const ballMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, metalness: 0.85, roughness: 0.22, emissive: '#8fa4c8', emissiveIntensity: 0.35, envMapIntensity: 2.2 }), ball = new THREE.Mesh(ballGeo, ballMat);
const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 5, 5), new THREE.MeshBasicMaterial({ color: '#2a2030' })); cord.position.y = 2.5 + T.BALL_R; ballG.add(ball, cord); ballG.position.set(0, T.BALL_UP, -0.6); scene.add(ballG);
const DOT = Array.from({ length: T.DOTS }, (_, i) => { const y = -0.92 + 1.5 * ((i * 0.618) % 1), r = Math.sqrt(1 - y * y), a = i * 2.39996; return V(r * Math.cos(a), y, r * Math.sin(a)); });
const dotGeo = new THREE.BufferGeometry(); dotGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(T.DOTS * 3), 3)); { const col = new Float32Array(T.DOTS * 3), cc = new THREE.Color(), pal = ['#fff6d8', '#bfe2ff', '#ffd0e0', '#fff0a8', '#d6ffe6']; for (let i = 0; i < T.DOTS; i++) { cc.set(pal[i % 5]); col.set([cc.r, cc.g, cc.b], i * 3); } dotGeo.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
const dotMat = new THREE.PointsMaterial({ size: 0.95, map: haloTex, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), dots = new THREE.Points(dotGeo, dotMat); dots.frustumCulled = false; dots.visible = false; scene.add(dots);
const Mb = { on: false, y: T.BALL_UP, v: 0, spin: 0, w: 1.1, k: 0, stay: 0 };      // 거울 공: 내려와 있나 · 높이(용수철) · 돈 각 · 도는 빠르기 · 빛 점의 세기 · 머무는 초

// ───────────────────────── 2판: 북 달린 발판과 리본(판이 2 일 때만) ─────────────────────────
let N = null;
if (C.round >= 2 && C.R2) {
  const g2 = await new GLTFLoader().loadAsync(new URL('../../assets/barn_r2.glb?v=1', import.meta.url).href), q = {};
  for (const o of [...g2.scene.children]) { q[o.name] = o; o.traverse(m => { if (m.isMesh) { m.castShadow = o.name === 'drum'; m.receiveShadow = o.name === 'board'; } }); }
  q.board.position.set(T.HOME[0], 0, T.HOME[1]); scene.add(q.board);
  const drumG = new THREE.Group(); drumG.position.set(T2.DRUM[0], 0, T2.DRUM[1]); q.beater.position.set(0.02, 0.1, 0.39); drumG.add(q.drum, q.beater); scene.add(drumG);
  q.stand.position.set(T2.STAND[0], 0, T2.STAND[1]); scene.add(q.stand); scene.add(q.wand);
  const n = T2.SEGS + 1, rg = new THREE.BufferGeometry(), idx = []; rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
  { const col = new Float32Array(n * 6), a = new THREE.Color('#ff6fa5'), b = new THREE.Color('#ffd0e2'); for (let i = 0; i < n; i++) { const c = i % 4 < 2 ? a : b; col.set([c.r, c.g, c.b, c.r, c.g, c.b], i * 6); } rg.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
  for (let i = 0; i < T2.SEGS; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); rg.setIndex(idx);
  const ribbon = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false })); ribbon.frustumCulled = false; scene.add(ribbon);
  N = { board: q.board, drumG, drum: q.drum, beater: q.beater, stand: q.stand, wand: q.wand, ribbon, pts: Array.from({ length: n }, () => V()), first: true,
    bA: 0, bTo: 0, gy: T2.BOARD_H, dsq: 0, dsqV: 0, beat: 0.5, beatV: 0, stompT: -1, stompBy: 'kid', spinT: -1, waveT: -1, waveBy: 'kid', said: false, hold: false, fly: 0, wig: 0, wigV: 0,
    used: { stomp: 0, spin: 0, wave: 0 }, glint: 0.4, glintI: 0, age: 0 };
}
const drumAt = (out = vD) => out.set(T2.DRUM[0], T2.DRUM_Y, T2.DRUM[1] + 0.17), ribbonAt = (out = vD) => out.set(T2.STAND[0] + 0.1, 0.52, T2.STAND[1]), boardAt = (out = vD) => out.set(T.HOME[0] + 0.52, T2.BOARD_H, T.HOME[1] + 0.62);
const NEW = { stomp: drumAt, wave: ribbonAt, spin: boardAt };

// ───────────────────────── 가락(헛간 춤곡) ─────────────────────────
const TUNE = [[67, 0.5], [71, 0.5], [74, 0.5], [71, 0.5], [76, 0.5], [74, 0.5], [71, 1], [72, 0.5], [76, 0.5], [79, 0.5], [76, 0.5], [74, 1], [71, 1],
  [67, 0.5], [71, 0.5], [74, 0.5], [71, 0.5], [76, 0.5], [79, 0.5], [83, 1], [81, 0.5], [79, 0.5], [76, 0.5], [74, 0.5], [79, 1], [0, 1]];      // [음(0 = 쉼), 박] — 열여섯 박
const BASS = [43, 43, 48, 43, 43, 43, 50, 43], hz = m => 440 * 2 ** ((m - 69) / 12);
const B = { beat: 0, n: 0, pulse: 0, mode: 'idle', next: 0, i: 0, notes: 0 };      // 흘러간 박 · 지나간 박의 수 · 박의 뜀(1 → 0) · idle(나직이) | dance(가락까지) | stare(뚝) · 다음 음의 박 · 음의 차례 · 낸 음의 수
function musicStep(dt) {
  if (B.mode === 'stare') return; const b0 = B.beat; B.beat += T.BPM / 60 * dt; const duck = voice.talking ? 0.4 : 1, full = B.mode === 'dance';
  if (Math.floor(B.beat) > Math.floor(b0)) { B.pulse = 1; B.n++; onBeat(); const f = hz(BASS[(B.n >> 1) % 8] + (B.n % 2 ? 7 : 0)); tone(f, f, 0.22, { type: 'triangle', g: (full ? 0.1 : 0.045) * duck }); }
  else if (Math.floor(B.beat * 2) > Math.floor(b0 * 2)) hiss(0.05, { g: (full ? 0.05 : 0.018) * duck, f: 3200, q: 1.2 });      // 엇박의 「칙」
  while (B.beat >= B.next) { const [m, len] = TUNE[B.i]; if (m && full) { const f = hz(m), d = clamp(0.5 * len, 0.16, 0.5); tone(f, f, d, { type: 'sawtooth', g: 0.035 * duck }); tone(f * 2, f * 2, d * 0.6, { type: 'triangle', g: 0.03 * duck }); B.notes++; } B.next += len; B.i = (B.i + 1) % TUNE.length; }
  B.pulse *= Math.exp(-7 * dt);
}
/** 박마다: 모두 까딱 · 악단이 친다 · 등불이 살짝 뛴다. */
function onBeat() {
  const full = B.mode === 'dance'; if (!R.dancing && R.clapT < 0 && !s.act) s.sizeV += 0.32;
  for (const f of crew) { if (f.frozen || f.mode === 'down' || f.mode === 'sleep') continue; if (!f.dancing) f.c.squash(0.07); }
  band.forEach((m, i) => { m.state.sizeV += full ? 0.75 : 0.35; if (i === 0 && (full || B.n % 2 === 0)) m.act('drumHit'); else if (full && !m.state.act) m.act('groove'); });
  for (const l of lamps) l.v += (B.n % 2 ? 1 : -1) * (full ? 0.5 : 0.12);
}

// ───────────────────────── 고고가 하는 일(단추) ─────────────────────────
const R = { mode: 'idle', clapT: -1, clapQ: 0, clapBy: 'kid', claps: [], did: '', didT: 0, dancing: false, by: 'kid', danceT: 0, danceLeft: 0, move: '', moveI: 0, moveT: 0, spinA: 0, base: V(T.HOME[0], 0, T.HOME[1]), y: 0, yTo: 0,
  stareT: 0, ant: 0, brow: 0, offer: 0, mime: null, demo: false, quiet: false, idle: 0, tangle: -1, holdFloor: false, kidClaps: 0, kidDances: 0, sneak: 0, clock: 0, away: false, lookF: null, lookT: 0 };
const MOVES = ['spin', 'sway', 'hop'];
const gogoMid = (out = vA) => out.set(s.pos.x, s.y + 0.62 * s.size, s.pos.z), handSpot = (out = vB) => out.set(s.pos.x + Math.sin(s.heading) * 0.3 * s.size, s.y + 0.42 * s.size, s.pos.z + Math.cos(s.heading) * 0.3 * s.size), floorSpot = (out = vC) => out.set(s.pos.x, 0.02, s.pos.z + 1.05);
const dust = (p, n = 5) => fx.spark(p, '#f0d6a0', n, 0.14, 0.6, { life: [0.25, 0.5] }), straw = (p, n, sp = 1.6) => fx.spark(p, '#ffe08a', n, 0.3, sp, { life: [0.5, 1.1] });
const clapSnd = (k = 1, g = 1) => { hiss(0.045, { g: 0.22 * g, f: 2100 * k, q: 0.9 }); tone(950 * k, 520 * k, 0.035, { type: 'triangle', g: 0.1 * g }); };
const moo = () => { tone(190, 150, 0.5, { type: 'sawtooth', g: 0.06 }); tone(150, 120, 0.4, { type: 'sawtooth', g: 0.05, at: 0.35 }); }, oink = (k = 1) => { for (let i = 0; i < 2; i++) tone(310 * k, 210 * k, 0.09, { type: 'sawtooth', g: 0.06, at: i * 0.12 }); };
const cluck = big => { const n = big ? 5 : 2; for (let i = 0; i < n; i++) tone(big && i === n - 1 ? 900 : 760, big && i === n - 1 ? 520 : 640, big && i === n - 1 ? 0.3 : 0.06, { type: 'sawtooth', g: 0.05, at: i * 0.09 }); };
const flapSnd = () => { for (let i = 0; i < 3; i++) hiss(0.06, { g: 0.06, f: 1100, q: 0.7, at: i * 0.07 }); };
function setDid(w) { R.did = w; R.didT = 0; }

/** 손뼉 한 번. by = 'kid'(아이의 손) | 'demo'(해 보이기) | 'self'(부탁을 고고가 제 손으로). 앞 손뼉이 CLAP_GAP 안이면 줄을 선다(빠르게 눌러도 손뼉이 하나씩 다 난다). */
function clap(by = 'kid') {
  if (R.clapT >= 0 && R.clapT < D.CLAP_GAP) { R.clapQ = Math.min(R.clapQ + 1, D.FAST_CLAPS); R.clapBy = by; return; }
  R.clapT = 0; R.clapBy = by; R.offer = 0; s.sizeV -= 0.5;
  if (R.tangle >= 0) { R.tangle = -1; }
  if (has('clap')) gogo.act('clap');
}
const clapHitAt = () => has('clap') ? (info('clap').hit ?? 0.1) : 0.1;
/** 손이 마주쳤다 — "Clap!" 은 이 순간에. 모두가 저마다 늦게 따라 친다. */
function clapHit() {
  const by = R.clapBy; C.shout('clap'); clapSnd(1); fx.spark(handSpot(), '#fff3c4', 7, 0.08, 1.2, { life: [0.2, 0.45] }); R.ant = 1; s.sizeV += 1.1; if (by !== 'demo') setDid('clap');
  crew.forEach((f, i) => { f.clapIn = D.FOLLOW_LAG[i] ?? 0.3; f.clapBy = by; });
  band.forEach(m => { m.state.sizeV += 0.5; });
  if (by !== 'kid') return;
  const now = R.clock; R.claps.push(now); if (R.claps.length > 8) R.claps.shift(); R.kidClaps++;
  const n = D.FAST_CLAPS, cs = R.claps.slice(-n); if (cs.length === n && cs.every((t, i) => i === 0 || t - cs[i - 1] <= T.FAST_GAP) && Hs.pop < 0 && Hs.cool <= 0) hayPop();      // 빠르게 세 번 → 건초가 팡
  if (pig.mode === 'sleep') { const m = R.claps.filter(t => now - t <= T.PIG_WINDOW).length; if (m >= 2) pig.wake = D.FOLLOW_LAG[1] ?? 0.3; }                                   // 자는 돼지 곁에서 두 번 → 벌떡
  pig.awake = 0;
}
/** 춘다(sec 초 — 이어 누르면 늘어난다). "Dance!" 는 춤이 시작되는 순간에. */
function dance(by = 'kid', sec = T.DANCE_TAP) {
  if (by !== 'demo') setDid('dance'); pig.awake = 0;
  if (!R.dancing) {
    R.dancing = true; R.by = by; R.danceT = 0; R.danceLeft = 0; R.base.copy(s.pos); startMove(MOVES[R.moveI]); R.offer = 0; R.tangle = -1;
    C.shout('dance'); chirp('joy', C.voiceK()); B.mode = 'dance'; dust(vA.set(s.pos.x, 0.05, s.pos.z), 6);
    crew.forEach((f, i) => { f.danceIn = D.FOLLOW_LAG[i] ?? 0.3; }); if (by === 'kid' && cow.mode === 'idle') cow.fallIn = Math.min(cow.fallIn, T.COW_FALL);
  } else if (R.by !== 'kid' && by === 'kid') { R.by = 'kid'; R.danceT = 0; }
  if (by === 'kid') R.kidDances++;
  R.danceLeft = Math.max(R.danceLeft, sec);
}
function startMove(m) { if (s.act) s.act = null; R.move = m; R.moveT = 0; R.spinA = s.heading; s.target = null; s.faceTo = null; gogo.pose('sway', 0); if (m === 'spin') { tone(420, 900, 0.3, { type: 'triangle', g: 0.07 }); } dust(vA.set(s.pos.x, 0.05, s.pos.z), 4); }
/** 춤이 끝났다. stare = 아이가 멈춘 것이면 모두 굳어 아이를 본다. */
function endDance(stare) {
  if (!R.dancing) return; R.dancing = false; R.danceLeft = 0; R.moveI = (R.moveI + 1) % 3; R.holdFloor = false; gogo.pose('sway', 0); gogo.pose('reach', 0); R.yTo = 0; s.pos.x = R.base.x; s.heading = wrap(s.heading); s.faceTo = 0;
  for (const f of crew) { f.danceIn = -1; }
  if (stare && R.by === 'kid' && R.danceT >= T.STARE_MIN) startStare(); else { s.act = null; for (const f of crew) f.dancing = false; B.mode = 'idle'; if (Mb.on) Mb.stay = T.BALL_STAY; }
}
/** 가락이 뚝 — 모두 그 자세로 굳어 아이를 빤히 본다. */
function startStare() {
  R.mode = 'stare'; R.stareT = 0; B.mode = 'stare'; R.brow = 1; R.idle = 0; R.lookT = 0; R.lookF = null;
  s.act = null; gogo.mixer.timeScale = 0; gogo.pose('lean', 0.85);
  for (const m of band) { m.mixer.timeScale = 0; m.lookAt(camera.position); }
  for (const f of crew) { if (f.mode === 'down' || f.mode === 'sleep') continue; f.freezeIn = 0.22; f.c.lookAt(camera.position); f.c.mood('wow'); }
  gogo.lookAt(camera.position); gogo.setMood('idle'); tone(700, 110, 0.32, { type: 'sawtooth', g: 0.05 });
}
function thaw(relax) {
  if (R.mode !== 'stare') return; R.mode = 'idle'; B.mode = 'idle'; R.brow = 0; gogo.mixer.timeScale = 1; gogo.pose('lean', 0); s.act = null; R.idle = 0;
  for (const m of band) m.mixer.timeScale = 1;
  for (const f of crew) { f.frozen = false; f.freezeIn = -1; f.dancing = false; if (f.mode !== 'down' && f.mode !== 'sleep') { f.c.mood('idle'); if (relax) f.c.hop(0.12, 0.25); } }
  if (Mb.on) Mb.stay = T.BALL_STAY;
  if (relax) { chirp('giggle', C.voiceK()); gogo.setMood('smile', 1.4); if (has('shrug')) gogo.act('shrug'); }
}
/** 아이가 손을 댔다 — 하던 연출(해 보이기 · 일으켜 주기 · 굳기 · 꼬임)을 끊고 바로 받는다. */
function interrupt() {
  R.idle = 0; R.sneak = 0;
  if (R.demo) { brain.stop(); R.demo = false; if (R.dancing && R.by !== 'kid') endDance(false); } else if (brain.busy) brain.stop();
  R.away = false; s.target = null; if (R.mode === 'stare') thaw(false);
  if (R.tangle >= 0) { R.tangle = -1; s.act = null; gogo.setMood('smile', 0.8); } else if (s.act && s.act.lock) s.act = null;
}
const kidClap = () => { interrupt(); clap('kid'); }, kidDance = () => { interrupt(); dance('kid'); };

// ── 2판의 단추 셋(N 이 있을 때만 불린다). by = 'kid' | 'demo' | 'self'
const follow2 = (what, by) => crew.forEach((f, i) => { f.r2In = D.FOLLOW_LAG[i] ?? 0.3; f.r2What = what; f.r2By = by; });
/** 밟개를 쿵 밟는다 — "Stomp!" 는 발이 밟개를 밟는 순간(북채가 가죽을 치는 순간)에. */
function stomp(by = 'kid') {
  if (N.stompT >= 0 && N.stompT < T2.STOMP_GAP) return; if (R.dancing) endDance(false); N.stompT = 0; N.stompBy = by; R.offer = 0; s.act = null; s.sizeV -= 0.6;
  if (has('stomp')) { gogo.act('stomp'); gogo.acts.stomp.timeScale = T2.STOMP_K; } if (by === 'kid') N.used.stomp++;
}
const stompHitAt = () => (info('stomp').hit ?? 0.33) / T2.STOMP_K;
function stompHit() {
  const by = N.stompBy; C.shout('stomp', () => drumAt(vD).setY(1.15)); tone(92, 40, 0.34, { g: 0.5 }); sfx.thud(1.6); hiss(0.05, { g: 0.1, f: 500, q: 0.7 }); stage.shake(0.05); N.dsqV += 6; s.sizeV += 0.9;
  dust(vA.set(s.pos.x - 0.3, T2.BOARD_H + 0.03, s.pos.z + 0.3), 7); fx.spark(drumAt(vA), '#ffe9a8', 8, 0.2, 1.4, { life: [0.25, 0.5] }); for (const l of lanterns) l.v += 1.2; Hs.sqV += 1.2;
  if (by !== 'demo') setDid('stomp'); pig.awake = 0; follow2('stomp', by); band[0].act('drumHit'); for (const m of band) m.state.sizeV += 0.6;
}
/** 발판째 한 바퀴 돈다 — "Spin!" 은 도는 순간에. */
function spinOnce(by = 'kid') {
  if (N.spinT >= 0 && N.spinT < 0.35) return; if (R.dancing) endDance(false); N.spinT = 0; R.offer = 0; s.act = null; if (has('spin')) gogo.act('spin'); N.bTo += TAU; if (by === 'kid') N.used.spin++;
  C.shout('spin'); sfx.whoosh(); tone(380, 880, 0.4, { type: 'triangle', g: 0.07 }); dust(vA.set(s.pos.x, T2.BOARD_H + 0.03, s.pos.z), 5); fx.spark(vA.set(T.HOME[0], 0.15, T.HOME[1] + 0.5), '#bff1ec', 8, 0.5, 0.9);
  if (by !== 'demo') setDid('spin'); pig.awake = 0; follow2('spin', by);
}
/** 리본이 손으로 날아와 흔든다 — "Wave!" 는 흔들기 시작하는 순간에. */
function wave(by = 'kid') {
  if (R.dancing) endDance(false); N.waveT = 0; N.waveBy = by; N.said = false; N.hold = true; R.offer = 0; s.act = null; if (has('wave')) gogo.act('wave'); if (by === 'kid') N.used.wave++;
  sfx.grab(); fx.spark(ribbonAt(vA), '#ffd0e2', 6, 0.15, 1.0); N.wigV += 6;
}
function waveStart() { const by = N.waveBy; N.said = true; C.shout('wave'); tone(660, 990, 0.18, { type: 'triangle', g: 0.07 }); tone(880, 1320, 0.2, { type: 'triangle', g: 0.05, at: 0.16 }); if (by !== 'demo') setDid('wave'); pig.awake = 0; follow2('wave', by); for (const m of band) if (m.acts.wave) m.act('wave'); }
function waveEnd() { N.waveT = -1; N.hold = false; if (s.act && s.act.name === 'wave') s.act = null; for (const m of band) if (m.state.act && m.state.act.name === 'wave') m.state.act = null; }
const kidStomp = () => { interrupt(); stomp('kid'); }, kidSpin = () => { interrupt(); spinOnce('kid'); }, kidWave = () => { interrupt(); wave('kid'); };
/** 2판의 것들의 매 장면: 북채 · 북의 출렁임 · 발판의 돌기 · 리본(막대가 통 ↔ 손을 오가고, 띠가 뒤늦게 따라온다) · 아직 안 써 본 것의 반짝임. */
function step2(dt) {
  N.age += dt; const hit = stompHitAt();
  if (N.stompT >= 0) { const t0 = N.stompT; N.stompT += dt; if (t0 < hit && N.stompT >= hit) stompHit(); if (N.stompT < hit) { const u = N.stompT / hit; N.beat = 0.5 - 1.12 * u * u; N.beatV = 6; } if (N.stompT > 0.75) N.stompT = -1; }
  if (!(N.stompT >= 0 && N.stompT < hit)) { N.beatV += (130 * (0.5 - N.beat) - 11 * N.beatV) * dt; N.beat += N.beatV * dt; }
  N.beater.rotation.x = N.beat; N.dsqV += (-150 * N.dsq - 9 * N.dsqV) * dt; N.dsq += N.dsqV * dt; N.drum.scale.set(1 + N.dsq * 0.05, 1 + N.dsq * 0.05, 1 - N.dsq * 0.05); N.drumG.position.y = Math.max(0, N.dsq * 0.015);
  if (N.spinT >= 0 && (N.spinT += dt) > T2.SPIN_SEC + 0.1) N.spinT = -1;
  N.bA += (N.bTo - N.bA) * ease(5.5, dt); N.board.rotation.y = N.bA;
  if (N.waveT >= 0) { N.waveT += dt; if (!N.said && N.waveT >= T2.FLY) waveStart(); if (N.waveT >= T2.WAVE_SEC) waveEnd(); else if (!s.act && has('wave') && N.said) gogo.act('wave'); }
  N.gy += ((Math.hypot(s.pos.x - T.HOME[0], s.pos.z - T.HOME[1]) < T2.BOARD_R ? T2.BOARD_H : 0) - N.gy) * ease(12, dt);
  // 아직 안 써 본 새 것은 가끔 통통 · 반짝(들어온 직후에는 셋이 차례로 한 번씩)
  if ((N.glint -= dt) <= 0) { const ks = ['stomp', 'wave', 'spin'].filter(k => !N.used[k]); N.glint = N.age < 1.6 ? 0.35 : T2.GLINT;
    if (ks.length && R.mode === 'idle' && !R.dancing) { const k = ks[N.glintI++ % ks.length]; fx.spark(NEW[k](vA), k === 'wave' ? '#ffd0e2' : '#fff1b0', 4, k === 'spin' ? 0.35 : 0.2, 0.5, { up: true, life: [0.5, 0.9] }); if (k === 'stomp') N.dsqV += 2.4; else if (k === 'wave') N.wigV += 5; else N.bTo += 0.5; } }
}
const vT = V(), vH = V(), vRest = V();
/** 리본 막대와 띠 — 고고가 움직인 뒤에 놓는다(손뼈의 자리를 읽는다). */
function ribbonAfter(dt) {
  N.fly += ((N.hold ? 1 : 0) - N.fly) * ease(1 / T2.FLY * 2.2, dt); N.wigV += (-90 * N.wig - 7 * N.wigV) * dt; N.wig += N.wigV * dt; const k = N.fly, e = k * k * (3 - 2 * k), t = R.clock;
  const hl = gogo.bones.hand_L.getWorldPosition(vA), hr = gogo.bones.hand_R.getWorldPosition(vB), h = hl.y > hr.y ? hl : hr; vH.copy(h); vRest.set(T2.STAND[0], 0.07, T2.STAND[1]);
  N.wand.position.lerpVectors(vRest, vH, e); N.wand.position.y += 0.5 * Math.sin(Math.PI * e) * (1 - e * 0.3);
  const sw = N.said && N.waveT >= 0 ? 0.55 * Math.sin(t * TAU / 0.4) : 0; N.wand.rotation.set(0.12 * e + 0.38 * (1 - e), 0, (-0.1 + N.wig * 0.06) * (1 - e) + sw * e + (h === hl ? -0.25 : 0.25) * e);
  N.wand.updateMatrixWorld(true); N.wand.localToWorld(vT.set(0, 0.8, 0));
  const P0 = N.pts, seg = T2.RIBBON / T2.SEGS, live = e > 0.05; if (N.first) { for (let i = 0; i < P0.length; i++) P0[i].set(vT.x + i * seg * 0.2, Math.max(0.03, vT.y - i * seg * 0.9), vT.z + 0.03 * i); N.first = false; }
  P0[0].copy(vT); const kf = ease(live ? 26 : 9, dt);
  for (let i = 1; i < P0.length; i++) { const a = P0[i - 1], w = Math.sin(t * (live ? 13 : 2.2) - i * 0.75) * (live ? 0.05 : 0.018) * Math.min(i, 5) / 5;
    vC.set(a.x + seg * (live ? 0.55 : a.y < 0.06 ? 0.35 : 0.2), a.y - seg * (live ? 0.3 : 0.9) + w, a.z + (live ? 0.012 : a.y < 0.06 ? seg * 0.8 : 0.03)); /* 쉴 때 띠는 통에서 아이 쪽 마루로 늘어진다(돼지를 덮지 않게) */ P0[i].lerp(vC, kf); const d = P0[i].distanceTo(a); if (d > seg * 1.25) P0[i].sub(a).multiplyScalar(seg * 1.25 / d).add(a); if (P0[i].y < 0.03) P0[i].y = 0.03; }
  const pa = N.ribbon.geometry.attributes.position.array; for (let i = 0; i < P0.length; i++) { const p = P0[i], tw = T2.RIB_W * (0.5 + 0.12 * Math.sin(i * 0.9 + t * 3)); pa[i * 6] = p.x; pa[i * 6 + 1] = p.y + tw; pa[i * 6 + 2] = p.z; pa[i * 6 + 3] = p.x; pa[i * 6 + 4] = p.y - tw; pa[i * 6 + 5] = p.z; }
  N.ribbon.geometry.attributes.position.needsUpdate = true;
}

// ───────────────────────── 발견 거리 ─────────────────────────
/** 건초 더미가 폭죽처럼 팡 — 지푸라기가 눈처럼 내린다. */
function hayPop() { Hs.pop = 0; Hs.cool = T.POP_COOL; Hs.sqV = -3; tone(180, 420, T.POP_SWELL, { type: 'triangle', g: 0.08 }); }
function hayBurst() {
  seen.add('hayPop'); const top = vA.set(T.STACK[0], 1.2 * T.STACK_K, T.STACK[1]); straw(top, 60, 3.2); fx.spark(top, '#fff6c8', 14, 0.3, 2.4); sfx.pop(); hiss(0.4, { g: 0.12, f: 1500, q: 0.5 }); tone(120, 50, 0.3, { g: 0.3 }); stage.shake(0.06);
  flakes.visible = true; rain = T.RAIN; FL.forEach((f, i) => { const a = i * 2.39996, r = 0.4 + (i % 7) * 0.22; f.p.set(top.x + Math.cos(a) * 0.3, top.y, top.z + Math.sin(a) * 0.3); f.v.set(-1.9 - r * Math.abs(Math.cos(a)) * 1.6 + Math.cos(a) * 0.9, 5.2 + (i % 9) * 0.55, 0.9 + Math.sin(a) * 1.5 + (i % 4) * 0.4); f.live = 1; });
  gogo.setMood('wow', 1.0); gogo.lookAt(top); R.lookT = 1.2; chirp('wow', C.voiceK()); hen.c.flap(0.9); hen.c.hop(0.5, 0.4); hen.c.mood('wow'); hen.calm = 1.2; flapSnd(); for (const l of [...lamps, ...lanterns]) l.v += 2.4;
  if (cow.mode === 'idle') { cow.c.hop(0.16, 0.3); } R.cheerIn = 0.9;
}
/** 닭이 깜짝 놀라 알을 낳는다 → 돌아보고 제가 더 놀란다. */
function layEgg() {
  hen.egg = 0; hen.eggCool = T.EGG_COOL; const e = eggs[eggN % T.EGG_MAX], k = eggN % T.EGG_MAX; eggN++; e.m.visible = true; e.t = 0; e.rest = false; e.roll = 0; e.m.scale.setScalar(0.3);
  e.p.set(hen.c.state.pos.x + 0.08, hen.o.y + 0.12, hen.c.state.pos.z + 0.12); e.to = hen.o.at[0] + 0.45 + k * 0.15; e.v.set((e.to - e.p.x) / 0.62, 2.3, 1.05 + (k % 2) * 0.3);
  sfx.pop(); cluck(false); hen.c.mood('wow'); hen.c.peep(0.3); hen.eggI = e;
}
/** 소가 빙글 돌다 엉덩방아 — 헛간이 쿵 울린다. */
function cowFall() { cow.mode = 'down'; cow.t = 0; cow.dancing = false; cow.c.mood('wow'); cow.hit = false; cow.fallIn = T.COW_AGAIN; }
function cowThud() {
  cow.hit = true; seen.add('cowFall'); stage.shake(0.11); sfx.thud(1.8); tone(70, 34, 0.45, { g: 0.45 }); moo(); const p = vA.set(cow.c.state.pos.x, 0.08, cow.c.state.pos.z); dust(p, 16); straw(p, 8, 1.2); cow.c.squash(0.42);
  for (const l of [...lamps, ...lanterns]) l.v += 3.2 * (l.ph % 2 ? 1 : -1); Hs.sqV += 2.5; s.sizeV -= 1.4; gogo.setMood('wow', 0.9); R.lookF = cow; R.lookT = 1.4;
  if (hen.mode !== 'down') { hen.c.hop(0.4, 0.35); hen.c.flap(0.6); } if (pig.mode !== 'sleep') pig.c.hop(0.3, 0.3); else pig.c.squash(0.25);
  for (const m of band) m.state.sizeV -= 1.6;
}
function cowUp(helped) { if (cow.mode !== 'down') return; cow.mode = 'up'; cow.t = 0; cow.c.hop(0.3, 0.42); cow.c.mood(helped ? 'joy' : 'idle'); cow.calm = 1.2; if (helped) { moo(); fx.spark(headOf(cow, vA), '#fff3c4', 8, 0.2, 1); } }
/** 자던 돼지가 벌떡 — 잠결에 제일 신나게 춘다. */
function pigWake() { R.wakes = (R.wakes || 0) + 1; pig.mode = 'wild'; pig.t = 0; pig.wake = -1; pig.c.mood('wow'); pig.c.hop(0.7, 0.42); pig.c.flap(0.6); oink(1.3); chirp('wow', 1.5); fx.spark(headOf(pig, vA), '#ffffff', 8, 0.2, 1.4); R.lookF = pig; R.lookT = T.TANGLE_AT + 0.3; pig.tangled = false; }
/** 지붕에서 거울 공이 내려온다 — "Hooray!". */
function ballDown() { Mb.on = true; Mb.stay = 0; Mb.w = 2.6; seen.add('mirrorBall'); dots.visible = true; C.shout('hooray'); sfx.spark(true); tone(520, 1560, 0.7, { type: 'triangle', g: 0.07 }); for (const m of band) m.setMood('joy', 2); }
const ballY = () => tall() ? T.BALL_Y.TALL : T.BALL_Y.WIDE;

// ───────────────────────── 매 장면 ─────────────────────────
function step(dt) {
  R.clock += dt; R.idle += dt; if (R.did && (R.didT += dt) > T.DID_SEC) R.did = '';
  if (R.mode !== 'stare') musicStep(dt);
  // ── 손뼉
  if (R.clapT >= 0) { const t0 = R.clapT, hit = clapHitAt(); R.clapT += dt; if (t0 < hit && R.clapT >= hit) clapHit(); if (R.clapT >= T.CLAP_DUR) R.clapT = -1; }
  if (R.clapQ > 0 && (R.clapT < 0 || R.clapT >= D.CLAP_GAP)) { R.clapQ--; R.clapT = -1; clap(R.clapBy); }
  // ── 춤
  if (R.dancing) {
    R.danceT += dt; R.moveT += dt; R.danceLeft -= dt; if (P.down && R.holdFloor && R.by === 'kid') { R.danceLeft = Math.max(R.danceLeft, 0.5); setDid('dance'); }
    if (R.moveT >= T.MOVE_SEC && R.danceLeft > 0.3) { R.moveI = (R.moveI + 1) % 3; startMove(MOVES[R.moveI]); }
    const clapping = R.clapT >= 0 && has('clap'), m = R.move; s.target = null;
    if (m === 'spin') {                                              // 빙글: 팔을 벌리고 제자리에서 돈다
      if (has('spin')) { if (!s.act && !clapping) gogo.act('spin'); R.yTo = 0; } else { R.spinA += dt * TAU / T.SPIN_SEC; s.heading = R.spinA; gogo.pose('reach', 0.7); R.yTo = 0.1 * Math.abs(Math.sin(R.spinA)); }
    } else if (m === 'sway') {                                       // 좌우: 몸을 흔들며 옆걸음
      const n = has('sway') ? 'sway' : 'groove'; if (!s.act && !clapping) gogo.act(n); s.pos.x = R.base.x + 0.2 * s.size * Math.sin(R.moveT * TAU / (info(n).dur || 1.2)); R.yTo = 0; s.heading += (0 - wrap(s.heading)) * ease(10, dt);
    } else {                                                         // 폴짝: 박마다 통통
      const n = has('hopDance') ? 'hopDance' : 'hopFeet'; if (!s.act && !clapping) gogo.act(n); const d = info(n).dur || 0.8, u = ((s.act && s.act.name === n ? gogo.acts[n].time : R.moveT) % (d / 2)) / (d / 2); R.yTo = 0.2 * s.size * Math.sin(Math.PI * u); s.heading += (0 - wrap(s.heading)) * ease(10, dt);
      if (u < 0.12 && R.hopU > 0.5) { tone(160, 100, 0.05, { g: 0.1 }); dust(vA.set(s.pos.x, 0.05, s.pos.z), 2); } R.hopU = u;
    }
    if (R.by === 'kid' && !Mb.on && R.danceT >= D.DANCE_HOLD) ballDown();
    if (R.danceLeft <= 0) endDance(true);
  }
  // ── 굳기(아이가 멈췄다)
  if (R.mode === 'stare') { const t0 = R.stareT; R.stareT += dt; s.blinkIn = 1; s.blink = 0; if (t0 < T.STARE_SEEN && R.stareT >= T.STARE_SEEN) { seen.add('stare'); chirp('hm', C.voiceK()); } if (R.stareT >= T.STARE_SEC) thaw(true); }
  // ── 꼬임(돼지를 따라 하다)
  if (R.tangle >= 0) { R.tangle += dt; if (R.tangle >= T.TANGLE_SEC) { R.tangle = -1; if (s.act && s.act.lock) s.act = null; gogo.act('shake'); gogo.setMood('smile', 1.4); chirp('giggle', C.voiceK()); } }
  if (R.cheerIn > 0 && (R.cheerIn -= dt) <= 0 && !R.dancing && R.clapT < 0 && R.tangle < 0 && !brain.busy && R.mode === 'idle') { gogo.act('cheer'); gogo.setMood('joy', 1.2); }
  // ── 고고의 몸: 높이 · 내민 손 · 눈길
  const quiet = R.mode === 'idle' && !R.dancing && R.clapT < 0 && R.tangle < 0 && !brain.busy && !s.act && !(N && (N.stompT >= 0 || N.spinT >= 0 || N.waveT >= 0));
  if (N) step2(dt);
  R.y += (R.yTo - R.y) * ease(R.dancing ? 30 : 9, dt); if (!R.dancing) R.yTo = R.sneak > 0 ? 0.07 * Math.abs(Math.sin(R.clock * 11)) : R.mime === 'stomp' ? 0.06 * Math.abs(Math.sin(R.clock * 7)) : 0; s.y = R.y + (N ? N.gy : 0);
  if (quiet) s.idle = 0;                                             // 기다리는 동안에는 혼자 두리번거리지 않는다(손을 내밀고 아이를 본다)
  const offer = R.mime === 'clap' || R.mime === 'wave' || (quiet && !R.away) ? 0.62 : 0; R.offer += (offer - R.offer) * ease(8, dt); if (!R.dancing || R.move !== 'spin' || has('spin')) gogo.pose('reach', R.offer);
  if ((R.mime === 'dance' || R.mime === 'spin') && !R.dancing) gogo.pose('sway', 1); else if (!R.dancing) gogo.pose('sway', 0);
  if (R.lookT > 0 && R.mode !== 'stare') { R.lookT -= dt; if (R.lookF) gogo.lookAt(headOf(R.lookF, vA)); if (R.lookT <= 0) { R.lookF = null; gogo.lookAt(camera.position); } }
  else if (!brain.busy && R.mode === 'idle') gogo.lookAt(camera.position);
  // ── 가만있을 때 고고가 스스로 하는 일: 넘어진 소를 일으킨다 · 제자리로 돌아온다 · 혼자 스텝을 연습하다 들킨다
  if (quiet && !R.demo) {
    if (cow.mode === 'down' && cow.t > T.HELP_AFTER + T.COW_TIP) helpCow();
    else if (Math.hypot(s.pos.x - T.HOME[0], s.pos.z - T.HOME[1]) > 0.12 && !s.target) goHome();
    else if (R.idle > T.PRACTICE_AFTER && pig.mode !== 'wild' && !C.req.active) practice();
  }
  for (const f of crew) crewStep(f, dt);
  // ── 건초 더미 · 지푸라기 · 알 · 거울 공 · 등불
  Hs.cool -= dt; Hs.sqV += (-70 * Hs.sq - 7 * Hs.sqV) * dt; Hs.sq += Hs.sqV * dt; let hk = 1;
  if (Hs.pop >= 0) { const t0 = Hs.pop; Hs.pop += dt; if (t0 < T.POP_SWELL && Hs.pop >= T.POP_SWELL) hayBurst(); hk = Hs.pop < T.POP_SWELL ? 1 + 0.3 * (Hs.pop / T.POP_SWELL) ** 2 : 0.14 + 0.86 * clamp((Hs.pop - 1.4) / (T.POP_BACK - 1.4), 0, 1) ** 2; if (Hs.pop >= T.POP_BACK) { Hs.pop = -1; Hs.sqV += 2; } }
  Hs.k += (hk - Hs.k) * ease(Hs.pop >= 0 && Hs.pop < T.POP_SWELL + 0.3 ? 40 : 6, dt); const sk = T.STACK_K * Hs.k; stack.scale.set(sk * (1 + Hs.sq * 0.1), sk * (1 - Hs.sq * 0.12) * (Hs.pop >= T.POP_SWELL ? clamp(Hs.k * 1.1, 0.25, 1) : 1), sk * (1 + Hs.sq * 0.1));
  if (rain > 0) { rain -= dt; let live = 0;
    FL.forEach((f, i) => { if (f.live <= 0) { fs.setScalar(0.0001); fm.compose(f.p, fq, fs); flakes.setMatrixAt(i, fm); return; }
      if (f.p.y > 0.03) { f.v.y -= 6.5 * dt; if (f.v.y < -0.75 - (i % 5) * 0.12) f.v.y = -0.75 - (i % 5) * 0.12; const drag = Math.exp(-1.5 * dt); f.v.x *= drag; f.v.z *= drag; f.p.addScaledVector(f.v, dt); if (f.v.y < 0) { f.p.x += Math.sin(R.clock * 2.1 + f.a) * 0.5 * dt; f.a += dt * 0.3; }
        f.p.x = clamp(f.p.x, -T.HX + 0.2, T.HX - 0.2); f.p.z = clamp(f.p.z, T.ZB + 0.3, 4.5); if (f.p.y <= 0.03) { f.p.y = 0.03; f.live = 2.2; } fe.set(R.clock * f.w + f.a, f.a * 3, R.clock * f.w * 0.7); live++; }
      else { f.live -= dt; fe.set(HALF, 0, f.a * 5); live += f.live > 0 ? 1 : 0; }
      fs.setScalar(f.p.y > 0.03 ? 1 : clamp(f.live / 0.5, 0, 1)); fq.setFromEuler(fe); fm.compose(f.p, fq, fs); flakes.setMatrixAt(i, fm); });
    flakes.instanceMatrix.needsUpdate = true; if (rain <= 0 || !live) { rain = 0; flakes.visible = false; } }
  for (const e of eggs) { if (e.t < 0) continue; e.t += dt; e.m.scale.setScalar(clamp(e.t / 0.12, 0.3, 1));
    if (!e.rest) { e.v.y -= 9.5 * dt; e.p.addScaledVector(e.v, dt); e.roll += dt * 9; if (e.p.y <= 0.1 && e.v.y < 0) { e.p.y = 0.1; if (e.v.y < -1.6) { e.v.y *= -0.32; e.v.x *= 0.5; e.v.z *= 0.5; tone(900, 700, 0.03, { g: 0.05 }); } else { e.rest = true; e.v.set(0, 0, 0); } } }
    e.m.position.copy(e.p); e.m.rotation.set(e.rest ? 0.12 * Math.sin(e.t * 9) * Math.exp(-(e.t - 0.8) * 2.2) : e.roll, 0, e.rest ? 0.3 : e.roll * 0.4); }
  // 거울 공: 용수철로 내려오고 올라간다 · 빛 점이 헛간을 돈다 · 그동안 등불이 조금 어두워진다
  if (Mb.on && !R.dancing && R.mode !== 'stare' && (Mb.stay -= dt) <= 0) { Mb.on = false; Mb.w = 1.1; }
  const yTo = Mb.on ? ballY() : T.BALL_UP; Mb.v += (26 * (yTo - Mb.y) - 7.5 * Mb.v) * dt; Mb.y += Mb.v * dt; Mb.spin += Mb.w * dt * (R.mode === 'stare' ? 0.15 : 1); Mb.w += ((Mb.on ? 1.5 : 1.1) - Mb.w) * ease(1.2, dt);
  ballG.position.y = Mb.y; ball.rotation.y = Mb.spin; ballG.visible = Mb.y < T.BALL_UP - 0.05; Mb.k += ((Mb.on && Mb.y < ballY() + 0.6 ? 1 : 0) - Mb.k) * ease(3, dt);
  if (Mb.k > 0.01) { const pa = dotGeo.attributes.position.array, c = Math.cos(Mb.spin * 0.6), sn = Math.sin(Mb.spin * 0.6), oy = Mb.y, oz = -0.6;
    for (let i = 0; i < T.DOTS; i++) { const d = DOT[i], dx = d.x * c + d.z * sn, dz = -d.x * sn + d.z * c, dy = d.y; let t = 99;
      if (dy < -0.02) t = Math.min(t, (0.02 - oy) / dy); if (dz < -0.02) t = Math.min(t, (T.ZB + 0.05 - oz) / dz); if (dx > 0.02) t = Math.min(t, (T.HX - 0.05) / dx); if (dx < -0.02) t = Math.min(t, (-T.HX + 0.05) / dx); if (dz > 0.02) t = Math.min(t, (5 - oz) / dz); if (dy > 0.02) t = Math.min(t, (5.4 - oy) / dy);
      pa[i * 3] = dx * t; pa[i * 3 + 1] = oy + dy * t; pa[i * 3 + 2] = oz + dz * t; }
    dotGeo.attributes.position.needsUpdate = true; dots.visible = true; dotMat.opacity = 0.72 * Mb.k; } else dots.visible = false;
  const dim = 1 - (1 - T.DIM) * Mb.k; stage.hemi.intensity = T.HEMI[2] * dim; stage.sun.intensity = T.SUN.power * (1 - (1 - T.DIM) * 0.6 * Mb.k); const gl = (0.9 + 0.1 * B.pulse) * (1 - 0.25 * Mb.k); glowMat.color.setScalar(gl); haloMat.opacity = (0.42 + 0.14 * B.pulse) * (1 - 0.3 * Mb.k);
  for (const l of lamps) { l.v += (-9 * l.a - 1.1 * l.v) * dt; l.a += l.v * dt * 0.05; l.a = clamp(l.a, -0.5, 0.5); l.o.rotation.x = l.a + 0.012 * Math.sin(R.clock * 1.3 + l.ph); }
  for (const l of lanterns) { l.v += (-9 * l.a - 0.9 * l.v) * dt; l.a += l.v * dt * 0.06; l.a = clamp(l.a, -0.6, 0.6); l.o.rotation.z = l.a + 0.02 * Math.sin(R.clock * 1.1 + l.ph); }
  // 등불 아래 떠다니는 먼지
  if ((R.dustIn = (R.dustIn ?? 0.5) - dt) <= 0) { R.dustIn = 0.5; const i = Math.floor(R.clock * 2) % 7; fx.spark(vA.set(-3 + i * 1.03, 1.2 + (i * 0.37) % 1.6, -1.6 + (i * 0.71) % 2.6), '#ffdf9a', 1, 0.3, 0.12, { up: true, life: [1.6, 2.6] }); }
  for (const m of band) m.update(dt);
}

/** 따라 하는 동물 하나의 매 장면. 손뼉과 춤을 저마다 늦게(자료 FOLLOW_LAG) 저마다의 솜씨로 따라 한다. */
function crewStep(f, dt) {
  const c = f.c, st = c.state, o = f.o; f.t += dt; let head = o.face, roll = 0, pitch = 0, dy = 0;
  if (f.freezeIn >= 0 && (f.freezeIn -= dt) < 0) f.frozen = true;
  if (f.calm > 0 && (f.calm -= dt) <= 0 && f.mode !== 'sleep' && !f.frozen) c.mood('idle');
  if (f.frozen) { st.heading += wrap(o.face - st.heading) * 0.5; return; }                          // 굳었다 — 몸을 돌리지 않는다(그 자세 그대로)
  // 손뼉 따라 하기
  if (f.clapIn >= 0 && (f.clapIn -= dt) < 0) followClap(f);
  if (f.r2In >= 0 && (f.r2In -= dt) < 0 && f.mode === 'idle') {                                    // 2판: 쿵 · 빙글 · 흔들기를 따라 한다(자는 돼지 · 넘어진 소는 못 따라 한다)
    if (f.r2What === 'stomp') { if (!st.air) c.hop(f === cow ? 0.14 : 0.24, 0.26); if (f === cow) { sfx.thud(1.1); stage.shake(0.025); } dust(vA.set(st.pos.x, st.y + 0.05, st.pos.z + 0.2), 4); c.flap(0.25); }
    else if (f.r2What === 'spin') { f.spin1 = 0; c.mood('joy'); f.calm = 1.1; }
    else { f.wave1 = T2.WAVE_SEC - 0.3; c.mood('joy'); f.calm = T2.WAVE_SEC; if (f === hen) c.flap(T2.WAVE_SEC - 0.4); }
  } else if (f.r2In < 0 && f.r2What && f.mode === 'sleep' && f.r2What === 'stomp') { c.squash(0.2); f.r2What = null; }
  let wav = 0; if (f.spin1 >= 0) { f.spin1 += dt; const u = Math.min(f.spin1 / T2.SPIN_SEC, 1); head = o.face + TAU * u * u * (3 - 2 * u); if (u >= 1) f.spin1 = -1; }
  if (f.wave1 > 0) { f.wave1 -= dt; wav = Math.min(1, f.wave1 / 0.2, (T2.WAVE_SEC - 0.3 - f.wave1) / 0.15); }
  // 춤 따라 하기
  if (f.danceIn >= 0 && (f.danceIn -= dt) < 0 && R.dancing && f.mode === 'idle') { f.dancing = true; f.t = 0; f.spin = 0; c.mood('joy'); }
  if (!R.dancing && R.mode !== 'stare' && f.dancing) { f.dancing = false; c.mood('idle'); }
  if (f === cow) {
    if (f.mode === 'down') {                                                                        // 엉덩방아: 뒤로 벌렁 → 쿵 → 다리를 버둥
      const k = clamp(f.t / T.COW_TIP, 0, 1), e = k * k; pitch = -0.46 * e; if (!f.hit && k >= 1) cowThud(); head = o.face + 0.35; if (f.hit) { roll = 0.07 * Math.sin(f.t * 7); if (Math.floor(f.t / 0.22) !== Math.floor((f.t - dt) / 0.22)) { const a = f.t * 5; fx.spark(headOf(f, vA).add(vB.set(0.3 * Math.cos(a), 0.05, 0.3 * Math.sin(a))), '#fff3a0', 1, 0.02, 0.15, { up: true, life: [0.35, 0.5] }); } if (f.t > 1 && Math.floor(f.t / 1.1) !== Math.floor((f.t - dt) / 1.1)) c.flap(0.3); }
      if (f.t > T.COW_DOWN) cowUp(false);
    } else if (f.mode === 'up') { head = o.face; if (f.t > 0.5) f.mode = 'idle'; }
    else if (f.dancing) {                                                                           // 빙글빙글 — 갈수록 비틀거린다
      if (R.by === 'kid') f.fallIn -= dt; const wob = clamp(1 - f.fallIn / T.COW_FALL, 0, 1); f.spin += dt * (2.6 + 2.2 * wob); head = o.face + f.spin; roll = 0.2 * wob * Math.sin(f.t * 6); if (!st.air && Math.floor(f.t / 0.52) !== Math.floor((f.t - dt) / 0.52)) { c.hop(0.1, 0.3); sfx.thud(0.5); }
      if (f.fallIn <= 0 && R.by === 'kid') cowFall();
    }
  } else if (f === hen) {
    if (f.dancing) { head = o.face + 0.75 * Math.sin(f.t * TAU / 1.04); if (!st.air && Math.floor(f.t / 0.52) !== Math.floor((f.t - dt) / 0.52)) { c.hop(0.32, 0.34); c.flap(0.3); } }
    f.eggCool -= dt;
    if (f.egg >= 0) { const t0 = f.egg; f.egg += dt; const at = k => t0 < T.EGG_AT[k] && f.egg >= T.EGG_AT[k];
      if (at(0)) c.lookAt(f.eggI.p); if (f.egg > T.EGG_AT[0] && f.egg < T.EGG_AT[2]) head = o.face + 0.75;
      if (at(1)) { seen.add('eggClap'); c.mood('wow'); c.hop(0.75, 0.45); c.flap(0.9); c.peep(0.5); cluck(true); flapSnd(); fx.spark(headOf(f, vA), '#ffffff', 8, 0.2, 1.3); }
      if (at(2)) { f.egg = -1; c.mood('idle'); c.lookAt(camera.position); } }
  } else {
    if (f.wake >= 0 && (f.wake -= dt) < 0 && f.mode === 'sleep') pigWake();
    if (f.mode === 'sleep') { roll = 0.2 + 0.03 * Math.sin(f.t * 1.6); if ((f.zzz -= dt) <= 0) { f.zzz = 1.7; fx.spark(headOf(f, vA).add(vB.set(0.12, -0.1, 0.1)), '#e6f4ff', 2, 0.04, 0.22, { up: true, life: [1.0, 1.5] }); } }
    else if (f.mode === 'wild') {                                                                   // 잠결에 제일 신나게: 눈을 감은 채 빙글빙글 폴짝폴짝
      if (f.t > 0.42) { if (st.mood !== 'sleep' && f.t < T.PIG_WILD) c.mood('sleep'); f.spin += dt * 7.5 * Math.sin(f.t * 1.9 + 0.6); head = o.face + f.spin; roll = 0.22 * Math.sin(f.t * 9); if (!st.air) { c.hop(0.4, 0.3); c.flap(0.3); if (Math.floor(f.t / 0.6) !== Math.floor((f.t - dt) / 0.6)) oink(1.2); } }
      if (!f.tangled && f.t >= T.TANGLE_AT) { f.tangled = true; if ((R.wakes - 1) % T.TANGLE_EVERY === 0) { if (R.dancing) endDance(false); if (brain.busy && !R.demo) brain.stop(); R.tangle = 0; gogo.act(has('tangleFall') ? 'tangleFall' : 'fall', { lock: true }); gogo.setMood('dizzy', 2.6); chirp('dizzy', C.voiceK()); }
        else { gogo.setMood('joy', 1.6); chirp('giggle', C.voiceK()); s.sizeV += 0.8; }                                  // 꼬여 눕는 것은 처음 한 번과 드물게만 — 나머지는 웃으며 구경한다
        seen.add('pigWake'); }
      if (f.t >= T.PIG_WILD) { f.mode = 'idle'; c.mood('joy'); f.calm = 1.5; f.awake = 0; oink(1); }
    } else { if (f.dancing) { f.spin += dt * 4.2; head = o.face + f.spin; if (!st.air) c.hop(0.3, 0.3); } f.awake += dt; if (f.awake > T.PIG_SLEEP && !R.dancing && R.mode === 'idle') { f.mode = 'sleep'; c.mood('sleep'); c.peep(0.8); f.zzz = 1; } }
  }
  st.heading += wrap(head - st.heading) * ease(f.dancing || f.mode === 'wild' || f.spin1 >= 0 ? 40 : f.mode === 'down' ? 16 : 7, dt);
  c.update(dt);
  if (wav > 0) { const a = c.parts.armL || c.parts.wingL, w = Math.sin(R.clock * 13); if (a) { if (c.parts.armL) a.rotation.set(-2.3 * wav, 0, (0.45 + 0.4 * w) * wav); else a.rotation.z += (0.9 + 0.5 * w) * wav; } roll += 0.07 * w * wav; }
  if (pitch && c.parts.head) c.parts.head.rotation.x += 0.55 * pitch / -0.46;
  if (pitch || roll) { c.root.rotation.x = pitch; c.root.rotation.z = roll; if (pitch) { c.root.position.y -= 0.05 * st.size * Math.sin(-pitch); const fl = c.parts.footL, fr = c.parts.footR, w = f.hit ? 0.35 * Math.sin(f.t * 13) : 0, up = -1.0 * Math.sin(-pitch) / 0.44; if (fl) { fl.rotation.x = up + w; fl.position.y += 0.05; fl.position.z += 0.05; } if (fr) { fr.rotation.x = up - w; fr.position.y += 0.05; fr.position.z += 0.05; } } } else { c.root.rotation.x = 0; c.root.rotation.z = 0; }
}
function followClap(f) {
  const c = f.c, kid = f.clapBy === 'kid';
  if (f === cow) { if (f.mode !== 'idle') return; if (!c.state.air) c.hop(0.13, 0.24); f.stompIn = 0.24; sfx.thud(1.1); stage.shake(0.025); dust(vA.set(c.state.pos.x, 0.05, c.state.pos.z + 0.2), 5); for (const l of lanterns) l.v += 0.8; }      // 발굽으로 쿵
  else if (f === hen) { c.flap(0.45); if (!c.state.air) c.hop(0.2, 0.26); flapSnd(); if (kid && f.egg < 0 && f.eggCool <= 0) layEgg(); }                                                                                   // 날개로 파닥
  else if (f.mode === 'sleep') { c.squash(0.16); c.flap(0.25); oink(0.8); }                                                                                                                                              // 자면서 귀만 움찔
  else if (f.mode === 'idle') { c.squash(0.14); c.flap(0.3); clapSnd(1.4, 0.5); if (!c.state.air) c.hop(0.16, 0.22); }
}

// ── 고고가 스스로 하는 일(끊겨도 되는 것만 — 상태는 step 이 읽는 값)
function helpCow() {
  R.away = true; brain.run(async tok => {
    const cx = cow.c.state.pos.x, cz = cow.c.state.pos.z; gogo.setMood('fluster', 1); chirp('oops', C.voiceK());
    await brain.walk(tok, cx + 0.95, cz + 0.55); await brain.face(tok, Math.atan2(cx - s.pos.x, cz - s.pos.z));
    if (cow.mode === 'down') { gogo.act(has('helpUp') ? 'helpUp' : 'pat'); await brain.wait(tok, has('helpUp') ? (info('helpUp').up ?? 0.9) : 0.6); cowUp(true); seen.add('helpUp'); gogo.setMood('joy', 1.2); chirp('joy', C.voiceK()); await brain.wait(tok, 0.7); }
    await brain.walk(tok, T.HOME[0], T.HOME[1]); await brain.face(tok, 0); R.away = false; R.idle = 0;
  });
}
function goHome() { R.away = true; brain.run(async tok => { await brain.walk(tok, T.HOME[0], T.HOME[1]); await brain.face(tok, 0); R.away = false; }); }
/** 가만두면 혼자 스텝을 연습하다 들킨 듯 멈춘다(낱말 없음). */
function practice() {
  R.idle = 0; brain.run(async tok => {
    await brain.face(tok, 1.25); R.sneak = 1; gogo.act(has('hopDance') ? 'hopDance' : 'hopFeet'); await brain.wait(tok, 1.7); R.sneak = 0; s.act = null;
    gogo.lookAt(camera.position); gogo.act('surprise'); gogo.setMood('fluster', 1.3); chirp('oops', C.voiceK()); await brain.wait(tok, 1.0); await brain.face(tok, 0); gogo.setMood('smile', 1); R.idle = 0;
  });
}

// ───────────────────────── 손 ─────────────────────────
const px = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), floorP = new THREE.Plane(V(0, 1, 0), 0), boardP = new THREE.Plane(V(0, 1, 0), -T2.BOARD_H);
function onDown(e) {
  const p = { x: e.clientX, y: e.clientY }, unit = px(stage.screenOf(vA.set(0, 0, s.pos.z)), stage.screenOf(vB.set(1, 0, s.pos.z))); R.holdFloor = false;
  if (N) {                                                                                                                             // 2판: 북 → 쿵 · 리본 → 흔들기 · 발밑의 둥근 발판 → 빙글
    if (px(p, stage.screenOf(drumAt(vA))) < T2.DRUM_R * 1.1 * unit) { kidStomp(); C.act(); return; }
    if (px(p, stage.screenOf(ribbonAt(vA))) < 0.36 * unit || px(p, stage.screenOf(vA.set(T2.STAND[0], 0.14, T2.STAND[1]))) < 0.26 * unit || (!N.hold && px(p, stage.screenOf(N.pts[5])) < 0.24 * unit)) { kidWave(); C.act(); return; }
    const b = stage.worldOn(boardP, p.x, p.y, vA); if (b && Math.hypot(b.x - T.HOME[0], b.z - T.HOME[1]) < T2.BOARD_R && p.y > stage.screenOf(vB.set(s.pos.x, s.y + 0.16 * s.size, s.pos.z)).y) { kidSpin(); C.act(); return; }
  }
  if (px(p, stage.screenOf(gogoMid())) < 0.66 * s.size * unit) { kidClap(); C.act(); return; }                                         // 고고(의 손) → 손뼉
  for (const f of crew) { const c = f.c, u = px(stage.screenOf(vA.set(0, 0, c.state.pos.z)), stage.screenOf(vB.set(1, 0, c.state.pos.z)));
    if (px(p, stage.screenOf(vA.set(c.state.pos.x, c.state.y + 0.36 * c.state.size, c.state.pos.z))) < 0.4 * c.state.size * u) { R.idle = 0; poke(f); return; } }
  for (let i = 0; i < band.length; i++) { const m = band[i], u = unit * 0.75; if (px(p, stage.screenOf(vA.set(m.state.pos.x, T.LOFT + 0.4, m.state.pos.z))) < 0.5 * u) { R.idle = 0; m.state.sizeV += 2; m.act(i === 0 ? 'drumHit' : 'cheer'); const f = hz(TUNE[(B.i + i * 2) % TUNE.length][0] || 71); tone(f, f, 0.25, { type: 'triangle', g: 0.08 }); if (i === 0) sfx.thud(0.6); return; } }
  if (Mb.k > 0.5 && px(p, stage.screenOf(ballG.position)) < 0.6 * unit) { R.idle = 0; Mb.w = 7; sfx.clink(); fx.spark(ballG.position, '#ffffff', 10, 0.3, 1.5); return; }
  if (px(p, stage.screenOf(vA.set(T.STACK[0], 0.7 * T.STACK_K, T.STACK[1]))) < 0.75 * unit * 0.75 && Hs.pop < 0) { R.idle = 0; Hs.sqV += 3.5; straw(vA.set(T.STACK[0], 1.0, T.STACK[1]), 6, 0.9); hiss(0.12, { g: 0.06, f: 1600, q: 0.6 }); return; }
  const w = stage.worldOn(floorP, p.x, p.y, vA);
  if (w && Math.abs(w.x) < T.HX && w.z > T.ZB && w.z < 9) { fx.spark(vB.copy(w).setY(0.05), '#fff3b0', 5, 0.1, 0.7); R.holdFloor = true; kidDance(); C.act(); return; }      // 마루 → 춤
  R.idle = 0; chirp('hm', C.voiceK()); for (const l of [...lamps, ...lanterns]) l.v += 1.2;                                               // 벽 · 지붕 → 등불이 살짝 흔들린다
}
function onUp() { R.holdFloor = false; }
/** 동물을 만졌다 — 낱말 없이 소리와 몸짓만. */
function poke(f) {
  const c = f.c; if (f.frozen) return;
  if (f === cow) { if (f.mode === 'down') { cowUp(true); return; } if (!c.state.air) c.hop(0.14, 0.26); c.peep(0.5); c.flap(0.4); moo(); }
  else if (f === hen) { if (!c.state.air) c.hop(0.3, 0.3); c.flap(0.5); c.peep(0.3); cluck(false); }
  else { c.squash(0.3); c.flap(0.4); oink(f.mode === 'sleep' ? 0.7 : 1.1); if (f.mode !== 'sleep' && !c.state.air) c.hop(0.25, 0.28); }
}

// ───────────────────────── 첫 손길 ─────────────────────────
const F = { ok: false };
const first = {
  /** 고고가 손뼉을 친다 "Clap!" → 동물들이 따라 친다 → 빙글 돈다 "Dance!" → 모두 따라 춘다 → 두 손을 내민다. (홀수 번째는 춤부터) */
  show(n) {
    F.ok = false; if (R.quiet) { F.ok = true; return; }
    if (N && n % 4 !== 3) {                                          // 2판: 첫 해 보이기는 새 것 — 쿵 → 리본 / 빙글 → 쿵 / 리본 → 빙글 (넷째마다 1판의 손뼉 · 춤)
      const seq = [['stomp', 'wave'], ['spin', 'stomp'], ['wave', 'spin']][n % 4], run = { stomp: () => stomp('demo'), spin: () => spinOnce('demo'), wave: () => wave('demo') }, len = { stomp: 0.95, spin: 1.05, wave: T2.WAVE_SEC + 0.25 };
      brain.run(async tok => { R.demo = true; R.idle = 0; run[seq[0]](); await brain.wait(tok, 0.4); F.ok = true; await brain.wait(tok, len[seq[0]] - 0.4); run[seq[1]](); await brain.wait(tok, len[seq[1]]); R.demo = false; gogo.lookAt(camera.position); await brain.wait(tok, 0.3); });
      return;
    }
    if (N) n = n >> 2;
    brain.run(async tok => {
      R.demo = true; R.idle = 0;
      const doClap = async () => { clap('demo'); await brain.wait(tok, 0.3); }, doDance = async () => { R.moveI = 0; dance('demo', 1.55); await brain.wait(tok, 0.3); };
      if (n % 2 === 0) { await doClap(); F.ok = true; await brain.wait(tok, 0.75); await doDance(); await brain.until(tok, () => !R.dancing, 3); }
      else { await doDance(); F.ok = true; await brain.until(tok, () => !R.dancing, 3); await brain.wait(tok, 0.35); await doClap(); await brain.wait(tok, 0.5); }
      R.demo = false; gogo.lookAt(camera.position); await brain.wait(tok, 0.4);
    });
  },
  ready: () => F.ok,
  /** 빛 고리: 고고의 손. 손뼉은 쳐 봤는데 춤을 아직 안 춰 봤으면 발밑 마루로 옮겨 간다. */
  ring: () => { const k = N && ['stomp', 'wave', 'spin'].find(x => !N.used[x]); F.new = !!k; return R.away || R.tangle >= 0 || R.dancing || R.mode === 'stare' ? null : k ? NEW[k](vC) : R.kidClaps > 0 && R.kidDances === 0 ? floorSpot(vC) : handSpot(vC); },
  r: () => F.new ? T2.RING_R : T.RING_R * s.size,
};

// ───────────────────────── 다음 묶음이 쓸 부탁의 상태 ─────────────────────────
const askSt = {
  read: k => k === 'did' ? R.did : undefined,                        // 가장 최근에 아이가 한 일('clap' | 'dance' | '' — DID_SEC 뒤에 비워진다)
  at: (name, out) => N && name === 'drum' ? drumAt(out) : N && name === 'ribbon' ? ribbonAt(out) : N && name === 'board' ? boardAt(out) : handSpot(out),      // 1판 부탁의 thing 은 늘 고고 · 2판은 북 · 리본 · 발판
  mime: (word, on) => { R.mime = on ? word : null; },                // 고고가 그 낱말을 몸으로 흉내(clap = 두 손을 내밀어 마주칠 듯 · dance = 몸을 흔든다)
  self: a => { const w = a.words[0]; if (R.demo) { brain.stop(); R.demo = false; } if (w === 'clap') clap('self'); else if (N && w === 'stomp') stomp('self'); else if (N && w === 'spin') spinOnce('self'); else if (N && w === 'wave') wave('self'); else dance('self'); seen.add('self'); },
};

// ───────────────────────── 자동 확인 ─────────────────────────
/** 2판의 새 부탁 — 문장은 자료(r2.asks)에서, 들어준 것으로 보는 것은 「방금 아이가 한 일」. */
const asks2 = N ? [['stomp', 'drum'], ['spin', 'board'], ['wave', 'ribbon']].map(([w, thing]) => ({ say: C.R2.asks.find(q => q.toLowerCase().startsWith(w)), thing, want: 'did=' + w, words: [w] })).filter(a => a.say) : null;
function tidy() { R.quiet = true; if (R.demo) { brain.stop(); R.demo = false; if (R.dancing) endDance(false); } R.idle = 0; }
const auto = {
  /** 손뼉 한 번(진짜 누르기와 같은 길) — 이어 쓰면 CLAP_GAP 마다 하나씩 빠르게 친다. */
  clap: async (a, b, tick) => { tidy(); kidClap(); C.act(); for (let i = 0; i < Math.ceil(D.CLAP_GAP * 60) + 1; i++) await tick(); },
  /** dance:초 — 그만큼 마루를 이어 누른다(0.5초마다). */
  /** drag:가로0:세로0:가로1:세로1(화면의 0~1) — 진짜 손가락처럼 눌러서 끌다 놓는다(끊김 검사). */
  drag: async (a, b, tick, c, d) => { const ev = (n, x, y) => C.canvas.dispatchEvent(new PointerEvent(n, { clientX: x * innerWidth, clientY: y * innerHeight, pointerId: 1, bubbles: true })); ev('pointerdown', +a, +b); for (let i = 1; i <= 24; i++) { ev('pointermove', +a + (+c - +a) * i / 24, +b + (+d - +b) * i / 24); await tick(); } ev('pointerup', +c, +d); },
  stomp: async (a, b, tick) => { tidy(); if (!N) { C.errors.push('stomp: 2판이 아니다'); return; } kidStomp(); C.act(); for (let i = 0; i < 20; i++) await tick(); },
  spin: async (a, b, tick) => { tidy(); if (!N) { C.errors.push('spin: 2판이 아니다'); return; } kidSpin(); C.act(); await tick(); },
  wave: async (a, b, tick) => { tidy(); if (!N) { C.errors.push('wave: 2판이 아니다'); return; } kidWave(); C.act(); await tick(); },
  dance: async (a, b, tick) => { tidy(); const n = Math.round((+a || 1) * 60); for (let i = 0; i < n; i++) { if (i % 30 === 0) { kidDance(); C.act(); } await tick(); } },
};
const play = { first, step, onDown, onUp, askSt, auto, ...(asks2 ? { asks2 } : {}),
  after(dt) {
    const t = R.clock; if (N) ribbonAfter(dt || 1 / 60);
    if (R.offer > 0.05 && R.clapT < 0) { const a = 14 * Math.sin(t * 6.5) * R.offer; gogo.nudge('fore_L', 0, 0, a); gogo.nudge('fore_R', 0, 0, a); gogo.nudge('hand_L', a * 0.8); gogo.nudge('hand_R', -a * 0.8); }      // 두 손을 내밀고 흔든다
    if (R.mime === 'clap' && R.clapT < 0) { const k = 0.5 + 0.5 * Math.sin(t * 5); gogo.nudge('arm_L', 0, -34 * k); gogo.nudge('arm_R', 0, 34 * k); }                                                                 // 마주칠 듯 말 듯
    if (R.clapT >= 0 && !has('clap')) { const hit = clapHitAt(), k = R.clapT < hit ? R.clapT / hit : Math.max(0, 1 - (R.clapT - hit) / (T.CLAP_DUR - hit)); for (const [n, sd] of [['L', 1], ['R', -1]]) { gogo.nudge('arm_' + n, -52, -sd * (48 * k - 8), sd * 10); gogo.nudge('fore_' + n, -24, -sd * 24 * k); } }
    if (R.ant > 0.02) { const a = 26 * R.ant * Math.sin(t * 34); for (const n of ['L', 'R']) { gogo.nudge('ant1_' + n, a, 0, n === 'L' ? a * 0.4 : -a * 0.4); gogo.nudge('ant2_' + n, a * 1.3); } R.ant *= 0.93; }                 // 손뼉을 치면 더듬이가 통통 튄다
    if (R.brow > 0.02 && R.mode === 'stare') { gogo.turn('lidU_L', gogo.face.lidU - 30); gogo.turn('lidU_R', gogo.face.lidU + 34); gogo.nudge('head', 0, 0, 7); }                                                         // 한쪽 눈썹을 올린다
  },
  spots: { gogo: () => gogoMid(V()), hands: () => handSpot(V()), floor: () => floorSpot(V()), cow: () => V(cow.c.state.pos.x, 0.36 * cow.c.state.size, cow.c.state.pos.z), chicken: () => V(hen.c.state.pos.x, hen.o.y + 0.36 * hen.c.state.size, hen.c.state.pos.z),
    pig: () => V(pig.c.state.pos.x, 0.36 * pig.c.state.size, pig.c.state.pos.z), stack: () => V(T.STACK[0], 0.7 * T.STACK_K, T.STACK[1]), band: () => V(band[0].state.pos.x, T.LOFT + 0.4, band[0].state.pos.z), ball: () => ballG.position.clone(), wall: () => V(-3.6, 3.2, T.ZB), ...(N ? { drum: () => drumAt(V()), ribbon: () => ribbonAt(V()), board: () => boardAt(V()) } : {}) },
  summary: () => ({ did: R.did, mode: R.mode, dancing: R.dancing ? R.move : '', danceT: +R.danceT.toFixed(1), claps: R.kidClaps, dances: R.kidDances, cow: cow.mode, pig: pig.mode, eggs: Math.min(eggN, T.EGG_MAX), ball: Mb.on ? 1 : 0, hay: Hs.pop >= 0 ? 'pop' : 'ok',
    music: B.mode, beat: +B.beat.toFixed(1), notes: B.notes, critters: crew.map(f => f.kind + (f.c.ready ? '' : '?')).join(' '),
    ...(N ? { r2: { arrived: ['board', 'drum', 'ribbon'], used: { ...N.used }, hold: N.hold ? 1 : 0 } } : {}) }),
};
C.start(play);
