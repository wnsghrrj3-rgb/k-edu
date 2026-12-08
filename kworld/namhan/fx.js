/* 남한산성 · 눈 · 불 · 횃불 · 길(2026-12-08). 한 줄 가운데 슬래시 두 개 주석 금지. */
import * as THREE from 'three';
import { clamp, lerp, ART, art, canvasTex } from '../scene/kit.js';
import { Hq } from './map.js';

/* ───── 길(꺾은선) ───── */
export function path(pts) { const segs = []; let L = 0; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push({ a, b, l, s0: L }); L += l; } return { pts, segs, L,
  at(s) { s = clamp(s, 0, L); let sg = segs[segs.length - 1]; for (const q of segs) if (s <= q.s0 + q.l) { sg = q; break; } const t = sg.l ? (s - sg.s0) / sg.l : 0; return [lerp(sg.a[0], sg.b[0], t), lerp(sg.a[1], sg.b[1], t), Math.atan2(sg.b[0] - sg.a[0], sg.b[1] - sg.a[1])]; },
  /* 점에서 가장 가까운 길 위 거리 */
  sOf(x, z) { let best = 1e9, bs = 0; for (const q of segs) { const dx = q.b[0] - q.a[0], dz = q.b[1] - q.a[1], L2 = dx * dx + dz * dz, t = L2 ? clamp(((x - q.a[0]) * dx + (z - q.a[1]) * dz) / L2, 0, 1) : 0, d = Math.hypot(x - q.a[0] - dx * t, z - q.a[1] - dz * t); if (d < best) { best = d; bs = q.s0 + q.l * t; } } return [bs, best]; } }; }

/* ───── 눈: 카메라 둘레 상자 안에서 내린다. set(0~1) 세기 · wind 바람 ───── */
const flakeTex = canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
export function makeSnow(scene, { lite = false } = {}) {
  const N = lite ? 1400 : 3200, BX = 70, BY = 36, pos = new Float32Array(N * 3), vel = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * BX; pos[i * 3 + 1] = Math.random() * BY; pos[i * 3 + 2] = (Math.random() - 0.5) * BX; vel[i] = 1.4 + Math.random() * 1.6; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ size: 0.22, map: flakeTex, transparent: true, depthWrite: false, color: 0xffffff, opacity: 0.9, sizeAttenuation: true });
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);
  const o = { k: 0, wind: 0.6, pts, set(k, wind) { o.k = clamp(k, 0, 1); if (wind != null) o.wind = wind; g.setDrawRange(0, Math.round(N * o.k)); pts.visible = o.k > 0.01; },
    update(dt, cam, t) { if (!pts.visible) return; const cx = cam.position.x, cy = cam.position.y, cz = cam.position.z, n = Math.round(N * o.k), gust = o.wind * (1 + 0.5 * Math.sin(t * 0.7));
      for (let i = 0; i < n; i++) { const j = i * 3; pos[j + 1] -= vel[i] * dt * (0.7 + o.k * 0.6); pos[j] += (gust * 3 + Math.sin(t * 1.3 + i) * 0.3) * dt; pos[j + 2] += (gust * 1.2) * dt;
        let x = pos[j], y = pos[j + 1], z = pos[j + 2];
        if (y < cy - BY * 0.55) y += BY; if (y > cy + BY * 0.45) y -= BY; if (x < cx - BX / 2) x += BX; if (x > cx + BX / 2) x -= BX; if (z < cz - BX / 2) z += BX; if (z > cz + BX / 2) z -= BX;
        pos[j] = x; pos[j + 1] = y; pos[j + 2] = z; }
      g.attributes.position.needsUpdate = true; } };
  /* 처음엔 카메라 둘레로 옮겨 둔다 */
  o.place = (cam) => { for (let i = 0; i < N; i++) { pos[i * 3] += cam.position.x; pos[i * 3 + 1] += cam.position.y - BY / 2; pos[i * 3 + 2] += cam.position.z; } g.attributes.position.needsUpdate = true; };
  o.set(0); return o;
}

/* ───── 빛 덩이(횃불 · 불) ───── */
const glowTex = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,236,170,1)'); gr.addColorStop(0.35, 'rgba(255,170,70,.65)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
export function glow(scene, x, y, z, s = 3, col = 0xffffff) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.position.set(x, y, z); sp.scale.set(s, s, 1); sp.renderOrder = 4; scene.add(sp); return sp; }

/* ───── 화톳불 하나: level 0~1(불 크기). 빛은 light:true 일 때만(밤 장면 넷까지) ───── */
export function makeFire(scene, x, z, { light = true, y = null, s = 1 } = {}) {
  const gy = y != null ? y : Hq(x, z), g = new THREE.Group(); g.position.set(x, gy, z); scene.add(g);
  const logs = ART.nh_fire ? art('nh_fire') : null; if (logs) { logs.scale.setScalar(s); g.add(logs); }
  const flame = new THREE.Group(); g.add(flame);
  if (ART.nh_flame) { const f = art('nh_flame'); flame.add(f); }
  else for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.5 - k * 0.13, 1.2 + k * 0.2, 6), new THREE.MeshBasicMaterial({ color: [0xff5a2a, 0xffa23a, 0xffe07a][k] })); c.position.y = 0.55 + k * 0.08; flame.add(c); }
  flame.position.y = 0.25 * s;
  const halo = glow(scene, x, gy + 1.2 * s, z, 5 * s);
  let pl = null; if (light) { pl = new THREE.PointLight(0xffa050, 30, 22 * s, 1.4); pl.position.set(x, gy + 1.6 * s, z); scene.add(pl); }
  const o = { level: 1, g, flame, halo, pl, x, z,
    update(dt, t) { const L = o.level, fl = L > 0.02 ? (0.35 + 0.65 * L) * s : 0; flame.visible = fl > 0; flame.scale.set(fl * (1 + Math.sin(t * 13 + x) * 0.06), fl * (1 + Math.sin(t * 17 + z) * 0.12), fl); halo.visible = fl > 0; halo.scale.setScalar((2 + 4 * L) * s * (1 + Math.sin(t * 11) * 0.05)); halo.material.opacity = 0.35 + 0.5 * L; if (pl) pl.intensity = L > 0.02 ? (8 + 30 * L) * (1 + Math.sin(t * 19 + x) * 0.08) : 0; },
    dispose() { scene.remove(g); scene.remove(halo); if (pl) scene.remove(pl); } };
  return o;
}

/* ───── 횃불 무리: 산 아래 불빛(하나, 둘, 열, 백…) — 점 스프라이트를 한 번에 ───── */
export function torchField(scene, spots, { size = 2.4 } = {}) {
  const N = spots.length, pos = new Float32Array(N * 3); spots.forEach((p, i) => { pos[i * 3] = p[0]; pos[i * 3 + 1] = (p[2] != null ? p[2] : Hq(p[0], p[1])) + 2.2; pos[i * 3 + 2] = p[1]; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setDrawRange(0, 0);
  const mat = new THREE.PointsMaterial({ size, map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffc070, sizeAttenuation: true, fog: false });
  const p = new THREE.Points(g, mat); p.frustumCulled = false; p.renderOrder = 4; scene.add(p);
  return { p, N, pos, g, show(n) { g.setDrawRange(0, clamp(Math.round(n), 0, N)); }, move(i, x, z, y) { pos[i * 3] = x; pos[i * 3 + 1] = (y != null ? y : Hq(x, z)) + 2.2; pos[i * 3 + 2] = z; g.attributes.position.needsUpdate = true; }, dispose() { scene.remove(p); } };
}
