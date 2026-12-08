// 햇살 미용실 장면. 블렌더로 만든 가게(assets/salon.glb)와 편의점의 사람 모델(../store/assets/people.glb 의 kid · clerk)을 띄우고 빛 · 거울 · 사람 자세 · 카메라를 맡는다.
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
    loader.loadAsync(base + 'salon.glb'),
    fetch(base + 'salon.json').then((r) => r.json()),
    loader.loadAsync(peopleUrl).catch(() => null),
  ]);
  const SP = data.spots;
  const tex = makeTextures(renderer);

  // ── 하늘(창밖)
  scene.background = new THREE.Color(0xbcd8f0);

  // ── 재질 손보기
  const root = gltf.scene; scene.add(root);
  const mats = new Map();
  root.traverse((o) => { if (o.isMesh) mats.set(o.material.name, o.material); });
  const M = (n) => mats.get(n);
  const setMap = (n, t, rep, tint = 0xffffff) => { const m = M(n); if (!m) return; m.map = t.map || null; m.normalMap = t.normal || null; m.roughnessMap = t.rough || null; if (t.rough) m.roughness = 1; m.color.set(tint); m.needsUpdate = true; [t.map, t.normal, t.rough].forEach((x) => { if (x) x.repeat.set(rep, rep); }); };
  setMap('floor', tex.wood, 1 / 1.2); M('floor').envMapIntensity = 1.2;
  { const m = M('wood'); m.map = tex.wood.map; m.normalMap = tex.wood.normal; m.color.set(0xffffff); } { const m = M('wood_dark'); m.map = tex.wood.map; m.normalMap = tex.wood.normal; m.color.set(0x9a7658); }
  setMap('ceiling', tex.ceil, 1 / 1.2); setMap('sidewalk', tex.paver, 1 / 1.6); setMap('asphalt', tex.asphalt, 1 / 3);
  for (const n of ['bldg', 'bldg_b']) { const m = M(n); m.emissive = m.color.clone(); m.emissiveIntensity = 0.28; }
  M('shop_glow').emissiveIntensity = 0.3; M('shop_door').emissiveIntensity = 0.25;
  for (const n of ['wall', 'wall_accent', 'bldg']) { const m = M(n); if (m) { m.normalMap = tex.plaster; m.normalScale.set(0.3, 0.3); } }
  M('glow_warm').emissiveIntensity = 2.2; M('led_strip').emissiveIntensity = 1.4;
  { const m = M('glass'); m.transparent = true; m.opacity = 0.12; m.roughness = 0.03; m.metalness = 0; m.envMapIntensity = 0.5; m.depthWrite = false; }
  { const m = M('spray'); m.transparent = true; m.opacity = 0.75; }
  { const m = M('leather'); m.envMapIntensity = 1.3; } { const m = M('win_dark'); m.envMapIntensity = 2; }
  // 가운: 천의 부드러운 윤기
  { const o = M('cape'), m = new THREE.MeshPhysicalMaterial({ name: 'cape', color: o.color, roughness: 0.62, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color(0xdfe6f2), side: THREE.DoubleSide, shadowSide: THREE.BackSide }); root.traverse((c) => { if (c.isMesh && c.material === o) c.material = m; }); mats.set('cape', m); }
  root.traverse((o) => {
    if (!o.isMesh) return; const n = o.material.name;
    o.receiveShadow = !/glow|led|glass/.test(n); o.castShadow = !/glow|led|glass|ceiling/.test(n);
    if (/leaf/.test(n)) o.material.side = THREE.DoubleSide;
    if (n === 'cape') o.castShadow = false;                 // 얇은 천이 제 그림자로 얼룩지지 않게
  });
  // 길 건너 편의점 간판: 편의점의 간판 그림을 그대로 붙인다
  { const t = await new THREE.TextureLoader().loadAsync(opt.signs || '../store/assets/signs.png').catch(() => null);
    if (t) { t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1, 0.25); t.offset.set(0, 0.75); t.anisotropy = 8;
      const [x, y, z, w, h] = SP.sign, m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: 0xc8c8c8, transparent: true, alphaTest: 0.4 })); m.position.copy(B(x, y, z)); m.rotation.y = Math.PI; scene.add(m); } }
  let bakeLater = 0;

  // ── 빛: 큰 창으로 드는 낮 빛, 의자 위의 따뜻한 등, 거울 위의 긴 등
  const hemi = new THREE.HemisphereLight(0xe8eefc, 0xb89a78, 0.34); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d8, 3.6);
  sun.position.copy(B(-5.5, -9.0, 9.5)); sun.target.position.copy(B(-0.2, 2.6, 0)); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(Q.shadow, Q.shadow); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 34 }); sun.shadow.radius = 4;
  const lamps = [];
  for (const [x, y, z] of SP.lamps) { const p = new THREE.PointLight(0xffdcae, 2.6, 6.5, 1.7); p.position.copy(B(x, y, z - 0.16)); scene.add(p); lamps.push(p); }
  for (const [x, y] of SP.down) { const p = new THREE.PointLight(0xfff0dc, 1.1, 6, 1.7); p.position.copy(B(x, y, SP.room[4] - 0.25)); scene.add(p); lamps.push(p); }
  { const p = new THREE.PointLight(0xffe8c8, 1.5, 4, 1.6); p.position.copy(B(0.6, SP.room[3] - 0.5, 2.3)); scene.add(p); lamps.push(p); }   // 거울 위의 긴 등이 얼굴을 밝힌다

  // ── 사람: 편의점의 모델을 그대로 쓴다. 주인공(kid)은 의자에 앉고, 미용사(clerk, 앞치마를 입은 어른)는 뒤에 선다
  const UP = new THREE.Vector3(0, 1, 0), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const actors = {};
  if (people) for (const name of ['kid', 'clerk']) {
    const o = people.scene.getObjectByName(name); if (!o) continue;
    const holder = new THREE.Group(); holder.add(o); o.position.set(0, 0, 0); scene.add(holder);
    o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; c.frustumCulled = false; } });
    const mixer = new THREE.AnimationMixer(o), clips = {};
    for (const c of people.animations) if (c.name.startsWith(name + '_')) clips[c.name.slice(name.length + 1)] = mixer.clipAction(c);
    const bones = {}; o.traverse((c) => { if (c.isBone) bones[c.name] = c; });
    actors[name] = { holder, root: o, mixer, clips, bone: (n) => bones[n] || bones[n.replace('.', '')] };
    clips.idle?.play();
  }
  const kid = actors.kid, sty = actors.clerk;
  // 미용실에서는 가방을 벗어 두었다(모델은 그대로, 가방 조각만 그리지 않는다)
  if (kid) kid.root.traverse((c) => { if (c.isMesh && /^kid_(bag|bagtrim|badgebg|badge)$/.test(c.material.name)) c.visible = false; });
  if (kid) { kid.holder.position.copy(B(SP.kid[0], SP.kid[1], SP.kid[2])); kid.holder.rotation.y = SP.kid_yaw; }
  const HEAD = B(...SP.head);
  if (sty) { sty.holder.position.copy(B(SP.stylist[0], SP.stylist[1], 0)); sty.holder.rotation.y = Math.atan2(HEAD.x - sty.holder.position.x, HEAD.z - sty.holder.position.z); sty.mixer.setTime(1.3); }
  // 뼈 하나를 돌려, 그 뼈에서 다음 뼈로 가는 쪽이 dir(세계 좌표)을 보게 한다
  const _a = V(), _b = V(), _q = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _wq = new THREE.Quaternion();
  function aim(b, child, dir) {
    if (!b || !child) return; b.updateWorldMatrix(true, false); child.updateWorldMatrix(false, false);
    _a.setFromMatrixPosition(b.matrixWorld); _b.setFromMatrixPosition(child.matrixWorld).sub(_a).normalize();
    _q.setFromUnitVectors(_b, _a.copy(dir).normalize()); b.getWorldQuaternion(_wq); b.parent.getWorldQuaternion(_pq);
    b.quaternion.copy(_pq.invert().multiply(_q).multiply(_wq)); b.updateWorldMatrix(false, true);
  }
  const nod = (a, n, r) => { const b = a.bone(n); if (b) b.quaternion.multiply(_q.setFromAxisAngle(_a.set(1, 0, 0), r)); };
  // 미용사의 손이 가는 곳: 빗을 든 오른손은 아이 머리 옆, 왼손은 머리 뒤쪽. 머리에 닿지 않고 조금 떨어져 있다
  const comb = new THREE.Group();
  { const cm = new THREE.MeshStandardMaterial({ color: 0x2f7f86, roughness: 0.35 }); const spine = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.17, 0.005), cm); comb.add(spine);
    for (let i = 0; i < 20; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.0035, 0.004), cm); t.position.set(0.016, -0.075 + i * 0.0079, 0); comb.add(t); } comb.traverse((c) => { c.castShadow = true; }); scene.add(comb); }
  const HR = B(SP.head[0] - 0.19, SP.head[1] - 0.06, SP.head[2] + 0.1), HL = B(SP.head[0] - 0.1, SP.head[1] - 0.2, SP.head[2] - 0.02);
  function posePeople() {
    if (kid) {                                             // 앉은 자세: 허벅지는 앞으로, 정강이는 아래로, 손은 무릎 위(가운 속)
      const f = V(0, 0, -1);
      for (const s of ['L', 'R']) {
        aim(kid.bone('thigh.' + s), kid.bone('shin.' + s), V(s === 'L' ? 0.06 : -0.06, -0.04, -1)); aim(kid.bone('shin.' + s), kid.bone('foot.' + s), V(0, -1, -0.06));
        aim(kid.bone('upperarm.' + s), kid.bone('forearm.' + s), V(s === 'L' ? 0.12 : -0.12, -1, -0.25)); aim(kid.bone('forearm.' + s), kid.bone('hand.' + s), V(s === 'L' ? -0.2 : 0.2, -0.45, -1));
      }
      void f;
    }
    if (sty) {
      nod(sty, 'neck', 0.2); nod(sty, 'head', 0.24);       // 아이의 머리와 제 손을 본다. 거울 속에서 아이를 빤히 보지 않는다
      const ua = sty.bone('upperarm.R'), fa = sty.bone('forearm.R'), ha = sty.bone('hand.R'), ub = sty.bone('upperarm.L'), fb = sty.bone('forearm.L'), hb = sty.bone('hand.L');
      for (const [u, fo, h, T] of [[ua, fa, ha, HR], [ub, fo2(fb), hb, HL]]) {
        if (!u) continue; u.updateWorldMatrix(true, false); const s = V().setFromMatrixPosition(u.matrixWorld);
        aim(u, fo, V().copy(T).sub(s).normalize().addScaledVector(UP, -0.75).normalize()); fo.updateWorldMatrix(true, false);
        aim(fo, h, V().copy(T).sub(V().setFromMatrixPosition(fo.matrixWorld)));
      }
      if (ha) { ha.updateWorldMatrix(true, false); comb.position.setFromMatrixPosition(ha.matrixWorld).add(_a.set(0.035, 0.1, -0.02)); comb.rotation.set(0.15, 0.5, -0.25); }
    }
  }
  const fo2 = (x) => x;

  // ── 거울: 거울 건너편에 세운 카메라로 방을 한 번 더 그려 그 그림을 거울 면에 입힌다
  const mir = (() => {
    const [x0, x1, my, z0, z1] = SP.mirror;
    const rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType });
    const tm = new THREE.Matrix4();
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.ShaderMaterial({
      uniforms: { map: { value: rt.texture }, tm: { value: tm }, tint: { value: new THREE.Color(0.93, 0.94, 0.93) } },
      vertexShader: 'uniform mat4 tm; varying vec4 vU; varying vec2 vP; void main(){ vP = uv; vU = tm * vec4(position, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform sampler2D map; uniform vec3 tint; varying vec4 vU; varying vec2 vP;
        void main(){ vec3 c = texture2DProj(map, vU).rgb * tint; vec2 e = min(vP, 1.0 - vP); float edge = smoothstep(0.0, 0.012, min(e.x * 0.37, e.y));   // 가장자리의 모따기
          gl_FragColor = vec4(mix(c * 0.72 + 0.05, c, edge), 1.0); }`,
    }));
    mesh.position.copy(B((x0 + x1) / 2, my, (z0 + z1) / 2)); mesh.name = 'mirror'; scene.add(mesh); mesh.updateMatrixWorld();
    const vcam = new THREE.PerspectiveCamera(), n = new THREE.Vector3(0, 0, 1), P = mesh.position.clone();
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
  const extras = () => {};

  // ── 주변이 비치는 그림(반사): 방 한가운데에서 한 번 찍어 둔다
  function bakeEnv() {
    const pm = new THREE.PMREMGenerator(renderer), cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
    mir.mesh.visible = false; extras(false);
    const c = new THREE.CubeCamera(0.1, 100, cube); c.position.copy(B(0.0, 3.2, 1.4)); c.update(renderer, scene);
    scene.environment = pm.fromCubemap(cube.texture).texture; scene.environmentIntensity = 0.5;
    mir.mesh.visible = true; extras(true); pm.dispose(); cube.dispose();
  }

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
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.08, 0.3, 1.35); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, gain: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat, gain; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); vec3 g = mix(vec3(l), c.rgb, sat) * gain; gl_FragColor = vec4(g, c.a); }',
  });
  composer.addPass(grade);
  const smaa = new SMAAPass(4, 4); composer.addPass(smaa);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;

  // ── 카메라: 미용 의자 뒤, 조금 위. 의자와 아이의 뒷머리, 미용사, 그리고 거울 속의 두 사람이 한 화면에 들어온다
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

  // ── 흐름: 관문 1 은 거울 한 장이다. 누를 것은 아직 없고, 두 사람이 숨 쉬듯 조금 움직인다
  const st = { t: 0 };
  function tick(dt) {
    st.t += dt;
    for (const a of Object.values(actors)) a.mixer.update(dt * S.live);
    posePeople();
    const sway = S.calm ? 0 : 0.01 * S.live;
    camera.position.set(cam.pos.x + Math.sin(st.t * 0.31) * sway, cam.pos.y + Math.sin(st.t * 0.23 + 1) * sway * 0.6, cam.pos.z);
    camera.lookAt(cam.look); camera.updateMatrixWorld();
    dof.uniforms.focus.value = 6.5; dof.uniforms.range.value = 8;
    if (bakeLater && --bakeLater === 0) bakeEnv();
  }
  function render() { mir.update(); composer.render(); }
  const pick = () => null, tap = () => null;

  resize(opt.width || 1280, opt.height || 720, opt.dpr || 1);
  tick(0); bakeEnv();

  function lower() {
    if (qName === 'low') return false; qName = qName === 'high' ? 'mid' : 'low'; Q = QUALITY[qName];
    sun.shadow.mapSize.set(Q.shadow, Q.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    const w = W, h = Hh; W = 0; resize(opt.width || w, opt.height || h, opt.dpr || 1); return true;
  }
  return {
    scene, camera, renderer, tick, render, pick, tap, applySense, lower, spots: SP, state: st, cam, actors, mir,
    get quality() { return qName; },
    setSize(w, h, dpr) { opt.width = w; opt.height = h; opt.dpr = dpr; resize(w, h, dpr); },
  };
}
