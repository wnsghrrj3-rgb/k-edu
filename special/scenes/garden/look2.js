// 텃밭 가꾸기 · 그림 한 단계 올리기(?look=2). scene.js 가 look 2 일 때만 불러 쓴다(기본 그림은 이 파일을 받지 않는다).
// 여기는 「꾸밈」만 맡는다: 맑은 아침의 빛 · 하늘 · 촘촘한 잔디와 길의 가장자리 · 잎이 머금는 빛과 잎맥 · 잎 무더기 나무 · 바랜 울타리 · 떠다니는 티끌.
// 화단 안은 깨끗하게 둔다. 놀이의 흐름 · 자리 · 누르는 곳은 건드리지 않는다.
import * as THREE from 'three';

// 화면 「나」 · 「가」 · 「다」: 같은 틀을 더 멀리서 좁은 화각으로 당겨 찍는다(세로 화각 30도)
export const VFOV2 = 30;
export const CAMS2 = { bed: [1.2, -2.66, 1.5, -0.08, 0.7, 0.44], rack: [-1.3, -1.44, 1.54, -2.52, 1.3, 0.86], sink: [3.7, -1.31, 1.61, 2.64, 1.3, 0.66] };
// 해: 화면 왼쪽 뒤에서 비스듬히(땅에서 28도쯤). 블렌더 좌표의 방향
export const SUN2 = [-0.42, 0.9, 0.54];
// 밤낮: 맑은 아침에서 시작해 맑은 아침으로 돌아온다
export const KEY2 = [
  { k: 0.0, top: 0x4e97dc, mid: 0xb9daf3, low: 0xfbeed6, sun: 0xffe3bd, si: 3.4, hi: 1.3, hc: 0xc8deff, n: 0, ex: 1.14, cl: 0xfffaf0 },
  { k: 0.28, top: 0x4a6fae, mid: 0xe7b08c, low: 0xf6c89a, sun: 0xffb37a, si: 1.5, hi: 0.5, hc: 0xe6c8c0, n: 0, ex: 0.95, cl: 0xffd9c0 },
  { k: 0.5, top: 0x101c3c, mid: 0x1e3058, low: 0x33466c, sun: 0x7f95c8, si: 0.0, hi: 0.2, hc: 0x7f95c8, n: 1, ex: 0.9, cl: 0x4a5a82 },
  { k: 0.76, top: 0x5b84c0, mid: 0xf0c4a4, low: 0xfbe0b8, sun: 0xffc696, si: 1.6, hi: 0.5, hc: 0xe6d2c8, n: 0, ex: 0.96, cl: 0xffe6d2 },
  { k: 1.0, top: 0x4e97dc, mid: 0xb9daf3, low: 0xfbeed6, sun: 0xffe3bd, si: 3.4, hi: 1.3, hc: 0xc8deff, n: 0, ex: 1.14, cl: 0xfffaf0 },
];
// 하늘: 위는 맑은 하늘색, 아래로 크림빛. 해 둘레가 은은히 밝고, 얇은 구름 서너 점이 아주 천천히 흐른다
export const SKY2 = `uniform vec3 top, mid, low, cloud, sunD; uniform float night, t; varying vec3 d;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
  void main(){ float y = d.y; vec3 c = mix(low, mid, smoothstep(-0.02, 0.2, y)); c = mix(c, top, smoothstep(0.14, 0.8, y));
    float day = 1.0 - night; float sd = max(dot(normalize(d), sunD), 0.0);
    c += vec3(1.0, 0.9, 0.7) * (pow(sd, 5.0) * 0.16 + pow(sd, 40.0) * 0.3) * day;
    vec2 p = d.xz / max(y + 0.22, 0.05) * vec2(0.55, 1.5) + vec2(t * 0.0025, 0.0); float k = smoothstep(0.56, 0.8, fbm(p + vec2(3.0, 1.0))) * smoothstep(0.04, 0.26, y) * 0.62;
    c = mix(c, cloud, k);
    vec2 sp = vec2(atan(d.z, d.x) * 40.0, y * 64.0); vec2 si = floor(sp); float r = h(si); vec2 sf = fract(sp) - 0.5 - (vec2(h(si + 3.1), h(si + 7.7)) - 0.5) * 0.6;
    float star = step(0.93, r) * smoothstep(0.16, 0.02, length(sf)) * smoothstep(0.02, 0.25, y) * (0.5 + 0.5 * h(si + 1.3));
    c += vec3(1.0, 0.97, 0.9) * star * night * (1.0 - k);
    gl_FragColor = vec4(c, 1.0); }`;
// 먼 곳 흐림: 화단은 또렷, 울타리부터 부드럽게
export const DOF2 = `uniform sampler2D tDiffuse, tDepth; uniform float near, far, focus, range, maxR; uniform vec2 px; varying vec2 vUv;
  float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
  void main(){ float z = lin(texture2D(tDepth, vUv).x); float r = clamp((z - focus) / range, 0.0, 1.0) * maxR;
    vec4 c = texture2D(tDiffuse, vUv); if (r < 0.2) { gl_FragColor = c; return; }
    vec3 s = c.rgb; float w = 1.0;
    for (int i = 0; i < 18; i++) { float a = float(i) * 2.399963; float q = sqrt((float(i) + 0.5) / 18.0); vec2 o = vec2(cos(a), sin(a)) * q * r * px;
      float zz = lin(texture2D(tDepth, vUv + o).x); float k = smoothstep(focus - 0.3, focus + 0.6, zz); s += texture2D(tDiffuse, vUv + o).rgb * k; w += k; }
    gl_FragColor = vec4(s / w, c.a); }`;
// 색: 따뜻한 쪽으로 살짝, 초록이 형광으로 뜨지 않게 누르고, 가장자리를 아주 옅게 어둡게
export const GRADE2 = `uniform sampler2D tDiffuse; uniform float sat, gain; varying vec2 vUv;
  void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); vec3 g = mix(vec3(l), c.rgb, sat) * gain;
    float gx = g.g - max(g.r, g.b); g.g -= max(gx - 0.1, 0.0) * 0.38;
    g *= vec3(1.03, 1.0, 0.955); g = mix(g, g * g * (3.0 - 2.0 * g), 0.16);
    vec2 q = (vUv - 0.5) * vec2(1.15, 1.0); g *= 1.0 - 0.2 * smoothstep(0.38, 0.86, length(q));
    gl_FragColor = vec4(g, c.a); }`;

const NOISE = `float l2h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float l2n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(l2h(i), l2h(i + vec2(1,0)), f.x), mix(l2h(i + vec2(0,1)), l2h(i + vec2(1,1)), f.x), f.y); }`;
const WP_V = (sh) => { if (sh.vertexShader.includes('vL2w')) return; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL2w;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec4 l2p = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n l2p = instanceMatrix * l2p;\n#endif\n vL2w = (modelMatrix * l2p).xyz; }'); };

export function setupLook2(c) {
  const { scene, root, M, O, X, B, rng, texG, swayOn, sun } = c; let Q = c.Q;
  const api = { grass: [], cards: [], dust: null };
  // 재질 고쳐 쓰기를 겹쳐 얹는다(앞서 얹은 흔들림을 지우지 않게)
  const chain = (m, fn) => { if (!m) return; const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r); fn(sh); }; m.customProgramCacheKey = () => 'l2-' + m.uuid; m.needsUpdate = true; };

  // ── 잎이 빛을 머금는다: 해를 등진 잎은 연둣빛으로 밝게 비친다. 그늘에 든 잎은 비치지 않는다(해의 그림자 값을 그대로 쓴다)
  const LFB = (() => { const src = THREE.ShaderChunk.lights_fragment_begin, at = src.indexOf('directionalLight = directionalLights[ i ];'), re = src.indexOf('RE_Direct(', at);
    return 'vec3 l2Lit = vec3(0.0);\n' + src.slice(0, re) + 'if ( UNROLLED_LOOP_INDEX == 0 ) l2Lit = directLight.color;\n\t\t' + src.slice(re); })();
  const leafLight = (m, { up = false, k = 0.8, tint = [0.92, 1.0, 0.38] } = {}) => chain(m, (sh) => {
    if (up) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vL2h;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL2h = position.y;');
    sh.fragmentShader = (up ? 'varying float vL2h;\n' : '') + sh.fragmentShader.replace('#include <lights_fragment_begin>', LFB).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 l2L = directionalLights[ 0 ].direction; float l2t = pow(max(dot(-normalize(vViewPosition), l2L), 0.0), 2.0);
        float l2b = ${up ? 'vL2h * vL2h * (0.3 + 1.2 * l2t)' : 'max(dot(-normal, l2L), 0.0) * (0.6 + 0.9 * l2t) + 0.1 * l2t'};
        reflectedLight.directDiffuse += l2Lit * BRDF_Lambert(diffuseColor.rgb) * l2b * ${k.toFixed(3)} * vec3(${tint.join(', ')}); }`);
  });

  // ── 잎맥 무늬: 가운데 잎맥과 곁맥(색과 굴곡). u 는 잎의 길이, v 는 너비
  const leafTex = (() => { const W = 256, H = 128, r = rng(21);
    const draw = (g, base, vein, mott) => { g.fillStyle = base; g.fillRect(0, 0, W, H);
      if (mott) for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '70,96,40' : '236,244,190'},${0.03 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * W, r() * H, 4 + r() * 16, 3 + r() * 9, r() * 3, 0, 7); g.fill(); }
      g.strokeStyle = vein; g.lineCap = 'round';
      for (let k = 0; k < 8; k++) { const x = 14 + k * 28; for (const sd of [-1, 1]) { g.lineWidth = 2.2 - k * 0.12; g.beginPath(); g.moveTo(x, H / 2); g.quadraticCurveTo(x + 22, H / 2 + sd * 22, x + 44, H / 2 + sd * 62); g.stroke();
        g.lineWidth = 0.9; g.beginPath(); g.moveTo(x + 20, H / 2 + sd * 20); g.lineTo(x + 34, H / 2 + sd * 20 + sd * 6); g.stroke(); } }
      g.lineWidth = 5; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W * 0.9, H / 2); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.moveTo(W * 0.9, H / 2); g.lineTo(W, H / 2); g.stroke(); };
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; draw(cv.getContext('2d'), '#dfe7cc', 'rgba(246,250,214,0.75)', true);
    const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const hv = document.createElement('canvas'); hv.width = W; hv.height = H; const hg = hv.getContext('2d'); draw(hg, '#b0b0b0', 'rgba(40,40,40,0.9)', false);
    const hd = hg.getImageData(0, 0, W, H).data, nv = document.createElement('canvas'); nv.width = W; nv.height = H; const ng = nv.getContext('2d'), im = ng.createImageData(W, H), at = (x, y) => hd[(Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))) * 4] / 255;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const nx = (at(x - 1, y) - at(x + 1, y)) * 2.2, ny = (at(x, y + 1) - at(x, y - 1)) * 2.2, m = Math.hypot(nx, ny, 1), i = (y * W + x) * 4; im.data[i] = (nx / m * 0.5 + 0.5) * 255; im.data[i + 1] = (ny / m * 0.5 + 0.5) * 255; im.data[i + 2] = (1 / m * 0.5 + 0.5) * 255; im.data[i + 3] = 255; }
    ng.putImageData(im, 0, 0); const normal = new THREE.CanvasTexture(nv); normal.anisotropy = 4;
    return { map, normal }; })();
  for (const [n, col] of [['leaf_a', 0x6ea540], ['leaf_b', 0x5c9338], ['leaf_c', 0x86b94f], ['leaf_young', 0x86cc40], ['ivy', 0x4a7f3a], ['ivy_b', 0x6a9a46]]) { const m = M(n); if (!m) continue;
    m.map = leafTex.map; m.normalMap = leafTex.normal; m.normalScale.set(0.7, 0.7); m.color.set(col); m.roughness = 0.62; m.side = THREE.DoubleSide; m.shadowSide = THREE.DoubleSide; leafLight(m, { k: n.startsWith('ivy') ? 0.5 : 1.15 }); }
  for (const n of ['weed', 'weed_b', 'calyx']) leafLight(M(n), { k: 0.7 });
  leafLight(M('petal'), { k: 0.6, tint: [1.0, 0.95, 0.5] });
  { const m = M('stem'); if (m) { m.color.set(0x7da048); m.roughness = 0.6; } }
  { const m = M('dew'); if (m) { m.roughness = 0.02; m.metalness = 0; m.envMapIntensity = 3.2; m.transparent = true; m.opacity = 0.82; m.color.set(0xf4fbff); } }
  { const m = M('fruit_nub'); if (m) m.roughness = 0.3; }
  // 흙: 마른 곳은 밝고 보슬, 젖은 곳은 짙고 반들
  { const m = M('soil'); if (m) { m.color.set(0xfff0e0); m.normalScale.set(1.25, 1.25); } }

  // ── 땅: 풀빛이 한 가지가 아니고(밟힌 자리는 누렇고), 흙길의 가장자리가 자로 그은 선이 아니다
  const pathPts = X.path.map((p) => new THREE.Vector2(p[0], -p[1]));
  const vn = (() => { const hh = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }; return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const a = hh(xi, yi), b = hh(xi + 1, yi), cc = hh(xi, yi + 1), d = hh(xi + 1, yi + 1); return a + (b - a) * fx + (cc - a) * fy + (a - b - cc + d) * fx * fy; }; })();
  const dPath = (x, y) => { let d = 9; const P = X.path; for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))); d = Math.min(d, Math.hypot(x - ax - vx * t, y - ay - vy * t)); } return d; };
  const pathW = (x) => 0.5 + 0.16 * Math.exp(-((x / 0.9) ** 2));
  { const g = M('grass'), p = M('path'); if (p) p.visible = false;
    const pt = texG.path.map.clone(); pt.needsUpdate = true; const U = { l2Path: { value: pathPts }, l2PathMap: { value: pt } };
    g.color.set(0xc6d4a6);
    chain(g, (sh) => { Object.assign(sh.uniforms, U); WP_V(sh);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vL2w; uniform vec2 l2Path[${pathPts.length}]; uniform sampler2D l2PathMap;\n${NOISE}`)
        .replace('#include <map_fragment>', `#include <map_fragment>
        float l2k; { vec2 w = vL2w.xz; float dp = 9.0;
          for (int i = 0; i < ${pathPts.length - 1}; i++) { vec2 a = l2Path[i], v = l2Path[i + 1] - a; float tt = clamp(dot(w - a, v) / dot(v, v), 0.0, 1.0); dp = min(dp, distance(w, a + v * tt)); }
          float pw = 0.5 + 0.16 * exp(-pow(w.x / 0.9, 2.0)); float n1 = l2n(w * 2.6), n2 = l2n(w * 9.0), n3 = l2n(w * 31.0), big = l2n(w * 0.42 + 3.0);
          l2k = 1.0 - smoothstep(pw - 0.2, pw + 0.04, dp + (n1 - 0.5) * 0.3 + (n2 - 0.5) * 0.12 + (n3 - 0.5) * 0.05);
          vec3 gcol = diffuseColor.rgb * mix(vec3(0.74, 0.86, 0.66), vec3(1.1, 1.08, 0.86), big) * (0.84 + 0.32 * n3);
          float worn = (1.0 - smoothstep(pw, pw + 0.7, dp)) * (0.35 + 0.65 * n1); gcol = mix(gcol, gcol * vec3(1.3, 1.14, 0.74), worn * 0.7);
          vec3 pcol = texture2D(l2PathMap, w / 1.2).rgb * vec3(0.93, 0.87, 0.77) * (0.9 + 0.2 * n2);
          diffuseColor.rgb = mix(gcol, pcol, l2k); }`)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, 0.55 + 0.45 * l2k));'); });
  }

  // ── 잔디: 낱 풀잎을 뭉쳐 촘촘히 깐다(길 · 화단 · 도구 걸이 · 수돗가 자리는 비운다). 풀잎 끝이 해를 받아 밝다
  const bladeGeo = (() => { const r = rng(91), pos = [], nor = [], idx = [], NB = 5, SEG = 3;
    for (let b = 0; b < NB; b++) { const a = r() * 6.283, dx = Math.cos(a), dz = Math.sin(a), ox = (r() - 0.5) * 0.9, oz = (r() - 0.5) * 0.9, lean = 0.15 + r() * 0.75, h = 0.62 + r() * 0.38, w = 0.1 + r() * 0.05, base = pos.length / 3;
      for (let s = 0; s <= SEG; s++) { const t = s / SEG, out = lean * t * t * h * 0.7, y = h * t * (1 - 0.18 * t * lean), ww = w * (1 - t * 0.85) * 0.5;
        if (s < SEG) { pos.push(ox + dx * out - dz * ww, y, oz + dz * out + dx * ww, ox + dx * out + dz * ww, y, oz + dz * out - dx * ww); for (let q = 0; q < 2; q++) nor.push(dx * 0.3, 1, dz * 0.3); }
        else { pos.push(ox + dx * out, y, oz + dz * out); nor.push(dx * 0.3, 1, dz * 0.3); } }
      for (let s = 0; s < SEG - 1; s++) { const i = base + s * 2; idx.push(i, i + 1, i + 3, i, i + 3, i + 2); } const i = base + (SEG - 1) * 2; idx.push(i, i + 1, i + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); g.normalizeNormals(); return g; })();
  const free = (x, y, pad = 0) => !((Math.abs(x) < 0.79 + pad && y > 0.12 - pad && y < 1.08 + pad) || (Math.abs(x - X.rack[0]) < 0.84 && y > X.rack[1] - 0.24 && y < X.rack[1] + 0.12) || (Math.abs(x - X.sink[0]) < 0.6 && Math.abs(y - X.sink[1]) < 0.34)
    || Math.hypot(x - X.stool[0], y - X.stool[1]) < 0.22 || Math.hypot(x - X.basket[0], y - X.basket[1]) < 0.17 || Math.hypot(x - (X.sink[0] + 0.98), y - (X.sink[1] - 0.05)) < 0.24 || x < -5.14 || y > 5.3 || x > 8.5);
  const bedD = (x, y) => Math.hypot(Math.max(0, Math.abs(x) - 0.74), Math.max(0, Math.abs(y - 0.6) - 0.44));
  if (Q.grass > 0) {
    const r = rng(303), N = 14000, dummy = new THREE.Object3D(), col = new THREE.Color(), c1 = new THREE.Color(0x55a03a), c2 = new THREE.Color(0x8ccc50), dry = new THREE.Color(0xa9ad58), spots = [];
    for (let k = 0; k < N * 5 && spots.length < N; k++) {
      const near = r() < 0.72, x = near ? -4.6 + r() * 9.2 : -5.1 + r() * 13.4, y = near ? -1.6 + r() * 5.4 : -3.2 + r() * 8.5;
      if (!free(x, y)) continue; const dp = dPath(x, y), pw = pathW(x), n1 = vn(x * 2.6, y * 2.6), edge = dp - pw + (n1 - 0.5) * 0.3;
      if (edge < -0.2 || (edge < 0.06 && r() > (edge + 0.2) / 0.26 * 0.8)) continue;
      const far = Math.max(0, Math.hypot(x, y - 0.6) - 4.2); if (r() < far * 0.22) continue;
      spots.push([x, y, r(), r(), r(), edge, n1]);
    }
    const m = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });      // 화면을 가장 많이 덮는 것이라 가벼운 재질로
    swayOn(m, 0.12, true); leafLight(m, { up: true, k: 0.9, tint: [0.95, 1.0, 0.36] });
    chain(m, (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 0.42 + 0.72 * vL2h;'); });
    const im = new THREE.InstancedMesh(bladeGeo, m, spots.length);
    spots.forEach(([x, y, a, b, cc, edge, n1], i) => {
      const big = vn(x * 0.42 + 3, -y * 0.42), bd = bedD(x, y), long = 1 + 0.7 * Math.max(0, 1 - bd / 0.22) + 0.5 * Math.max(0, 1 - Math.abs(y - 5.2) / 0.35), worn = Math.max(0, 1 - Math.max(0, edge) / 0.7) * (0.35 + 0.65 * n1);
      const s = (0.05 + a * 0.035) * (1 - 0.35 * worn), hgt = (0.075 + b * 0.05) * long * (1 - 0.45 * worn);
      dummy.position.copy(B(x, y, -0.008)); dummy.rotation.set(0, cc * 6.283, 0); dummy.scale.set(s, hgt, s); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
      col.copy(c1).lerp(c2, Math.min(1, 0.15 + big * 0.6 + a * 0.3)).lerp(dry, Math.min(0.75, worn * 0.8 + (b > 0.93 ? 0.3 : 0))); im.setColorAt(i, col); });
    im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; im.count = Math.round(spots.length * Q.grass); scene.add(im); api.grass.push(im);
  }
  // 길 가장자리의 자갈
  { const r = rng(55), g = new THREE.IcosahedronGeometry(1, 0), m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, flatShading: true }), N = 420, im = new THREE.InstancedMesh(g, m, N), dummy = new THREE.Object3D(), col = new THREE.Color(); let i = 0;
    for (let k = 0; k < 9000 && i < N; k++) { const x = -3.4 + r() * 6.8, y = -0.9 + r() * 2.2, e = dPath(x, y) - pathW(x); if (e < -0.3 || e > 0.16 || (e < -0.08 && r() < 0.7) || !free(x, y, 0.02)) continue;
      const s = 0.006 + r() * r() * 0.016; dummy.position.copy(B(x, y, s * 0.3)); dummy.rotation.set(r() * 6, r() * 6, r() * 6); dummy.scale.set(s, s * (0.5 + r() * 0.3), s * (0.7 + r() * 0.5)); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
      const v = 0.55 + r() * 0.35; col.setRGB(v * (0.95 + r() * 0.1), v * 0.93, v * (0.8 + r() * 0.12)); im.setColorAt(i, col); i++; }
    im.count = i; im.castShadow = Q.grass >= 1; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); }
  // 클로버 몇 자리와 민들레 두어 송이: 화단에서 떨어진 곳에만(잡초 날의 잡초와 헷갈리지 않게)
  { const r = rng(404), pos = [], nor = [], idx = [], SEGC = 7;
    for (let l = 0; l < 3; l++) { const a = l * 2.094, cx = Math.cos(a) * 0.55, cz = Math.sin(a) * 0.55, b = pos.length / 3; pos.push(cx, 1, cz); nor.push(0, 1, 0);
      for (let s = 0; s <= SEGC; s++) { const q = s / SEGC * 6.283; pos.push(cx + Math.cos(q) * 0.52, 1 - 0.1 * (1 - Math.cos(q - a)), cz + Math.sin(q) * 0.52); nor.push(Math.cos(q) * 0.3, 1, Math.sin(q) * 0.3); if (s) idx.push(b, b + s + 1, b + s); } }
    { const b = pos.length / 3; pos.push(-0.04, 0, 0, 0.04, 0, 0, 0, 1, 0); nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0); idx.push(b, b + 1, b + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); g.normalizeNormals();
    const m = new THREE.MeshLambertMaterial({ color: 0x4f9440, side: THREE.DoubleSide }); leafLight(m, { k: 0.5 });
    const patches = [[-1.75, 2.5, 0.55], [1.95, 2.9, 0.5], [-3.5, -0.1, 0.45], [3.75, -0.2, 0.45], [0.5, 3.7, 0.6]], N = 330, im = new THREE.InstancedMesh(g, m, N), dummy = new THREE.Object3D(); let i = 0;
    for (let k = 0; k < 4000 && i < N; k++) { const p = patches[k % patches.length], a = r() * 6.283, d = Math.sqrt(r()) * p[2], x = p[0] + Math.cos(a) * d, y = p[1] + Math.sin(a) * d * 0.7; if (!free(x, y, 0.5) || dPath(x, y) < pathW(x) + 0.1) continue;
      const s = 0.016 + r() * 0.012; dummy.position.copy(B(x, y, -0.005)); dummy.rotation.set((r() - 0.5) * 0.3, r() * 6.283, (r() - 0.5) * 0.3); dummy.scale.set(s, 0.05 + r() * 0.045, s); dummy.updateMatrix(); im.setMatrixAt(i++, dummy.matrix); }
    im.count = i; im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; scene.add(im);
    const stemM = new THREE.MeshStandardMaterial({ color: 0x8fb05a, roughness: 0.7 }), yel = new THREE.MeshStandardMaterial({ color: 0xf4c81c, roughness: 0.75 }), puff = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.6 }), lf = new THREE.MeshStandardMaterial({ color: 0x5f9a3c, roughness: 0.7, side: THREE.DoubleSide });
    for (const [x, y, h, kind] of [[-2.05, 2.25, 0.13, 0], [2.3, 2.45, 0.11, 0], [1.55, 3.35, 0.15, 1], [-3.3, 0.35, 0.1, 0]]) { const grp = new THREE.Group(); grp.position.copy(B(x, y, 0));
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.003, h, 5), stemM); st.position.y = h / 2; st.rotation.z = 0.08; grp.add(st);
      const hd = new THREE.Mesh(new THREE.SphereGeometry(kind ? 0.022 : 0.019, 10, 6), kind ? puff : yel); hd.scale.y = kind ? 1 : 0.5; hd.position.set(-0.01, h + 0.004, 0); grp.add(hd);
      for (let q = 0; q < 6; q++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.022, 3, 1), lf); l.rotation.set(-Math.PI / 2 + 0.25, 0, 0); const hold = new THREE.Group(); hold.rotation.y = q * 1.05 + x; l.position.set(0.05, 0.012, 0); hold.add(l); grp.add(hold); }
      grp.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } }); scene.add(grp); }
  }

  // ── 덤불과 나무: 둥근 덩어리 위에 잎 조각을 겹겹이 얹는다. 가장자리가 들쭉날쭉하고 해 쪽이 밝다
  if (Q.cards > 0) { const tr = O('trees'); root.updateMatrixWorld(true);
    const pos = [], nor = [], idx = []; for (let l = 0; l < 3; l++) { const a = [0.3, 1.5, -0.9][l], ca = Math.cos(a), sa = Math.sin(a), b = pos.length / 3, L = [1, 0.8, 0.7][l], w = 0.27;
      for (const [u, v] of [[0.0, 0], [0.42, w], [1, 0], [0.42, -w]]) { pos.push((u * ca - v * sa) * L, (u * sa + v * ca) * L, 0.22 * u * u * (l % 2 ? 1 : -1) + Math.abs(v) * 0.4); nor.push(0, 0, 1); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    const m = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }); swayOn(m, 0.012, true); leafLight(m, { k: 0.3 });
    const seen = new Set(), list = [], v = new THREE.Vector3(), n = new THREE.Vector3(), r = rng(808), sunV = B(...SUN2).normalize();
    tr.traverse((o) => { if (!o.isMesh || !/^(tree_|hedge)/.test(o.material.name)) return; const hedge = o.material.name.startsWith('hedge'), P = o.geometry.attributes.position, Nn = o.geometry.attributes.normal, nm = new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
      o.material.color.multiplyScalar(0.8);
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); const key = Math.round(v.x * 40) + ',' + Math.round(v.y * 40) + ',' + Math.round(v.z * 40); if (seen.has(key)) continue; seen.add(key);
        n.fromBufferAttribute(Nn, i).applyMatrix3(nm).normalize(); if (n.y < -0.55) continue;
        for (let e = 0; e < (hedge ? 2 : 1); e++) { const j = hedge ? 0.09 : 0.2; list.push([v.x + (r() - 0.5) * j * e, v.y + (r() - 0.5) * j * e, v.z + (r() - 0.5) * j * e, n.x, n.y, n.z, hedge, o.material.color.clone()]); } } });
    const im = new THREE.InstancedMesh(g, m, list.length), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), ax = new THREE.Vector3(), mat = new THREE.Matrix4(), sc = new THREE.Vector3(), col = new THREE.Color();
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    list.forEach(([x, y, z, nx, ny, nz, hedge, base], i) => { n.set(nx, ny, nz); q.setFromUnitVectors(Z, n); ax.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); q2.setFromAxisAngle(ax, (r() - 0.5) * 1.3); q.multiply(q2); q2.setFromAxisAngle(Z, r() * 6.283); q.multiply(q2);
      const s = (hedge ? 0.105 : 0.23) * (0.7 + r() * 0.7); v.set(x, y, z).addScaledVector(n, s * 0.3); sc.setScalar(s); mat.compose(v, q, sc); im.setMatrixAt(i, mat);
      const lit = 0.85 + 0.5 * Math.max(0, n.dot(sunV)) + 0.2 * Math.max(0, ny); col.copy(base).multiplyScalar(1.02 * lit * (0.86 + r() * 0.28)); im.setColorAt(i, col); });
    im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false; im.count = Math.round(list.length * Q.cards); scene.add(im); api.cards.push(im);
  }

  // ── 바랜 울타리 · 화단 틀 · 학교 벽: 새것이 아니라 볕과 비를 맞은 것으로
  const weather = (m, body) => chain(m, (sh) => { WP_V(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vL2w;\n${NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>\n{ vec3 w = vL2w; ${body} }`); });
  for (const n of ['fence', 'fence_post']) { const m = M(n); if (!m) continue; m.color.set(n === 'fence' ? 0xe6dac0 : 0xd6c6a8); m.roughness = 0.88;
    weather(m, `float pl = l2h(vec2(floor((w.x + w.z) / 0.135), 3.0)); diffuseColor.rgb *= 0.86 + 0.2 * pl; float gr = l2n(vec2((w.x + w.z) * 40.0, w.y * 3.0)); diffuseColor.rgb *= 0.9 + 0.14 * gr;
      float st = 1.0 - smoothstep(0.05, 0.3 + 0.16 * l2n(vec2((w.x + w.z) * 5.0, 1.0)), w.y); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.62, 0.72, 0.5), st * 0.8);
      float tp = smoothstep(0.75, 1.0, w.y) * l2n(vec2((w.x + w.z) * 9.0, 7.0)); diffuseColor.rgb *= 1.0 - 0.14 * tp;`); }
  for (const n of ['wood_bed', 'wood_bed_b', 'wood_post']) weather(M(n), `float dk = 1.0 - smoothstep(0.0, 0.07 + 0.05 * l2n(w.xz * 9.0), w.y); diffuseColor.rgb *= mix(1.0, 0.58, dk); float top = smoothstep(0.2, 0.262, w.y) * l2n(w.xz * 30.0); diffuseColor.rgb *= 1.0 + 0.1 * top; diffuseColor.rgb *= 0.9 + 0.16 * l2n(vec2(w.x * 3.0 + w.z * 3.0, w.y * 60.0));`);
  for (const n of ['wall', 'wall_base']) weather(M(n), `float streak = l2n(vec2(w.z * 5.0, w.y * 0.5)); float low = 1.0 - smoothstep(0.1, 1.5 + streak, w.y); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.72, 0.74, 0.68), low * (0.35 + 0.5 * streak)); diffuseColor.rgb *= 0.94 + 0.1 * l2n(w.zy * 1.3);`);
  for (const n of ['wood_rack', 'wood_dark']) weather(M(n), 'diffuseColor.rgb *= 0.88 + 0.2 * l2n(vec2((w.x + w.z) * 4.0, w.y * 50.0)); float dk = 1.0 - smoothstep(0.0, 0.12, w.y); diffuseColor.rgb *= mix(1.0, 0.68, dk);');
  { const m = M('can_body'); if (m) { m.roughness = 0.5; m.metalness = 0.2; } const g = M('glove'); if (g) g.color.multiplyScalar(0.94); }
  { const m = M('win'); if (m) { m.color.set(0x54728a); m.roughness = 0.04; m.envMapIntensity = 3.0; } }
  for (const [n, ro] of [['basin', 0.62], ['chrome', 0.3], ['steel', 0.4], ['tile', 0.42]]) { const m = M(n); if (m) m.roughness = ro; }
  { const m = M('basin'); if (m) { m.metalness = 0.25; m.color.set(0xaab4b8); } }
  { const m = M('concrete'); if (m) { m.color.set(0xa9a69d); weather(m, 'float dk = 1.0 - smoothstep(0.0, 0.16 + 0.1 * l2n(w.xz * 7.0), w.y); diffuseColor.rgb *= mix(1.0, 0.7, dk); diffuseColor.rgb *= 0.9 + 0.16 * l2n(vec2(w.x * 6.0 + w.z * 6.0, w.y * 6.0));'); } }      // 번쩍임 없음: 수돗가의 쇠와 타일이 낮은 해를 거울처럼 되쏘지 않게

  // ── 떠다니는 작은 티끌: 빛이 드는 자리에 몇 점, 아주 느리게(연출이 가장 낮으면 없다)
  { const N = 34, r = rng(66), base = new Float32Array(N * 3), pos = new Float32Array(N * 3), g = new THREE.BufferGeometry();
    for (let i = 0; i < N; i++) { const p = B(-1.3 + r() * 2.6, -0.9 + r() * 2.6, 0.35 + r() * 1.0); base[i * 3] = p.x; base[i * 3 + 1] = p.y; base[i * 3 + 2] = p.z; }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const cv = document.createElement('canvas'); cv.width = cv.height = 32; const cg = cv.getContext('2d'), gr = cg.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,246,220,1)'); gr.addColorStop(1, 'rgba(255,246,220,0)'); cg.fillStyle = gr; cg.fillRect(0, 0, 32, 32);
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(cv), size: 0.011, transparent: true, opacity: 0.4, depthWrite: false, sizeAttenuation: true, fog: false })); pts.frustumCulled = false; scene.add(pts);
    api.dust = { pts, base, pos, N }; }

  api.tick = (t, calm, day) => { const d = api.dust; d.pts.visible = !calm && Q.dust && day > 0.5; if (!d.pts.visible) return;
    for (let i = 0; i < d.N; i++) { d.pos[i * 3] = d.base[i * 3] + Math.sin(t * 0.11 + i * 1.7) * 0.12; d.pos[i * 3 + 1] = d.base[i * 3 + 1] + Math.sin(t * 0.07 + i * 2.3) * 0.08; d.pos[i * 3 + 2] = d.base[i * 3 + 2] + Math.cos(t * 0.09 + i) * 0.1; } d.pts.geometry.attributes.position.needsUpdate = true; d.pts.material.opacity = 0.4 * Math.min(1, (day - 0.5) * 2); };
  api.setQuality = (q) => { Q = q; api.grass.forEach((im) => { im.count = Math.round(im.instanceMatrix.count * Q.grass); im.visible = Q.grass > 0; }); api.cards.forEach((im) => { im.count = Math.round(im.instanceMatrix.count * Q.cards); im.visible = Q.cards > 0; }); };
  // 팻말: 아이가 크레파스로 그린 듯한 방울토마토
  api.sign = (g, w, h) => { const r = rng(12); g.fillStyle = '#f8f3e6'; g.fillRect(0, 0, w, h);
    const scr = (fn, colr, n, lw) => { g.strokeStyle = colr; g.lineCap = 'round'; for (let i = 0; i < n; i++) { g.globalAlpha = 0.35 + r() * 0.3; g.lineWidth = lw * (0.6 + r() * 0.8); g.beginPath(); fn(i); g.stroke(); } g.globalAlpha = 1; };
    scr(() => { g.moveTo(36 + r() * 8, 60 + r() * 6); g.quadraticCurveTo(150 + r() * 10, 18 + r() * 12, 286 - r() * 8, 52 + r() * 8); }, '#4f9a3a', 5, 7);
    for (const [cx, cy, rad] of [[92, 150, 52], [196, 138, 46], [258, 186, 34]]) {
      scr(() => { g.moveTo(cx + (r() - 0.5) * 8, cy - rad - 4); g.lineTo(cx + (r() - 0.5) * 16, 46 + r() * 14); }, '#4f9a3a', 3, 5);
      scr((i) => { const a0 = r() * 6.283, rr = rad * (0.2 + (i / 26) * 0.8); g.arc(cx + (r() - 0.5) * 5, cy + (r() - 0.5) * 5, rr, a0, a0 + 2.2 + r() * 2.5); }, '#e23b2a', 26, 9);
      scr(() => { const a0 = r() * 6.283; g.arc(cx + (r() - 0.5) * 4, cy + (r() - 0.5) * 4, rad + (r() - 0.5) * 4, a0, a0 + 3 + r() * 3); }, '#c92a1e', 5, 5);
      scr((i) => { const a = -1.571 + (i - 2) * 0.7; g.moveTo(cx, cy - rad + 4); g.lineTo(cx + Math.cos(a) * 22, cy - rad + 4 + Math.sin(a) * 22 + 12); }, '#3f8a34', 5, 6);
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(cx - rad * 0.35, cy - rad * 0.35, rad * 0.16, rad * 0.1, -0.6, 0, 7); g.fill(); } };
  return api;
}
