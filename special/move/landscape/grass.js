// 풀: 같은 잎 하나를 수없이 깐다. 잎은 늘 보는 쪽을 향해 서서 빈틈이 없고, 멀수록 넓어져 풀밭이 이어진다.
import * as THREE from 'three';

// 땅의 빛(풀 · 꽃 · 땅 셰이더가 함께 쓴다): 해 + 하늘빛 + 구름 그늘 + 먼 곳의 공기
export const LAND = /* glsl */`
uniform vec3 uSunL, uSkyL, uFogCol, uSunDirL;
uniform float uFogK, uShadeT;
uniform sampler2D tNoise;
float cloudShade(vec2 p) { float n = texture2D(tNoise, p * 0.0052 + vec2(uShadeT + 0.37, uShadeT * 0.4 + 0.11)).r; return 1.0 - 0.45 * smoothstep(0.46, 0.66, n); }
vec3 airFog(vec3 c, float dist) { float f = 1.0 - exp(-dist * uFogK); return mix(c, uFogCol, f); }
`;
export function landUniforms(tx) {
  return { tNoise: { value: tx.noise }, uSunL: { value: new THREE.Vector3(2.4, 2.2, 1.9) }, uSkyL: { value: new THREE.Vector3(0.5, 0.65, 0.9) }, uFogCol: { value: new THREE.Vector3(0.6, 0.7, 0.85) }, uSunDirL: { value: new THREE.Vector3(0.4, 0.7, 0.3) }, uFogK: { value: 0.004 }, uShadeT: { value: 0 } };
}

// pts: [x, y, z, 크기] × n
export function createGrass(pts, LU, opt = {}) {
  const n = pts.length / 4, ROWS = opt.rows || 4;
  const pos = [], idx = [];
  for (let i = 0; i <= ROWS; i++) { const t = i / ROWS; pos.push(-0.5, t, 0, 0.5, t, 0); }
  for (let i = 0; i < ROWS; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.InstancedBufferGeometry(); g.instanceCount = n;
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  g.setAttribute('aPos', new THREE.InstancedBufferAttribute(pts, 4));
  const rnd = new Float32Array(n * 4); let s = opt.seed || 5; for (let i = 0; i < rnd.length; i++) { s = (s * 16807) % 2147483647; rnd[i] = s / 2147483647; }
  g.setAttribute('aRnd', new THREE.InstancedBufferAttribute(rnd, 4));
  const U = {
    ...LU, uT: { value: 0 }, uWind: { value: 1 }, uGust: { value: new THREE.Vector3(-999, 0, 0) }, uGrow: { value: 1 },
    uH: { value: opt.height || 0.34 }, uW: { value: opt.width || 0.016 }, uWiden: { value: opt.widen ?? 0.16 },
    uRoot: { value: new THREE.Vector3(...(opt.root || [0.030, 0.075, 0.018])) }, uTip: { value: new THREE.Vector3(...(opt.tip || [0.22, 0.34, 0.07])) }, uDry: { value: new THREE.Vector3(...(opt.dry || [0.34, 0.33, 0.10])) },
    uGrowAt: { value: new THREE.Vector4(0, 0, 9999, 0) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, side: THREE.DoubleSide,
    vertexShader: /* glsl */`
      attribute vec4 aPos, aRnd; varying vec3 vCol; varying float vDist;
      uniform float uT, uWind, uGrow, uH, uW, uWiden; uniform vec3 uGust, uRoot, uTip, uDry; uniform vec4 uGrowAt;
      ${LAND}
      void main() {
        float t = position.y;
        vec3 root = aPos.xyz;
        float dist = distance(root, cameraPosition);
        float grow = uGrow * (uGrowAt.w > 0.0 ? smoothstep(uGrowAt.z, uGrowAt.z * 0.35, distance(root.xz, uGrowAt.xy) + (aRnd.w - 0.5) * 1.5) * uGrowAt.w : 1.0);
        float h = uH * (0.55 + 0.9 * aRnd.y) * aPos.w * grow;
        vec3 toCam = normalize(vec3(cameraPosition.x - root.x, 0.0, cameraPosition.z - root.z) + vec3(1e-4));
        vec3 side = vec3(toCam.z, 0.0, -toCam.x);
        float ang = aRnd.x * 6.2832;
        vec2 lean = vec2(cos(ang), sin(ang)) * (0.10 + 0.34 * aRnd.z);
        float sway = sin(uT * 1.25 + root.x * 0.33 + root.z * 0.27 + aRnd.w * 2.0) * 0.6 + sin(uT * 2.3 + root.x * 0.9 - root.z * 0.6) * 0.25;
        float gust = uGust.z * exp(-pow((root.x * 0.5 + root.z * 0.866 - uGust.x) / 7.0, 2.0));
        vec2 wind = vec2(0.5, 0.866) * ((0.10 + 0.10 * sway) * uWind + gust * (0.75 + 0.15 * sway));
        vec2 bend = (lean + wind) * t * t * h;
        float wd = uW * (1.0 + dist * uWiden) * aPos.w * (1.0 - 0.86 * t * t);
        vec3 p = root + side * position.x * wd + vec3(bend.x, h * t * (1.0 - 0.35 * dot(lean + wind, lean + wind) * t), bend.y);
        vec3 c = mix(uRoot, mix(uTip, uDry, smoothstep(0.55, 1.0, aRnd.z) * 0.7), t * (0.55 + 0.45 * t));
        c *= 0.70 + 0.45 * aRnd.y;
        vec4 pv = texture2D(tNoise, root.xz * 0.021 + 0.3);
        c = mix(c, c * vec3(0.55, 0.80, 0.75), smoothstep(0.42, 0.68, pv.r));          // 짙은 풀 무리
        c = mix(c, uDry * (0.5 + 0.6 * t), smoothstep(0.55, 0.78, pv.b) * 0.5);        // 마른 풀 무리
        float sh = cloudShade(root.xz);
        // 잎은 얇아서 해를 등져도 빛이 비쳐 든다
        vec3 light = uSkyL * (0.35 + 0.65 * t) + uSunL * sh * (0.30 + 0.50 * t + 0.25 * gust);
        vCol = c * light; vDist = dist;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */`
      precision highp float; varying vec3 vCol; varying float vDist;
      ${LAND}
      void main() { gl_FragColor = vec4(airFog(vCol, vDist), 1.0); }`,
  });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false;
  return { mesh, uniforms: U };
}
