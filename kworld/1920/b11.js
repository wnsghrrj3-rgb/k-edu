/* 1막 1장 「강을 건너는 밤」 (1920년 봄 · 얼음이 풀리는 밤 · 두만강) — 설계 「큰판셋 v1」 B-5 1장
   「얼음이 풀리는 두만강. 순찰 불빛을 피해 건넌다. 출발 자리마다 건너는 까닭이 다르다(만세를 부르다 쫓겼다 / …). 장면: 엎드리기와 얼음 밟기.」
   나는 척후 자리 — 만세를 부르다 쫓긴 젊은이. 함께 쫓긴 동무 석이와, 강을 건네주는 문 서방을 만난다.
   차례: 문 서방에게 길 듣기(카드 셋: 넓은 얼음길 · 갈대 여울 · 금 간 지름길) → 순찰 불빛을 피해 강가 얼음 끝까지(엎드리기)
        → 얼음장 건너기(얼음장은 흐르며 붙었다 떨어진다 — 붙을 때 건넌다. 금 간 얼음은 서서 걸으면 깨진다 · 엎드려 기면 덜 깨진다)
        → 건너편 순이의 등불까지. 석이는 내 발자국을 따라온다(너무 멀어지면 멈춘다).
   이 장에서 처음 배우는 조작: C 엎드리기 · 가만히 서서 기다리기(얼음이 붙을 때). 2막에서 그대로 쓴다.
   넘기는 값: S.tags.cross(A·B·C) · seok(함께) · wet · spotB(들킨 번) · late. 숫자(불빛 · 얼음 금 · 시간)는 놀이로 꾸민 것.
   한 줄 가운데 슬래시 두 개 주석 금지(블록 주석만). */
import { clamp, dist, lerp } from '../scene/kit.js';

export const START = [152, 713], MUN = [146, 711], SUNI = [170, 616], POST = [118, 705];
/* 길 셋: x(얼음장이 놓인 줄) · S/N(깊은 물의 남쪽 · 북쪽 끝) · n(얼음장 수) · amp(흔들림 비율) · per(한 번 붙었다 떨어지는 데 걸리는 초) · thin(금 간 얼음장 차례) */
export const ROUTES = {
  A: { id: 'A', name: '넓은 얼음길', ic: '🧊', x: 112, S: 675, N: 643, n: 4, per: 15, thin: [], s: '서쪽 — 큰 얼음장 넷 · 초소 바로 앞', gain: '얼음장이 크고 두껍다 — 깨질 걱정이 없다', loss: '초소의 불빛이 자주 훑고 지나간다' },
  B: { id: 'B', name: '갈대 여울', ic: '🌾', x: 150, S: 672.5, N: 640, n: 5, per: 12, thin: [2], s: '가운데 — 갈대숲에 숨어 얕은 여울로', gain: '갈대숲에 엎드리면 불빛에도 잘 안 보인다', loss: '여울물에 발이 젖는다(🍚 +5) · 금 간 얼음장 하나' },
  C: { id: 'C', name: '금 간 지름길', ic: '⚡', x: 190, S: 670.8, N: 638.5, n: 6, per: 9.5, thin: [1, 3], s: '동쪽 — 작은 얼음장 여섯 · 마중 나온 곳이 가깝다', gain: '순찰이 드물다 · 건너면 마을이 코앞', loss: '금 간 얼음장 둘 — 서서 걸으면 깨진다' } };
const LEN = 420, ICE_Y = -3.9 + 0.16;

export default function b11(c) {
  const { S, say, cmd, band, pad, pads, put, ppl, choose, SFX, H, scene, THREE, card, art, ART, weather } = c;
  const st = { ph: 'meet', t: 0, route: null, nodes: [], deco: [], on: -1, last: 0, crack: 0, wet: false, spotB: 0, alert: 0, falls: 0, b0: null, t0: null, endT: 0, crumbs: [], seokNode: -1, seokWait: 0, lights: [], pat: [], postA: 0 };
  const P = {};
  const ch = {
    id: 'b11', title: '강을 건너는 밤', when: '1920년 봄 · 얼음이 풀리는 밤', place: '두만강 · 조선 쪽 강가', len: LEN, region: [70, 600, 250, 718], miniR: [60, 590, 260, 720], zones: ['river', 'naru', 'gang'], yaw: 0,
    goal: '순찰 불빛을 피해 얼음 풀리는 두만강을 건너, 건너편 등불까지', idle: '얼음장이 흐른다', waterSay: '깊은 물이다 — 얼음장이 붙을 때 건너자',
    sameDay: false, get st() { return st; }, ROUTES,
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      S.px = START[0]; S.pz = START[1]; S.pdir2 = Math.PI;
      ch.light();
      /* 문 서방의 움막 · 석이 · 문 서방 · 건너편 순이 */
      c.putArt(c.HOUSE(2), 136, 716, 0.3, 0.9);
      P.mun = ppl.cast('mun', MUN[0], MUN[1], 0.6); P.mun.look = 'me';
      P.seok = ppl.cast('seok', START[0] + 1.6, START[1] + 1.2, Math.PI); P.seok.quiet = false; P.seok.speed = 4.6; P.seok.yAt = (x, z) => ch.iceY(ch.nodeAt(x, z), x, z);
      P.suni = ppl.cast('suni', SUNI[0], SUNI[1], 0, { lantern: true }); P.suni.look = 'me'; P.suni.m.visible = false;
      st.suniGlow = ch.glow(SUNI[0] + 0.5, H(SUNI[0], SUNI[1]) + 1.4, SUNI[1], 0xffc870, 9);
      /* 얼음장: 세 길 모두 놓는다(고른 길에만 고리) · 그 밖에도 강 위에 흐르는 얼음장 */
      for (const k of 'ABC') ch.chain(ROUTES[k]);
      ch.decoIce();
      /* 순찰 둘(등불) · 초소 불빛 */
      st.pat = [{ x0: 70, x1: 172, z: 699, x: 120, dir: 1, sp: 1.5, stopT: 0, nextStop: 9 }, { x0: 160, x1: 236, z: 701, x: 220, dir: -1, sp: 1.25, stopT: 0, nextStop: 14 }];
      st.pat.forEach((p, i) => { p.m = ppl.cast('pol', p.x, p.z, Math.PI / 2, { lantern: true }); p.m.quiet = true; p.m.speed = p.sp; p.spot = ch.spot(0xffd890); p.glow = ch.glow(p.x, 0, p.z, 0xffd27a, 7); });
      c.putArt(c.firstArt('ga_guardpost', 'bo_shed', 'cs_loghouse'), POST[0] - 3, POST[1] + 3, Math.PI, ART.ga_guardpost ? 1 : 0.7);
      st.postSpot = ch.spot(0xfff0c0, 0.28, 48, 120); st.postGlow = ch.glow(POST[0], H(POST[0], POST[1]) + 3.2, POST[1], 0xfff0c0, 10);
      /* 갈대(가운데 길 둔치에 빽빽이 — 엎드리면 숨는 곳) */
      const reed = c.firstArt('ga_reed_dry', 'bo_reed', 'cs_reeds');
      st.reeds = []; for (let i = 0; i < 46; i++) { const x = 136 + (i * 37 % 29), z = 675 + (i * 53 % 14); st.reeds.push([x, z]); c.putArt(reed, x, z, i * 1.3, 1.1 + (i % 3) * 0.2); }
      for (let i = 0; i < 18; i++) { const x = 70 + i * 11 + (i % 3) * 3, z = 678 + (i % 4) * 3; if (Math.abs(x - 112) < 7 || Math.abs(x - 190) < 7) continue; c.putArt(reed, x, z, i, 0.9); }
      /* 강가에 남은 눈 · 마른 덤불(이른 봄) */
      const snow = [c.firstArt('ga_snow_patch'), c.firstArt('ga_snow_patch_b', 'ga_snow_patch')].filter((n) => n && ART[n]);
      if (snow.length) for (let i = 0; i < 24; i++) { const x = 60 + i * 9 + (i % 4) * 2, z = 700 + (i * 7 % 15); c.putArt(snow[i % snow.length], x, z, i * 0.8, 0.8 + (i % 3) * 0.3); }
      pad('mun', MUN[0] + 1, MUN[1] - 1.5, 0xffcf4d, 1.9);
      c.later(1.2, () => cmd('문 서방', '얼음이 풀리는 밤이라 배를 못 띄우네. 걸어서 건너야 해 — 불빛만 조심하면 되네.', 5));
      c.later(6.6, () => st.ph === 'meet' && !st.asked && say('만세를 부르던 날 쫓겨 여기까지 왔다. 강 건너는 간도 — 먼저 문 서방(노란 고리)에게 길을 듣자', null, 4.8));
    },
    light() { c.setLight({ sun: [0x9fb4e8, 0.85], hemi: [0x5868a0, 0.95, 0x1e2418], fog: [0x182436, 60, 300], sky: [0x0a1426, 0x22324e, 0xd8e2ff, [0.5, 0.42, -0.6], 0.35], clouds: [0x6a7690, 0.55], exp: 1.18 }); ch.sunOff = [70, 60, -60]; },
    /* 등불 빛: 땅을 비추는 스포트라이트(그림자 없음) */
    spot(col, ang = 0.62, d = 22, I = 60) { const s = new THREE.SpotLight(col, I, d, ang, 0.55, 1.4); s.castShadow = false; scene.add(s); scene.add(s.target); st.lights.push(s); return s; },
    glow(x, y, z, col, sc) { const tex = ch._gt || (ch._gt = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,240,200,1)'); r.addColorStop(0.35, 'rgba(255,200,110,.5)'); r.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })());
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.position.set(x, y, z); s.scale.set(sc, sc, 1); scene.add(s); return s; },
    /* 얼음장 그림: 블렌더 얼음(ga_ice_*)을 반지름에 맞춰 늘리고, 없으면 울퉁불퉁한 판을 만든다 */
    iceMesh(r, kind, seed) { const nm = kind === 'thin' ? 'ga_ice_thin' : kind === 'shore' ? 'ga_ice_shore' : ['ga_ice_a', 'ga_ice_b', 'ga_ice_c'][seed % 3];
      if (ART[nm]) { const m = art(nm); const b = new THREE.Box3().setFromObject(m), w = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2 || 1; m.userData.k = r / w; m.scale.set(m.userData.k, 1, m.userData.k); scene.add(m); return m; }
      const n = 11, sh = new THREE.Shape(); for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, rr = r * (0.86 + 0.14 * Math.sin(seed * 7.1 + i * 2.3)); i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      const g = new THREE.ExtrudeGeometry(sh, { depth: kind === 'thin' ? 0.12 : 0.3, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.06, bevelSegments: 1 }); g.rotateX(Math.PI / 2);
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: kind === 'thin' ? 0xb4c4cc : 0xe4eef4, roughness: kind === 'thin' ? 0.4 : 0.75, metalness: 0.02 })); m.receiveShadow = true; scene.add(m); return m; },
    shelfMesh(x, z, w, d, seed) { const nm = 'ga_ice_shore'; if (ART[nm]) { const m = art(nm); const b = new THREE.Box3().setFromObject(m), sx = w / Math.max(0.1, b.max.x - b.min.x), sz = d / Math.max(0.1, b.max.z - b.min.z); m.scale.set(sx, 1, sz); m.position.set(x, ICE_Y, z); if (seed) m.rotation.y = Math.PI; scene.add(m); return m; }
      const g = new THREE.BoxGeometry(w, 0.34, d); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xdfe8ee, roughness: 0.8 })); m.position.set(x, ICE_Y - 0.17, z); m.receiveShadow = true; scene.add(m); return m; },
    /* 한 길의 얼음장 줄: [남쪽 강가 얼음] · 흐르는 얼음장 n · [북쪽 강가 얼음] */
    chain(R) { const L = R.S - R.N - 5, n = R.n, r = (L + 1.4 + 0.8 * (n - 1)) / (2 * n), zA = R.S - 2.5 - r + 0.7, zB = R.N + 2.5 + r - 0.7, d = n > 1 ? (zA - zB) / (n - 1) : 0, cc = Math.sqrt(Math.max(0.5, 3.2 * r - 0.64)), o = cc * 0.9, a = cc * 0.75, w = (Math.PI * 2) / R.per;
      const nodes = [{ kind: 'shore', x: R.x, z: R.S, w: 10, d: 5, m: ch.shelfMesh(R.x, R.S + 0.6, 10, 6.2, 0) }];
      for (let k = 0; k < n; k++) { const thin = R.thin.includes(k), rr = thin ? r * 0.95 : r; nodes.push({ kind: thin ? 'thin' : 'floe', bx: R.x + (k % 2 ? o : -o), z: zA - k * d, r: rr, a, w, ph: (k % 2 ? 0 : Math.PI) + k * 0.15, x: R.x, crack: 0, broken: 0, m: ch.iceMesh(rr, thin ? 'thin' : 'floe', k + R.x) }); }
      nodes.push({ kind: 'shore', x: R.x, z: R.N, w: 10, d: 5, m: ch.shelfMesh(R.x, R.N - 0.6, 10, 6.2, 1) });
      R.nodes = nodes; ch.moveChain(R, 0); },
    moveChain(R, t) { for (const q of R.nodes) { if (q.kind === 'shore') continue; q.px = q.x; q.pz = q.zc || q.z; q.x = q.bx + q.a * Math.sin(q.w * t + q.ph); q.zc = q.z + 0.35 * Math.sin(q.w * 0.7 * t + q.ph * 1.3);
        const sink = q.broken > 0 ? Math.min(1, q.broken) : 0; q.m.position.set(q.x, ICE_Y - sink * 1.4, q.zc); q.m.rotation.y = q.ph + t * 0.02; q.m.rotation.z = Math.sin(t * 1.3 + q.ph) * 0.012; q.m.visible = sink < 0.98; if (q.px == null) { q.px = q.x; q.pz = q.zc; } } },
    inNode(q, x, z, pad = 0) { if (q.kind === 'shore') return Math.abs(x - q.x) < q.w / 2 + pad && Math.abs(z - q.z) < q.d / 2 + pad; if (q.broken > 0) return false; return dist(x, z, q.x, q.zc) < q.r * 0.93 + pad; },
    nodeAt(x, z) { for (const k of 'ABC') { const N = ROUTES[k].nodes; for (let i = 0; i < N.length; i++) if (ch.inNode(N[i], x, z)) return { R: ROUTES[k], i, q: N[i] }; } return null; },
    /* 두 얼음이 붙었나(건너갈 수 있나) */
    touch(R, i) { const A = R.nodes[i], B = R.nodes[i + 1]; if (!A || !B) return false; if (A.broken > 0 || B.broken > 0) return false;
      if (A.kind === 'shore' || B.kind === 'shore') { const s = A.kind === 'shore' ? A : B, f = A.kind === 'shore' ? B : A; return Math.abs(f.x - s.x) < s.w / 2 + f.r * 0.5 && Math.abs(f.zc - s.z) < s.d / 2 + f.r * 0.93; }
      return dist(A.x, A.zc, B.x, B.zc) < (A.r + B.r) * 0.93 - 0.2; },
    walkOn(x, z) { return ch.iceY(ch.nodeAt(x, z), x, z); },
    iceY(n, x, z) { if (!n) return null; return n.q.kind === 'shore' ? Math.max(ICE_Y, H(x, z)) : ICE_Y; },   /* 강가 얼음 끝은 뭍과 이어진다 — 뭍이 높으면 뭍 높이 */
    ground(x, z) { return st.onIce ? ch.iceY(st.node, x, z) : null; },
    decoIce() { for (let i = 0; i < 26; i++) { const x = -40 + i * 17 + (i % 3) * 5; if (Object.values(ROUTES).some((R) => Math.abs(x - R.x) < 13)) continue; const r = 1.4 + (i % 4) * 0.7, z = 648 + (i * 13 % 18); st.deco.push({ x, z, r, sp: 0.35 + (i % 5) * 0.08, m: ch.iceMesh(r, i % 5 === 0 ? 'thin' : 'floe', i) }); } },
    timeK() { return clamp(1 - st.t / LEN, 0, 1); },
    /* 채우기 3: 날이 새기 전 마감 · 가장 가까운 등불(걸음) · 멈춰 선 등불과 초소 불빛 줄기를 부채꼴로 보인다 */
    clock() { if (!['bank', 'ice', 'shore'].includes(st.ph)) return null; return { id: 'b11dawn', what: '날이 새기 전에 강 건너 순이에게', left: LEN - st.t, total: LEN, loss: '날이 새면 — 강가에서 떨다 문 서방 쪽배로(🍚 +6 · 👣 +4)', who: '석이', hurry: '하늘이 밝아 온다 — 어서 건너자' }; },
    threats() { if (!['bank', 'ice'].includes(st.ph)) return null; let b = null, bd = 1e9; for (const p of st.pat) { const d = dist(S.px, S.pz, p.m.x, p.m.z); if (d < bd) { bd = d; b = p; } } return b ? [{ name: '순찰 등불', ic: '🏮', x: b.m.x, z: b.m.z, d: bd, sub: b.stopT > 0 ? '멈춰 서서 강을 비춘다' : '둑길을 걷는다', near: bd < 16, mini: '등불' }] : null; },
    cones() { if (st.cones) return; st.cones = st.pat.map((p) => c.hush({ visual: true, name: '순찰 등불', eye: () => [p.m.x, p.m.z], yaw: () => p.look, half: 0.5, range: 20, hot: () => S.det > 30, active: () => (st.ph === 'bank' || st.ph === 'ice') && p.stopT > 0 }));
      st.cones.push(c.hush({ visual: true, name: '초소 불빛', eye: () => POST, yaw: () => st.postA, half: 0.24, range: 46, op: 0.1, hot: () => S.det > 30, active: () => st.ph === 'bank' || st.ph === 'ice' })); },
    update(dt) {
      st.t += dt; const t = S.t;
      /* 얼음장 움직이기 — 서 있던 얼음장이 나를 싣고 간다 */
      const was = ch.nodeAt(S.px, S.pz);
      for (const k of 'ABC') { const R = ROUTES[k]; ch.moveChain(R, st.t); for (const q of R.nodes) if (q.broken > 0) { q.broken += dt * 0.8; if (q.broken > 7) { q.broken = 0; q.crack = 0; } } }
      if (was && was.q.kind !== 'shore' && !(was.q.broken > 0)) { S.px += was.q.x - was.q.px; S.pz += was.q.zc - was.q.pz; }
      for (const q of st.deco) { q.x += q.sp * dt; if (q.x > 420) q.x = -60; if (Object.values(ROUTES).some((R) => Math.abs(q.x - R.x) < 12)) q.m.visible = false; else q.m.visible = true; q.m.position.set(q.x, ICE_Y - 0.05, q.z + Math.sin(t * 0.3 + q.r) * 0.4); q.m.rotation.y += dt * 0.03; }
      const now = ch.nodeAt(S.px, S.pz); st.onIce = !!now; st.node = now;
      if (st.ph === 'ice' && now && now.R === st.route) { st.on = now.i; if (now.i > st.last) st.last = now.i; }
      /* 금 간 얼음 */
      const ce = document.getElementById('ice');
      if (now && now.q.kind === 'thin') { const q = now.q, r = (S.running ? 70 : S.moving ? 24 : 9) * (S.crouch ? 0.32 : 1); q.crack = clamp(q.crack + r * dt, 0, 100); if (q.crack > 60) say('얼음이 쩍쩍 운다 — 엎드려(C) 기자! 서서 걸으면 깨진다', 'crk', 2.6); if (q.crack >= 100) ch.fall(now); if (ce) { ce.style.display = 'block'; ce.querySelector('i').style.width = q.crack + '%'; ce.className = 'gauge ' + (q.crack > 70 ? 'hot' : q.crack > 40 ? 'warn' : ''); ce.querySelector('.lt').textContent = q.crack > 70 ? '얼음이 깨진다! — 엎드려서 다음 얼음으로' : S.crouch ? '엎드려 기면 얼음이 덜 운다' : '금 간 얼음 — 서서 걸으면 깨진다'; } }
      else { for (const k of 'ABC') for (const q of ROUTES[k].nodes) if (q.kind === 'thin' && q.crack > 0 && !(q.broken > 0)) q.crack = Math.max(0, q.crack - 6 * dt); if (ce) ce.style.display = 'none'; }
      ch.patrols(dt); ch.seek(dt); ch.seok(dt); if (st.ph === 'bank' || st.ph === 'ice') ch.cones();
      /* 여울(가운데 길): 얕은 물을 지나면 발이 젖는다 */
      if (st.route && st.route.id === 'B' && !st.wadeWet && S.pz < 676 && S.pz > 672 && Math.abs(S.px - 150) < 8 && !st.onIce) { st.wadeWet = true; st.wet = true; band('hunger', 5, '여울물에 발이 젖었다 — 몸이 언다'); say('앗, 차다! 발이 젖었다 — 그래도 갈대가 몸을 가려 준다', null, 3); }
      if (st.ph === 'bank' && now && now.i === 0 && now.q.kind === 'shore' && now.R !== st.route) ch.pick(now.R, true);   /* 다른 길의 얼음 끝에 닿으면 그 길로 */
      if (st.ph === 'bank' && st.route && dist(S.px, S.pz, st.route.x, st.route.S + 3.5) < 4.5) { st.ph = 'ice'; st.last = 0; say('얼음장이 흐른다 — 다음 얼음장이 「붙을 때」 건너자. 떨어져 있으면 가만히 기다린다', null, 4.6); SFX.page(); }
      if ((st.ph === 'ice' || st.ph === 'bank') && st.route && S.pz < st.route.N - 3.5 && !st.onIce) { st.ph = 'shore'; P.suni.m.visible = true; say('건넜다! — 저기 등불, 마중 나온 사람이다', null, 3.2); SFX.good(); ppl.talk(P.suni, '여기예요! 이쪽!', 3); }
      if (st.ph === 'shore' && dist(S.px, S.pz, SUNI[0], SUNI[1]) < 3.2) ch.arrive(false);
      if ((st.ph === 'meet' || st.ph === 'bank' || st.ph === 'ice' || st.ph === 'shore') && st.t > LEN && !c.choosing()) ch.arrive(true);
      if (st.ph === 'done') { st.endT += dt; if (st.endT > 5) ch.finish(); }
      pads.mun.m.visible = st.ph === 'meet'; if (pads.bank) pads.bank.m.visible = st.ph === 'bank'; if (pads.far) pads.far.m.visible = st.ph === 'ice'; if (pads.suni) pads.suni.m.visible = st.ph === 'shore';
      st.suniGlow.material.opacity = 0.55 + 0.25 * Math.sin(t * 3); if (P.suni.m.visible) st.suniGlow.position.set(P.suni.x + 0.5, H(P.suni.x, P.suni.z) + 1.4, P.suni.z);
      S.tension = clamp(Math.max(S.det / 120, st.alert > 0 ? 0.6 : 0, st.ph === 'ice' ? 0.25 : 0), 0, 1); if (st.ph === 'done') S.tension = 0;
      if (st.ph === 'meet' && dist(S.px, S.pz, P.mun.x, P.mun.z) < 3 && !c.choosing() && !st.asked) ch.ask();
    },
    /* 순찰: 강가 길을 오가며 멈춰 서서 강 쪽을 비춘다 · 초소 불빛은 좌우로 훑는다 */
    patrols(dt) { const t = st.t;
      for (const p of st.pat) { const m = p.m;
        if (st.alert > 0 && p.chase) { m.tx = clamp(p.chase[0], p.x0 - 20, p.x1 + 20); m.tz = Math.max(690, p.chase[1]); m.speed = 2.6; }
        else if (p.stopT > 0) { p.stopT -= dt; m.tx = m.x; m.tz = m.z; } else { p.nextStop -= dt; if (p.nextStop <= 0) { p.stopT = 3.2; p.nextStop = 9 + Math.random() * 6; } m.speed = p.sp; m.tx = p.dir > 0 ? p.x1 : p.x0; m.tz = p.z; if (dist(m.x, m.z, m.tx, m.tz) < 1) p.dir = -p.dir; }
        const look = p.stopT > 0 ? Math.PI : Math.atan2(m.tx - m.x, m.tz - m.z) || Math.PI; p.look = look; if (p.stopT > 0) m.ry += Math.atan2(Math.sin(Math.PI - m.ry), Math.cos(Math.PI - m.ry)) * Math.min(1, dt * 4);
        const y = H(m.x, m.z) + 1.3, lx = m.x + Math.sin(m.ry) * 0.5, lz = m.z + Math.cos(m.ry) * 0.5; p.spot.position.set(lx, y + 0.6, lz); p.spot.target.position.set(m.x + Math.sin(look) * (p.stopT > 0 ? 14 : 6), H(m.x, m.z) - 1, m.z + Math.cos(look) * (p.stopT > 0 ? 14 : 6)); p.spot.angle = p.stopT > 0 ? 0.5 : 0.75; p.glow.position.set(lx, y, lz); p.glow.material.opacity = 0.75 + Math.sin(t * 7 + p.x0) * 0.1; }
      st.postA = Math.PI + 0.95 * Math.sin(t * 0.42); const py = H(POST[0], POST[1]) + 3.4; st.postSpot.position.set(POST[0], py, POST[1]); st.postSpot.target.position.set(POST[0] + Math.sin(st.postA) * 40, -4, POST[1] + Math.cos(st.postA) * 40); st.postGlow.material.opacity = 0.8;
      if (st.alert > 0) { st.alert -= dt; if (st.alert <= 0) { for (const p of st.pat) p.chase = null; say('불빛이 제자리로 돌아간다 — 다시 가자', null, 2.4); } } },
    /* 들킴: 등불 둘레 · 멈춰 선 순찰이 비추는 쪽 · 초소 불빛 줄기 */
    seek(dt) { if (st.ph === 'done' || st.ph === 'meet') { S.detOn = false; return; }
      const py = c.gy(S.px, S.pz) + (S.crouch ? 0.4 : 1.5), cover = ch.inReeds() && S.crouch ? 0.2 : ch.inReeds() ? 0.6 : 1; let lit = 0;
      for (const p of st.pat) { const m = p.m, d = dist(m.x, m.z, S.px, S.pz); let k = d < 8.5 ? 1 - d / 12 : 0; if (p.stopT > 0 && d < 20) { const brg = Math.atan2(S.px - m.x, S.pz - m.z), dif = Math.abs(Math.atan2(Math.sin(brg - p.look), Math.cos(brg - p.look))); if (dif < 0.5) k = Math.max(k, 1 - d / 24); } if (st.alert > 0) k *= 1.5;
        if (k > 0 && c.losClear(m.x, H(m.x, m.z) + 1.6, m.z, S.px, py, S.pz, 3)) lit = Math.max(lit, k); }
      { const d = dist(POST[0], POST[1], S.px, S.pz), brg = Math.atan2(S.px - POST[0], S.pz - POST[1]), dif = Math.abs(Math.atan2(Math.sin(brg - st.postA), Math.cos(brg - st.postA))); if (d < 46 && dif < 0.24) lit = Math.max(lit, 0.9 - d / 80); }
      S.detOn = st.ph === 'bank' || st.ph === 'ice' || S.det > 0;
      if (lit > 0) S.det += 70 * c.exposure() * cover * lit * dt; else S.det = Math.max(0, S.det - 12 * dt); S.det = clamp(S.det, 0, 100);
      S.detLabel = '👁 ' + (S.det >= 100 ? '! 들켰다' : lit > 0 ? (S.crouch ? '불빛이 지나간다 — 꼼짝 마라' : '불빛 속이다 — 엎드려!') : S.crouch ? '어둠 속에 엎드려 있다' : '어둠 속');
      if (lit > 0 && !S.crouch) say('불빛이 온다 — C 엎드려 가만히!', 'litHint', 2.6);
      if (S.det >= 100) ch.spotted(); },
    inReeds() { if (!st.reeds) return false; for (const r of st.reeds) if (dist(r[0], r[1], S.px, S.pz) < 3.2) return true; return false; },
    spotted() { S.det = 45; st.spotB++; st.alert = 8; for (const p of st.pat) p.chase = [S.px, S.pz]; band('trace', 3, '순찰이 「누가 강을 건넌다」를 알았다'); band('hunger', 2, '숨을 몰아쉬며 숨었다', true); SFX.whistle(); cmd('순찰', '누구냐! 거기 서라!', 2.6); say('들켰다! — 불빛 밖 어둠으로, 엎드려서 기다리자', null, 3.4); },
    fall(now) { const q = now.q, R = now.R; q.broken = 0.01; q.crack = 0; st.falls++; st.wet = true; SFX.bad(); fx(); band('hunger', 6, '얼음물에 빠졌다 — 몸이 얼었다'); band('troop', -1, '얼음물에 빠져 기운이 빠졌다');
      const back = R.nodes[Math.max(0, now.i - 1)], bx = back.kind === 'shore' ? back.x : back.x, bz = back.kind === 'shore' ? back.z : back.zc; S.px = bx; S.pz = bz; S.det = Math.min(100, S.det + 35);
      say('풍덩! — 얼음이 깨졌다. 석이가 끌어올렸다. 금 간 얼음은 엎드려(C) 기어서!', null, 4); ppl.talk(P.seok, '잡아! … 엎드려서 가야 해!', 2.6);
      function fx() { const y = ICE_Y; for (let i = 0; i < 6; i++) c.fx.puff(q.x + (Math.random() - 0.5) * 2, y + 0.2, q.zc + (Math.random() - 0.5) * 2, { size: 1.2, life: 1.2, vy: 1.2, op: 0.6, col: 0xdfeaf2 }); } },
    /* 석이: 내 발자국(얼음장에 붙은 자리)을 따라온다. 얼음이 떨어져 있으면 기다린다 */
    seok(dt) { const s = P.seok; if (!s || st.ph === 'meet') return; const cr = st.crumbs, here = ch.nodeAt(S.px, S.pz), key = here ? { R: here.R.id, i: here.i, lx: S.px - (here.q.kind === 'shore' ? here.q.x : here.q.x), lz: S.pz - (here.q.kind === 'shore' ? here.q.z : here.q.zc) } : { R: null, x: S.px, z: S.pz };
      const pos = (k) => { if (!k.R) return [k.x, k.z]; const q = ROUTES[k.R].nodes[k.i]; return [(q.kind === 'shore' ? q.x : q.x) + k.lx, (q.kind === 'shore' ? q.z : q.zc) + k.lz]; };
      const lp = cr.length ? pos(cr[cr.length - 1]) : null; if (!lp || dist(lp[0], lp[1], S.px, S.pz) > 1.1) { cr.push(key); if (cr.length > 300) cr.shift(); }
      /* 2.4 m 뒤의 발자국 */
      let acc = 0, ti = 0; for (let i = cr.length - 1; i > 0; i--) { const a = pos(cr[i]), b = pos(cr[i - 1]); acc += dist(a[0], a[1], b[0], b[1]); if (acc >= 2.4) { ti = i - 1; break; } }
      const tk = cr[ti] || key, tp = pos(tk), sn = ch.nodeAt(s.x, s.z);
      const gap = dist(s.x, s.z, S.px, S.pz); let go = gap < 16;
      if (tk.R && sn && sn.R.id === tk.R && sn.i !== tk.i && !ch.touch(sn.R, Math.min(sn.i, tk.i))) go = false;   /* 얼음장이 떨어져 있다 */
      if (tk.R && !sn && ch.nodeAt(tp[0], tp[1]) && Math.abs(tk.i - (st.route ? 0 : 0)) > 1) go = go && true;
      if (sn && sn.q.kind !== 'shore') { s.x += sn.q.x - sn.q.px; s.z += sn.q.zc - sn.q.pz; }   /* 석이도 얼음장에 실려 간다 */
      if (go) { s.tx = tp[0]; s.tz = tp[1]; s.speed = S.crouch ? 2.2 : 4.8; st.seokWait = 0; } else { s.tx = s.x; s.tz = s.z; st.seokWait += dt; if (gap >= 16 && st.seokWait > 1) ppl.talk(s, '같이 가! 너무 빨라!', 2.4); }
      s.pose = S.crouch && gap < 10 ? 'prone' : 'stand'; },
    ask() { st.asked = true; ppl.talk(P.mun, '어디로 건너겠나? 길마다 얻는 것과 잃는 것이 있네.', 4);
      choose('문 서방 — 「어느 길로 건너겠나?」', ['A', 'B', 'C'].map((k) => { const R = ROUTES[k]; return { ic: R.ic, t: R.name, s: R.s, gain: R.gain, loss: R.loss, fn: () => ch.pick(R) }; }), '얼음장은 흐르며 붙었다 떨어진다 — 붙을 때 건넌다'); },
    pick(R, quiet) { st.route = R; st.ph = 'bank'; S.tags.cross = R.id; if (quiet) { pad('bank', R.x, R.S + 3.5, 0xffcf4d, 2.6); pad('far', R.x, R.N - 4, 0x8ad08a, 3); say(`${R.name}로 간다`, null, 2); return; } pad('bank', R.x, R.S + 3.5, 0xffcf4d, 2.6); pad('far', R.x, R.N - 4, 0x8ad08a, 3); pad('suni', SUNI[0], SUNI[1], 0xffcf4d, 2.2); S.detOn = true; S.det = 0;
      for (const q of R.nodes) { if (q.kind !== 'shore') q.ring = true; }
      ppl.talk(P.mun, R.id === 'A' ? '초소 불빛이 훑고 지나가면 그때 가게.' : R.id === 'B' ? '갈대숲에 엎드리면 불빛도 못 찾네.' : '금 간 얼음은 엎드려 기게. 몸을 넓게 펴면 덜 깨지네.', 3.6);
      say(`${R.name} — 둑 아래 강가 얼음 끝(노란 고리)까지. 불빛이 오면 C 로 엎드려 가만히`, null, 4.4); },
    arrive(late) { if (st.ph === 'done') return; c.closeChoice(); const wasPh = st.ph; c.clockEnd('b11dawn', !late, { k: clamp(1 - st.t / LEN, 0, 1), who: '순이', line: '왔구나! 하늘이 밝기 직전이야', lost: '날이 샜다 — 강가에서 떨다가 문 서방 쪽배로 건넜다', road: '젖은 몸으로 마을까지 — 발자국이 드러났다', warm: '순이 — 「추웠지? 우리 집 아궁이 불이 아직 따뜻해」' }); st.ph = 'done'; st.endT = 0; S.detOn = false; c.setCrouch(false);
      if (late) { st.late = true; if (!st.route) { st.route = ROUTES.B; S.tags.cross = 'B'; } band('hunger', 6, '날이 새도록 강가에서 떨었다'); band('trace', 4, '날이 밝아 강가 발자국이 드러났다'); cmd('문 서방', '날이 새네! — 내 쪽배로 어서!', 3.2); S.px = SUNI[0] + 3; S.pz = SUNI[1] + 4; P.seok.x = S.px + 1.5; P.seok.z = S.pz + 1; P.suni.m.visible = true; }
      const together = dist(P.seok.x, P.seok.z, S.px, S.pz) < 14 || late;
      st.together = together; if (together) band('troop', 4, '석이와 함께 건넜다 — 부대가 될 사람 하나');
      ppl.talk(P.suni, together ? '두 분 다 무사하네요! 우리 마을로 가요.' : '혼자예요? … 동무는 내일 밤 건너오겠죠.', 3.4); P.suni.look = 'me'; SFX.good();
      if (!together) ppl.talk(P.seok, '먼저 가! 다음 밤에 건널게!', 3); st.wasPh = wasPh; },
    cine() { if (st.ph === 'done') return { pos: [SUNI[0] + 10, H(SUNI[0], SUNI[1]) + 6, SUNI[1] - 12], look: [SUNI[0] - 6, ICE_Y + 2, SUNI[1] + 40], fov: 44 }; return null; },
    job() { if (st.ph === 'meet' && dist(S.px, S.pz, P.mun.x, P.mun.z) < 3.4 && !c.choosing()) return { key: 'mun', need: 0.6, label: '문 서방에게 길 듣기', fn: () => ch.ask() }; return null; },
    /* 다음 얼음장(지금 할 일이 가리키는 자리) */
    nextAt() { const R = st.route; if (!R) return null; const i = Math.min(R.nodes.length - 1, Math.max(0, (st.node && st.node.R === R ? st.node.i : st.last) + 1)), q = R.nodes[i]; return q.kind === 'shore' ? [q.x, q.z - (i ? 1 : -1)] : [q.x, q.zc]; },
    tasks() { const L = [], ph = st.ph;
      L.push({ id: 'mun', req: true, t: '문 서방에게 건널 길 듣기', how: '문 서방 곁(노란 고리)에 <b>가만히</b> — 길 셋 가운데 고른다', done: () => !!st.route, at: () => (ph === 'meet' ? [P.mun.x, P.mun.z] : null), tag: '🧔 문 서방' });
      L.push({ id: 'bank', req: true, t: '불빛을 피해 강가 얼음 끝까지', how: () => (S.det > 30 ? '<b>불빛 속이다</b> — <kbd>C</kbd> 엎드려 가만히, 지나가면 다시' : '둑 아래 노란 고리까지 — 불빛이 오면 <kbd>C</kbd>'), done: () => ph === 'ice' || ph === 'shore' || ph === 'done', at: () => (ph === 'bank' && st.route ? [st.route.x, st.route.S + 3.5] : null), tag: '🧊 강가 얼음 끝', wait: ph === 'meet' });
      L.push({ id: 'ice', req: true, t: '얼음장 건너기', how: () => { const n = st.node; if (n && n.q.kind === 'thin') return '<b>금 간 얼음</b> — <kbd>C</kbd> 엎드려 기자'; const R = st.route; if (R && n && n.R === R && n.i < R.nodes.length - 1) return ch.touch(R, n.i) ? '<b>지금 붙었다</b> — 건너가자!' : '떨어져 있다 — <b>가만히 기다리면</b> 다시 붙는다'; return '다음 얼음장이 붙을 때 건너간다'; }, done: () => ph === 'shore' || ph === 'done', at: () => (ph === 'ice' ? ch.nextAt() : null), tag: () => { const R = st.route, n = st.node; return R && n && n.R === R && n.i < R.nodes.length - 1 ? (ch.touch(R, n.i) ? '✅ 붙었다 — 건너!' : '⏳ 기다려') : '🧊 다음 얼음장'; }, wait: ph === 'meet' || ph === 'bank' });
      L.push({ id: 'suni', req: true, t: '건너편 등불까지', how: '등불을 든 아이에게 — 마중 나온 사람이다', done: () => ph === 'done', at: () => (ph === 'shore' ? [P.suni.x, P.suni.z] : null), tag: '🏮 마중 나온 등불', wait: ph !== 'shore' });
      L.push({ id: 'seok', req: false, t: '석이와 함께 건너기', how: '너무 멀어지면 석이가 멈춘다 — 얼음장이 붙었을 때 함께', done: () => st.together === true, gone: () => ph === 'done' && !st.together, at: () => (ph === 'bank' || ph === 'ice' || ph === 'shore' ? [P.seok.x, P.seok.z] : null), tag: () => (dist(P.seok.x, P.seok.z, S.px, S.pz) > 12 ? '🧑 석이가 처졌다' : '🧑 석이') });
      L.push({ id: 'dark', req: false, t: '한 번도 들키지 않기', how: '불빛 속에서는 <kbd>C</kbd> 엎드려 가만히', done: () => ph === 'done' && !st.spotB, gone: () => st.spotB > 0, at: () => null });
      return L; },
    tags(put) { if (st.ph === 'meet') return;
      const R = st.route; if (R && (st.ph === 'bank' || st.ph === 'ice')) R.nodes.forEach((q, i) => { if (q.kind === 'shore' || !(dist(S.px, S.pz, q.x, q.zc) < 26)) return; if (q.kind === 'thin') put(q.x, ICE_Y + 1.2, q.zc, '⚠ 금 간 얼음', 'hot'); });
      for (const p of st.pat) if (dist(S.px, S.pz, p.m.x, p.m.z) < 70) put(p.m.x, H(p.m.x, p.m.z) + 2.6, p.m.z, p.stopT > 0 ? '🔦 순찰 — 강을 비춘다' : '🔦 순찰', p.stopT > 0 ? 'hot' : '');
      if (dist(S.px, S.pz, POST[0], POST[1]) < 80) put(POST[0], H(POST[0], POST[1]) + 4.6, POST[1], '초소 불빛', ''); },
    mini(g, k, X, Z) { for (const kk of 'ABC') { const R = ROUTES[kk]; g.globalAlpha = !st.route || st.route === R ? 1 : 0.35; for (const q of R.nodes) { g.fillStyle = q.kind === 'thin' ? '#9fb4c0' : '#eef4f8'; if (q.kind === 'shore') g.fillRect(X(q.x - q.w / 2), Z(q.z - q.d / 2), q.w * k, q.d * k); else if (!(q.broken > 0)) { g.beginPath(); g.arc(X(q.x), Z(q.zc), Math.max(2, q.r * k), 0, 6.28); g.fill(); } } } g.globalAlpha = 1;
      g.fillStyle = '#ffd27a'; for (const p of st.pat) { g.beginPath(); g.arc(X(p.m.x), Z(p.m.z), 4, 0, 6.28); g.fill(); } g.beginPath(); g.arc(X(POST[0]), Z(POST[1]), 4, 0, 6.28); g.fill(); g.strokeStyle = 'rgba(255,240,190,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(POST[0]), Z(POST[1])); g.lineTo(X(POST[0] + Math.sin(st.postA) * 46), Z(POST[1] + Math.cos(st.postA) * 46)); g.stroke();
      g.fillStyle = '#3fb46a'; g.beginPath(); g.arc(X(SUNI[0]), Z(SUNI[1]), 5, 0, 6.28); g.fill(); },
    finish() { if (st.done) return; st.done = true; const R = st.route || ROUTES.B, T = S.tags; T.cross = R.id; T.seok = st.together ? 1 : 0; T.wet = st.wet ? 1 : 0; T.spotB = st.spotB; T.late = st.late ? 1 : 0;
      const head = st.late ? '날이 새서야 건넜다' : st.together && !st.spotB ? '어둠 속에 함께 건넜다' : st.together ? '들켰지만 함께 건넜다' : '혼자 건넜다';
      c.endChapter({ b0: st.b0, t0: st.t0, head,
        marks: [{ t: `길 — ${R.name}`, ok: true }, { t: st.together ? '석이와 함께' : '석이가 처졌다', ok: st.together }, { t: st.spotB ? `불빛에 ${st.spotB}번 들킴` : '들키지 않았다', ok: !st.spotB }, { t: st.falls ? `얼음물에 ${st.falls}번 빠짐` : st.wet ? '발이 젖었다' : '젖지 않았다', ok: !st.wet }, { t: st.late ? '날이 샜다' : '밤 안에 건넜다', ok: !st.late }],
        lines: [`${R.name}로 두만강을 건넜다${st.late ? ' — 날이 새도록 건너지 못해 문 서방이 쪽배로 건네주었다' : ''}`,
          st.together ? '석이가 내 발자국을 밟고 끝까지 따라왔다 — 간도에서 함께 부대가 될 사람이다' : '석이는 얼음이 떨어져 건너편에 남았다 — 다음 날 밤 따로 건너왔다',
          st.spotB ? `순찰 불빛에 ${st.spotB}번 들켰다 — 「누가 강을 건넌다」는 말이 돈다(👣 흔적)` : '한 번도 들키지 않았다 — 강가에 우리가 건넌 표시가 없다',
          st.falls ? `금 간 얼음이 깨져 ${st.falls}번 얼음물에 빠졌다 — 엎드려 기면 덜 깨진다` : st.wet ? '여울물에 발이 젖었다' : ''].filter(Boolean),
        pass: [`👥 부대 ${Math.round(S.band.troop)} — 사람이 모일수록 오른다`, `👣 흔적 ${Math.round(S.band.trace)} · 🍚 배고픔 ${Math.round(S.band.hunger)}`],
        nightLine: '강가 마을에서 하룻밤을 묵고, 골짜기 안쪽 상촌으로 간다',
        hist: '역사 한 줄: 일제의 탄압을 받던 사람들이 만주와 연해주로 건너가 일제에 맞섰고, 독립운동가들은 국외에서 학교를 세우고 독립군을 길렀다(교과서).<br><small>얼음 풀리는 밤의 두만강 · 순찰과 초소 불빛 · 석이 · 문 서방 · 순이 · 건너는 길 셋은 놀이로 꾸민 것이다.</small>', delay: 0.4 }); },
    dispose() { for (const s of st.lights) { scene.remove(s); scene.remove(s.target); } st.lights.length = 0; const ce = document.getElementById('ice'); if (ce) ce.style.display = 'none'; } };
  return ch;
}
