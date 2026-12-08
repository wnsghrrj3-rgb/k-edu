// 무대: 네 풍경이 함께 쓰는 것. 그리는 기계 · 무늬 · 덧칠(번짐 → 마무리 → 가장자리 다듬기) · 그리는 수준 · 연출 설정 · 풍경 사이의 넘어감.
// 풍경(place)은 자기 장면과 카메라, tick(dt), look{ exp, bloom }, resize(w, h), setLevel(v), auto 를 가진다.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { makeTextures } from './textures.js?v=2';
import { FINISH } from './shaders.js?v=2';

// 그리는 수준. 느린 기기에서는 한 단계씩 내려간다. 형태 · 재질 · 빛은 그대로 두고 해상도와 덧칠만 줄인다.
const QUALITY = {
  high: { px: 1.5, scale: 1, smaa: true, bloom: true, shadow: 2048 },
  mid: { px: 1.0, scale: 1, smaa: true, bloom: true, shadow: 2048 },
  low: { px: 1.0, scale: 0.72, smaa: false, bloom: true, shadow: 1024 },
};
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

// 풍경 하나를 그리거나, 넘어가는 동안에는 두 풍경을 각각 그려 천천히 겹친다
class PlacePass extends Pass {
  constructor(stage) {
    super(); this.stage = stage; this.needsSwap = true; this.clear = true;
    const opt = { type: THREE.HalfFloatType, depthBuffer: true };
    this.a = new THREE.WebGLRenderTarget(4, 4, opt); this.b = new THREE.WebGLRenderTarget(4, 4, opt);
    this.mix = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { tA: { value: null }, tB: { value: null }, k: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      // 위에서 아래로 아주 넓게 번지는 겹침: 하늘이 먼저 바뀌고 땅이 뒤따른다
      fragmentShader: 'uniform sampler2D tA, tB; uniform float k; varying vec2 vUv; void main(){ float m = smoothstep(0.0, 1.0, k * 1.5 - (1.0 - vUv.y) * 0.5); gl_FragColor = vec4(mix(texture2D(tA, vUv).rgb, texture2D(tB, vUv).rgb, m), 1.0); }',
      depthTest: false, depthWrite: false,
    }));
  }
  setSize(w, h) { this.a.setSize(w, h); this.b.setSize(w, h); }
  render(renderer, writeBuffer) {
    const s = this.stage, out = this.renderToScreen ? null : writeBuffer;
    if (!s.next) { renderer.setRenderTarget(out); renderer.clear(); renderer.render(s.cur.scene, s.cur.camera); return; }
    renderer.setRenderTarget(this.a); renderer.clear(); renderer.render(s.cur.scene, s.cur.camera);
    renderer.setRenderTarget(this.b); renderer.clear(); renderer.render(s.next.scene, s.next.camera);
    const u = this.mix.material.uniforms; u.tA.value = this.a.texture; u.tB.value = this.b.texture; u.k.value = ease(s.trans.k);
    renderer.setRenderTarget(out); this.mix.render(renderer);
  }
}

export function createStage(canvas, opt = {}) {
  let qName = QUALITY[opt.quality] ? opt.quality : 'high', Q = QUALITY[qName];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.shot });
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;   // 톤과 색 공간은 마지막 단계에서 한 번만
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const tx = makeTextures(Math.min(8, renderer.capabilities.getMaxAnisotropy()));

  const stage = {
    renderer, tx, shot: !!opt.shot, cur: null, next: null, trans: null, places: {}, makers: {},
    // 연출 설정. 가장 낮아도 형태 · 재질 · 빛은 그대로이고, 채도 · 해의 밝기 · 숨의 속도 · 잔움직임만 줄어든다
    S: { sat: 0.62, sunGain: 0.58, bloom: 0.14, period: 7.0, drift: 0, sway: 0, flow: 0.55, calm: 1, travel: 0, praise: 0 },
    get quality() { return qName; }, get Q() { return Q; },
  };
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: true });
  const composer = new EffectComposer(renderer, rt);
  const pass = new PlacePass(stage); composer.addPass(pass);
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.3, 0.45, 1.25); composer.addPass(bloom);
  const finish = new ShaderPass(FINISH); composer.addPass(finish);
  const smaa = new SMAAPass(4, 4); composer.addPass(smaa);

  let W = 0, H = 0, last = [1280, 720, 1];
  stage.setSize = (w, h, dpr = 1) => {
    last = [w, h, dpr];
    const px = Math.min(dpr, Q.px) * Q.scale, pw = Math.max(2, Math.round(w * px)), ph = Math.max(2, Math.round(h * px));
    bloom.enabled = Q.bloom; smaa.enabled = Q.smaa;
    if (pw === W && ph === H) return; W = pw; H = ph;
    renderer.setPixelRatio(1); renderer.setSize(W, H, false); composer.setSize(W, H);
    for (const p of Object.values(stage.places)) p.resize(W, H);
  };
  stage.lower = () => { if (qName === 'low') return false; qName = qName === 'high' ? 'mid' : 'low'; Q = QUALITY[qName]; W = 0; stage.setSize(...last); return true; };
  stage.applySense = (v = {}) => {
    const S = stage.S, c = v.color ?? 0, m = v.motion ?? 0, sp = v.speed ?? 0;
    S.sat = [0.62, 0.82, 1.0][c] ?? 1; S.sunGain = [0.58, 0.8, 1.0][c] ?? 1; S.bloom = [0.14, 0.22, 0.30][c] ?? 0.3;
    S.drift = [0, 0.5, 1][m] ?? 1; S.sway = [0, 0.5, 1][m] ?? 1; S.flow = [0.55, 0.8, 1][m] ?? 1; S.calm = [1, 0.4, 0][m] ?? 0;
    S.travel = [0, 0.6, 1][m] ?? 1;          // 넘어갈 때 카메라가 옮겨 가는 정도(가장 낮으면 제자리에서 겹치기만)
    S.period = [7.0, 5.6][sp] ?? 5.6; S.praise = v.praise ?? 0;
  };
  stage.applySense(opt.sense);

  // 풍경: 처음 쓸 때 만든다
  stage.define = (name, make) => { stage.makers[name] = make; };
  stage.get = (name) => {
    if (!stage.places[name]) { if (!stage.makers[name]) return null; const p = stage.makers[name](stage); p.name = name; p.travel = 0; stage.places[name] = p; if (W) p.resize(W, H); p.tick(1e-3); }
    return stage.places[name];
  };
  stage.use = (name) => { const p = stage.get(name); if (!p) return null; stage.cur = p; stage.next = null; stage.trans = null; p.travel = 0; return p; };
  // 다음 풍경으로 천천히 넘어간다. 떠나는 풍경의 카메라는 앞으로(travel 0 → 1), 닿는 풍경의 카메라는 뒤에서 제자리로(-1 → 0)
  stage.go = (name, sec = 5) => {
    if (stage.next || !stage.cur || stage.cur.name === name) return false; const p = stage.get(name); if (!p) return false;
    stage.next = p; stage.trans = { k: 0, sec: Math.max(0.2, sec) }; p.travel = -1; return true;
  };
  stage.on = null;      // 풍경이 바뀌면 부른다(main 이 입력을 새 풍경에 잇는다)
  stage.tick = (dt) => {
    stage.cur.tick(dt);
    if (stage.next) {
      const t = stage.trans; t.k = Math.min(1, t.k + dt / t.sec);
      stage.cur.travel = ease(t.k); stage.next.travel = ease(t.k) - 1; stage.next.tick(dt);
      if (t.k >= 1) { stage.cur.travel = 0; stage.cur = stage.next; stage.next = null; stage.trans = null; stage.cur.travel = 0; if (stage.on) stage.on(stage.cur); }
    }
  };
  stage.render = () => {
    const a = stage.cur.look, b = stage.next ? stage.next.look : a, k = stage.trans ? ease(stage.trans.k) : 0;
    finish.uniforms.uExp.value = a.exp + (b.exp - a.exp) * k; finish.uniforms.uSat.value = stage.S.sat; bloom.strength = a.bloom + (b.bloom - a.bloom) * k;
    composer.render();
  };
  stage.setSize(opt.width || 1280, opt.height || 720, opt.dpr || 1);
  return stage;
}
