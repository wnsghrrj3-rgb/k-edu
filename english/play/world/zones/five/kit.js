/* 다섯 구역 V3 · 새 무대를 짓는 연장(2026-12-07 — 설계 v1 기준 8: 무대와 물건은 판마다 새로 짓는다. 예전 화면의 방 · 실험대 · 사과 · 의자 · 컵 · 공을 쓰지 않는다).
 * 여기에는 도형을 빚는 손연장과 바깥 풍경의 바탕(하늘 · 풀밭 · 언덕 · 구름 · 나무 · 꽃)만 있다. 판마다의 무대와 물건은 그 판 파일이 이것으로 짓는다.
 *   const K = createKit({ sky, cam, ground, hemi, sun })  →  K.stage · K.scene · K.mat(색) · K.box · K.ball · K.cyl · K.cone · K.disc · K.grp · K.tree · K.bush · K.cloud · K.flower · K.hill · K.spring
 * 모든 도형은 그림자를 드리우고 받는다. 자리 · 크기는 세계 단위(고고의 키가 1.1쯤). */
import * as THREE from 'three';
import { createStage } from '../../engine/stage.js';
export { THREE };

export function createKit(o = {}) {
  const stage = createStage({ canvas: document.getElementById('c'), sky: o.sky || ['#6fbdf0', '#bfe6f7', '#eaf7e2'], cam: o.cam || { AIM: [0, 1.6, 0], TILT: 9, FOV: 30, HALF_W: 3.7, MIN_DIST: 8.6 },
    hemi: o.hemi || ['#ffffff', '#bfe0a2', 0.95], sun: o.sun || { color: '#fff2cf', power: 2.6, pos: [4, 9, 7], box: [-9, 9, 9, -6] }, exposure: o.exposure ?? 1.0 }), { scene } = stage;
  const mats = {}, mat = (c, m) => m ? new THREE.MeshStandardMaterial({ color: c, roughness: 0.82, ...m }) : (mats[c] || (mats[c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.82 })));
  const put = (m, p, to) => { if (p) m.position.set(p[0], p[1], p[2]); m.castShadow = m.receiveShadow = true; (to || scene).add(m); return m; };
  const M = c => typeof c === 'string' ? mat(c) : c;
  /** 모서리가 둥근 상자(w · h · d, 둥글기 r). */
  function box(w, h, d, c, p, to, r = Math.min(w, h, d) * 0.18) { const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - r * 2), bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -(d - r * 2) / 2); return put(new THREE.Mesh(g, M(c)), p, to); }
  const ball = (r, c, p, to, s) => { const m = put(new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), M(c)), p, to); if (s) m.scale.set(s[0], s[1], s[2]); return m; };
  const cyl = (r1, r2, h, c, p, to, seg = 28) => put(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), M(c)), p, to);
  const cone = (r, h, c, p, to, seg = 28) => put(new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), M(c)), p, to);
  /** 바닥에 눕힌 납작한 원(길 · 웅덩이 · 그늘). */
  const disc = (rx, rz, c, p, to) => { const m = put(new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), M(c)), p, to); m.scale.set(rx, 1, rz); m.castShadow = false; return m; };
  /** 반구(버섯 갓 · 지붕 · 언덕). */
  const dome = (r, c, p, to, s) => { const m = put(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M(c)), p, to); if (s) m.scale.set(s[0], s[1], s[2]); return m; };
  const grp = (p, to) => { const g = new THREE.Group(); if (p) g.position.set(p[0], p[1], p[2]); (to || scene).add(g); return g; };
  // ── 바깥 풍경의 바탕
  if (o.ground !== false) { const g = new THREE.Mesh(new THREE.PlaneGeometry(120, 60).rotateX(-Math.PI / 2), mat(o.ground || '#8ccf62')); g.position.set(0, 0, -8); g.receiveShadow = true; scene.add(g); }
  const hill = (x, z, r, c = '#7cc257', h = 0.45) => { const m = dome(r, c, [x, -0.05, z], null, [1, h, 0.6]); m.castShadow = false; return m; };
  function tree(x, z, k = 1, c = '#4fae5a') { const g = grp([x, 0, z]); cyl(0.13 * k, 0.17 * k, 1.1 * k, '#9a6b3f', [0, 0.55 * k, 0], g, 12); ball(0.62 * k, c, [0, 1.5 * k, 0], g); ball(0.45 * k, c, [0.42 * k, 1.25 * k, 0.1], g); ball(0.48 * k, c, [-0.4 * k, 1.3 * k, -0.05], g); ball(0.4 * k, c, [0.05, 2.0 * k, 0], g); return g; }
  function bush(x, z, k = 1, c = '#5cb85f') { const g = grp([x, 0, z]); ball(0.36 * k, c, [0, 0.26 * k, 0], g); ball(0.28 * k, c, [0.3 * k, 0.2 * k, 0.05], g); ball(0.26 * k, c, [-0.3 * k, 0.18 * k, 0], g); return g; }
  function cloud(x, y, z, k = 1) { const g = grp([x, y, z]), c = mat('#ffffff', { roughness: 1, emissive: '#aab8cc', emissiveIntensity: 0.35 }); for (const [dx, dy, r] of [[0, 0, 0.6], [0.6, -0.05, 0.45], [-0.6, -0.08, 0.42], [0.25, 0.3, 0.42], [-0.25, 0.25, 0.36]]) { const b = ball(r * k, c, [dx * k, dy * k, 0], g, [1, 0.8, 0.7]); b.castShadow = b.receiveShadow = false; } return g; }
  function flower(x, z, c = '#ff8fb4', k = 1) { const g = grp([x, 0, z]); cyl(0.015 * k, 0.015 * k, 0.26 * k, '#4f9a45', [0, 0.13 * k, 0], g, 6); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ball(0.05 * k, c, [Math.cos(a) * 0.06 * k, 0.28 * k, Math.sin(a) * 0.06 * k], g); } ball(0.04 * k, '#ffd24a', [0, 0.29 * k, 0], g); g.traverse(m => { m.castShadow = false; }); return g; }
  /** 용수철 값 하나(크기 · 들썩임): s = spring(1) → s.to = 2 → 매 장면 s.step(dt) → s.x. v 로 출렁임(길쭉 · 납작)을 읽는다. */
  const spring = (x = 1, k = 110, c = 9) => ({ x, to: x, v: 0, step(dt) { this.v += (k * (this.to - this.x) - c * this.v) * dt; this.x += this.v * dt; return this.x; } });
  return { THREE, stage, scene, mat, box, ball, cyl, cone, disc, dome, grp, hill, tree, bush, cloud, flower, spring };
}
/** 판 페이지의 머리(다섯 판이 같다) — 확인용 주석: 페이지는 <canvas id="c"> 하나와 play2.css 만 있으면 된다. */
