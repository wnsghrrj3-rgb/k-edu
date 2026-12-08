// 따라 하기 놀이의 곳: 움직이는 풍경의 들판(../landscape/field.js)을 그대로 가져다 쓴다. 같은 세계다.
// 그 들판 가운데 풀이 낮은 둥근 자리를 만들고 두 아이를 마주 세운다. 들판의 코드는 고치지 않는다(불러온 뒤 이 화면의 것만 손본다).
import * as THREE from 'three';
import { createField } from '../landscape/field.js?v=2';
import { fbm2, sstep } from '../landscape/common.js?v=2';
import { gesture, rest } from './actors.js?v=1';
import { createEffects } from './effects.js?v=1';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// 들판의 땅 높이(들판과 같은 식)
const TREE = { x: 15, z: -84 };
export function height(x, z) {
  const r = Math.hypot(x, z);
  let h = 2.4 * (fbm2(x * 0.021 + 3.1, z * 0.021 + 7.7, 3) - 0.47) * sstep(1, 22, r);
  h += 0.18 * (fbm2(x * 0.16, z * 0.16, 2) - 0.5) * sstep(0.5, 6, r);
  h += 8.5 * Math.exp(-(((x - TREE.x) / 62) ** 2 + ((z - TREE.z) / 30) ** 2));
  return h;
}

// 자리: 주인공은 왼쪽 앞(뒷모습), 친구는 오른쪽에서 비스듬히 마주. 둘 사이는 비어 있다
export const SPOT = { hero: [-0.66, -1.90], friend: [1.30, -3.25], cam: [0.40, 1.22, 0.20], look: [0.46, 0.84, -3.0], clear: [0.35, -2.35, 2.7], bow: [0.30, -3.75, 1.50, 2.05] };

export const LOOKS = {
  // 주인공이 고르는 세 모습(편의점과 같은 모델, 색만 다르다)
  byeol: { top: 0xD7A546, bottom: 0x56667A, shoes: 0x7397AE, hair: 0x3B2A21, bag: 0x2B3A5E, bagtrim: 0x42557F },
  haneul: { top: 0x7FA6C9, bottom: 0x4A4F63, shoes: 0xD9D2C4, hair: 0x2A211C, bag: 0xB5533F, bagtrim: 0xD27A62 },
  sol: { top: 0x6FA382, bottom: 0x6B5A4A, shoes: 0xC9843E, hair: 0x4A3423, bag: 0x7A5B8E, bagtrim: 0x9B7DB0 },
  friend: { top: 0xD9715B, bottom: 0x3F5568, shoes: 0xEDE6D6, hair: 0x2B201B, bag: 0x3D7A78, bagtrim: 0x5FA9A0, badge: 0xF5ECD9 },
};

export function createCopy(stage, cast, opt = {}) {
  const { S } = stage;
  const field = createField(stage), scene = field.scene;
  field.auto = false; field.setLevel(0); field.bloom = opt.bloom ?? 0.22;            // 둘레의 꽃은 이미 피어 있다(이 화면에서 들판을 움직이지는 않는다)
  const C = SPOT.clear; field.uniforms.ground.uHome.value.set(C[0], C[1]);

  // 풀이 낮은 둥근 자리: 들판이 깔아 둔 풀과 꽃 가운데 이 자리의 것만 낮춘다
  scene.traverse((o) => {
    const g = o.geometry; if (!g || !g.attributes || !g.attributes.aPos) return; const p = g.attributes.aPos, isFlower = !!g.attributes.aCol;
    for (let i = 0; i < p.count; i++) {
      const d = Math.hypot(p.getX(i) - C[0], p.getZ(i) - C[1]) + 0.25 * Math.sin(Math.atan2(p.getZ(i) - C[1], p.getX(i) - C[0]) * 5 + 1.3);
      if (d > C[2] * 1.2) continue; const k = sstep(C[2] * 0.72, C[2] * 1.2, d);
      if (isFlower) { if (d < C[2] * 0.97) p.setY(i, -60); } else p.setW(i, p.getW(i) * (0.13 + 0.87 * k));      // 이 자리의 꽃은 치우고 풀은 낮춘다
    }
    p.needsUpdate = true;
  });

  const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.1, 6000);
  const look = field.look;
  const gy = (x, z) => height(x, z);

  // ── 두 아이
  const hero = cast.make(LOOKS[opt.look] || LOOKS.byeol), friend = cast.make(LOOKS.friend);
  const hp = SPOT.hero, fp = SPOT.friend;
  const yawTo = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  hero.place(hp[0], gy(hp[0], hp[1]), hp[1], yawTo(hp, fp) - 0.10); friend.place(fp[0], gy(fp[0], fp[1]), fp[1], yawTo(fp, hp) + 0.38);
  friend.phase = 2.1; friend.mixer.setTime(1.7);
  for (const a of [hero, friend]) { a.holder.traverse((o) => { if (o.isMesh) o.renderOrder = 2; }); scene.add(a.holder); }
  const mid = V((hp[0] + fp[0]) / 2, 0, (hp[1] + fp[1]) / 2); mid.y = gy(mid.x, mid.z);
  const heroHead = V(), friendHead = V(), midLook = V(mid.x, mid.y + 0.75, mid.z);

  // ── 발밑의 그늘: 아침 해가 낮아 길게 눕는다(부드러운 덩이. 풀 위에 곱해 얹는다)
  const sun = field.uniforms.sky.uSunDir.value;
  const shadowMat = () => new THREE.ShaderMaterial({
    uniforms: { uK: { value: 1 } }, side: THREE.DoubleSide, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendEquation: THREE.AddEquation,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`precision highp float; varying vec2 vUv; uniform float uK;
      void main(){ vec2 p = vec2((vUv.x - 0.5) * 2.0, vUv.y);
        float w = mix(0.36, 1.0, smoothstep(0.0, 1.0, p.y));
        float body = (1.0 - smoothstep(0.35, 1.0, abs(p.x) / w)) * smoothstep(0.0, 0.07, p.y) * (1.0 - smoothstep(0.30, 1.0, p.y));
        float foot = exp(-(p.x * p.x * 7.0 + (p.y - 0.085) * (p.y - 0.085) * 260.0));
        float a = clamp(body * 0.72 + foot * 0.70, 0.0, 0.85) * uK;
        gl_FragColor = vec4(mix(vec3(1.0), vec3(0.30, 0.40, 0.48), a), 1.0); }`,
  });
  const shadows = [hero, friend].map((a) => {
    const g = new THREE.PlaneGeometry(0.95, 2.9, 1, 8); g.translate(0, 1.45 - 0.25, 0); g.rotateX(Math.PI / 2);
    const m = new THREE.Mesh(g, shadowMat()); m.renderOrder = 1; m.frustumCulled = false; scene.add(m);
    return { m, a };
  });

  // ── 먼 곳: 같은 세계다. 언덕의 열기구가 멀리 떠 있다(들판의 땅 모양으로는 바다와 골짜기가 능선에 가려 보이지 않는다)
  const balloon = new THREE.Group();
  { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, a = t * Math.PI, r = Math.sin(a) * (1 - 0.32 * t * t) * (0.55 + 0.45 * Math.sin(Math.min(1, t * 1.25) * Math.PI / 2)); pts.push(new THREE.Vector2(Math.max(0.001, r * 5.2 * (t > 0.96 ? 0.6 : 1)), 12.6 * (1 - t) - 0.2)); }
    const g = new THREE.LatheGeometry(pts.reverse(), 24), col = [], pc = g.attributes.position, uv = g.attributes.uv, A1 = [0.90, 0.36, 0.26], A2 = [0.96, 0.90, 0.78], A3 = [0.95, 0.70, 0.25];
    for (let i = 0; i < pc.count; i++) { const k = Math.floor(uv.getX(i) * 12 + 0.001) % 3, c = k === 0 ? A1 : k === 1 ? A2 : A3; col.push(...c); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const env = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: false })); env.position.y = 3.2; balloon.add(env);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.2, 1.5), new THREE.MeshStandardMaterial({ color: 0x7a5a38, roughness: 1 })); bk.position.y = 0.6; balloon.add(bk);
    for (const [x, z] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 4), new THREE.MeshStandardMaterial({ color: 0x3a2f26 })); l.position.set(x, 2.3, z); balloon.add(l); } }
  balloon.position.set(opt.bx ?? 170, opt.by ?? 62, opt.bz ?? -430); scene.add(balloon);

  const fx = createEffects(scene, S);

  // ── 처음 보이는 모습(관문 1): 친구가 두 팔을 들고 있고, 둘 사이에 무지개가 걸려 있다
  const st = { t: 0, demo: opt.demo ?? 'up', a: opt.demo ? 1 : 0, friendPose: null, heroPose: null, gazeT: 0, gazeAt: 0 };
  if (st.demo) { friend.cur = gesture(st.demo, 1); friend.target = friend.cur; fx.rainbow.amount = st.demo === 'up' ? 1 : 0; fx.rainbow.now = fx.rainbow.amount; fx.rainbow.reveal = 1; }

  function tick(dt) {
    dt = Math.min(dt, 0.1); st.t += dt;
    field.tick(dt);
    const sw = S.sway, c = SPOT.cam, l = SPOT.look, by = gy(c[0], c[2]);
    camera.position.set(c[0] + 0.010 * sw * Math.sin(st.t * 0.31), by + c[1] + 0.006 * sw * Math.sin(st.t * 0.47 + 1), c[2]);
    camera.lookAt(l[0], by + l[1], l[2]); camera.updateMatrixWorld();
    balloon.position.y = (opt.by ?? 62) + 1.2 * S.sway * Math.sin(st.t * 0.11); balloon.rotation.y = 0.4 + st.t * 0.004 * S.sway;
    // 몸짓
    const pace = 0.55 + 0.45 * (1 - S.calm);
    hero.pace = friend.pace = pace;
    if (!place.manual) {
      friend.target = st.demo ? gesture(st.demo, 1, st.t, { ph: 2 }) : rest(st.t, 2);
      hero.target = rest(st.t, 0);
    }
    // 눈길: 친구는 주인공과 둘 사이의 빈 자리를 번갈아 본다. 카메라 쪽은 보지 않는다
    hero.bones.head.getWorldPosition(heroHead); friend.bones.head.getWorldPosition(friendHead);
    st.gazeT -= dt; if (st.gazeT <= 0) { st.gazeAt = 1 - st.gazeAt; st.gazeT = st.gazeAt ? 3.4 : 4.6; }
    if (!place.manualGaze) { friend.lookAt(st.gazeAt ? midLook.clone().setY(mid.y + (fx.rainbow.amount > 0.3 ? 1.5 : 0.6)) : heroHead); hero.lookAt(fx.rainbow.amount > 0.3 ? midLook.clone().setY(mid.y + 1.6) : friendHead); }
    hero.tick(dt, st.t); friend.tick(dt, st.t);
    // 그늘
    const sx = -sun.x, sz = -sun.z, sl = Math.hypot(sx, sz) || 1, ang = Math.atan2(sx / sl, sz / sl);
    for (const s of shadows) { const p = s.a.holder.position; s.m.position.set(p.x, p.y + 0.02, p.z); s.m.rotation.y = ang; s.m.material.uniforms.uK.value = 0.55 + 0.45 * S.sunGain; }
    // 무지개: 둘 사이에, 보는 쪽을 향해
    const bw = SPOT.bow; fx.rainbow.set(V(bw[0], gy(bw[0], bw[1]) - 0.05, bw[1]), bw[2], bw[3], camera.position);
    fx.tick(dt, st.t);
  }
  const place = {
    scene, camera, look, tick, field, hero, friend, fx, mid, state: st, travel: 0, manual: false, manualGaze: false,
    resize(w, h) { camera.aspect = w / h; camera.fov = camera.aspect >= 1.5 ? 46 : camera.aspect >= 1 ? 54 : 68; camera.updateProjectionMatrix(); field.resize(w, h); },
    auto: false, setLevel() {}, rest() {}, level: 0, progress: 0,
    info: () => `copy t=${st.t.toFixed(1)} rainbow=${fx.rainbow.now.toFixed(2)}`,
  };
  return place;
}
