// 둘 사이에 생기는 것. 모두 부드럽고 느리다. 번쩍이거나 터지지 않는다.
//   fx.rainbow.amount = 0…1   (팔을 들고 있는 동안 또렷해진다)
import * as THREE from 'three';

const RAINBOW_FRAG = /* glsl */`
precision highp float; varying vec2 vP; uniform float uAmt, uReveal, uSoft, uR0, uR1;
vec3 band(float t) {
  vec3 c0 = vec3(0.56, 0.40, 0.86), c1 = vec3(0.30, 0.52, 0.92), c2 = vec3(0.30, 0.74, 0.50), c3 = vec3(0.96, 0.84, 0.30), c4 = vec3(0.98, 0.56, 0.22), c5 = vec3(0.93, 0.28, 0.26);
  float x = t * 5.0; vec3 c = mix(c0, c1, smoothstep(0.0, 1.0, x)); c = mix(c, c2, smoothstep(1.0, 2.0, x)); c = mix(c, c3, smoothstep(2.0, 3.0, x)); c = mix(c, c4, smoothstep(3.0, 4.0, x)); c = mix(c, c5, smoothstep(4.0, 5.0, x)); return c;
}
void main() {
  float r = length(vP), t = (r - uR0) / (uR1 - uR0), ang = atan(vP.y, -vP.x) / 3.14159265;      // 0 = 왼쪽 끝 … 1 = 오른쪽 끝
  float edge = smoothstep(0.0, 0.22, t) * smoothstep(1.0, 0.78, t);
  float foot = smoothstep(0.0, 0.16, ang) * smoothstep(1.0, 0.84, ang);
  float rev = smoothstep(uReveal * 1.25 - 0.25, uReveal * 1.25, 1.0 - ang) ;
  rev = 1.0 - smoothstep(uReveal * 1.3 - 0.3, uReveal * 1.3, ang);
  float a = edge * foot * rev * uAmt;
  vec3 c = band(clamp(t, 0.0, 1.0)); c = mix(vec3(dot(c, vec3(0.3, 0.5, 0.2))) * 1.15 + 0.08, c, mix(0.55, 1.0, uSoft));
  gl_FragColor = vec4(c * (0.80 + 0.25 * uSoft), a * (0.50 + 0.28 * uSoft));
}`;

export function createEffects(scene, S) {
  const fx = { tick };
  // 무지개: 둘 사이, 보는 쪽을 향해 선다
  const R0 = 0.80, R1 = 1.0;
  const rb = new THREE.Mesh(new THREE.RingGeometry(R0, R1, 120, 1, 0, Math.PI), new THREE.ShaderMaterial({
    uniforms: { uAmt: { value: 0 }, uReveal: { value: 0 }, uSoft: { value: 1 }, uR0: { value: R0 }, uR1: { value: R1 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: RAINBOW_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  }));
  rb.renderOrder = 5; rb.visible = false; scene.add(rb);
  fx.rainbow = { mesh: rb, amount: 0, now: 0, reveal: 0, set(center, half, height, faceTo) { rb.position.copy(center); rb.scale.set(half / ((R0 + R1) / 2), height / R1, 1); rb.lookAt(faceTo.x, center.y, faceTo.z); } };

  function tick(dt) {
    const r = fx.rainbow, soft = 0.35 + 0.65 * S.sat;      // 가장 낮은 연출에서는 옅다. 그래도 분명히 보인다
    r.now += (r.amount - r.now) * (1 - Math.exp(-dt / 0.9));
    r.reveal = r.amount > 0.02 ? Math.min(1, r.reveal + dt / 2.4) : Math.max(0, r.reveal - dt / 3.5);
    const u = rb.material.uniforms; u.uAmt.value = Math.min(1, r.now * 1.15) * Math.min(1, r.reveal * 3); u.uReveal.value = r.amount > 0.02 ? r.reveal : 1; u.uSoft.value = soft;
    if (r.amount <= 0.02) u.uAmt.value = Math.min(1, r.now * 1.15) * r.reveal;
    rb.visible = u.uAmt.value > 0.003;
  }
  return fx;
}
