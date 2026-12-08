/* 기차 배달부 V3 · R3 「큰 나무 작은 나무」 — 판 셋이 같이 쓰는 무대와 물건(2026-12-08).
 * 준호 12-07 「줄인 R1 · R2 도 아직 길거나 헷갈린다」 → 12-08 R3 는 다섯 구역과 같은 판 틀(engine/v3.js 의 createPlay2: 한 판 = 낱말 둘 · 누르기 열 번 · 화면 그대로 · 누를 것 둘)로 짓는다.
 * 무대 = 철길 옆 풀밭(새로 지었다 — R1 · R2 의 달리는 기차 무대가 아니다. 기차는 뒤쪽 철길에 서 있고 고고가 내려와 있다).
 * 나무 · 연못은 마을 노선의 모형(assets/trainq.glb), 개구리 · 새 · 사과 · 연잎은 이 역을 위해 블렌더로 빚었다(assets/trainq_r3.glb ← tools/make_trainq_r3.py).
 * 여기에는 무대 바탕과 물건을 만드는 손만 있다. 낱말의 일 · 부탁 · 잔치는 판 파일(r3-1 · r3-2 · r3-3)이 맡는다. */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createKit, THREE } from '../five/kit.js?v=1';
import { createActor } from '../../engine/actor.js';
import { createSparks } from '../../engine/fx.js';
export { THREE };

export const R3 = { CAM: { AIM: [0, 1.7, 0], TILT: 8, FOV: 30, HALF_W: 3.9, MIN_DIST: 8.8 }, RAIL_Z: -4.4, TRAIN_X: -3.6, TREE_H: 2.24, CROWN: 1.62 };      // 나무 모형의 키 · 수관 가운데 높이(크기 1 일 때)
const W = { big: { text: 'Big' }, small: { text: 'Small' }, tree: { text: 'Tree' }, pond: { text: 'Pond' } };
export const WORDS3 = W;
/** 큰 그림 단추(글 없음): 큰 나무 · 작은 나무. */
const TREE_SVG = (k, y) => `<g transform="translate(50 ${y}) scale(${k})"><rect x="-4" y="6" width="8" height="20" rx="3" fill="#9a6b3f"/><circle cx="0" cy="-6" r="17" fill="#4fae5a"/><circle cx="-12" cy="2" r="11" fill="#4fae5a"/><circle cx="12" cy="2" r="11" fill="#4fae5a"/><circle cx="-5" cy="-11" r="5" fill="#7fd08a" opacity=".7"/></g>`;
export const ART3 = { big: `<svg viewBox="0 0 100 100"><rect width="100" height="100" rx="14" fill="#fff3c9"/>${TREE_SVG(1.75, 52)}</svg>`, small: `<svg viewBox="0 0 100 100"><rect width="100" height="100" rx="14" fill="#dff0ff"/>${TREE_SVG(0.55, 62)}</svg>` };

export async function createR3Stage() {
  const K = createKit({ cam: R3.CAM }), { stage, scene, mat, box, ball, cyl, cone, disc, grp } = K, v = new THREE.Vector3();
  const L = new GLTFLoader(), load = f => L.loadAsync(new URL('../../assets/' + f, import.meta.url).href).then(g => g.scene);
  const [town, kit3] = await Promise.all([load('trainq.glb?v=1'), load('trainq_r3.glb?v=2')]);
  const clone = (src, name) => { const o = src.getObjectByName(name); if (!o) throw new Error('모형에 없다: ' + name); const c = o.clone(true); c.position.set(0, 0, 0); c.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return c; };
  // ── 바탕: 언덕 · 철길 · 서 있는 기차 · 구름 · 꽃
  K.hill(-7, -11, 7, '#80c860'); K.hill(6, -12, 8, '#74bd55'); K.hill(0, -15, 10, '#8fd16c', 0.3);
  box(26, 0.1, 1.1, '#d9c9a3', [0, 0.02, R3.RAIL_Z]); for (const dz of [-0.32, 0.32]) box(26, 0.07, 0.07, '#8a8f9a', [0, 0.1, R3.RAIL_Z + dz], null, 0.02); for (let i = -12; i <= 12; i++) box(0.16, 0.05, 0.95, '#a8683a', [i * 1.0, 0.07, R3.RAIL_Z], null, 0.01);
  { const t = grp([R3.TRAIN_X, 0.14, R3.RAIL_Z]);                                                  // 작은 기관차(고고가 타고 온 것 — 서 있다)
    cyl(0.42, 0.42, 1.3, '#e8483c', [0.35, 0.72, 0], t).rotation.z = Math.PI / 2; box(0.9, 1.0, 0.95, '#e8483c', [-0.75, 0.8, 0], t); box(1.1, 0.12, 1.1, '#3f8f95', [-0.75, 1.36, 0], t); box(0.5, 0.36, 0.06, '#cfeefa', [-0.75, 0.98, 0.48], t);
    cyl(0.13, 0.17, 0.5, '#2f3a55', [0.7, 1.3, 0], t); cyl(0.2, 0.13, 0.1, '#ffd24a', [0.7, 1.58, 0], t); box(2.2, 0.16, 0.9, '#2f3a55', [-0.15, 0.24, 0], t);
    for (const x of [-0.85, -0.1, 0.6]) { const w = cyl(0.26, 0.26, 0.12, '#ffb300', [x, 0.24, 0.5], t, 18); w.rotation.x = Math.PI / 2; cyl(0.1, 0.1, 0.14, '#e8483c', [x, 0.24, 0.52], t, 12).rotation.x = Math.PI / 2; }
    for (const [i, r] of [0.2, 0.27, 0.34].entries()) ball(r, mat('#ffffff', { roughness: 1 }), [0.75 + i * 0.22, 1.95 + i * 0.4, 0], t); }
  const clouds = [K.cloud(-3.0, 5.0, -6, 1.5), K.cloud(1.6, 4.5, -3, 1.2), K.cloud(5.0, 5.4, -7, 1.7)];
  for (const [x, z, c] of [[-3.4, 1.3, '#ff8fb4'], [-2.6, -2.2, '#ffd24a'], [3.3, 1.4, '#b58cf0'], [3.6, -1.6, '#ffffff'], [0.2, -2.6, '#ff8fb4'], [-0.9, 1.6, '#ffffff'], [2.2, -2.8, '#ffd24a']]) K.flower(x, z, c, 1.25);
  K.bush(4.4, -3.0, 1.2); K.bush(-4.6, -2.6, 1.0, '#6cc070');
  const gogo = await createActor(scene, { model: 'gogo' }), s = gogo.state; gogo.root.traverse(o => { if (o.isMesh) o.receiveShadow = !o.name.startsWith('GogoEyes'); });
  const fx = createSparks(scene);
  // ── 물건을 만드는 손
  /** 나무 한 그루(크기는 용수철 S.x · 흔들림 sway). */
  function tree(x, z, k = 1) { const g = grp([x, 0, z]), m = clone(town, 'tree'); g.add(m); const T = { g, S: K.spring(k), sway: 0, hop: 0, base: k, x, z, top: out => out.set(g.position.x, R3.TREE_H * T.S.x, g.position.z), crown: out => out.set(g.position.x, R3.CROWN * T.S.x, g.position.z) }; return T; }
  function stepTree(T, dt, clock, bump = 0) { const k = Math.max(0.01, T.S.step(dt)), j = Math.max(-0.2, Math.min(0.2, T.S.v / Math.max(k, 0.3) * 0.08)); T.g.scale.set(k * (1 - j * 0.5) * (1 + bump * 0.04), k * (1 + j) * (1 + bump * 0.06), k * (1 - j * 0.5) * (1 + bump * 0.04));
    if (T.sway > 0) T.sway = Math.max(0, T.sway - dt * 1.3); T.g.rotation.z = Math.sin(clock * 22) * 0.07 * T.sway; if (T.hop > 0) T.hop = Math.max(0, T.hop - dt * 1.6); if (!T.free) T.g.position.y = Math.abs(Math.sin(T.hop * Math.PI * 3)) * 0.2 * T.hop; }      // free = 판이 자리를 직접 옮기는 중(손바닥에 올라갈 때)
  /** 연못(물 조각은 따로 — 물결에 맞춰 살짝 출렁인다). */
  function pond(x, z, k = 0.85) { const g = grp([x, 0, z]), m = clone(town, 'pond'); g.add(m); g.scale.setScalar(k); let water = null; m.traverse(o => { if (/water/.test(o.name)) water = o; }); return { g, water, k, x, z, wave: 0, at: out => out.set(x, 0.12, z) }; }
  function stepPond(P, dt, clock, bump = 0) { if (P.wave > 0) P.wave = Math.max(0, P.wave - dt * 0.9); if (P.water) P.water.scale.set(1 + Math.sin(clock * 14) * 0.03 * P.wave, 1, 1 + Math.cos(clock * 14) * 0.03 * P.wave); P.g.scale.setScalar(P.k * (1 + bump * 0.04)); }
  /** 새 한 마리(날개가 파닥인다 — flap 0~1). */
  function bird(k = 1.25) { const g = grp([9, 9, 0]); g.add(clone(kit3, 'bird')); const wl = clone(kit3, 'birdWingL'), wr = clone(kit3, 'birdWingR'); wl.position.set(-0.17, 0.27, 0); wr.position.set(0.17, 0.27, 0); g.add(wl, wr); g.scale.setScalar(k); g.visible = false; return { g, wl, wr, flap: 0 }; }
  function stepBird(B, clock) { if (!B.g.visible) return; const a = (0.15 + B.flap * 0.95) * Math.sin(clock * 30) * B.flap; B.wl.rotation.z = 0.2 * B.flap + a; B.wr.rotation.z = -0.2 * B.flap - a; }
  const frog = (k = 1.1) => { const g = grp([9, 0, 0]); g.add(clone(kit3, 'frog')); g.scale.setScalar(k); return g; };
  const apple = (k = 1) => { const g = grp([9, 0, 0]); g.add(clone(kit3, 'apple')); g.scale.setScalar(k); g.visible = false; return g; };
  const lily = (k = 1) => { const g = grp([9, 0, 0]); g.add(clone(kit3, 'lily')); g.scale.setScalar(k); g.visible = false; return g; };
  /** 물이 튄다(파란 방울). */
  const splash = (x, z, n = 26) => { fx.spark(v.set(x, 0.25, z), '#8fd0ff', n, 0.5, 2.4); fx.spark(v.set(x, 0.2, z), '#ffffff', Math.round(n / 2), 0.35, 1.6); };
  return { K, stage, scene, gogo, s, fx, clouds, tree, stepTree, pond, stepPond, bird, stepBird, frog, apple, lily, splash,
    /** 매 장면에 같이 도는 것(구름 · 고고 · 알갱이). */
    stepBase(dt) { clouds.forEach((c, i) => { c.position.x += dt * 0.05 * (i + 1); if (c.position.x > 9) c.position.x = -9; }); gogo.update(dt); fx.tick(dt); } };
}
