// 점원 비교 시험 화면. 지금 점원(people.glb)과 새 점원(clerk2.glb)을 같은 빛 아래 나란히 세우고, 그림과 빠르기를 잰다.
// 가게 장면(scene.js · main.js · flow.js)은 건드리지 않는다. 여기서 확인이 끝난 뒤에 가게로 옮긴다.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createClerk2, createVoice, createBrain, CARDS } from '../clerk2.js?v=1';

const q = new URLSearchParams(location.search), shot = q.has('shot'), $ = (id) => document.getElementById(id);
const canvas = $('view'), A = '../assets/';
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: shot });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xdfe7ea);
{ const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55; pm.dispose(); }
const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 50);
const view = { both: [[0, 1.32, 3.9], [0, 1.12, 0]], old: [[-0.62, 1.38, 2.5], [-0.62, 1.2, 0]], new: [[0.62, 1.38, 2.5], [0.62, 1.2, 0]], face: [[0.62, 1.52, 1.05], [0.62, 1.5, 0]], hand: [[1.25, 1.25, 1.1], [0.55, 1.0, 0.35]] };

// 빛: 가게 안과 비슷하게(창 쪽 낮 빛 하나 + 천장 빛)
scene.add(new THREE.HemisphereLight(0xdcecff, 0xa89c8a, 0.5));
const sun = new THREE.DirectionalLight(0xfff1dc, 2.4); sun.position.set(-2.5, 4.2, 3.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -2.5, right: 2.5, top: 2.6, bottom: -0.5, near: 0.5, far: 12 }); scene.add(sun);
const lamp = new THREE.PointLight(0xfff3e2, 2.2, 7.5, 1.6); lamp.position.set(0.4, 2.55, 0.9); scene.add(lamp);

// 자리: 바닥, 뒤 벽, 계산대(높이 0.95), 그 위의 우유와 카드 단말기
const std = (c, r = 0.8, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const box = (w, h, d, mat, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
box(8, 0.1, 6, std(0xd9d4cb, 0.6), 0, -0.05, 0); box(8, 3, 0.1, std(0xeef0ee, 0.9), 0, 1.5, -1.1);
box(3.2, 0.9, 0.6, std(0xb98f66, 0.7), 0, 0.45, 0.62); box(3.3, 0.05, 0.7, std(0xf2f0ea, 0.4), 0, 0.925, 0.62);
const milk = box(0.075, 0.17, 0.075, std(0xfafafa, 0.5), 0.25, 1.035, 0.78), reader = box(0.09, 0.03, 0.14, std(0x2a2e33, 0.4, 0.3), 0.95, 0.965, 0.82);

// 사람 둘
const loader = new GLTFLoader();
const size = async (u) => { try { const r = await fetch(u); return Math.round((await r.arrayBuffer()).byteLength / 1024); } catch { return 0; } };
const [people, clerk, kbOld, kbNew] = await Promise.all([loader.loadAsync(A + 'people.glb').catch(() => null), createClerk2({ url: A + 'clerk2.glb', loader }), size(A + 'people.glb'), size(A + 'clerk2.glb')]);
const old = { root: new THREE.Group(), mixer: null, tris: 0, bones: 0 };
if (people) {
  const o = people.scene.getObjectByName('clerk'); o.position.set(0, 0, 0); old.root.add(o);
  o.traverse((c) => { if (c.isMesh) { c.castShadow = c.receiveShadow = true; c.frustumCulled = false; old.tris += (c.geometry.index ? c.geometry.index.count : c.geometry.attributes.position.count) / 3; } if (c.isBone) old.bones++; });
  old.mixer = new THREE.AnimationMixer(o); const c = people.animations.find((a) => a.name === 'clerk_idle'); if (c) old.mixer.clipAction(c).play();
}
old.root.position.set(-0.62, 0, 0); clerk.root.position.set(0.62, 0, 0); scene.add(old.root, clerk.root);

// 말소리와 차례
const opt = { voice: true, wait: 8, pace: 1, eye: true };
const voice = createVoice(clerk, { rate: () => 0.9 * (opt.pace < 0.8 ? 0.85 : 1) });
const sayEl = $('say'); let sayT = 0;
const say = (t, slow = 1) => { sayEl.textContent = t; sayEl.classList.add('on'); clearTimeout(sayT); return voice.say(t, opt.voice && !shot, slow).then(() => { sayT = setTimeout(() => sayEl.classList.remove('on'), 2500); }); };
const cardEls = {};
const brain = createBrain(clerk, { say, wait: () => opt.wait, show: ({ step, want, help }) => { $('step').textContent = ' ' + step + (help ? ' · 도움 ' + help : ''); for (const [k, el] of Object.entries(cardEls)) el.classList.toggle('want', help >= 2 && k === want); } });
for (const c of CARDS) { const b = document.createElement('button'); b.innerHTML = `<span class="i">${c.icon}</span><span class="w">${c.w}</span>`; b.setAttribute('aria-label', c.w); b.onclick = () => brain.act(c.k); $('cards').append(b); cardEls[c.k] = b; }
$('run').onclick = () => { voice.stop(); brain.start(); };

// 손잡이
let show = q.get('show') || 'both';
const hp = clerk.headPos(); view.face = [[hp.x, hp.y + 0.05, 0.85], [hp.x, hp.y + 0.03, 0]]; view.new = [[hp.x, hp.y - 0.25, 2.3], [hp.x, hp.y - 0.3, 0]];
const setShow = (v) => { show = v; old.root.visible = v !== 'new'; clerk.root.visible = v !== 'old'; const c = view[v] || view.both; camera.position.set(...c[0]); camera.lookAt(...c[1]); [...$('who').children].forEach((b) => b.classList.toggle('on', b.dataset.v === v)); $('tagOld').hidden = v !== 'both'; $('tagNew').hidden = v !== 'both'; };
for (const [v, name] of [['both', '둘 다'], ['old', '지금 점원만'], ['new', '새 점원만'], ['face', '얼굴'], ['hand', '손']]) { const b = document.createElement('button'); b.textContent = name; b.dataset.v = v; b.onclick = () => setShow(v); $('who').append(b); }
const NAMES = { idle: '서 있기', wait: '기다리기', greet: '인사(손)', bow: '인사(고개)', point_l: '가리키기 왼', point_r: '가리키기 오른', receive: '물건 받기', scan_ready: '찍을 준비', scan: '바코드 찍기', card: '카드 안내', give: '건네기' };
for (const n of Object.keys(NAMES)) if (clerk.clips.includes(n)) { const b = document.createElement('button'); b.textContent = NAMES[n]; b.onclick = () => clerk.play(n, { then: 'idle' }); $('clips').append(b); }
$('oPic').onchange = (e) => document.body.classList.toggle('nopic', !e.target.checked); $('oText').onchange = (e) => document.body.classList.toggle('notext', !e.target.checked);
$('oVoice').onchange = (e) => { opt.voice = e.target.checked; if (!opt.voice) voice.stop(); }; $('oWait').onchange = (e) => { opt.wait = +e.target.value; };
$('oPace').onchange = (e) => { opt.pace = +e.target.value; clerk.setPace(opt.pace, opt.pace < 0.8); }; $('oEye').onchange = (e) => { opt.eye = e.target.checked; };
let px = +(q.get('px') || 1);
const resize = () => { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * px > 2 ? 2 : Math.min(devicePixelRatio || 1, 2) * px); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h > 1.4 ? 30 : 42; camera.updateProjectionMatrix();
  const place = (el, x) => { const p = new THREE.Vector3(x, 0.9, 0.9).project(camera); el.style.left = ((p.x / 2 + 0.5) * w) + 'px'; }; place($('tagOld'), -0.62); place($('tagNew'), 0.62); };
$('oQ').onchange = (e) => { px = +e.target.value; resize(); }; addEventListener('resize', resize);
setShow(show); resize();

// 보는 곳: 아이가 있을 자리(계산대 앞). 손가락이나 마우스가 움직이면 그쪽을 본다
const kid = new THREE.Vector3(0.62, 1.2, 2.2), ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.6);
clerk.lookAt(kid);
canvas.addEventListener('pointermove', (e) => { if (!opt.eye) return; ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera); const p = new THREE.Vector3(); if (ray.ray.intersectPlane(plane, p)) clerk.lookAt(p); });

// 재기: 1초 평균 빠르기 · 가장 느린 장면 · 세모꼴 수 · 그리기 횟수
const hud = $('hud'), times = []; let last = performance.now(), acc = 0, worst = 0;
const drawHud = (fps) => {
  const i = renderer.info.render, t = clerk.info.temp, T = { skin: '피부 그림', hair: '머리카락', clothes: '옷', eyes: '눈' };
  hud.innerHTML = `<b>${fps.toFixed(0)}</b> 장/초 <span style="color:#5b6b73">(가장 느린 장면 ${worst.toFixed(0)}ms)</span>
  <table><tr><td></td><td>지금 점원</td><td>새 점원</td></tr>
  <tr><td>세모꼴</td><td>${old.tris.toLocaleString()}</td><td>${clerk.info.tris.toLocaleString()}</td></tr>
  <tr><td>뼈</td><td>${old.bones}</td><td>${clerk.info.bones}</td></tr>
  <tr><td>파일</td><td>${kbOld}KB (셋이 함께)</td><td>${kbNew}KB</td></tr>
  <tr><td>움직임</td><td>1</td><td>${clerk.clips.length} + 얼굴 ${clerk.face.length}</td></tr></table>
  화면 전체: 세모꼴 ${i.triangles.toLocaleString()} · 그리기 ${i.calls}회
  ${t.length ? `<div class="warn">임시: ${t.map((k) => T[k] || k).join(' · ')} (MakeHuman 묶음을 깔고 다시 만들면 바뀝니다)</div>` : ''}`;
};
function frame(dt) { if (old.mixer && old.root.visible) old.mixer.update(dt * opt.pace); if (clerk.root.visible) clerk.update(dt); brain.tick(dt); renderer.render(scene, camera); }
if (shot) { window.__t = { clerk, brain, setShow, camera, run(sec, step = 1 / 30) { for (let t = 0; t < sec; t += step) frame(step); drawHud(0); } }; window.__t.run(0.1); document.title = 'ready'; }
else (function loop(now) { const ms = now - last; last = now; const dt = Math.min(0.1, ms / 1000); frame(dt); times.push(ms); acc += ms; worst = Math.max(worst, ms); if (acc > 1000) { drawHud(1000 * times.length / acc); times.length = 0; acc = 0; worst = 0; } requestAnimationFrame(loop); })(last);
