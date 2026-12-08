// 학교 화장실 장면. 블렌더로 만든 방(assets/restroom.glb)과 편의점의 사람 모델(../store/assets/people.glb 의 kid)을 띄우고 빛 · 거울 · 물 · 카메라를 맡는다.
// 좌표: 블렌더(X 오른쪽 · Y 안쪽 · Z 위)를 three(X · Y 위 · −Z 안쪽)로 옮겨 쓴다. B(x, y, z) 가 그 일을 한다.
// 그리는 방식(덧칠 차례 · 그리는 수준 · 연출 설정 읽기)은 편의점 scene.js 와 같게 맞췄다.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { makeTextures } from '../store/textures.js';
import { makeTiles } from './textures.js';

const B = (x, y, z) => new THREE.Vector3(x, z, -y);
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

const QUALITY = {
  high: { px: 1.5, shadow: 2048, ao: true, bloom: true, dof: true, smaa: true, mirror: 1 },
  mid: { px: 1.0, shadow: 1024, ao: true, bloom: true, dof: false, smaa: true, mirror: 0.75 },
  low: { px: 0.8, shadow: 1024, ao: false, bloom: false, dof: false, smaa: false, mirror: 0.5 },
};

export async function createScene(canvas, opt = {}) {
  const base = opt.base || './assets/', peopleUrl = opt.people || '../store/assets/people.glb';
  let qName = QUALITY[opt.quality] ? opt.quality : 'high', Q = QUALITY[qName];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.shot });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.1, 120);

  const loader = new GLTFLoader();
  const [gltf, data, people] = await Promise.all([
    loader.loadAsync(base + 'restroom.glb'),
    fetch(base + 'restroom.json').then((r) => r.json()),
    loader.loadAsync(peopleUrl).catch(() => null),
  ]);
  const SP = data.spots;
  const tex = makeTextures(renderer), tile = makeTiles();

  // ── 하늘(창밖)
  scene.background = new THREE.Color(0xcfe2f2);

  // ── 재질 손보기
  const root = gltf.scene; scene.add(root);
  const mats = new Map();
  root.traverse((o) => { if (o.isMesh) mats.set(o.material.name, o.material); });
  const M = (n) => mats.get(n);
  const setMap = (n, t, rep, set = {}) => { const m = M(n); if (!m) return; m.map = t.map || null; m.normalMap = t.normal || null; m.roughnessMap = t.rough || null; if (t.rough) m.roughness = 1; Object.assign(m, set); m.needsUpdate = true; [t.map, t.normal, t.rough].forEach((x) => { if (x) x.repeat.set(rep, rep); }); };
  { const c = M('wall_tile').color.clone(); setMap('wall_tile', tile.wall, 1 / 0.6, { envMapIntensity: 1.25 }); M('wall_tile').color.set(0xffffff); M('wall_tile').normalScale.set(0.7, 0.7); void c; }
  setMap('floor', tile.floor, 1 / 0.8, { envMapIntensity: 1.1 }); M('floor').color.set(0xffffff);
  setMap('wood', tex.wood, 1 / 1.2); M('wood').color.set(0xffffff); setMap('corridor_floor', tex.wood, 1 / 1.2); M('corridor_floor').color.set(0xffffff);
  setMap('ceiling', tex.ceil, 1 / 1.2); M('ceiling').color.set(0xffffff);
  { const m = M('wall_paint'); if (m) { m.normalMap = tex.plaster; m.normalScale.set(0.25, 0.25); } }
  M('led_panel').emissiveIntensity = 1.1;
  { const m = M('win_glow'); m.emissiveIntensity = 0.85; m.side = THREE.DoubleSide; }
  for (const n of ['ceramic', 'seat']) { const m = M(n); m.envMapIntensity = 1.5; }
  for (const n of ['panel_door', 'panel_cream']) { const m = M(n); m.envMapIntensity = 0.9; }
  root.traverse((o) => {
    if (!o.isMesh) return; const n = o.material.name;
    o.receiveShadow = !/led|win_glow/.test(n); o.castShadow = !/led_panel|win_glow|ceiling/.test(n);
  });

  // ── 빛: 창으로 드는 낮 빛, 천장 조명
  const hemi = new THREE.HemisphereLight(0xe4eefc, 0xa89c8a, 0.3); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d8, 4.2);
  sun.position.copy(B(-1.6, 15.5, 7.6)); sun.target.position.copy(B(0.55, 3.4, 0)); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(Q.shadow, Q.shadow); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -5, near: 1, far: 30 }); sun.shadow.radius = 4;
  const lamps = [];
  for (const [x, y] of SP.lamps) { const p = new THREE.PointLight(0xfff3e2, 1.25, 7, 1.6); p.position.copy(B(x, y, SP.room[4] - 0.2)); scene.add(p); lamps.push(p); }
  { const p = new THREE.PointLight(0xeaf2ff, 1.0, 5, 1.7); p.position.copy(B(0, SP.window[4] - 0.5, 1.9)); scene.add(p); lamps.push(p); }   // 창 가까이의 부드러운 빛
  { const p = new THREE.PointLight(0xffe9cc, 1.2, 5, 1.6); p.position.copy(B(0, -1.1, 2.2)); scene.add(p); }                              // 복도

  // ── 사람: 편의점의 주인공 모델을 그대로 쓴다
  let kid = null;
  if (people) {
    const o = people.scene.getObjectByName('kid');
    if (o) {
      const holder = new THREE.Group(); holder.add(o); o.position.set(0, 0, 0); scene.add(holder);
      o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; c.frustumCulled = false; } });
      const mixer = new THREE.AnimationMixer(o), clips = {};
      for (const c of people.animations) if (c.name.startsWith('kid_')) clips[c.name.slice(4)] = mixer.clipAction(c);
      kid = { holder, root: o, mixer, clips, head: o.getObjectByName('head'), neck: o.getObjectByName('neck') };
      holder.position.copy(B(SP.kid[0], SP.kid[1], 0)); holder.rotation.y = SP.kid_yaw; clips.idle?.play();
    }
  }
  const qx = new THREE.Quaternion();
  function kidPose() {     // 세면대의 손 쪽을 내려다본다(거울 속에서 이쪽을 빤히 보지 않는다)
    if (!kid) return; const a = new THREE.Vector3(1, 0, 0);
    if (kid.neck) kid.neck.quaternion.multiply(qx.setFromAxisAngle(a, 0.16));
    if (kid.head) kid.head.quaternion.multiply(qx.setFromAxisAngle(a, 0.2));
  }

  // ── 거울: 거울 건너편에 세운 카메라로 방을 한 번 더 그려 그 그림을 거울 면에 입힌다
  const mir = (() => {
    const [mx, y0, y1, z0, z1] = SP.mirror;
    const rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType });
    const tm = new THREE.Matrix4();
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(y1 - y0, z1 - z0), new THREE.ShaderMaterial({
      uniforms: { map: { value: rt.texture }, tm: { value: tm }, tint: { value: new THREE.Color(0.9, 0.93, 0.92) } },
      vertexShader: 'uniform mat4 tm; varying vec4 vU; varying vec2 vP; void main(){ vP = uv; vU = tm * vec4(position, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform sampler2D map; uniform vec3 tint; varying vec4 vU; varying vec2 vP;
        void main(){ vec3 c = texture2DProj(map, vU).rgb * tint; vec2 e = min(vP, 1.0 - vP); float edge = smoothstep(0.0, 0.012, min(e.x * 3.6, e.y));   // 가장자리의 모따기
          gl_FragColor = vec4(mix(c * 0.72 + 0.05, c, edge), 1.0); }`,
    }));
    mesh.position.copy(B(mx, (y0 + y1) / 2, (z0 + z1) / 2)); mesh.rotation.y = -Math.PI / 2; mesh.name = 'mirror'; scene.add(mesh); mesh.updateMatrixWorld();
    const vcam = new THREE.PerspectiveCamera(), n = new THREE.Vector3(-1, 0, 0), P = mesh.position.clone();
    const v = new THREE.Vector3(), cp = new THREE.Vector3(), rot = new THREE.Matrix4(), look = new THREE.Vector3(), tg = new THREE.Vector3(), plane = new THREE.Plane(), planes = [plane], none = [];
    function update() {
      cp.setFromMatrixPosition(camera.matrixWorld); v.subVectors(P, cp); if (v.dot(n) > 0) return;
      v.reflect(n).negate().add(P);
      rot.extractRotation(camera.matrixWorld); look.set(0, 0, -1).applyMatrix4(rot).add(cp);
      tg.subVectors(P, look).reflect(n).negate().add(P);
      vcam.position.copy(v); vcam.up.set(0, 1, 0).applyMatrix4(rot).reflect(n); vcam.lookAt(tg);
      vcam.near = camera.near; vcam.far = camera.far; vcam.updateMatrixWorld(); vcam.projectionMatrix.copy(camera.projectionMatrix);
      tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse).multiply(mesh.matrixWorld);
      // 거울 면 뒤쪽(벽 속)은 그리지 않는다
      plane.setFromNormalAndCoplanarPoint(n, P); renderer.clippingPlanes = planes;
      const keep = renderer.getRenderTarget(); mesh.visible = false; extras(false);
      renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, vcam); renderer.setRenderTarget(keep); renderer.clippingPlanes = none; mesh.visible = true; extras(true);
    }
    return { mesh, rt, update, vcam };
  })();
  let hintMesh = null; const extras = (on) => { if (hintMesh) hintMesh.visible = on; };

  // ── 주변이 비치는 그림(반사): 방 한가운데에서 한 번 찍어 둔다
  function bakeEnv() {
    const pm = new THREE.PMREMGenerator(renderer), cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
    mir.mesh.visible = false; extras(false);
    const c = new THREE.CubeCamera(0.1, 100, cube); c.position.copy(B(0.4, 3.1, 1.25)); c.update(renderer, scene);
    scene.environment = pm.fromCubemap(cube.texture).texture; scene.environmentIntensity = 0.45;
    mir.mesh.visible = true; extras(true); pm.dispose(); cube.dispose();
  }

  // ── 칸 문: 첫째 칸은 닫혀 있고(빨강), 둘째 · 셋째는 조금 열려 있다(초록)
  SP.doors.forEach((d, i) => { const o = root.getObjectByName('door_' + (i + 1)); if (o) o.rotation.y = -SP.door_open[i]; });

  // ── 수도꼭지와 물: 가운데 수도꼭지를 누르면 물이 나오고, 다시 누르면 멈춘다
  const tip = B(...SP.tips[1]), bz = SP.basin_z, lever = root.getObjectByName('lever_2'), faucet = root.getObjectByName('faucet_2');
  const wU = { t: { value: 0 }, k: { value: 0 } };
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0125, 1, 16, 24, true), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: wU,
    vertexShader: `uniform float t, k; varying vec3 vN; varying vec3 vV; varying vec2 vUv;
      void main(){ vUv = uv; vec3 p = position; float h = 0.5 - p.y;                                         // 0 = 꼭지, 1 = 세면기
        float w = 1.0 + 0.10 * sin(h * 38.0 - t * 9.0) * h + 0.06 * sin(h * 71.0 - t * 13.0 + 1.7) * h; p.xz *= w;
        p.y = 0.5 - min(h, k * 1.0);                                                                          // 물줄기가 위에서부터 내려온다
        vec4 mv = modelViewMatrix * vec4(p, 1.0); vN = normalize(normalMatrix * vec3(normal.x, 0.0, normal.z)); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float t, k; varying vec3 vN; varying vec3 vV; varying vec2 vUv;
      void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.6); float s = 0.5 + 0.5 * sin((1.0 - vUv.y) * 60.0 - t * 14.0 + vUv.x * 6.283);
        vec3 c = mix(vec3(0.72, 0.86, 0.94), vec3(1.0), f * 0.8 + s * 0.12); float a = (0.34 + 0.5 * f + 0.08 * s) * smoothstep(0.0, 0.25, k); gl_FragColor = vec4(c * 1.15, a); }`,
  }));
  { const L = tip.y - bz; stream.scale.set(1, L, 1); stream.position.set(tip.x, bz + L / 2, tip.z); stream.renderOrder = 6; stream.visible = false; scene.add(stream); }
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.115, 40), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: wU,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float t, k; varying vec2 vUv;
      void main(){ float r = length(vUv); float ring = 0.5 + 0.5 * sin(r * 34.0 - t * 7.0); float core = smoothstep(0.3, 0.0, r);
        float a = (0.16 + 0.26 * ring * (1.0 - r) + 0.5 * core) * smoothstep(1.0, 0.55, r) * smoothstep(0.75, 1.0, k); gl_FragColor = vec4(vec3(0.9, 0.96, 1.0) * 1.1, a); }`,
  }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(tip.x, bz + 0.004, tip.z); pool.renderOrder = 6; pool.visible = false; scene.add(pool);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.5, 0.56), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.copy(B(SP.sink[0] + 0.04, SP.sink[1][1], SP.sink[2] + 0.2)); hit.name = 'faucet'; scene.add(hit);
  // 눌러야 할 곳: 수도꼭지 가장자리가 은은하게 밝아진 채로 있다(깜빡이지 않는다)
  const hintMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.BackSide, toneMapped: false, uniforms: { o: { value: 0 } },
    vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * 0.015, 1.0); }',
    fragmentShader: 'uniform float o; void main(){ gl_FragColor = vec4(1.0, 0.92, 0.66, o); }',
  });
  { hintMesh = new THREE.Group(); for (const src of [faucet, lever]) if (src) src.traverse((o) => { if (o.isMesh) { const m = new THREE.Mesh(o.geometry, hintMat); o.updateWorldMatrix(true, false); m.applyMatrix4(o.matrixWorld); m.renderOrder = 4; hintMesh.add(m); } }); scene.add(hintMesh); }

  // ── 덧칠: 맞닿는 곳의 그늘, 먼 곳 흐림, 빛 번짐, 색
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4) });
  const composer = new EffectComposer(renderer, rt);
  const pass = new RenderPass(scene, camera); composer.addPass(pass);
  let sceneBuffer = null; { const r0 = pass.render.bind(pass); pass.render = (r, w, rd, ...rest) => { sceneBuffer = rd; return r0(r, w, rd, ...rest); }; }
  const gtao = new GTAOPass(scene, camera, 4, 4); gtao.output = GTAOPass.OUTPUT.Default;
  gtao.updateGtaoMaterial({ radius: 0.4, distanceExponent: 1.4, thickness: 1.2, scale: 1.1, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
  const dof = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, near: { value: 0.1 }, far: { value: 120 }, focus: { value: 5 }, range: { value: 9 }, maxR: { value: 2.0 }, px: { value: new THREE.Vector2(1, 1) } },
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
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.1, 0.35, 1.3); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, gain: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat, gain; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); vec3 g = mix(vec3(l), c.rgb, sat) * gain; gl_FragColor = vec4(g, c.a); }',
  });
  composer.addPass(grade);
  const smaa = new SMAAPass(4, 4); composer.addPass(smaa);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;

  // ── 카메라: 아이의 어깨 뒤, 조금 위. 아이의 뒷모습과 세면대, 거울이 한 화면에 들어온다
  const cam = { pos: B(...SP.cam), look: B(...SP.cam_look) };
  let W = 0, Hh = 0;
  function resize(w, h, dpr = 1) {
    const px = Math.min(dpr, Q.px) * (Q.px < 1 ? Q.px : 1);
    const pw = Math.max(2, Math.round(w * px)), ph = Math.max(2, Math.round(h * px));
    if (pw === W && ph === Hh) return; W = pw; Hh = ph;
    renderer.setPixelRatio(1); renderer.setSize(W, Hh, false); composer.setSize(W, Hh); gtao.setSize(W, Hh);
    mir.rt.setSize(Math.round(W * Q.mirror), Math.round(Hh * Q.mirror));
    camera.aspect = W / Hh; camera.fov = camera.aspect >= 1.5 ? 50 : camera.aspect >= 1 ? 58 : 72; camera.updateProjectionMatrix();
    dof.uniforms.px.value.set(1 / W, 1 / Hh); dof.uniforms.near.value = camera.near; dof.uniforms.far.value = camera.far;
    gtao.enabled = Q.ao; bloom.enabled = Q.bloom; dof.enabled = Q.dof; smaa.enabled = Q.smaa;
  }

  // ── 연출 설정: 가장 낮을 때는 채도와 움직임만 줄어든다. 형태 · 재질 · 빛은 그대로다
  const S = { sat: 1, gain: 1, calm: false, pace: 1, live: 1 };
  function applySense(d) {
    S.sat = [0.5, 0.8, 1.0][d.color] ?? 1; S.gain = [0.96, 1.0, 1.04][d.color] ?? 1;
    S.calm = d.motion === 0; S.pace = [0.72, 0.88, 1][d.motion] ?? 1; S.live = [0.35, 0.7, 1][d.motion] ?? 1;
    grade.uniforms.sat.value = S.sat; grade.uniforms.gain.value = S.gain;
  }

  // ── 흐름: 수도꼭지를 누르면 손잡이가 올라가고 물이 나온다. 다시 누르면 멈춘다
  const st = { t: 0, idle: 0, hint: 0, on: false, lever: 0, flow: 0 };
  function toggle() { st.on = !st.on; st.idle = 0; return st.on; }
  function tick(dt) {
    st.t += dt; st.idle += dt;
    if (kid) { kid.mixer.update(dt * S.live); kidPose(); }
    const hintOn = !st.on && st.flow < 0.02 && st.idle > 2.5;                        // 천천히 밝아지고 그대로 있다
    st.hint += ((hintOn ? 1 : 0) - st.hint) * Math.min(1, dt * 1.2); hintMat.uniforms.o.value = st.hint * 0.8;
    st.lever += Math.sign((st.on ? 1 : 0) - st.lever) * Math.min(Math.abs((st.on ? 1 : 0) - st.lever), dt * 1.6 * S.pace);
    if (lever) lever.rotation.z = -0.42 * ease(st.lever);
    const want = st.on && st.lever > 0.5 ? 1 : 0;                                   // 물은 천천히 나오고 천천히 그친다
    st.flow += Math.sign(want - st.flow) * Math.min(Math.abs(want - st.flow), dt * (want ? 1.5 : 2.2) * S.pace);
    wU.k.value = st.flow; wU.t.value += dt * (S.calm ? 0.45 : 1); stream.visible = pool.visible = st.flow > 0.001;
    const sway = S.calm ? 0 : 0.01 * S.live;
    camera.position.set(cam.pos.x + Math.sin(st.t * 0.31) * sway, cam.pos.y + Math.sin(st.t * 0.23 + 1) * sway * 0.6, cam.pos.z);
    camera.lookAt(cam.look); camera.updateMatrixWorld();
    dof.uniforms.focus.value = 4.2; dof.uniforms.range.value = 6;
  }
  function render() { mir.update(); composer.render(); }

  const ray = new THREE.Raycaster();
  function pick(nx, ny) { ray.setFromCamera(new THREE.Vector2(nx, ny), camera); return ray.intersectObject(hit, false).length > 0 ? 'faucet' : null; }
  function tap(nx, ny) { st.idle = 0; if (pick(nx, ny) !== 'faucet') return null; return toggle() ? 'water_on' : 'water_off'; }

  resize(opt.width || 1280, opt.height || 720, opt.dpr || 1);
  tick(0); bakeEnv();

  function lower() {
    if (qName === 'low') return false; qName = qName === 'high' ? 'mid' : 'low'; Q = QUALITY[qName];
    sun.shadow.mapSize.set(Q.shadow, Q.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    const w = W, h = Hh; W = 0; resize(opt.width || w, opt.height || h, opt.dpr || 1); return true;
  }
  return {
    scene, camera, renderer, tick, render, pick, tap, toggle, applySense, lower, spots: SP, state: st, cam, kid, mir,
    get quality() { return qName; },
    setSize(w, h, dpr) { opt.width = w; opt.height = h; opt.dpr = dpr; resize(w, h, dpr); },
  };
}
