/* 독립군의 1920년 · 날씨(2026-12-07) — 여름 소나기 · 번개 · 비구름 · 젖은 빛
   설계 B-6 3장: 「신호. 그리고 비가 쏟아진다. 비를 틈타 빠진다.」 — 비는 카메라를 따라다니는 빗줄기(선 하나로 그리기 한 번) + 땅에 튀는 물방울.
   번개는 「하늘이 먼저 희미하게 깜박이고(예고) → 크게 번쩍」 — 놀이(번쩍일 때 서 있으면 들킨다)가 예고를 쓴다.
   set({ rain, dark }) 는 목표값, 실제 값은 천천히 따라간다. 한 줄 가운데 슬래시 두 개 주석 금지. */
import * as THREE from 'three';
import { clamp, lerp, canvasTex, noise, tone } from '../scene/kit.js';

export function makeWeather({ scene, cam, sun, hemi, sky, mute = false, lite = false }) {
  const N = lite ? 1400 : 3600, BOX = 46, H = 30;
  const pos = new Float32Array(N * 6), seeds = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { seeds[i * 3] = (Math.random() - 0.5) * BOX * 2; seeds[i * 3 + 1] = Math.random() * H; seeds[i * 3 + 2] = (Math.random() - 0.5) * BOX * 2; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xc8d4e0, transparent: true, opacity: 0, depthWrite: false, fog: true })); lines.frustumCulled = false; lines.renderOrder = 4; scene.add(lines);
  /* 땅에 튀는 물방울 */
  const stex = canvasTex(32, 32, (q) => { const r = q.createRadialGradient(16, 18, 0, 16, 18, 14); r.addColorStop(0, 'rgba(230,240,250,.9)'); r.addColorStop(1, 'rgba(230,240,250,0)'); q.fillStyle = r; q.fillRect(0, 0, 32, 32); });
  const splashes = []; for (let i = 0; i < (lite ? 30 : 70); i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: stex, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); splashes.push({ s, t: 1 }); }
  /* 번개 번쩍임(화면 전체를 하얗게) */
  const flashEl = document.createElement('div'); flashEl.style.cssText = 'position:fixed;inset:0;pointer-events:none;background:#eef4ff;opacity:0;z-index:4;mix-blend-mode:screen'; document.body.appendChild(flashEl);
  const W = { rain: 0, dark: 0, rainT: 0, darkT: 0, lightning: false, nextBolt: 6, warnT: 0, boltT: 0, onBolt: null, onWarn: null, ground: (x, z) => 0, soundT: 0, base: null };
  function snapBase() { W.base = { hemiI: hemi.intensity, sunI: sun.intensity, hemiC: hemi.color.getHex(), sunC: sun.color.getHex(), fogC: scene.fog.color.getHex(), fogN: scene.fog.near, fogF: scene.fog.far }; }
  function set(o) { if (o.rain != null) W.rainT = o.rain; if (o.dark != null) W.darkT = o.dark; if (o.lightning != null) { W.lightning = o.lightning; W.nextBolt = o.firstBolt != null ? o.firstBolt : 5 + Math.random() * 4; } if (o.now) { W.rain = W.rainT; W.dark = W.darkT; } if (!W.base || o.rebase) snapBase(); }
  function clear() { W.rain = W.rainT = W.dark = W.darkT = 0; W.lightning = false; W.warnT = W.boltT = 0; lines.material.opacity = 0; for (const s of splashes) s.s.visible = false; flashEl.style.opacity = 0; W.base = null; }
  const cDark = new THREE.Color(0x4a5460), cFog = new THREE.Color(0x7c8690), tmp = new THREE.Color();
  function update(dt, t) {
    W.rain += (W.rainT - W.rain) * Math.min(1, dt * 0.45); W.dark += (W.darkT - W.dark) * Math.min(1, dt * 0.35);
    const k = W.rain, d = W.dark;
    /* 빛 · 안개 · 하늘: 처음 값(base)에서 어두운 비 빛으로 */
    if (W.base && (d > 0.002 || W.darkT > 0)) { const b = W.base; hemi.intensity = lerp(b.hemiI, b.hemiI * 0.55, d); sun.intensity = lerp(b.sunI, b.sunI * 0.18, d); tmp.set(b.fogC).lerp(cFog, d); scene.fog.color.copy(tmp); scene.fog.near = lerp(b.fogN, 18, d * 0.9); scene.fog.far = lerp(b.fogF, 150, d * 0.85); tmp.set(b.hemiC).lerp(cDark, d * 0.6); hemi.color.copy(tmp); }
    if (sky && W.darkT > 0 && Math.floor(t * 2) !== Math.floor((t - dt) * 2)) { sky.paint(lerpHex(0x5f9fe0, 0x5a6470, d), lerpHex(0xdfeaf2, 0x8a949c, d), lerpHex(0xfff0c8, 0x9aa4ac, d), [-0.5, 0.35, 0.4], 0.45 * (1 - d)); sky.setClouds(lerpHex(0xffffff, 0x6a7480, d), lerp(0.9, 1, d)); }
    /* 빗줄기: 카메라 둘레 상자 안에서 떨어진다 */
    lines.material.opacity = 0.55 * k; lines.visible = k > 0.02;
    if (lines.visible) { const cx = cam.position.x, cy = cam.position.y, cz = cam.position.z, fall = 26, wind = 3.5, len = 0.9 + k * 0.7;
      for (let i = 0; i < N; i++) { let y = seeds[i * 3 + 1] - fall * dt; if (y < 0) y += H; seeds[i * 3 + 1] = y; const x = cx + seeds[i * 3], z = cz + seeds[i * 3 + 2], yy = cy - 12 + y, o = i * 6; pos[o] = x; pos[o + 1] = yy; pos[o + 2] = z; pos[o + 3] = x - wind * 0.04; pos[o + 4] = yy - len; pos[o + 5] = z + 0.02; }
      g.attributes.position.needsUpdate = true;
      for (const s of splashes) { if (s.t >= 1) { if (Math.random() < k * 0.6) { const a = Math.random() * 6.28, r = 3 + Math.random() * 24, x = cam.position.x + Math.cos(a) * r, z = cam.position.z + Math.sin(a) * r; s.s.position.set(x, W.ground(x, z) + 0.15, z); s.t = 0; s.s.visible = true; } else continue; } s.t += dt * 4; const sc = 0.2 + s.t * 0.5; s.s.scale.set(sc, sc * 0.5, 1); s.s.material.opacity = (1 - s.t) * 0.7 * k; if (s.t >= 1) s.s.visible = false; } }
    else for (const s of splashes) s.s.visible = false;
    /* 빗소리(잔 소음을 겹쳐서) · 천둥 */
    if (!mute && k > 0.05) { W.soundT -= dt; if (W.soundT <= 0) { W.soundT = 0.35; noise(0.5, 0.05 * k, 2600 + Math.random() * 900); noise(0.5, 0.03 * k, 900); } }
    /* 번개: 예고(희미한 깜박임) → 번쩍 → 천둥 */
    let fl = 0;
    if (W.lightning) { W.nextBolt -= dt;
      if (W.nextBolt <= 1.1 && W.warnT <= 0 && W.boltT <= 0) { W.warnT = 1.1; if (W.onWarn) W.onWarn(); }
      if (W.warnT > 0) { W.warnT -= dt; fl = Math.max(fl, (Math.sin(t * 40) > 0.6 ? 0.12 : 0.03)); if (W.warnT <= 0) { W.boltT = 0.35; W.nextBolt = 6 + Math.random() * 5; if (W.onBolt) W.onBolt(); if (!mute) { setTimeout(() => { tone(60, 34, 1.6, 'sine', 0.3); noise(1.8, 0.22, 140); }, 500 + Math.random() * 600); } } } }
    if (W.boltT > 0) { W.boltT -= dt; fl = Math.max(fl, W.boltT > 0.25 ? 0.85 : W.boltT > 0.12 ? 0.2 : 0.55); }
    flashEl.style.opacity = fl; if (fl > 0.3 && W.base) hemi.intensity = W.base.hemiI * 2.2;
    return { flash: W.boltT > 0, warn: W.warnT > 0 };
  }
  const lerpHex = (a, b, t) => tmp.set(a).lerp(new THREE.Color(b), t).getHex();
  return { set, update, clear, get rain() { return W.rain; }, get dark() { return W.dark; }, get flashing() { return W.boltT > 0; }, get warning() { return W.warnT > 0; }, set onBolt(f) { W.onBolt = f; }, set onWarn(f) { W.onWarn = f; }, set ground(f) { W.ground = f; }, snapBase };
}
