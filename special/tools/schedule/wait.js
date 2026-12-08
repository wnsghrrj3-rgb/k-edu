// 기다리기 그릇 「물 주기」. 유리 물뿌리개와 작은 화분.
// 물뿌리개의 물이 고르게 줄어들고, 줄어든 만큼 흙이 젖고 싹이 자란다. 물이 다 줄면 꽃이 핀다.
// 모양은 모두 코드로 만든다. 자리의 기준은 놓이는 면(선반 위)의 가운데, 단위는 미터.
import * as THREE from 'three';

const sm = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const lerp = (a, b, t) => a + (b - a) * t;
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);

// 길을 따라 굵기가 바뀌는 대롱
function sweep(curve, segs, radial, rFn) {
  const fr = curve.computeFrenetFrames(segs, false), pos = [], idx = [], p = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    curve.getPointAt(i / segs, p); const n = fr.normals[i], b = fr.binormals[i], r = rFn(i / segs);
    for (let j = 0; j <= radial; j++) { const a = (j / radial) * Math.PI * 2, c = Math.cos(a) * r, s = Math.sin(a) * r; pos.push(p.x + n.x * c + b.x * s, p.y + n.y * c + b.y * s, p.z + n.z * c + b.z * s); }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, c = a + radial + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// 휘어진 낱장(잎 · 꽃잎). fn(u 0…1 길이, v −1…1 너비) → 자리, col(u, v) → 색
function sheet(nu, nv, fn, col) {
  const pos = [], cols = [], idx = [], c = new THREE.Color();
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = (j / nv) * 2 - 1; pos.push(...fn(u, v)); col(u, v, c); cols.push(c.r, c.g, c.b); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// 얇은 유리: 비스듬히 볼수록 둘레가 더 비치고, 빛을 받은 자리는 반짝인다. 뒤는 그대로 들여다보인다
function glassMaterial() {
  const m = new THREE.MeshPhysicalMaterial({ color: 0x9fc4c2, roughness: 0.035, metalness: 0, ior: 1.5, envMapIntensity: 3.2, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
      float gFr = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 2.2);
      float gA = clamp(0.05 + gFr * 0.52, 0.0, 1.0);
      gl_FragColor = vec4(totalSpecular * (0.35 + 0.65 * gFr) + diffuseColor.rgb * gA * 0.22, gA);   // 흰 벽 앞에서도 둘레가 남도록 가장자리는 조금 어둡게 비친다`);
  };
  return m;
}

const CAN = { x: -0.085, r: 0.0393, y0: 0.0085, h: 0.084 };       // 물이 담기는 안쪽
const POT = { x: 0.115, soil: 0.0585 };
const STEM = 0.115;

export function createWait(opt = {}) {
  const group = new THREE.Group(); group.visible = false;
  const cast = (m, on = true) => { m.castShadow = on; m.receiveShadow = true; return m; };

  // ── 유리 물뿌리개: 몸통(두께가 있는 벽과 도톰한 바닥), 손잡이, 화분 위로 뻗은 주둥이
  const glass = glassMaterial();
  const can = new THREE.Group(); can.position.x = CAN.x; group.add(can);
  {
    const prof = [[0, 0], [0.036, 0], [0.0405, 0.0025], [0.043, 0.009], [0.043, 0.097], [0.0438, 0.102], [0.0448, 0.1055], [0.0436, 0.1078], [0.0415, 0.1062], [0.0403, 0.101], [0.04, 0.097], [0.04, 0.013], [0.0385, 0.0095], [0.035, 0.008], [0, 0.008]].map(([r, y]) => new THREE.Vector2(r, y));
    const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 72), glass); body.renderOrder = 3; can.add(body); group.userData.glass = [body];
    const handle = new THREE.Mesh(sweep(new THREE.CatmullRomCurve3([V(-0.041, 0.09), V(-0.062, 0.099), V(-0.08, 0.086), V(-0.083, 0.06), V(-0.07, 0.036), V(-0.042, 0.027)]), 40, 14, () => 0.0046), glass); handle.renderOrder = 3; handle.castShadow = true; can.add(handle); group.userData.glass.push(handle);
    const spoutPath = new THREE.CatmullRomCurve3([V(0.039, 0.02), V(0.066, 0.04), V(0.103, 0.088), V(0.133, 0.116), V(0.155, 0.116), V(0.168, 0.102)]);
    const spout = new THREE.Mesh(sweep(spoutPath, 56, 20, (t) => lerp(0.0105, 0.0052, sm(t)) + (t > 0.94 ? (t - 0.94) * 0.02 : 0)), glass); spout.renderOrder = 3; spout.castShadow = true; can.add(spout); group.userData.glass.push(spout);
    // 유리의 옅은 그림자: 테두리와 바닥의 두꺼운 곳만 그림자를 드리운다
    const ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.0435, 0.0016, 6, 48), ghost); r1.rotation.x = Math.PI / 2; r1.position.y = 0.105; const r2 = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.04, 0.007, 40), ghost); r2.position.y = 0.0045;
    for (const m of [r1, r2]) { m.castShadow = true; can.add(m); group.userData.glass.push(m); }
    // 창 빛이 유리에 맺힌 긴 반짝임(물 앞에서 잘 보인다)
    const c = document.createElement('canvas'); c.width = 32; c.height = 64; const g = c.getContext('2d'), im = g.createImageData(32, 64);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 32; x++) { const a = Math.pow(Math.sin(Math.PI * (x + 0.5) / 32), 1.5) * Math.pow(Math.sin(Math.PI * (y + 0.5) / 64), 0.6) * 255, i = (y * 32 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = a; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); const am = new THREE.CanvasTexture(c);
    for (const [t0, tl, op] of [[-1.02, 0.26, 0.42], [-0.66, 0.05, 0.3], [0.78, 0.07, 0.26]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0433, 0.0433, 0.084, 12, 1, true, t0, tl), new THREE.MeshBasicMaterial({ color: 0xffffff, alphaMap: am, transparent: true, opacity: op, depthWrite: false, toneMapped: false })); m.position.y = 0.054; m.renderOrder = 4; can.add(m); group.userData.glass.push(m); }
  }
  const TIP = V(CAN.x + 0.168, 0.1, 0);

  // ── 물: 뒤가 굴절되어 비치는 덩어리 + 수면 둘레의 가는 테
  const waterMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, metalness: 0, transmission: 1, ior: 1.333, thickness: 0.07, attenuationColor: new THREE.Color(0x8fd2e2), attenuationDistance: (opt.k || 1) > 1.5 ? 0.3 : 0.14, envMapIntensity: 4, specularIntensity: 1, vertexColors: true });
  // 둥근 물은 가장자리로 갈수록 짙다
  waterMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `float wN = clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0);
    outgoingLight = (outgoingLight - totalSpecular) * mix(vec3(0.46, 0.74, 0.84), vec3(1.0), smoothstep(0.0, 0.8, wN)) + totalSpecular;
    #include <opaque_fragment>`); };
  const water = cast(new THREE.Mesh(new THREE.BufferGeometry(), waterMat)); water.renderOrder = 1; can.add(water);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(CAN.r - 0.0004, 0.0013, 8, 72), new THREE.MeshStandardMaterial({ color: 0xf2fbfc, roughness: 0.15, emissive: 0xcfeef2, emissiveIntensity: 0.45, transparent: true, opacity: 0.95 }));
  rim.rotation.x = Math.PI / 2; rim.renderOrder = 2; can.add(rim);
  // 수면: 위에서 보면 둘레의 빛이 얇게 비치는 판, 옆에서 보면 밝은 선
  const top = new THREE.Mesh(new THREE.CircleGeometry(CAN.r - 0.0003, 56), new THREE.MeshPhysicalMaterial({ color: 0xdff4f8, roughness: 0.04, envMapIntensity: 7, transparent: true, opacity: 0.5, depthWrite: false })); top.rotation.x = -Math.PI / 2; top.renderOrder = 2; can.add(top);
  const SHALLOW = new THREE.Color(1, 1, 1), DEEP = new THREE.Color(0.55, 0.8, 0.9);
  let shownLevel = -1;
  function setLevel(level) {
    level = Math.min(1, Math.max(0, level)); if (Math.abs(level - shownLevel) < 0.0004) return; shownLevel = level;
    const on = level > 0.004; water.visible = on; rim.visible = on; top.visible = on; if (!on) return;
    const y = CAN.y0 + level * CAN.h, r = CAN.r, low = Math.min(y - 0.0006, CAN.y0 + 0.0035);
    const pts = [[0, CAN.y0], [r - 0.0035, CAN.y0], [r - 0.001, CAN.y0 + 0.0012], [r, low], [r, y - 0.0005], [r - 0.0006, y], [r * 0.6, y - 0.0002], [0, y - 0.0003]].map(([a, b]) => new THREE.Vector2(a, Math.max(CAN.y0, b)));
    const geo = new THREE.LatheGeometry(pts, 64), pp = geo.attributes.position, cols = new Float32Array(pp.count * 3), col = new THREE.Color();
    for (let i = 0; i < pp.count; i++) { col.copy(SHALLOW).lerp(DEEP, sm(((y - pp.getY(i)) / CAN.h) * 1.5)); cols.set([col.r, col.g, col.b], i * 3); }     // 아래로 갈수록 조금 짙다
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    water.geometry.dispose(); water.geometry = geo; rim.position.y = y + 0.0004; top.position.y = y + 0.0002;
  }

  // 「조금 더」: 위에서 떨어지는 물줄기
  const streamTop = 0.3;
  const stream = (() => {
    const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 64);
    gr.addColorStop(0, '#000'); gr.addColorStop(0.45, '#fff'); gr.addColorStop(1, '#fff'); g.fillStyle = gr; g.fillRect(0, 0, 4, 64);
    const geo = new THREE.CylinderGeometry(0.003, 0.0036, 1, 16, 24, true); geo.translate(0, 0.5, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0xcdeef3, roughness: 0.08, envMapIntensity: 6, transparent: true, opacity: 0.9, alphaMap: new THREE.CanvasTexture(c), depthWrite: false }));
    m.visible = false; m.renderOrder = 2; can.add(m); return m;
  })();
  const ripple = new THREE.Mesh(new THREE.TorusGeometry(0.008, 0.0007, 6, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); ripple.rotation.x = Math.PI / 2; ripple.renderOrder = 2; ripple.visible = false; can.add(ripple);

  // 주둥이 끝에서 화분으로 떨어지는 물방울
  const dropMat = new THREE.MeshPhysicalMaterial({ color: 0xbfe6ee, roughness: 0.05, envMapIntensity: 7, transparent: true, opacity: 0.85 });
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.0034, 16, 12), dropMat); drop.visible = false; group.add(drop);

  // ── 화분: 받침, 구운 흙 그릇, 흙
  const pot = new THREE.Group(); pot.position.x = POT.x; group.add(pot);
  const clay = new THREE.MeshStandardMaterial({ color: 0xc98f6c, roughness: 0.78 });
  {
    const P = (a) => a.map(([r, y]) => new THREE.Vector2(r, y));
    pot.add(cast(new THREE.Mesh(new THREE.LatheGeometry(P([[0, 0], [0.034, 0], [0.0385, 0.002], [0.0395, 0.0058], [0.0375, 0.0066], [0.034, 0.0045], [0, 0.0045]]), 56), clay)));
    pot.add(cast(new THREE.Mesh(new THREE.LatheGeometry(P([[0, 0.004], [0.0255, 0.004], [0.0285, 0.0062], [0.0365, 0.05], [0.0372, 0.0525], [0.0408, 0.0535], [0.0418, 0.056], [0.0418, 0.0625], [0.0405, 0.0645], [0.0385, 0.0642], [0.0372, 0.062], [0.036, 0.05]]), 56), clay)));
  }
  const soilMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, vertexColors: true });
  const DRY = new THREE.Color(0xa98463), WET = new THREE.Color(0x3d2a1e), CLAY = new THREE.Color(0xc98f6c), DAMP = new THREE.Color(0xa9704f);
  {
    const r = rng(5);
    // 가운데를 잘게 나눈 흙: 알갱이마다 높이와 밝기가 조금씩 다르다
    const rings = 9, seg = 40, pos = [], col = [], idx = [];
    pos.push(0, 0.0125, 0); col.push(1, 1, 1);
    for (let i = 1; i <= rings; i++) for (let j = 0; j < seg; j++) { const a = (j / seg) * Math.PI * 2 + i * 0.3, rr = (i / rings) * 0.0368, k = 0.82 + r() * 0.36; pos.push(Math.cos(a) * rr, (i === rings ? 0 : 0.011 * Math.cos((i / rings) * Math.PI / 2) + 0.0004 + r() * 0.0022), Math.sin(a) * rr); col.push(k, k, k); }
    for (let j = 0; j < seg; j++) idx.push(0, 1 + ((j + 1) % seg), 1 + j);
    for (let i = 1; i < rings; i++) for (let j = 0; j < seg; j++) { const a = 1 + (i - 1) * seg + j, b = 1 + (i - 1) * seg + ((j + 1) % seg), c = a + seg, d = b + seg; idx.push(a, b, d, a, d, c); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); sg.setIndex(idx); sg.computeVertexNormals();
    const soil = new THREE.Mesh(sg, soilMat); soil.position.y = POT.soil; soil.receiveShadow = true; pot.add(soil);
  }

  // ── 싹: 줄기는 아래에서부터 드러나고, 잎은 차례로 펴지고, 끝에 봉오리가 맺힌다
  const sprout = new THREE.Group(); group.userData.thin = sprout; sprout.position.set(0, POT.soil + 0.011, 0); pot.add(sprout);
  const green = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.62, side: THREE.DoubleSide });
  const G0 = new THREE.Color(0x4f8f4a), G1 = new THREE.Color(0x8fc46a), G2 = new THREE.Color(0x3f7a44);
  const stemPath = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.003, STEM * 0.3, 0.002), V(0.004, STEM * 0.62, 0.006), V(0.001, STEM * 0.88, 0.015), V(-0.001, STEM, 0.026)]);
  const SEG = 60, RAD = 10;
  const stemGeo = sweep(stemPath, SEG, RAD, (t) => lerp(0.0023, 0.0015, t));
  { const n = stemGeo.attributes.position.count, cols = new Float32Array(n * 3), c = new THREE.Color(); for (let i = 0; i < n; i++) { c.copy(G2).lerp(G1, Math.floor(i / (RAD + 1)) / SEG * 0.8); cols.set([c.r, c.g, c.b], i * 3); } stemGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); }
  const stem = cast(new THREE.Mesh(stemGeo, green)); stem.frustumCulled = false; sprout.add(stem);
  const tip = cast(new THREE.Mesh(new THREE.SphereGeometry(0.0021, 12, 10), new THREE.MeshStandardMaterial({ color: 0x8fc46a, roughness: 0.6 }))); sprout.add(tip);
  const leafGeo = (len, wid) => sheet(14, 8, (u, v) => { const w = wid * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.9); return [v * w, u * len, -0.32 * v * v * w + 0.42 * len * u * u]; }, (u, v, c) => c.copy(G0).lerp(G1, sm(u) * 0.7 + (1 - Math.abs(v)) * 0.25).lerp(G2, Math.exp(-v * v * 60) * 0.35));
  // 잎: 줄기의 어디에(at), 어느 쪽으로(az), 언제 펴지는지(g0…g1)
  const leaves = [
    { at: 0.26, az: 0.9, g0: 0.14, g1: 0.5, len: 0.036, wid: 0.0145, lean: 0.95 }, { at: 0.3, az: 0.9 + Math.PI, g0: 0.2, g1: 0.56, len: 0.033, wid: 0.0135, lean: 1.0 },
    { at: 0.55, az: -0.55, g0: 0.42, g1: 0.8, len: 0.031, wid: 0.0125, lean: 0.9 }, { at: 0.6, az: 2.35, g0: 0.48, g1: 0.86, len: 0.028, wid: 0.0115, lean: 0.95 },
  ].map((L) => { const piv = new THREE.Group(), tilt = new THREE.Group(), m = cast(new THREE.Mesh(leafGeo(L.len, L.wid), green)); piv.rotation.y = L.az; tilt.add(m); piv.add(tilt); stemPath.getPointAt(L.at, piv.position); sprout.add(piv); return { ...L, piv, tilt }; });

  // ── 꽃: 휘어진 꽃잎이 두 겹으로 겹친다. 꽃받침, 가운데 꽃술
  const flower = new THREE.Group(); sprout.add(flower);
  const petalMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.72, side: THREE.DoubleSide });
  const P0 = new THREE.Color(0xd9583f), P1 = new THREE.Color(0xee9276), P2 = new THREE.Color(0xf8cdb9);
  const petalGeo = (len, wid, cup, curl) => sheet(22, 10, (u, v) => { const w = wid * 1.72 * Math.pow(u + 0.004, 0.5) * Math.pow(1.0001 - u, 0.34) * Math.sqrt(1 - 0.12 * v * v); return [v * w, u * len, -cup * v * v * w + curl * len * u * u * u + Math.sin(v * 5.0 + u * 3.0) * 0.0004 * u]; },
    (u, v, c) => c.copy(P0).lerp(P1, sm(u * 1.8)).lerp(P2, sm((u - 0.35) / 0.65) * 0.85).lerp(P0, Math.exp(-v * v * 40) * 0.18 * (1 - u)));
  const petals = [];
  const ring = (n, len, wid, cup, curl, open, shut, off, y) => { const geo = petalGeo(len, wid, cup, curl); for (let i = 0; i < n; i++) { const piv = new THREE.Group(), tilt = new THREE.Group(), m = new THREE.Mesh(geo, petalMat); m.castShadow = true; piv.rotation.y = off + (i / n) * Math.PI * 2; piv.position.y = y; tilt.add(m); piv.add(tilt); flower.add(piv); petals.push({ tilt, open: open + (i % 2) * 0.05, shut, late: (i % 3) * 0.05 }); } };
  ring(7, 0.033, 0.0105, 0.35, 0.3, 1.26, 0.1, 0, 0.0016);
  ring(7, 0.028, 0.0095, 0.45, 0.22, 1.02, 0.07, Math.PI / 7, 0.0026);
  ring(5, 0.019, 0.0075, 0.6, 0.1, 0.74, 0.04, 0.4, 0.0034);
  { const geo = sheet(8, 6, (u, v) => { const w = 0.0042 * Math.sin(Math.PI * Math.pow(u, 0.6)); return [v * w, u * 0.014, -0.5 * v * v * w + 0.004 * u * u]; }, (u, v, c) => c.copy(G2).lerp(G1, u * 0.6));
    for (let i = 0; i < 5; i++) { const piv = new THREE.Group(), tilt = new THREE.Group(); piv.rotation.y = (i / 5) * Math.PI * 2 + 0.3; tilt.add(new THREE.Mesh(geo, green)); piv.add(tilt); flower.add(piv); petals.push({ tilt, open: 1.5, shut: 0.16, late: 0, sepal: true }); } }
  const heart = new THREE.Group(); heart.position.y = 0.0032; flower.add(heart);
  { const dome = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0xe0a83a, roughness: 0.8 })); dome.scale.y = 0.6; heart.add(dome);
    const bead = new THREE.SphereGeometry(0.00085, 8, 6), bm = new THREE.MeshStandardMaterial({ color: 0xf6d466, roughness: 0.6 }), r = rng(9);
    for (let i = 0; i < 34; i++) { const a = i * 2.39996, d = Math.sqrt((i + 0.5) / 34) * 0.0049, b = new THREE.Mesh(bead, bm); b.position.set(Math.cos(a) * d, 0.0031 * Math.sqrt(Math.max(0, 1 - (d / 0.0053) ** 2)) + 0.0002 + r() * 0.0003, Math.sin(a) * d); heart.add(b); } }

  // ── 흐름
  const st = { on: false, left: 0, total: 0, done: false, paused: false };
  const v = { vis: 0, g: 0, bloom: 0, cap: 1, water: 0, pend: 0, rate: 0, pour: -1, t: 0, drop: 0, motion: 0, pace: 1 };
  const POUR = 2.6;
  function reset() { v.g = 0; v.bloom = 0; v.pend = 0; v.pour = -1; v.drop = 0; st.done = false; st.paused = false; }
  function start(ms) { ms = Math.max(1000, Number(ms) || 180000); reset(); clear = false; st.on = true; st.total = st.left = v.water = v.cap = ms; group.visible = true; apply(); return true; }
  let clear = false;
  function stop() { st.on = false; st.paused = false; st.done = false; st.left = st.total = 0; clear = true; return true; }   // 그릇은 스르르 사라진 뒤에 처음 모습으로 돌아간다
  function pause() { if (!st.on || st.done) return false; st.paused = true; return true; }
  function resume() { if (!st.on) return false; st.paused = false; return true; }
  // 「조금 더」: 몰래 늘리지 않는다. 물줄기가 떨어지고 그만큼 수면이 올라간다
  function more(ms) { ms = Number(ms) || 30000; if (!st.on || st.done || ms <= 0) return false; v.pend += ms; st.total += ms; st.left = v.water + v.pend; v.rate = v.pend / ((POUR - 0.9) * 1000); v.pour = 0; return true; }

  const q = new THREE.Quaternion(), up = V(0, 1, 0), dir = new THREE.Vector3(), pt = new THREE.Vector3();
  function apply() {
    const level = v.cap > 0 ? v.water / v.cap : 0; setLevel(level);
    const yW = CAN.y0 + Math.min(1, Math.max(0, level)) * CAN.h;
    // 흙이 젖는다
    const wet = Math.pow(v.g, 0.55); soilMat.color.copy(DRY).lerp(WET, wet); soilMat.roughness = lerp(1, 0.62, wet); clay.color.copy(CLAY).lerp(DAMP, sm(v.g * 1.4));   // 구운 흙 그릇도 물을 먹어 짙어진다
    // 싹이 자란다
    const sg = sm(Math.min(1, v.g / 0.92)); stem.geometry.setDrawRange(0, Math.round(sg * SEG) * RAD * 6); stem.visible = sg > 0.01;
    stemPath.getPointAt(Math.round(sg * SEG) / SEG, pt); tip.position.copy(pt); tip.visible = sg > 0.01;
    for (const L of leaves) { const k = sg >= L.at ? sm((v.g - L.g0) / (L.g1 - L.g0)) : 0; L.piv.visible = k > 0.01; L.piv.scale.setScalar(Math.max(0.001, k)); L.tilt.rotation.x = lerp(0.25, L.lean, k); }
    // 봉오리가 맺히고, 물이 다 줄면 핀다
    const bud = sm((v.g - 0.66) / 0.34); flower.visible = bud > 0.01; flower.position.copy(pt); flower.scale.setScalar(Math.max(0.001, lerp(0.25, 1, bud) * lerp(0.6, 1.12, sm(v.bloom))));
    stemPath.getTangentAt(Math.round(sg * SEG) / SEG, dir); dir.lerp(V(0, 0.5, 0.87), 0.8 * sm(v.bloom)).normalize(); q.setFromUnitVectors(up, dir); flower.quaternion.copy(q);
    for (const p of petals) p.tilt.rotation.x = lerp(p.shut, p.open, sm((v.bloom - p.late) / (1 - p.late - (p.sepal ? 0.5 : 0))));
    heart.scale.setScalar(lerp(0.5, 1.35, sm(v.bloom)));
    // 물줄기
    if (v.pour >= 0 && v.pour < POUR) {
      const head = Math.min(1, v.pour / 0.32), tail = sm((v.pour - (POUR - 0.5)) / 0.45), top = lerp(streamTop, yW, tail), bot = lerp(streamTop, yW, head * head);
      stream.visible = top - bot > 0.002; stream.position.y = bot; stream.scale.set(1, Math.max(0.001, top - bot), 1);
      const rp = v.motion > 0 && head >= 1 && tail < 1 ? (v.pour * 1.3) % 1 : -1; ripple.visible = rp >= 0; if (rp >= 0) { ripple.position.y = yW + 0.0004; ripple.scale.setScalar(1 + rp * 3.2); ripple.material.opacity = 0.5 * (1 - rp); }
    } else { stream.visible = false; ripple.visible = false; }
    // 나타나기: 조금 위에서 스르르 내려와 놓인다
    const a = sm(v.vis); group.visible = v.vis > 0.001; group.userData.lift = (1 - a) * 0.035; group.userData.grow = lerp(0.6, 1, a);
  }

  function tick(dt, S = {}) {
    v.motion = S.motion | 0; v.t += dt;
    v.vis = Math.min(1, Math.max(0, v.vis + (st.on ? dt / 1.5 : -dt / 0.9)));
    if (!st.on && v.vis <= 0 && clear) { clear = false; reset(); v.water = 0; }
    if (st.on && !st.done) {
      const ms = dt * 1000;
      if (v.pour >= 0) { v.pour += dt; if (v.pour > 0.3 && v.pend > 0) { const add = Math.min(v.pend, v.rate * ms); v.water += add; v.pend -= add; } if (v.pour >= POUR) { v.water += v.pend; v.pend = 0; v.pour = -1; } }
      if (!st.paused && v.vis >= 1) {
        const all = v.water + v.pend, use = Math.min(v.water, ms);
        if (all > 0) v.g = Math.min(1, v.g + (1 - v.g) * (use / all)); v.water -= use;
        if (v.water + v.pend <= 0.5) { v.water = 0; v.g = 1; st.done = true; if (opt.onDone) opt.onDone(); }
      }
      st.left = Math.max(0, v.water + v.pend);
    }
    if (v.g >= 1 && (st.done || !st.on)) v.bloom = Math.min(1, v.bloom + dt / (5.5 * (S.pace || 1)));
    // 물방울: 주둥이 끝에 맺혔다가 화분으로 떨어진다(움직임이 가장 낮으면 없다)
    const dripping = st.on && !st.done && !st.paused && v.vis >= 1 && v.motion > 0;
    if (dripping || v.drop > 0) {
      v.drop += dt / 2.8; if (v.drop >= 1) v.drop = dripping ? v.drop - 1 : 0;
      const k = v.drop, form = sm(k / 0.55), fall = Math.max(0, (k - 0.6) / 0.16), end = POT.soil + 0.004;
      drop.visible = k > 0.02 && fall < 1; drop.scale.set(form, form * (1 + Math.min(1, fall) * 0.5), form); drop.position.set(TIP.x + 0.002, lerp(TIP.y - 0.006, end, Math.min(1, fall * fall)), 0);
    } else drop.visible = false;
    // 덧움직임: 싹이 아주 조금 흔들린다(움직임이 낮으면 없다)
    sprout.rotation.z = v.motion > 0 ? Math.sin(v.t * 0.9) * 0.012 * v.motion * sm(v.g * 3) : 0;
    apply();
  }
  apply();

  return {
    group, tick, start, stop, pause, resume, more, state: st,
    // 물이 얼마 남지 않았을 때(끝의 15%쯤)부터 1 로 올라간다. 선반의 빛이 이 값을 읽는다
    get near() { return st.on && st.total > 0 ? (st.done ? 1 : sm((0.16 - st.left / st.total) / 0.08)) * sm(v.vis) : 0; },
    get bloom() { return v.bloom; }, get grown() { return v.g; },
  };
}
