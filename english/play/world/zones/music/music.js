/* 영어 원더랜드 · 음악 광장 M1 「빠르게 느리게」(Fast · Slow) — 연주하기(묶음 7-1 맛보기).
 * 해 질 녘 회전목마 광장. 큰 북을 누른다 — **누르는 빠르기가 세상의 빠르기**다: 오르골 가락 · 회전목마(돌기와 목마가 밖으로 벌어지는 정도) · 목마에 탄 몬스터 셋의 까딱임 ·
 * 고고의 춤 · 뒤 건물의 들썩임 · 깃발 · 등불이 전부 그 빠르기를 따른다. 낱말 · 수치 · 발견 거리는 자료(data/zones.js 의 acts.M1)에서만 온다.
 *
 * 박자를 재는 법(끝 조건 2 — 한 번 누르기에는 빠르기가 없다 — 를 이렇게 풀었다):
 *   · 북을 치는 것은 **회전목마를 한 번 미는 것**과 같다. 따로 떨어진 한 번(앞의 침이 WINDOW 초보다 오래됐거나 · 친 이가 바뀌었다)은 세상을 걷는 빠르기(T.TAKE)로 밀어 놓는다.
 *   · 이어 치면 침과 침 사이(가장 가까운 셋의 평균)가 빠르기다. 사이가 갑자기 달라지면(T.CHANGE 배) 평균을 버리고 새 사이를 바로 따른다.
 *   · 손을 멈추면 한 박(+조금)을 기다린 뒤 FADE 초에 걸쳐 0 까지 늘어진다 → 멈추면 모두 그 자세로 얼어붙는다(freeze) → THAW 초 뒤 혼자 천천히 되살아난다(가만둘 때의 광장).
 *   · "Fast!" = 그 빠르기가 FAST_AT 을 넘는 순간, "Slow!" = SLOW_AT 아래로 내려가는 순간(REARM 만큼 되돌아가야 다시 말한다). 그래서 한 번만 눌러도: 쿵 → 광장이 한 박 살아났다가 늘어지며 "Slow!" → 멈춘다.
 *   · 같은 낱말이 2.5초 안이라 못 나오면(목소리의 되풀이 막기) 그 빠르기에 머무는 동안 기다렸다가 말한다.
 * 가만둘 때(아무도 안 칠 때)는 회전목마가 T.IDLE 빠르기로 천천히 돌고 오르골이 난다 — 낱말은 북의 빠르기에서만 나온다.
 *
 * 확인: ?auto=enter,step:4 · …,tapRing,step:3 · ?nofirst&auto=press:drum,step:0.3,press:drum,step:0.3,press:drum,step:3(누르기만으로 Fast → Slow)
 *   beat:분당:초(그 빠르기로 그만큼 큰 북을 누른다 — 진짜 누르기와 같은 press()) · bell:번(종을 세상의 박에 맞춰 그만큼) · 발견 거리는 자료의 auto 그대로.
 * 소리는 전부 합성 · 임시(engine/sound.js 의 tone · hiss). 가락은 음표 목록(TUNE)이고 지금 빠르기로 한 음씩 낸다 — 낸 음은 summary().notes 에 [때, 차례, 음] 으로 남는다.
 *
 * 쉴 때 조르는 부탁(묶음 8-1 에서 더함 — 1판부터): play.askSt = { read('tempo' | 'started' | 'again' | 'resting' | 'ended'), at(물건, out), mime(낱말, 켬?), self(부탁) }.
 *   tempo = 아이가 치고 있는 북의 빠르기(아이가 안 칠 때는 NaN — 「이미 그 상태」로 치지 않는다). 자료의 물건 부탁 넷("Fast!" · "Slow!" · "Fast drum!" · "Slow drum!")이 이것으로 돈다.
 * 2판(학습설계 v1 — 판이 2 일 때만 만들고 · 받고 · 돈다. 1판은 그대로): 둥근 무대 뒤에 악단 무대가 서고(assets/music_r2.glb), 1판에 목마를 타던 몬스터 셋이 내려와 악기를 하나씩 든다 —
 *   실로폰(보보) · 나팔(모모) · 큰 나팔(토토). 큰 북까지 악기가 넷이다. **누른 몬스터의 악기만** 짧은 가락(T.R2.PHRASE 박)을 연주한다 → 쉬던 악기가 소리를 내는 순간 "Play!".
 *   악단이 모두 그치면(가락이 끝나면) 고고가 손가락 하나를 들고 "Again!". 목마는 빈 채로 돈다(1판의 발견 거리는 그대로 — 덜컹 · 날아오르기에는 악단이 대신 쏠리고 웃는다).
 *   새 부탁(자료 R2.asks): "Play!"(쉬는 악기를 울렸다 · started) · "Again!"(그친 악단을 다시 울렸다 · again — 악단이 그쳤을 때만 조른다).
 *   확인: ?round=2&auto=enter,step:4 · …,tapRing,step:3 · ?round=2&nofirst&auto=press:horn,step:8(Play! → Again!) · acts:4,ask:4,step:1,press:xylo,step:3 · acts:4,ask:5,step:1,press:tuba,step:3 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createAct } from '../../engine/act.js?v=81';
import { createActor, FACE } from '../../engine/actor.js';      // 껍데기(act.js)가 읽은 것과 같은 파일이어야 동작 클립과 표정표를 나눠 쓴다(주소 꼬리 없이)
import { tone, hiss, chirp } from '../../engine/sound.js';
import { clamp } from '../../engine/stage.js';

// ───────────────────────── 수치(자료에 없는 것: 구도 · 자리 · 연출의 때) ─────────────────────────
const T = {
  CAM: { AIM: [0, 2.0, 0], TILT: 8, FOV: 30, HALF_W: 4.0, MIN_DIST: 12.5 },
  SKY: ['#8d7cc0', '#f4b98a', '#ffdcae'], NIGHT: ['#17154a', '#43377c', '#c07f8c'],      // 해 질 녘(가운데가 자료의 look #f4b98a) → 등불이 다 켜진 밤
  HEMI: ['#f6c8c0', '#7d5f96', 0.78], SUN: { color: '#ffb478', power: 2.6, pos: [-6, 8, 7], box: [-9, 9, 9, -9] }, EXPOSURE: 0.95, DUSK: '#dcbccb',
  GROUND: -0.14, CAR: [0, -5.6],                    // 돌바닥 높이 · 회전목마 가운데(x, z) — tools/make_music.py 와 같다
  POST: [4.5, -2.0, 5.0],                           // 등불 기둥(|x|, z, 높이)
  DRUM: [0, 1.45], DRUM_TILT: 0.12, DRUM_R: 0.74, DRUM_H: 0.46,
  DRUM_S: [1.6, 1.75], CYMBAL: [2.6, 1.0], BELL: [-2.85, 1.55],
  AT_DRUM: [0, 0.3], AT_DANCE: [-1.75, 0.45], AT_SMALL: [1.45, 0.95],                    // 고고가 서는 자리: 북 뒤 · 춤추는 자리 · 작은 북 옆
  BOUNDS: { X: 3.3, Z0: -1.6, Z1: 2.6 },
  // 박자
  IDLE: 88,                                          // 가만둘 때 세상의 빠르기(분당)
  TAKE: 100,                                         // 따로 떨어진 한 번이 세상을 밀어 놓는 빠르기
  GRACE: 1.15,                                       // 한 박의 이만큼까지는 늘어지지 않는다
  CHANGE: 1.6,                                       // 사이가 이 배로 달라지면 새 빠르기를 바로 따른다
  MIN_IV: 0.09, MAX_BPM: 280,                        // 이보다 잦은 침은 한 번으로 친다 · 빠르기의 끝
  THAW: 4.0,                                         // 얼어붙은 뒤 혼자 되살아나기까지(초)
  FOLLOW_UP: 8, FOLLOW_DN: 6, FOLLOW_THAW: 0.7,      // 세상이 북의 빠르기를 따라가는 정도(1/초)
  TANGLE_HOLD: 3.0, TANGLE_COOL: 12,                 // 이만큼(초) 빠르면 고고 다리가 꼬인다 · 다시 꼬이기까지
  SLOWMO_AT: 48, SLOWMO_HOLD: 4.0,                   // 이 아래로 이만큼 이어 치면 달팽이가 나온다
  JOLT_WIN: 2.0,                                     // 빠르던 것이 이 안에 느려지면 덜컹
  BELL_TOL: 0.3,                                     // 종이 박에서 이만큼(박) 안이면 맞은 것
  IDLE_PLAY: 8,                                      // 가만두면 고고가 혼자 북을 톡톡 쳐 보기까지(초)
  // 회전목마
  CAR_W: 0.5, CAR_POW: 1.4,                          // 가만둘 때 도는 빠르기(라디안/초) · 빠르기에 따라 더 가파르게
  SWING_K: 0.42, PIV_R: 2.3, PIV_Y: 3.86, ROPE: 1.55, RIDER: 0.72, SEAT: [0, -0.76, -0.3],  // 목마가 밖으로 벌어지는 정도 · 줄을 건 고리(반지름 · 높이) · 줄 길이 · 탄 몬스터의 크기와 앉는 자리
  FLY: 5.6, FLY_C: [0, -2.4], FLY_R: [5.4, 4.5], FLY_Y: [3.7, 6.0],                      // 날아오른 목마가 광장을 도는 시간 · 길(가운데 · 반지름 · 앞과 뒤의 높이)
  LAMPS: 10, LAMPS_ON: 2, SAG: 0.8,                  // 등불 수 · 처음부터 켜진 수 · 줄이 처진 깊이
  SNAIL: { z: 2.95, x0: -4.6, x1: 4.6, v: 0.42 },
  // 고고가 해 보이는 차례(초 — 앞의 침으로부터)
  SHOW_FAST: [0, 0.3, 0.3, 0.3, 0.3, 0.3], SHOW_SLOW: [1.0, 1.0, 1.0],
  COL: ['#ef7b62', '#57b7b0', '#ffd35c', '#9d7fd0'],
  // 2판 — 악단(판이 2 일 때만 쓴다). who = 1판 목마의 몬스터 차례(0 모모 · 1 보보 · 2 토토) · at = 선 자리(x, z) · face = 보는 쪽(라디안)
  R2: { Z: -1.3, TOP: 0.7, SIZE: 0.92, MID: 0.62, HEAD: 1.35, PICK: 0.62, RING_R: 0.66, MALLET: 0.62,
    BAND: [{ inst: 'xylo', who: 1, at: [-1.62, -1.25], face: 0.22 }, { inst: 'horn', who: 0, at: [0, -1.4], face: 0 }, { inst: 'tuba', who: 2, at: [1.62, -1.25], face: -0.22 }],
    PHRASE: 8, MIN_BPM: 72,                         // 한 번 누르면 이만큼(박) 연주한다 · 악단의 박은 세상의 빠르기를 따르되 이보다 느려지지 않는다(얼어붙은 광장에서도 누른 악기는 운다)
    KEEP: 2.0,                                      // 아이가 방금 울린 것을 「방금」으로 치는 시간(askSt.read('started' · 'again'))
    AGAIN_SAY: 0.35, FINGER: 1.2, AGAIN_WAIT: 3.0,  // 손가락을 들고 "Again!" 까지 · 손가락을 든 채 머무는 시간 · 고고가 바쁘면 이만큼까지 기다렸다가 그만둔다
    ARRIVE: 2.4, TWINKLE: 1.7,                      // 들어와서 악기가 통통 튀며 반짝이는 시간 · 그 뒤 쉬는 악기가 하나씩 반짝이는 사이(초)
    DEMO: [1, 0, 2], RING: [0, 2, 1],              // 해 보이기에서 고고가 부르는 악단 · 빛 고리를 띄울 차례(해 보인 것과 다른 쉬는 악기)
    WANT: { play: ['started=1', 'resting>=1'], again: ['again=1', 'ended=1'] } },     // 2판 부탁의 「들어준 것」과 앞 조건(자료 R2.words 의 이름으로)
};
// 2판 악단의 가락 — [박, 음(미디 번호)]. 한 번 누르면 PHRASE 박 동안 이것을 한 번 연주한다
const PAT = { horn: [[0, 76], [1, 79], [2, 84], [3, 79], [4, 81], [5, 79], [6, 76], [7, 72]],
  xylo: [[0, 72], [0.5, 76], [1, 79], [1.5, 84], [2, 79], [2.5, 76], [3, 72], [3.5, 76], [4, 74], [4.5, 77], [5, 81], [5.5, 86], [6, 81], [6.5, 77], [7, 74], [7.5, 79]],
  tuba: [[0, 48], [1, 55], [2, 48], [3, 55], [4, 43], [5, 50], [6, 43], [7, 48]] };
// 가락(직접 지은 여덟 마디 · 4/4 · 다장조) — [음(미디 번호), 길이(박)]. 빠르기가 바뀌어도 차례는 그대로, 사이만 바뀐다
const TUNE = [[76, 1], [79, 1], [84, 1], [79, 1], [81, 1], [79, 1], [76, 2], [77, 1], [81, 1], [79, 1], [76, 1], [74, 1], [76, 1], [74, 2],
  [76, 1], [79, 1], [84, 1], [88, 1], [86, 1], [84, 1], [81, 2], [79, 0.5], [81, 0.5], [79, 1], [76, 1], [74, 1], [76, 1], [72, 2], [0, 1]];
const BASS = [48, 45, 41, 43, 48, 45, 43, 48];        // 마디 첫 박의 낮은 음
// 졸린 얼굴 · 하품(표정표에 없어 여기서 더한다 — 끝 보고 「엔진에 끼울 것」)
FACE.sleepy = FACE.sleepy || { eye: 0.96, lidU: 50, lidD: 16, pupil: 1.0, swirl: 0, mouth: { smile: 0.35 } };
FACE.yawn = FACE.yawn || { eye: 0.9, lidU: 84, lidD: 50, pupil: 0.9, swirl: 0, mouth: { open: 1 } };

const C = await createAct('M1', { cam: T.CAM, sky: T.SKY, hemi: T.HEMI, sun: T.SUN, exposure: T.EXPOSURE, home: [T.AT_DRUM[0], T.AT_DRUM[1], 0], bounds: T.BOUNDS, game: 'music-fast-slow', sparks: 320 });
const { scene, camera, stage, gogo, s, brain, fx, seen, first } = C, D = C.T, v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), v5 = new THREE.Vector3(), q1 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
const lerp = (a, b, k) => a + (b - a) * k, sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, toward = (k, dt) => 1 - Math.exp(-k * dt);
scene.fog = new THREE.Fog(T.SKY[1], 24, 70);

// ───────────────────────── 모형 ─────────────────────────
const [gl, riders, gl2] = await Promise.all([new GLTFLoader().loadAsync(new URL('../../assets/music.glb?v=1', import.meta.url).href), Promise.all(['momo', 'bobo', 'toto'].map(n => createActor(scene, { model: n }))),
  C.R2 ? new GLTFLoader().loadAsync(new URL('../../assets/music_r2.glb?v=1', import.meta.url).href) : null]);      // 2판의 악단 무대 · 악기는 판이 2 일 때만 받는다
let X = null;                                                                                                         // 2판의 악단(1판이면 null — 아래 「2판」 마디)
const part = {}; gl.scene.updateMatrixWorld(true); gl.scene.traverse(o => { if (o.isMesh) part[o.name] = o; });
const flatMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false }), winMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
for (const k in part) { const o = part[k]; o.castShadow = /^(drum|drumS|horse|cymStand|bellPost|bell|snail)$/.test(k); o.receiveShadow = /^(plaza|carBase|drum)$/.test(k); }
const far = new THREE.Mesh(new THREE.CircleGeometry(70, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b97a68', roughness: 1 })); far.position.y = T.GROUND - 0.02; scene.add(far);
scene.add(part.plaza, part.carBase, part.carSpin); part.sunset.material = flatMat; scene.add(part.sunset);
const houseMat = part.house0.material.clone(); houseMat.color.set(T.DUSK); const houses = []; for (let i = 0; part['house' + i]; i++) { const h = part['house' + i], w = part['win' + i]; scene.add(h); h.material = houseMat; w.material = winMat; h.attach(w); houses.push(h); }
const put = (o, x, y, z) => { o.position.set(x, y, z); scene.add(o); return o; };
// 악기: 큰 북(아이 쪽으로 기울였다) · 작은 북 · 심벌즈 · 종
const drum = put(part.drum, T.DRUM[0], 0, T.DRUM[1]); drum.rotation.x = T.DRUM_TILT;
const drumS = put(part.drumS, T.DRUM_S[0], 0, T.DRUM_S[1]); drumS.rotation.x = 0.16;
put(part.cymStand, T.CYMBAL[0], 0, T.CYMBAL[1]); const cymbal = put(part.cymbal, T.CYMBAL[0], 0.99, T.CYMBAL[1]); cymbal.rotation.x = 0.3;
const bellPost = put(part.bellPost, T.BELL[0], 0, T.BELL[1]), bell = put(part.bell, T.BELL[0], 1.56, T.BELL[1]);
const sticks = [0, 1].map(i => { const o = i ? part.stick.clone() : part.stick; o.castShadow = true; scene.add(o); return o; });
const snail = put(part.snail, T.SNAIL.x0, T.GROUND, T.SNAIL.z); snail.visible = false;
const IN = { drum: { sq: 0, v: 0 }, drumS: { sq: 0, v: 0 }, cymbal: { a: 0, v: 0 }, bell: { a: 0, v: 0 }, hop: 0, hopV: 0, st: [{ a: 0, v: 0 }, { a: 0, v: 0 }], turn: 0 };      // 악기의 용수철(납작 · 흔들림) · 북 위 북채가 튀는 높이
// 회전목마: 목마 넷(담요 색이 다르다) · 줄 · 처마의 꼬마전구
const car = { x: T.CAR[0], z: T.CAR[1], spin: 0, w: T.CAR_W, lift: 0, jolt: 0, joltV: 0, creak: 0 };
const ropeGeo = new THREE.CylinderGeometry(0.022, 0.022, 1, 6).translate(0, -0.5, 0), ropeMat = new THREE.MeshStandardMaterial({ color: '#ffe9a8', roughness: 0.6 });
const horses = T.COL.map((c, i) => {
  const g = new THREE.Group(), body = i ? part.horse.clone() : part.horse, sad = i ? part.saddle.clone() : part.saddle; sad.material = sad.material.clone(); sad.material.color.set(c); sad.castShadow = false;
  g.add(body, sad); g.rotation.order = 'YXZ'; scene.add(g); const rope = new THREE.Mesh(ropeGeo, ropeMat); scene.add(rope);
  return { g, rope, th: 0.1, thV: 0, pit: 0, pitV: 0, prev: new THREE.Vector3(), piv: new THREE.Vector3(), rider: C.R2 ? null : riders[i] || null };      // 2판: 몬스터는 목마에서 내려 악단 무대에 선다
});
for (const r of riders) { r.state.size = r.state.sizeTo = C.R2 ? T.R2.SIZE : T.RIDER; r.root.rotation.order = 'YXZ'; r.root.traverse(o => { if (o.isMesh) { o.receiveShadow = false; if (C.R2) o.castShadow = false; } }); r.lookAt(camera.position); }
const bulbMat = [new THREE.MeshBasicMaterial({ color: '#fff3c0', toneMapped: false }), new THREE.MeshBasicMaterial({ color: '#ff9a6a', toneMapped: false })], bulbGeo = new THREE.SphereGeometry(0.085, 8, 6);
for (let i = 0; i < 24; i++) { const b = new THREE.Mesh(bulbGeo, bulbMat[i % 2]), a = (i + 0.5) / 24 * Math.PI * 2; b.position.set(Math.cos(a) * 3.47, 4.02 - 0.2 * Math.abs(Math.sin(a * 6)), Math.sin(a) * 3.47); part.carSpin.add(b); }
// 등불 줄(두 기둥 사이 · 처져 있다) · 깃발 줄(기둥에서 바깥 위로)
const P0 = new THREE.Vector3(-T.POST[0], T.GROUND + T.POST[2], T.POST[1]), P1 = new THREE.Vector3(T.POST[0], T.GROUND + T.POST[2], T.POST[1]);
const onString = (a, b, sag, u, out) => out.lerpVectors(a, b, u).setY(lerp(a.y, b.y, u) - sag * 4 * u * (1 - u));
const stringLine = (a, b, sag) => { const pts = []; for (let i = 0; i <= 24; i++) pts.push(onString(a, b, sag, i / 24, new THREE.Vector3())); const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#6a4f7a' })); scene.add(l); return l; };
stringLine(P0, P1, T.SAG);
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,236,170,1)'); g.addColorStop(0.3, 'rgba(255,190,100,.55)'); g.addColorStop(1, 'rgba(255,160,80,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const lamps = Array.from({ length: T.LAMPS }, (_, i) => {
  const o = i ? part.lantern.clone() : part.lantern; o.material = o.material.clone(); o.material.emissive = new THREE.Color('#ffae4a'); o.material.emissiveIntensity = 0; o.castShadow = false; onString(P0, P1, T.SAG, (i + 0.5) / T.LAMPS, o.position); scene.add(o);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); glow.position.set(0, -0.3, 0); glow.scale.setScalar(1.3); o.add(glow);
  return { o, glow, on: false, k: 0, pop: 0, popV: 0 };
});
const LAMP_ORDER = [0, 9, 4, 5, 2, 7, 1, 8, 3, 6];      // 켜지는 차례(양 끝 둘은 처음부터 켜져 있다)
const flagGeo = part.flag.geometry, flagMat = new THREE.MeshStandardMaterial({ vertexColors: false, side: THREE.DoubleSide, roughness: 0.9 }), FLAGS = [];
for (const sx of [-1, 1]) { const a = sx < 0 ? P0 : P1, b = new THREE.Vector3(sx * 11.5, 7.4, -9.5); stringLine(a, b, 0.7); for (let i = 0; i < 9; i++) FLAGS.push({ p: onString(a, b, 0.7, (i + 0.7) / 9.6, new THREE.Vector3()), ph: i * 1.3 + sx }); }
const flags = new THREE.InstancedMesh(flagGeo, flagMat, FLAGS.length), fm = new THREE.Matrix4(), fe = new THREE.Euler(), fc = new THREE.Color(); flags.frustumCulled = false; scene.add(flags);
FLAGS.forEach((f, i) => flags.setColorAt(i, fc.set(T.COL[i % 4])));
// 별(등불이 다 켜지면 뜬다)
const starGeo = new THREE.BufferGeometry(); { const p = [], rnd = (() => { let x = 7; return () => (x = (x * 16807) % 2147483647) / 2147483647; })(); for (let i = 0; i < 260; i++) p.push((rnd() - 0.5) * 60, 5.5 + rnd() * 22, -19 - rnd() * 4); starGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); }
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#fff6d0', size: 0.62, map: glowTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); stars.frustumCulled = false; scene.add(stars);
const NIGHT = { k: 0, to: 0, c: [0, 1, 2].map(() => new THREE.Color()), a: T.SKY.map(c => new THREE.Color(c)), b: T.NIGHT.map(c => new THREE.Color(c)) };

// ───────────────────────── 박자 ─────────────────────────
const R = { t: 0, state: 'idle', who: null, last: -99, ivs: [], base: 0, tap: 0, fastArmed: true, slowArmed: false, fastT: 0, slowT: 0, slowDone: false, liftT: 0, fastAt: -99, frozenT: 0, kidIdle: 0 };
const Wd = { bpm: T.IDLE, beat: 0, pulse: 0, n: 0 };                                     // 세상의 빠르기 · 흘러간 박 · 박의 뜀(1 → 0) · 지나간 박의 수
const G = { at: 'drum', sticks: 'hand', stickK: 1, showing: false, words: 0, tangleCool: 0, down: 0, eye: 0, want: null, namedDrum: false };
const L = { on: false, t: 0, armed: true }, SN = { on: false, x: T.SNAIL.x0 }, M = { i: 0, next: 0, n: 0, ok: true, log: [], bar: 0, beats: 0 };
const drumTop = (out = new THREE.Vector3(), x = 0, z = 0, up = 0) => drum.localToWorld(out.set(x, T.DRUM_H + up, z));
const spots = { gogo: () => v3.set(s.pos.x, s.y + 0.6, s.pos.z), drum: () => drumTop(v3), drumS: () => drumS.localToWorld(v3.set(0, 0.63, 0)), cymbal: () => v3.copy(cymbal.position), bell: () => v3.set(bell.position.x, bell.position.y - 0.32, bell.position.z) };
const wordAt = { drum: () => drumTop(v4, 0, 0, 0.35), bell: () => v4.set(bell.position.x, bell.position.y + 0.15, bell.position.z) };

/** 북 · 작은 북 · 심벌즈를 한 번 쳤다(who = 'kid' | 'gogo') — 빠르기를 다시 잰다. */
function beatHit(who) {
  const t = R.t, iv = t - R.last; if (R.state === 'play' && who === R.who && iv < T.MIN_IV) return;
  if (R.state !== 'play' || who !== R.who || iv > D.WINDOW) { R.ivs.length = 0; R.base = clamp(Math.max(Wd.bpm, T.TAKE), T.TAKE, T.MAX_BPM); }      // 따로 떨어진 한 번: 세상을 걷는 빠르기로 민다
  else {
    const m = R.ivs.length ? R.ivs.reduce((a, b) => a + b, 0) / R.ivs.length : 0; if (m && (iv > m * T.CHANGE || iv < m / T.CHANGE)) R.ivs.length = 0;
    R.ivs.push(iv); if (R.ivs.length > 3) R.ivs.shift(); R.base = clamp(60 / (R.ivs.reduce((a, b) => a + b, 0) / R.ivs.length), 1, T.MAX_BPM);
    if (who === 'kid' && R.base <= D.SLOW_AT && t - R.fastAt < T.JOLT_WIN) jolt();                        // 빠르게 치다 갑자기 느리게 → 덜컹
  }
  if (R.state === 'frozen') thaw(); R.state = 'play'; R.who = who; R.last = t; R.tap = R.base;
}
function freeze() { R.state = 'frozen'; R.frozenT = 0; R.tap = 0; R.slowArmed = false; R.fastArmed = true; G.eye = 0; if (R.who === 'kid') seen.add('freeze'); tone(180, 60, 0.5, { type: 'sawtooth', g: 0.03 }); }
function thaw() { gogo.mixer.timeScale = 1; for (const r of riders) r.mixer.timeScale = 1; }
function tempoStep(dt) {
  R.t += dt; R.kidIdle += dt;
  if (R.state === 'play') {
    const gap = R.t - R.last, grace = 60 / R.base * T.GRACE; R.tap = gap <= grace ? R.base : R.base * (1 - (gap - grace) / D.FADE); if (R.tap <= 0) freeze();
  }
  if (R.state === 'frozen' && (R.frozenT += dt) > T.THAW) { R.state = 'idle'; thaw(); }
  const playing = R.state === 'play', by = R.who === 'gogo' ? 'gogo' : 'drum', where = R.who === 'gogo' ? null : wordAt.drum;
  if (playing) {
    if (R.tap < D.FAST_AT - D.REARM) R.fastArmed = true; if (R.tap > D.SLOW_AT + D.REARM) R.slowArmed = true;
    if (R.fastArmed && R.tap >= D.FAST_AT && C.shout('fast', where, { by })) { R.fastArmed = false; said(); }
    if (R.slowArmed && R.tap < D.SLOW_AT && C.shout('slow', where, { by, cls: 'small' })) { R.slowArmed = false; said(); }
    if (R.tap >= D.FAST_AT) R.fastAt = R.t;
  }
  R.fastT = playing && R.tap >= D.FAST_AT ? R.fastT + dt : 0;
  R.liftT = playing && R.tap >= D.LIFT_AT ? R.liftT + dt : Math.max(0, R.liftT - 2 * dt);
  if (playing && R.tap > 0 && R.tap <= T.SLOWMO_AT && R.base <= T.SLOWMO_AT) { if ((R.slowT += dt) >= T.SLOWMO_HOLD && !R.slowDone) { R.slowDone = true; slowmo(); } } else { R.slowT = 0; R.slowDone = false; }
  if (R.liftT >= D.LIFT_HOLD && L.armed && !L.on) liftOff(); if (!L.on && R.liftT < 0.5) L.armed = true;
  // 세상이 따라간다
  const to = playing ? R.tap : R.state === 'idle' ? T.IDLE : 0, k = R.state === 'idle' ? T.FOLLOW_THAW : to > Wd.bpm ? T.FOLLOW_UP : T.FOLLOW_DN;
  Wd.bpm += (to - Wd.bpm) * toward(k, dt); if (R.state === 'frozen' && Wd.bpm < 4) Wd.bpm = 0;
  const b0 = Wd.beat; Wd.beat += Wd.bpm / 60 * dt; if (Math.floor(Wd.beat) > Math.floor(b0)) { Wd.pulse = 1; Wd.n++; onBeat(); }
  Wd.pulse *= Math.exp(-(3 + Wd.bpm / 28) * dt);
}
const said = () => { if (G.showing && ++G.words >= 2) play.first.done = true; };
function onBeat() { for (const r of riders) r.state.sizeV += 0.55; if (Wd.n % 2 === 0) { const a = bulbMat[0].color.getHex(); bulbMat[0].color.setHex(bulbMat[1].color.getHex()); bulbMat[1].color.setHex(a); } }

// ───────────────────────── 가락(오르골) ─────────────────────────
const hz = m => 440 * 2 ** ((m - 69) / 12);
function musicStep() {
  while (Wd.beat >= M.next) {
    const [m, len] = TUNE[M.i], sec = 60 / Math.max(Wd.bpm, 30), droop = R.state === 'play' && R.tap < R.base ? 2 ** (-3 * (1 - R.tap / R.base) / 12) : 1, duck = C.voice.talking ? 0.4 : 1;
    if (m) { const f = hz(m) * droop, d = clamp(0.9 * sec * len, 0.22, 1.3); tone(f, f, d, { type: 'triangle', g: 0.07 * duck }); tone(f * 2, f * 2, d * 0.5, { g: 0.022 * duck });
      M.log.push([+R.t.toFixed(2), M.i, m]); if (M.log.length > 12) M.log.shift(); M.n++; }
    if (M.beats % 4 === 0) { const f = hz(BASS[(M.beats / 4) % 8 | 0]) * droop; tone(f, f, clamp(sec * 1.6, 0.3, 1.6), { g: 0.05 * duck }); }
    M.beats += len; M.next += len; M.i = (M.i + 1) % TUNE.length; if (M.i === 0) { M.bar++; if (M.beats % 32 !== 0) M.ok = false; M.beats = 0; }
  }
}

// ───────────────────────── 누르기 ─────────────────────────
/** 악기 하나를 한 번 눌렀다. 진짜 손가락 · 확인용 명령 · 고고가 다 이 길로 온다. */
function press(name, who = 'kid') {
  const kid = who === 'kid', soft = who === 'soft';
  if (X && X.by[name]) { if (kid) { R.kidIdle = 0; if (G.show || G.sticks === 'hand') stepAside(); } bandStart(X.by[name], who); return; }      // 2판: 악단의 악기 — 누른 것만 운다
  if (name === 'drum') {
    IN.drum.v += soft ? 1.2 : 4.2; if (!soft) { tone(118, 44, 0.26, { g: 0.5 }); hiss(0.07, { g: 0.1, f: 300, q: 0.7 }); stage.shake(kid ? 0.035 : 0.02); fx.spark(drumTop(v5, 0, 0, 0.05), '#fff3c4', 5, 0.3, 1.2); } else tone(140, 80, 0.12, { g: 0.12 });
    if (!kid) { IN.st[IN.turn ^= 1].v += soft ? 14 : 24; }
    if (kid) { IN.hopV = 2.6; if (!G.namedDrum) { G.namedDrum = true; C.name('drum', wordAt.drum); } }
  } else if (name === 'drumS') { IN.drumS.v += soft ? 1.5 : 4; tone(soft ? 250 : 230, 150, 0.11, { g: soft ? 0.1 : 0.32 }); hiss(0.07, { g: soft ? 0.03 : 0.1, f: 2600, q: 0.8 }); if (!soft) fx.spark(spots.drumS(), '#c8f0ff', 3, 0.15, 1); }
  else if (name === 'cymbal') { IN.cymbal.v += 9; hiss(0.55, { g: 0.13, f: 6200, q: 0.6 }); tone(3100, 2900, 0.3, { type: 'triangle', g: 0.03 }); fx.spark(spots.cymbal(), '#ffe58a', 6, 0.25, 1.6); }
  else if (name === 'bell') { ringBell(); return; }
  else if (name === 'gogo') { R.kidIdle = 0; if (R.state !== 'frozen') { s.sizeV += 1.6; C.say('giggle'); gogo.setMood('joy', 0.8); } return; }
  if (kid && (G.show || G.sticks === 'hand')) stepAside();                                // 아이가 치면 고고는 하던 것을 멈추고 물러나 춤춘다
  if (!soft) { beatHit(who); if (kid) R.kidIdle = 0; }
}
function ringBell() {
  IN.bell.v += 7 * (IN.bell.a >= 0 ? 1 : -1); tone(1318, 1310, 0.9, { g: 0.13 }); tone(2637, 2630, 0.45, { g: 0.05 }); C.name('bell', wordAt.bell); R.kidIdle = 0;
  const ph = Wd.beat % 1, d = Math.min(ph, 1 - ph), next = LAMP_ORDER.find(i => !lamps[i].on);
  if (next === undefined) { fx.spark(v5.set((Math.random() - 0.5) * 9, 5 + Math.random() * 2, -6), '#fff6d0', 4, 0.2, 0.6, { up: true }); return; }
  if (Wd.bpm < 20 || d <= T.BELL_TOL) { lightLamp(next); if (lamps.every(l => l.on)) { seen.add('lamps'); NIGHT.to = 1; chirp('wow', C.voiceK()); gogo.setMood('wow', 1.6); } }
  else lamps[next].popV += 2;                                                             // 박을 놓쳤다: 그 등불이 까딱만 한다
}
function lightLamp(i, quiet) { const l = lamps[i]; l.on = true; l.popV += 5; if (!quiet) { fx.spark(v5.copy(l.o.position).setY(l.o.position.y - 0.3), '#ffd27a', 8, 0.12, 1); tone(880 + i * 60, 900 + i * 60, 0.18, { type: 'triangle', g: 0.06 }); } }
for (let i = 0; i < T.LAMPS_ON; i++) { lightLamp(LAMP_ORDER[i], true); lamps[LAMP_ORDER[i]].k = 1; lamps[LAMP_ORDER[i]].popV = 0; }
/** 화면의 한 점이 어느 악기 위인가. */
const PICK = { drum: 0.95, drumS: 0.52, cymbal: 0.55, bell: 0.45, gogo: 0.5 };
function pick(x, y) {
  let best = null, bd = 1;
  for (const k in PICK) { const c = spots[k](), a = stage.screenOf(c), b = stage.screenOf(v5.copy(c).addScaledVector(v4.set(1, 0, 0).applyQuaternion(camera.quaternion), PICK[k])), d = Math.hypot(a.x - x, a.y - y) / Math.max(8, Math.hypot(b.x - a.x, b.y - a.y)); if (d < bd) { bd = d; best = k; } }
  return best;
}

// ───────────────────────── 2판: 악단(판이 2 일 때만 만들고 · 돈다) ─────────────────────────
const fwd = new THREE.Vector3(), v6 = new THREE.Vector3(), v7 = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0);
const bandSpot = (m, out = new THREE.Vector3()) => out.set(m.x, T.R2.TOP + T.R2.MID * m.actor.state.size, m.z);
const bandWord = m => v4.set(m.x, T.R2.TOP + T.R2.HEAD * m.actor.state.size, m.z);
const faceSide = m => clamp(Math.atan2(m.x - s.pos.x, m.z - s.pos.z), -1.2, 1.2);         // 뒤에 선 악단 쪽으로 몸을 반쯤 돌린다(얼굴은 아이 쪽에 남게)
if (C.R2) {
  const p2 = {}; gl2.scene.traverse(o => { if (o.isMesh) p2[o.name] = o; });
  const stand = put(p2.band, 0, 0, T.R2.Z); stand.castShadow = false; stand.receiveShadow = true;
  const mallets = [0, 1].map(() => { const o = part.stick.clone(); o.castShadow = false; o.scale.setScalar(T.R2.MALLET); scene.add(o); return o; });
  X = { stand, mallets, bb: 0, mem: [], by: {}, ringI: -1, ended: false, startT: 99, againT: 99, agPend: -1, lastBy: '', tw: 0.5, arrive: T.R2.ARRIVE, plays: 0, agains: 0 };
  T.R2.BAND.forEach((b, i) => {
    const actor = riders[b.who], inst = p2[b.inst]; inst.castShadow = false; inst.rotation.order = 'YXZ'; scene.add(inst);
    actor.place(b.at[0], b.at[1], b.face); actor.state.y = T.R2.TOP; actor.state.target = null; actor.root.rotation.set(0, b.face, 0);
    if (b.inst === 'xylo') { inst.position.set(b.at[0] + Math.sin(b.face) * 0.44, T.R2.TOP, b.at[1] + Math.cos(b.face) * 0.44); inst.rotation.y = b.face; }
    const m = { i, name: b.inst, actor, inst, x: b.at[0], z: b.at[1], face: b.face, pat: PAT[b.inst], on: false, t0: 0, ni: 0, k: 0, pop: 0, popV: 0 };
    X.mem.push(m); X.by[b.inst] = m; spots[b.inst] = () => bandSpot(m, v3); PICK[b.inst] = T.R2.PICK;
  });
}
/** 악단의 악기 하나를 울린다(who = 'kid' | 'gogo'). 쉬던 악기면 첫 음과 함께 "Play!" — 이미 우는 중이면 가락을 처음부터 다시(낱말 없음). */
function bandStart(m, who) {
  const kid = who === 'kid', by = kid ? m.name : 'gogo';
  m.popV += 4; m.actor.state.sizeV += 1.2;
  if (m.on) { m.t0 = X.bb; m.ni = 0; bandNotes(m); return; }
  const silent = !X.mem.some(q => q.on);
  if (kid) { X.startT = 0; if (silent && (X.ended || (C.req.now && C.req.now.words[0] === 'again'))) X.againT = 0; }      // 그친 악단을 다시 울렸다(또는 "Again!" 을 조를 때 울렸다)
  m.on = true; m.t0 = X.bb; m.ni = 0; X.ended = false; X.agPend = -1; X.plays++;
  bandNotes(m); m.actor.setMood('joy', 1.2);
  C.shout('play', bandWord(m), { by, gap: X.lastBy && X.lastBy !== by ? 0.6 : undefined }); X.lastBy = by;
}
function bandNotes(m) { while (m.ni < m.pat.length && X.bb - m.t0 >= m.pat[m.ni][0] - 1e-6) bandNote(m, m.pat[m.ni++][1]); }
function bandNote(m, midi) {
  const f = hz(midi), duck = C.voice.talking ? 0.45 : 1, a = m.actor;
  if (m.name === 'horn') { tone(f, f, 0.32, { type: 'square', g: 0.03 * duck }); tone(f * 2, f * 2, 0.2, { type: 'triangle', g: 0.015 * duck }); }
  else if (m.name === 'xylo') { tone(f, f, 0.28, { g: 0.08 * duck }); tone(f * 4, f * 4, 0.06, { g: 0.02 * duck }); a.act('drumHit'); }
  else { tone(f, f * 0.98, 0.42, { type: 'sawtooth', g: 0.035 * duck }); tone(f / 2, f / 2, 0.4, { g: 0.06 * duck }); }
  m.popV += m.name === 'xylo' ? 2 : 3; a.state.sizeV += 0.45;
  fx.spark(m.name === 'xylo' ? v5.copy(m.inst.position).setY(T.R2.TOP + 0.55) : v5.copy(m.inst.position), T.COL[m.i + 1], 2, 0.12, 0.9, { up: true, life: [0.5, 0.9] });
}
/** 들어온 뒤 매 장면: 악단의 박 · 가락 · 몸짓 · 반짝임 · 「Again!」의 때. */
function bandStep(dt) {
  X.bb += Math.max(Wd.bpm, T.R2.MIN_BPM) / 60 * dt; X.startT += dt; X.againT += dt;
  const was = X.mem.some(q => q.on), frozen = R.state === 'frozen';
  for (const m of X.mem) {
    const a = m.actor;
    if (m.on) { bandNotes(m); if (X.bb - m.t0 >= T.R2.PHRASE) { m.on = false; a.state.act = null; } else if (m.name !== 'xylo' && !a.state.act) a.act('blow', { hold: 0.2 }); }
    m.popV += (-90 * m.pop - 9 * m.popV) * dt; m.pop += m.popV * dt; m.k += ((m.on ? 1 : 0) - m.k) * toward(7, dt);
    const ar = X.arrive + m.i * 0.2; if (X.arrive > 0 && Math.floor(ar / 0.6) !== Math.floor((ar - dt) / 0.6)) { m.popV += 3.5; a.state.sizeV += 0.5; }      // 들어온 직후: 악기가 차례로 통통
    if (!(J.t > 0) && a.state.moodFor <= 0) a.setMood(m.on ? 'joy' : Wd.bpm >= D.FAST_AT ? 'joy' : Wd.bpm > 5 && Wd.bpm < D.SLOW_AT ? 'sleepy' : 'smile', 0.3);
    a.state.pos.set(m.x, 0, m.z); a.state.y = T.R2.TOP; a.state.target = null; a.state.faceTo = null; a.state.heading = m.face;
    a.mixer.timeScale = frozen && !m.on ? 0 : 1; a.update(dt);
    const pl = m.on ? 1 : Wd.pulse; a.nudge('head', 12 * pl * (m.on ? 0.6 : 1), 0, (m.i % 2 ? 6 : -6) * Wd.pulse); a.nudge('belly', 5 * Wd.pulse);
  }
  if (was && !X.mem.some(q => q.on)) { X.ended = true; X.agPend = 0; }                       // 악단이 다 그쳤다 — 고고가 손가락 하나를 들 차례
  if (X.arrive > 0) X.arrive -= dt;
  if ((X.tw -= dt) <= 0) { X.tw = X.arrive > 0 ? 0.4 : T.R2.TWINKLE; const rest = X.mem.filter(q => !q.on); if (rest.length) { const m = rest[(X.plays + Math.floor(R.t / T.R2.TWINKLE)) % rest.length]; fx.spark(m.name === 'xylo' ? v5.copy(m.inst.position).setY(T.R2.TOP + 0.55) : v5.copy(m.inst.position), '#fff3c4', 3, 0.16, 0.7); m.popV += 1.5; } }
  if (X.agPend >= 0) {
    X.agPend += dt;
    if (X.agPend > T.R2.AGAIN_WAIT) X.agPend = -1;
    else if (!brain.busy && !brain.B.hop && !s.target && !C.req.active && G.down <= 0 && G.at !== 'walk' && !G.mime) { X.agPend = -1; sayAgain(); }
  }
}
/** 가락이 끝났다 — 고고가 손가락 하나를 들고 "Again!". */
function sayAgain() {
  brain.run(async tok => {
    s.act = null; s.faceTo = 0; gogo.lookAt(camera.position); gogo.act('oneMore', { hold: T.R2.FINGER, lock: true }); gogo.setMood('smile', 1);
    await brain.wait(tok, T.R2.AGAIN_SAY); C.shout('again', null, { by: 'gogo' }); X.agains++; gogo.setMood('joy', 1.2); await brain.wait(tok, T.R2.FINGER);
  });
}
/** 악기를 몬스터 몸에 붙인다(뼈가 움직인 뒤): 나팔은 입에(쉴 때는 배 앞으로 내린다) · 큰 나팔은 배 앞 · 실로폰 채는 두 손에. */
function bandAfter() {
  for (const m of X.mem) {
    const a = m.actor, S = a.state.size, h = m.face, k = m.k; fwd.set(Math.sin(h), 0, Math.cos(h));
    if (m.name === 'horn') {
      a.bones.head.getWorldPosition(v6); v7.copy(v6).addScaledVector(fwd, 0.12 * S).addScaledVector(UP, -0.36 * S).add(v5.set(Math.cos(h), 0, -Math.sin(h)).multiplyScalar(0.36 * S)); v6.addScaledVector(fwd, 0.17 * S).addScaledVector(UP, -0.1 * S);      // 쉴 때는 옆구리에 나팔꽃을 위로 · 불 때는 입에
      m.inst.position.lerpVectors(v7, v6, k); m.inst.rotation.set(lerp(-1.25, -0.14, k) + 0.08 * m.pop, h, 0); m.inst.scale.setScalar(S * 1.35 * (1 + 0.16 * m.pop));
    } else if (m.name === 'tuba') {
      a.bones.belly.getWorldPosition(v6); m.inst.position.copy(v6).addScaledVector(fwd, 0.3 * S).addScaledVector(UP, 0.02 * S);
      m.inst.rotation.set(0.12 * k + 0.05 * m.pop, h, Math.sin(X.bb * Math.PI) * 0.08 * k); m.inst.scale.setScalar(S * (1 + 0.12 * m.pop));
    } else {
      m.inst.scale.setScalar(1 + 0.04 * m.pop);
      X.mallets.forEach((st, i) => { a.bones['hand_' + (i ? 'L' : 'R')].getWorldPosition(v6); v7.copy(fwd).multiplyScalar(lerp(0.2, 0.8, k)).addScaledVector(DOWN, lerp(1, 0.6, k)).normalize(); st.position.copy(v6); st.quaternion.setFromUnitVectors(UP, v7); });
    }
  }
}
/** 2판의 해 보이기: 고고가 악단 하나를 손짓해 부른다 → 그 악기가 울기 시작한다 → "Play!" → 빛 고리는 다른 쉬는 악기에. 가락이 끝나면(그 뒤) 손가락 하나 → "Again!". */
function show2(n) {
  play.first.done = false; G.words = 0; G.show = true; const k = (n / 2 | 0) % 3, m = X.mem[T.R2.DEMO[k]]; X.ringI = T.R2.RING[k];
  brain.run(async tok => {
    s.act = null; s.target = null; s.faceTo = faceSide(m); gogo.lookAt(bandWord(m)); gogo.act('beckon'); await brain.wait(tok, 0.75);
    s.act = null; bandStart(m, 'gogo'); play.first.done = true; gogo.act('cheer', { mood: 'joy' }); await brain.wait(tok, 0.9);
    s.faceTo = 0; gogo.lookAt(camera.position); G.show = false;
    if (G.at === 'drum') { G.sticks = 'rest'; G.at = 'walk'; await brain.wait(tok, 0.2); await hopTo(tok, T.AT_DANCE, 0.3); G.at = 'dance'; }
  });
}
/** 부탁의 몸짓 도움: 고고가 몸으로 흉내 낸다(gogoStep 이 G.mime 을 읽는다). */
function mimeStep() {
  const w = G.mime;
  if (w === 'fast' || w === 'slow') { if (!s.act || s.act.name !== 'groove') gogo.act('groove'); if (gogo.acts.groove) gogo.acts.groove.timeScale = w === 'fast' ? 2.6 : 0.35; gogo.setMood(w === 'fast' ? 'wow' : 'sleepy', 0.3); gogo.pose('sway', w === 'slow' ? 0.7 : 0); s.y = w === 'fast' ? 0.1 * Math.abs(Math.sin(R.t * 8)) : 0; }
  else if (w === 'again') { gogo.pose('sway', 0); if (!s.act) gogo.act('oneMore', { hold: 0.8 }); }
  else { gogo.pose('sway', 0); if (!s.act || s.act.name !== 'beckon') gogo.act('beckon'); }
}

// ───────────────────────── 발견 거리 ─────────────────────────
function jolt() { if (car.jolt > 0.05) return; seen.add('jolt'); car.joltV = 1; car.jolt = 1; for (const h of horses) h.pitV += 5.5; tone(300, 170, 0.3, { type: 'sawtooth', g: 0.05 }); tone(90, 50, 0.2, { g: 0.3 }); stage.shake(0.06);
  for (const r of riders) { r.pose('lean', 1); r.setMood('wow', 0.5); } J.t = 0.55; }
const J = { t: 0 };
function slowmo() { seen.add('slowmo'); if (!SN.on) { SN.on = true; SN.x = T.SNAIL.x0; snail.visible = true; } G.want = 'yawn'; }
function liftOff() { L.on = true; L.t = 0; L.armed = false; seen.add('liftOff'); C.shout('hooray', null, { by: 'gogo' }); G.want = 'cheer'; for (const h of horses) fx.spark(h.piv, '#fff3c4', 6, 0.1, 1.5); tone(400, 1200, 0.5, { type: 'triangle', g: 0.1 }); for (const r of riders) r.setMood('joy', T.FLY); }
function gogoWants() {
  if (!G.want || brain.busy || s.target || brain.B.hop || G.at !== 'dance') { if (G.want === 'cheer' && G.down > 0) { gogo.setMood('joy', 2); G.want = null; } return; }
  const w = G.want; G.want = null;
  if (w === 'yawn') brain.run(async tok => { s.act = null; gogo.act('yawn'); gogo.setMood('yawn', 1.5); tone(300 * C.voiceK(), 170 * C.voiceK(), 1.1, { type: 'triangle', g: 0.1 }); await brain.wait(tok, 2.2); });
  else if (w === 'cheer') brain.run(async tok => { s.act = null; gogo.act('cheer', { mood: 'joy' }); C.say('joy'); await brain.wait(tok, 1.2); gogo.act('cheer', { mood: 'joy' }); await brain.wait(tok, 1.2); });
  else if (w === 'tangle') brain.run(async tok => { seen.add('tangle'); G.tangleCool = T.TANGLE_COOL; G.down = 3.6; s.act = null; gogo.act('tangleFall', { lock: true }); gogo.setMood('dizzy', 1.15); C.say('dizzy');
    await brain.wait(tok, 1.15); tone(95, 40, 0.2, { g: 0.4 }); stage.shake(0.04); gogo.setMood('joy', 2.2); await brain.wait(tok, 2.45); });
}

// ───────────────────────── 고고 ─────────────────────────
function stepAside() { G.sticks = 'rest'; G.showing = false; G.show = false; G.at = 'walk'; brain.run(async tok => { await hopTo(tok, T.AT_DANCE, 0.3); G.at = 'dance'; }); }
/** 폴짝 뛰어 자리를 옮긴다(걸으면 3초가 걸린다). */
async function hopTo(tok, p, face = 0) { s.act = null; C.say('hm'); brain.hop(p[0], p[1], 0, 'ground', 0.6); await brain.until(tok, () => !brain.B.hop, 2); s.faceTo = face; await brain.wait(tok, 0.15); }
/** 해 보이기: 북을 빠르게 → "Fast!" → 천천히 → "Slow!"(홀수 번째는 거꾸로) → 북채를 북 위에 올려놓고 물러선다. */
function show(n) {
  play.first.done = false; G.words = 0; G.show = true;
  brain.run(async tok => {
    if (G.at !== 'drum') { G.at = 'walk'; await hopTo(tok, T.AT_DRUM, 0); G.at = 'drum'; G.sticks = 'hand'; await brain.wait(tok, 0.4); }
    G.showing = true; s.act = null;
    const hits = n % 2 ? [0, 1.1, 1.1, 0.9, ...T.SHOW_FAST.slice(1), 0.3] : [...T.SHOW_FAST, ...T.SHOW_SLOW];
    for (const w of hits) { if (w) await brain.wait(tok, w); gogo.act('drumHit'); press('drum', 'gogo'); }
    await brain.wait(tok, 0.5); play.first.done = true; G.showing = false; G.show = false; G.sticks = 'rest'; G.at = 'walk'; await brain.wait(tok, 0.3); await hopTo(tok, T.AT_DANCE, 0.3); G.at = 'dance';
  });
}
/** 가만두면 혼자 북을 톡톡 쳐 본다(낱말 없음 · 세상의 빠르기를 바꾸지 않는다). */
function idlePlay() {
  R.kidIdle = 0;
  brain.run(async tok => {
    const big = G.at === 'drum'; if (!big) { G.at = 'walk'; await hopTo(tok, T.AT_SMALL, 0.5); }
    for (let i = 0; i < 3; i++) { s.act = null; gogo.act(big ? 'drumHit' : 'pat'); await brain.wait(tok, big ? 0.14 : 0.3); press(big ? 'drum' : 'drumS', 'soft'); await brain.wait(tok, i === 1 ? 0.7 : 0.4); }
    gogo.setMood('smile', 1.5); C.say('hm'); await brain.wait(tok, 0.8);
    if (!big) { await hopTo(tok, T.AT_DANCE, 0.3); G.at = 'dance'; }
  });
}
function gogoStep(dt) {
  const frozen = R.state === 'frozen', playing = R.state === 'play', free = !brain.busy && !s.target && !brain.B.hop, asking = C.req.active;      // asking = 쉴 때의 부탁을 조르는 중(그 몸짓 · 눈길 · 입을 덮어쓰지 않는다)
  G.tangleCool -= dt; if (G.down > 0) G.down -= dt;
  if (G.at === 'walk' && free) G.at = Math.hypot(s.pos.x - T.AT_DRUM[0], s.pos.z - T.AT_DRUM[1]) < 0.5 ? 'drum' : 'dance';      // 걷다가 일이 끊겼다 → 가까운 자리로 친다
  if (free && G.at === 'dance' && playing && R.who === 'kid' && R.fastT >= T.TANGLE_HOLD && G.tangleCool <= 0) G.want = 'tangle';
  gogoWants();
  if (free && G.mime) mimeStep();                                     // 부탁의 몸짓 도움(흉내)
  else if (free) {                                                    // 박자에 맞춰 몸을 흔든다(빠르기를 따라간다)
    if (!s.act || s.act.name !== 'groove') gogo.act('groove'); if (gogo.acts.groove) gogo.acts.groove.timeScale = clamp(Wd.bpm / 120, 0, 2.6);
    if (!asking) gogo.setMood(frozen ? 'idle' : playing && R.tap >= D.FAST_AT ? 'wow' : playing && R.tap < D.SLOW_AT ? 'sleepy' : 'smile', 0.25);
    gogo.pose('sway', playing && R.tap < D.SLOW_AT ? 0.7 : 0);
    s.y = G.at === 'dance' && playing && R.tap >= D.FAST_AT ? 0.1 * Math.abs(Math.sin(Wd.beat * Math.PI)) : 0;                    // 빠르면 발이 바빠진다(박마다 폴짝)
    if (R.state === 'idle' && R.kidIdle > T.IDLE_PLAY && (C.nofirst || first.F.acts >= C.LAB.firstTouch.untilActs) && !L.on && !asking) idlePlay();
  } else if (!brain.B.hop && G.down <= 0) s.y = 0;
  gogo.mixer.timeScale = frozen && !s.target && !(s.act && s.act.lock) && !asking ? 0 : 1;
  if (frozen && !asking) { G.eye += dt; const k = G.eye; if (k < 2.4) gogo.lookAt(v3.set(s.pos.x + Math.sin(k * 3.4) * 3, 1.0 + Math.cos(k * 2.1) * 0.5, s.pos.z + 3)); else gogo.lookAt(camera.position); }
  else if (!brain.busy && !asking) gogo.lookAt(camera.position);
}

// ───────────────────────── 회전목마 · 광장 ─────────────────────────
function carStep(dt) {
  const rate = Wd.bpm / T.IDLE, wTo = T.CAR_W * rate ** T.CAR_POW;
  car.joltV += (-60 * car.jolt - 9 * car.joltV) * dt; car.jolt += car.joltV * dt; J.t -= dt;
  car.w = wTo * (1 - clamp(car.jolt * 1.4, -0.4, 1.2)); car.spin += car.w * dt;
  const near = clamp(R.liftT / D.LIFT_HOLD, 0, 1); car.lift += ((L.on ? 0.15 : 0.32 * near * near) - car.lift) * toward(4, dt);     // 아주 빠르면 뜰 듯 말 듯
  part.carSpin.rotation.y = -car.spin; part.carSpin.position.y = T.GROUND + car.lift + (near > 0.3 && !L.on ? Math.sin(R.t * 40) * 0.012 * near : 0);
  if ((car.creak += Math.abs(car.w) * dt) > Math.PI / 2) { car.creak = 0; tone(250, 215, 0.16, { type: 'sawtooth', g: 0.012 }); }
  if (J.t <= 0 && J.t > -1) { J.t = -2; for (const r of riders) { r.pose('lean', 0); r.setMood('joy', 1.6); } chirp('giggle', 1.3); }
  if (L.on && (L.t += dt) >= T.FLY) { L.on = false; R.liftT = 0; }
  const u = L.on ? L.t / T.FLY : 0, fly = L.on ? sstep(0, 0.1, u) * (1 - sstep(0.86, 1, u)) : 0, bob = Wd.pulse * 0.07 * clamp(rate, 0.3, 1.6);
  horses.forEach((h, i) => {
    const a = car.spin + i * Math.PI / 2, cs = Math.cos(a), sn = Math.sin(a), thTo = Math.atan(T.SWING_K * car.w * car.w) + near * 0.35 + 0.05;
    h.thV += (26 * (thTo - h.th) - 5 * h.thV) * dt; h.th += h.thV * dt; h.pitV += (-40 * h.pit - 5 * h.pitV) * dt; h.pit += h.pitV * dt;
    h.piv.set(car.x + cs * T.PIV_R, T.PIV_Y + car.lift, car.z + sn * T.PIV_R);
    const len = T.ROPE - bob, r = T.PIV_R + len * Math.sin(h.th), g = h.g; v3.set(car.x + cs * r, h.piv.y - len * Math.cos(h.th), car.z + sn * r); let head = -a, roll = h.th, pitch = h.pit * 0.5;
    if (fly > 0) {                                                                        // 줄을 끊고 날아올라 광장을 한 바퀴
      const ph = a + u * Math.PI * 2 * 1.0, front = (1 + Math.sin(ph)) / 2; v4.set(T.FLY_C[0] + Math.cos(ph) * T.FLY_R[0], lerp(T.FLY_Y[1], T.FLY_Y[0], front) + Math.sin(u * 20 + i) * 0.25, T.FLY_C[1] + Math.sin(ph) * T.FLY_R[1]);
      v3.lerp(v4, fly); roll = lerp(roll, 0.35, fly); pitch = lerp(pitch, -0.25 + Math.sin(u * 20 + i) * 0.2, fly);
      if (Math.random() < 0.35) fx.spark(v3, T.COL[i], 1, 0.1, 0.4);
    }
    g.position.copy(v3); if (fly > 0.02) { v4.subVectors(v3, h.prev); if (v4.lengthSq() > 1e-8) head = Math.atan2(v4.x, v4.z); } h.prev.copy(v3);
    g.rotation.set(pitch, head, roll);
    h.rope.visible = fly < 0.02; if (h.rope.visible) { v4.subVectors(g.position, h.piv); const l = v4.length(); h.rope.position.copy(h.piv); h.rope.scale.set(1, l, 1); h.rope.quaternion.setFromUnitVectors(UP, v4.multiplyScalar(-1 / l)); }
    const m = h.rider; if (m) { g.updateMatrixWorld(true); g.localToWorld(v4.set(...T.SEAT)); m.state.pos.set(v4.x, 0, v4.z); m.state.y = v4.y; m.state.heading = head; m.state.target = null;
      m.mixer.timeScale = R.state === 'frozen' ? 0 : 1; if (!(J.t > 0) && m.state.moodFor <= 0) m.setMood(Wd.bpm >= D.FAST_AT ? 'joy' : Wd.bpm > 5 && Wd.bpm < D.SLOW_AT ? 'sleepy' : 'smile', 0.3);
      m.update(dt); m.root.rotation.x = pitch; m.root.rotation.z = roll; m.nudge('head', 14 * Wd.pulse, 0, (i % 2 ? 6 : -6) * Wd.pulse); m.nudge('belly', 5 * Wd.pulse); }
  });
}
function plazaStep(dt) {
  const rate = Wd.bpm / T.IDLE, p = Wd.pulse;
  for (const k of ['drum', 'drumS']) { const o = IN[k]; o.v += (-420 * o.sq - 16 * o.v) * dt; o.sq += o.v * dt; }
  const breathe = G.sticks === 'rest' && R.state !== 'play' ? 0.035 * Math.sin(R.t * 2.6) : 0;       // 내밀었을 때 북이 숨 쉬듯 부푼다
  drum.scale.set(1 + IN.drum.sq * 0.5 + breathe, 1 - IN.drum.sq + breathe * 0.6 + p * 0.02, 1 + IN.drum.sq * 0.5 + breathe); drumS.scale.set(1 + IN.drumS.sq * 0.5, 1 - IN.drumS.sq, 1 + IN.drumS.sq * 0.5);
  for (const k of ['cymbal', 'bell']) { const o = IN[k]; o.v += (-(k === 'bell' ? 46 : 150) * o.a - (k === 'bell' ? 2.2 : 5) * o.v) * dt; o.a += o.v * dt; }
  cymbal.rotation.set(0.3 + IN.cymbal.a * 0.5, 0, IN.cymbal.a * 0.35); bell.rotation.z = clamp(IN.bell.a, -1, 1) * 0.6 + p * 0.05;
  IN.hopV -= 16 * dt; IN.hop += IN.hopV * dt; if (IN.hop < 0) { IN.hop = 0; IN.hopV = IN.hopV < -1.2 ? -IN.hopV * 0.35 : 0; }
  houses.forEach((h, i) => { const on = (Wd.n + i) % 2 === 0 ? p : 0; h.scale.y += ((1 + on * 0.05 * clamp(rate, 0.4, 1.8)) - h.scale.y) * toward(22, dt); h.scale.x = h.scale.z = 2 - h.scale.y; });
  lamps.forEach((l, i) => { l.k += ((l.on ? 1 : 0) - l.k) * toward(6, dt); l.popV += (-90 * l.pop - 8 * l.popV) * dt; l.pop += l.popV * dt; l.o.scale.setScalar(1 + l.pop * 0.3); l.o.rotation.z = Math.sin(Wd.beat * Math.PI + i * 0.9) * 0.1 * clamp(rate, 0, 2) + l.pop * 0.2;
    l.o.material.emissiveIntensity = l.k * (1.3 + 0.4 * p); l.glow.material.opacity = l.k * (0.55 + 0.25 * p) * (0.6 + 0.4 * NIGHT.k); });
  FLAGS.forEach((f, i) => { fm.makeRotationFromEuler(fe.set(Math.sin(Wd.beat * Math.PI * 2 + f.ph) * (0.2 + 0.22 * clamp(rate, 0, 2)), 0.3, Math.sin(Wd.beat * Math.PI + f.ph) * 0.12)); fm.setPosition(f.p); flags.setMatrixAt(i, fm); }); flags.instanceMatrix.needsUpdate = true;
  if (R.state === 'play' && R.tap >= D.FAST_AT && Math.random() < 0.5) { const a = Math.random() * Math.PI * 2; fx.spark(v5.set(car.x + Math.cos(a) * 3.5, 4 + car.lift, car.z + Math.sin(a) * 3.5), T.COL[Math.random() * 4 | 0], 1, 0.1, 1.4, { life: [0.5, 1] }); }
  if (SN.on) { SN.x += T.SNAIL.v * dt; const wob = Math.sin(R.t * 3); snail.position.set(SN.x, Math.hypot(SN.x, T.SNAIL.z - 0.5) < 3.66 ? 0 : T.GROUND, T.SNAIL.z); snail.scale.set(1 + 0.12 * wob, 1 - 0.06 * wob, 1); if (SN.x > T.SNAIL.x1) { SN.on = false; snail.visible = false; } }
  if (Math.abs(NIGHT.to - NIGHT.k) > 0.002) {                                             // 등불이 다 켜졌다 → 밤이 내리고 별이 뜬다
    NIGHT.k += (NIGHT.to - NIGHT.k) * toward(1.1, dt); const k = NIGHT.k; stage.setSky(NIGHT.c.map((c, i) => '#' + c.copy(NIGHT.a[i]).lerp(NIGHT.b[i], k).getHexString()));
    stars.material.opacity = k; stage.hemi.intensity = lerp(T.HEMI[2], 0.5, k); stage.sun.intensity = lerp(T.SUN.power, 0.9, k); houseMat.color.set(T.DUSK).lerp(fc.set('#6f5f9c'), k); scene.fog.color.copy(NIGHT.c[1]); far.material.color.set('#b97a68').lerp(fc.set('#6a5a92'), k * 0.6);
  }
}
/** 북채: 고고 손에 들렸거나(아래팔을 따라 뻗는다) · 북 위에 엇갈려 놓였거나(아이가 치면 튄다). */
function sticksAfter(dt) {
  G.stickK = G.sticks === 'hand' ? Math.min(1, G.stickK + dt * 5) : Math.max(0, G.stickK - dt * 5); const k = toward(G.stickK > 0.99 || G.stickK < 0.01 ? 60 : 12, dt);
  sticks.forEach((st, i) => {
    const sd = i ? 1 : -1;
    if (G.sticks === 'hand') { const hb = gogo.bones['hand_' + (i ? 'L' : 'R')], fb = gogo.bones['fore_' + (i ? 'L' : 'R')]; hb.getWorldPosition(v3); fb.getWorldPosition(v4); const o = IN.st[i]; o.v += (-300 * o.a - 22 * o.v) * dt; o.a += o.v * dt; const dn = clamp(o.a, -0.2, 1);      // 치켜든 북채가 칠 때마다 북 위로 내리꽂힌다
      v5.subVectors(v3, v4).normalize().multiplyScalar(0.25).add(v4.set(sd * 0.12, lerp(0.95, -0.28, dn), lerp(0.4, 1, dn)).applyAxisAngle(UP, s.heading)).normalize(); q1.setFromUnitVectors(UP, v5); }
    else { drumTop(v3, sd * 0.1, 0.05 - i * 0.06, 0.035 + i * 0.05 + IN.hop * (1 + i * 0.3)); v5.set(sd * 0.82, 0.02 + IN.hop * 0.5 * sd, -0.57).applyQuaternion(drum.quaternion).normalize(); q1.setFromUnitVectors(UP, v5); v3.addScaledVector(v5, -0.24); }
    st.position.lerp(v3, k); st.quaternion.slerp(q1, k);
  });
}

// ───────────────────────── 놀이 ─────────────────────────
const play = {
  first: { show: n => { if (X && n % 2 === 0) show2(n); else { if (X) X.ringI = -1; show(n); } },          // 2판: 짝수 번째 해 보이기는 악단(도착한 것 — 첫 해 보이기가 그것) · 홀수 번째는 1판의 북
    ready: () => play.first.done, ring: () => X && X.ringI >= 0 ? bandSpot(X.mem[X.ringI], v3) : drumTop(v3, 0, 0, 0.02), r: () => X && X.ringI >= 0 ? T.R2.RING_R : 0.72, done: false },
  step(dt) { tempoStep(dt); musicStep(); gogoStep(dt); carStep(dt); plazaStep(dt); if (X) bandStep(dt); },
  after(dt) {
    if (R.state === 'frozen' && !brain.busy) { const hy = clamp(s.yaw * 0.5, -42, 42), hp = clamp(s.pitch * 0.5, -20, 20); gogo.nudge('head', hp, -hy * 0.75); gogo.nudge('belly', 0, -hy * 0.25); }      // 얼어붙은 채 눈만 굴린다(고개는 그대로)
    if (G.down > 0 && G.down < 2.4 && G.down > 0.6) { const a = Math.sin(Wd.beat * Math.PI * 2) * 16; gogo.nudge('foot_L', a); gogo.nudge('foot_R', -a); }      // 넘어져도 누워서 발로 박자를 탄다
    sticksAfter(dt); if (X) bandAfter();
  },
  onDown(e) { const k = pick(e.clientX, e.clientY); if (k) { press(k); C.act(); } },
  spots,
  /** 쉴 때 조르는 부탁(껍데기 askLoop)이 읽는다 — cue 의 st 와 같은 꼴. 자료의 물건 부탁(tempo) · 2판의 부탁(started · again). */
  askSt: {
    read: k => k === 'tempo' ? (R.state === 'play' && R.who === 'kid' ? R.tap : NaN) : !X ? undefined
      : k === 'started' ? (X.startT < T.R2.KEEP ? 1 : 0) : k === 'again' ? (X.againT < T.R2.KEEP ? 1 : 0) : k === 'resting' ? X.mem.filter(m => !m.on).length : k === 'ended' ? (X.ended ? 1 : 0) : undefined,
    at: (thing, out) => thing === 'drum' ? drumTop(out, 0, 0, 0.1) : thing === 'band' && X ? bandSpot(X.mem.find(m => !m.on) || X.mem[1], out) : out.copy((spots[thing] || spots.gogo)()),
    mime(w, on) { G.mime = on ? w : null; if (!on) { s.act = null; gogo.pose('sway', 0); } },
    /** 끝까지 안 해 주면 고고가 제 손으로: 북을 빠르게 · 느리게 쳐 보이거나, 쉬는 악기 하나를 손짓해 울린다. */
    self(a) {
      const w = a.words[0];
      if (w === 'fast' || w === 'slow') {
        brain.run(async tok => {
          if (G.at !== 'drum') { G.at = 'walk'; await hopTo(tok, T.AT_DRUM, 0); G.at = 'drum'; } G.sticks = 'hand'; await brain.wait(tok, 0.3); s.act = null;
          for (const t of w === 'fast' ? T.SHOW_FAST : T.SHOW_SLOW) { if (t) await brain.wait(tok, t); gogo.act('drumHit'); press('drum', 'gogo'); }
          await brain.wait(tok, 0.6); C.say('giggle'); gogo.setMood('joy', 1.5); G.sticks = 'rest'; G.at = 'walk'; await hopTo(tok, T.AT_DANCE, 0.3); G.at = 'dance';
        });
        return;
      }
      if (!X) return; const m = X.mem.find(q => !q.on) || X.mem[1];
      brain.run(async tok => { s.act = null; s.faceTo = faceSide(m); gogo.lookAt(bandWord(m)); gogo.act('beckon'); await brain.wait(tok, 0.7); s.act = null; bandStart(m, 'gogo'); C.say('giggle'); gogo.setMood('joy', 1.5); await brain.wait(tok, 0.6); s.faceTo = 0; gogo.lookAt(camera.position); });
    },
  },
  auto: {
    /** drag:가로:세로:가로:세로 — 끌다 놓는다(끊김 확인용 — 이 놀이는 누른 순간에만 일이 난다). */
    drag: async (a, b, tick, c, d) => { const W = innerWidth, H = innerHeight, fire = (type, x, y) => C.canvas.dispatchEvent(new PointerEvent(type, { clientX: x * W, clientY: y * H, pointerId: 1, bubbles: true }));
      fire('pointerdown', +a, +b); for (let i = 1; i <= 10; i++) { fire('pointermove', lerp(+a, +c, i / 10), lerp(+b, +d, i / 10)); await tick(); } fire('pointerup', +c, +d); },
    /** beat:분당:초 — 그 빠르기로 그만큼 큰 북을 누른다(진짜 누르기와 같은 press). */
    beat: async (a, b, tick) => { const iv = 60 / +a, frames = Math.round(+b * 60); let next = 0; for (let f = 0; f < frames; f++) { if (f / 60 >= next - 1e-6) { press('drum'); C.act(); next += iv; } await tick(); } },
    /** bell:번 — 종을 세상의 박에 맞춰 그만큼 누른다. */
    bell: async (a, b, tick) => { for (let i = 0; i < (+a || 1); i++) { for (let f = 0; f < 240 && Wd.bpm >= 20 && Wd.beat % 1 > 0.1; f++) await tick(); press('bell'); C.act(); for (let f = 0; f < 14; f++) await tick(); } },
  },
  summary: () => ({ tempo: Math.round(R.state === 'play' ? R.tap : 0), world: Math.round(Wd.bpm), state: R.state, who: R.who || '', at: G.at, sticks: G.sticks, lamps: lamps.filter(l => l.on).length, night: +NIGHT.k.toFixed(2), fly: L.on,
    spin: +car.w.toFixed(2), swing: +(horses[0].th * 180 / Math.PI).toFixed(0), notes: { n: M.n, loops: M.bar, inOrder: M.ok && M.log.every((x, i, l) => !i || x[1] > l[i - 1][1] || x[1] === 0), last: M.log.slice(-8) },
    ...(X ? { r2: { arrived: ['band', ...X.mem.map(m => m.name)], playing: X.mem.filter(m => m.on).map(m => m.name), plays: X.plays, agains: X.agains, ended: X.ended, ring: X.ringI >= 0 ? X.mem[X.ringI].name : 'drum' } } : {}) }),
};
// 2판의 새 부탁: 문장은 자료(R2.asks)의 것 · 들어준 것과 앞 조건은 T.R2.WANT(자료 R2.words 의 이름으로)
if (X) play.asks2 = C.R2.words.map((x, i) => ({ say: C.R2.asks[i], thing: 'band', want: T.R2.WANT[x.w][0], need: T.R2.WANT[x.w][1], words: [x.w] }));
gogo.act('groove'); carStep(1 / 60); sticksAfter(1); if (X) { bandStep(1 / 60); bandAfter(); }
C.start(play);
