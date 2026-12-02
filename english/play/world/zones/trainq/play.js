/* 기차 배달부 v2 「노선」 — 역 놀이(묶음 Q2-0 · Q2-1 · 설계 handoff kedu/영어_플레이_원더랜드_기차배달부_설계_v2.md).
 * 주소: play.html?lesson=R1 … R5(급행). 역 하나 = 만나기 → 보고 듣기 → 듣기 → 가려듣기 → 섞기 → 따라 말하기 → 장부(도장).
 * 걸음 · 부탁의 차례 · 도움 · 다시 나오기 · 도장 · 기록은 역의 틀(engine/lesson.js)이 한다. 이 파일은 구역의 일 넷뿐이다:
 *   부탁하는 이(손님 — "Go!" · "Stop!" 은 고고) · 고를 것(길에 다가오는 내릴 곳들) · 아이가 고른 것(기차를 세운 곳 → L.answer(열쇠)) · 연출.
 * 놀이(자료 mechs.drop): 손님이 타면서 내릴 곳을 말한다 → 레버(누르기 한 번 = 가기 / 서기)로 몰아 맞는 곳 앞에 세우면 내린다. 틀린 곳이면 손님이 고개를 젓고
 *   같은 문장을 천천히 다시 말한다. 지나치면 길이 한 바퀴 돌아 다시 온다(틀림이 아니다). 잃는 것 · 점수 · 시계 · 틀렸다는 글은 없다.
 * 낱말 · 부탁 문장 · 걸음마다의 부탁 수 · 도움 · 도장의 몫은 전부 자료(data/trainq.js)에서 온다. 이 파일에 있는 낱말은 「열쇠」(그 낱말을 어떻게 그리나)뿐이다.
 * 화면 조각(걸음 표시 · 말풍선 · 마이크 · 장부)은 sheet.js — 기차에 묶이지 않는다.
 * 확인용: ?lesson=R2 · ?seed=n(무작위를 정한다) · ?fake=R1:gold(도장 — 기기에 남기지 않는다) · ?mic(마이크 허락을 놀이 전에 구한다) · ?fakemic(소리가 난 것으로) · ?mute
 *   ?auto=run:right | run:wrong1 | run:wrong3 | meet | meetn:수 | one:right|wrong | to:걸음 | near | hint:수 | tap:가로:세로 | taplever | tapbubble | mash:수 | step:초 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createStage, Q, AUTO, clamp, rand } from '../../engine/stage.js';
import { createActor } from '../../engine/actor.js';
import { createCritter } from '../../engine/critter.js?v=81';
import { createVoice } from '../../engine/voice.js';
import { createTrack } from '../../engine/track.js?v=1';
import { createLearn } from '../../engine/learn.js';
import { runAuto } from '../../engine/auto.js';
import { sfx, tone, hiss, chirp, unlock, isMuted, setMuted } from '../../engine/sound.js';
import { TRAINQ as D } from '../../data/trainq.js';
import { createLesson, createLessonStore, findLesson, lessonIds, isOpen, wordsOf } from '../../engine/lesson.js';
import { createDots, createBubble, createMic, createBook } from './sheet.js';

// ───────────────────────── 열쇠(낱말을 어떻게 그리나 — 세 도우미가 같이 쓰는 이름) ─────────────────────────
const PLACES = ['house', 'farm', 'tree', 'pond', 'school', 'shop', 'park', 'bridge'];
const COLOR = { red: '#e9483c', blue: '#3f7fe0', yellow: '#ffd23c', green: '#4cb860' };      // tools/make_trainq.py 의 PAINT 와 같은 값(그림과 모형이 같은 색)
const SIZE = { big: 1.25, small: 0.66 };
const TINTABLE = ['house', 'farm', 'shop'];                                                    // 벽에 색을 입힐 수 있는 곳(모형의 <곳>_wall)
const RIDERS = [{ kind: 'duck', pitch: 1.55, size: 1.6 }, { kind: 'rabbit', pitch: 1.35, size: 1.5 }, { kind: 'cat', pitch: 1.25, size: 1.5 }, { kind: 'dog', pitch: 0.95, size: 1.55 },
  { kind: 'pig', pitch: 0.8, size: 1.5 }, { kind: 'chicken', pitch: 1.45, size: 1.5 }, { kind: 'owl', pitch: 1.05, size: 1.5 }, { kind: 'cow', pitch: 0.7, size: 1.25 }];
const GOGO_PITCH = 1.15;

// ───────────────────────── 수치(구도 · 자리 · 때 — 자료에 없는 것) ─────────────────────────
const T = {
  CAM: { AIM: [2.0, 1.6, -1.2], TILT: 15, FOV: 30, HALF_W: 8.4, MIN_DIST: 12 },
  VIEW: { wide: { AIM: [2.0, 1.6, -1.2], TILT: 15, HALF_W: 8.4 }, tall: { AIM: [0.9, 1.9, -1.2], TILT: 15, HALF_W: 5.3 },             // 몰 때: 가로 · 세로
          meetWide: { AIM: [2.2, 1.5, -1.2], TILT: 15, HALF_W: 6.6 }, meetTall: { AIM: [2.2, 1.9, -1.2], TILT: 15, HALF_W: 6.0 } },   // 만나기: 승강장을 가까이
  SKY: ['#8ccbee', '#bfe3f2', '#e9f6de'], DUSK: ['#2b2f6b', '#7a5a9c', '#f2a977'], HEMI: ['#ffffff', '#bfe0a2', 0.95], SUN: { color: '#fff2cf', power: 2.7, pos: [5, 9, 8], box: [-12, 14, 8, -7] }, EXPOSURE: 1.0,
  RAIL: 0.14, FRONT: 1.6, CAB: [-0.88, 0.7, 0.06], HEAD: 0.45,
  LEVER: { AT: [0.0, 0.84, 0.68], STOP: -14, GO: 40 }, CHIMNEY: [0.95, 2.3, 0],
  WHEEL: { BIG: [-0.55, 0.35], SMALL: 1.02, R: 0.4, r: 0.24, Z: 0.56 },
  COACH: { X0: -2.42, SEAT_Y: 0.78, SEAT: 0.0 },
  SPEED: 2.6, ACCEL: 1.7, BRAKE: 4.2,
  LEN: 8, AHEAD: 24, BEHIND: 16, OFF_Z: -3.4, PLACE_K: 1.08,
  GAP: 5.1, GAP_TIGHT: 3.3, LOOP_GAP: 6.5, LEAD: 1.2,          // 내릴 곳 사이 · 가려듣기에서(나란히 붙는다) · 한 바퀴 사이 · 첫 곳이 화면 밖 이만큼 뒤에서 온다
  WIN: [-4.4, -0.4], AT: -2.42, PASSED: -5.4,                    // 내릴 곳이 칸 옆 이 사이에 있을 때 서면 「그 앞에 섰다」 · 칸 한가운데 · 이만큼 뒤로 가면 지나쳤다
  WAIT_Z: -1.45, HOP: 0.55, OFF_AFTER: 0.4, WALK: 0.85, NEXT_AFTER: 0.35,
  SIG: { Z: -1.55, GO_X: 3.3, STOP_FROM: 11.5, SAY_AT: 8.2, PASS: -3.2, GO_WAIT: 6.5, ROLL: 1.6 },   // 신호등: 자리 · "Stop!" 을 말하는 곳 · 지나쳤다 · "Go!" 를 듣고 가만히 있으면 틀림(초) · 맞은 뒤 달리는 초
  MEET: { SHOW_AT: 0.9, SHOW_GAP: 1.25, RING_AFTER: 0.3, PLAT: [-1.0, -2.45], TOP: 0.45, DONE_WAIT: 1.0, ARRIVE: 1.9, FROM: -19 },
  REPLAY_GAP: 0.7, HINT_SAY: 0.6, ECHO_SAY: 0.5, ECHO_LISTEN: 1.3, BOOK_AFTER: 1.1, FINALE: 6.2,
  PUFFS: 22, RING_IDLE: 2.4,
};

// ───────────────────────── 역 · 저장 · 무작위 ─────────────────────────
const seeded = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;
const rnd = Q.has('seed') || AUTO ? seeded(+(Q.get('seed') || 1) * 7 + 3) : Math.random;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const errors = []; addEventListener('error', e => errors.push(String(e.message || e))); addEventListener('unhandledrejection', e => errors.push('rejection: ' + String(e.reason && e.reason.message || e.reason)));
const store = createLessonStore({ volatile: AUTO || Q.has('fake'), fake: Q.get('fake') });
const BUILT = D.lines.filter(l => l.mech === 'drop');                                         // 이 화면이 열 수 있는 노선(내려 주기 — 마을 노선)
const builtIds = BUILT.flatMap(l => lessonIds(l));
let LID = Q.get('lesson');
if (!LID) LID = builtIds.find(id => isOpen(D, id, store) && !store.stamp(id)) || '';        // 주소에 역이 없으면 지금 갈 역(열렸고 도장이 없는 첫 역)
if (!builtIds.includes(LID)) { location.replace('./index.html'); await new Promise(() => {}); }   // 없는 역 · 아직 안 지은 노선 → 노선도로
const F = findLesson(D, LID), KNOWN = new Set([...F.before.flatMap(b => b.new), ...F.L.new]);
const isPlace = w => PLACES.includes(w), isMod = w => !!(COLOR[w] || SIZE[w]);
/** 문장 → 열쇠('go' · 'stop' · '<곳>[:<꾸밈>…]' — 꾸밈은 알파벳 차례). 낱말의 풀이는 자료의 낱말로만(wordsOf). */
function answerOf(line) {
  const ws = wordsOf(D, line, KNOWN), place = ws.find(isPlace);
  if (!place) return ws.includes('stop') ? 'stop' : ws.includes('go') ? 'go' : '';
  return [place, ...ws.filter(isMod).sort()].join(':');
}
const keyParts = key => { const [place, ...mods] = key.split(':'); return { place, mods, color: mods.find(m => COLOR[m]) || '', size: mods.find(m => SIZE[m]) || '' }; };
const keyOf = (place, color, size) => [place, ...[color, size].filter(Boolean).sort()].join(':');
const ICON = n => new URL('../../assets/trainq/' + n + '.png', import.meta.url).href;
const picOfWord = w => ICON('w_' + w), picOfKey = key => ICON('k_' + key.replace(/:/g, '_'));

// ───────────────────────── 무대 ─────────────────────────
const canvas = document.getElementById('c');
const stage = createStage({ canvas, sky: T.SKY, cam: T.CAM, hemi: T.HEMI, sun: T.SUN, exposure: T.EXPOSURE }), { scene } = stage;
const V3 = THREE.Vector3, v1 = new V3(), v2 = new V3(), v3 = new V3();
const loader = new GLTFLoader(), load = f => loader.loadAsync(new URL('../../assets/' + f, import.meta.url).href).then(g => g.scene);
const [pack, kit] = await Promise.all([load('train.glb?v=1'), load('trainq.glb?v=1').catch(e => { errors.push('trainq.glb 를 못 받았다'); return null; })]);
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true, ...o });
const cloneOf = (src, name, cast = false) => { const s = src && src.getObjectByName(name); if (!s) return null; const o = s.clone(); o.position.set(0, 0, 0); o.traverse(m => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = true; } }); return o; };
const mk = (name, cast) => cloneOf(pack, name, cast);
const OWN = /_(wall|win|paint|frame|red|green)$/;                                               // 색을 입히는 조각 — 물체마다 재질을 따로 둔다
/** 마을 노선의 물체 하나(assets/trainq.glb). 돌려주는 것의 userData.parts = { wall, win, door, bell, swing, paint, red, green … } */
function thing(name, cast = true) {
  let g = cloneOf(kit, name, cast); const parts = {};
  if (!g) { g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 1.2), mat('#f5f2ec')); b.position.y = 0.7; b.name = name + '_wall'; g.add(b); }      // 모형이 없을 때의 임시 덩어리
  g.traverse(n => { const m = n.name && n.name.match(/^[a-z]+_([a-z0-9]+)/); if (m && !parts[m[1]]) parts[m[1]] = n; });
  for (const k in parts) if (OWN.test('_' + k)) { let own = null; parts[k].traverse(m => { if (m.isMesh) { own = own || m.material.clone(); m.material = own; } }); parts[k].userData.mat = own; }
  g.userData.parts = parts; g.userData.name = name; return g;
}
const partMat = (g, k) => g.userData.parts[k] && g.userData.parts[k].userData.mat;
function tint(g, color) { const m = partMat(g, 'wall') || partMat(g, 'paint'); if (m) m.color.set(color); }
function lamp(g, k, on) { const m = partMat(g, k); if (!m) return; if (!m.userData.c0) m.userData.c0 = m.color.clone(); m.color.copy(m.userData.c0).multiplyScalar(on ? 1 : 0.32); m.emissive.copy(m.userData.c0); m.emissiveIntensity = on ? 1.6 : 0; }
function light(g, on) { const m = partMat(g, 'win'); if (m) { m.emissive.set('#ffd27a'); m.emissiveIntensity = on ? 1.5 : 0; } }
/** 열쇠 하나의 내릴 곳(색은 벽에 · 크기는 scale 로). */
function makeKey(key, k0 = T.PLACE_K) { const P = keyParts(key), g = thing(P.place); if (P.color) tint(g, COLOR[P.color]); g.userData.s0 = k0 * (P.size ? SIZE[P.size] : 1); g.scale.setScalar(g.userData.s0); g.userData.key = key; return g; }

// 기차: 기관차 + 손님 칸
const train = new THREE.Group(), wheels = []; scene.add(train);
const addWheel = (g, name, r, x, z) => { const w = mk(name, true); w.position.set(x, T.RAIL + r, z); g.add(w); wheels.push({ w, r }); };
const loco = new THREE.Group(); train.add(loco); loco.add(mk('loco', true));
for (const z of [T.WHEEL.Z, -T.WHEEL.Z]) { for (const x of T.WHEEL.BIG) addWheel(loco, 'wheelBig', T.WHEEL.R, x, z); addWheel(loco, 'wheelSmall', T.WHEEL.r, T.WHEEL.SMALL, z); }
loco.add(mk('rod', true));
const lever = mk('lever', true); lever.position.set(...T.LEVER.AT); loco.add(lever);
const coach = new THREE.Group(); coach.add(mk('coachA', true)); for (const z of [T.WHEEL.Z, -T.WHEEL.Z]) for (const wx of [-0.5, 0.5]) addWheel(coach, 'wheelSmall', T.WHEEL.r, wx, z); coach.position.x = T.COACH.X0; train.add(coach);
const flag = thing('flag'); flag.position.set(-1.25, 2.02, 0); flag.scale.setScalar(0.001); flag.visible = false; loco.add(flag);        // 「마을」 깃발(급행을 마치면 선다)
const puffs = Array.from({ length: T.PUFFS }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), mat('#ffffff', { emissive: '#8f98ad', emissiveIntensity: 0.4, flatShading: false })); m.visible = false; scene.add(m); return { m, life: 0, v: new V3() }; }); let puffI = 0;
const puff = (big = 1) => { const p = puffs[puffI++ % puffs.length]; p.life = 1.6; p.m.position.set(train.position.x + T.CHIMNEY[0], T.CHIMNEY[1], T.CHIMNEY[2]); p.v.set(rand(-0.6, -0.2) - R.v * 0.35, 1.2, rand(-0.1, 0.1)); p.m.scale.setScalar(0.15 * big); p.m.visible = true; };
const clouds = [[-14, 7.2, -24, 1.5], [-3, 8.6, -27, 1.9], [7, 6.6, -23, 1.3], [17, 8.0, -26, 1.7]].map(([x, y, z, k]) => { const m = mk('cloud'); m.position.set(x, y, z); m.scale.setScalar(k); scene.add(m); return m; });
{ const under = new THREE.Mesh(new THREE.PlaneGeometry(160, 60).rotateX(-Math.PI / 2), mat('#8ccf62', { flatShading: false })); under.position.set(0, -0.2, 3); scene.add(under); }

const gogo = await createActor(scene, { model: 'gogo' }), gs = gogo.state; gogo.place(T.CAB[0], T.CAB[2], T.HEAD);
const voice = createVoice({ el: document.createElement('div'), screenOf: stage.screenOf, onSaid: () => {} });       // 소리만 쓴다(문장을 글자로 보이지 않는다 — 귀로 듣는다)
const learn = createLearn({ zone: 'world-trainq', cell: LID });
const pool = {}; for (const r of RIDERS) { const c = await createCritter(scene, r.kind, { size: r.size }); c.root.visible = false; pool[r.kind] = { ...r, c, busy: false }; }

// ───────────────────────── 상태 · 때 · 작은 도구 ─────────────────────────
const R = { mode: 'load', v: 0, to: 0, leverA: T.LEVER.STOP, kick: 0, chuff: 0, idle: 0, boost: 1, opt: null, optN: 0, q: null, sig: null, meet: null, echo: null, hit: null, point: false,
  gogoAt: 'cab', gp: new V3(), afterStop: null, lastSay: -9, lastRate: 0, lastKind: '', tall: false, view: '', finale: null, flag: false, bookOpen: false };
const said = [], outside = [], rows = [], riders = [], seen = [];
const track = createTrack({ scene, origin: [T.FRONT, 0, 0], axis: [1, 0, 0], LEN: T.LEN, tiles: [mk('tileA'), mk('tileB')], AHEAD: T.AHEAD, BEHIND: T.BEHIND });
const wxOf = it => T.FRONT + it.s - track.x, sOf = wx => track.x + wx - T.FRONT;
const timers = [], tweens = []; let clock = 0;
const setT = (d, f, tag = '') => timers.push({ at: clock + d, f, tag }), dropT = tag => { for (let i = timers.length - 1; i >= 0; i--) if (timers[i].tag === tag) timers.splice(i, 1); };
/** dur 초 동안 f(0→1) — 끝나면 done. */
const tw = (dur, f, done) => tweens.push({ t: 0, dur, f, done });
const ease = u => u * u * (3 - 2 * u), back = u => { const c = 1.9; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
/** 통 튄다(납작해졌다 펴지기). */
function pop(o, a = 0.22, dur = 0.42) { const s = o.userData.s0 ?? o.scale.x; o.userData.s0 = s; tw(dur, u => { const w = Math.sin(u * Math.PI * 3) * (1 - u) * a; o.scale.set(s * (1 - w * 0.6), s * (1 + w), s * (1 - w * 0.6)); }, () => o.scale.setScalar(s)); }
function popIn(o, dur = 0.35) { const s = o.userData.s0 ?? o.scale.x; o.userData.s0 = s; o.scale.setScalar(0.001); tw(dur, u => o.scale.setScalar(Math.max(0.001, s * back(u)))); }
/** 길 위의 것을 쏙 줄여 치운다. */
function vanish(it, dur = 0.28) { if (it.going) return; it.going = true; it.live = false; const o = it.obj, s = o ? o.scale.x : 1; tw(dur, u => { if (o) o.scale.setScalar(Math.max(0.001, s * (1 - ease(u)))); }, () => track.remove(it)); }
const chime = (up = true) => { const f = up ? [523, 659, 784] : [392, 330]; f.forEach((x, i) => tone(x, x, i === f.length - 1 ? 0.2 : 0.12, { type: 'triangle', g: 0.09, at: i * 0.12 })); };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// 말: 들린 말은 전부 said 에(자료 밖의 말이면 outside 에도 — 비어야 한다)
const wordEl = document.getElementById('word'), W = { t: 0, at: null };
function say(text, o = {}) {
  said.push(text + '@' + (o.by || 'gogo') + (o.rate ? '~' + o.rate : '')); if (!L.allowed(text)) outside.push(text);
  voice.speak(text.replace(/[!]/g, ''), o.pitch ?? GOGO_PITCH, o.rate || undefined); R.lastSay = clock; R.lastRate = o.rate || 0;
  if (o.show) { wordEl.textContent = text; wordEl.className = 'on meet'; W.t = o.sec ?? 1.5; W.at = o.show; }      // 낱말 글자는 만나기에서만 뜬다(자료 rules.text)
}
// 빛 고리(아직 안 눌러 본 것 · 레버 · 고고가 가리킨 곳)
const rings = Array.from({ length: 5 }, () => { const e = document.createElement('div'); e.className = 'ring'; document.body.appendChild(e); return e; }); let ringN = 0;
function ringAt(p, r = 96) { const e = rings[ringN++]; if (!e) return; const s = stage.screenOf(p); e.style.display = 'block'; e.style.width = e.style.height = r + 'px'; e.style.margin = `${-r / 2}px 0 0 ${-r / 2}px`; e.style.left = clamp(s.x, r * 0.6, innerWidth - r * 0.6) + 'px'; e.style.top = clamp(s.y, r * 0.6, innerHeight - r * 0.6) + 'px'; }
const leverAt = out => lever.getWorldPosition(out).add(v3.set(0, 0.5, 0));
const px = w => w * innerWidth / (2 * stage.aim.distanceTo(stage.camBase) * Math.tan(T.CAM.FOV * Math.PI / 360) * stage.camera.aspect);      // 세계의 길이 → 화면 픽셀(대충)

// 구도: 가로 · 세로, 만나기 · 몰기
function setView(name, now = false) { R.view = name; R.tall = innerHeight > innerWidth; const v = T.VIEW[name === 'meet' ? (R.tall ? 'meetTall' : 'meetWide') : (R.tall ? 'tall' : 'wide')], m = name === 'meet' && R.meet && R.meet.view; stage.view(m ? { ...v, AIM: [m.x, v.AIM[1], v.AIM[2]], HALF_W: R.tall ? m.hwTall : m.hw } : v, 4, now); }
stage.st.onResize = () => { if (R.view) setView(R.view, true); };
const viewRight = () => { const v = T.VIEW[R.tall ? 'tall' : 'wide']; return v.AIM[0] + v.HALF_W; };

// ───────────────────────── 화면 조각 ─────────────────────────
const mic = createMic({ fake: Q.has('fakemic'), ask: Q.has('mic') }); await mic.prepare();
const dots = createDots(document.getElementById('dots'), F.express ? [] : D.phases.filter(p => p.id !== 'echo' || mic.ok).map(p => p.id)); if (F.express) dots.hide();
const bubble = createBubble(document.getElementById('bubble'), { onTap: () => { unlock(); replay(); } });
const nextId = (() => { const ids = builtIds, i = ids.indexOf(LID); return i >= 0 && i < ids.length - 1 ? ids[i + 1] : ''; })();
const carry = () => ['mute', 'mic', 'fakemic'].filter(k => Q.has(k)).map(k => '&' + k).join('');
const book = createBook(document.getElementById('book'), { after: setT, pic: picOfWord, say: w => say(cap(w), { by: 'book' }),
  next: nextId ? () => { location.href = './play.html?lesson=' + nextId + carry(); } : null, map: () => { location.href = './index.html'; },
  sound: s => { tone(s === 'gold' ? 130 : 110, 60, 0.22, { g: 0.4 }); hiss(0.08, { g: 0.12, f: 900 }); if (s === 'gold') sfx.spark(true); stage.shake(0.03); } });

// ───────────────────────── 손님 ─────────────────────────
/** 부탁할 손님을 고른다 — 바로 앞 손님과 다르게, 다시 나온 부탁(again)은 처음 그 부탁을 한 손님과도 다르게. */
function pickRider(req, extra = '') {
  const first = req && req.again && req.src != null ? riders[req.src] : '';
  const c = RIDERS.filter(r => r.kind !== R.lastKind && r.kind !== first && r.kind !== extra && !pool[r.kind].busy), r = (c.length ? c : RIDERS.filter(r => !pool[r.kind].busy))[Math.floor(rnd() * (c.length || 1))];
  R.lastKind = r.kind; const q = pool[r.kind]; q.busy = true; q.c.root.visible = true; q.c.setGait('idle'); q.c.mood('idle'); q.c.lookAt(null); q.st = 'wait'; q.shake = 0; q.jump = null; q.walkTo = null; return q;
}
const freeRider = q => { q.busy = false; q.c.root.visible = false; q.st = ''; q.c.state.size = q.size; };
/** 손님이 쏙 나타난다 · 쏙 사라진다(몸 크기로). */
const critIn = (q, dur = 0.25) => { q.c.state.size = 0.01; tw(dur, u => { q.c.state.size = Math.max(0.01, q.size * back(u)); }); };
const critOut = (q, done, dur = 0.25) => tw(dur, u => { q.c.state.size = Math.max(0.01, q.size * (1 - u)); }, () => { freeRider(q); if (done) done(); });
const seatAt = out => out.set(train.position.x + T.COACH.X0 + T.COACH.SEAT, T.COACH.SEAT_Y, 0);
function hopTo(q, to, dur, h, done) { const p = q.c.state.pos, from = new V3(p.x, q.c.state.y || 0, p.z); q.jump = true; q.c.hop(h * 0.6, dur); tw(dur, u => { p.set(from.x + (to.x - from.x) * u, 0, from.z + (to.z - from.z) * u); q.c.state.y = from.y + (to.y - from.y) * u + h * 4 * u * (1 - u); }, () => { q.jump = false; if (done) done(); }); }
const headOf = q => q.c.head(v1).add(v2.set(0, 0.3, 0));
/** 지금 부탁하는 이(손님 · 고고 · 신호등 옆 동물)의 머리 위. */
const speakerHead = () => R.sig ? (R.sig.keeper ? headOf(R.sig.keeper) : v1.set(gs.pos.x, gs.y + 1.45, gs.pos.z)) : R.echo ? headOf(R.echo.q) : R.q ? headOf(R.q) : null;
const speakerOf = () => R.sig ? (R.sig.keeper || { kind: 'gogo', pitch: GOGO_PITCH }) : R.echo ? R.echo.q : R.q;
/** 부탁 문장을 말한다(slow = 천천히 — 자료 rules.T.slowRate). */
function sayLine(req, slow = false) {
  const sp = speakerOf(); if (!sp) return; say(req.line, { by: sp.kind, pitch: sp.pitch, rate: slow ? D.rules.T.slowRate : 0 });
  if (sp.c) { sp.c.peep(0.6); sp.c.hop(0.22, 0.32); } else gogo.setMood('want', 1.0); bubble.bump();
}
/** 다시 듣기(말풍선 · ↻ 단추) — 같은 빠르기로 한 번 더. */
function replay() {
  if (clock - R.lastSay < T.REPLAY_GAP) return false;
  if (R.echo && !R.echo.done) { say(cap(R.echo.w), { by: R.echo.q.kind, pitch: R.echo.q.pitch }); R.echo.q.c.peep(0.5); bubble.bump(); return true; }
  const c = L.cur; if (!c || !(R.mode === 'drive' || (R.mode === 'signal' && R.sig.said)) || !L.replay()) return false;
  sayLine(c, !!R.lastRate); return true;
}

// ───────────────────────── 고를 것 차리기 ─────────────────────────
/** 그 부탁의 고를 것(열쇠들 — 길에 놓일 차례). 맞는 것 + 헷갈릴 것 셋(같은 곳의 다른 꾸밈 · 다른 곳). 가려듣기(req.versus)는 그 짝이 맞는 것 바로 옆. */
function arrange(req) {
  const ans = req.answer, P = keyParts(ans), has = w => KNOWN.has(w), places = PLACES.filter(has), colors = Object.keys(COLOR).filter(has), sizes = Object.keys(SIZE).filter(has);
  const swap = (a, b) => { const p = { ...P }; if (isPlace(a)) p.place = b; else if (COLOR[a]) p.color = b; else if (SIZE[a]) p.size = b; else return ''; if (isPlace(b) && p.color && !TINTABLE.includes(b)) return ''; return keyOf(p.place, p.color, p.size); };
  const pair = req.versus && req.focus ? swap(req.focus, req.versus) : '', A = [], B = [];
  if (P.color) for (const c of shuffle(colors)) if (c !== P.color) A.push(keyOf(P.place, c, P.size));                       // 같은 곳 · 다른 색
  if (P.size) for (const z of sizes) if (z !== P.size) A.unshift(keyOf(P.place, P.color, z));                              // 같은 곳 · 다른 크기(먼저)
  for (const p of shuffle(places)) if (p !== P.place && (!P.color || TINTABLE.includes(p))) B.push(keyOf(p, P.color, P.size));   // 다른 곳 · 같은 꾸밈
  const want = 4, keys = [ans]; if (pair && pair !== ans) keys.push(pair);
  const allFour = P.color && !P.size && req.phase === 'contrast';                                                           // 색 가려듣기: 색 넷이 한 줄로(자료 R2 twist)
  if (req.phase === 'contrast' && P.size && pair) { const o = keyParts(pair); for (const z of sizes) for (const k of [keyOf(P.place, P.color, z), keyOf(o.place, o.color, z)]) if (!keys.includes(k)) keys.push(k); }   // 크기 가려듣기: 큰 것 · 작은 것이 둘씩(자료 R3 twist)
  let ai = 0, bi = 0; while (keys.length < want && (ai < A.length || bi < B.length)) {
    const fromA = ai < A.length && (allFour || bi >= B.length || keys.length < 3 || (P.color && P.size && keys.length < 3)); const k = fromA ? A[ai++] : B[bi++]; if (k && !keys.includes(k)) keys.push(k); }
  // 차례: 짝은 맞는 것 바로 옆(꼭) · 같은 곳끼리 나란히(되도록) · 같은 문장이 지난번에 놓였던 차례는 피한다
  const perms = []; (function go(a, rest) { if (!rest.length) return perms.push(a); rest.forEach((x, i) => go([...a, x], rest.filter((_, j) => j !== i))); })([], keys);
  const adj = (o, a, b) => Math.abs(o.indexOf(a) - o.indexOf(b)) === 1, score = o => { let n = 0; for (let i = 1; i < o.length; i++) if (keyParts(o[i]).place === keyParts(o[i - 1]).place) n++; return n; };
  let ok = perms.filter(o => !pair || adj(o, ans, pair)); const last = R.lastOrder[req.line], fresh = ok.filter(o => o.join() !== last); if (fresh.length) ok = fresh;
  const best = Math.max(...ok.map(score)), top = ok.filter(o => score(o) === best), order = top[Math.floor(rnd() * top.length)];
  R.lastOrder[req.line] = order.join(); return { keys: order, pair, adjacent: pair ? adj(order, ans, pair) : null };
}
R.lastOrder = {};
function spawnGroup(o, s0) { o.keys.forEach((k, i) => { const g = makeKey(k); g.rotation.y = rand(-0.08, 0.08); const it = track.add('place', s0 + i * o.gap, g, { key: k, off: new V3(0, 0, T.OFF_Z), live: true, grp: o.id }); if (wxOf(it) < viewRight() + 1) popIn(g); }); }
const liveItems = () => track.items.filter(it => it.kind === 'place' && it.live);
/** 지난 부탁의 것을 치운다(앞에 남은 것은 쏙 사라지고, 지나간 것은 풍경으로 남는다). */
function clearAhead(keep) { for (const it of [...track.items]) { if (it === keep) { it.live = false; continue; } if (it.kind === 'place' || it.kind === 'signal') { if (wxOf(it) > T.WIN[1] + 0.2 || it.kind === 'signal') vanish(it); else it.live = false; } } }

// ───────────────────────── 역의 틀이 부르는 것(구역의 일) ─────────────────────────
const zone = {
  can: line => answerOf(line) !== '',
  answerOf,
  meet: words => startMeet(words),
  meetDone: () => endMeet(),
  phase: (id) => { dots.set(id); if (id !== 'meet' && id !== 'book') { tone(880, 1320, 0.16, { type: 'triangle', g: 0.06 }); tone(1320, 1760, 0.2, { type: 'triangle', g: 0.05, at: 0.14 }); } },
  ask(req) {
    R.point = false; R.hit = null; const sig = req.answer === 'go' || req.answer === 'stop';
    const o = sig ? { keys: ['go', 'stop'], pair: req.versus ? (req.answer === 'go' ? 'stop' : 'go') : '', adjacent: req.versus ? true : null } : arrange(req);
    L.shown(o.keys); rows.push({ line: req.line, answer: req.answer, shown: o.keys, adjacent: o.adjacent });
    if (sig) askSignal(req); else askPlace(req, o);
  },
  hint(req, h) {
    setT(T.HINT_SAY, () => { if (L.cur === req && !req.done) { if (R.sig) { if (R.sig.want === 'go') sayLine(req, true); } else sayLine(req, true); } });      // 틀리면 같은 문장을 천천히 다시("Stop!" 은 신호등이 다시 다가올 때)
    if (h === 'picture') { bubble.picture(true); if (R.sig) lamp(R.sig.post.obj, R.sig.want === 'go' ? 'green' : 'red', true); }
    if (h === 'point') { R.point = true; gogo.act('pointLeft', { mood: 'smile' }); }
  },
  wrong(req, n) {
    tone(330, 250, 0.22, { type: 'triangle', g: 0.07 });
    if (R.sig) { gogo.act('shake'); if (R.sig.keeper) { R.sig.keeper.shake = 0.9; R.sig.keeper.c.squash(0.4); } return; }
    const q = R.q; if (q) { q.shake = 0.9; q.c.squash(0.4); q.c.mood('wow'); setT(0.9, () => q.c.mood('idle')); } if (n === 1) gogo.act('shrug'); if (R.hit && R.hit.obj) wobble(R.hit.obj);
  },
  right(req, outcome) { if (R.sig) rightSignal(req); else deliver(R.q, R.hit); },
  echo: w => startEcho(w),
  finish: r => { R.mode = 'end'; bubble.hide(); if (r.express) finale(() => openBook(r)); else setT(T.BOOK_AFTER, () => openBook(r)); },
};
const L = createLesson({ data: D, id: LID, zone, rnd, mic: mic.ok, store,
  onRecord: row => { for (const w of row.words) learn.note(w, { skill: 'listen', outcome: row.outcome === 'independent' ? 'independent' : 'assisted', input: 'touch', game: 'trainq-' + LID }); } });
function wobble(o) { const r = o.rotation.z; tw(0.5, u => { o.rotation.z = r + Math.sin(u * Math.PI * 4) * 0.06 * (1 - u); }, () => { o.rotation.z = r; }); }
function openBook(r) { R.mode = 'book'; R.bookOpen = true; R.to = 0; seen.push('book'); for (const e of rings) e.style.display = 'none'; book.open(r); }

// ───────────────────────── 내려 주기 ─────────────────────────
function askPlace(req, o) {
  clearAhead(R.hit); R.sig = null; R.mode = 'board';
  const q = pickRider(req); riders.push(q.kind); R.q = q;
  const from = R.boardFrom || v1.set(train.position.x + T.COACH.X0, 0, T.WAIT_Z); q.c.state.pos.set(from.x, 0, from.z); q.c.state.y = from.y || 0; q.c.state.heading = 0; R.boardFrom = null;
  critIn(q);
  R.opt = { ...o, id: ++R.optN, gap: req.versus ? T.GAP_TIGHT : T.GAP, on: false, nextS: 0 };
  setT(0.3, () => { sfx.grab(); hopTo(q, seatAt(new V3()), T.HOP, 0.7, () => {
    q.st = 'ride'; R.mode = 'drive'; R.idle = 0; bubble.show({ src: picOfKey(req.answer), pic: req.pic === 'always' }); sayLine(req); gogo.lookAt(headOf(q)); setT(1.2, () => gogo.lookAt(null));
    R.opt.on = true; R.opt.nextS = sOf(viewRight() + T.LEAD + 1.3);
  }); });
}
function goTrain(quiet = false) { R.to = T.SPEED; tone(300, 520, 0.18, { type: 'triangle', g: 0.1 }); if (!quiet) gogo.act('pullLever'); puff(1.4); }
function stopTrain() { R.to = 0; gogo.act('pullLever'); hiss(0.5, { g: 0.08, f: 3000 }); }
/** 레버(화면 어디든 누르기 한 번 = 가기 / 서기). 지금 받을 수 없으면 레버가 까딱할 뿐이다(막다른 상태는 없다). */
function leverTap() {
  R.idle = 0; R.kick = 1;
  if (R.mode === 'drive') { if (R.to > 0) stopTrain(); else goTrain(); return true; }
  if (R.mode === 'signal') return sigLever();
  if (R.mode === 'meet' && R.meet.lever) return R.meet.lever();
  sfx.tick(); return false;
}
/** 기차가 섰다 → 칸 옆에 온 곳이 아이가 고른 곳이다. */
function onStopped() {
  stage.shake(0.035);
  if (R.afterStop) { const f = R.afterStop; R.afterStop = null; f(); return; }
  if (R.mode !== 'drive' || !R.q || R.q.st !== 'ride') return;
  let best = null, bd = 9; for (const it of liveItems()) { const x = wxOf(it); if (x < T.WIN[0] || x > T.WIN[1]) continue; const d = Math.abs(x - T.AT); if (d < bd) { bd = d; best = it; } }
  if (!best) { R.q.c.peep(0.3); R.q.c.hop(0.15, 0.3); return; }                                   // 아무 곳도 아닌 데 섰다 — 손님이 두리번거릴 뿐(틀림이 아니다)
  R.hit = best; L.answer(best.key);
}
function deliver(q, it) {
  R.mode = 'off'; R.opt.on = false; R.point = false; bubble.hide(); clearAhead(it); q.st = 'off'; R.q = null;
  q.c.mood('joy'); gogo.setMood('joy', 1.6); gogo.act('cheer'); sfx.spark(true);
  const at = track.where(it, new V3()).add(v2.set(0, 0, 1.55 * it.obj.userData.s0)), inTo = track.where(it, new V3()).add(v2.set(0, 0, 0.7 * it.obj.userData.s0));
  setT(T.OFF_AFTER, () => hopTo(q, at, T.HOP, 0.8, () => {
    chime(); pop(it.obj, 0.12); light(it.obj, true); const P = it.obj.userData.parts; if (P.door) swingPart(P.door, 'y', it.obj.userData.name === 'shop' ? 1.2 : -1.2, 1.2);
    q.c.setGait('walk'); const p = q.c.state.pos, from = p.clone(); q.c.state.heading = Math.PI; tw(T.WALK, u => { p.lerpVectors(from, inTo, u); q.c.state.size = q.size * Math.max(0.02, 1 - u * u * 0.9); }, () => freeRider(q));
    R.boardFrom = new V3(T.AT + 0.9, 0, T.WAIT_Z);
    setT(T.WALK + T.NEXT_AFTER, () => L.next());
  }));
}
function swingPart(o, ax, a, dur, n = 0) { const r0 = o.userData.r0 ?? o.rotation[ax]; o.userData.r0 = r0; tw(dur, u => { o.rotation[ax] = r0 + (n ? Math.sin(u * Math.PI * n) * (1 - u) * a : Math.sin(Math.min(1, u * 1.6) * Math.PI / 2) * a * (u > 0.75 ? (1 - u) * 4 : 1)); }, () => { o.rotation[ax] = r0; }); }

// ───────────────────────── 신호등("Go!" · "Stop!" — 고고가 말한다 · 자료 R1 twist) ─────────────────────────
function makePost() { const g = thing('signal'); g.userData.s0 = 1.15; g.scale.setScalar(1.15); lamp(g, 'red', false); lamp(g, 'green', false); return g; }
function askSignal(req) {
  clearAhead(null); R.q = null; R.opt = null; R.mode = 'signal';
  const want = req.answer, S = R.sig = { want, said: false, idle: 0, post: null, keeper: null, slow: false, req };
  if (req.again) { const q = pickRider(req); S.keeper = q; riders.push(q.kind); critIn(q); } else riders.push('gogo');      // 다시 나온 부탁은 신호등 옆의 다른 동물이 말한다
  const pic = req.pic === 'always';
  if (want === 'go') { S.post = track.add('signal', sOf(T.SIG.GO_X), makePost(), { off: new V3(0, 0, T.SIG.Z) }); popIn(S.post.obj); placeKeeper();
    setT(0.55, () => { if (R.sig !== S) return; S.said = true; S.idle = 0; bubble.show({ src: picOfKey('go'), pic }); if (pic) lamp(S.post.obj, 'green', true); sayLine(req); }); }
  else { S.post = track.add('signal', sOf(T.SIG.STOP_FROM), makePost(), { off: new V3(0, 0, T.SIG.Z) }); placeKeeper(); setT(0.35, () => { if (R.sig === S && R.to === 0) goTrain(); }); }      // 고고가 말없이 출발한다 → 신호등이 다가오면 "Stop!"
}
function placeKeeper() { const S = R.sig; if (!S || !S.keeper || !S.post) return; track.where(S.post, v1); S.keeper.c.state.pos.set(v1.x + 0.75, 0, v1.z + 0.25); S.keeper.c.state.y = 0; S.keeper.c.state.heading = S.keeper.shake > 0 ? Math.sin(clock * 22) * 0.5 : 0; }
function sigLever() {
  const S = R.sig; if (!S.said) { sfx.tick(); return false; }
  if (S.want === 'go') { if (R.to > 0) return false; goTrain(); L.answer('go'); return true; }
  if (R.to === 0) { goTrain(); return true; }                                                    // "Stop!" 을 놓치고 선 뒤 — 다시 간다
  stopTrain(); L.answer('stop'); return true;
}
function sigTick(dt) {
  const S = R.sig; if (!S || R.mode !== 'signal') return; placeKeeper(); const c = L.cur; if (!c || c.done) return;
  if (S.want === 'go') { if (S.said && R.to === 0 && c.wrongs < 3 && (S.idle += dt) > T.SIG.GO_WAIT) { S.idle = 0; L.answer('stop'); } return; }      // 가라는데 가만히 있다
  const x = wxOf(S.post);
  if (!S.said && x < T.SIG.SAY_AT && R.to > 0) { S.said = true; const pic = c.pic === 'always' || c.hints.includes('picture'); bubble.show({ src: picOfKey('stop'), pic }); if (pic) lamp(S.post.obj, 'red', true); sayLine(c, c.wrongs > 0); }
  if (x < T.SIG.PASS && R.to > 0) {                                                               // 서라는데 지나쳤다 → 신호등이 한 바퀴 돌아 다시 온다
    S.post = track.add('signal', sOf(T.SIG.STOP_FROM + 1), makePost(), { off: new V3(0, 0, T.SIG.Z) }); S.said = false; bubble.hide(); L.answer('go'); }
  if (R.to === 0 && R.v === 0 && !S.said && S.idle !== -1) { S.idle = -1; setT(0.6, () => { S.idle = 0; if (R.sig === S && R.mode === 'signal' && R.to === 0) goTrain(true); }); }      // 말하기 전에 멈춰 있으면 고고가 다시 출발한다
}
function rightSignal(req) {
  const S = R.sig; R.mode = 'off'; R.point = false; bubble.hide(); lamp(S.post.obj, S.want === 'go' ? 'green' : 'red', true); gogo.setMood('joy', 1.4); sfx.spark(true); chime();
  if (S.keeper) { S.keeper.c.mood('joy'); S.keeper.c.hop(0.5, 0.45); S.keeper.c.flap(0.8); }
  const end = () => { if (S.keeper) critOut(S.keeper); R.sig = null; R.boardFrom = null; L.next(); };
  if (S.want === 'go') setT(T.SIG.ROLL, () => { R.afterStop = () => setT(0.35, end); R.to = 0; hiss(0.5, { g: 0.08, f: 3000 }); });
  else { gogo.act('cheer'); if (R.v === 0) setT(0.9, end); else R.afterStop = () => setT(0.9, end); }
}

// ───────────────────────── 만나기(새 낱말 넷 — 틀릴 일이 없다) ─────────────────────────
const sunk = 0.07;
function startMeet(words) {
  R.mode = 'meet'; const M = R.meet = { words, things: [], shown: 0, heard: new Set(), view: null, lever: null, target: null, props: [], t: 0 }, top = T.MEET.TOP;
  const put = (obj, wx, z, y = 0) => { const it = track.add('meet', sOf(wx), obj, { off: new V3(0, y, z) }); M.props.push(it); return it; };
  const said1 = (th, text, at) => { say(text, { show: at, sec: 1.5 }); };
  const colors = words.filter(w => COLOR[w]), places = words.filter(isPlace), sizes = words.filter(w => SIZE[w]), hasGo = words.includes('go');
  put(thing('platform'), T.MEET.PLAT[0], T.MEET.PLAT[1]);
  const add = th => { th.n = 0; M.things.push(th); return th; };
  if (hasGo) {                                                                                    // R1: 레버를 당기면 "Go!" 기차가 한 칸 가고, 다시 당기면 "Stop!" 끼익
    const th = add({ id: 'lever', at: o => leverAt(o), r: 0.55, need: () => !(M.heard.has('go') && M.heard.has('stop')), tap(demo) {
      R.kick = 1; gogo.act('pullLever'); const going = !M.going; M.going = going; const w = going ? 'go' : 'stop';
      if (going) { tone(300, 520, 0.18, { type: 'triangle', g: 0.1 }); puff(1.4); } else { hiss(0.5, { g: 0.08, f: 3000 }); tone(1900, 900, 0.28, { type: 'sawtooth', g: 0.03 }); stage.shake(0.04); }
      say(cap(w) + '!', { show: o => leverAt(o).add(v3.set(0, 0.9, 0)) }); if (!demo) { M.heard.add(w); L.met(w); } } });
    M.lever = () => { tapThing(th); return true; };
  }
  if (colors.length) {                                                                            // R2: 물감 통 — 누르면 그 색이 흰 집에 끼얹어지고 색 이름
    const house = makeKey('house', 1.2), hit = put(house, 5.6, -3.1); M.target = house; M.view = { x: 1.9, hw: 5.9, hwTall: 5.9 };
    colors.forEach((c, i) => { const b = thing('bucket'); b.userData.s0 = 1.05; b.scale.setScalar(1.05); tint(b, COLOR[c]); const it = put(b, -1.5 + i * 1.12, T.MEET.PLAT[1] + 0.35, top);
      add({ id: c, obj: b, at: o => track.where(it, o).add(v3.set(0, 0.45, 0)), r: 0.5, need: () => !M.heard.has(c), tap(demo) {
        pop(b, 0.3); sfx.splat(); const from = track.where(it, new V3()).add(v3.set(0, 0.8, 0)), to = track.where(hit, new V3()).add(v3.set(0, 1.2, 1.0)), blob = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 9), mat(COLOR[c], { flatShading: false })); scene.add(blob);
        tw(0.42, u => { blob.position.lerpVectors(from, to, u); blob.position.y += Math.sin(u * Math.PI) * 1.6; blob.scale.setScalar(1 + u * 0.8); }, () => { scene.remove(blob); tint(house, COLOR[c]); pop(house, 0.16); hiss(0.14, { g: 0.12, f: 600, q: 0.8 }); });
        say(cap(c), { show: o => track.where(it, o).add(v3.set(0, 1.3, 0)) }); if (!demo) { M.heard.add(c); L.met(c); } } }); });
  }
  if (sizes.length) {                                                                             // R3: 누르면 쑥 커지며 "Big tree", 다시 누르면 줄어들며 "Small tree"
    M.view = { x: 2.3, hw: 6.2, hwTall: 6.0 };
    places.forEach((p, i) => { const g = makeKey(p, 1.0), it = put(g, 3.2 + i * 3.9, -3.2), st = { big: false, s: 1, v: 0, to: 1, heard: new Set() };
      add({ id: p, obj: g, spring: st, at: o => track.where(it, o).add(v3.set(0, 1.0 * st.s, 0)), r: 1.1, need: () => st.heard.size < sizes.length, tap(demo) {
        st.big = !st.big; const z = st.big ? 'big' : 'small'; st.to = SIZE[z] * (st.big ? 1.08 : 0.92); chirp(st.big ? 'big' : 'small'); if (st.big) stage.shake(0.03);
        say(cap(z) + ' ' + p, { show: o => track.where(it, o).add(v3.set(0, 2.3 * st.s + 0.3, 0)), sec: 1.7 }); if (!demo) { st.heard.add(z); M.heard.add(z + ' ' + p); L.met(z); if (st.heard.size >= sizes.length) L.met(p); } } }); });
  } else if (places.length && !hasGo) {                                                           // R4: 마을 지도 위의 네 곳 — 누르면 솟아오르고 이름
    M.view = { x: 3.9, hw: 6.9, hwTall: 6.9 };
    const board = new THREE.Group(), slab = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.36, 3.0), mat('#f1e3bf')), rim = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.24, 3.3), mat('#c79a5a')); slab.position.y = 0.18; rim.position.y = 0.12; board.add(rim, slab);
    for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.03, 0.2), mat('#d8c08e')); d.position.set(-3.6 + i * 0.9, 0.375, 1.15 + Math.sin(i * 1.3) * 0.12); d.rotation.y = Math.cos(i * 1.3) * 0.25; board.add(d); }
    board.traverse(m => { if (m.isMesh) m.receiveShadow = true; }); put(board, 6.35, -3.0);
    places.forEach((p, i) => { const g = makeKey(p, 0.62), it = put(g, 3.35 + i * 2.0, -3.15, 0.36), st = { up: false, s: sunk, v: 0, to: sunk }; g.scale.y = 0.62 * sunk;
      add({ id: p, obj: g, rise: st, at: o => track.where(it, o).add(v3.set(0, 0.25 + 0.7 * st.s, 0.4)), r: 0.95, need: () => !M.heard.has(p), tap(demo) {
        st.up = true; st.to = 1; st.v = 5; placeSound(p, g); say(cap(p), { show: o => track.where(it, o).add(v3.set(0, 2.2, 0)) }); if (!demo) { M.heard.add(p); L.met(p); } } }); });
  } else if (places.length) {                                                                     // R1: 집을 누르면 문이 열리고 "House" · 농장을 누르면 소가 울고 "Farm"
    places.forEach((p, i) => { const g = makeKey(p), it = put(g, 4.9 + i * 3.6, T.OFF_Z);
      if (p === 'farm') { M.cow = pool.cow; pool.cow.busy = true; M.cowAt = it; pool.cow.c.root.visible = true; }
      add({ id: p, obj: g, at: o => track.where(it, o).add(v3.set(0, 1.0, 0)), r: 1.2, need: () => !M.heard.has(p), tap(demo) {
        pop(g, 0.12); placeSound(p, g); if (p === 'farm' && M.cow) { M.cow.c.peep(0.9); M.cow.c.hop(0.3, 0.4); }
        say(cap(p), { show: o => track.where(it, o).add(v3.set(0, 2.6, 0)) }); if (!demo) { M.heard.add(p); L.met(p); } } }); });
  }
  if (hasGo) { R.gogoAt = 'cab'; } else { R.gogoAt = 'ground'; R.gp.set(T.MEET.PLAT[0] - 2.2, top, T.MEET.PLAT[1] + 0.3); train.position.x = T.MEET.FROM; gs.heading = 0.55; }
  setView(hasGo ? 'drive' : 'meet', true);
  // 고고가 하나씩 짚어 말한다(손이 먼저 오면 그만둔다 — 입력을 막지 않는다)
  const order = M.things.flatMap(th => th.id === 'lever' ? [th, th] : th.spring ? [th, th] : [th]);
  order.forEach((th, i) => setT(T.MEET.SHOW_AT + i * T.MEET.SHOW_GAP, () => { if (R.mode !== 'meet') return; gogo.lookAt(th.at(new V3())); if (R.gogoAt === 'ground') gogo.act('pointLeft'); th.tap(true); M.shown = i + 1; }, 'demo'));
  setT(T.MEET.SHOW_AT + order.length * T.MEET.SHOW_GAP, () => { M.shown = 99; gogo.lookAt(null); if (M.target) tint(M.target, '#ffffff'); for (const th of M.things) if (th.rise) { th.rise.to = sunk; th.rise.up = false; } }, 'demo');
}
/** 그곳만의 소리와 몸짓(학교 종 · 가게 문 방울 · 공원 그네 · 다리 아래 물소리 · 집 문 · 농장 소). */
function placeSound(p, g) {
  const P = g.userData.parts;
  if (p === 'house') { sfx.door(); if (P.door) swingPart(P.door, 'y', -1.3, 1.4); light(g, true); }
  else if (p === 'farm') { tone(150, 110, 0.5, { type: 'sawtooth', g: 0.07 }); tone(110, 130, 0.5, { type: 'sawtooth', g: 0.06, at: 0.45 }); }
  else if (p === 'school') { for (let i = 0; i < 3; i++) tone(988, 980, 0.5, { type: 'triangle', g: 0.09, at: i * 0.32 }); if (P.bell) swingPart(P.bell, 'z', 0.6, 1.3, 6); }
  else if (p === 'shop') { sfx.clink(); tone(1568, 1560, 0.3, { type: 'triangle', g: 0.07, at: 0.18 }); if (P.bell) swingPart(P.bell, 'z', 0.7, 1.0, 6); if (P.door) swingPart(P.door, 'y', 1.2, 1.3); }
  else if (p === 'park') { tone(520, 420, 0.3, { g: 0.06 }); tone(420, 520, 0.3, { g: 0.06, at: 0.35 }); if (P.swing) swingPart(P.swing, 'x', 0.7, 1.8, 5); }
  else if (p === 'bridge' || p === 'pond') { hiss(0.9, { g: 0.07, f: 1400, q: 0.5 }); tone(700, 900, 0.1, { g: 0.04, at: 0.2 }); tone(820, 1000, 0.1, { g: 0.04, at: 0.5 }); }
  else if (p === 'tree') hiss(0.4, { g: 0.05, f: 4000, q: 0.7 });
}
function tapThing(th) { dropT('demo'); const M = R.meet; if (M.shown < 99) { M.shown = 99; gogo.lookAt(null); } th.n++; th.tap(false); gogo.lookAt(th.at(new V3())); gogo.setMood('smile', 1.2); }
/** 만나기에서 화면을 눌렀다 → 가장 가까운 것. */
function meetTap(x, y) {
  let best = null, bd = 1e9; for (const th of R.meet.things) { const s = stage.screenOf(th.at(v1)), d = Math.hypot(s.x - x, s.y - y) / Math.max(1, px(th.r) + 26); if (d < bd) { bd = d; best = th; } }
  if (best && bd <= 1.25) { tapThing(best); return true; } sfx.tick(); return false;
}
function endMeet() {
  const M = R.meet; dropT('demo'); R.mode = 'arrive'; gogo.lookAt(null); gogo.act('cheer', { mood: 'joy' }); sfx.spark(true);
  setT(T.MEET.DONE_WAIT, () => {
    for (const it of M.props) if (it.obj && it.obj.userData.name !== 'platform') vanish(it, 0.35); if (M.cow) { const q = M.cow; M.cowOut = q; critOut(q, () => { M.cow = null; }, 0.3); }
    M.things.length = 0; setView('drive'); tone(660, 660, 0.35, { type: 'triangle', g: 0.08 }); tone(880, 880, 0.5, { type: 'triangle', g: 0.08, at: 0.3 });      // 기차가 들어온다(기적)
    const x0 = train.position.x, go = () => { M.going = false; R.meet = null; R.boardFrom = new V3(T.COACH.X0 + 0.2, T.MEET.TOP, T.MEET.PLAT[1] + 0.55); L.next(); };
    if (R.gogoAt === 'ground') tw(T.MEET.ARRIVE, u => { const e = 1 - (1 - u) ** 3, x = x0 * (1 - e), dx = x - train.position.x; train.position.x = x; for (const w of wheels) w.w.rotation.z -= dx / w.r; R.chuff += dx; }, () => {
      train.position.x = 0; hiss(0.5, { g: 0.08, f: 3000 }); const from = R.gp.clone(), to = new V3(T.CAB[0], T.CAB[1], T.CAB[2]); R.gogoAt = 'jump'; gogo.act('jump');
      tw(0.6, u => { R.gp.lerpVectors(from, to, u); R.gp.y += Math.sin(u * Math.PI) * 1.1; gs.heading = 0.55 + (T.HEAD - 0.55) * u; }, () => { R.gogoAt = 'cab'; go(); }); });
    else tw(0.8, u => { const x = x0 * (1 - ease(u)); track.advance(train.position.x - x); train.position.x = x; }, () => { train.position.x = 0; go(); });
  });
}

// ───────────────────────── 따라 말하기(마이크가 있을 때만 — 소리의 크기만 본다) ─────────────────────────
function startEcho(w) {
  R.mode = 'echo'; clearAhead(null); const q = pickRider(null), E = R.echo = { w, q, t: 0, said: false, on: false, done: false }; riders.push(q.kind);
  q.c.state.pos.set(train.position.x + T.COACH.X0 + 0.6, 0, 1.6); q.c.state.y = 0; q.c.state.heading = 0; critIn(q); q.c.flap(1.2); gogo.lookAt(headOf(q));
}
function echoTick(dt) {
  const E = R.echo; if (!E || E.done) return; E.t += dt;
  if (!E.said && E.t > T.ECHO_SAY) { E.said = true; bubble.heard(false); bubble.show({ src: picOfWord(E.w), pic: true, mic: true }); say(cap(E.w), { by: E.q.kind, pitch: E.q.pitch }); E.q.c.peep(0.6); E.q.c.hop(0.25, 0.35); bubble.bump(); }
  if (!E.on && E.t > T.ECHO_LISTEN) { E.on = true; mic.listen(); }
  if (!E.on) return;
  const heard = mic.tick(dt), late = E.t > T.ECHO_LISTEN + D.rules.T.echoWaitSec; if (!heard && !late) return;
  E.done = true; mic.stop(); const q = E.q;
  if (heard) { bubble.heard(true); q.c.mood('joy'); q.c.hop(0.6, 0.5); q.c.flap(1.0); sfx.spark(true); gogo.act('clap', { mood: 'joy' }); } else { q.c.mood('joy'); q.c.hop(0.2, 0.35); }      // 소리가 없어도 그냥 웃는다
  setT(heard ? 1.1 : 0.7, () => { bubble.hide(); bubble.heard(false); critOut(q, () => { R.echo = null; gogo.lookAt(null); L.echoed(heard); }); });
}

// ───────────────────────── 급행의 끝 장면(자료 lines[].end): 집마다 불이 켜지고 손님들이 손을 흔든다 · 기차에 「마을」 깃발 ─────────────────────────
function finale(done) {
  R.mode = 'finale'; seen.push('finale'); R.to = 0; clearAhead(null); for (const it of [...track.items]) if (it.kind === 'place' || it.kind === 'meet') vanish(it, 0.3);
  const Fn = R.finale = { t: 0, homes: [], wave: [] }, c0 = T.SKY.map(c => new THREE.Color(c)), c1 = T.DUSK.map(c => new THREE.Color(c)), tmp = new THREE.Color(), hemi0 = stage.hemi.intensity, sun0 = stage.sun.intensity;
  tw(2.2, u => { stage.setSky(c0.map((c, i) => '#' + tmp.copy(c).lerp(c1[i], ease(u)).getHexString())); stage.hemi.intensity = hemi0 * (1 - 0.5 * ease(u)); stage.sun.intensity = sun0 * (1 - 0.72 * ease(u)); });
  const cols = Object.keys(COLOR).filter(c => KNOWN.has(c)), xs = R.tall ? [-3.2, -0.4, 2.4, 5.2] : [-4.6, -1.5, 1.6, 4.7, 7.8], kinds = shuffle(RIDERS.filter(r => !pool[r.kind].busy));
  setT(0.45, () => xs.forEach((x, i) => setT(i * 0.38, () => {
    const g = makeKey(keyOf('house', cols[i % Math.max(1, cols.length)] || '', '')), it = track.add('town', sOf(x), g, { off: new V3(0, 0, T.OFF_Z + (i % 2) * 0.5) }); popIn(g, 0.4); Fn.homes.push(it);
    setT(0.5, () => { light(g, true); tone(523 * 1.122 ** (i * 2), 523 * 1.122 ** (i * 2), 0.5, { type: 'triangle', g: 0.07 }); const r = kinds[i]; if (!r) return; const q = pool[r.kind]; q.busy = true; q.c.root.visible = true; q.c.mood('joy'); critIn(q, 0.3);
      track.where(it, v1); q.c.state.pos.set(v1.x + 0.75, 0, v1.z + 1.5); q.c.state.y = 0; q.c.state.heading = 0; Fn.wave.push({ q, t: i * 0.3 }); });
  })));
  setT(0.45 + xs.length * 0.38 + 1.0, () => { flag.visible = true; R.flag = true; tw(0.5, u => flag.scale.setScalar(Math.max(0.001, 1.25 * back(u)))); gogo.act('cheer', { mood: 'joy' }); sfx.spark(true); tone(660, 660, 0.3, { type: 'triangle', g: 0.08 }); tone(880, 880, 0.6, { type: 'triangle', g: 0.08, at: 0.28 }); puff(1.8); });
  setT(T.FINALE, done);
}

// ───────────────────────── 손 ─────────────────────────
function onTap(x, y) { unlock(); R.idle = 0; if (R.bookOpen) return; if (R.mode === 'meet') { meetTap(x, y); return; } leverTap(); }
canvas.addEventListener('pointerdown', e => onTap(e.clientX, e.clientY));
document.getElementById('again').addEventListener('click', () => { unlock(); if (!replay()) sfx.tick(); });
{ const el = document.getElementById('snd'); el.classList.toggle('off', isMuted()); el.addEventListener('click', () => { setMuted(!isMuted()); el.classList.toggle('off', isMuted()); }); }

// ───────────────────────── 매 장면 ─────────────────────────
function step(dt) {
  clock += dt; for (let i = timers.length - 1; i >= 0; i--) if (timers[i].at <= clock) { const t = timers.splice(i, 1)[0]; t.f(); }
  for (let i = tweens.length - 1; i >= 0; i--) { const t = tweens[i]; t.t += dt; const u = Math.min(1, t.t / t.dur); t.f(u); if (u >= 1) { tweens.splice(tweens.indexOf(t), 1); if (t.done) t.done(); } }
  const vPrev = R.v; R.v += clamp(R.to - R.v, -T.BRAKE * dt, T.ACCEL * dt); if (R.to === 0 && R.v < 0.02) R.v = 0;
  if (vPrev > 0 && R.v === 0) onStopped();
  const far = R.boost > 1 ? R.boost : 1; track.advance(R.v * dt * far);
  if (R.opt && R.opt.on) while (R.opt.nextS < track.x + T.AHEAD) { spawnGroup(R.opt, R.opt.nextS); R.opt.nextS += (R.opt.keys.length - 1) * R.opt.gap + T.LOOP_GAP; }
  track.tick(); R.idle += dt;
  // 만나기의 기차(R1): "Go!" 하면 한 칸 간다
  const M = R.meet; let mv = 0;
  if (M && R.mode === 'meet' && M.lever) { mv = M.going ? 1.3 * Math.max(0, 1 - train.position.x / 2.6) : 0; train.position.x += mv * dt; if (M.cow) { track.where(M.cowAt, v1); M.cow.c.state.pos.set(v1.x + 1.55, 0, v1.z + 1.5); M.cow.c.state.heading = -0.5; M.cow.c.update(dt); } }
  if (M) for (const th of M.things) {
    if (th.spring) { const s = th.spring; s.v += (140 * (s.to - s.s) - 11 * s.v) * dt; s.s += s.v * dt; th.obj.scale.setScalar(Math.max(0.05, s.s)); }
    if (th.rise) { const s = th.rise; s.v += (150 * (s.to - s.s) - 10 * s.v) * dt; s.s += s.v * dt; th.obj.scale.y = 0.62 * Math.max(0.03, s.s); }
  }
  // 바퀴 · 레버 · 김 · 구름
  const roll = R.v + mv; for (const w of wheels) w.w.rotation.z -= roll * dt / w.r;
  R.kick *= Math.exp(-9 * dt); const on = R.to > 0 || (M && M.going);
  R.leverA += ((on ? T.LEVER.GO : T.LEVER.STOP) - R.leverA) * (1 - Math.exp(-12 * dt)); lever.rotation.z = (R.leverA + Math.sin(clock * 40) * 7 * R.kick) * Math.PI / 180;
  R.chuff += roll * dt; if (R.chuff > 0.9) { R.chuff = 0; puff(); tone(140, 90, 0.07, { g: 0.05 }); } else if (roll === 0 && train.position.x > -12 && Math.random() < dt * 0.6) puff(0.7);
  for (const p of puffs) if (p.life > 0) { p.life -= dt; p.m.position.addScaledVector(p.v, dt); p.m.scale.multiplyScalar(1 + dt * 0.9); if (p.life <= 0) p.m.visible = false; }
  for (const c of clouds) { c.position.x -= R.v * dt * 0.14; if (c.position.x < -26) c.position.x += 52; }
  train.position.y = roll > 0.1 ? Math.abs(Math.sin(clock * 9)) * 0.012 : 0;
  // 고고: 기관실에(만나기에서는 승강장에)
  if (R.gogoAt === 'cab') { gs.pos.x = train.position.x + T.CAB[0]; gs.pos.z = T.CAB[2]; gs.y = T.CAB[1] + train.position.y; } else { gs.pos.x = R.gp.x; gs.pos.z = R.gp.z; gs.y = R.gp.y; } gs.target = null;
  // 손님
  const q = R.q;
  if (q && q.st === 'ride') {
    seatAt(v1); q.c.state.pos.set(v1.x, 0, v1.z); q.c.state.y = v1.y + train.position.y; q.c.state.heading = q.shake > 0 ? Math.sin(clock * 22) * 0.5 : 0; if (q.shake > 0) q.shake -= dt;
    if (R.v > 0) for (const it of liveItems()) if (it.key === L.cur.answer && !it.passed && wxOf(it) < T.PASSED) { it.passed = true; q.c.mood('wow'); setT(0.8, () => q.c.mood('idle')); gogo.setMood('fluster', 1.0); tone(400, 260, 0.25, { type: 'triangle', g: 0.05 }); }      // 지나쳤다(틀림이 아니다 — 길이 한 바퀴 돌아 다시 온다)
  }
  if (R.sig && R.sig.keeper && R.sig.keeper.shake > 0) R.sig.keeper.shake -= dt;
  sigTick(dt); echoTick(dt);
  if (R.finale) { R.finale.t += dt; for (const w of R.finale.wave) { w.t -= dt; if (w.t <= 0) { w.t = 0.9; w.q.c.hop(0.35, 0.4); w.q.c.flap(0.7); } } flag.rotation.y = Math.sin(clock * 3) * 0.18; }
  for (const k in pool) if (pool[k].busy && pool[k] !== (M && M.cow)) pool[k].c.update(dt);
  // 말풍선 · 낱말 글자 · 빛 고리
  const sh = bubble.state.on ? speakerHead() : null; if (sh) { const p = stage.screenOf(sh); bubble.place(clamp(p.x, 110, innerWidth - 150), Math.max(170, p.y)); }
  if (W.t > 0) { W.t -= dt; const p = stage.screenOf(W.at(v1)); wordEl.style.left = clamp(p.x, 110, innerWidth - 110) + 'px'; wordEl.style.top = Math.max(110, p.y) + 'px'; if (W.t <= 0) wordEl.className = ''; }
  ringN = 0;
  if (R.mode === 'meet' && M && M.shown >= 99) { for (const th of M.things) if (th.need()) ringAt(th.at(v1), clamp(px(th.r) * 2.1, 70, 230)); }
  else if (R.mode === 'drive' || R.mode === 'signal') {
    const c = L.cur, sigWait = R.sig && R.sig.said && ((R.sig.want === 'go' && R.to === 0) || (R.sig.want === 'stop' && R.to > 0));
    if (R.point && R.sig && sigWait) ringAt(leverAt(v1), 110);
    else if (R.point && c && !R.sig) { let best = null; for (const it of liveItems()) if (it.key === c.answer && wxOf(it) > T.WIN[0] && (!best || it.s < best.s)) best = it; if (best) { ringAt(track.where(best, v1).add(v2.set(0, 1.1 * best.obj.userData.s0, 0)), clamp(px(2.4 * best.obj.userData.s0), 90, 260)); gogo.lookAt(track.where(best, v1)); } }
    else if (R.mode === 'drive' && R.to === 0 && R.v === 0 && R.idle > T.RING_IDLE) ringAt(leverAt(v1), 100);      // 첫 부탁에서 손이 쉬면 레버에(무엇을 누르는지 알게)
  }
  for (let i = ringN; i < rings.length; i++) rings[i].style.display = 'none';
  gogo.update(dt);
}

// ───────────────────────── 시작 · 자동 확인 ─────────────────────────
setView(F.express || !F.L.new.length ? 'drive' : 'meet', true);
if (F.express) put0();
function put0() { const it = track.add('meet', sOf(T.MEET.PLAT[0]), thing('platform'), { off: new V3(0, 0, T.MEET.PLAT[1]) }); R.boardFrom = new V3(T.COACH.X0 + 0.2, T.MEET.TOP, T.MEET.PLAT[1] + 0.55); return it; }
L.start();
const summary = () => { const lv = stage.screenOf(leverAt(v1)), log = L._S.log, againBy = rows.map((r, i) => i).filter(i => log[i] && log[i].again).map(i => ({ i, src: i - log[i].gap - 1, by: riders[i], was: riders[i - log[i].gap - 1] }));
  return { id: LID, mode: R.mode, lesson: L.summary(), said, outside, rows, riders, again: againBy, stamp: L.result ? L.result.stamp : '', confused: L.result ? L.result.confused : [], stored: store.stored(), seen, flag: R.flag, mic: mic.ok,
    v: +R.v.toFixed(2), leverAt: [Math.round(lv.x), Math.round(lv.y)], bubble: { ...bubble.state, src: bubble.state.src.split('/').pop() }, items: track.items.filter(it => it.kind !== 'meet').map(it => (it.key || it.kind) + '@' + wxOf(it).toFixed(1)), errors }; };

if (AUTO) {
  const until = async (tick, f, max = 4000, what = '') => { for (let i = 0; i < max; i++) { if (f()) return true; await tick(); } errors.push('기다려도 안 왔다: ' + (what || f)); return false; };
  const fire = (x, y) => { const el = document.elementFromPoint(x, y) || canvas; el.dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, bubbles: true, cancelable: true })); if (el !== canvas && el.id === 'again') el.click(); };
  const tapW = p => { const s = stage.screenOf(p); fire(s.x, s.y); }, tapLever = () => tapW(leverAt(new V3()));
  const waitAsk = tick => until(tick, () => R.mode === 'drive' || (R.mode === 'signal' && R.sig && (R.sig.want === 'stop' || R.sig.said)) || L.state === 'echo' || L.state === 'done', 4000, '부탁');
  /** 맞는(또는 틀린) 곳 앞까지 몰아 세운다 — 진짜 레버로(멀 때만 빨리 감는다). */
  async function drive(tick, right) {
    const c = L.cur, want = it => it.live && (right ? it.key === c.answer : it.key !== c.answer) && wxOf(it) - T.AT > 1.4, stopAt = T.SPEED * T.SPEED / (2 * T.BRAKE) + T.SPEED / 60;
    if (R.to === 0) tapLever();
    let it = null; for (let i = 0; i < 6000; i++) { if (it && (!it.live || it.gone)) it = null; if (!it) for (const x of liveItems()) if (want(x) && (!it || x.s < it.s)) it = x; const d = it ? wxOf(it) - T.AT : 99; R.boost = d > 4 ? 6 : 1; if (it && d <= stopAt + 0.03 && R.v >= T.SPEED - 0.01) { R.boost = 1; tapLever(); break; } await tick(); }
    R.boost = 1; await until(tick, () => R.v === 0, 600, '서기'); for (let i = 0; i < 4; i++) await tick();
  }
  async function signal(tick, wrongs) {
    const c = L.cur, S = R.sig; await until(tick, () => c.wrongs >= wrongs || c.done, 9000, '신호등 틀림');
    if (S.want === 'go') { await until(tick, () => S.said, 600); for (let i = 0; i < 20; i++) await tick(); tapLever(); }
    else { await until(tick, () => S.said && R.to > 0 && R.v > 1, 3000, 'Stop 을 말하기'); for (let i = 0; i < 20; i++) await tick(); tapLever(); }
  }
  /** 부탁 하나를 끝까지(wrongs 번 틀린 뒤 맞게). */
  async function one(tick, wrongs, fix = true) {
    await waitAsk(tick); if (L.state !== 'ask') return; const n0 = rows.length, c = L.cur;
    if (R.mode === 'signal') { if (fix) await signal(tick, wrongs); else await until(tick, () => c.wrongs >= wrongs, 9000); }
    else { for (let i = 0; i < wrongs; i++) { await drive(tick, false); for (let k = 0; k < 50; k++) await tick(); } if (fix) await drive(tick, true); }
    if (fix) await until(tick, () => rows.length > n0 || L.state === 'echo' || L.state === 'done', 3000, '다음 부탁');
  }
  async function meet(tick, n = 99) { let k = 0; while (R.mode === 'meet' && k < n) { const th = R.meet.things.find(t => t.need()); if (!th) break; tapW(th.at(new V3())); k++; for (let i = 0; i < 40; i++) await tick(); } if (n >= 99) await until(tick, () => R.mode !== 'meet' && R.mode !== 'arrive', 2000, '기차가 들어오기'); }
  await runAuto(stage, { step, summary, settle: 20, commands: {
    async run(mode, b, tick) { const n = mode === 'wrong1' ? 1 : mode === 'wrong3' ? 3 : 0; if (R.mode === 'meet') await meet(tick);
      for (let g = 0; g < 80 && L.state !== 'done' && errors.length < 3; g++) { if (L.state === 'echo') { await tick(); g -= 0.999; continue; } await one(tick, L.cur && L.cur.again ? 0 : n); }
      await until(tick, () => R.mode === 'book' && book.state.stamped, 3000, '장부'); },
    async meet(a, b, tick) { await meet(tick); }, async meetn(a, b, tick) { for (let i = 0; i < 20; i++) await tick(); await meet(tick, +a || 1); },
    async one(a, b, tick) { if (R.mode === 'meet') await meet(tick); await one(tick, a === 'wrong' ? 1 : 0, a !== 'wrong'); },
    /** 그 걸음의 첫 부탁이 나올 때까지 다 맞게 간다. */
    async to(a, b, tick) { if (R.mode === 'meet') await meet(tick); for (let g = 0; g < 40 && L.state !== 'done'; g++) { await waitAsk(tick); if (L.phase === a || L.state !== 'ask') break; await one(tick, 0); } for (let i = 0; i < 50; i++) await tick(); },
    /** 맞는 곳이 화면에 들어올 때까지 달린다(서지 않는다 — 화면 찍기용). a = 맞는 곳의 화면 자리(기본 5) */
    async near(a, b, tick) { await waitAsk(tick); if (R.mode !== 'drive') return; const c = L.cur, x0 = +(a || 5); if (R.to === 0) tapLever(); await until(tick, () => liveItems().some(it => it.key === c.answer && wxOf(it) < x0 && wxOf(it) > T.AT), 3000, '가까이'); },
    /** 지금 부탁에서 n 번 틀린다(도움을 본다). */
    async hint(a, b, tick) { if (R.mode === 'meet') await meet(tick); await one(tick, +a || 1, false); for (let i = 0; i < 70; i++) await tick(); },
    async tap(a, b, tick) { const x = +a <= 1 ? +a * innerWidth : +a, y = +b <= 1 ? +b * innerHeight : +b; fire(x, y); await tick(); },
    async taplever(a, b, tick) { tapLever(); await tick(); },
    async tapbubble(a, b, tick) { const r = bubble.el.getBoundingClientRect(); fire(r.left + r.width / 2, r.top + r.height / 2); await tick(); },
    /** 마구 누른다: 레버 · 말풍선 · ↻ 를 번갈아 n 번(장면마다). */
    async mash(a, b, tick) { for (let i = 0; i < (+a || 30); i++) { if (i % 3 === 0) tapLever(); else if (i % 3 === 1) { const r = bubble.el.getBoundingClientRect(); fire(r.left + r.width / 2, r.top + r.height / 2); } else fire(40, innerHeight - 40); await tick(); if (i % 5 === 0) await tick(); } },
    /** 끝 장면이 시작될 때까지(급행) 다 맞게 간다. */
    async fin(a, b, tick) { for (let g = 0; g < 40 && L.state !== 'done'; g++) await one(tick, 0); },
    /** 따라 말하기가 시작될 때까지. */
    async echo(a, b, tick) { if (R.mode === 'meet') await meet(tick); for (let g = 0; g < 40 && L.state === 'ask' || L.state === 'right' || L.state === 'meetDone'; g++) await one(tick, 0); for (let i = 0; i < 70; i++) await tick(); },
    async wait(a, b, tick) { await until(tick, () => R.mode === a || L.state === a, 4000, a); },
  } });
} else { stage.play(step); document.title = 'READY ' + document.title; }
window.__q = { R, L, T, track, summary, step };
