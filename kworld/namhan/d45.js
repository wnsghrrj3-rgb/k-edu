/* 남한산성 · 마흔닷새째 「마지막 회의」(큰판셋 C-5 「45 · 마지막 회의」 — 새 장)
   촛불 밤 — 행궁 안 방(병풍 · 서안 · 촛불 · 화로 · 두 줄로 꿇어앉은 대신들). 들어가기 전에 행궁 문 밖 사람들의 소리를 들을 수 있다
   (지도서: 1637년 1월 끝 무렵 군사들이 행궁으로 몰려와 전쟁을 끝내자고 했다 — 여기선 문 앞에 모인 사람들로 조용히).
   회의: 내관이 건네는 여섯 장(청이 내건 것 셋 · 임금이 바라는 것 셋)을 한 장씩 — 왼쪽 상 「받아들인다」 / 오른쪽 상 「지키려 한다」 고리에 서서 놓는다.
   그리고 김상헌과 최명길이 처음으로 같은 말을 한다: 「백성은 다치지 않게 해 달라고 하십시오.」
   카드: 성문을 나서기로 한다 — 날을 정한다('go') / 아직 나가지 않는다 — 더 버틴다('hold' → 끝 「너무 늦은 문」).
   마흔이틀째에 이미 「성문을 나서기로」 했으면 회의는 「나서기로 한 뒤 — 무엇을 지킬지」로 열리고, 마지막 카드의 「더 버틴다」는 마음을 바꾸는 것이 된다.
   넘기는 값: d45('go' | 'hold') · keep45(지키려 한 것 — 'people' 'home' 'land' 'out' 'lord' 'prince') · heard45 · sortHelp · peopleMoved.
   한 줄 가운데 슬래시 두 개 주석 금지. */

/* 무너진 성벽(마흔이틀째 wallDown) — d42.js 와 같은 도우미. 끝나면 wallMend 로 되돌린다 */
const SIDE_A = { e: -0.04, n: -Math.PI / 2 + 0.07, s: Math.PI / 2 - 0.1, w: Math.PI + 0.32 };
function wallHurt(c, sides, keep) {
  const { THREE, scene, fort, ART, art, angD, ringAt } = c;
  const M = new THREE.Matrix4(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0), v = new THREE.Vector3(), live = fort.segs.filter((q) => !q.broken);
  for (const k of sides || []) { if (keep.done[k] || SIDE_A[k] == null || !live.length) continue; keep.done[k] = 1; const a = SIDE_A[k];
    const seg = live.reduce((b, q) => (Math.abs(angD(q.th, a)) < Math.abs(angD(b.th, a)) ? q : b));
    scene.traverse((o) => { if (!o.isInstancedMesh) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); v.setFromMatrixPosition(M); if (Math.abs(v.x - seg.x) < 0.6 && Math.abs(v.z - seg.z) < 0.6 && M.determinant() !== 0) { keep.hidden.push([o, i, M.clone()]); o.setMatrixAt(i, Z0); o.instanceMatrix.needsUpdate = true; } } });
    let m; if (ART.nh_wall_broken) m = art('nh_wall_broken'); else { m = new THREE.Mesh(new THREE.BoxGeometry(8, 1.9, 2.6), new THREE.MeshStandardMaterial({ color: 0xa8a294, roughness: 1 })); m.geometry.translate(0, 0.95, 0); }
    m.position.set(seg.x, seg.y, seg.z); m.rotation.y = seg.ry; m.scale.set(seg.s, 1, 1); scene.add(m); keep.objs.push(m);
    for (const [dk, kk, s] of [[-0.014, 0.975, 0.9], [0.012, 0.97, 0.75], [0.002, 1.03, 1.15]]) { const [x, z] = ringAt(seg.th + dk, kk); const r = fort.put('nh_rubble', x, z, seg.ry + dk * 60, s, [2.2, 0.9, 1.6, 0x9a948a]); if (r) keep.objs.push(r); }
    keep.segs.push(seg); }
  return keep; }
function wallMend(keep) { for (const [o, i, M] of keep.hidden) { o.setMatrixAt(i, M); o.instanceMatrix.needsUpdate = true; } keep.hidden.length = 0; }

export default function d45(c) {
  const { S, THREE, scene, say, cmd, val, pad, pads, ppl, choose, SFX, PLACES, later, endChapter, H, fort, ART, art, glow, avg } = c;
  const P = PLACES.palace, X = P.x, Z = P.z, clone = (o) => JSON.parse(JSON.stringify(o)), v0 = clone(S.v), t0 = clone(S.tags);
  const goAlready = S.tags.d42 === 'go';
  const ch = { title: '마지막 회의', place: '행궁 안 방', when: '마흔닷새째 · 촛불 밤', goal: goAlready ? '성문을 나서기로 한 뒤 — 무엇을 받아들이고 무엇을 지킬지' : '마지막 회의 — 무엇을 받아들이고 무엇을 지킬지', len: 280, idle: '' };
  const st = { ph: 'walk', heard: false, ci: 0, sorted: {}, leave: null, pick: null, done: false, t: 0, cineK: null, papers: { acc: 0, keep: 0 } };
  ch.st = st;
  c.setLight({ sun: [0x6a7aa8, 0.28], hemi: [0x3e4866, 0.6, 0x1e2232], fog: [0x1c2232, 34, 230], sky: [0x080c18, 0x1e2640, 0x4a5880, [-0.3, 0.35, 0.6], 0.15], clouds: [0x2a3244, 0.5], exp: 1.34, snow: [0.1, 0.25] });
  const keepW = wallHurt(c, S.tags.wallDown || (S.tags.d42 ? ['e'] : []), { done: {}, hidden: [], objs: [], segs: [] });
  const near = (x, z, r) => Math.hypot(S.px - x, S.pz - z) < r;

  /* ───── 방(지붕 없이 위에서 들여다보는 방 · 돌 기단 위) ───── */
  const RX0 = X - 7, RX1 = X + 7, RZ0 = Z + 15.8, RZ1 = Z + 25.8, DOOR = 1.5, RAMP = 2.6, MZ = (RZ0 + RZ1) / 2;
  let Yf = -1e9, Ymin = 1e9; for (let x = RX0; x <= RX1 + 0.01; x += 1) for (let z = RZ0; z <= RZ1 + 0.01; z += 1) { const h = H(x, z); Yf = Math.max(Yf, h); Ymin = Math.min(Ymin, h); }
  Yf += 0.12;
  const inRoom = (x, z) => x > RX0 - 0.05 && x < RX1 + 0.05 && z > RZ0 - 0.05 && z < RZ1 + 0.05;
  const onRamp = (x, z) => Math.abs(x - X) < DOOR + 0.5 && z >= RZ1 && z < RZ1 + RAMP;
  ch.ground = (x, z) => (inRoom(x, z) ? Yf : onRamp(x, z) ? Yf + (H(x, z) - Yf) * ((z - RZ1) / RAMP) : null);
  const yAt = (x, z) => (inRoom(x, z) ? Yf : null);
  const paperTex = (() => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const g = cv.getContext('2d'); g.fillStyle = '#efe4c8'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#7a5434'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 128); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(128, i * 32); g.stroke(); } const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const mats = {}; const mat = (col, map, rep) => { const k = col + '|' + (map ? rep : ''); if (!mats[k]) { const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 }); if (map) { m.map = map.clone(); m.map.needsUpdate = true; m.map.repeat.set(rep[0], rep[1]); } mats[k] = m; } return mats[k]; };
  const bx = (w, h, d, col, x, y, z, map, rep) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(col, map, rep)); m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; };
  const WH = 2.7, WOOD = 0x5a3424;
  if (ART.nh_room && ART.nh_room_base && ART.nh_room_steps) { /* 블렌더 방(창호 벽 · 기둥 · 장판) + 돌 기단 + 섬돌 — 자리 · 크기는 예전 상자와 같다 */ const rm = art('nh_room'), rb = art('nh_room_base'), rs = art('nh_room_steps'); rm.position.set(X, Yf, MZ); rb.position.set(X, Yf, MZ); rs.position.set(X, Yf, RZ1); rs.scale.y = Math.max(0.12, Yf - H(X, RZ1 + RAMP)); scene.add(rm, rb, rs); } else {
  bx(14.6, Yf - Ymin + 0.5, 10.6, 0x8e887c, X, Ymin - 0.5, MZ);
  bx(14, 0.05, 10, 0xc8a464, X, Yf - 0.04, MZ);
  bx(14, WH, 0.16, 0xffffff, X, Yf, RZ0, paperTex, [7, 1.4]);
  bx(0.16, WH, 10, 0xffffff, RX0, Yf, MZ, paperTex, [5, 1.4]); bx(0.16, WH, 10, 0xffffff, RX1, Yf, MZ, paperTex, [5, 1.4]);
  for (const [a, b] of [[RX0, X - DOOR], [X + DOOR, RX1]]) bx(b - a, 0.5, 0.16, WOOD, (a + b) / 2, Yf, RZ1);
  for (let x = RX0; x <= RX1 + 0.01; x += 2) { bx(0.24, WH + 0.1, 0.26, WOOD, x, Yf, RZ0); if (Math.abs(x - X) > DOOR - 0.2 || Math.abs(x - X) < 0.01) { if (Math.abs(x - X) > 0.5) bx(0.24, WH + 0.1, 0.26, WOOD, x, Yf, RZ1); } }
  for (const x of [X - DOOR, X + DOOR]) bx(0.24, WH + 0.1, 0.26, WOOD, x, Yf, RZ1);
  for (let z = RZ0 + 2.5; z < RZ1; z += 2.5) { bx(0.26, WH + 0.1, 0.24, WOOD, RX0, Yf, z); bx(0.26, WH + 0.1, 0.24, WOOD, RX1, Yf, z); }
  bx(14.4, 0.24, 0.3, WOOD, X, Yf + WH, RZ0); bx(14.4, 0.24, 0.3, WOOD, X, Yf + WH, RZ1); bx(0.3, 0.24, 10.4, WOOD, RX0, Yf + WH, MZ); bx(0.3, 0.24, 10.4, WOOD, RX1, Yf + WH, MZ);
  for (let i = 0; i < 4; i++) { const z = RZ1 + 0.35 + i * (RAMP / 4), y0 = H(X, z); bx(2 * DOOR + 0.6, Math.max(0.06, Yf - (Yf - y0) * ((i + 0.5) / 4) - y0 + 0.02), RAMP / 4, 0x9a948a, X, y0 - 0.02, z); }
  }
  /* 병풍 · 서안 · 촛불 · 화로 · 상 둘 */
  const SEAT = [X, Z + 17.3], ACC = [X - 2.7, Z + 24.1], KEEP = [X + 2.7, Z + 24.1], MID = [X, Z + 24.1];
  fort.put('nh_screen', X, Z + 16.3, 0, 1.15, [2.6, 1.6, 0.12, 0xd8c8a0], null, Yf);
  fort.put('nh_desk', X, Z + 18.3, 0, 1.1, [0.95, 0.32, 0.46, 0x5a3a24], null, Yf);
  const candles = [[X - 0.3, Z + 18.3, Yf + 0.33], [X + 0.3, Z + 18.3, Yf + 0.33], [RX0 + 0.8, Z + 21, Yf], [RX1 - 0.8, Z + 21, Yf]];
  const candleM = [];   /* 채우기 3: 서안 위 두 촛불이 회의 동안 타 들어간다 */
  for (const [x, z, y] of candles) { const m = fort.put('nh_candle', x, z, 0, y > Yf + 0.1 ? 1 : 1.6, [0.08, 0.32, 0.08, 0xf2ead8], null, y); const g = glow(scene, x, y + (y > Yf + 0.1 ? 0.42 : 0.65), z, 0.8, 0xffb860); g.material.fog = false; if (y > Yf + 0.1) candleM.push({ m, g, y, s: m ? m.scale.y : 1, gy: g.position.y }); }
  for (const [x, z, i] of [[X, Z + 19.6, 34], [X - 4.5, Z + 22.5, 12], [X + 4.5, Z + 22.5, 12]]) { const L = new THREE.PointLight(0xffb060, i, 16, 1.3); L.position.set(x, Yf + 2.3, z); scene.add(L); }
  for (const x of [X - 5.6, X + 5.6]) { fort.put('nh_brazier', x, Z + 17.6, 0, 1, [0.8, 0.5, 0.7, 0x3a3230], null, Yf); c.makeFire(x, Z + 17.6, { s: 0.28, light: false, y: Yf + 0.4 }); }
  const tbl = (x) => fort.put('nh_desk', x, Z + 24.1, Math.PI / 2, 1.7, [0.95, 0.32, 0.46, 0x6a4a30], null, Yf);
  tbl(X - 4.3); tbl(X + 4.3);
  if (ART.nh_runner) { for (const [x, col] of [[X - 4.3, 0xc8642a], [X + 4.3, 0x3a8a4a]]) { const r = art('nh_runner', { cloth: col }); r.position.set(x, Yf + 0.52, Z + 24.1); scene.add(r); } } else { bx(0.5, 0.02, 1.2, 0xc8642a, X - 4.3, Yf + 0.52, Z + 24.1); bx(0.5, 0.02, 1.2, 0x3a8a4a, X + 4.3, Yf + 0.52, Z + 24.1); }
  pad('seat', SEAT[0], SEAT[1], 0xffcf4d, 1.6); pad('acc', ACC[0], ACC[1], 0xf0a060, 1.4); pad('keep', KEEP[0], KEEP[1], 0x7ad07a, 1.4);
  for (const k of ['seat', 'acc', 'keep']) { const m = pads[k].m, p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Yf + 0.08); p.needsUpdate = true; }
  function addPaper(side) { const n = st.papers[side]++, x = side === 'acc' ? X - 4.3 : X + 4.3; const px = x + (n % 2 ? 0.08 : -0.06), py = Yf + 0.54 + n * 0.018, pz = Z + 23.7 + (n % 3) * 0.32; let m; if (ART.nh_paper) { m = art('nh_paper'); m.scale.setScalar(0.68); m.position.set(px, py, pz); scene.add(m); } else m = bx(0.34, 0.015, 0.24, 0xf4ecd8, px, py, pz); m.rotation.y = (n % 3 - 1) * 0.2; return m; }
  /* 부러진 기둥(마흔이틀째) */
  fort.put('nh_pillar_broken', X + 4.6, Z + 9.4, 0.5, 1, [0.5, 1.5, 0.5, 0xa8382a]);

  /* ───── 행궁 바깥문 · 문 밖 사람들 ───── */
  const OZ = Z + 35, CROWD = [X, OZ + 2.6];
  for (const dx of [-5, -11, -17, 5, 11, 17]) fort.put('nh_palace_wall', X + dx, OZ, 0, 1, [6, 2.2, 0.8, 0xc8bca8]);
  for (const dx of [-2.3, 2.3]) { const x = X + dx; fort.put(ART.nh_lantern_post ? 'nh_lantern_post' : 'nh_torch_post', x, OZ, 0, 1.1, [0.2, 2.2, 0.2, 0x5a4030]); glow(scene, x, H(x, OZ) + 2.3, OZ, 2.2, 0xffc080); }
  pad('crowd', CROWD[0], CROWD[1], 0x8ad0ff, 2.2);
  const crowd = [['sol', -2.6, 5, 1], ['sol', 2.4, 5.4, 0], ['sol', -0.6, 6.8, 1], ['sol', 3.8, 7.2, 0], ['folkw', -3.8, 7.4, 0], ['folk', 1.2, 8, 0], ['halmi', -1.8, 8.6, 0], ['folk', 4.6, 9, 0], ['sol', 0, 9.6, 1]].map(([k, dx, dz, tor]) => { const p = ppl.cast(k, X + dx, OZ + dz, Math.PI, { torch: !!tor, spear: false }); p.quiet = true; p.look = 'me'; return p; });
  if (ART.nh_crowd) fort.put('nh_crowd', X - 1, OZ + 12, 0, 1.1);
  for (const [dx, dz] of [[-2.6, 5], [-0.6, 6.8], [0, 9.6]]) { const L = new THREE.PointLight(0xff9a40, 10, 14, 1.4); L.position.set(X + dx, H(X + dx, OZ + dz) + 2.6, OZ + dz); scene.add(L); }
  const gGen = ppl.cast('gen', X + 2.2, OZ + 2, Math.PI); gGen.quiet = true; gGen.look = 'me';
  for (const dx of [-2.6, 2.6]) { const x = X + dx, z = RZ1 + 3.4; fort.put(ART.nh_lantern_post ? 'nh_lantern_post' : 'nh_torch_post', x, z, 0, 1, [0.2, 2.2, 0.2, 0x5a4030]); const L = new THREE.PointLight(0xffb060, 10, 14, 1.5); L.position.set(x, H(x, z) + 2.6, z); scene.add(L); glow(scene, x, H(x, z) + 2.1, z, 2, 0xffc080); }

  /* ───── 막는 것: 방의 벽(문 자리만 열림) · 바깥 담 ───── */
  const segD = (x, z, ax, az, bx2, bz) => { const dx = bx2 - ax, dz = bz - az, L2 = dx * dx + dz * dz, t = L2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)) : 0; return Math.hypot(x - ax - dx * t, z - az - dz * t); };
  const WALLS = [[RX0, RZ0, RX1, RZ0], [RX0, RZ0, RX0, RZ1], [RX1, RZ0, RX1, RZ1], [RX0, RZ1, X - DOOR, RZ1], [X + DOOR, RZ1, RX1, RZ1], [X - 20, OZ, X - 2, OZ], [X + 2, OZ, X + 20, OZ]];
  ch.block = (x, z) => WALLS.some((w) => segD(x, z, w[0], w[1], w[2], w[3]) < 0.45);

  /* ───── 사람: 대신들은 두 줄로 꿇어앉는다 ───── */
  const seat = (p, ry) => { p.pose = 'sit'; p.ry = ry; p.yAt = yAt; p.quiet = true; p.look = null; return p; };
  const ROWZ = [Z + 19.7, Z + 21.2, Z + 22.7];
  const kim = seat(ppl.cast('kim', X - 2.6, ROWZ[0], Math.PI / 2), Math.PI / 2), choi = seat(ppl.cast('choi', X + 2.6, ROWZ[0], -Math.PI / 2), -Math.PI / 2);
  const offs = [[-1, 1], [-1, 2], [1, 1], [1, 2]].map(([sd, r], i) => seat(ppl.cast('nae', X + sd * 2.6, ROWZ[r], sd < 0 ? Math.PI / 2 : -Math.PI / 2, { robeC: [0x4a5a6a, 0x5a4a6a, 0x6a5a4a, 0x4a6a5a][i], name: '대신' }), sd < 0 ? Math.PI / 2 : -Math.PI / 2));
  void offs;
  S.px = X + 0.6; S.pz = RZ1 - 0.9; S.pdir2 = Math.PI; ch.yaw = 0;
  const nae = ppl.cast('nae', S.px - 1.3, S.pz + 1, 0); nae.quiet = true; nae.speed = 5.6; nae.yAt = yAt;

  /* ───── 여섯 장 ───── */
  const CARDS = [
    { k: 'out', who: 'qing', t: '임금이 직접 성 밖으로 나와 항복한다' },
    { k: 'people', who: 'me', t: '백성을 다치지 않게 해 달라' },
    { k: 'lord', who: 'qing', t: '청을 임금의 나라로 섬긴다 (임금과 신하의 관계)' },
    { k: 'home', who: 'me', t: '성 안 사람들을 집으로 돌려보내 달라' },
    { k: 'prince', who: 'qing', t: '왕자를 청으로 보낸다' },
    { k: 'land', who: 'me', t: '조선이라는 나라는 그대로 남게 해 달라' }];
  const css = document.createElement('style'); css.textContent = `
#nh45{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:7;display:none;pointer-events:none;width:min(560px,78vw);background:linear-gradient(180deg,#f8efd8,#e9d9b2);color:#2a2018;border-radius:10px;box-shadow:0 8px 26px rgba(0,0,0,.55);padding:9px 16px 11px;text-align:center;font-family:var(--serif,serif);border:3px solid #9a3a2a;box-sizing:border-box}
#nh45.me{border-color:#2f5fa8}#nh45 small{display:block;font-family:var(--sans,sans-serif);font-size:12px;font-weight:900;letter-spacing:.08em;color:#9a3a2a}#nh45.me small{color:#2f5fa8}
#nh45 b{display:block;font-size:21px;line-height:1.3;margin:3px 0 5px}#nh45 em{display:flex;justify-content:space-between;gap:8px;font-style:normal;font-family:var(--sans,sans-serif);font-size:13px;font-weight:900}
#nh45 em span:first-child{color:#b0502a}#nh45 em span:last-child{color:#2a7a3a}body.choosing #nh45,body.cine #nh45{display:none!important}
@media (max-width:640px){#nh45{bottom:auto;top:116px;z-index:12;width:92vw;padding:7px 10px 8px}#nh45 b{font-size:17px}#nh45 em{font-size:12px}}`;
  document.head.appendChild(css);
  const hand = document.createElement('div'); hand.id = 'nh45'; document.body.appendChild(hand);
  function showHand() { const cd = CARDS[st.ci]; if (!cd) { hand.style.display = 'none'; return; } hand.className = cd.who === 'me' ? 'me' : ''; hand.innerHTML = `<small>${cd.who === 'qing' ? '📜 청이 내건 것' : '🖌 임금이 바라는 것'} · ${st.ci + 1}/${CARDS.length}</small><b>${cd.t}</b><em><span>🤝 받아들인다 — 주황 고리</span><span>초록 고리 — 지키려 한다 🛡</span></em>`; hand.style.display = 'block'; }
  function hideHand() { hand.style.display = 'none'; }

  ch.start = () => {
    S.frozen = true; S.zoom = innerWidth < innerHeight ? 1.6 : 0.72; SFX.gong();
    cmd('내관', goAlready ? '전하, 대신들이 모였습니다. 성문을 나서기로 한 뒤 — 무엇을 지킬지 정하는 자리입니다.' : '전하, 대신들이 모두 모였습니다. 마지막 회의입니다.', 4.6);
    later(4.8, () => { S.frozen = false; say('행궁 바깥문 밖이 웅성거린다 — 들어가기 전에 들어 볼 수도 있다', 'w0', 3.6); ppl.talk(crowd[1], '전하를 뵙게 해 주시오!', 2.6); });
  };
  ch.assist = (lv) => {
    if (lv === 1) { cmd('내관', st.ph === 'walk' ? '전하, 대신들이 기다립니다. 병풍 앞 자리로 가시지요.' : st.ph === 'sort' ? '전하, 이 장을 주황 고리(받아들인다)나 초록 고리(지키려 한다)에 서서 놓으십시오.' : '전하…', 3.4); return; }
    if (st.ph === 'walk') { S.px = SEAT[0]; S.pz = SEAT[1]; say('내관이 자리로 모셨다', 'as1', 2.4); meet(); return; }
    if (st.ph === 'sort') { S.tags.sortHelp = 1; val('mor', -1, '대신들이 대신 정했다'); cmd('내관', '그럼 대신들이 늘 하던 대로 적겠습니다.', 3); while (st.ci < CARDS.length) place(CARDS[st.ci].who === 'me' ? 'keep' : 'acc', true); }
  };

  /* ───── 문 밖 사람들 ───── */
  function listen() { if (st.heard) return; st.heard = true; S.tags.heard45 = 1; SFX.drum(0.3);
    ppl.talk(crowd[0], '전하! 이제 싸움을 끝내 주십시오!', 2.8);
    later(2.9, () => ppl.talk(crowd[3], '싸우자는 대감들 말만 듣지 마십시오!', 2.8));
    later(5.8, () => ppl.talk(crowd[4], '아이가 사흘째 죽 한 숟가락이에요.', 2.8));
    later(8.7, () => { ppl.talk(gGen, '물러들 가라! …전하, 송구합니다.', 2.8); val('folk', 2, '문 밖 사람들의 소리를 들었다'); }); }

  /* ───── 회의 ───── */
  function meet() { if (st.ph !== 'walk') return; st.ph = 'open'; S.frozen = true; st.cineK = 'room'; S.pdir2 = 0; SFX.gong();
    later(0.4, () => cmd('내관', '청이 내건 것과, 전하께서 지키고 싶은 것을 한 장씩 적었습니다.', 4.2));
    later(4.8, () => (st.heard ? ppl.talk(kim, '문 밖의 소리를 들으셨습니까. 군사들이 지쳤습니다.', 3.6) : ppl.talk(choi, '쌀이 거의 없습니다. 오늘 정해야 합니다.', 3.6)));
    later(8.8, () => { st.ph = 'sort'; S.frozen = false; st.cineK = null; showHand(); SFX.page(); if (innerWidth < innerHeight) S.yawT = Math.PI / 2; }); }
  const REACT = {
    out: { acc: [choi, '…전하께서 직접 나서시는 것이옵니다.'], keep: [choi, '그것은 청이 꼭 받아 내려 할 것입니다.'] },
    lord: { acc: [kim, '……'], keep: [kim, '옳습니다! 그것만은…'] },
    prince: { acc: [choi, '왕자님을… (고개를 숙인다)'], keep: [kim, '왕자님만은 지켜야 합니다!'] },
    people: { acc: [choi, '백성 일을 청에 맡기시렵니까…?'], keep: [choi, '그것이 가장 먼저입니다.'] },
    home: { acc: [nae, '…성 안 사람들이 걱정입니다.'], keep: [nae, '백성들이 기뻐할 것입니다.'] },
    land: { acc: [kim, '나라가 없어지면 다시 일어설 수 없습니다!'], keep: [kim, '나라가 남아야 다시 일어섭니다.'] } };
  function place(side, quiet) { const cd = CARDS[st.ci]; if (!cd || st.ph !== 'sort') return; st.sorted[cd.k] = side; addPaper(side); SFX.page(); st.leave = side;
    if (!quiet) { const r = REACT[cd.k][side]; ppl.talk(r[0], r[1], 2.6); }
    st.ci++; if (st.ci < CARDS.length) showHand(); else { hideHand(); st.ph = 'same0'; S.frozen = true; later(quiet ? 2.4 : 2.8, same); } }
  function same() { st.ph = 'same'; st.cineK = 'same'; S.frozen = true; S.px = SEAT[0]; S.pz = SEAT[1]; S.pdir2 = 0;
    const qk = CARDS.filter((q) => q.who === 'qing' && st.sorted[q.k] === 'keep').length, mk = CARDS.filter((q) => q.who === 'me' && st.sorted[q.k] === 'keep').length;
    if (mk >= 2) val('folk', 3, '백성을 지켜 달라고 했다');
    if (qk >= 2) val('mor', 2, '청의 조건에 맞서려 했다');
    for (const [p, dx] of [[kim, -0.7], [choi, 0.7]]) { p.pose = 'stand'; p.tx = X + dx; p.tz = Z + 20.3; p.speed = 2.2; p.look = 'me'; }
    later(2.4, () => ppl.talk(kim, '전하. 신은 끝까지 싸우자고 했습니다. 그러나 이제 한 가지만 청하십시오.', 4.2));
    later(6.8, () => ppl.talk(choi, '신도 같은 말씀을 드리려 했습니다.', 3));
    later(10, () => { ppl.talk(kim, '백성은 다치지 않게 해 달라고 하십시오.', 3.6); SFX.gong(); });
    later(13.8, () => { ppl.talk(choi, '백성은 다치지 않게 해 달라고 하십시오.', 3.6); say('처음으로 — 두 신하가 같은 말을 했다', 'same', 4); });
    later(18, () => { if (st.sorted.people !== 'keep') { st.sorted.people = 'keep'; S.tags.peopleMoved = 1; addPaper('keep'); say('「백성을 다치지 않게」 장을 「지키려 한다」 상으로 옮겼다', 'mv', 3.2); } });
    later(st.sorted.people !== 'keep' ? 21 : 18.4, card45); }
  function card45() { st.cineK = null;
    const keep = CARDS.filter((q) => st.sorted[q.k] === 'keep').map((q) => q.k); S.tags.keep45 = keep;
    choose(goAlready ? '성문을 나서기로 했다 — 이제 날을 정할까?' : '마지막 회의 — 성문을 나설까?', [
      { ic: '🚪', t: '성문을 나서기로 한다 — 날을 정한다', s: '이틀 뒤 아침, 서문으로', gain: '더 잃지 않는다 · 백성 마음 +', loss: '「싸우자」던 사람들이 운다', fn: () => pick45('go') },
      { ic: '🧱', t: '아직 나가지 않는다 — 더 버틴다', s: goAlready ? '마음을 바꾼다' : '쌀이 떨어질 때까지', gain: '「싸우자」 쪽이 이를 악문다', loss: '쌀 − · 군사들 기운 − · 너무 늦을 수 있다', fn: () => pick45('hold') }],
      `지키려 한 것 ${keep.length}장 · 쌀 앞으로 ${Math.round(S.v.rice)}날 · 군사들 ${Math.round(avg(S.v.mor))} · 백성 ${Math.round(S.v.folk)}`, { timer: 40, miss: '정하지 못하면 대신들이 「날을 정하자」로 모은다', onTimeout: () => pick45('go') }); }
  function pick45(k) { if (st.pick) return; st.pick = k; S.tags.d45 = k; S.frozen = true; st.cineK = 'after';
    if (k === 'go') { val('voice', -10, '성문을 나설 날을 정했다'); val('folk', 4, '싸움이 끝난다'); cmd('내관', '날을 정했습니다 — 이틀 뒤 아침, 서문입니다.', 4); later(4.2, () => ppl.talk(kim, '……전하, 부디.', 2.6)); }
    else { val('voice', 8, '아직 나가지 않는다'); val('rice', -2, '더 버틴다'); val('mor', -5, '쌀도 땔감도 없이 버틴다'); ppl.talk(choi, '전하…!', 2.4); later(2.6, () => ppl.talk(kim, '……', 2.4)); later(3, () => say('촛불이 다 탈 때까지 아무도 일어나지 않았다', 'af', 3.4)); }
    c.reveal(k === 'go' ? '날을 정했다 — 성 안 사람들은 무엇이라 할까…' : '아직이다 — 쌀은 며칠이나 버틸까…', k === 'go' ? '김상헌은 고개를 숙이고, 최명길은 소리 없이 운다. 「이틀 뒤 아침, 서문.」' : `쌀 앞으로 ${Math.max(0, Math.round(S.v.rice))}날 — 그 뒤엔 문이 저절로 열린다.`, null, { hold: 3 });
    later(6.4, finish); }

  /* 채우기 3: 촛불 시계 — 다 타면 대신들이 늘 하던 대로 적는다(군사들 기운 −1) */
  const CANDLE = 150;
  c.clock({ id: 'candle', total: CANDLE, left: () => st.ph === 'sort' ? CANDLE - (st.cT || 0) : null, ok: () => !S.tags.sortHelp, label: '🕯 촛불이 다 타기 전에',
    miss: '촛불이 다 탔다 — 대신들이 늘 하던 대로 적는다(군사들 기운 −1)', who: '내관', hurry: '전하, 촛불이 얼마 남지 않았습니다…', relief: '내관 「촛불이 꺼지기 전에 다 놓으셨습니다.」' });
  /* ───── 할 일 ───── */
  ch.tasks = () => [
    { id: 'seat', t: '병풍 앞 임금 자리로 — 회의를 연다', req: true, done: () => st.ph !== 'walk', at: () => (st.ph === 'walk' ? SEAT : null), how: '방 안 병풍 앞 노란 고리에 가만히 서기', tag: '🕯 임금 자리', wait: S.frozen && st.ph === 'walk' },
    { id: 'crowd', t: '행궁 바깥문 밖 — 사람들의 소리', req: false, done: () => st.heard, gone: () => !st.heard && st.ph !== 'walk', at: () => (st.ph === 'walk' ? CROWD : null), can: () => st.ph === 'walk', how: '바깥문 밖 파란 고리에 가만히 서기', tag: '👥 문 밖 사람들' },
    { id: 'sort', t: '조건 여섯 장을 상에 놓는다', req: true, done: () => st.ci >= CARDS.length, at: () => (st.ph === 'sort' ? MID : null), n: () => [st.ci, CARDS.length],
      how: () => (st.leave && near(st.leave === 'acc' ? ACC[0] : KEEP[0], ACC[1], 1.9) ? '한 걸음 나왔다가 — 다시 고리에 서면 다음 장을 놓는다' : '주황 고리 「받아들인다」 · 초록 고리 「지키려 한다」 — 가만히 서면 놓는다'), tag: '📜 한 장씩 상에 놓기', wait: st.ph !== 'sort' },
    { id: 'card', t: '성문을 나설지 정한다', req: true, done: () => !!st.pick, at: () => null, how: '카드에서 하나를 고른다', wait: true }];
  ch.job = () => {
    if (st.ph === 'walk') {
      if (near(SEAT[0], SEAT[1], 1.7)) return { key: 'seat', label: '🕯 자리에 앉아 회의를 연다', need: 0.8, fn: meet };
      if (!st.heard && near(CROWD[0], CROWD[1], 2.3)) return { key: 'crowd', label: '👂 사람들의 소리를 듣는다', need: 1, fn: listen };
      return null; }
    if (st.ph === 'sort') { for (const [k, p, lab] of [['acc', ACC, '🤝 「받아들인다」 상에 놓는다'], ['keep', KEEP, '🛡 「지키려 한다」 상에 놓는다']]) if (near(p[0], p[1], 1.5) && st.leave !== k) return { key: k + st.ci, label: lab, need: 0.7, fn: () => place(k) }; }
    return null; };
  ch.update = (dt) => {
    st.t += dt;
    if (st.leave && !near(st.leave === 'acc' ? ACC[0] : KEEP[0], ACC[1], 1.9)) st.leave = null;
    if (st.ph === 'sort' || st.ph === 'same') { st.cT = (st.cT || 0) + dt; if (st.ph === 'sort' && st.cT >= CANDLE && !S.tags.sortHelp) ch.assist(2); }
    { const k = Math.min(1, (st.cT || 0) / (CANDLE + 30)); for (const q of candleM) { if (q.m) q.m.scale.y = q.s * (1 - k * 0.7); q.g.position.y = q.gy - (q.gy - q.y) * k * 0.7; } }
    if (st.ph === 'walk' || st.ph === 'sort') { nae.tx = S.px + 1.2; nae.tz = S.pz + (inRoom(S.px, S.pz) ? 0.9 : 1.2); }
    pads.seat.m.visible = st.ph === 'walk'; pads.crowd.m.visible = st.ph === 'walk' && !st.heard; pads.acc.m.visible = pads.keep.m.visible = st.ph === 'sort';
  };
  ch.cine = () => {
    if (st.cineK === 'room') return { pos: [X + 0.6, Yf + 6.4, Z + 28.6], look: [X, Yf + 1, Z + 19.8], fov: innerWidth < innerHeight ? 62 : 48 };
    if (st.cineK === 'same') return innerWidth < innerHeight ? { pos: [X + 0.3, Yf + 7.5, RZ0 + 0.3], look: [X, Yf + 0.5, Z + 22.6], fov: 70 } : { pos: [X + 1.1, Yf + 3.3, RZ0 + 0.35], look: [X, Yf + 1.3, Z + 20.6], fov: 50 };
    if (st.cineK === 'after') return { pos: [X + 3.2, Yf + 3.4, Z + 24.4], look: [X, Yf + 1.2, Z + 17.6], fov: innerWidth < innerHeight ? 60 : 46 };
    return null; };
  ch.tags = (put) => {
    if (st.ph === 'sort') { put(X - 4.3, Yf + 1.5, Z + 24.1, `🤝 받아들인다<small>${st.papers.acc}장</small>`, 'hot'); put(X + 4.3, Yf + 1.5, Z + 24.1, `🛡 지키려 한다<small>${st.papers.keep}장</small>`, 'good'); }
    if (st.ph === 'walk') { put(X, Yf + 3.3, Z + 19.5, '🕯 대신들이 기다린다'); if (!st.heard) put(X, H(X, OZ + 7) + 3.4, OZ + 7, '👥 문 밖 사람들', 'hot'); }
  };
  ch.mini = (g, k, MX, MZ) => { const dot = (p, col) => { g.fillStyle = col; g.beginPath(); g.arc(MX(p[0]), MZ(p[1]), 5, 0, 6.28); g.fill(); };
    if (st.ph === 'walk') { dot(SEAT, '#e8a020'); if (!st.heard) dot(CROWD, '#3a8ad0'); } if (st.ph === 'sort') { dot(ACC, '#d06a30'); dot(KEEP, '#3aa04a'); } };
  ch.miniR = [X - 40, Z - 10, X + 40, Z + 60];
  ch.bot = { seat: () => SEAT, acc: () => ACC, keep: () => KEEP, mid: () => MID, crowd: () => CROWD, hand: () => CARDS[st.ci] || null, leave: () => st.leave };

  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = false; hideHand();
    const k = st.pick, V = S.v, keep = S.tags.keep45 || [], NAME = { out: '임금이 직접 나오지 않게', lord: '임금과 신하의 관계를 맺지 않게', prince: '왕자를 보내지 않게', people: '백성을 다치지 않게', home: '성 안 사람들을 집으로', land: '조선이 그대로 남게' };
    const kl = keep.map((q) => NAME[q]).join(' · ') || '아무것도';
    S.tags.diary = { ...(S.tags.diary || {}), d45: `마흔닷새째 — 마지막 회의. ${kl} — 지키려 했다. 김상헌과 최명길이 처음으로 같은 말을 했다 — 「백성은 다치지 않게.」 ${k === 'go' ? '성문을 나설 날을 정했다' : '아직 나가지 않기로 했다'}.` };
    const wd = (S.tags.wallDown || []).length;
    endChapter({ head: k === 'go' ? '성문을 나설 날을 정했다' : '아직 나가지 않는다 — 촛불 아래 버틴다', v0, t0,
      marks: [{ t: '문 밖 사람들의 소리를 들었다', ok: !!st.heard }, { t: S.tags.sortHelp ? '대신들이 대신 적었다' : '여섯 장을 직접 놓았다', ok: !S.tags.sortHelp }, { t: `지키려 한 것 ${keep.length}장`, ok: keep.includes('people') && !S.tags.peopleMoved }, { t: k === 'go' ? '🚪 날을 정했다' : '🧱 더 버틴다', ok: k === 'go' }],
      lines: [goAlready ? '성문을 나서기로 한 뒤 — 무엇을 지킬지 정하는 마지막 회의가 열렸다.' : '행궁 안 방에서 마지막 회의가 열렸다.',
        ...(st.heard ? ['행궁 바깥문 밖에 군사들과 백성이 모여 「이제 싸움을 끝내 달라」고 했다.'] : []),
        `받아들인 것 — ${CARDS.filter((q) => st.sorted[q.k] === 'acc').map((q) => q.t).join(' · ') || '없음'}`,
        `지키려 한 것 — ${CARDS.filter((q) => st.sorted[q.k] === 'keep').map((q) => q.t).join(' · ') || '없음'}${S.tags.peopleMoved ? ' (「백성」 장은 두 신하의 말을 듣고 옮겼다)' : ''}`,
        '김상헌과 최명길이 처음으로 같은 말을 했다 — 「백성은 다치지 않게 해 달라고 하십시오.」',
        k === 'go' ? '성문을 나설 날을 정했다. 이틀 뒤 아침, 서문으로 나간다.' : '아직 나가지 않기로 했다. 쌀은 바닥을 보이고, 성벽은 날마다 무너진다.'],
      quotes: [['김상헌', k === 'go' ? '……전하, 부디.' : '……'], ['최명길', '백성은 다치지 않게 해 달라고 하십시오.'], ['내관', k === 'go' ? '서문 앞 눈을 쓸어 두겠습니다.' : '촛불이 다 탔습니다…']],
      morning: k === 'go' ? `「이틀 뒤 아침, 서문을 나선다. 쌀은 앞으로 ${Math.round(V.rice)}날 치.」` : `「쌀이 바닥을 보인다. 성벽 ${wd || 1}쪽이 무너졌다. 군사들이 행궁 앞에 모였다.」`,
      pass: [`🛡 지키려 한 것 — ${kl}`, k === 'go' ? '🚪 마흔이레째 「성문을 나서다」로' : '🧱 더 버틴다 — 끝 「너무 늦은 문」으로 이어진다'],
      hist: '<b>진짜 역사는</b> — 1637년 1월 끝 무렵, 성안의 장졸들이 행궁으로 몰려와 「싸우자고 한 신하들을 묶어 보내고 전쟁을 끝내자」고 하기도 했다. 결국 인조는 청에 항복했고, 청과 조선은 임금과 신하의 관계를 맺었으며, 왕자를 비롯한 많은 백성이 청에 인질과 포로로 끌려갔다(사회 5-2 지도서 198쪽).<br><small>마지막 회의 · 여섯 장의 카드와 상 둘 · 두 신하가 같은 말을 한 장면 · 날을 정한 것 · 모든 숫자는 놀이로 꾸민 것이다. 실제로 조선은 청이 내건 조건을 고를 수 없었다.</small>' });
  }
  ch.dispose = () => { S.frozen = false; wallMend(keepW); hand.remove(); css.remove(); };
  return ch;
}
