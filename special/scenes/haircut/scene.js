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
  let capeMesh = null; const capeMat = M('cape'); root.traverse((c) => { if (c.isMesh && c.material === capeMat) capeMesh = c; }); capeMesh ||= new THREE.Object3D();
  // 미용실에서는 가방을 벗어 두었다(모델은 그대로, 가방 조각만 그리지 않는다)
  if (kid) kid.root.traverse((c) => { if (c.isMesh && /^kid_(bag|bagtrim|badgebg|badge)$/.test(c.material.name)) c.visible = false; });
  const HEAD = B(...SP.head);
  if (sty) { sty.holder.position.copy(B(SP.stylist[0], SP.stylist[1], 0)); sty.holder.rotation.y = Math.atan2(HEAD.x - sty.holder.position.x, HEAD.z - sty.holder.position.z); sty.mixer.setTime(1.3); }
  // 뼈 하나를 돌려, 그 뼈에서 다음 뼈로 가는 쪽이 dir(세계 좌표)을 보게 한다
  const _a = V(), _b = V(), _q = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _wq = new THREE.Quaternion();
  const _q0 = new THREE.Quaternion();
  function aim(b, child, dir, k = 1) {
    if (!b || !child || k <= 0.001) return; _q0.copy(b.quaternion); b.updateWorldMatrix(true, false); child.updateWorldMatrix(false, false);
    _a.setFromMatrixPosition(b.matrixWorld); _b.setFromMatrixPosition(child.matrixWorld).sub(_a).normalize();
    _q.setFromUnitVectors(_b, _a.copy(dir).normalize()); b.getWorldQuaternion(_wq); b.parent.getWorldQuaternion(_pq);
    b.quaternion.copy(_pq.invert().multiply(_q).multiply(_wq)); if (k < 1) b.quaternion.copy(_q0.slerp(b.quaternion, k)); b.updateWorldMatrix(false, true);
  }
  const nod = (a, n, r) => { if (!r) return; const b = a.bone(n); if (b) b.quaternion.multiply(_q.setFromAxisAngle(_a.set(1, 0, 0), r)); };
  // 미용사의 손이 가는 곳: 빗을 든 오른손은 아이 머리 옆, 왼손은 머리 뒤쪽. 머리에 닿지 않고 조금 떨어져 있다
  const comb = new THREE.Group();
  { const cm = new THREE.MeshStandardMaterial({ color: 0x2f7f86, roughness: 0.35 }); const spine = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.17, 0.005), cm); comb.add(spine);
    for (let i = 0; i < 20; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.0035, 0.004), cm); t.position.set(0.016, -0.075 + i * 0.0079, 0); comb.add(t); } comb.traverse((c) => { c.castShadow = true; }); scene.add(comb); }
  const HR = B(SP.head[0] - 0.19, SP.head[1] - 0.06, SP.head[2] + 0.1), HL = B(SP.head[0] - 0.1, SP.head[1] - 0.2, SP.head[2] - 0.02);
  function posePeople(k) {                                 // k: 0 서 있다 → 1 앉았다
    if (kid && k > 0.001) {                                // 앉은 자세: 허벅지는 앞으로, 정강이는 아래로, 손은 무릎 위(가운 속)
      for (const s of ['L', 'R']) {
        aim(kid.bone('thigh.' + s), kid.bone('shin.' + s), V(s === 'L' ? 0.06 : -0.06, -0.04, -1), k); aim(kid.bone('shin.' + s), kid.bone('foot.' + s), V(0, -1, -0.06), k);
        aim(kid.bone('upperarm.' + s), kid.bone('forearm.' + s), V(s === 'L' ? 0.12 : -0.12, -1, -0.25), k); aim(kid.bone('forearm.' + s), kid.bone('hand.' + s), V(s === 'L' ? -0.2 : 0.2, -0.45, -1), k);
      }
    }
    if (sty) {
      nod(sty, 'neck', 0.2 * k); nod(sty, 'head', 0.24 * k);       // 아이의 머리와 제 손을 본다. 거울 속에서 아이를 빤히 보지 않는다
      const ua = sty.bone('upperarm.R'), fa = sty.bone('forearm.R'), ha = sty.bone('hand.R'), ub = sty.bone('upperarm.L'), fb = sty.bone('forearm.L'), hb = sty.bone('hand.L');
      for (const [u, fo, h, T] of [[ua, fa, ha, HR], [ub, fb, hb, HL]]) {
        if (!u || k <= 0.001) continue; u.updateWorldMatrix(true, false); const s = V().setFromMatrixPosition(u.matrixWorld);
        aim(u, fo, V().copy(T).sub(s).normalize().addScaledVector(UP, -0.75).normalize(), k); fo.updateWorldMatrix(true, false);
        aim(fo, h, V().copy(T).sub(V().setFromMatrixPosition(fo.matrixWorld)), k);
      }
      comb.visible = k > 0.5;
      if (ha && comb.visible) { ha.updateWorldMatrix(true, false); comb.position.setFromMatrixPosition(ha.matrixWorld).add(_a.set(0.035, 0.1, -0.02)); comb.rotation.set(0.15, 0.5, -0.25); }
    }
  }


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
  const extras = (on) => { for (const o of extrasList) o.visible = on; };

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

  // ── 걸어 다니기: 바닥을 누르면 그곳으로, 가 볼 곳(미용 의자 · 도구 선반 · 기다리는 의자 · 문)을 누르면 그 앞으로 간다. 미용 의자에서는 앉는다
  const nav = (() => {
    const C = 0.1, [X0, X1, Y0, Y1] = SP.room, NX = Math.round((X1 - X0) / C), NY = Math.round((Y1 - Y0) / C), blk = new Uint8Array(NX * NY), R = 0.2;
    const I = (x) => Math.floor((x - X0) / C), J = (y) => Math.floor((y - Y0) / C), ok = (i, j) => i >= 0 && j >= 0 && i < NX && j < NY, PX = (i) => X0 + (i + 0.5) * C, PY = (j) => Y0 + (j + 0.5) * C;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = PX(i), y = PY(j); let b = x < X0 + 0.3 || x > X1 - 0.3 || y < Y0 + 0.3 || y > Y1 - 0.3;
      for (const o of SP.solid) b ||= o.length === 3 ? Math.hypot(x - o[0], y - o[1]) < o[2] + R : (x > o[0] - R && x < o[1] + R && y > o[2] - R && y < o[3] + R);
      blk[j * NX + i] = b ? 1 : 0; }
    const free = (x, y) => { const i = I(x), j = J(y); return ok(i, j) && !blk[j * NX + i]; };
    function nearest(x, y, maxR = 3) { if (free(x, y)) return [x, y]; let best = null, bd = maxR * maxR; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (!blk[j * NX + i]) { const d = (PX(i) - x) ** 2 + (PY(j) - y) ** 2; if (d < bd) { bd = d; best = [PX(i), PY(j)]; } } return best; }
    const los = (x0, y0, x1, y1) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.04)); for (let t = 0; t <= n; t++) if (!free(x0 + (x1 - x0) * t / n, y0 + (y1 - y0) * t / n)) return false; return true; };
    function path(from, to) {
      const si = I(from[0]), sj = J(from[1]), ti = I(to[0]), tj = J(to[1]), N = NX * NY, g = new Float32Array(N).fill(1e9), came = new Int32Array(N).fill(-1), done = new Uint8Array(N), open = [sj * NX + si];
      g[sj * NX + si] = 0; const hh = (k) => Math.hypot((k % NX) - ti, ((k / NX) | 0) - tj);
      while (open.length) {
        let bi = 0; for (let t = 1; t < open.length; t++) if (g[open[t]] + hh(open[t]) < g[open[bi]] + hh(open[bi])) bi = t;
        const k = open.splice(bi, 1)[0]; if (done[k]) continue; done[k] = 1; const i = k % NX, j = (k / NX) | 0; if (i === ti && j === tj) break;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const u = i + di, v = j + dj; if (!ok(u, v) || blk[v * NX + u]) continue;
          if (di && dj && (blk[j * NX + u] || blk[v * NX + i])) continue; const n = v * NX + u, ng = g[k] + (di && dj ? 1.414 : 1); if (ng < g[n]) { g[n] = ng; came[n] = k; open.push(n); } }
      }
      if (came[tj * NX + ti] < 0 && !(si === ti && sj === tj)) return null;
      const pts = [to]; for (let k = came[tj * NX + ti]; k >= 0 && came[k] >= 0; k = came[k]) pts.push([PX(k % NX), PY((k / NX) | 0)]); pts.push(from); pts.reverse();
      const out = [pts[0]]; let at = 0; while (at < pts.length - 1) { let nx = pts.length - 1; while (nx > at + 1 && !los(pts[at][0], pts[at][1], pts[nx][0], pts[nx][1])) nx--; out.push(pts[nx]); at = nx; }   // 곧게 갈 수 있는 데는 곧게
      return out.slice(1);
    }
    return { nearest, path, free };
  })();
  // 가 볼 곳: 누르는 덩어리(안 보임), 바닥의 밝은 고리, 서는 자리와 보는 쪽
  const spotHits = [], rings = [], glow = new THREE.MeshBasicMaterial({ color: 0xffe9b0, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
  for (const sp of SP.places) {
    const [bx, by, bz, sx, sy, sz] = sp.box, m = new THREE.Mesh(new THREE.BoxGeometry(sx, sz, sy), new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(B(bx, by, bz)); m.userData.spot = sp; scene.add(m); spotHits.push(m);
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 20), new THREE.MeshBasicMaterial({ visible: false })); f.position.copy(B(sp.x, sp.y, 0.03)); f.userData.spot = sp; scene.add(f); spotHits.push(f);
    const d = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.3, 40), glow); d.rotation.x = -Math.PI / 2; d.position.copy(B(sp.x, sp.y, 0.012)); d.renderOrder = 3; scene.add(d); rings.push(d);
  }
  const goal = new THREE.Mesh(new THREE.CircleGeometry(0.16, 32), new THREE.MeshBasicMaterial({ color: 0xfff4d6, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); goal.rotation.x = -Math.PI / 2; goal.renderOrder = 4; scene.add(goal);
  const floorHit = new THREE.Mesh(new THREE.PlaneGeometry(SP.room[1] - SP.room[0], SP.room[3] - SP.room[2]), new THREE.MeshBasicMaterial({ visible: false })); floorHit.rotation.x = -Math.PI / 2; floorHit.position.copy(B((SP.room[0] + SP.room[1]) / 2, (SP.room[2] + SP.room[3]) / 2, 0.001)); scene.add(floorHit);
  const extrasList = [...rings, goal];
  const SEATP = SP.kid, FRONT = [SP.kid[0], SP.kid[1] + 0.42], CHAIR = SP.places.find((p) => p.name === 'chair');
  const K = { x: SP.start[0], y: SP.start[1], yaw: Math.PI, want: Math.PI, camYaw: Math.PI, path: null, seg: 0, face: null, then: null, goalOn: 0 };
  const st = { t: 0, phase: 'walk', seat: 0, at: null, moved: 0 };          // phase: walk(걸어 다님) · sitting(앉는 중) · seated(앉음) · rising(일어나는 중)
  const turn = (from, to, max) => { let d = (to - from) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return from + Math.max(-max, Math.min(max, d)); };
  const play = (a, clip, fade = 0.3) => { if (!a || !a.clips[clip] || a.now === clip) return; const next = a.clips[clip]; next.reset().play(); if (a.now && a.clips[a.now]) a.clips[a.now].crossFadeTo(next, fade, false); a.now = clip; };
  if (kid) kid.now = 'idle'; if (sty) sty.now = 'idle';
  const listeners = []; const emit = (what) => listeners.forEach((fn) => fn(what, st));
  function walkTo(x, y, face = null, then = null) {
    if (st.phase !== 'walk') return false;
    const to = nav.nearest(x, y), from = nav.nearest(K.x, K.y, 1.5); if (!to || !from) return false;
    const pth = nav.path(from, to); if (!pth) return false;
    K.face = face; K.then = then; st.at = null;
    if (!pth.length) { arrive(); return true; }
    K.path = pth; K.seg = 0; goal.position.copy(B(to[0], to[1], 0.014)); K.goalOn = 1; play(kid, 'walk', 0.25); emit('walking'); return true;
  }
  function arrive() { K.path = null; K.goalOn = 0; play(kid, 'idle', 0.4); if (K.face != null) K.want = K.face; const t = K.then; K.then = null; if (t) t(); else emit('arrived'); }
  function go(name) {                       // 가 볼 곳 하나로 간다. 미용 의자면 가서 앉는다
    const sp = SP.places.find((p) => p.name === name); if (!sp) return false;
    return walkTo(sp.x, sp.y, sp.face, () => { st.at = name; if (name === 'chair') { st.phase = 'sitting'; emit('sitting'); } else emit('arrived'); });
  }
  function look(a) { if (st.phase !== 'walk') return false; K.path = null; K.goalOn = 0; K.then = null; K.face = null; play(kid, 'idle', 0.3); K.want += a; K.camYaw = K.want; emit(Math.abs(a) > 3 ? 'turned' : 'looked'); return true; }   // 제자리에서 돈다(양수 = 오른쪽)
  function rise() { if (st.phase !== 'seated') return false; st.phase = 'rising'; emit('rising'); return true; }
  function seatNow() { K.x = CHAIR.x; K.y = CHAIR.y; K.yaw = K.want = Math.PI; K.path = null; st.phase = 'seated'; st.seat = 1; st.at = 'chair'; cam.pos.copy(B(...SP.cam)); cam.look.copy(B(...SP.cam_look)); emit('seated'); }
  const _cp = V(), _cl = V();
  function tick(dt) {
    st.t += dt;
    for (const a of Object.values(actors)) a.mixer.update(dt * (a === kid && kid.now === 'walk' ? S.pace : S.live));
    // 걷기
    if (K.path) { let d = 0.82 * S.pace * dt; st.moved += d;
      while (d > 0 && K.path) { const [tx, ty] = K.path[K.seg], dx = tx - K.x, dy = ty - K.y, L = Math.hypot(dx, dy);
        if (L <= d) { K.x = tx; K.y = ty; d -= L; if (++K.seg >= K.path.length) arrive(); } else { K.x += dx / L * d; K.y += dy / L * d; K.want = Math.atan2(dx, -dy); d = 0; } } }
    K.yaw = turn(K.yaw, K.want, dt * 4.5 * S.pace);
    // 앉기와 일어나기: 천천히 자리로 옮겨 앉는다. 다 앉으면 가운이 놓이고 미용사가 빗을 든다
    const want = st.phase === 'sitting' || st.phase === 'seated' ? 1 : 0;
    st.seat += Math.sign(want - st.seat) * Math.min(Math.abs(want - st.seat), dt * 0.5 * S.pace);
    if (st.phase === 'sitting') { const walkIn = st.seat < 0.36; K.want = walkIn ? Math.atan2(FRONT[0] - K.x, -(FRONT[1] - K.y)) : Math.PI; play(kid, walkIn ? 'walk' : 'idle', 0.25); if (st.seat >= 1) { st.phase = 'seated'; emit('seated'); } }
    if (st.phase === 'rising') { if (st.seat <= 0.4) { st.phase = 'walk'; st.seat = 0; K.x = FRONT[0]; K.y = FRONT[1]; K.want = K.yaw = K.camYaw = Math.PI; emit('arrived'); } }   // 의자 앞에 선 채로 끝난다
    // 먼저 의자 앞으로 한 걸음 들어서고(0~0.4), 그다음 뒤로 앉는다(0.4~1)
    const k = ease(st.seat), ka = ease(Math.min(1, st.seat / 0.4)), ks = ease(Math.max(0, (st.seat - 0.4) / 0.6));
    if (kid) { const fx0 = K.x + (FRONT[0] - K.x) * ka, fy0 = K.y + (FRONT[1] - K.y) * ka; kid.holder.position.copy(B(fx0 + (SEATP[0] - fx0) * ks, fy0 + (SEATP[1] - fy0) * ks, SEATP[2] * ks)); kid.holder.rotation.y = K.yaw; }
    posePeople(ks);
    { const o = Math.max(0, Math.min(1, (st.seat - 0.7) / 0.3)); capeMesh.visible = o > 0.01; capeMat.transparent = o < 1; capeMat.opacity = o; capeMat.depthWrite = o >= 1; }
    // 바닥의 고리와 가는 곳 표시: 걸어 다닐 때만 은은하게
    glow.opacity += ((st.phase === 'walk' ? 0.42 : 0) - glow.opacity) * Math.min(1, dt * 2); K.goalOn = K.path ? 1 : Math.max(0, K.goalOn - dt * 2); goal.material.opacity = 0.5 * K.goalOn;
    // 카메라: 걸어 다닐 때는 아이의 어깨 뒤를 따라가고, 앉으면 의자 뒤에서 거울을 본다
    if (K.path) K.camYaw = turn(K.camYaw, K.want, dt * 0.9 * S.pace);
    const fx = Math.sin(K.camYaw), fy = -Math.cos(K.camYaw), [RX0, RX1, RY0, RY1] = SP.room;                 // 블렌더 좌표의 앞쪽
    let cx = K.x - fx * 2.1 + fy * 0.3, cy = K.y - fy * 2.1 - fx * 0.3; cx = Math.max(RX0 + 0.3, Math.min(RX1 - 0.3, cx)); cy = Math.max(RY0 + 0.28, Math.min(RY1 - 0.5, cy));
    _cp.copy(B(cx, cy, 1.66)).lerp(B(...SP.cam), k); _cl.copy(B(K.x + fx * 1.3, K.y + fy * 1.3, 1.0)).lerp(B(...SP.cam_look), k);
    const r = st.first ? 1 : Math.min(1, dt * 2.4 * S.pace); st.first = false; cam.pos.lerp(_cp, r); cam.look.lerp(_cl, r);
    const sway = S.calm ? 0 : 0.01 * S.live;
    camera.position.set(cam.pos.x + Math.sin(st.t * 0.31) * sway, cam.pos.y + Math.sin(st.t * 0.23 + 1) * sway * 0.6, cam.pos.z);
    camera.lookAt(cam.look); camera.updateMatrixWorld();
    dof.uniforms.focus.value = 6.5; dof.uniforms.range.value = 8;
  }
  st.first = true;
  function render() { mir.update(); composer.render(); }
  // 누르기 하나로 모은다. 앉아 있을 때: 어디든 → 일어난다. 걸어 다닐 때: 아이 → 뒤로 돈다 / 가 볼 곳 → 그 앞으로 / 바닥 → 거기까지
  const ray = new THREE.Raycaster();
  function pick(nx, ny) { if (st.phase === 'seated') return 'rise'; if (st.phase !== 'walk') return null; ray.setFromCamera(new THREE.Vector2(nx, ny), camera);
    const sh = ray.intersectObjects(spotHits, false)[0]; if (sh) return sh.object.userData.spot.name; return ray.intersectObject(floorHit, false).length ? 'floor' : null; }
  function tap(nx, ny) {
    if (st.phase === 'seated') return rise() ? 'rise' : null;
    if (st.phase !== 'walk') return null;
    ray.setFromCamera(new THREE.Vector2(nx, ny), camera);
    const kp = B(K.x, K.y, 0.8).project(camera);
    if (kp.z < 1 && Math.hypot((kp.x - nx) * camera.aspect, kp.y - ny) < 0.16) { look(Math.PI); return 'turn'; }
    const _c = V(), shs = ray.intersectObjects(spotHits, false).sort((p, q) => ray.ray.distanceSqToPoint(p.object.getWorldPosition(_c)) - ray.ray.distanceSqToPoint(q.object.getWorldPosition(_c))), sh = shs[0], fl = ray.intersectObject(floorHit, false)[0];   // 겹쳐 보이면 가운데가 누른 곳에 더 가까운 쪽
    if (sh && (!fl || sh.distance < fl.distance + 0.6)) { const n = sh.object.userData.spot.name; return go(n) ? n : null; }
    if (fl) return walkTo(fl.point.x, -fl.point.z) ? 'floor' : null;
    return null;
  }
  if (opt.seated) seatNow();

  resize(opt.width || 1280, opt.height || 720, opt.dpr || 1);
  extras(false); capeMesh.visible = false; tick(0); bakeEnv(); extras(true); st.first = true;

  function lower() {
    if (qName === 'low') return false; qName = qName === 'high' ? 'mid' : 'low'; Q = QUALITY[qName];
    sun.shadow.mapSize.set(Q.shadow, Q.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    const w = W, h = Hh; W = 0; resize(opt.width || w, opt.height || h, opt.dpr || 1); return true;
  }
  return {
    scene, camera, renderer, tick, render, pick, tap, go, rise, look, walkTo, seatNow, on: (fn) => listeners.push(fn), applySense, lower, spots: SP, state: st, cam, actors, mir, K,
    get quality() { return qName; },
    setSize(w, h, dpr) { opt.width = w; opt.height = h; opt.dpr = dpr; resize(w, h, dpr); },
  };
}
