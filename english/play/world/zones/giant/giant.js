/* 영어 원더랜드 · 음악 광장 M2 「쉿! 거인이 자요」(Loud · Quiet) — 큰 소리 · 작은 소리 내기(묶음 7-2).
 * 별이 뜬 한밤, 언덕에 산만 한 거인이 누워 코를 골며 잔다. 고고는 그 배 위에 서서 숨결을 따라 오르내린다. 배 위에 큰 나팔(거인 귀 쪽)과 작은 종, 언덕 앞에 큰 북과 풀피리.
 * 큰 나팔(큰 북)을 누르면 큰 소리 → "Loud!" — 거인이 통째로 움찔하고 땅이 흔들리고 눈꺼풀이 조금 열린다. 작은 종(풀피리)을 누르면 작은 소리 → "Quiet!" — 거인이 웃으며 더 깊이 잠든다.
 * 낱말 · 수치 · 발견 거리는 자료(data/zones.js 의 acts.M2)에서만 온다.
 *
 * 거인의 속(자료 T): 큰 소리마다 stir 가 STIR_STEP 씩 오르고(눈꺼풀이 그만큼 열린다) WAKE_AT 이면 깬다. 큰 소리가 STIR_BACK 초 없으면 하나씩 내려간다.
 *   작은 소리마다 stir 가 CALM_STEP 내려가고 calm(이어 낸 작은 소리)이 오른다 — 코 방울이 그만큼 커지고, DEEP_AT 이면 둥실 뜬다. 큰 소리 하나에 calm 은 0.
 *   깬 거인: 하품 바람에 고고와 악기가 날아갔다가 손바닥에 받는다("Hello!") → 깨어 있는 동안 큰 소리는 같이 논다(산을 북처럼) · 작은 소리 LULL 번이나 AWAKE_FOR 초 뒤 다시 잠든다.
 * 고고가 해 보일 때(첫 손길)의 소리는 거인을 움찔 · 방긋하게만 한다(stir · calm 은 아이의 소리만 센다 — 해 보이기가 되풀이돼도 거인이 깨지 않는다).
 * 끊겨도 막다른 상태가 없게: 깨는 차례(WK) · 배꼽에 빠진 차례(NV) · 둥실(FL) · 산 두드리기(BD) · 발가락(TT) · 새(BR)는 전부 step 이 읽는 때(초)로 흐른다. 고고의 일(brain.run)은 표정 · 몸짓만 맡는다.
 *
 * 확인: ?auto=enter,step:4 · …,tapRing,step:3 · ?nofirst&auto=press:horn,step:3,press:bell,step:3(누르기만으로 Loud → Quiet)
 *   loud · quiet(큰 나팔 · 작은 종을 한 번 누르고 0.45초 — 진짜 누르기와 같은 press()) · tap:nest(둥지를 진짜 손가락 길로 누른다) · tap:가로:세로 · drag:가로:세로:가로:세로(끌다 놓기) · 발견 거리는 자료의 auto 그대로.
 * 다음 묶음(부탁)이 쓸 것: play.askSt = { read('sound' | 'giant.stir' | 'giant.awake'), at(물건, out), mime(낱말, 켬?), self(부탁) }. sound = 아이가 방금 낸 소리('loud' | 'quiet' — SOUND_KEEP 초 뒤 '').
 * 2판(학습설계 v1 — 판이 2 일 때만 · 1판은 그대로): 하늘이 밤에서 새벽으로 천천히 밝아 온다. 거인 머리 뒤로 해가 빼꼼 올라와 있다(assets/giant_r2.glb — 2판에만 받는다).
 *   해를 누르면 해가 솟고 햇살이 얼굴에 닿아 거인이 눈을 뜬다 → "Wake!" (큰 소리 셋으로 깨워도 눈 뜨는 순간에 같은 낱말) · 달을 누르면 밤으로 돌아가 거인이 깊이 잠들어 둥실 뜬다 → "Sleep!" (작은 소리 여섯도 같다).
 *   새 부탁(자료 R2.asks): "Sleep!"(달) · "Wake!"(해) — 들어준 것 = did(아이가 방금 재웠다 · 깨웠다). 해 보이기는 해(짝수 번째) · 달(홀수 번째)이고 고고의 해 보이기는 거인을 잠깐만 건드린다(눈 번쩍 → 도로 잠 / 살짝 둥실 → 도로 내려옴).
 *   확인: ?round=2&auto=enter,step:4 · …,tapRing,step:3 · ?round=2&nofirst&auto=press:sun,step:3 · press:moon,step:3 · acts:4,ask:4,step:1,press:moon,step:3 · acts:4,ask:5,step:1,press:sun,step:3
 * 소리는 전부 합성 · 임시(engine/sound.js 의 tone · hiss). 거인은 뼈대가 없다 — tools/make_giant.py 가 빚은 덩어리를 여기서 움직인다. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createAct } from '../../engine/act.js?v=81';
import { FACE } from '../../engine/actor.js';      // 껍데기(act.js)가 읽은 것과 같은 파일이어야 표정표를 나눠 쓴다(주소 꼬리 없이)
import { tone, hiss } from '../../engine/sound.js';
import { clamp } from '../../engine/stage.js';

// ───────────────────────── 수치(자료에 없는 것: 구도 · 자리 · 연출의 때) ─────────────────────────
const T = {
  CAM: { AIM: [0.12, 1.65, 0], TILT: 9, FOV: 30, HALF_W: 5.4, MIN_DIST: 12.8 },
  SKY: ['#0f0e34', '#3d3470', '#8d77b8'],                                                 // 한밤(가운데가 자료의 look #3d3470)
  HEMI: ['#9d9af0', '#2c2860', 0.78], ENV: 0.22, SUN: { color: '#ffe9d0', power: 2.7, pos: [-5, 9.5, 8], box: [-9, 9, 9, -9] }, EXPOSURE: 1.02,      // 달빛(따뜻하게 — 거인의 살빛이 죽지 않게)
  // 거인(tools/make_giant.py 와 같다)
  BODY: { c: [0.35, 1.05, -0.3], r: [2.55, 1.5, 1.65] }, CHEST: { c: [-1.75, 1.05, -0.3], r: [1.35, 1.25, 1.45] },
  HEAD: { c: [-3.45, 2.05, -0.1], rot: [-0.1, 0.3, 0.6], R: 1.4 },                        // 머리 가운데 · 누운 기울기(끄덕 · 돌림 · 갸웃 — 라디안)
  NOSTRIL: [0.3, -0.12, 1.56], MOUTH: [0, -0.62, 1.27], NEST: [0.1, 1.33, 0.2],          // 콧구멍 · 입(머리 기준) · 둥지(머리 가운데에서 — 세계 방향)
  LID_OPEN: 1.5, LID: [[0.3, 0], [0.47, 0.33]],                                          // 눈꺼풀이 다 떠진 각 · stir 1 · 2 일 때 두 눈이 떠진 정도(위쪽 눈, 아래쪽 눈)
  FEET: [[4.3, 0, 0.9], [4.3, 0, -1.15]], FOOT_YAW: -0.4,
  SHOULDER: [-1.75, 0.95, 1.05], ELBOW: [1.5, 1.0, -1.75], ARM_L: 2.6,                    // 앞 팔의 어깨 · 뒤 팔이 몸 뒤에서 나오는 곳
  NEAR: { rest: [0.35, 0.3, 2.25], yaw: -0.2, catch: [0.5, 3.0, 1.3] },                   // 앞 손: 풀밭에 놓인 자리 · 고고를 받는 자리
  FAR: { rest: [2.2, -0.75], yaw: -1.35, drum: [2.6, 3.5, -2.85], drumYaw: -0.12 },        // 뒤 손: 배 위(x, z) · 산꼭대기를 두드리는 자리
  MOUNT: [3.3, 0, -3.1],
  // 배 위의 자리(x, z)
  HOME: [0.45, 0.05], HORN: [-0.5, 0.2], HORN_SC: 1.12, BELL_SC: 1.2, BELL: [1.45, 0.3], NAVEL: [0.8, 0.85], NAVEL_SINK: 0.46, FACE_GIANT: -0.7, POKE_AT: [-1.5, 0.5],
  DRUM: [2.35, 2.55], PIPE: [-1.55, 2.75], COTTAGE: [-2.9, 3.5],
  BOUNDS: { X: 1.9, Z0: -0.5, Z1: 0.9 },
  PINES: [[-4.7, 3.7, 1.0], [-3.9, 4.4, 0.8], [-4.4, 2.6, 0.7], [-0.3, 4.5, 0.75], [1.2, 3.9, 1.0], [3.6, 3.3, 0.9], [4.7, 1.9, 1.1], [5.6, -0.2, 1.0], [5.9, -1.9, 1.3], [-5.6, 1.6, 1.0], [-6.0, -1.4, 1.3], [-5.2, -2.6, 1.1], [6.6, 1.2, 0.8],
    [-3.5, 6.4, 1.3], [2.8, 7.0, 1.5], [-0.6, 8.2, 1.6], [4.8, 5.8, 1.2], [-5.6, 5.4, 1.2], [1.0, 10, 1.8], [-3, 10.5, 1.9], [5, 9.4, 1.7]],      // 뒤 여덟은 세로 화면의 앞 비탈
  // 숨
  BREATH: 3.6, BREATH_DEEP: 5.2, BREATH_AWAKE: 2.4, AMP: 0.06, AMP_DEEP: 0.085, AMP_AWAKE: 0.022,
  // 소리 · 거인의 속
  SOUND_KEEP: 2.0,                                   // 아이가 낸 소리를 「방금」으로 치는 시간(askSt.read('sound'))
  ALT_WIN: 6, ALT_AT: 3,                             // 큰 · 작은 소리를 번갈아 낸 것으로 치는 사이(초) · 이만큼 바뀌면 발가락이 박자를 탄다
  BUB_R0: 0.26, BUB_STEP: 0.13, BUB_BIG: 3, BUB_BALLOON: 0.5, BUB_GROW: 0.4,              // 코 방울: 처음 크기 · calm 하나에 커지는 만큼 · 「크다」고 보는 calm · 둥실 떴을 때 더 · 터진 뒤 다시 부푸는 빠르기(1/초)
  LULL: 2, AWAKE_FOR: 16,                            // 깬 거인이 다시 잠드는 작은 소리 수 · 큰 소리 없이 깨어 있는 시간
  FLOAT_H: 0.6, FLOAT_VIEW: { AIM: [0.12, 2.1, 0], HALF_W: 6.2 }, FLOAT_FOR: 12,      // 둥실 뜨는 높이 · 그때의 구도 · 작은 소리 없이 떠 있는 시간
  BAND_FOR: 3.4, TOE_FOR: 4.5, BIRDS_FOR: 3.8,
  WAKE: { INHALE: 0.45, BLOW: 1.3, CATCH: 2.7, LAND: 3.4, HELLO: 3.85, DOWN: 5.2, END: 5.9 },      // 깨는 차례(초): 눈 번쩍 → 들이쉼 → 하품 바람 → 손바닥 → 내려앉음 → 인사 → 배 위로
  AWAY: { gogo: [4.4, 6.3, 0.6], horn: [5.8, 4.6, -1.5], bell: [4.6, 5.6, -1.0] },        // 하품 바람에 날아가는 곳(제자리에서 더해지는 만큼 — 고고는 세계 자리)
  NAVEL_ROLL: 0.8, NAVEL_OUT: 2.9,                   // 배꼽까지 구르는 시간 · 빠져나오는 때
  BACK_V: 0.26,                                      // 까치발 뒷걸음의 빠르기(동작 클립의 보폭에 맞춘다)
  IDLE_POKE: 9,                                      // 가만두면 고고가 코 방울을 건드려 보기까지(초)
  AUTO_GAP: 27,                                      // 확인용 loud · quiet 뒤에 흘리는 장면 수(0.45초)
  PICK: { horn: 0.85, bell: 0.52, drum: 0.85, pipe: 0.5, nest: 0.55, gogo: 0.48 },
  // 2판(새벽): 처음 밝기 · 밤에서 아침까지 저절로 밝아 오는 시간(초) · 해의 자리(먼 하늘 — 거인 머리 뒤에서 솟는다)와 높이(밤 → 아침) · 달의 자리 · 누르는 범위 · 빛 고리 · 햇살이 얼굴에 닿기까지 · 해 보이기의 길이와 그때 해가 더 솟는 만큼 · 거인이 살짝 뜨는 만큼
  R2: { DAWN0: 0.3, DAWN_SEC: 60, SUN_X: -7.0, SUN_Z: -24.5, SUN_Y: [1.3, 5.4], MOON: [8.6, 6.6, -24], SUN_PICK: 2.3, MOON_PICK: 2.1, RING_R: 2.0, BEAM: 0.35, DEMO_SEC: 1.5, DEMO_RISE: 2.0, DEMO_LIFT: 0.3, WAKE_SAY: 0.9,
    THING: { sleep: 'moon', wake: 'sun' },                                               // 새 낱말 → 그 부탁의 물건
    SKY: [[0, ['#0f0e34', '#3d3470', '#8d77b8']], [0.3, ['#1d1c58', '#a8588e', '#ffb48a']], [0.65, ['#4a5fb0', '#f29a8e', '#ffd9a0']], [1, ['#5fb0ea', '#bfe6f5', '#fff0cc']]],      // 밝기마다의 하늘(위 · 가운데 · 아래)
    HEMI: ['#dcebff', '#8a9a78', 1.12], SUN: 3.0, ENV: 0.4 },                             // 아침의 빛
};
// 졸린 얼굴 · 하품(표정표에 없으면 여기서 더한다 — 음악 광장 M1 과 같은 값)
FACE.sleepy = FACE.sleepy || { eye: 0.96, lidU: 50, lidD: 16, pupil: 1.0, swirl: 0, mouth: { smile: 0.35 } };
FACE.yawn = FACE.yawn || { eye: 0.9, lidU: 84, lidD: 50, pupil: 0.9, swirl: 0, mouth: { open: 1 } };

const C = await createAct('M2', { cam: T.CAM, sky: T.SKY, hemi: T.HEMI, sun: T.SUN, exposure: T.EXPOSURE, home: [T.HOME[0], T.HOME[1], 0], bounds: T.BOUNDS, game: 'music-loud-quiet', sparks: 320 });
const { scene, camera, stage, gogo, s, brain, fx, seen, first } = C, D = C.T;
const v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), v5 = new THREE.Vector3(), v6 = new THREE.Vector3(), q1 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
const lerp = (a, b, k) => a + (b - a) * k, sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, toward = (k, dt) => 1 - Math.exp(-k * dt);
scene.fog = new THREE.Fog(T.SKY[1], 26, 74); scene.environmentIntensity = T.ENV;

// ───────────────────────── 모형 ─────────────────────────
const gl = await new GLTFLoader().loadAsync(new URL('../../assets/giant.glb?v=1', import.meta.url).href);
const part = {}; gl.scene.updateMatrixWorld(true); gl.scene.traverse(o => { if (o.isMesh) part[o.name] = o; });
const flatMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false, side: THREE.DoubleSide });
for (const k in part) { const o = part[k]; o.castShadow = /^(gBody|gHead|gLegs|gFoot|gPalm|gArm|horn|bellPost|bell|drum|pipe)$/.test(k); o.receiveShadow = /^(hill|gBody|gLegs|gHead)$/.test(k); }
for (const k of ['ridge', 'moon', 'cottageWin']) part[k].material = flatMat;
scene.add(part.hill, part.ridge, part.moon);
const hillY = r => { const P = [[0, 0], [5, 0], [6.6, -0.08], [8.2, -0.45], [9.8, -1.2], [11.6, -2.6]]; for (let i = 1; i < P.length; i++) if (r <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (r - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return -2.6; };
const onHill = (o, x, z, sc = 1, ry = 0) => { o.position.set(x, hillY(Math.hypot(x, z + 0.5)), z); o.scale.setScalar(sc); o.rotation.y = ry; scene.add(o); return o; };
// 거인: 몸통(숨) · 다리 · 발(발가락 셋) · 머리(눈꺼풀 · 눈동자 · 입) · 손 둘(손가락 셋 + 엄지) · 팔 둘
const giant = new THREE.Group(); scene.add(giant);
const body = part.gBody; body.position.set(...T.BODY.c); giant.add(body, part.gLegs);
const head = new THREE.Group(); head.rotation.order = 'ZYX'; head.position.set(...T.HEAD.c); head.rotation.set(...T.HEAD.rot); giant.add(head);
head.add(part.gHead, part.gLidL, part.gLidR, part.gPupilL, part.gPupilR, part.gMouth, part.gSmile);
const lids = [part.gLidR, part.gLidL], pupils = [part.gPupilR, part.gPupilL], mouth = part.gMouth, smile = part.gSmile;      // 0 = 누웠을 때 위쪽 눈(먼저 떠진다)
const feet = T.FEET.map((p, i) => { const g = new THREE.Group(); g.position.set(...p); g.rotation.y = T.FOOT_YAW; g.add(i ? part.gFoot.clone() : part.gFoot);
  const toes = [-1, 0, 1].map(k => { const t = k < 0 ? part.gToe : part.gToe.clone(); t.position.set(0.02, 1.7 - Math.abs(k) * 0.13, k * 0.42); g.add(t); return t; }); giant.add(g); return { g, toes, a: 0, v: 0 }; });
function mkHand() {
  const g = new THREE.Group(); g.rotation.order = 'YXZ'; g.add(part.gPalm.clone());
  const fingers = [-1, 0, 1, 2].map(k => { const f = part.gFinger.clone(); f.rotation.order = 'YZX'; if (k < 2) { f.position.set(0.5, 0, k * 0.36); f.userData.yaw = -k * 0.26; } else { f.position.set(-0.08, 0, 0.46); f.userData.yaw = -1.2; } g.add(f); return f; });
  giant.add(g); return { g, fingers, pos: new THREE.Vector3(), to: new THREE.Vector3(), v: new THREE.Vector3(), yaw: 0, yawTo: 0, flip: 0, flipTo: 0, curl: 0.3, tap: [0, 0, 0, 0], tapV: [0, 0, 0, 0] };
}
const near = mkHand(), far = mkHand(), arms = [part.gArm, part.gArm.clone()]; giant.add(...arms);
near.pos.set(...T.NEAR.rest); near.to.copy(near.pos); near.yaw = near.yawTo = T.NEAR.yaw; far.yaw = far.yawTo = T.FAR.yaw;
// 둥지와 아기 새 셋(머리의 맨 위 — 머리를 따라 움직이되 바로 서 있다)
const nestG = new THREE.Group(); nestG.add(part.nest); head.add(nestG); head.updateMatrixWorld(true);
nestG.position.copy(head.worldToLocal(v3.set(...T.HEAD.c).add(v4.set(...T.NEST)))); nestG.quaternion.copy(head.quaternion).invert();
const birds = [-1, 0, 1].map(k => { const b = k < 0 ? part.bird : part.bird.clone(); b.position.set(k * 0.2, 0.1, 0.06 - Math.abs(k) * 0.08); b.rotation.y = k * 0.5; nestG.add(b); return b; });
// 장소: 두드리는 산 · 꼬마 나무 · 꼬마 집(큰 소리에 불이 켜진다) · 별 · 달무리
const mount = onHill(part.mount, T.MOUNT[0], T.MOUNT[2]);
const pines = T.PINES.map(([x, z, sc], i) => ({ o: onHill(i ? part.pine.clone() : part.pine, x, z, sc), sc, a: 0, v: 0 }));
const cottage = onHill(part.cottage, T.COTTAGE[0], T.COTTAGE[1], 1, 0.35); cottage.add(part.cottageWin); part.cottageWin.visible = false;
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,250,225,1)'); g.addColorStop(0.3, 'rgba(255,240,190,.5)'); g.addColorStop(1, 'rgba(255,230,170,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const stars = [0, 1].map(n => { const p = [], rnd = (() => { let x = 11 + n * 97; return () => (x = (x * 16807) % 2147483647) / 2147483647; })(); for (let i = 0; i < 170; i++) p.push((rnd() - 0.5) * 76, 0.5 + rnd() * 30, -27 - rnd() * 4);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const o = new THREE.Points(g, new THREE.PointsMaterial({ color: n ? '#cfe0ff' : '#fff6d0', size: n ? 0.55 : 0.75, map: glowTex, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); o.frustumCulled = false; scene.add(o); return o; });
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); halo.position.set(8.6, 6.6, -24.2); halo.scale.setScalar(9); scene.add(halo);
// 악기: 배 위의 큰 나팔 · 작은 종(걸이에 매달렸다) / 언덕 앞의 큰 북 · 풀피리
const horn = part.horn, bellPost = part.bellPost, bell = part.bell, drum = onHill(part.drum, T.DRUM[0], T.DRUM[1]), pipe = onHill(part.pipe, T.PIPE[0], T.PIPE[1]);
scene.add(horn, bellPost); bellPost.add(bell); bell.position.set(0, 0.98, 0); drum.rotation.x = 0.1; bellPost.scale.setScalar(T.BELL_SC);
const IN = { horn: { sq: 0, v: 0, by: 0, bv: 0, fly: 0 }, bell: { a: 0, v: 0, by: 0, bv: 0, fly: 0 }, drum: { sq: 0, v: 0 }, pipe: { a: 0, v: 0 }, mount: { sq: 0, v: 0 } };
// 코 방울(투명한 것은 이것 하나) · 소리의 고리
const bubble = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: '#cfeaff', transparent: true, opacity: 0.42, roughness: 0.08, metalness: 0.1, depthWrite: false })); bubble.renderOrder = 3; scene.add(bubble);
const glint = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); glint.position.set(-0.42, 0.5, 0.62); glint.scale.set(1, 1.5, 0.4); bubble.add(glint);
const ringGeo = new THREE.RingGeometry(0.86, 1, 44), rings = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); m.visible = false; m.renderOrder = 6; scene.add(m); return { m, t: 0, life: 0, wait: 0, r0: 0, r1: 1, op: 1 }; });
let ringI = 0;
/** 소리의 고리: 큰 소리는 굵고 큰 고리 셋이 화면을 덮고, 작은 소리는 작은 고리 하나. */
function wave(kind, at) {
  const add = (wait, r0, r1, life, op, col) => { const r = rings[ringI = (ringI + 1) % rings.length]; r.t = 0; r.wait = wait; r.r0 = r0; r.r1 = r1; r.life = life; r.op = op; r.m.position.copy(at); r.m.material.color.set(col); r.m.visible = true; r.m.material.opacity = 0; };
  if (kind === 'loud') { add(0, 0.5, 4.6, 0.85, 0.9, '#ffd98a'); add(0.1, 0.4, 3.4, 0.8, 0.8, '#ffb46a'); add(0.2, 0.3, 2.4, 0.75, 0.7, '#fff3c4'); } else add(0, 0.12, 0.6, 1.0, 0.7, '#cfeaff');
}

// ───────────────────────── 2판(새벽)의 것 — 판이 2 일 때만 받고 만든다 ─────────────────────────
let X = null;
if (C.R2) {
  const g2 = await new GLTFLoader().loadAsync(new URL('../../assets/giant_r2.glb?v=1', import.meta.url).href), p2 = {}; g2.scene.traverse(o => { if (o.isMesh) p2[o.name] = o; });
  const sunG = new THREE.Group(); p2.sun.material = p2.sunRays.material = flatMat; p2.sunRays.position.z = -0.05; sunG.add(p2.sunRays, p2.sun); scene.add(sunG);
  const sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ffb070', transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); scene.add(sunHalo);
  const moonMat = flatMat.clone(); moonMat.transparent = true; part.moon.material = moonMat; const ridgeMat = flatMat.clone(); part.ridge.material = ridgeMat;      // 아침에는 달이 옅어지고 먼 산이 밝아진다
  X = { sunG, rays: p2.sunRays, sunHalo, moonMat, ridgeMat, k: T.R2.DAWN0, to: T.R2.DAWN0, fast: false, skyK: -1, pop: 0, popV: 0, mpop: 0, mpopV: 0, beam: 0, beamWho: 'kid', demo: '', demoT: 0, wakeK: 0, sleepK: 0,
    say: [], did: '', didT: 0, ringMoon: false, sky: [0, 1, 2].map(() => new THREE.Color()), ca: new THREE.Color() };
}

// ───────────────────────── 상태 ─────────────────────────
const S = { stir: 0, stirT: 0, calm: 0, awake: false, awakeT: 0, drowsy: 0, sound: '', soundT: 0, last: '', lastT: 99, alt: 0, kid: 0, kidIdle: 0, named: {}, lastBy: {}, clock: 0 };
const GI = { ph: 0.1, b: 0, sy: 1, j: 0, jv: 0, lid: [0, 0], lidP: 0, mw: 0.34, mh: 0.2, sm: 0, smileT: 0, gaspT: 0, talkT: 0, humT: 0, nod: 0, nodV: 0, fy: 0, yawn: 0, gaze: [0, 0.3], blink: 3, shut: 0, star: 0, lightT: 0 };
const G = { on: 'belly', by: 0, bv: 0, slide: 0, show: false, words: 0, spin: 0, roll: 0 };
const WK = { on: false, t: 0, ev: 0, from: new THREE.Vector3() }, NV = { on: false, t: 0, done: false, from: new THREE.Vector3() }, FL = { on: false, t: 0, fell: false, seen: false, cam: false, who: 'kid' }, BD = { t: 0, next: 0, n: 0, pending: false }, TT = { t: 0, ph: 0 }, BR = { t: 0, next: 0, up: 0, v: 0 }, BUB = { k: 1 };
const later = [];                                                                         // 조금 뒤에 낼 이름("Horn" · "Bell" — 외침과 겹치지 않게)
const clip = (a, b) => gogo.acts[a] ? a : b;                                             // 새 동작이 아직 없으면 있는 것으로
/** 배 · 가슴의 겉(거인 기준 높이). 고고와 악기가 여기에 얹혀 숨결을 따라 오르내린다. */
function surfL(x, z) { let y = 0; for (const e of [T.BODY, T.CHEST]) { const dx = (x - e.c[0]) / e.r[0], dz = (z - e.c[2]) / e.r[2], q = 1 - dx * dx - dz * dz; if (q > 0) y = Math.max(y, T.BODY.c[1] + (e.c[1] - T.BODY.c[1] + e.r[1] * Math.sqrt(q)) * GI.sy); } return y; }
const surfW = (x, z) => surfL(x, z) + giant.position.y;
const neutral = () => !S.awake && !WK.on && !NV.on && !FL.on && S.stir === 0 && S.calm < D.DEEP_AT && BD.t <= 0 && TT.t <= 0 && G.on === 'belly';
const run = fn => { G.slide = 0; G.show = false; brain.run(fn); };
const faceAt = (x, z) => Math.atan2(x - s.pos.x, z - s.pos.z);
const nostril = (out = v6) => head.localToWorld(out.set(...T.NOSTRIL)), mouthAt = (out = v6) => head.localToWorld(out.set(T.MOUTH[0], T.MOUTH[1], T.MOUTH[2] + 0.2));
const bubR = () => S.awake ? 0 : BUB.k * (T.BUB_R0 + T.BUB_STEP * Math.min(S.calm, D.DEEP_AT) + (FL.on ? T.BUB_BALLOON * sstep(0, T.FLOAT_H, GI.fy) : 0)) * (0.72 + 0.28 * (1 - GI.b));
const hornMouth = (out = v5) => horn.localToWorld(out.set(-1.0, 1.02, 0.3));
const spots = { horn: () => horn.localToWorld(v3.set(-0.35, 0.93, 0.15)), bell: () => bellPost.localToWorld(v3.set(0, 0.74, 0)), drum: () => v3.set(drum.position.x, drum.position.y + 0.7, drum.position.z), pipe: () => v3.set(pipe.position.x + 0.1, pipe.position.y + 0.85, pipe.position.z),
  nest: () => nestG.localToWorld(v3.set(0, 0.2, 0)), bubble: () => v3.copy(bubble.position), gogo: () => v3.set(s.pos.x, s.y + 0.6, s.pos.z), face: () => v3.set(T.HEAD.c[0], T.HEAD.c[1] + giant.position.y, T.HEAD.c[2] + 1), belly: () => v3.set(T.BODY.c[0] + 0.2, 1.35 + giant.position.y, 1.2) };
const wordAt = { horn: () => horn.localToWorld(v4.set(-0.6, 2.0, 0.2)), bell: () => bellPost.localToWorld(v4.set(0, 1.35, 0)), drum: () => v4.set(drum.position.x, drum.position.y + 1.25, drum.position.z), pipe: () => v4.set(pipe.position.x, pipe.position.y + 1.7, pipe.position.z),
  giant: () => v4.set(T.HEAD.c[0] + 0.5, T.HEAD.c[1] + 1.75 + giant.position.y, T.HEAD.c[2] + 1.2) };

if (X) { spots.sun = () => v3.copy(X.sunG.position); spots.moon = () => v3.set(...T.R2.MOON); }

// ───────────────────────── 소리(합성 · 임시) ─────────────────────────
const SND = {
  horn: () => { tone(233, 226, 0.75, { type: 'sawtooth', g: 0.2 }); tone(349, 340, 0.7, { type: 'sawtooth', g: 0.11 }); tone(116, 112, 0.8, { type: 'square', g: 0.07 }); },
  drum: () => { tone(96, 38, 0.42, { g: 0.55 }); hiss(0.1, { g: 0.12, f: 260, q: 0.7 }); },
  bell: () => { tone(1568, 1560, 1.1, { g: 0.06 }); tone(3136, 3120, 0.5, { g: 0.018 }); },
  pipe: () => { tone(880, 990, 0.32, { type: 'triangle', g: 0.04 }); tone(1320, 1320, 0.2, { g: 0.012, at: 0.1 }); },
  snoreIn: () => { tone(62, 88, 1.3, { type: 'sawtooth', g: 0.028 }); hiss(1.2, { g: 0.018, f: 280, q: 0.8 }); }, snoreOut: () => tone(980, 620, 1.2, { g: 0.01 }),
  rumble: k => { tone(55, 34, 0.65, { g: 0.42 * k }); hiss(0.3, { g: 0.06 * k, f: 120, q: 0.5 }); },
  yawn: () => { tone(120, 190, 0.8, { type: 'triangle', g: 0.16 }); tone(190, 80, 1.3, { type: 'triangle', g: 0.2, at: 0.8 }); hiss(1.4, { g: 0.13, f: 650, q: 0.5, at: 0.8 }); },
  pop: () => { tone(900, 300, 0.1, { type: 'triangle', g: 0.2 }); hiss(0.06, { g: 0.1, f: 3000, q: 0.6 }); }, snort: () => tone(210, 120, 0.22, { type: 'sawtooth', g: 0.06 }),
  thud: () => { tone(80, 34, 0.4, { g: 0.6 }); hiss(0.2, { g: 0.1, f: 200, q: 0.6 }); }, plop: () => tone(300, 120, 0.2, { g: 0.2 }),
  finger: i => tone(98 * [1, 1.19, 1.5, 1.34][i % 4], 60, 0.3, { g: 0.42 }), toe: () => tone(1150, 820, 0.05, { g: 0.05 }),
  bird: i => { const f = 2100 + (i % 3) * 320; tone(f, f * 1.25, 0.08, { g: 0.03 }); tone(f * 1.25, f, 0.09, { g: 0.03, at: 0.1 }); }, hum: i => tone([146, 174, 196][i % 3], [146, 174, 196][i % 3], 0.5, { type: 'triangle', g: 0.05 }),
  sigh: () => tone(300, 190, 0.9, { type: 'triangle', g: 0.035 }),
  sunrise: () => { for (let i = 0; i < 4; i++) tone([523, 659, 784, 1047][i], [523, 659, 784, 1047][i], 0.35, { type: 'triangle', g: 0.07, at: i * 0.09 }); }, lull: () => { for (let i = 0; i < 3; i++) tone([784, 659, 523][i], [784, 659, 523][i], 0.6, { g: 0.04, at: i * 0.22 }); },      // 2판: 해가 솟는 소리 · 달의 자장가
};

// ───────────────────────── 거인에게 일어나는 일 ─────────────────────────
/** 움찔: 거인이 통째로 들썩이고 땅이 흔들리고 눈꺼풀이 번쩍한다(k = 세기). stir 는 건드리지 않는다. */
function flinch(k = 1) {
  GI.jv += 5.2 * k; GI.lidP = 1; GI.gaspT = 0.55; GI.smileT = 0; GI.star = 1; GI.lightT = 3.5; stage.shake(D.SHAKE * k); SND.rumble(k);
  G.bv += 2.4 * k; IN.horn.bv += 1.8 * k; IN.bell.bv += 3 * k; IN.bell.v += 5 * k; BR.v += 3.2 * k; for (const f of feet) f.v += 5 * k; for (const p of pines) p.v += (2.5 + Math.random() * 3) * k; near.v.y += 2.5 * k; far.v.y += 2 * k;
  fx.spark(v5.set(T.BODY.c[0], 0.1, 1.6), '#bfe6d2', 10, 2.6, 1.3);
}
/** 방긋: 작은 소리에 거인이 웃으며 가라앉는다. */
function soothe() { GI.smileT = 2.4; GI.jv -= 0.9; GI.star = -1; SND.sigh(); fx.spark(mouthAt(v5), '#cfeaff', 3, 0.15, 0.4, { up: true, life: [0.8, 1.4] }); }
function popBubble(by) {
  if (bubR() < 0.12) return false; fx.spark(bubble.position, '#dff4ff', 16, bubR() * 0.6, 2.4); SND.pop(); BUB.k = 0;
  if (by !== 'loud') { GI.nodV += 2.6; GI.lidP = Math.max(GI.lidP, 0.5); SND.snort(); }      // 건드려 터지면 거인이 킁 하고 만다
  return true;
}
function wake(who = 'kid', sayIn = T.R2.WAKE_SAY) {
  if (X) { saySoon('wake', sayIn); if (who === 'kid') { X.did = 'wake'; X.didT = 0; } }      // 2판: 눈을 뜨는 순간 "Wake!"
  S.awake = true; S.awakeT = 0; S.drowsy = 0; S.calm = 0; NV.on = false; G.roll = 0; WK.on = true; WK.t = 0; WK.ev = 0; BUB.k = 0;
  run(async tok => { s.act = null; gogo.act(clip('coverMouth', 'noseHold'), { hold: 0.6 }); gogo.setMood('fluster', 1.2); s.faceTo = T.FACE_GIANT; await brain.until(tok, () => !WK.on, 12); });
}
function fallAsleep() { S.awake = false; S.stir = 0; S.calm = 0; S.drowsy = 0; BD.t = 0; GI.smileT = 3; BUB.k = 0; SND.sigh(); if (G.on === 'belly' && !brain.busy) gogo.setMood('smile', 2); }
function band() {
  if (WK.on) { BD.pending = true; return; }
  const fresh = BD.t <= 0; BD.t = T.BAND_FOR; if (!fresh) return; BD.next = 0.45; BD.n = 0;
  if (G.on === 'belly') run(async tok => { s.act = null; s.faceTo = 0; gogo.act('groove'); gogo.setMood('joy', T.BAND_FOR + 1); C.say('joy'); await brain.until(tok, () => BD.t <= 0, 20); s.act = null; gogo.setMood('joy', 1); });
}
function floatUp(who = 'kid') { FL.on = true; FL.t = 0; FL.fell = false; FL.seen = false; FL.who = who; }
function drop() { FL.on = false; FL.fell = true; }
function toeTap() { TT.t = T.TOE_FOR; seen.add('toeTap'); }
function birdsSing() { BR.t = T.BIRDS_FOR; BR.next = 0; BR.v += 3; GI.humT = T.BIRDS_FOR; seen.add('birds'); if (!brain.busy && G.on === 'belly') { gogo.lookAt(spots.nest()); gogo.setMood('smile', 3); } }
function intoNavel() {
  NV.on = true; NV.t = 0; NV.done = false; NV.from.set(s.pos.x, s.y, s.pos.z); G.on = 'navel'; s.target = null; G.by = G.bv = 0;
  run(async tok => { s.act = null; s.faceTo = 0; gogo.act('surprise'); gogo.setMood('wow', 0.8); C.say('oops'); await brain.until(tok, () => NV.done || !NV.on, 3); gogo.setMood('dizzy', 1.1); C.say('dizzy');
    await brain.wait(tok, 1.1); gogo.setMood('fluster', 0.9); gogo.pose('fluster', 1); await brain.until(tok, () => !NV.on, 3); gogo.pose('fluster', 0); await brain.wait(tok, 0.7); });
}

/** 아이가 소리를 냈다(kind = 'loud' | 'quiet'). 거인의 속이 여기서만 바뀐다. */
function kidSound(kind) {
  S.sound = kind; S.soundT = 0; S.kid++;
  S.alt = S.last && S.last !== kind && S.lastT < T.ALT_WIN ? S.alt + 1 : 0; S.last = kind; S.lastT = 0;
  if (kind === 'loud') {
    const big = !S.awake && S.calm >= T.BUB_BIG && popBubble('loud'); if (!big && !S.awake && !FL.on) popBubble('loud'); S.calm = 0;
    if (FL.on) drop();
    if (S.awake) { S.awakeT = 0; S.drowsy = 0; GI.jv += 2; stage.shake(D.SHAKE * 0.5); band(); }
    else { S.stir = Math.min(D.WAKE_AT, S.stir + D.STIR_STEP); S.stirT = 0; flinch(1); if (S.stir >= D.WAKE_AT) wake(); else if (big) intoNavel(); else gogoShush(); }
  } else {
    soothe();
    if (S.awake) { S.drowsy++; if (S.drowsy >= T.LULL && !WK.on) fallAsleep(); }
    else { S.stir = Math.max(0, S.stir - D.CALM_STEP); S.calm++; FL.t = 0; if (S.calm >= D.DEEP_AT && !FL.on) floatUp(); }
    gogoDrowse();
  }
  if (!S.awake && S.alt >= T.ALT_AT) { S.alt = 0; toeTap(); }
}

// ───────────────────────── 누르기 ─────────────────────────
/** 무엇 하나를 한 번 눌렀다. 진짜 손가락 · 확인용 명령 · 고고가 다 이 길로 온다(who = 'kid' | 'gogo'). */
function press(name, who = 'kid') {
  const kid = who === 'kid', by = kid ? name : 'gogo', gapOf = w => S.lastBy[w] && S.lastBy[w] !== by ? 0.6 : undefined; if (kid) { S.kidIdle = 0; if (G.show) { G.show = false; GI.lidP = 0; if (X) X.demoT = 0; } }
  const nameIt = k => { if (kid && !S.named[k]) { S.named[k] = true; later.push({ t: 1.2, k }); } };
  if (name === 'horn' || name === 'drum') {
    if (name === 'horn') { IN.horn.v += 5.5; SND.horn(); wave('loud', hornMouth()); fx.spark(hornMouth(), '#ffe58a', 10, 0.3, 2.4); } else { IN.drum.v += 4.6; SND.drum(); wave('loud', spots.drum()); fx.spark(spots.drum(), '#fff3c4', 8, 0.3, 1.8); }
    if (C.shout('loud', wordAt[name], { by, gap: gapOf('loud') })) S.lastBy.loud = by; if (name === 'horn') nameIt('horn');
    if (kid) kidSound('loud'); else flinch(0.8);
  } else if (name === 'bell' || name === 'pipe') {
    if (name === 'bell') { IN.bell.v += 7 * (IN.bell.a >= 0 ? 1 : -1); SND.bell(); wave('quiet', spots.bell()); } else { IN.pipe.v += 6; SND.pipe(); wave('quiet', spots.pipe()); fx.spark(wordAt.pipe(), '#c8ffd0', 2, 0.1, 0.4, { up: true }); }
    if (C.shout('quiet', wordAt[name], { by, cls: 'small', gap: gapOf('quiet') })) S.lastBy.quiet = by; if (name === 'bell') nameIt('bell');
    if (kid) kidSound('quiet'); else soothe();
  } else if (X && (name === 'sun' || name === 'moon')) pressSky(name, who);
  else if (name === 'nest') birdsSing();
  else if (name === 'bubble') popBubble('tap');
  else if (name === 'gogo') { if (G.on === 'belly') { G.bv += 2.2; s.sizeV += 1.4; } C.say('giggle'); if (!brain.busy) gogo.setMood('joy', 0.8); }
  else if (name === 'belly') { GI.jv += 1.6; G.bv += 1.2; IN.horn.bv += 0.8; IN.bell.bv += 1.2; tone(120, 70, 0.25, { g: 0.2 }); }
  else if (name === 'face') { GI.nodV += 2; GI.lidP = Math.max(GI.lidP, 0.45); SND.snort(); }
}
/** 화면의 한 점이 무엇 위인가(악기 · 둥지 · 방울 · 고고가 먼저, 아니면 거인의 얼굴 · 배). */
function pick(x, y) {
  const k0 = innerWidth < innerHeight ? 1.3 : 1, right = v4.set(1, 0, 0).applyQuaternion(camera.quaternion).clone();
  const near1 = (list) => { let best = null, bd = 1; for (const [k, r] of list) { const c = spots[k](), a = stage.screenOf(c), b = stage.screenOf(v5.copy(c).addScaledVector(right, r)), d = Math.hypot(a.x - x, a.y - y) / Math.max(10, Math.hypot(b.x - a.x, b.y - a.y)); if (d < bd) { bd = d; best = k; } } return best; };
  const list = Object.entries(T.PICK).map(([k, r]) => [k, r * k0]); if (bubR() > 0.12) list.push(['bubble', Math.max(0.3, bubR() * 1.15)]); if (X) list.push(['sun', T.R2.SUN_PICK], ['moon', T.R2.MOON_PICK]);
  return near1(list) || near1([['face', 1.35], ['belly', 1.7]]);
}

// ───────────────────────── 고고 ─────────────────────────
/** 큰 소리가 났다: 제 입을 막고 얼어붙는다 → "Shh!" → 거인 쪽을 보며 까치발로 물러난다 → 제자리로. */
function gogoShush() {
  if (WK.on || NV.on || G.on !== 'belly') return;
  run(async tok => {
    s.act = null; s.target = null; s.faceTo = T.FACE_GIANT; gogo.lookAt(spots.face()); gogo.act(clip('coverMouth', 'noseHold'), { hold: 0.7 }); gogo.setMood('fluster', 2.2);
    await brain.wait(tok, 1.0); C.shout('shh', null, { by: 'gogo', cls: 'small' }); await brain.wait(tok, 0.75);
    s.act = null; gogo.act(clip('tiptoeBack', 'tiptoe')); G.slide = T.BACK_V; await brain.wait(tok, 1.2); G.slide = 0; s.act = null; gogo.setMood('idle', 0.3); await brain.wait(tok, 0.5);
    gogo.goTo(T.HOME[0], T.HOME[1]); await brain.until(tok, () => !s.target, 3); s.faceTo = 0; await brain.wait(tok, 0.2);
  });
}
/** 작은 소리가 났다: 같이 스르르 졸린다. */
function gogoDrowse() {
  if (WK.on || NV.on || G.on !== 'belly' || BD.t > 0) return;
  run(async tok => { s.target = null; s.faceTo = 0; gogo.setMood('sleepy', 3.2); gogo.pose('sway', 0.7); await brain.wait(tok, 0.5); if (S.calm >= 2 || S.drowsy) { s.act = null; gogo.act(clip('drowse', 'yawn')); gogo.setMood(gogo.acts.drowse ? 'sleepy' : 'yawn', 2.6); await brain.wait(tok, 0.7); } await brain.wait(tok, 2.2); });
}
/** 가만두면 거인의 코 방울을 건드려 본다 → 팡 → 깜짝, 입을 막고 → 까치발로 돌아온다(낱말 없음). */
function gogoPoke() {
  S.kidIdle = 0;
  run(async tok => {
    gogo.goTo(T.POKE_AT[0], T.POKE_AT[1]); gogo.act('tiptoe'); await brain.until(tok, () => !s.target, 5); s.act = null; s.faceTo = faceAt(bubble.position.x, bubble.position.z + 0.6); gogo.lookAt(bubble.position); await brain.wait(tok, 0.5);
    gogo.pose('poke', 1); await brain.wait(tok, 0.45); const pop = popBubble('gogo'); gogo.pose('poke', 0);
    if (pop) { gogo.act('surprise'); gogo.setMood('wow', 0.7); G.bv += 2.4; C.say('wow'); await brain.wait(tok, 0.7); s.act = null; gogo.act(clip('coverMouth', 'noseHold'), { hold: 0.5 }); gogo.setMood('fluster', 1.4); await brain.wait(tok, 1.2); }
    s.act = null; gogo.act(clip('tiptoeBack', 'tiptoe')); G.slide = T.BACK_V; await brain.wait(tok, 1.2); G.slide = 0; s.act = null; gogo.goTo(T.HOME[0], T.HOME[1]); await brain.until(tok, () => !s.target, 5); s.faceTo = 0; gogo.setMood('smile', 1); await brain.wait(tok, 0.4);
  });
}
/** 해 보이기: 작은 종을 친다 → "Quiet!" → 거인이 웃는다 · 큰 나팔을 분다 → "Loud!" → 거인이 움찔 → 얼어붙어 "Shh!" → 살금살금 물러나 나팔과 종을 번갈아 본다(홀수 번째는 나팔 먼저). */
function show(n) {
  if (X) { show2(n); return; }
  play.first.done = false; G.words = 0;
  if (!neutral()) { run(async tok => { G.show = true; s.faceTo = faceAt(T.BELL[0], T.BELL[1] + 0.6); gogo.lookAt(spots.bell()); gogo.pose('reach', 0.7); await brain.wait(tok, 0.7); gogo.pose('reach', 0); play.first.done = true; G.show = false; s.faceTo = 0; await brain.wait(tok, 0.3); }); return; }
  run(async tok => {
    G.show = true; const said = () => { if (++G.words >= 2) play.first.done = true; };
    const quiet = async () => { s.act = null; s.faceTo = faceAt(T.BELL[0], T.BELL[1] + 0.5); gogo.lookAt(spots.bell()); gogo.act('pat'); gogo.pose('lean', 0.6); await brain.wait(tok, 0.26); press('bell', 'gogo'); said(); gogo.setMood('smile', 1); await brain.wait(tok, 0.5); gogo.pose('lean', 0); await brain.wait(tok, 0.6); };
    const loud = async () => { s.act = null; s.faceTo = faceAt(T.HORN[0], T.HORN[1]); gogo.lookAt(spots.horn()); gogo.act('blow', { mood: 'blowing' }); await brain.wait(tok, 0.5); press('horn', 'gogo'); said();
      s.act = null; gogo.act(clip('coverMouth', 'noseHold'), { hold: 0.7 }); gogo.setMood('fluster', 2); gogo.lookAt(spots.face()); await brain.wait(tok, 1.0); C.shout('shh', null, { by: 'gogo', cls: 'small' }); await brain.wait(tok, 0.8); };
    if (n % 2 === 0) { await quiet(); await loud(); } else { await loud(); s.act = null; await quiet(); }
    play.first.done = true; s.act = null; gogo.act(clip('tiptoeBack', 'tiptoe')); G.slide = T.BACK_V; await brain.wait(tok, 1.0); G.slide = 0; s.act = null; s.faceTo = 0;
    gogo.lookAt(spots.horn()); await brain.wait(tok, 0.6); gogo.lookAt(spots.bell()); await brain.wait(tok, 0.6); G.show = false;
  });
}
function gogoStep(dt) {
  S.kidIdle += dt; const free = !brain.busy && !s.target && !brain.B.hop;
  if (G.on === 'belly') {
    if (G.slide) { s.pos.x = clamp(s.pos.x + G.slide * dt, -1.7, 2.1); s.target = null; }
    G.bv -= 16 * dt; G.by += G.bv * dt; if (G.by < 0) { G.by = 0; G.bv = 0; }
    if (!brain.B.hop) s.y = surfW(s.pos.x, s.pos.z) + G.by;
    if (free) {
      if (Math.hypot(s.pos.x - T.HOME[0], s.pos.z - T.HOME[1]) > 0.12) gogo.goTo(T.HOME[0], T.HOME[1]); else if (s.faceTo === null && Math.abs(s.heading) > 0.06) s.faceTo = 0;
      const sleepy = !S.awake && (S.calm >= 2 || FL.on); if (s.moodFor <= 0) gogo.setMood(S.awake ? 'smile' : sleepy ? 'sleepy' : 'idle', 0.3); gogo.pose('sway', sleepy ? 0.6 : 0);
      if (BR.t > 0) gogo.lookAt(spots.nest()); else gogo.lookAt(camera.position);
      if (neutral() && S.kidIdle > T.IDLE_POKE && (C.nofirst || first.F.acts >= C.LAB.firstTouch.untilActs) && bubR() > 0.15) gogoPoke();
    }
  } else if (G.on === 'navel') {                                                          // 방울이 터져 뒤로 굴러 배꼽에 빠졌다
    NV.t += dt; const k = clamp(NV.t / T.NAVEL_ROLL, 0, 1), e = k * k * (3 - 2 * k), nx = T.NAVEL[0], nz = T.NAVEL[1];
    s.target = null; s.pos.x = lerp(NV.from.x, nx, e); s.pos.z = lerp(NV.from.z, nz, e); s.y = lerp(NV.from.y, surfW(nx, nz) - T.NAVEL_SINK * sstep(0.7, 1, k), e) + 0.55 * Math.sin(Math.PI * k) + (k >= 1 ? 0.03 * Math.sin(S.clock * 11) * Math.max(0, 1.6 - NV.t) : 0);
    G.roll = -Math.PI * 2 * e * (k < 1 ? 1 : 0);
    if (k >= 1 && !NV.done) { NV.done = true; seen.add('bubblePop'); SND.plop(); GI.jv += 1.2; fx.spark(v5.set(nx, s.y + 0.5, nz), '#fde9c9', 8, 0.3, 1.2); }
    if (NV.t >= T.NAVEL_OUT) { NV.on = false; G.on = 'belly'; G.roll = 0; C.say('hm'); brain.hop(T.HOME[0], T.HOME[1], surfW(T.HOME[0], T.HOME[1]), 'ground', 0.55); }
  }
}

// ───────────────────────── 2판: 새벽 — 해와 달 ─────────────────────────
/** 조금 뒤에 낼 새 낱말(앞의 외침과 겹치지 않게 — 말이 끝나고 되풀이 막기가 풀리면 낸다). */
function saySoon(k, t) { if (!X.say.some(q => q.k === k)) X.say.push({ k, t, age: 0 }); }
/** 해 · 달을 눌렀다: 해 = 솟아올라 햇살이 얼굴에 닿으면 거인이 눈을 뜬다 · 달 = 밤으로 돌아가 거인이 깊이 잠들어 뜬다. */
function pressSky(name, who) {
  const kid = who === 'kid';
  if (name === 'sun') {
    X.popV += 6; X.to = 1; X.fast = true; X.beam = T.R2.BEAM; X.beamWho = who; SND.sunrise(); fx.spark(X.sunG.position, '#ffd98a', 14, 1.4, 3);
    if (kid && S.awake) { X.did = 'wake'; X.didT = 0; }                                    // 이미 깨어 있다 — 깨운 것으로 친다(낱말은 눈 뜨는 순간에만)
  } else {
    X.mpopV += 6; X.to = 0; X.fast = true; X.beam = 0; SND.lull(); fx.spark(v5.set(...T.R2.MOON), '#fff6cf', 12, 1.2, 2.4); if (WK.on) return;
    if (S.awake) fallAsleep(); S.stir = 0; S.calm = Math.max(S.calm, D.DEEP_AT); FL.t = 0; soothe();
    if (!FL.on) floatUp(who); else if (kid) { X.did = 'sleep'; X.didT = 0; GI.jv -= 1.2; }
    gogoDrowse();
  }
}
/** 2판의 해 보이기: 고고가 해를 부른다 → 해가 쑥 솟고 거인이 눈을 번쩍 → "Wake!" → 거인이 도로 잠들고 해가 내려앉는다(홀수 번째는 달 → 거인이 살짝 둥실 → "Sleep!"). 빛 고리는 그 해 · 달. */
function show2(n) {
  play.first.done = false; const moon = n % 2 === 1, sp = () => moon ? spots.moon() : spots.sun(); X.ringMoon = moon;
  if (!neutral()) { run(async tok => { G.show = true; s.act = null; s.faceTo = moon ? 0.7 : -0.7; gogo.lookAt(sp()); gogo.act(clip('beckon', 'ask')); await brain.wait(tok, 0.8); s.act = null; play.first.done = true; G.show = false; s.faceTo = 0; await brain.wait(tok, 0.3); }); return; }
  run(async tok => {
    G.show = true; s.act = null; s.faceTo = moon ? 0.7 : -0.7; gogo.lookAt(sp()); gogo.act(clip(moon ? 'wave' : 'beckon', 'cheer')); await brain.wait(tok, 0.5);
    X.demo = moon ? 'sleep' : 'wake'; X.demoT = T.R2.DEMO_SEC; if (moon) { X.mpopV += 5; SND.lull(); soothe(); } else { X.popV += 5; SND.sunrise(); GI.gaspT = 0.5; }
    await brain.wait(tok, 0.4); C.shout(moon ? 'sleep' : 'wake', wordAt.giant, { by: 'gogo', cls: moon ? 'small' : 'shout' }); play.first.done = true; s.act = null; gogo.lookAt(spots.face());
    if (moon) { gogo.setMood('sleepy', 1.5); gogo.pose('sway', 0.7); } else { gogo.act(clip('wave', 'cheer')); gogo.setMood('joy', 1.2); }
    await brain.until(tok, () => X.demoT <= 0, 3); gogo.pose('sway', 0); s.act = null; if (!moon) { GI.smileT = 1.5; gogo.act('shrug'); } await brain.wait(tok, 0.8); s.faceTo = 0; G.show = false;
  });
}
function dawnStep(dt) {
  const t = S.clock, R = T.R2, asleep = !S.awake && !WK.on;
  if ((X.didT += dt) > T.SOUND_KEEP) X.did = '';
  if (X.demoT > 0) X.demoT -= dt; const demo = X.demoT > 0 ? X.demo : ''; X.wakeK += ((demo === 'wake' ? 1 : 0) - X.wakeK) * toward(7, dt); X.sleepK += ((demo === 'sleep' ? 1 : 0) - X.sleepK) * toward(4, dt);
  // 하늘은 저절로 천천히 밝아 온다(거인이 자는 동안) — 해 · 달을 누르면 바로 아침 · 밤
  if (!X.fast && asleep && !FL.on && !demo) X.to = Math.min(1, X.to + dt / R.DAWN_SEC);
  const k0 = X.k; X.k += (X.to - X.k) * toward(X.fast ? 2.4 : 6, dt); if (X.fast && Math.abs(X.to - X.k) < 0.01) X.fast = false;
  if (k0 < 0.98 && X.k >= 0.98 && asleep && X.beam <= 0) { BR.v += 3; SND.bird(1); if (!brain.busy && G.on === 'belly') { gogo.act(clip('stretchWide', 'cheer')); gogo.setMood('wow', 1.2); } }      // 해가 다 떴는데 거인은 아직 잔다
  if (X.beam > 0 && (X.beam -= dt) <= 0) {                                               // 햇살이 얼굴에 닿았다
    spots.face(); for (let i = 0; i < 10; i++) fx.spark(v5.lerpVectors(X.sunG.position, v3, i / 9), '#ffe9a8', 2, 0.25, 0.6);
    if (asleep) { if (FL.on) drop(); S.calm = 0; S.stir = D.WAKE_AT; GI.lidP = 1; stage.shake(D.SHAKE * 0.4); wake(X.beamWho, 0.05); } else if (S.awake) { S.awakeT = 0; S.drowsy = 0; GI.jv += 1.2; }
  }
  for (let i = X.say.length - 1; i >= 0; i--) { const q = X.say[i]; q.t -= dt; q.age += dt; if (q.age > 5) X.say.splice(i, 1); else if (q.t <= 0 && !C.voice.talking && C.shout(q.k, wordAt.giant, { by: 'giant', cls: q.k === 'sleep' ? 'small' : 'shout' })) X.say.splice(i, 1); }
  // 하늘 · 빛 · 별 · 달 · 먼 산
  const k = clamp(X.k - 0.25 * X.sleepK, 0, 1), e = sstep(0.2, 1, k);
  if (Math.abs(k - X.skyK) > 0.004) {
    X.skyK = k; const K = R.SKY; let i = 1; while (i < K.length - 1 && k > K[i][0]) i++; const u = clamp((k - K[i - 1][0]) / (K[i][0] - K[i - 1][0]), 0, 1);
    stage.setSky(X.sky.map((c, j) => '#' + c.set(K[i - 1][1][j]).lerp(X.ca.set(K[i][1][j]), u).getHexString())); scene.fog.color.copy(X.sky[1]);
    stage.hemi.intensity = lerp(T.HEMI[2], R.HEMI[2], e); stage.hemi.color.set(T.HEMI[0]).lerp(X.ca.set(R.HEMI[0]), e); stage.hemi.groundColor.set(T.HEMI[1]).lerp(X.ca.set(R.HEMI[1]), e); stage.sun.intensity = lerp(T.SUN.power, R.SUN, e); scene.environmentIntensity = lerp(T.ENV, R.ENV, e);
    X.moonMat.opacity = 1 - 0.5 * e; halo.material.opacity = 0.55 * (1 - 0.8 * e); X.ridgeMat.color.setRGB(1 + 1.3 * e, 1 + 1.5 * e, 1 + 1.2 * e);
  }
  for (const o of stars) o.material.opacity *= 1 - sstep(0.15, 0.7, k);
  // 해: 밝기만큼 솟아 있고(누르면 통 튄다) 햇살이 천천히 돈다 · 달: 누르면 달무리가 부푼다
  X.popV += (-70 * X.pop - 7 * X.popV) * dt; X.pop += X.popV * dt; X.mpopV += (-70 * X.mpop - 7 * X.mpopV) * dt; X.mpop += X.mpopV * dt;
  const y = lerp(R.SUN_Y[0], R.SUN_Y[1], sstep(0, 1, X.k)) + R.DEMO_RISE * X.wakeK + 0.5 * X.pop;
  X.sunG.position.set(R.SUN_X, y, R.SUN_Z); X.sunG.scale.setScalar(1 + 0.12 * X.pop + 0.03 * Math.sin(t * 2.6)); X.rays.rotation.z += dt * 0.35; X.rays.scale.setScalar(1 + 0.07 * Math.sin(t * 5));
  X.sunHalo.position.set(R.SUN_X, y, R.SUN_Z - 0.4); X.sunHalo.material.opacity = lerp(0.55, 0.85, X.k); X.sunHalo.scale.setScalar(13 + 3 * X.pop + 0.6 * Math.sin(t * 2.6)); halo.scale.setScalar(9 + 4 * X.mpop);
}

// ───────────────────────── 깨는 차례 ─────────────────────────
function wakeStep(dt) {
  if (!WK.on) { GI.yawn += (0 - GI.yawn) * toward(6, dt); return; }
  const K = T.WAKE, t = (WK.t += dt), ev = (n, at, fn) => { if (WK.ev === n && t >= at) { WK.ev++; fn(); } };
  GI.yawn = sstep(K.INHALE, K.BLOW, t) * (1 - sstep(K.BLOW + 0.9, K.BLOW + 1.4, t));
  ev(0, K.INHALE, () => SND.yawn());
  ev(1, K.BLOW, () => { G.on = 'air'; G.slide = 0; WK.from.set(s.pos.x, s.y, s.pos.z); s.target = null; s.act = null; gogo.act(clip('blownAway', 'flail')); gogo.setMood('wow', 2.2); C.say('oops'); stage.shake(0.05); });
  ev(2, K.CATCH, () => { near.to.set(...T.NEAR.catch); near.flipTo = Math.PI; });
  ev(3, K.LAND, () => { G.on = 'palm'; G.spin = 0; s.act = null; gogo.act('surprise'); gogo.setMood('wow', 0.5); near.v.y -= 3.5; SND.plop(); fx.spark(v5.set(s.pos.x, s.y, s.pos.z), '#fff3c4', 10, 0.3, 1.4); });
  ev(4, K.HELLO, () => { GI.talkT = 0.95; C.shout('hello', wordAt.giant, { by: 'giant', pitch: 0.45 }); seen.add('wakeUp'); s.act = null; gogo.act('cheer', { mood: 'joy' }); C.say('joy'); });
  ev(5, K.DOWN, () => { G.on = 'belly'; G.by = G.bv = 0; s.act = null; brain.hop(T.HOME[0], T.HOME[1], surfW(T.HOME[0], T.HOME[1]), 'ground', 0.6); near.to.set(...T.NEAR.rest); near.flipTo = 0; });
  ev(6, K.END, () => { WK.on = false; if (BD.pending) { BD.pending = false; band(); } });
  if (t > K.BLOW && t < K.BLOW + 1.1 && Math.random() < 0.8) { const u = Math.random(); mouthAt(v5); fx.spark(v5.set(v5.x + u * 7.5, v5.y + u * 2.4 + Math.random() - 0.3, v5.z + Math.random() * 1.5 - 0.5), '#dff4ff', 1, 0.2, 1.6, { life: [0.25, 0.5] }); }
  for (const [k, d] of [['horn', 0.05], ['bell', 0]]) { const I = IN[k], f0 = I.fly; I.fly = sstep(K.BLOW + d, K.BLOW + d + 0.6, t) * (1 - sstep(K.LAND - 0.35 + d * 3, K.LAND + 0.15 + d * 3, t)); if (f0 > 0.02 && I.fly <= 0.02 && t > K.LAND) { I.bv += 2.6; SND.plop(); } }
  if (G.on === 'air') {                                                                   // 바람에 날아갔다가 손바닥으로 떨어진다
    const out = sstep(K.BLOW, K.BLOW + 0.65, t), back = sstep(K.LAND - 0.5, K.LAND, t), A = T.AWAY.gogo, px = near.pos.x - 0.05, py = near.pos.y + giant.position.y + 0.28, pz = near.pos.z;
    s.target = null; s.pos.x = lerp(lerp(WK.from.x, A[0], out), px, back); s.pos.z = lerp(lerp(WK.from.z, A[2], out), pz, back); s.y = lerp(lerp(WK.from.y, A[1], out) + 0.8 * Math.sin(Math.PI * out), py, back * back); G.spin = (out - back) * -7.5; s.heading = 0;
  } else if (G.on === 'palm') { s.target = null; s.pos.x = near.pos.x - 0.05; s.pos.z = near.pos.z; s.y = near.pos.y + giant.position.y + 0.28; s.faceTo = -0.5; }
}

// ───────────────────────── 거인의 몸 ─────────────────────────
function giantStep(dt) {
  const t = (S.clock += dt);
  // 속의 때: 큰 소리가 없으면 눈꺼풀이 도로 내려간다 · 방금 낸 소리가 잊힌다 · 깬 거인이 다시 잠든다
  S.soundT += dt; if (S.soundT > T.SOUND_KEEP) S.sound = ''; S.lastT += dt;
  if (!S.awake && S.stir > 0 && (S.stirT += dt) >= D.STIR_BACK) { S.stir = Math.max(0, S.stir - D.STIR_STEP); S.stirT = 0; }
  if (S.awake && !WK.on && (S.awakeT += dt) > T.AWAKE_FOR) fallAsleep();
  for (let i = later.length - 1; i >= 0; i--) if ((later[i].t -= dt) <= 0) { const k = later.splice(i, 1)[0].k; if (C.voice.talking || WK.on) later.push({ t: 0.5, k }); else C.name(k, wordAt[k]); }
  // 숨: 배가 오르내린다(코 고는 소리가 숨에 맞는다)
  const deep = !S.awake && (FL.on || S.calm >= T.BUB_BIG), per = S.awake ? T.BREATH_AWAKE : deep ? T.BREATH_DEEP : T.BREATH, amp = S.awake ? T.AMP_AWAKE : deep ? T.AMP_DEEP : T.AMP, p0 = GI.ph;
  GI.ph = (GI.ph + dt / per) % 1; GI.b = 0.5 - 0.5 * Math.cos(GI.ph * Math.PI * 2); if (!S.awake) { if (GI.ph < p0) SND.snoreIn(); else if (p0 < 0.5 && GI.ph >= 0.5) SND.snoreOut(); }
  GI.jv += (-95 * GI.j - 8.5 * GI.jv) * dt; GI.j += GI.jv * dt;
  const K = T.WAKE, puff = WK.on ? 0.13 * sstep(K.INHALE, K.BLOW, WK.t) * (1 - sstep(K.BLOW, K.BLOW + 0.5, WK.t)) - 0.05 * sstep(K.BLOW, K.BLOW + 0.3, WK.t) * (1 - sstep(K.BLOW + 0.9, K.BLOW + 1.5, WK.t)) : 0;
  GI.sy = 1 + amp * (2 * GI.b - 1) + puff - 0.05 * GI.j; body.scale.set(1 + 0.02 * GI.j, GI.sy, 1 + amp * 0.3 * (2 * GI.b - 1));
  // 둥실: 깊이 잠들면 떠오른다 · 큰 소리에 쿵 떨어진다
  if (FL.on) { FL.t += dt; if (FL.t > T.FLOAT_FOR) { FL.on = false; S.calm = T.BUB_BIG; } if (!FL.seen && GI.fy > T.FLOAT_H * 0.4) { FL.seen = true; seen.add('floatSleep'); if (X) { saySoon('sleep', 0); if (FL.who === 'kid') { X.did = 'sleep'; X.didT = 0; } } } }
  GI.fy += ((FL.on ? T.FLOAT_H + 0.1 * Math.sin(t * 1.3) : 0) - GI.fy) * toward(FL.on ? 1.3 : FL.fell ? 7 : 1.5, dt); if (FL.on !== FL.cam) { FL.cam = FL.on; stage.view(FL.on ? T.FLOAT_VIEW : { AIM: T.CAM.AIM, HALF_W: T.CAM.HALF_W }, FL.on ? 2 : 3.5); }      // 떠오르면 카메라가 물러나 위를 더 담는다
  if (FL.fell && GI.fy < 0.05) { FL.fell = false; SND.thud(); stage.shake(0.1); GI.jv += 3; for (let i = 0; i < 3; i++) fx.spark(v5.set(-3 + i * 3, 0.15, 1.6), '#bfe6d2', 8, 1.2, 1.6); }
  giant.position.y = GI.fy + Math.abs(GI.j) * 0.42 + (X ? X.sleepK * T.R2.DEMO_LIFT : 0); if (FL.on && Math.random() < 0.25) fx.spark(v5.set((Math.random() - 0.5) * 9, 0.2 + Math.random() * 0.6, 1.2 + Math.random()), '#fff6c8', 1, 0.2, 0.3, { up: true, life: [0.8, 1.5] });
  // 머리: 숨에 끄덕 · 움찔 · 하품에 젖힌다 · 깨면 고고 쪽으로
  GI.nodV += (-70 * GI.nod - 7 * GI.nodV) * dt; GI.nod += GI.nodV * dt; const R = T.HEAD.rot, aw = S.awake ? 1 : 0;
  head.rotation.set(R[0] + 0.035 * GI.b - 0.06 * GI.nod - 0.28 * GI.yawn - 0.05 * GI.j, R[1] + 0.1 * aw + 0.03 * Math.sin(t * 0.7) * aw, R[2] - 0.08 * aw + 0.04 * GI.nod + (BD.t > 0 ? 0.06 * Math.sin(t * 9) : 0)); head.position.y = T.HEAD.c[1] + 0.05 * GI.b + 0.1 * GI.yawn;
  // 눈꺼풀: stir 만큼 열려 있고(위쪽 눈 먼저), 움찔할 때 번쩍한다. 깨면 다 뜨고 가끔 깜박인다
  GI.lidP *= Math.exp(-1.15 * dt); GI.blink -= dt; if (GI.blink <= 0) { GI.blink = 2 + Math.random() * 3; GI.shut = 0.16; } if (GI.shut > 0) GI.shut -= dt;
  const L = S.stir > 0 ? T.LID[Math.min(S.stir, T.LID.length) - 1] : [0, 0];
  for (let i = 0; i < 2; i++) {
    let to = S.awake ? (GI.shut > 0 ? 0.05 : 1 - 0.28 * S.drowsy / T.LULL) * (1 - 0.9 * GI.yawn) : clamp(L[i] + GI.lidP * (i ? 0.14 : 0.42) + (S.stir > 0 ? 0.04 * Math.sin(t * 9 + i) : 0), 0, 1);
    if (WK.on && WK.t < T.WAKE.INHALE) to = 1.05; if (X && X.wakeK > 0.5) to = 1; GI.lid[i] += (to - GI.lid[i]) * toward(GI.lidP > 0.6 || S.awake ? 20 : 5, dt); lids[i].rotation.x = -GI.lid[i] * T.LID_OPEN;
  }
  // 눈동자: 자는 동안은 위로 말려 있고(반쯤 뜬 눈이 졸려 보인다), 깨면 고고를 본다
  let gy = 0, gp = 0.32; if (S.awake) { head.worldToLocal(v5.set(s.pos.x, s.y + 0.7, s.pos.z)); gy = clamp(Math.atan2(v5.x, v5.z + 1.5) * 0.7, -0.5, 0.5); gp = clamp(Math.atan2(v5.y - 0.34, 3) + 0.12, -0.3, 0.5); }
  GI.gaze[0] += (gy - GI.gaze[0]) * toward(8, dt); GI.gaze[1] += (gp - GI.gaze[1]) * toward(8, dt); for (const p of pupils) p.rotation.set(-GI.gaze[1], GI.gaze[0], 0);
  // 입: 코 고는 동그란 입 · 방긋 · 헉 · 하품 · 말하기 · 흥얼거림
  for (const k of ['smileT', 'gaspT', 'talkT', 'humT']) if (GI[k] > 0) GI[k] -= dt;
  let mw = 0.34, mh = 0.16 + 0.26 * GI.b, sm = 0;
  if (GI.yawn > 0.02) { mw = lerp(0.4, 1.3, GI.yawn); mh = lerp(0.3, 1.75, GI.yawn); } else if (GI.talkT > 0) { mw = 0.95; mh = 0.4 + 0.4 * Math.abs(Math.sin(t * 13)); } else if (GI.gaspT > 0) { mw = 0.5; mh = 0.5; }
  else if (BD.t > 0) { mw = 1.1; mh = 0.42 + 0.12 * Math.sin(t * 9); } else if (GI.humT > 0) { mw = 0.42; mh = 0.24 + 0.16 * Math.sin(t * 9); } else if (S.awake || GI.smileT > 0) { sm = 1; mw = mh = 0; }
  const km = toward(14, dt); GI.mw += (mw - GI.mw) * km; GI.mh += (mh - GI.mh) * km; GI.sm += (sm - GI.sm) * km;
  mouth.visible = GI.mw > 0.04; mouth.scale.set(Math.max(GI.mw, 0.01), Math.max(GI.mh, 0.01), 1); mouth.position.set(T.MOUTH[0], T.MOUTH[1] - 0.16 * GI.yawn, T.MOUTH[2] - 0.05 * GI.yawn); mouth.rotation.x = 0.4 * GI.yawn;
  smile.visible = GI.sm > 0.05; smile.scale.set(GI.sm, 0.6 + 0.4 * GI.sm, 1);
  if (!S.awake && GI.ph > 0.5 && p0 <= 0.5) fx.spark(mouthAt(v5), '#cfeaff', 2, 0.1, 0.35, { up: true, life: [0.9, 1.5] });      // 내쉬는 숨
  // 코 방울: 내쉴 때 부푼다
  BUB.k = Math.min(1, BUB.k + T.BUB_GROW * dt); const br = bubR(); bubble.visible = br > 0.03;
  if (bubble.visible) { nostril(v5); bubble.position.set(v5.x + br * 0.85, v5.y - br * 0.15 + 0.02 * Math.sin(t * 3), v5.z + br * 0.45); bubble.scale.set(br * (1 + 0.04 * Math.sin(t * 5)), br * (1 - 0.04 * Math.sin(t * 5)), br); }
  // 발: 움찔하면 번쩍 들리고, 큰 · 작은 소리를 번갈아 내면 발가락이 박자를 탄다
  if (TT.t > 0) TT.t -= dt; const tapping = TT.t > 0, ph0 = TT.ph; TT.ph = tapping ? TT.ph + dt * 2.3 : 0; if (tapping && Math.floor(TT.ph * 2) > Math.floor(ph0 * 2)) SND.toe();
  feet.forEach((f, i) => { f.v += (-80 * f.a - 9 * f.v) * dt; f.a += f.v * dt; const w = tapping ? Math.max(0, Math.sin(TT.ph * Math.PI * 2 + i * Math.PI)) : 0; f.g.rotation.z = -0.1 * f.a - 0.2 * w + 0.015 * Math.sin(t * 0.9 + i);
    f.toes.forEach((o, k) => { o.rotation.z = (tapping ? 0.5 * Math.sin(TT.ph * Math.PI * 4 + k * 1.3 + i) : 0) - 0.25 * f.a; o.scale.setScalar(1 + (tapping ? 0.12 * Math.sin(TT.ph * Math.PI * 4 + k) : 0)); }); });
  // 손: 앞 손은 풀밭에(깨면 손바닥으로 고고를 받는다) · 뒤 손은 배 위에(깨어 놀 때 산꼭대기를 두드린다)
  if (BD.t > 0) {
    BD.t -= dt; far.to.set(...T.FAR.drum); far.yawTo = T.FAR.drumYaw;
    if ((BD.next -= dt) <= 0 && far.pos.distanceTo(far.to) < 0.5) { const i = BD.n % 3; far.tapV[i] += 16; IN.mount.v += 3.4; SND.finger(BD.n); stage.shake(0.03); GI.jv += 0.7; if (G.on === 'belly') G.bv += 2.3; for (const p of pines) p.v += 1.2;
      fx.spark(v5.set(T.MOUNT[0] - 0.2 + i * 0.25, 3.15, T.MOUNT[2] + 0.5), '#f4f2ff', 6, 0.25, 1.6); BD.next = BD.n % 4 === 3 ? 0.44 : 0.22; if (++BD.n === 1) seen.add('giantBand'); }
  } else { far.to.set(T.FAR.rest[0], surfL(T.FAR.rest[0], T.FAR.rest[1]) + 0.2, T.FAR.rest[1]); far.yawTo = T.FAR.yaw; }
  if (!WK.on || WK.t < T.WAKE.CATCH || WK.t >= T.WAKE.DOWN) { near.to.set(...T.NEAR.rest); near.flipTo = 0; }
  [near, far].forEach((h, n) => {
    const rest = h === far && BD.t <= 0; v5.subVectors(h.to, h.pos); h.v.addScaledVector(v5, (rest ? 160 : 60) * dt).multiplyScalar(Math.exp(-(rest ? 18 : 9) * dt)); h.pos.addScaledVector(h.v, dt);
    h.flip += (h.flipTo - h.flip) * toward(7, dt); h.yaw += (h.yawTo - h.yaw) * toward(6, dt); h.g.position.copy(h.pos); h.g.rotation.set(h.flip + (h === far && BD.t <= 0 ? 0.25 : 0), h.yaw, 0);
    const up = h.flip / Math.PI, curl = lerp(h === near ? 0.35 : 0.3, 0.75, up);
    h.fingers.forEach((f, i) => { h.tapV[i] += (-260 * h.tap[i] - 16 * h.tapV[i]) * dt; h.tap[i] += h.tapV[i] * dt; f.rotation.set(0, f.userData.yaw, -(curl + (h === far && BD.t > 0 ? -0.5 : 0) + h.tap[i] * 0.9 + 0.03 * Math.sin(t * 1.1 + i))); });
    const a = arms[n], from = n ? T.ELBOW : T.SHOULDER; v5.set(1, 0, 0).applyEuler(h.g.rotation); v4.copy(h.pos).addScaledVector(v5, -0.5); a.position.set(...from); v4.sub(a.position); const len = v4.length(); a.quaternion.setFromUnitVectors(UP, v4.multiplyScalar(1 / len)); a.scale.set(1, len / T.ARM_L, 1);
  });
  // 새: 둥지에 고개만 내밀고 자다가, 누르면 올라와 지저귄다(거인이 잠결에 따라 흥얼거린다)
  BR.v += (-60 * BR.up - 7 * BR.v) * dt; BR.up += BR.v * dt; if (BR.t > 0) { BR.t -= dt; if ((BR.next -= dt) <= 0) { BR.next = 0.28; BR.n = (BR.n || 0) + 1; SND.bird(BR.n); if (BR.n % 2 === 0) { SND.hum(BR.n / 2); fx.spark(mouthAt(v5), '#ffd1ec', 1, 0.12, 0.5, { up: true, life: [0.9, 1.4] }); }
    fx.spark(nestG.localToWorld(v5.set((BR.n % 3 - 1) * 0.25, 0.55, 0)), ['#fff6c8', '#bfe9ff', '#ffd1ec'][BR.n % 3], 1, 0.08, 0.6, { up: true, life: [0.8, 1.3] }); } }
  const sing = BR.t > 0 ? 1 : 0; birds.forEach((b, i) => { b.position.y = 0.1 + sing * (0.16 + 0.05 * Math.sin(t * 11 + i * 2)) + Math.max(0, BR.up) * 0.12; b.rotation.z = sing * 0.3 * Math.sin(t * 8 + i * 2.1); b.scale.setScalar(1 + sing * 0.08 * Math.sin(t * 22 + i)); });
}
function worldStep(dt) {
  const t = S.clock;
  // 배 위의 악기: 숨결을 따라 오르내리고(비탈만큼 기운다), 움찔하면 튀고, 하품 바람에 날아갔다 돌아온다
  for (const [o, P, I, A] of [[horn, T.HORN, IN.horn, T.AWAY.horn], [bellPost, T.BELL, IN.bell, T.AWAY.bell]]) {
    I.bv -= 16 * dt; I.by += I.bv * dt; if (I.by < 0) { I.by = 0; I.bv = I.bv < -1.5 ? -I.bv * 0.35 : 0; }
    const k = I.fly, sl = Math.atan((surfL(P[0] + 0.1, P[1]) - surfL(P[0] - 0.1, P[1])) / 0.2) * 0.4;
    o.position.set(P[0] + A[0] * k, surfW(P[0], P[1]) - 0.03 + I.by + A[1] * k + 1.2 * Math.sin(Math.PI * k), P[1] + A[2] * k); o.rotation.set(0, 0, sl + k * (o === horn ? -8 : 10));
  }
  IN.horn.v += (-300 * IN.horn.sq - 14 * IN.horn.v) * dt; IN.horn.sq += IN.horn.v * dt; horn.scale.set(1 + IN.horn.sq * 0.4, 1 - IN.horn.sq * 0.3, 1 + IN.horn.sq * 0.4).multiplyScalar(T.HORN_SC);
  IN.bell.v += (-46 * IN.bell.a - 2.4 * IN.bell.v) * dt; IN.bell.a += IN.bell.v * dt; bell.rotation.z = clamp(IN.bell.a, -1.1, 1.1) * 0.6;
  IN.drum.v += (-420 * IN.drum.sq - 16 * IN.drum.v) * dt; IN.drum.sq += IN.drum.v * dt; drum.scale.set(1 + IN.drum.sq * 0.5, 1 - IN.drum.sq, 1 + IN.drum.sq * 0.5);
  IN.pipe.v += (-70 * IN.pipe.a - 4 * IN.pipe.v) * dt; IN.pipe.a += IN.pipe.v * dt; pipe.rotation.z = IN.pipe.a * 0.12 + 0.03 * Math.sin(t * 1.4);
  IN.mount.v += (-240 * IN.mount.sq - 13 * IN.mount.v) * dt; IN.mount.sq += IN.mount.v * dt; mount.scale.set(1 + IN.mount.sq * 0.22, 1 - IN.mount.sq * 0.3, 1 + IN.mount.sq * 0.22);
  for (const p of pines) { p.v += (-120 * p.a - 9 * p.v) * dt; p.a += p.v * dt; p.o.scale.set(p.sc * (1 - p.a * 0.25), p.sc * (1 + p.a * 0.5), p.sc * (1 - p.a * 0.25)); }
  // 큰 소리에 꼬마 집에 불이 켜졌다가 도로 꺼진다 · 별이 놀라 떨고, 작은 소리에는 고요히 반짝인다
  if (GI.lightT > 0) GI.lightT -= dt; part.cottageWin.visible = GI.lightT > 0 || S.awake;
  GI.star *= Math.exp(-1.6 * dt); const jit = Math.max(0, GI.star), hush = Math.max(0, -GI.star);
  stars.forEach((o, n) => { o.material.opacity = clamp(0.62 + 0.3 * Math.sin(t * (1.1 + n * 0.7) + n * 2) + 0.3 * hush, 0, 1); o.position.set(jit * 0.25 * Math.sin(t * 47 + n), jit * 0.25 * Math.cos(t * 53 + n), 0); o.material.size = (n ? 0.55 : 0.75) * (1 + 0.5 * hush); });
  for (const r of rings) { if (!r.m.visible) continue; if (r.wait > 0) { r.wait -= dt; continue; } r.t += dt; const k = r.t / r.life; if (k >= 1) { r.m.visible = false; continue; } const e = 1 - (1 - k) * (1 - k); r.m.scale.setScalar(lerp(r.r0, r.r1, e)); r.m.material.opacity = r.op * (1 - k); r.m.quaternion.copy(camera.quaternion); }
}

// ───────────────────────── 놀이 ─────────────────────────
const fire = (type, p) => C.canvas.dispatchEvent(new PointerEvent(type, { clientX: p.x, clientY: p.y, pointerId: 1, bubbles: true }));
const play = {
  first: { show, ready: () => play.first.done, ring: () => X ? (X.ringMoon ? spots.moon() : spots.sun()) : spots.bell(), r: () => X ? T.R2.RING_R : 0.5, done: false },
  step(dt) { giantStep(dt); wakeStep(dt); gogoStep(dt); worldStep(dt); if (X) dawnStep(dt); },
  after() { gogo.root.rotation.z = G.on === 'air' ? G.spin : 0; gogo.root.rotation.x = G.on === 'navel' ? G.roll : 0; },      // 날아갈 때 빙글 · 배꼽으로 구를 때 뒤로 한 바퀴
  onDown(e) { const k = pick(e.clientX, e.clientY); if (k) { press(k); C.act(); } },
  spots,
  /** 다음 묶음의 부탁이 읽는다(cue 의 st 와 같은 꼴). */
  askSt: {
    read: k => k === 'sound' ? S.sound : k === 'did' ? (X ? X.did : '') : k === 'giant.stir' ? S.stir : k === 'giant.awake' ? (S.awake ? 1 : 0) : undefined,
    at: (name, out) => out.copy((spots[name] || spots.gogo)()),
    mime(w, on) { if (G.on !== 'belly') return; if (!on) { s.act = null; return; } if (w === 'loud') gogo.act('blow', { mood: 'blowing' }); else if (w === 'wake') gogo.act(clip('stretchWide', 'cheer')); else if (w === 'sleep') { gogo.act(clip('drowse', 'yawn')); gogo.setMood('sleepy', 2.5); } else gogo.act(clip('coverMouth', 'noseHold'), { hold: 1 }); },
    self(a) { const th = a.thing; if (G.on !== 'belly' || WK.on) { press(th, 'gogo'); return; }
      if (th === 'sun' || th === 'moon') { run(async tok => { s.act = null; s.faceTo = th === 'moon' ? 0.7 : -0.7; gogo.lookAt(spots[th]()); gogo.act(clip(th === 'moon' ? 'wave' : 'beckon', 'cheer')); await brain.wait(tok, 0.6); press(th, 'gogo'); await brain.wait(tok, 0.5); s.faceTo = 0; }); return; }
      run(async tok => { s.act = null; s.faceTo = faceAt(...(th === 'horn' ? T.HORN : T.BELL)); gogo.act(th === 'horn' ? 'blow' : 'pat'); await brain.wait(tok, 0.45); press(th, 'gogo'); await brain.wait(tok, 0.8); s.faceTo = 0; }); },
  },
  auto: {
    /** 큰 나팔을 한 번 누른다(진짜 누르기와 같은 press) + 0.45초. */
    loud: async (a, b, tick) => { press('horn'); C.act(); for (let i = 0; i < T.AUTO_GAP; i++) await tick(); },
    /** 작은 종을 한 번 누른다 + 0.45초. */
    quiet: async (a, b, tick) => { press('bell'); C.act(); for (let i = 0; i < T.AUTO_GAP; i++) await tick(); },
    /** tap:nest — 둥지를 · tap:가로:세로 — 화면의 한 곳(0~1)을 진짜 손가락 길(pointerdown → up)로 누른다. */
    /** drag:가로:세로:가로:세로 — 끌다 놓는다(끊김 확인용 — 이 놀이는 누른 순간에만 일이 난다). */
    drag: async (a, b, tick, c, d) => { const W = innerWidth, H = innerHeight; fire('pointerdown', { x: +a * W, y: +b * H }); for (let i = 1; i <= 10; i++) { fire('pointermove', { x: lerp(+a, +c, i / 10) * W, y: lerp(+b, +d, i / 10) * H }); await tick(); } fire('pointerup', { x: +c * W, y: +d * H }); },
    tap: async (a, b, tick) => { const p = a === 'nest' ? stage.screenOf(spots.nest()) : { x: +a * innerWidth, y: +b * innerHeight }; fire('pointerdown', p); for (let i = 0; i < 3; i++) await tick(); fire('pointerup', p); },
  },
  summary: () => ({ sound: S.sound, giant: { stir: S.stir, awake: S.awake, calm: S.calm, drowsy: S.drowsy, float: FL.on, y: +giant.position.y.toFixed(2), lids: GI.lid.map(x => +x.toFixed(2)), breath: +GI.b.toFixed(2) },
    on: G.on, bubble: +bubR().toFixed(2), wake: WK.on, band: BD.t > 0, toes: TT.t > 0, birds: BR.t > 0, horn: +IN.horn.fly.toFixed(2), ...(X ? { r2: { arrived: ['dawn', 'sun'], dawn: +X.k.toFixed(2), did: X.did } } : {}) }),
};
if (X) play.asks2 = C.R2.words.map((x, i) => ({ say: C.R2.asks[i], thing: T.R2.THING[x.w], want: 'did=' + x.w, words: [x.w] }));      // 2판의 새 부탁: 문장은 자료의 것 · 들어준 것 = 아이가 방금 재웠다 · 깨웠다
giantStep(1 / 60); worldStep(1 / 60); if (X) dawnStep(1 / 60); far.pos.copy(far.to); s.y = surfW(s.pos.x, s.pos.z);
C.start(play);
