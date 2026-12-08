// 학교 화장실 장면. 블렌더로 만든 모델(assets/restroom.glb)을 띄우고 빛 · 비침 · 카메라를 맡는다.
// 주인공 아이는 편의점의 모델(../store/assets/people.glb)을 그대로 쓴다. 새로 만들지 않는다.
// 좌표: 블렌더(X 오른쪽 · Y 안쪽 · Z 위)를 three(X · Y 위 · −Z 안쪽)로 옮겨 쓴다. B(x, y, z) 가 그 일을 한다.
// 그리지 않는 것(설계 2장): 주인공 말고는 사람이 없다. 사용 중인 칸은 닫힌 문과 빨간 표시뿐이다. 거울에는 흐릿한 비침만 있다.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { makeTextures } from './textures.js';

const B = (x, y, z) => new THREE.Vector3(x, z, -y);

// 그리는 수준. 느린 기기에서는 스스로 한 단계씩 내려간다. 형태 · 재질 · 빛은 그대로 두고 덧칠과 해상도만 줄인다.
const QUALITY = {
  high: { px: 1.5, shadow: 2048, ao: true, bloom: true, dof: true, smaa: true, refl: 0.6 },
  mid: { px: 1.0, shadow: 1024, ao: true, bloom: true, dof: false, smaa: true, refl: 0.5 },
  low: { px: 0.8, shadow: 1024, ao: false, bloom: false, dof: false, smaa: false, refl: 0.35 },
};

export async function createScene(canvas, opt = {}) {
  const base = opt.base || './assets/', peopleUrl = opt.people || '../store/assets/people.glb';
  let qName = QUALITY[opt.quality] ? opt.quality : 'high', Q = QUALITY[qName];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.shot });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xf4f2ec);
  const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 60);

  const loader = new GLTFLoader();
  const [gltf, data, people] = await Promise.all([
    loader.loadAsync(base + 'restroom.glb'),
    fetch(base + 'restroom.json').then((r) => r.json()),
    loader.loadAsync(peopleUrl).catch(() => null),
  ]);
  const SP = data.spots, tex = makeTextures();
  const root = gltf.scene; scene.add(root);

  // ── 재질 손보기: 타일 · 쇠 · 도기 · 칸막이 · 거울이 서로 다르게 보이게
  const mats = new Map();
  root.traverse((o) => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => mats.set(m.name, m)); });
  const M = (n) => mats.get(n);
  const tile = (n, t, size, env) => { const m = M(n); if (!m) return; const c = (x) => { const y = x.clone(); y.repeat.set(1 / size, 1 / size); y.needsUpdate = true; return y; };
    m.map = c(t.map); m.normalMap = c(t.normal); m.roughnessMap = c(t.rough); m.roughness = 1; m.normalScale.set(0.9, 0.9); m.envMapIntensity = env; m.needsUpdate = true; };
  const wallTint = M('wall_tile_low').color.clone();
  tile('wall_tile', tex.wall, 0.6, 1.0); M('wall_tile').color.set(0xffffff);
  tile('wall_tile_low', tex.wall, 0.6, 1.0); M('wall_tile_low').color.copy(wallTint);
  { // 바닥: 등과 해가 타일에 번들거리는 것은 줄이고(해를 마주 보는 자리라 눈이 부시다), 비침은 아래에서 따로 찍은 그림으로 얹는다
    const fm = new THREE.MeshPhysicalMaterial({ name: 'floor_tile', specularIntensity: 0.18 }); mats.set('floor_tile', fm);
    root.traverse((o) => { if (o.isMesh && o.material.name === 'floor_tile' && o.material !== fm) o.material = fm; }); }
  tile('floor_tile', tex.floor, 0.8, 0.2); M('floor_tile').color.set(0xf4f2ee);
  { const m = M('ceiling'); m.normalMap = tex.plaster; m.normalScale.set(0.2, 0.2); }
  { const m = M('led'); m.emissiveIntensity = 2.4; }
  { const m = M('counter'); m.envMapIntensity = 1.2; }
  for (const n of ['chrome', 'steel', 'alu']) { const m = M(n); if (m) m.envMapIntensity = 1.5; }
  for (const n of ['panel', 'door']) { const m = M(n); if (m) { m.envMapIntensity = 0.7; } }
  for (const n of ['ind_free', 'ind_busy']) { const m = M(n); m.emissive = m.color.clone(); m.emissiveIntensity = 0.18; }
  // 젖빛 유리: 밖의 낮이 뿌옇게 밝다
  const frost = root.getObjectByName('frost'); frost.material = new THREE.MeshBasicMaterial({ map: tex.frost, color: new THREE.Color(1.9, 1.9, 1.9), side: THREE.DoubleSide });
  const floor = root.getObjectByName('floor'), mirror = root.getObjectByName('mirror');
  root.traverse((o) => { if (!o.isMesh) return; const n = o.material.name || ''; o.receiveShadow = o !== frost; o.castShadow = o !== frost && n !== 'led' && o !== floor; });

  // ── 칸의 표시: 빈 칸(초록 · 열린 고리) / 사용 중(빨강 · 닫힌 고리)
  const stallState = [];
  function setStall(k, state) { stallState[k] = state; const f = root.getObjectByName(`ind_${k + 1}_free`), b = root.getObjectByName(`ind_${k + 1}_busy`); if (f) f.visible = state === 'free'; if (b) b.visible = state !== 'free'; }
  (opt.stalls || ['free', 'busy', 'free']).forEach((s, k) => setStall(k, s));

  // ── 빛: 창으로 드는 낮 빛, 천장 조명
  const hemi = new THREE.HemisphereLight(0xeef5ff, 0xd9d2c4, 0.24); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe9c8, 4.2);
  { const d = new THREE.Vector3(0.33, -1, -0.56).normalize();   // 블렌더 좌표로 적은 해의 방향(안쪽 벽의 창에서 들어와 바닥으로)
    const tgt = B(-0.6, 1.8, 0); sun.target.position.copy(tgt); sun.position.copy(tgt).addScaledVector(B(d.x, d.y, d.z), -16); }
  scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(Q.shadow, Q.shadow); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 2;
  Object.assign(sun.shadow.camera, { left: -4.2, right: 4.2, top: 4.6, bottom: -4.6, near: 1, far: 34 });
  const lamps = [];
  for (const [x, y] of SP.lamps) { const p = new THREE.PointLight(0xfff6ea, 1.0, 7, 1.5); p.position.copy(B(x, y, SP.room[4] - 0.2)); scene.add(p); lamps.push(p); }
  // 아이 위의 조명 하나는 그림자를 만든다(발밑과 세면대 아래가 살짝 어두워진다)
  const key = new THREE.SpotLight(0xfff6ea, 4, 9, 1.1, 1, 1.3); key.position.copy(B(-0.9, 0.9, SP.room[4] - 0.06)); key.target.position.copy(B(-0.9, 1.2, 0)); scene.add(key, key.target);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.045; key.shadow.radius = 6; key.shadow.camera.near = 0.3; key.shadow.camera.far = 6;
  const fill = new THREE.PointLight(0xeaf3ff, 2.2, 6, 1.4); fill.position.copy(B(-1.9, SP.room[3] - 0.6, 1.8)); scene.add(fill);

  // ── 주변이 비치는 그림: 화장실 한가운데에서 한 번 찍어 둔다(타일 · 쇠 · 거울이 이것을 비춘다)
  const CUBE_AT = [-0.6, 1.6, 1.4];
  const cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  // 거울: 흐릿한 비침만 있다. 화장실 가운데에서 찍어 둔 그림을 뭉개서 비춘다. 사람은 비치지 않는다(찍을 때 아이를 숨긴다)
  mirror.material = new THREE.ShaderMaterial({
    uniforms: { env: { value: cube.texture }, tint: { value: new THREE.Color(0.9, 0.93, 0.94) }, bmin: { value: new THREE.Vector3(SP.room[0], 0, -SP.room[3]) }, bmax: { value: new THREE.Vector3(SP.room[1], SP.room[4], -SP.room[2]) }, cpos: { value: B(...CUBE_AT) } },
    vertexShader: 'varying vec3 wp; varying vec3 wn; void main(){ vec4 w = modelMatrix * vec4(position,1.0); wp = w.xyz; wn = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform samplerCube env; uniform vec3 tint, bmin, bmax, cpos; varying vec3 wp; varying vec3 wn;
      void main(){ vec3 v = normalize(wp - cameraPosition); vec3 n = normalize(wn); if (dot(n, v) > 0.0) n = -n; vec3 r = reflect(v, n);
        vec3 t3 = (mix(bmin, bmax, step(0.0, r)) - wp) / r; float t = min(min(t3.x, t3.y), t3.z); r = wp + r * t - cpos;   // 방의 벽에 닿는 자리를 찾아, 찍어 둔 그림의 맞는 곳을 비춘다
        vec3 e = textureCube(env, r, 2.4).rgb; gl_FragColor = vec4(e * tint + vec3(0.015), 1.0); }`,
  });
  function bakeEnv() {
    const pm = new THREE.PMREMGenerator(renderer); mirror.visible = false; kidHolder && (kidHolder.visible = false);
    const c = new THREE.CubeCamera(0.1, 40, cube); c.position.copy(B(...CUBE_AT)); renderer.shadowMap.needsUpdate = true; c.update(renderer, scene);
    scene.environment = pm.fromCubemap(cube.texture).texture; scene.environmentIntensity = 0.4; mirror.visible = true; kidHolder && (kidHolder.visible = true); pm.dispose();
  }

  // ── 사람: 주인공 아이 하나. 화장실 안에는 다른 사람이 없다
  const actors = {}; let kidHolder = null;
  if (people) {
    const o = people.scene.getObjectByName('kid');
    if (o) {
      kidHolder = new THREE.Group(); kidHolder.add(o); o.position.set(0, 0, 0); scene.add(kidHolder);
      o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; c.frustumCulled = false; } });
      const mixer = new THREE.AnimationMixer(o), clips = {};
      for (const c of people.animations) if (c.name.startsWith('kid_')) clips[c.name.slice(4)] = mixer.clipAction(c);
      actors.kid = { holder: kidHolder, mixer, clips, now: null };
    }
  }
  const place = (a, x, y, yaw) => { if (!a) return; a.holder.position.copy(B(x, y, 0)); a.holder.rotation.y = yaw; };
  const play = (a, clip, fade = 0.35) => { if (!a || !a.clips[clip] || a.now === clip) return; const next = a.clips[clip]; next.reset().play(); if (a.now) a.clips[a.now].crossFadeTo(next, fade, false); a.now = clip; };
  play(actors.kid, 'idle', 0);

  // ── 걷기: 바닥을 누르면 거기까지, 정한 곳(칸 문 앞 · 세면대 앞 · 종이 수건 · 창가 · 들어온 문)을 누르면 그 앞으로 걸어간다
  // 걸을 수 있는 바닥은 네모 셋이다(가운데 넓은 곳 · 세면대 앞쪽 구석 · 창가). 세면대와 칸은 그 밖이다
  const CX = SP.counter[0], SF = SP.stall_front, SX0 = SP.stall_x0, R = 0.3;
  const AREAS = [[CX + R, SP.room[1] - R, SP.room[2] + R, SF - R], [SP.room[0] + R, CX + R, SP.room[2] + R, SP.counter[1] - R], [CX + 0.1, SX0 - R, SF - R, SP.room[3] - R]];
  const free = (x, y) => AREAS.some(([a, b, c, d]) => x >= a - 1e-6 && x <= b + 1e-6 && y >= c - 1e-6 && y <= d + 1e-6);
  const nearest = (x, y) => { let best = null, bd = 1e9; for (const [a, b, c, d] of AREAS) { const px = Math.min(b, Math.max(a, x)), py = Math.min(d, Math.max(c, y)), dd = (px - x) ** 2 + (py - y) ** 2; if (dd < bd) { bd = dd; best = [px, py]; } } return best; };
  const los = (x0, y0, x1, y1) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.05)); for (let t = 0; t <= n; t++) if (!free(x0 + (x1 - x0) * t / n, y0 + (y1 - y0) * t / n)) return false; return true; };
  const WAY = [[CX + R + 0.02, SP.counter[1] - R - 0.02], [CX + 0.5, SF - R - 0.02]];
  function path(from, to) {
    if (los(from[0], from[1], to[0], to[1])) return [to];
    for (const w of WAY) if (los(from[0], from[1], w[0], w[1]) && los(w[0], w[1], to[0], to[1])) return [w, to];
    for (const w of WAY) for (const v of WAY) if (w !== v && los(from[0], from[1], w[0], w[1]) && los(w[0], w[1], v[0], v[1]) && los(v[0], v[1], to[0], to[1])) return [w, v, to];
    return null;
  }
  // 정한 곳: 누르는 덩어리(안 보임), 서는 자리, 보는 쪽(0 이면 들어온 쪽, π 면 안쪽을 본다)
  const SPOTS = [
    ...SP.stalls.map(([x], k) => ({ name: 'stall' + (k + 1), x, y: SF - 0.62, face: Math.PI, box: [x, SF + 0.02, 1.08, 0.74, 0.12, 1.86] })),
    ...SP.bowls.map(([, y], k) => ({ name: 'sink' + (k + 1), x: CX + 0.36, y, face: -Math.PI / 2, box: [SP.room[0] + 0.3, y, 0.95, 0.6, 0.9, 0.7] })),
    { name: 'towel', x: CX + 0.3, y: SP.towel, face: -Math.PI / 2, box: [SP.room[0] + 0.1, SP.towel, 1.15, 0.3, 0.4, 0.6] },
    { name: 'dryer', x: CX + 0.3, y: SP.dryer, face: -Math.PI / 2, box: [SP.room[0] + 0.1, SP.dryer, 1.12, 0.36, 0.4, 0.45] },
    { name: 'window', x: (SP.window[0] + SP.window[1]) / 2, y: SP.room[3] - 0.55, face: Math.PI, box: [(SP.window[0] + SP.window[1]) / 2, SP.room[3], 1.75, 1.5, 0.2, 1.3] },
    { name: 'entry', x: 1.02, y: SP.room[2] + 0.6, face: 0, box: [1.02, SP.room[2], 1.05, 0.95, 0.2, 2.1] },
  ];
  const spotHits = [], glow = new THREE.MeshBasicMaterial({ color: 0xffe9b0, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
  for (const sp of SPOTS) {
    const [bx, by, bz, sx, sy, sz] = sp.box, m = new THREE.Mesh(new THREE.BoxGeometry(sx, sz, sy), new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(B(bx, by, bz)); m.userData.spot = sp; scene.add(m); spotHits.push(m);
    const d = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.29, 40), glow); d.rotation.x = -Math.PI / 2; d.position.copy(B(sp.x, sp.y, 0.012)); d.renderOrder = 3; scene.add(d);
  }
  const goal = new THREE.Mesh(new THREE.CircleGeometry(0.16, 32), new THREE.MeshBasicMaterial({ color: 0xfff4d6, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); goal.rotation.x = -Math.PI / 2; goal.renderOrder = 4; scene.add(goal);
  const kid = { x: SP.kid[0], y: SP.kid[1], yaw: Math.PI + (SP.kid[2] || 0), want: Math.PI + (SP.kid[2] || 0), cam: Math.PI, path: null, seg: 0, face: null, goalOn: 0, spots: 0, at: null };
  const turn = (from, to, max) => { let d = (to - from) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return from + Math.max(-max, Math.min(max, d)); };
  function walkTo(x, y, face = null, name = null) {
    const to = nearest(x, y), from = nearest(kid.x, kid.y); if (!to || !from) return false;
    const pth = path(from, to); if (!pth) return false;
    kid.at = null; kid.goalName = name;
    if (Math.hypot(to[0] - kid.x, to[1] - kid.y) < 0.05) { kid.face = face; if (face != null) kid.want = face; kid.at = name; return true; }
    kid.path = pth; kid.seg = 0; kid.face = face; goal.position.copy(B(to[0], to[1], 0.014)); kid.goalOn = 1; play(actors.kid, 'walk', 0.25); return true;
  }
  // 카메라가 벽이나 칸 속으로 들어가지 않게
  const camClamp = (x, y) => { x = Math.min(SP.room[1] - 0.2, Math.max(SP.room[0] + 0.2, x)); y = Math.min(SP.room[3] - 0.2, Math.max(SP.room[2] + 0.18, y)); if (x > SX0 - 0.15 && y > SF - 0.2) { if (SF - 0.2 - y > SX0 - 0.15 - x) y = SF - 0.2; else x = SX0 - 0.15; } return [x, y]; };
  const camGoal = (out) => {
    const hx = Math.sin(kid.cam), hy = -Math.cos(kid.cam), sd = 0.5, back = 2.3;
    const [cx, cy] = camClamp(kid.x - hx * back + hy * sd, kid.y - hy * back - hx * sd), near = Math.hypot(cx - kid.x, cy - kid.y);
    out.pos.copy(B(cx, cy, 1.62 + Math.max(0, 1.6 - near) * 0.25)); out.look.copy(B(kid.x + hx * 2.4, kid.y + hy * 2.4, 0.95)); return out;
  };
  function roam(dt) {
    if (kid.path) {
      let d = 0.82 * S.pace * dt;
      while (d > 0 && kid.path) { const [tx, ty] = kid.path[kid.seg], dx = tx - kid.x, dy = ty - kid.y, L = Math.hypot(dx, dy);
        if (L <= d) { kid.x = tx; kid.y = ty; d -= L; if (++kid.seg >= kid.path.length) { kid.path = null; kid.goalOn = 0; play(actors.kid, 'idle', 0.4); if (kid.face != null) kid.want = kid.face; kid.at = kid.goalName || null; } }
        else { kid.x += dx / L * d; kid.y += dy / L * d; kid.want = Math.atan2(dx, -dy); d = 0; } }
    }
    kid.yaw = turn(kid.yaw, kid.want, dt * 4.5); kid.cam = turn(kid.cam, kid.want, dt * 1.4 * S.pace);
    if (actors.kid) { actors.kid.holder.position.copy(B(kid.x, kid.y, 0)); actors.kid.holder.rotation.y = kid.yaw; }
    goal.material.opacity += (kid.goalOn * 0.5 - goal.material.opacity) * Math.min(1, dt * 4);
    kid.spots += (1 - kid.spots) * Math.min(1, dt * 0.6); glow.opacity = kid.spots * 0.22;
    const g = camGoal(_cg), k = 1 - Math.exp(-dt * 2.6 * S.pace); cam.pos.lerp(g.pos, k); cam.look.lerp(g.look, k);
  }
  const _cg = { pos: new THREE.Vector3(), look: new THREE.Vector3() };

  // ── 바닥의 비침: 바닥 아래에서 거꾸로 본 그림을 따로 찍어, 타일 낯에만 흐릿하게 얹는다(줄눈에는 비치지 않는다)
  const reflRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const vcam = new THREE.PerspectiveCamera(), reflU = { tRefl: { value: reflRT.texture }, uReflM: { value: new THREE.Matrix4() }, uReflK: { value: 1.0 } };
  { const m = M('floor_tile');
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, reflU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uReflM; varying vec4 vReflUv;').replace('#include <project_vertex>', '#include <project_vertex>\nvReflUv = uReflM * modelMatrix * vec4(transformed, 1.0);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tRefl; uniform float uReflK; varying vec4 vReflUv;').replace('#include <opaque_fragment>', `{
          vec3 wn = inverseTransformDirection(normal, viewMatrix);
          vec2 ruv = vReflUv.xy / vReflUv.w + wn.xz * 0.012;
          float ndv = saturate(dot(normalize(vViewPosition), normal));
          float fr = mix(0.2, 0.8, pow(1.0 - ndv, 2.2));
          float gl = 1.0 - smoothstep(0.2, 0.7, roughnessFactor);
          vec3 rc = texture2D(tRefl, ruv, 1.2 + roughnessFactor * 7.0).rgb;
          outgoingLight = mix(outgoingLight, rc, uReflK > 5.0 ? 1.0 : fr * gl * uReflK);
        }\n#include <opaque_fragment>`);
    };
    m.needsUpdate = true; }
  const _d = new THREE.Vector3(), _bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  function renderRefl() {
    vcam.fov = camera.fov; vcam.aspect = camera.aspect; vcam.near = camera.near; vcam.far = camera.far; vcam.updateProjectionMatrix();
    camera.getWorldDirection(_d); vcam.position.set(camera.position.x, -camera.position.y, camera.position.z); vcam.up.set(0, -1, 0);
    vcam.lookAt(vcam.position.x + _d.x, vcam.position.y - _d.y, vcam.position.z + _d.z); vcam.updateMatrixWorld();
    reflU.uReflM.value.copy(_bias).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse);
    const keep = renderer.getRenderTarget(); floor.visible = false; renderer.setRenderTarget(reflRT); renderer.clear(); renderer.render(scene, vcam); renderer.setRenderTarget(keep); floor.visible = true;
  }

  // ── 덧칠: 맞닿는 곳의 그늘, 먼 곳 흐림, 빛 번짐, 색 (편의점과 같은 차례)
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4) });
  const composer = new EffectComposer(renderer, rt);
  const pass = new RenderPass(scene, camera); composer.addPass(pass);
  let sceneBuffer = null; { const r0 = pass.render.bind(pass); pass.render = (r, w, rd, ...rest) => { sceneBuffer = rd; return r0(r, w, rd, ...rest); }; }
  const gtao = new GTAOPass(scene, camera, 4, 4); gtao.output = GTAOPass.OUTPUT.Default;
  gtao.updateGtaoMaterial({ radius: 0.4, distanceExponent: 1.4, thickness: 1.2, scale: 1.1, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
  const dof = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, near: { value: 0.1 }, far: { value: 60 }, focus: { value: 5 }, range: { value: 9 }, maxR: { value: 1.6 }, px: { value: new THREE.Vector2(1, 1) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse, tDepth; uniform float near, far, focus, range, maxR; uniform vec2 px; varying vec2 vUv;
      float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
      void main(){ float z = lin(texture2D(tDepth, vUv).x); float r = clamp((z - focus) / range, 0.0, 1.0) * maxR;
        vec4 c = texture2D(tDiffuse, vUv); if (r < 0.15) { gl_FragColor = c; return; }
        vec3 s = c.rgb; float w = 1.0;
        for (int i = 0; i < 10; i++) { float a = float(i) * 2.399963; float q = sqrt((float(i) + 0.5) / 10.0); vec2 o = vec2(cos(a), sin(a)) * q * r * px;
          float zz = lin(texture2D(tDepth, vUv + o).x); float k = step(focus, zz); s += texture2D(tDiffuse, vUv + o).rgb * k; w += k; }
        gl_FragColor = vec4(s / w, c.a); }`,
  });
  { const r0 = dof.render.bind(dof); dof.render = (...a) => { dof.uniforms.tDepth.value = sceneBuffer ? sceneBuffer.depthTexture : null; return r0(...a); }; }
  composer.addPass(dof); composer.addPass(gtao);
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.12, 0.5, 1.5); composer.addPass(bloom);
  const out = new OutputPass(); composer.addPass(out);
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, gain: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat, gain; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); vec3 g = mix(vec3(l), c.rgb, sat) * gain; gl_FragColor = vec4(g, c.a); }',
  });
  composer.addPass(grade);
  const smaa = new SMAAPass(4, 4); composer.addPass(smaa);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;

  // ── 카메라: 화면 「다」. 아이의 어깨 뒤, 조금 위에서 화장실 안 전체를 본다
  const cam = camGoal({ pos: new THREE.Vector3(), look: new THREE.Vector3() }); if (actors.kid) { actors.kid.holder.position.copy(B(kid.x, kid.y, 0)); actors.kid.holder.rotation.y = kid.yaw; }
  let W = 0, Hh = 0;
  function resize(w, h, dpr = 1) {
    const px = Math.min(dpr, Q.px) * (Q.px < 1 ? Q.px : 1);
    const pw = Math.max(2, Math.round(w * px)), ph = Math.max(2, Math.round(h * px));
    if (pw === W && ph === Hh) return; W = pw; Hh = ph;
    renderer.setPixelRatio(1); renderer.setSize(W, Hh, false); composer.setSize(W, Hh); gtao.setSize(W, Hh);
    reflRT.setSize(Math.max(2, Math.round(W * Q.refl)), Math.max(2, Math.round(Hh * Q.refl)));
    camera.aspect = W / Hh; camera.fov = camera.aspect >= 1.5 ? 52 : camera.aspect >= 1 ? 60 : 78; camera.updateProjectionMatrix();
    dof.uniforms.px.value.set(1 / W, 1 / Hh); dof.uniforms.near.value = camera.near; dof.uniforms.far.value = camera.far;
    gtao.enabled = Q.ao; bloom.enabled = Q.bloom; dof.enabled = Q.dof; smaa.enabled = Q.smaa;
  }

  // ── 연출 설정(편의점과 같은 값을 읽는다): 낮은 값에서는 색의 진하기와 움직임만 줄인다. 형태 · 재질 · 빛은 그대로다
  const S = { sat: 1, gain: 1, calm: false, people: 1, pace: 1 };
  function applySense(d) {
    S.sat = [0.5, 0.8, 1.0][d.color] ?? 1; S.gain = [0.96, 1.0, 1.04][d.color] ?? 1;
    S.calm = d.motion === 0; S.pace = [0.72, 0.88, 1][d.motion] ?? 1; S.people = [0.35, 0.7, 1][d.motion] ?? 1;
    grade.uniforms.sat.value = S.sat; grade.uniforms.gain.value = S.gain;
  }

  const st = { t: 0 };
  function tick(dt) {
    st.t += dt;
    for (const a of Object.values(actors)) a.mixer.update(dt * (a.now === 'walk' ? S.pace : S.people));
    roam(dt);
    const sway = S.calm ? 0 : 0.01 * S.people;
    camera.position.set(cam.pos.x + Math.sin(st.t * 0.31) * sway, cam.pos.y + Math.sin(st.t * 0.23 + 1) * sway * 0.6, cam.pos.z);
    camera.lookAt(cam.look);
    dof.uniforms.focus.value = 6.5; dof.uniforms.range.value = 8;
  }
  // 누르기: 아이 → 뒤로 돈다 / 정한 곳 → 그 앞으로 / 바닥 → 거기까지
  const ray = new THREE.Raycaster(), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), _hit = new THREE.Vector3();
  function tap(nx, ny) {
    ray.setFromCamera(new THREE.Vector2(nx, ny), camera);
    const kp = B(kid.x, kid.y, 0.75).project(camera);
    if (kp.z < 1 && Math.hypot((kp.x - nx) * camera.aspect, kp.y - ny) < 0.2) { kid.path = null; kid.goalOn = 0; play(actors.kid, 'idle', 0.3); kid.want += Math.PI; kid.face = null; kid.at = null; return 'turn'; }
    const sh = ray.intersectObjects(spotHits, false)[0], fl = ray.ray.intersectPlane(floorPlane, _hit), fd = fl ? fl.distanceTo(ray.ray.origin) : 1e9;
    if (sh && sh.distance < fd) { const sp = sh.object.userData.spot; return walkTo(sp.x, sp.y, sp.face, sp.name) ? sp.name : null; }
    if (fl && fd < 30) return walkTo(fl.x, -fl.z) ? 'floor' : null;
    return null;
  }
  function render() { renderer.shadowMap.needsUpdate = true; renderRefl(); composer.render(); }

  resize(opt.width || 1280, opt.height || 720, opt.dpr || 1);
  tick(0); bakeEnv();

  function lower() {
    if (qName === 'low') return false; qName = qName === 'high' ? 'mid' : 'low'; Q = QUALITY[qName];
    sun.shadow.mapSize.set(Q.shadow, Q.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    const w = W, h = Hh; W = 0; resize(opt.width || w, opt.height || h, opt.dpr || 1); return true;
  }
  return {
    scene, camera, renderer, tick, render, resize, applySense, lower, actors, spots: SP, setStall, cam, state: st, tap, walkTo, kid, reflU, lights: { hemi, sun, lamps, key, fill }, post: { gtao, bloom, dof, smaa, grade },
    get quality() { return qName; },
    setSize(w, h, dpr) { opt.width = w; opt.height = h; opt.dpr = dpr; resize(w, h, dpr); },
  };
}
