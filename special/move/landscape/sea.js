// 바다: 해 뜨기 전의 조용한 바닷가. 물이 천천히 밀려 올라왔다가 물러나고, 느리게 한 번 오르내릴 때마다 해가 조금씩 뜬다.
//
// 밖에서 쓰는 것(관문 2 에서 팔의 높이를 여기에 잇는다)
//   sea.auto = true            혼자 숨 쉰다(편안한 숨의 속도). false 면 setLevel 로 넣은 값을 따른다
//   sea.setLevel(v)            물의 높이 0(물러남) … 1(끝까지 올라옴)
//   sea.level                  지금 화면에 보이는 물의 높이(0~1, 읽기)
//   sea.sun                    해가 뜬 정도 0~1(읽고 쓰기)
//   sea.rule                   { slow, fast, cycles }: 느린 오르내림만 해를 올린다(아래 tick 의 규칙)
//   sea.on('full' | 'jump', fn) 해가 다 떴을 때 / 돌고래가 뛸 때
//   sea.jump()                 돌고래를 바로 뛰게 한다(확인용)
//   sea.applySense(v)          연출 설정 { motion, color, speed, … }
//   sea.tick(dt) · sea.render() · sea.setSize(w, h, dpr) · sea.lower()
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { makeTextures } from './textures.js?v=1';
import { createDolphin } from './dolphin.js?v=1';
import { SKY_VERT, SKY_FRAG, GROUND_VERT, GROUND_FRAG, FINISH } from './shaders.js?v=1';

// 그리는 수준. 느린 기기에서는 한 단계씩 내려간다. 형태 · 재질 · 빛은 그대로 두고 해상도와 덧칠만 줄인다.
const QUALITY = {
  high: { px: 1.5, scale: 1, smaa: true, bloom: true },
  mid: { px: 1.0, scale: 1, smaa: true, bloom: true },
  low: { px: 1.0, scale: 0.72, smaa: false, bloom: true },
};
const LEVEL_LO = -0.095, LEVEL_HI = 0.100;      // 물의 높이(m): 0 과 1 에 해당
const SUN_AZ = 0.115;                            // 해가 뜨는 방위(라디안, 오른쪽으로 조금)
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// 모래의 높이(셰이더의 sandH 와 같은 식. 카메라를 모래 위에 세울 때 쓴다)
function sandH(x, z0) {
  const cusp = 0.5 * Math.sin(x * 0.21 + 1.3) + 0.3 * Math.sin(x * 0.47 - 0.6) + 0.2 * Math.sin(x * 0.83 + 2.1);
  const z = z0 + cusp * 0.55, zm = Math.min(z + 3, 0);
  let h = 0.031 * z - 0.0035 * zm * zm; h += 0.10 * sstep(4.5, 12, z);
  h += 0.008 * Math.sin(x * 0.9 + z * 0.35) * Math.sin(z * 0.6 + 0.4 * Math.sin(x * 0.3));
  return Math.max(h, -9);
}

// 해가 뜬 정도에 따른 색. [s, [r, g, b]] 를 이어서 쓴다(값은 톤을 입히기 전의 빛의 세기)
const KEYS = {
  zen: [[0, [0.006, 0.013, 0.050]], [0.25, [0.012, 0.028, 0.100]], [0.48, [0.020, 0.050, 0.160]], [0.72, [0.028, 0.072, 0.235]], [1, [0.030, 0.090, 0.300]]],
  mid: [[0, [0.022, 0.040, 0.115]], [0.25, [0.055, 0.075, 0.190]], [0.48, [0.090, 0.100, 0.220]], [0.72, [0.075, 0.108, 0.270]], [1, [0.068, 0.150, 0.365]]],
  hor: [[0, [0.070, 0.095, 0.170]], [0.25, [0.300, 0.200, 0.230]], [0.48, [0.600, 0.330, 0.240]], [0.72, [0.580, 0.340, 0.190]], [1, [0.560, 0.380, 0.220]]],
  glow: [[0, [0.060, 0.035, 0.035]], [0.25, [0.300, 0.110, 0.060]], [0.48, [0.500, 0.190, 0.060]], [0.72, [0.450, 0.220, 0.075]], [1, [0.340, 0.200, 0.085]]],
  halo: [[0, [0.000, 0.000, 0.000]], [0.25, [0.120, 0.045, 0.020]], [0.48, [0.500, 0.200, 0.065]], [0.72, [0.700, 0.360, 0.130]], [1, [0.850, 0.540, 0.240]]],
  cLit: [[0, [0.085, 0.085, 0.150]], [0.25, [0.520, 0.230, 0.230]], [0.48, [1.050, 0.430, 0.270]], [0.72, [1.000, 0.540, 0.320]], [1, [0.950, 0.700, 0.480]]],
  cDark: [[0, [0.014, 0.019, 0.048]], [0.25, [0.034, 0.040, 0.090]], [0.48, [0.085, 0.080, 0.150]], [0.72, [0.120, 0.130, 0.240]], [1, [0.170, 0.220, 0.360]]],
  land: [[0, [0.010, 0.014, 0.030]], [0.48, [0.035, 0.036, 0.065]], [1, [0.070, 0.085, 0.120]]],
  disk: [[0, [2.6, 0.75, 0.18]], [0.48, [3.2, 1.05, 0.24]], [0.72, [5.0, 2.6, 0.9]], [1, [7.5, 5.0, 2.6]]],
  sunL: [[0, [0, 0, 0]], [0.46, [0, 0, 0]], [0.6, [0.7, 0.33, 0.13]], [0.8, [1.3, 0.78, 0.40]], [1, [1.7, 1.2, 0.74]]],
};
function key(name, s, out) {
  const k = KEYS[name]; let i = 0; while (i < k.length - 2 && k[i + 1][0] < s) i++;
  const a = k[i], b = k[i + 1], t = sstep(0, 1, clamp01((s - a[0]) / (b[0] - a[0])) * 0.999) * 0 + clamp01((s - a[0]) / (b[0] - a[0]));
  return out.set(a[1][0] + (b[1][0] - a[1][0]) * t, a[1][1] + (b[1][1] - a[1][1]) * t, a[1][2] + (b[1][2] - a[1][2]) * t);
}

export function createSea(canvas, opt = {}) {
  let qName = QUALITY[opt.quality] ? opt.quality : 'high', Q = QUALITY[qName];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.shot });
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;   // 톤과 색 공간은 마지막 단계에서 한 번만
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 16 / 9, 0.1, 14000);
  const CAM = { x: 0, z: 7.3, eye: 1.15, pitch: -6.0 * Math.PI / 180 };
  const camY = sandH(CAM.x, CAM.z) + CAM.eye;

  const tx = makeTextures(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
  const V3 = () => new THREE.Vector3();
  const U = {
    tNoise: { value: tx.noise }, tRipple: { value: tx.ripple },
    uZen: { value: V3() }, uMid: { value: V3() }, uHor: { value: V3() }, uGlow: { value: V3() }, uHalo: { value: V3() }, uCloudLit: { value: V3() }, uCloudDark: { value: V3() }, uLand: { value: V3() }, uSunDisk: { value: V3() },
    uSunDir: { value: V3() }, uCloudT: { value: 0 }, uStars: { value: 1 }, uCover: { value: 0.47 }, uCloudOff: { value: new THREE.Vector2(0.8, 0.7) },
    uLevel: { value: LEVEL_LO }, uT: { value: 0 }, uLobeT: { value: 0 }, uCenter: { value: new THREE.Vector2(CAM.x, CAM.z) },
    uAmb: { value: V3() }, uSkyL: { value: V3() }, uSunL: { value: V3() }, uSunSpec: { value: V3() }, uDeep: { value: V3() }, uFoam: { value: V3() },
    uWetH: { value: LEVEL_HI + 0.02 }, uFilmH: { value: LEVEL_LO }, uRise: { value: 0 }, uFoamy: { value: 0.3 }, uAdv: { value: 0 }, uRip: { value: 0.085 }, uChop: { value: 0 }, uCalm: { value: 0 }, uPath: { value: 0 },
    uSplashA: { value: new THREE.Vector4(0, 0, -1, 0) }, uSplashB: { value: new THREE.Vector4(0, 0, -1, 0) },
  };

  // 하늘: 카메라를 감싼 큰 공
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.ShaderMaterial({ uniforms: U, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, depthTest: false }));
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

  // 땅과 물: 카메라 발밑을 중심으로 퍼지는 부채꼴 그물. 가까울수록 촘촘하다
  {
    const RINGS = 330, SEGS = 300, R0 = 0.6, R1 = 9000, HALF = 1.95;
    const pos = new Float32Array((RINGS + 1) * (SEGS + 1) * 3), idx = [];
    for (let i = 0; i <= RINGS; i++) {
      const r = R0 * Math.pow(R1 / R0, i / RINGS);
      for (let j = 0; j <= SEGS; j++) { const a = -HALF + (2 * HALF * j) / SEGS, k = (i * (SEGS + 1) + j) * 3; pos[k] = Math.sin(a) * r; pos[k + 1] = 0; pos[k + 2] = -Math.cos(a) * r; }
    }
    for (let i = 0; i < RINGS; i++) for (let j = 0; j < SEGS; j++) { const a = i * (SEGS + 1) + j, b = a + 1, c = a + SEGS + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
    const ground = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: GROUND_VERT, fragmentShader: GROUND_FRAG, side: THREE.DoubleSide }));
    ground.frustumCulled = false; scene.add(ground);
  }

  // 돌고래와 그 빛(돌고래만 이 빛을 받는다. 하늘 · 물 · 모래는 셰이더가 스스로 빛을 셈한다)
  const hemi = new THREE.HemisphereLight(0xffffff, 0x223344, 1); scene.add(hemi);
  const sunLight = new THREE.DirectionalLight(0xffffff, 1); scene.add(sunLight); scene.add(sunLight.target);
  const dolphin = createDolphin(scene);
  dolphin.place(-3.6, -15, 0.20);          // 멀리, 빛의 길 왼쪽에서 길 안으로 뛰어든다

  // 덧칠: 번짐(해와 빛의 길) → 마무리(톤 · 채도) → 가장자리 다듬기
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: true });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.3, 0.45, 1.25); composer.addPass(bloom);
  const finish = new ShaderPass(FINISH); composer.addPass(finish);
  const smaa = new SMAAPass(4, 4); composer.addPass(smaa);

  let W = 0, H = 0, last = [1280, 720, 1];
  function setSize(w, h, dpr = 1) {
    last = [w, h, dpr];
    const px = Math.min(dpr, Q.px) * Q.scale, pw = Math.max(2, Math.round(w * px)), ph = Math.max(2, Math.round(h * px));
    bloom.enabled = Q.bloom; smaa.enabled = Q.smaa;
    if (pw === W && ph === H) return; W = pw; H = ph;
    renderer.setPixelRatio(1); renderer.setSize(W, H, false); composer.setSize(W, H);
    camera.aspect = W / H; camera.fov = camera.aspect >= 1.5 ? 48 : camera.aspect >= 1 ? 56 : 70; camera.updateProjectionMatrix();
    dolphin.spray.uniforms.uPx.value = H / (2 * Math.tan((camera.fov * Math.PI) / 360));
  }
  function lower() {
    if (qName === 'low') return false; qName = qName === 'high' ? 'mid' : 'low'; Q = QUALITY[qName]; W = 0; setSize(...last); return true;
  }

  // ── 연출 설정. 가장 낮아도 형태 · 재질 · 빛은 그대로이고, 채도 · 해의 밝기 · 숨의 속도 · 잔움직임만 줄어든다
  const S = { sat: 0.62, sunGain: 0.6, bloom: 0.16, period: 7.0, drift: 0, sway: 0, flow: 0.55, calm: 1 };
  function applySense(v = {}) {
    const c = v.color ?? 0, m = v.motion ?? 0, sp = v.speed ?? 0;
    S.sat = [0.62, 0.82, 1.0][c] ?? 1; S.sunGain = [0.58, 0.8, 1.0][c] ?? 1; S.bloom = [0.14, 0.22, 0.30][c] ?? 0.3;
    S.drift = [0, 0.5, 1][m] ?? 1; S.sway = [0, 0.5, 1][m] ?? 1; S.flow = [0.55, 0.8, 1][m] ?? 1; S.calm = [1, 0.4, 0][m] ?? 0;
    S.period = [7.0, 5.6][sp] ?? 5.6;
  }

  // ── 상태
  const st = {
    t: 0, auto: true, input: 0, level: 0, phase: 0, speed: 0, chop: 0,
    sun: 0, sunTo: 0, full: false, fullT: 0, jumped: false, path: 0,
    wetH: LEVEL_HI + 0.02, filmH: LEVEL_LO, rise: 0, foamy: 0.3, cloudT: 0, waveT: 0, lobeT: 0,
  };
  const rule = { slow: 0.9, fast: 1.6, cycles: 9, autoCounts: true, smooth: 0.07 };   // slow · fast: 물 높이가 1초에 움직이는 양(0~1 기준)
  const fns = { full: [], jump: [] };
  const emit = (n) => fns[n].forEach((f) => f(sea));
  // 혼자 쉬는 숨: 들숨(올라옴) 42%, 날숨(물러남) 58%
  const breath = (ph) => { const f = ph - Math.floor(ph); return f < 0.42 ? 0.5 - 0.5 * Math.cos(Math.PI * f / 0.42) : 0.5 + 0.5 * Math.cos(Math.PI * (f - 0.42) / 0.58); };

  const c1 = V3(), c2 = V3(), c3 = V3();
  function paint() {
    const s = st.sun, u = U;
    key('zen', s, u.uZen.value); key('mid', s, u.uMid.value); key('hor', s, u.uHor.value); key('glow', s, u.uGlow.value); key('halo', s, u.uHalo.value);
    key('cLit', s, u.uCloudLit.value); key('cDark', s, u.uCloudDark.value); key('land', s, u.uLand.value);
    u.uGlow.value.multiplyScalar(0.55 + 0.45 * S.sunGain); u.uHalo.value.multiplyScalar(S.sunGain);
    key('disk', s, u.uSunDisk.value).multiplyScalar(S.sunGain);
    const el = (-6.5 + 13.5 * s) * Math.PI / 180;
    u.uSunDir.value.set(Math.sin(SUN_AZ) * Math.cos(el), Math.sin(el), -Math.cos(SUN_AZ) * Math.cos(el)).normalize();
    key('sunL', s, u.uSunL.value).multiplyScalar(0.55 + 0.45 * S.sunGain);
    // 물과 젖은 모래에 놓이는 해의 빛: 해가 수평선을 넘으면서 생긴다
    u.uSunSpec.value.copy(u.uSunDisk.value).multiplyScalar((0.022 - 0.008 * sstep(0.6, 1.0, s)) * sstep(0.44, 0.62, s));
    // 둘레 빛: 하늘 세 층을 섞은 것
    u.uAmb.value.copy(u.uZen.value).multiplyScalar(0.9).addScaledVector(u.uMid.value, 0.9).addScaledVector(u.uHor.value, 0.42);
    u.uSkyL.value.copy(u.uHor.value).multiplyScalar(0.9).addScaledVector(u.uGlow.value, 1.6);      // 해 쪽 하늘에서 비스듬히 오는 빛
    // 물빛: 하늘빛을 머금은 청록
    c1.copy(u.uZen.value).multiplyScalar(0.55).addScaledVector(u.uMid.value, 0.35);
    u.uDeep.value.set(c1.x * 0.30 + 0.004, c1.y * 0.62 + 0.012, c1.z * 0.50 + 0.016);
    u.uFoam.value.copy(u.uAmb.value).multiplyScalar(0.80).addScaledVector(u.uSunL.value, 0.16);
    u.uStars.value = 1 - sstep(0.05, 0.42, s);
    u.uCover.value = 0.475;
    finish.uniforms.uExp.value = 1.5 - 0.55 * sstep(0.0, 0.6, s);
    finish.uniforms.uSat.value = S.sat; bloom.strength = S.bloom;
    // 돌고래가 받는 빛
    hemi.color.setRGB(u.uAmb.value.x * 1.3, u.uAmb.value.y * 1.3, u.uAmb.value.z * 1.3); hemi.groundColor.setRGB(u.uDeep.value.x * 3, u.uDeep.value.y * 3, u.uDeep.value.z * 3); hemi.intensity = 1.6;
    sunLight.color.setRGB(u.uSunL.value.x, u.uSunL.value.y, u.uSunL.value.z); sunLight.intensity = 2.2;
    sunLight.position.copy(u.uSunDir.value).multiplyScalar(50).add(c2.set(-2, 0, -15)); sunLight.target.position.set(-2, 0, -15);
    dolphin.spray.uniforms.uCol.value.setRGB(u.uFoam.value.x * 2.0, u.uFoam.value.y * 2.0, u.uFoam.value.z * 2.0);
  }

  function tick(dt) {
    dt = Math.min(dt, 0.1); st.t += dt;
    // 1) 물의 높이
    const before = st.level;
    if (st.auto) { st.phase += dt / S.period; st.input = breath(st.phase); }
    st.level += (st.input - st.level) * (1 - Math.exp(-dt / rule.smooth));
    const dv = st.level - before, sp = Math.abs(dv) / dt;
    st.speed += (sp - st.speed) * (1 - Math.exp(-dt / 0.35));
    // 2) 해: 느린 오르내림만 해를 올린다. 물 높이가 움직인 거리를 세되, 빠를수록 덜 세고 fast 를 넘으면 세지 않는다.
    //    느리게 끝에서 끝까지 한 번 오르내리면(거리 2) 해가 1 / cycles 만큼 오른다. 빨리 흔들면 물만 찰랑인다(chop).
    const slow = 1 - sstep(rule.slow, rule.fast, st.speed);
    if (!st.auto || rule.autoCounts) st.sunTo = clamp01(st.sunTo + (Math.abs(dv) * slow) / (2 * rule.cycles));
    st.sun += (st.sunTo - st.sun) * (1 - Math.exp(-dt / 1.4));
    if (st.sunTo >= 1 && st.sun > 0.997) st.sun = 1;
    st.chop += (clamp01((st.speed - rule.slow) / 1.5) - st.chop) * (1 - Math.exp(-dt / 0.5));
    // 3) 해가 다 뜨면: 빛의 길이 놓이고, 돌고래가 한 번 뛴다
    if (!st.full && st.sun >= 0.992) { st.full = true; st.fullT = 0; emit('full'); }
    if (st.full) {
      st.fullT += dt; st.path = sstep(0.3, 4.0, st.fullT);
      if (!st.jumped && st.fullT > 3.2) { st.jumped = true; dolphin.jump(); emit('jump'); }
    } else st.path = 0;
    // 4) 젖은 자리: 물이 닿은 가장 높은 곳까지 젖어 있고(천천히 마른다), 물러난 바로 뒤에는 얇은 물막이 남는다(천천히 빠진다)
    const h = LEVEL_LO + (LEVEL_HI - LEVEL_LO) * st.level;
    st.wetH = Math.max(h + 0.004, st.wetH - 0.0004 * dt);
    st.filmH = Math.max(h, st.filmH - 0.019 * dt);
    const vel = dv / dt;
    st.rise += (clamp01(vel * 2.2) - st.rise) * (1 - Math.exp(-dt / 0.45));
    st.foamy += ((vel > 0.02 ? 1 : 0.12) - st.foamy) * (1 - Math.exp(-dt / (vel > 0.02 ? 0.9 : 2.6)));
    // 5) 잔움직임
    st.waveT += dt * S.flow; st.lobeT += dt * (0.35 + 0.65 * S.flow); st.cloudT += dt * 0.0007 * S.drift;
    dolphin.tick(dt);

    U.uLevel.value = h; U.uT.value = st.waveT; U.uLobeT.value = st.lobeT; U.uCloudT.value = st.cloudT;
    U.uWetH.value = st.wetH; U.uFilmH.value = st.filmH; U.uRise.value = st.rise; U.uFoamy.value = st.foamy; U.uChop.value = st.chop; U.uCalm.value = S.calm; U.uPath.value = st.path;
    U.uAdv.value = (h / 0.031) * 0.85;
    const sa = dolphin.state.splash[0], sb = dolphin.state.splash[1];
    U.uSplashA.value.set(sa.x, sa.z, sa.age, sa.power); U.uSplashB.value.set(sb.x, sb.z, sb.age, sb.power);
    paint();
    // 카메라: 물가에 선 아이의 눈높이. 움직임 설정이 높을 때만 아주 조금 숨 쉬듯 흔들린다
    const sw = S.sway;
    camera.position.set(CAM.x + 0.012 * sw * Math.sin(st.t * 0.31), camY + 0.008 * sw * Math.sin(st.t * 0.47 + 1), CAM.z);
    camera.rotation.set(CAM.pitch + 0.0016 * sw * Math.sin(st.t * 0.39 + 2), 0.0022 * sw * Math.sin(st.t * 0.23), 0, 'YXZ');
    camera.updateMatrixWorld();
  }
  function render() { composer.render(); }

  const sea = {
    renderer, scene, camera, dolphin, uniforms: U, state: st, rule, tick, render, setSize, lower, applySense,
    get auto() { return st.auto; },
    set auto(v) {
      v = !!v; if (v === st.auto) return; st.auto = v;
      if (v) { const x = clamp01(st.level); st.phase = Math.floor(st.phase) + (0.42 * Math.acos(1 - 2 * x)) / Math.PI; }   // 지금 높이에서 끊김 없이 이어 쉰다
    },
    setLevel(v) { if (Number.isFinite(v)) st.input = clamp01(v); },
    get level() { return st.level; },
    get sun() { return st.sun; },
    set sun(v) { st.sun = st.sunTo = clamp01(v); if (st.sun < 0.99) { st.full = false; st.jumped = false; st.path = 0; } },
    get quality() { return qName; },
    on(name, fn) { if (fns[name]) fns[name].push(fn); },
    jump() { return dolphin.jump(); },
  };
  setSize(opt.width || 1280, opt.height || 720, opt.dpr || 1);
  applySense(opt.sense);
  tick(1e-3);
  return sea;
}
