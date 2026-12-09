/* 남한산성 · 백성 판 닷새째 「우리 집」(큰판셋 C-7 · 임금 판 d05 「성벽의 밤」을 골목에서)
   눈 오는 밤 민가 골목. 군관이 「명령이 내려왔다」 — 임금의 닷새째 밤 선택(K.d5)에 따라 두 갈래:
   house — 「빈 집을 헐어 땔감으로」: 분이네가 사는 빈 기와집과 옆집 할머니 집이 헐린다. 지붕이 내려오기 전에 살림(솜이불 · 쌀자루 · 순돌이 짚신 · 등잔)을
     하나씩 들고 장터 곁 헛간으로 나른다(골라서: 할머니 보따리) → 집이 헐린다(아무도 다치지 않음) → 찬 헛간, 할머니가 이불을 같이 덮자고 한다.
   robe · endure — 「임금이 옷과 이불을 군사들에게」 / 「참고 견뎌라」: 할머니네 짚더미에서 짚을 가져와 헛간 멍석에서 어머니 · 할머니와 짚신을 삼는다
     (「꼬아!」 박자에 가만히 서기 — 네 번에 한 켤레) · 골라서: 잠든 순돌이에게 이불을 → 군사에게 짚신 바구니를 건넨다.
   끝은 둘 다 — 성벽 네 쪽 불빛을 내려다본다. K.fireOut 에 든 쪽 불은 꺼진다 → 새벽.
   넘기는 값: f05('house' | 'shoes') · f05Saved · f05Lost · lostShoes · homeLost · f05Pairs · f05Sent · f05Help · kline.f05 · diary.f05 · fam · hands. 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function f05(c) {
  const { S, THREE, scene, me, say, cmd, val, pad, pads, ppl, SFX, PLACES, HOUSES, FIRES, SIDES, later, endChapter, H, fort, ART, glow } = c;
  const clone = (v) => JSON.parse(JSON.stringify(v)), v0 = clone(S.v), t0 = clone(S.tags), Tg = S.tags, K = c.K || {};
  const D5 = ['house', 'robe', 'endure'].includes(K.d5) ? K.d5 : 'endure', HOUSE = D5 === 'house', OUT = (K.fireOut || []).filter((k) => SIDES.some((s) => s.k === k));
  const SN = (k) => (SIDES.find((s) => s.k === k) || { name: k }).name, outN = OUT.map(SN).join(' · ');
  const ch = { title: '우리 집', place: HOUSE ? '민가 골목 · 장터 곁 헛간' : '민가 골목 · 헛간', when: '닷새째 · 눈 오는 밤', goal: HOUSE ? '빈 집을 헌다 — 지붕이 내려오기 전에 살림을 헛간으로' : '어머니 · 할머니와 짚신을 삼아 성벽 군사들에게 보낸다', len: 240, idle: '', optHead: '골라서 할 일' };
  const ROOF = 62, PAIR = 4, GOAL = 3, CYC = 2.0, WIN = 1.0;
  const st = { ph: 'intro', cam: null, carry: null, saved: [], lost: [], roofT: 0, hSaved: false, hall: false, twist: 0, mine: 0, pairs: 0, momP: 0, halmiP: 0, momT: 0, halmiT: 0, beat: 0, lastWin: -1, covered: false, broSleep: false, basket: 0, given: false, giveT: -1, looked: false, fade: 0, help: 0, acc: 0, accT: 0, done: false };
  ch.st = st;
  const NIGHT = { sun: [0x7484b4, 0.3], hemi: [0x4c5674, 0.8, 0x22283a], fog: [0x1e2638, 34, 230], sky: [0x0a101e, 0x26304c, 0x56648c, [-0.2, 0.3, 0.6], 0.2], clouds: [0x384256, 0.55], exp: 1.34, snow: [0.7, 0.75] };
  c.setLight(NIGHT);
  const M = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, ...o });

  /* ───── 자리 ───── */
  const P = PLACES, byAlley = HOUSES.map((h, i) => [i, Math.hypot(h[0] - P.alley.x, h[1] - P.alley.z)]).sort((a, b) => a[1] - b[1]);
  const iHome = byAlley[0][0], iH = byAlley[1][0], home = HOUSES[iHome], hh = HOUSES[iH], at = (b, dx, dz) => [b[0] + dx, b[1] + dz];
  const YARD = at(home, -3, 7.5), SHED = HOUSE ? [247.5, 211] : at(home, -6.2, 9.4), SW = HOUSE ? 6.4 : 4.6, SD = HOUSE ? 4.2 : 3.2;
  const FRONT = [SHED[0] + SD / 2, SHED[1]], DROP = [FRONT[0] + 1.3, SHED[1]], SIT = [FRONT[0] - 0.8, SHED[1] + 0.6], MAT = [FRONT[0] - 0.9, SHED[1]];
  const BRZ = HOUSE ? [FRONT[0] + 1.6, SHED[1] - 2.6] : [FRONT[0] + 1.5, SHED[1] + 2.1], STRAW = at(hh, -3.4, 4.2), LOOK = HOUSE ? [FRONT[0] + 3.5, SHED[1] + 1.2] : at(home, -10.4, 13.2);
  const ITEMS = [{ k: 'quilt', name: '솜이불', ic: '🛏', at: at(home, -1.6, 4.9) }, { k: 'rice', name: '쌀자루', ic: '🍚', at: at(home, 0.9, 5.3) }, { k: 'shoes', name: '순돌이 짚신', ic: '👟', at: at(home, -3.7, 5.9) }, { k: 'lamp', name: '등잔', ic: '🪔', at: at(home, 2.3, 6.7) }];
  const HB = { k: 'hb', name: '할머니 보따리', ic: '🎒', at: at(hh, -2.6, 4.7) };
  const SLOT = [[-0.9, -1.8], [-1.2, -0.6], [-1.3, 0.6], [-0.9, 1.8], [-0.4, -2.4]];
  S.px = YARD[0] - 1.2; S.pz = YARD[1] + 1.6; S.pdir2 = -Math.PI / 2; ch.yaw = Math.PI / 2;
  ch.miniR = HOUSE ? [SHED[0] - 16, SHED[1] - 30, hh[0] + 14, SHED[1] + 22] : [home[0] - 26, home[1] - 22, hh[0] + 14, home[1] + 30]; ch.region = ch.miniR;
  if (HOUSE) { for (const q of ITEMS) pad('i_' + q.k, q.at[0], q.at[1], 0xffcf4d, 1.7); pad('hb', HB.at[0], HB.at[1], 0x8ad0ff, 1.8); pad('drop', DROP[0], DROP[1], 0xffcf4d, 2.2); pad('sit', SIT[0], SIT[1], 0xff9a4d, 2.0); }
  else { pad('straw', STRAW[0], STRAW[1], 0xffcf4d, 2.0); pad('mat', MAT[0], MAT[1], 0xffcf4d, 1.8); pad('bro', SHED[0] + 0.4, SHED[1] + 1.95, 0x8ad0ff, 1.4); pad('give', FRONT[0] + 2.4, SHED[1] - 0.8, 0xffcf4d, 2.0); pad('look', LOOK[0], LOOK[1], 0xffcf4d, 2.2); }
  const near = (p, r = 2.2) => p && Math.hypot(S.px - p[0], S.pz - p[1]) < r;

  /* ───── 헛간(앞이 트인 외쪽 지붕 · 짚 바닥) ───── */
  function shed(cx, cz, ry, w, d, h) { const g = new THREE.Group(), AN = w > 5 ? 'nh_shed_a' : 'nh_shed_b'; if (ART[AN] && ART[AN + '_roof'] && c.artOwn) { /* 블렌더 헛간 — 지붕은 제 재질(안에 들면 비쳐 보이게) */ const rf = c.artOwn(AN + '_roof'); rf.material.transparent = true; g.userData.roof = [rf.material]; g.userData.roofLo = 0.1; /* 이엉이 여러 겹이라 더 옅게 비친다 */ g.add(c.art(AN), rf); } else { const wood = M(0x5a3e28), plank = M(0x6e5034), thatch = M(0xb89a58, { roughness: 1 }), snowM = M(0xf2f4f8, { roughness: 1 }), strawF = M(0xcdb06a, { roughness: 1 });
    const box = (bw, bh, bd, m, x, y, z, rx = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), m); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
    for (const [px, pz] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) box(0.18, pz > 0 ? h + 0.35 : h - 0.15, 0.18, wood, px, (pz > 0 ? h + 0.35 : h - 0.15) / 2, pz);
    box(w, h - 0.2, 0.09, plank, 0, (h - 0.2) / 2, -d / 2); for (const sx of [-1, 1]) box(0.09, h * 0.55, d, plank, (sx * w) / 2, h * 0.275, 0);
    box(w + 0.18, 0.12, 0.14, wood, 0, h + 0.3, d / 2);
    const tilt = -Math.atan2(0.5, d); thatch.transparent = true; snowM.transparent = true; g.userData.roof = [thatch, snowM]; box(w + 1.0, 0.32, d + 1.3, thatch, 0, h + 0.28, 0.15, tilt); box(w + 0.9, 0.12, d + 1.2, snowM, 0, h + 0.5, 0.15, tilt);
    box(w - 0.2, 0.08, d - 0.2, strawF, 0, 0.04, 0);
    for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.7, 8), strawF); s.position.set(-w / 2 + 0.5 + i * 0.55, 0.35, -d / 2 + 0.45); s.rotation.z = (i - 1) * 0.12; g.add(s); }
    } const by = Math.min(H(cx, cz), H(cx + w / 2, cz), H(cx - w / 2, cz), H(cx, cz + d / 2), H(cx, cz - d / 2)) - 0.05; g.position.set(cx, by, cz); g.rotation.y = ry; scene.add(g); return g; }
  const shedG = shed(SHED[0], SHED[1], Math.PI / 2, SW, SD, 2.3);
  const sy = H(SHED[0], SHED[1]);
  const lampL = new THREE.PointLight(0xffb060, HOUSE ? 3 : 10, 9, 1.5); lampL.position.set(FRONT[0] - 0.4, sy + 2.0, SHED[1]); scene.add(lampL);
  const lampG = glow(scene, FRONT[0] - 0.1, sy + 1.95, SHED[1], 1.1, 0xffc070); lampG.visible = !HOUSE;
  { const lp = ART.nh_lamp_hang ? c.art('nh_lamp_hang') : new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.26, 8), new THREE.MeshBasicMaterial({ color: 0xffd8a0 })); lp.position.set(FRONT[0] - 0.1, sy + 1.95, SHED[1]); lp.visible = !HOUSE; scene.add(lp); st.lampM = lp; }
  const brz = fort.put('nh_brazier', BRZ[0], BRZ[1], 0, 1.2, () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.42, 12), M(0x3a3632)); b.position.y = 0.3; const coal = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 12), new THREE.MeshBasicMaterial({ color: 0xff6a2a })); coal.position.y = 0.52; g.add(b, coal); return g; });
  const brzL = new THREE.PointLight(0xff9050, HOUSE ? 0 : 7, 7, 1.6); brzL.position.set(BRZ[0], H(BRZ[0], BRZ[1]) + 1, BRZ[1]); scene.add(brzL); const brzG = glow(scene, BRZ[0], H(BRZ[0], BRZ[1]) + 0.8, BRZ[1], 1.4, 0xff9050); brzG.visible = !HOUSE; if (brz) brz.visible = !HOUSE;
  /* 골목 등불 · 집 창 불빛 */
  const lamps = [at(home, -5.6, 4.0), at(hh, -5.2, 2.6), [252.5, 206.5]].map((q) => { fort.put(ART.nh_lantern_post ? 'nh_lantern_post' : 'nh_torch_post', q[0], q[1], 0, 1, [0.2, 2.2, 0.2, 0x5a4030]); const L = new THREE.PointLight(0xffb868, 8, 12, 1.6); L.position.set(q[0], H(q[0], q[1]) + 2.4, q[1]); scene.add(L); glow(scene, q[0], H(q[0], q[1]) + 2.15, q[1], 1.9, 0xffc890); return L; });
  const winG = [home, hh].map((h) => glow(scene, h[0] - Math.cos(h[2]) * 0.4 + Math.sin(h[2]) * 2.9, H(h[0], h[1]) + 1.4, h[1] + Math.sin(h[2]) * 0.4 + Math.cos(h[2]) * 2.9, 1.6, 0xffb060));
  for (const [dx, dz, r] of [[-9, 2, 0.3], [4, 12, 1.4], [-12, 10, 2.2], [-16, 4, 0.9]]) fort.put('nh_drift', home[0] + dx, home[1] + dz, r, 0.7, null);
  /* 연기 · 먼지(집이 헐릴 때) */
  const smokeTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(236,236,240,.9)'); gr.addColorStop(0.55, 'rgba(210,212,220,.45)'); gr.addColorStop(1, 'rgba(200,202,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
  const puffs = []; function dust(x, z, n = 10, col = 0xc8c4bc) { for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: col, transparent: true, depthWrite: false, opacity: 0 })); const a = (i / n) * 6.28; sp.position.set(x + Math.cos(a) * 2.2, H(x, z) + 1 + (i % 3), z + Math.sin(a) * 2.2); scene.add(sp); puffs.push({ sp, t: 0, life: 3 + (i % 4) * 0.6, v: [Math.cos(a) * 0.8, 0.9 + (i % 3) * 0.3, Math.sin(a) * 0.8] }); } }
  /* 살림 · 짚 · 짚신 */
  const IM = {
    quilt: () => { if (ART.nh_quilt_fold) return c.art('nh_quilt_fold'); const g = new THREE.Group(); const q = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.28, 0.55), M(0x8ab4d8, { roughness: 1 })); q.position.y = 0.14; const q2 = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.08, 0.57), M(0xf2ece0, { roughness: 1 })); q2.position.y = 0.3; g.add(q, q2); return g; },
    rice: () => { if (ART.nh_rice_bag) return c.art('nh_rice_bag'); const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.56, 9), M(0xc8b48a, { roughness: 1 })); s.position.y = 0.28; const t = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.16, 8), M(0xb8a078)); t.position.y = 0.62; g.add(s, t); return g; },
    shoes: () => shoePair(0.9), lamp: () => { if (ART.nh_oil_lamp) return c.art('nh_oil_lamp'); const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.08, 10), M(0x7a5a3a)); b.position.y = 0.04; const st2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), M(0x5a4030)); st2.position.y = 0.2; const d = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.06, 10), M(0xe8e0d0)); d.position.y = 0.38; g.add(b, st2, d); return g; },
    hb: () => { const g = new THREE.Group(); if (ART.nh_bundle) { const k = c.art('nh_bundle', { cloth: 0x8a5a8a }); k.scale.setScalar(1.2); g.add(k); return g; } const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), M(0x8a5a8a, { roughness: 1 })); b.scale.set(1, 0.75, 0.9); b.position.y = 0.22; const k = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), M(0x8a5a8a)); k.position.y = 0.48; g.add(b, k); return g; } };
  function shoePair(s = 1) { if (ART.nh_jipsin) { const k = c.art('nh_jipsin'); k.scale.setScalar(s * 1.6); return k; } const g = new THREE.Group(), m = M(0xd8bc78, { roughness: 1 }), r = M(0xa8884a, { roughness: 1 }); for (const x of [-0.07, 0.07]) { const so = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.26), m); so.position.set(x, 0.02, 0); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 4, 10), r); rim.rotation.x = Math.PI / 2; rim.scale.set(1, 1.9, 1); rim.position.set(x, 0.06, 0.02); g.add(so, rim); } g.scale.setScalar(s * 1.6); return g; }
  const itemObj = {}; if (HOUSE) { for (const q of [...ITEMS, HB]) { const o = fort.put(q.k === 'quilt' ? 'x_none' : 'x_none', q.at[0], q.at[1], (q.at[0] * 7) % 6, 1, IM[q.k], null, ART.nh_quilt_fold ? H(q.at[0], q.at[1]) - 0.02 : null); itemObj[q.k] = o; } }
  const potIn = HOUSE ? fort.put('nh_pot', SHED[0] - 0.8 + 0, SHED[1] - 2.2, 0.4, 0.45, () => { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 8, 0, 6.29, 0, 1.9), M(0x2e2a28, { metalness: 0.3, roughness: 0.6 })); p.position.y = 0.32; p.rotation.x = Math.PI; g.add(p); return g; }) : null;
  if (potIn) potIn.visible = false;
  const held = new THREE.Group(); held.position.set(0, 0.95, 0.38); me.add(held);
  const setHeld = (k) => { while (held.children.length) held.remove(held.children[0]); st.carry = k; if (!k) return; const o = (IM[k] || (() => new THREE.Group()))(); o.scale.multiplyScalar(k === 'straw' ? 1 : 1.0); held.add(o); };
  IM.straw = () => { const g = new THREE.Group(); if (ART.nh_straw_bundle) { const k = c.art('nh_straw_bundle'); k.position.y = 0.05; g.add(k); return g; } const s = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.9, 8), M(0xd8bc78, { roughness: 1 })); s.rotation.z = Math.PI / 2; s.position.y = 0.05; const b = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 4, 10), M(0x9a7a44)); b.rotation.y = Math.PI / 2; b.position.y = 0.05; g.add(s, b); return g; };
  IM.basket = () => { const g = new THREE.Group(); const b = ART.nh_basket ? c.art('nh_basket') : new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.24, 12, 1, true), M(0x9a7a4a, { side: THREE.DoubleSide })); if (!ART.nh_basket) b.position.y = 0.12; g.add(b); for (let i = 0; i < Math.min(6, st.pairs); i++) { const p = shoePair(0.7); p.position.set(((i % 3) - 1) * 0.14, 0.18 + Math.floor(i / 3) * 0.06, 0); p.rotation.y = i; g.add(p); } return g; };
  const strawPile = HOUSE ? null : fort.put('x_none', STRAW[0], STRAW[1], 0.6, 1, () => { if (ART.nh_straw_heap) return c.art('nh_straw_heap'); const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const s = IM.straw(); s.position.set((i % 3) * 0.5 - 0.5, 0.25 + Math.floor(i / 3) * 0.4, (i % 2) * 0.3); s.rotation.y = i * 0.3; g.add(s); } const sn = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 6, 0, 6.29, 0, 1.2), M(0xf2f4f8, { roughness: 1 })); sn.position.y = 0.55; sn.scale.set(1.2, 0.4, 0.8); g.add(sn); return g; });
  const matStraw = HOUSE ? null : (() => { const g = IM.straw(); g.position.set(MAT[0] - 0.6, sy + 0.1, MAT[1] - 0.7); g.visible = false; scene.add(g); return g; })();
  const basketObj = HOUSE ? null : (() => { const g = new THREE.Group(); g.position.set(FRONT[0] - 0.3, sy + 0.05, SHED[1] - 1.3); scene.add(g); return g; })();
  const drawBasket = () => { if (!basketObj) return; while (basketObj.children.length) basketObj.remove(basketObj.children[0]); if (!st.given && st.carry !== 'basket') basketObj.add(IM.basket()); };
  /* 성벽 네 쪽 불(내려다보는 장면에서) */
  const WF = FIRES.map((f) => { const fire = c.makeFire(f.x, f.z, { light: false, s: 1.3 }); fire.level = 0.85; const g = glow(scene, f.x, H(f.x, f.z) + 3, f.z, 5, 0xff9a40); g.material.opacity = 0.85; return { ...f, fire, g, out: OUT.includes(f.k), k0: 0 }; });

  /* ───── 사람 ───── */
  const mom = ppl.cast('bmom', YARD[0] + 1.6, YARD[1] + 0.4, -Math.PI / 2, { name: '어머니' }); mom.quiet = true; mom.look = 'me'; mom.speed = 2.8;
  const bro = ppl.cast('bbro', YARD[0] - 0.2, YARD[1] + 2.0, -Math.PI / 2, { name: '순돌이' }); bro.quiet = true; bro.look = 'me'; bro.speed = 3.2;
  const halmi = ppl.cast('halmi', HB.at[0] - 1.2, HB.at[1] + 1.4, -Math.PI / 2, { name: '옆집 할머니' }); halmi.quiet = true; halmi.look = 'me'; halmi.speed = 0.9;
  const off = ppl.cast('gen', YARD[0] - 9, YARD[1] + 2, Math.PI / 2, { name: '군관', shirt: 0x34446a, pants: 0x2a2a34, lantern: true }); off.quiet = true; off.look = 'me'; off.speed = 3.2;
  const sols = (HOUSE ? [[3.6, 3.4], [-4.6, 1.2], [hh[0] - home[0] + 3.4, hh[1] - home[1] + 3]] : [[-10.5, 3.2]]).map(([dx, dz]) => { const p = ppl.cast('sol', home[0] + dx - (HOUSE ? 0 : 0), home[1] + dz, 0, { torch: true, spear: false }); p.quiet = true; p.look = null; p.m.visible = false; return p; });
  const offL = new THREE.PointLight(0xffb060, 6, 10, 1.6); scene.add(offL);
  const cart = HOUSE ? fort.put('nh_cart_wood', 263.4, 213.6, -Math.PI / 2 + 0.3, 1, [1.4, 1.1, 3, 0x7a5a3a]) : null; const carter = HOUSE ? ppl.cast('carter', 262.8, 211.6, -Math.PI / 2) : null; if (carter) { carter.quiet = true; carter.speed = 1.6; }
  const nbrs = (HOUSE ? [[-14, 8, 'folkw'], [-12, 10.5, 'folk']] : [[-14, 8, 'folkw']]).map(([dx, dz, k]) => { const p = ppl.cast(k, home[0] + dx, home[1] + dz, Math.PI / 2, { name: '골목 사람' }); p.quiet = true; p.look = 'me'; p.pose = 'shiver'; return p; });
  const collector = HOUSE ? null : ppl.cast('sol', LOOK[0] - 6, LOOK[1] + 2, 0, { name: '군사', lantern: true, spear: false }); if (collector) { collector.quiet = true; collector.m.visible = false; collector.speed = 3; }

  ch.start = () => {
    S.frozen = true; st.cam = 'intro'; SFX.wind();
    const KC = { house: '빈 집을 헐어 땔감으로 — 성벽의 불을 살려라', robe: '임금님이 옷과 이불을 성벽 군사들에게 내주셨다', endure: '땔감을 아끼고 참고 견뎌라' }[D5]; c.kingCmd(KC);
    off.tx = YARD[0] - 2.4; off.tz = YARD[1] + 0.8; for (const p of sols) { p.m.visible = true; }
    if (HOUSE) { later(1.4, () => { SFX.drum(0.4); cmd('군관', '명령이 내려왔다 — 「빈 집을 헐어 땔감으로 써라. 성벽의 불이 꺼져 간다.」', 4.4); });
      later(5.8, () => ppl.talk(off, '이 집도 주인이 떠난 빈 집이오. 오늘 밤 헙니다.', 3.2)); later(9.2, () => ppl.talk(mom, '여기 우리 식구가 사는데요…!', 2.8));
      later(12.2, () => ppl.talk(off, '미안하오. 성벽에서 군사들이 얼고 있소. 사람은 다치지 않게 할 테니, 짐을 챙겨 장터 곁 헛간으로 가시오.', 4.4));
      later(17, () => { ppl.talk(mom, '분이야, 이불이랑 살림을 헛간으로! 어서!', 3); }); later(19.4, toCarry); }
    else { later(1.4, () => { SFX.drum(0.4); cmd('군관', D5 === 'robe' ? '명령이 내려왔다 — 임금님께서 당신 옷과 이불을 성벽 군사들에게 내주셨다!' : '명령이 내려왔다 — 「땔감을 아끼고, 참고 견뎌라.」 불은 성벽에 먼저 간다!', 4.4); });
      later(5.8, () => ppl.talk(off, D5 === 'robe' ? '군사들 발이 얼어 터졌소. 집집마다 짚신 한 켤레씩이라도 보내 주시오.' : '골목은 불을 작게 때시오. 성벽 군사들 발이 다 얼었다 하오.', 3.8));
      later(9.8, () => ppl.talk(mom, D5 === 'robe' ? '임금님이 이불까지… 우리도 짚신을 삼자.' : '군사들 발이 다 얼었다는데… 우리 짚신이라도 삼자.', 3.4));
      later(13.4, () => ppl.talk(halmi, '짚신이라면 이 늙은이가 평생 삼았지. 분아, 우리 집 짚더미에서 짚 한 단 가져오너라.', 4)); later(17.6, toStraw); }
  };
  const help = (why) => { st.help++; Tg.f05Help = st.help; val('cold', 3, why, true); };
  ch.assist = (lv) => {
    if (lv === 1) { const L = { carry: [mom, '분이야, 노란 고리의 살림을 하나씩 헛간으로! 지붕 내려온다!'], hall: [mom, '분이야, 헛간으로 와서 앉아라. 얼겠다.'], straw: [halmi, '분아, 우리 집 앞 짚더미에서 짚 한 단!'], weave: [halmi, '멍석에 앉아서 「꼬아!」 할 때 가만히 — 손을 놀려라.'], give: [off, '짚신 바구니를 이리 주시오!'], look: [bro, '누나, 저기 성벽 불 보러 가자.'] }[st.ph]; if (L) { ppl.talk(L[0], L[1], 3.4); cmd(L[0].name, L[1], 3.2); } return; }
    if (st.ph === 'carry') { const q = ITEMS.find((i) => !st.saved.includes(i.k) && st.carry !== i.k); if (q) { help('어머니가 대신 날랐다'); st.saved.push(q.k); if (itemObj[q.k]) itemObj[q.k].visible = false; placeIn(q.k); ppl.talk(mom, `${q.name}은 엄마가 들었다!`, 2.6); } else if (st.carry) drop(); return; }
    if (st.ph === 'hall') { S.px = SIT[0]; S.pz = SIT[1]; sitHall(); return; }
    if (st.ph === 'straw') { help('할머니가 짚단을 안고 오셨다'); setHeld(null); strawIn(true); return; }
    if (st.ph === 'weave') { help('어머니와 할머니가 네 몫까지 삼았다'); const need = Math.max(0, GOAL - st.pairs); st.pairs += need; st.twist = 0; drawBasket(); ppl.talk(mom, '이건 엄마가 마저 삼으마.', 2.6); if (!st.giveT || st.giveT < 0) callCollector(); return; }
    if (st.ph === 'give') { help('군사가 바구니를 가져갔다'); setHeld(null); give(); return; }
    if (st.ph === 'look') { S.px = LOOK[0]; S.pz = LOOK[1]; look(); }
  };

  /* ───── house: 살림 나르기 ───── */
  function toCarry() { st.ph = 'carry'; st.cam = null; S.frozen = false; st.roofT = 0; gauge(true); S.zoom = c.cam.aspect < 1 ? 0.85 : 0.72;
    mom.tx = DROP[0] - 0.4; mom.tz = DROP[1] - 1.6; mom.speed = 2.6; ppl.talk(mom, '솥은 엄마가 들고 간다!', 2.4); bro.tx = DROP[0] - 1.2; bro.tz = DROP[1] - 2.4; later(2.6, () => ppl.talk(bro, '누나, 내 짚신! 내 짚신 챙겨 줘!', 3));
    halmi.tx = DROP[0]; halmi.tz = DROP[1] + 2.4; later(4, () => ppl.talk(halmi, '아이고… 내 보따리는 어쩌나.', 3));
    for (const p of sols) p.pose = 'bent'; later(9, () => { potIn.visible = true; }); say('노란 고리의 살림을 하나씩 들고 — 장터 곁 헛간으로', 'c0', 3.4); }
  function take(q) { setHeld(q.k); if (itemObj[q.k]) itemObj[q.k].visible = false; SFX.wood(); say(`${q.ic} ${q.name} — 헛간으로`, 'tk' + q.k, 2); }
  function placeIn(k) { const i = [...ITEMS, HB].findIndex((q) => q.k === k), s = SLOT[i] || [0, 0], o = IM[k](); o.position.set(SHED[0] + s[0], sy + 0.08, SHED[1] + s[1]); o.rotation.y = i; scene.add(o); if (k === 'lamp') { lampL.intensity = 8; lampG.visible = true; st.lampM.visible = true; } }
  function drop() { const k = st.carry; if (!k) return; setHeld(null); SFX.page(); placeIn(k);
    if (k === 'hb') { st.hSaved = true; val('hands', 8, '할머니 보따리를 날랐다'); val('fam', { halmi: 12 }, '할머니 보따리'); ppl.talk(halmi, '내 보따리를…! 영감 옷 한 벌 든 거란다. 고맙다, 분아.', 3.6); }
    else { st.saved.push(k); const q = ITEMS.find((i) => i.k === k); ppl.talk(k === 'shoes' ? bro : mom, k === 'shoes' ? '내 짚신이다! 누나 최고!' : k === 'quilt' ? '이불은 살았다!' : k === 'rice' ? '쌀자루를 살렸구나.' : '등잔이 있으니 덜 무섭겠다.', 2.4); if (q) say(`${q.ic} ${q.name} — 헛간에 놓았다 (${st.saved.length}/${ITEMS.length})`, 'dp' + k, 1.8); }
    if (st.saved.length >= ITEMS.length && (st.hSaved || st.roofT > ROOF - 8)) later(1, collapse); else if (st.saved.length >= ITEMS.length) { st.roofT = Math.max(st.roofT, ROOF - 18); say('살림은 다 옮겼다 — 지붕이 곧 내려온다', 'all', 2.4); } }
  function collapse() { if (st.ph !== 'carry') return; st.ph = 'fall'; gauge(false); S.frozen = true; st.cam = 'fall'; if (st.carry) { const k = st.carry; setHeld(null); if (k === 'hb') { st.hSaved = true; val('fam', { halmi: 8 }, '할머니 보따리'); } else st.saved.push(k); placeIn(k); }
    st.lost = ITEMS.filter((q) => !st.saved.includes(q.k)).map((q) => q.k);
    if (Math.hypot(S.px - home[0], S.pz - home[1]) < 9 || Math.hypot(S.px - hh[0], S.pz - hh[1]) < 9) { S.px = YARD[0] - 6; S.pz = YARD[1] + 3; }
    for (const p of sols) { p.pose = 'stand'; const a = Math.atan2(p.x - home[0], p.z - home[1]); p.tx = p.x + Math.sin(a) * 3; p.tz = p.z + Math.cos(a) * 3; }
    ppl.talk(off, '다 나오셨소? — 물러서시오! 헙니다!', 2.8); SFX.drum(0.5);
    later(2.6, () => { SFX.door(); SFX.thunk(); fort.ruin(iHome); dust(home[0], home[1], 12); for (const q of st.lost) if (itemObj[q]) itemObj[q].visible = false; for (const g of winG) g.visible = false; });
    later(3.6, () => { SFX.door(); fort.ruin(iH); dust(hh[0], hh[1], 9); if (itemObj.hb) itemObj.hb.visible = false; });
    later(5.6, () => { ppl.talk(mom, '…', 2); ppl.talk(bro, st.lost.includes('shoes') ? '내 짚신… 지붕 밑에 깔렸어…' : '우리 집… 없어졌어.', 3); });
    later(9, () => { ppl.talk(off, '서까래는 동쪽 성벽 화톳불로 가오. …미안하오.', 3.4); for (const p of sols) { p.tx = 300; p.tz = 224; p.speed = 2.2; } if (carter) { carter.tx = 300; carter.tz = 222; } off.tx = 300; off.tz = 226; st.cartGo = true; });
    later(13, toHall); later(22, () => { off.m.visible = false; for (const p of sols) p.m.visible = false; }); }
  function toHall() { st.ph = 'hall'; st.cam = null; S.frozen = false; mom.tx = SHED[0] + 0.2; mom.tz = SHED[1] - 1.2; bro.tx = SHED[0] - 0.4; bro.tz = SHED[1] + 0.2; halmi.tx = SHED[0] + 0.2; halmi.tz = SHED[1] + 1.4; halmi.speed = 1.6; potIn.visible = true;
    if (st.lost.includes('shoes')) { val('fam', { bro: -6 }, '순돌이 짚신이 깔렸다'); Tg.lostShoes = 1; } say('헛간으로 — 식구 곁에 앉는다', 'h0', 3); }
  function sitHall() { if (st.hall) return; st.hall = true; S.frozen = true; st.cam = 'hall'; S.px = SIT[0]; S.pz = SIT[1]; S.pdir2 = Math.PI / 2; for (const p of [mom, bro, halmi]) { p.pose = 'sit'; p.x = p.tx; p.z = p.tz; }
    const sv = st.saved, q = sv.includes('quilt');
    later(1.4, () => ppl.talk(halmi, '이리 들어오너라, 같이 덮자. 늙은이 이불이라도 넷이 덮으면 따뜻하다.', 4)); later(1.6, () => { val('cold', -10, '할머니 이불을 같이 덮었다'); val('fam', { halmi: 6 }, '할머니가 이불을 내주었다'); if (halmi.m.userData.quilt) halmi.m.userData.quilt.visible = true; });
    later(5.8, () => { if (q) { ppl.talk(mom, '우리 이불도 펴자. 다섯이 덮으니 훨씬 낫다.', 3.2); val('cold', -6, '우리 솜이불'); val('fam', { mom: 3, bro: 3, halmi: 3 }, '이불을 살렸다'); } else ppl.talk(mom, '이불은 깔렸지만… 꼭 붙어 앉자.', 3); });
    later(9.4, () => { if (sv.includes('rice')) { ppl.talk(mom, '쌀자루가 있으니 아침에 죽이라도 쑤겠다.', 3); val('belly', 4, '쌀자루를 살렸다'); } else { ppl.talk(bro, '엄마, 배고파…', 2.4); val('belly', -4, '쌀자루가 깔렸다'); } });
    later(12.8, () => ppl.talk(bro, st.lost.includes('shoes') ? '내 짚신…' : '누나, 짚신 챙겨 줘서 고마워.', 2.6)); later(13.2, () => { if (!st.lost.includes('shoes')) val('fam', { bro: 6 }, '순돌이 짚신'); });
    later(16.4, () => ppl.talk(mom, '분이야, 저 불빛 좀 봐라.', 2.6)); later(18.6, fires); }

  /* ───── shoes: 짚 가져오기 · 짚신 삼기 · 바구니 ───── */
  function toStraw() { st.ph = 'straw'; st.cam = null; S.frozen = false; S.zoom = c.cam.aspect < 1 ? 0.85 : 0.72; off.tx = YARD[0] - 26; off.tz = YARD[1] + 3; for (const p of sols) { p.tx = YARD[0] - 28; p.tz = YARD[1] + 4; }
    mom.tx = SHED[0] - 0.2; mom.tz = SHED[1] - 1.4; halmi.speed = 1.4; halmi.tx = SHED[0] - 0.2; halmi.tz = SHED[1] + 1.3; bro.tx = SHED[0] - 0.5; bro.tz = SHED[1] + 1.25; later(9, () => { off.m.visible = false; for (const p of sols) p.m.visible = false; }); say('할머니네 짚더미에서 짚 한 단 — 노란 고리', 's0', 3); }
  function takeStraw() { setHeld('straw'); SFX.wood(); say('짚 한 단을 안았다 — 헛간 멍석으로', 'ts', 2.2); }
  function strawIn(byHelp) { if (st.ph !== 'straw') return; setHeld(null); matStraw.visible = true; drawBasket(); st.ph = 'weave'; st.beat = 0; st.lastWin = -1; gauge(true); for (const p of [mom, halmi]) { p.pose = 'sit'; p.x = p.tx; p.z = p.tz; } bro.pose = 'sit';
    if (!byHelp) SFX.page(); ppl.talk(halmi, '자, 「꼬아!」 할 때 손을 놀리는 거다. 네 번 꼬면 한 짝… 아니 한 켤레!', 3.6); say('멍석에 서서 — 「꼬아!」 하는 동안 가만히', 'w0', 3.4); }
  const inWin = () => st.beat % CYC < WIN;
  function twist() { const w = Math.floor(st.beat / CYC); if (w === st.lastWin) return; st.lastWin = w; st.twist++; SFX.crunch(); me.rotation.x = 0.28; later(0.2, () => { me.rotation.x = 0; });
    if (st.twist >= PAIR) { st.twist = 0; st.pairs++; st.mine++; SFX.good(); val('hands', 5, '짚신 한 켤레'); drawBasket(); ppl.talk(st.mine % 2 ? halmi : mom, ['옳지, 한 켤레!', '우리 분이 손이 야무지다.', '이건 막 언 발에 꼭 맞겠다.', '또 한 켤레!'][Math.min(3, st.mine - 1)], 2.4);
      if (st.mine === 1 && !st.broSleep) { st.broSleep = true; bro.pose = 'sit'; bro.m.rotation.z = 0.45; bro.look = null; later(0.6, () => say('순돌이가 할머니 무릎에 기대어 잠들었다', 'zz', 2.6)); }
      if (st.pairs >= GOAL && st.giveT < 0) callCollector(); if (st.pairs >= 6) toGive(); } }
  function callCollector() { if (st.giveT >= 0) return; st.giveT = 16; say('골목 끝에서 등불이 다가온다 — 짚신을 가지러 온 군사', 'cl', 3); collector.m.visible = true; collector.tx = FRONT[0] + 3.4; collector.tz = SHED[1] - 1.2; }
  function cover() { if (st.covered) return; st.covered = true; SFX.page(); val('fam', { bro: 8 }, '잠든 순돌이에게 이불을 덮어 주었다'); if (bro.m.userData.quilt) bro.m.userData.quilt.visible = true; ppl.talk(halmi, '쉿… 잘 자는구나. 누나가 덮어 줬다.', 2.8); }
  function toGive() { if (st.ph !== 'weave') return; st.ph = 'give'; gauge(false); ppl.talk(collector, '짚신을 가지러 왔소! 동쪽 성벽 군사들 발이 다 얼었소.', 3.4); say('짚신 바구니를 들어 — 군사에게 건넨다', 'g0', 3); }
  function takeBasket() { setHeld('basket'); drawBasket(); SFX.wood(); }
  function give() { if (st.given) return; st.given = true; setHeld(null); drawBasket(); SFX.good(); const sent = st.pairs + st.momP + st.halmiP; st.sent = sent; val('fam', { mom: 4, halmi: 4 }, '함께 삼았다');
    ppl.talk(collector, `${sent}켤레나! 고맙소. ${D5 === 'robe' ? '임금님 이불 덮은 군사들한테도 이 짚신이 가겠지요.' : '불은 모자라도, 발이라도 따뜻하면 버팁니다.'}`, 3.8);
    later(3.8, () => ppl.talk(halmi, '발 시린 군사한테 꼭 신겨 주시오.', 2.8)); later(6.4, () => { collector.tx = LOOK[0] - 14; collector.tz = LOOK[1] + 2; st.ph = 'look'; bro.m.rotation.z = 0; bro.pose = 'stand'; bro.tx = LOOK[0] + 1; bro.tz = LOOK[1] + 0.6; ppl.talk(bro, '(눈을 비비며) 누나, 저기 성벽 불 보러 가자.', 3); say('골목 끝에서 성벽 불빛을 본다 — 노란 고리', 'l0', 3); }); }
  function look() { if (st.looked) return; st.looked = true; S.pdir2 = Math.atan2(320 - S.px, 216 - S.pz); fires(); }

  /* ───── 성벽 네 쪽 불 ───── */
  function fires() { st.ph = 'fires'; S.frozen = true; st.cam = 'fires'; st.fade = 0; SFX.wind(); c.setLight({ fog: [0x1e2638, 160, 900] });
    const L1 = HOUSE ? ['저기서 우리 집 서까래가 타고 있겠지.', '그래도 군사들이 덜 얼겠지.'] : D5 === 'robe' ? ['임금님 이불도 저 불 곁 어딘가에 있겠지.', '우리 짚신도 곧 저기 간다.'] : ['불을 아끼라더니… 성벽 불은 작구나.', '우리 짚신이라도 닿으면.'];
    later(1.6, () => say('성벽 네 쪽에 화톳불이 탄다', 'fv0', 3)); later(4.2, () => ppl.talk(me, L1[0], 3.2)); later(7.6, () => ppl.talk(mom.m.visible && HOUSE ? mom : bro, HOUSE ? L1[1] : '누나, 불이 넷이야.', 3));
    if (OUT.length) { later(10.4, () => { st.fade = 1; SFX.bad(); say(`…${outN} 불이 꺼져 간다`, 'fv1', 3.4); }); later(14.2, () => ppl.talk(bro, `누나, 저기 불 꺼졌어. ${outN === '동쪽' ? '동쪽이야.' : ''}`, 3)); later(17.4, () => { ppl.talk(me, '거기 군사들, 발 시리겠다…', 3); val('cold', 2, '꺼진 불을 보았다', true); }); later(21.4, dawn); }
    else { later(10.6, () => { say('네 쪽 불이 새벽까지 꺼지지 않는다', 'fv1', 3.2); ppl.talk(me, '…다행이다.', 2.4); }); later(15, dawn); } }
  function dawn() { st.ph = 'dawn'; st.cam = 'dawn'; SFX.gong(); c.setLight({ sun: [0xffc8a0, 0.9], hemi: [0x8a94b4, 1.0, 0x40465a], fog: [0x6a7088, 50, 340], sky: [0x2a3456, 0xc89a8a, 0xffb080, [0.9, 0.08, 0.2], 0.6], clouds: [0x7a7a90, 0.5], exp: 1.18, snow: [0.12, 0.3] });
    if (!HOUSE) { S.px = SIT[0] + 0.6; S.pz = SIT[1]; for (const p of [mom, halmi]) p.pose = 'sit'; bro.x = bro.tx = SHED[0] - 0.4; bro.z = bro.tz = SHED[1] + 1.6; bro.pose = 'sit'; }
    say('닭이 운다 — 동이 튼다', 'dawn', 2.8); later(1.6, () => ppl.talk(mom, HOUSE ? '살았다. 집은 없어도 우리는 다 있다.' : '밤새 고생했다. 눈 좀 붙이자.', 3.2)); later(5.4, finish); }

  /* ───── 할 일 ───── */
  const left = () => Math.max(0, Math.ceil(ROOF - st.roofT));
  ch.tasks = () => {
    const W = (id, t) => ({ id, t, req: true, done: () => false, at: () => null, how: '', wait: true });
    if (st.ph === 'intro') return [W('ord', '명령이 내려왔다')];
    if (st.ph === 'carry') { const nx = ITEMS.find((q) => !st.saved.includes(q.k) && st.carry !== q.k);
      return [{ id: 'carry', t: '살림을 헛간으로 나른다', req: true, done: () => st.saved.length >= ITEMS.length, at: () => (st.carry === 'hb' ? null : st.carry ? DROP : nx ? nx.at : null), how: () => (st.carry ? `헛간 앞 노란 고리에 내려놓는다 — 지붕까지 ${left()}초` : `노란 고리의 ${nx ? nx.name : '살림'}을 든다 — 지붕까지 ${left()}초`), n: () => [st.saved.length, ITEMS.length], tag: () => (st.carry ? '🏚 장터 곁 헛간' : nx ? `${nx.ic} ${nx.name}` : '🏚 헛간'), wait: st.saved.length >= ITEMS.length && st.carry !== 'hb' },
        { id: 'hb', t: '할머니 보따리를 들어 드린다', req: false, done: () => st.hSaved, gone: () => !st.hSaved && st.ph !== 'carry', at: () => (st.carry === 'hb' ? DROP : !st.carry ? HB.at : null), can: () => !st.carry || st.carry === 'hb', how: () => (st.carry === 'hb' ? '헛간 앞 노란 고리' : '옆집 앞 파란 고리'), tag: () => (st.carry === 'hb' ? '🏚 헛간' : '🎒 할머니 보따리') }]; }
    if (st.ph === 'fall') return [W('fall', '집이 헐린다')];
    if (st.ph === 'hall') return [{ id: 'hall', t: '헛간 — 식구 곁에 앉는다', req: true, done: () => st.hall, at: () => (!st.hall ? SIT : null), how: '헛간 안 주황 고리에 가만히 서기', tag: '🏚 식구 곁', wait: st.hall }];
    if (st.ph === 'straw') return [{ id: 'straw', t: '할머니네 짚더미에서 짚 한 단', req: true, done: () => false, at: () => (st.carry === 'straw' ? MAT : STRAW), how: () => (st.carry === 'straw' ? '헛간 멍석 노란 고리에 내려놓는다' : '옆집 앞 짚더미 노란 고리'), tag: () => (st.carry === 'straw' ? '🌾 헛간 멍석' : '🌾 짚더미') }];
    if (st.ph === 'weave') return [{ id: 'weave', t: '짚신을 삼는다', req: true, done: () => st.pairs >= GOAL, at: () => MAT, how: () => `멍석 노란 고리 — 「꼬아!」 하는 동안 가만히 (${st.twist}/${PAIR})`, n: () => [st.pairs, GOAL], tag: () => (inWin() ? '🌾 꼬아!' : '🌾 …') },
      { id: 'cover', t: '잠든 순돌이에게 이불을 덮어 준다', req: false, done: () => st.covered, gone: () => false, at: () => (st.broSleep && !st.covered ? [pads.bro.x, pads.bro.z] : null), can: () => st.broSleep, how: '순돌이 곁 파란 고리', tag: '💤 순돌이' },
      ...(st.pairs >= GOAL ? [{ id: 'more', t: '더 삼는다 — 군사가 오기 전에', req: true, done: () => false, at: () => MAT, how: () => `멍석 노란 고리 — 군사가 오기까지 ${Math.max(0, Math.ceil(st.giveT))}초 (${st.twist}/${PAIR})`, tag: () => (inWin() ? '🌾 꼬아!' : '🌾 …') }] : [])];
    if (st.ph === 'give') return [{ id: 'give', t: '짚신 바구니를 군사에게 건넨다', req: true, done: () => st.given, at: () => (st.given ? null : st.carry === 'basket' ? [pads.give.x, pads.give.z] : [basketObj.position.x + 0.8, basketObj.position.z]), how: () => (st.carry === 'basket' ? '군사 앞 노란 고리' : '멍석 곁 바구니'), tag: () => (st.carry === 'basket' ? '💂 군사' : '🧺 짚신 바구니'), wait: st.given }];
    if (st.ph === 'look') return [{ id: 'look', t: '골목 끝에서 성벽 불빛을 본다', req: true, done: () => st.looked, at: () => (!st.looked ? LOOK : null), how: '골목 끝 노란 고리에 가만히 서기', tag: '🔥 성벽 불빛', wait: st.looked }];
    return [W('night', st.ph === 'dawn' ? '새벽' : '밤이 깊다')]; };
  ch.job = () => { if (S.frozen) return null;
    if (st.ph === 'carry') { if (!st.carry) { for (const q of ITEMS) if (!st.saved.includes(q.k) && near(q.at, 1.9)) return { key: 'i' + q.k, label: `${q.ic} ${q.name}을 든다`, need: 0.6, fn: () => take(q) }; if (!st.hSaved && near(HB.at, 1.9)) return { key: 'ihb', label: '🎒 할머니 보따리를 든다', need: 0.7, fn: () => take(HB) }; }
      else if (near(DROP, 2.4)) return { key: 'drop' + st.carry, label: '🏚 헛간에 내려놓는다', need: 0.5, fn: drop }; return null; }
    if (st.ph === 'hall' && !st.hall && near(SIT, 2.2)) return { key: 'sit', label: '🏚 식구 곁에 앉는다', need: 0.7, fn: sitHall };
    if (st.ph === 'straw') { if (!st.carry && near(STRAW, 2.1)) return { key: 'st', label: '🌾 짚 한 단을 안는다', need: 0.8, fn: takeStraw }; if (st.carry === 'straw' && near(MAT, 2.0)) return { key: 'sm', label: '🌾 멍석에 내려놓는다', need: 0.5, fn: () => strawIn(false) }; return null; }
    if (st.ph === 'weave') { if (st.broSleep && !st.covered && near([pads.bro.x, pads.bro.z], 1.3)) return { key: 'cv', label: '💤 이불을 덮어 준다', need: 0.9, fn: cover }; if (near(MAT, 1.9) && inWin() && Math.floor(st.beat / CYC) !== st.lastWin) return { key: 'tw' + Math.floor(st.beat / CYC), label: '🌾 꼬아!', need: 0.4, fn: twist }; return null; }
    if (st.ph === 'give') { if (!st.carry && !st.given && near([basketObj.position.x + 0.8, basketObj.position.z], 1.8)) return { key: 'tb', label: '🧺 바구니를 든다', need: 0.6, fn: takeBasket }; if (st.carry === 'basket' && near([pads.give.x, pads.give.z], 2.2)) return { key: 'gv', label: '💂 군사에게 건넨다', need: 0.6, fn: give }; return null; }
    if (st.ph === 'look' && !st.looked && near(LOOK, 2.3)) return { key: 'lk', label: '🔥 성벽 불빛을 본다', need: 0.8, fn: look };
    return null; };
  ch.speedK = () => (st.carry === 'quilt' || st.carry === 'rice' || st.carry === 'hb' ? 0.72 : st.carry ? 0.85 : 1);
  function gauge(on) { const g = document.getElementById('gauge'); if (g) { g.style.display = on ? 'block' : 'none'; if (!on) g.className = 'gauge'; } }

  /* ───── 매 틀 ───── */
  ch.update = (dt) => {
    { const inS = !st.cam && Math.abs(S.px - SHED[0]) < SD / 2 + 1.6 && Math.abs(S.pz - SHED[1]) < SW / 2 + 1.2; for (const m of shedG.userData.roof) { m.opacity += ((inS ? shedG.userData.roofLo || 0.22 : 1) - m.opacity) * Math.min(1, dt * 6); m.depthWrite = m.opacity > 0.9; } }
    offL.position.set(off.x, H(off.x, off.z) + 2.2, off.z); offL.intensity = off.m.visible && Math.hypot(off.x - S.px, off.z - S.pz) < 60 ? 6 : 0;
    for (let i = puffs.length - 1; i >= 0; i--) { const q = puffs[i]; q.t += dt; const k = q.t / q.life; q.sp.position.x += q.v[0] * dt; q.sp.position.y += q.v[1] * dt; q.sp.position.z += q.v[2] * dt; q.sp.scale.setScalar(1.4 + k * 3.6); q.sp.material.opacity = Math.sin(Math.min(1, k) * Math.PI) * 0.7; if (k >= 1) { scene.remove(q.sp); puffs.splice(i, 1); } }
    if (st.cartGo && cart && carter) { cart.position.x = carter.x + 0.6; cart.position.z = carter.z + 1.6; cart.position.y = H(cart.position.x, cart.position.z); cart.rotation.y = carter.ry + Math.PI; if (Math.hypot(carter.x - 300, carter.z - 222) < 1) { cart.visible = false; carter.m.visible = false; } }
    if (st.ph !== 'intro' && st.ph !== 'fires' && st.ph !== 'dawn' && st.ph !== 'fall' && !S.frozen) { const dB = Math.hypot(S.px - BRZ[0], S.pz - BRZ[1]), inS = Math.abs(S.px - SHED[0]) < SD / 2 + 0.6 && Math.abs(S.pz - SHED[1]) < SW / 2, warm = !HOUSE && (dB < 3.2 || inS);
      st.acc += (warm ? -0.6 : 0.2 + (st.carry ? 0.05 : 0)) * dt; st.accT += dt; if (st.accT >= 1) { st.accT = 0; if (Math.abs(st.acc) >= 0.5) { val('cold', st.acc, warm ? '헛간 화로 곁' : '눈보라', true); st.acc = 0; } } }
    if (st.ph === 'carry' && !S.frozen) { st.roofT += dt; const l = left(), g = document.getElementById('gauge');
      if (g) { g.querySelector('.lt').textContent = `🏚 지붕이 내려오기까지 ${l}초`; g.querySelector('i').style.width = (1 - st.roofT / ROOF) * 100 + '%'; g.querySelector('.fl').textContent = `헛간에 옮긴 것 ${st.saved.length}/${ITEMS.length}${st.hSaved ? ' · 할머니 보따리 ✔' : ''}${st.carry ? ' · 들고 있는 것 ' + ([...ITEMS, HB].find((q) => q.k === st.carry) || {}).name : ''}`; g.className = 'gauge' + (l <= 12 ? ' hot' : ''); }
      S.tension = l < 15 ? 0.45 : 0.15; st.knock = (st.knock || 0) - dt; if (st.knock <= 0) { st.knock = 2.4; SFX.wood(); const p = sols[Math.floor(Math.random() * sols.length)]; p.pose = p.pose === 'bent' ? 'stand' : 'bent'; }
      if (st.roofT >= ROOF) collapse(); } else if (st.ph !== 'carry') S.tension = 0;
    if (st.ph === 'weave' || st.ph === 'give') { st.momT += dt; st.halmiT += dt; if (st.momT > 26) { st.momT = 0; st.momP++; drawBasket(); } if (st.halmiT > 34) { st.halmiT = 0; st.halmiP++; drawBasket(); } }
    if (st.ph === 'weave') { const was = inWin(); st.beat += dt; const now = inWin(); if (now && !was) SFX.drum(0.35);
      if (st.giveT >= 0) { st.giveT -= dt; if (st.giveT <= 0) toGive(); }
      const g = document.getElementById('gauge'); if (g) { g.querySelector('.lt').textContent = `${now ? '🌾 꼬아!' : '… 숨 고르기'} · 짚신 ${st.pairs}켤레 (${'▮'.repeat(st.twist)}${'▯'.repeat(PAIR - st.twist)})`; g.querySelector('i').style.width = (now ? 100 - ((st.beat % CYC) / WIN) * 100 : 0) + '%'; g.querySelector('.fl').textContent = now ? (near(MAT, 1.9) ? '지금! 가만히 서 있으면 꼰다' : '멍석 노란 고리로!') : `어머니 ${st.momP}켤레 · 할머니 ${st.halmiP}켤레 — 다음 「꼬아!」를 기다린다`; g.className = 'gauge' + (now ? ' hot' : ''); } }
    if (st.ph === 'fires') for (const f of WF) { f.g.position.y = H(f.x, f.z) + 5; if (f.out && st.fade) f.k0 = Math.min(1, f.k0 + dt / 4); f.fire.level = 0.85 * (1 - f.k0); f.g.material.opacity = 0.85 * (1 - f.k0); f.g.scale.setScalar(18 * (1 - f.k0 * 0.7)); }
    if (HOUSE) { for (const q of ITEMS) pads['i_' + q.k].m.visible = st.ph === 'carry' && !st.carry && !st.saved.includes(q.k); pads.hb.m.visible = st.ph === 'carry' && !st.carry && !st.hSaved; pads.drop.m.visible = st.ph === 'carry' && !!st.carry; pads.sit.m.visible = st.ph === 'hall' && !st.hall; }
    else { pads.straw.m.visible = st.ph === 'straw' && !st.carry; pads.mat.m.visible = (st.ph === 'straw' && st.carry === 'straw') || st.ph === 'weave'; pads.bro.m.visible = st.ph === 'weave' && st.broSleep && !st.covered; pads.give.m.visible = st.ph === 'give' && st.carry === 'basket'; pads.look.m.visible = st.ph === 'look' && !st.looked; }
  };
  const fv = (f) => (c.cam.aspect < 1 ? Math.min(72, f * 1.45) : f), cy = (p, y0, up) => Math.max(H(p[0], p[1]) + 1.6, y0 + up);
  ch.cine = () => {
    if (st.cam === 'intro') { const p = at(YARD, -7.5, 9), y0 = H(YARD[0], YARD[1]); return { pos: [p[0], cy(p, y0, 4.6), p[1]], look: [YARD[0] - 0.4, y0 + 1.3, YARD[1] - 0.4], fov: fv(48) }; }
    if (st.cam === 'fall') { const p = at(home, -11, 14), y0 = H(home[0], home[1]); return { pos: [p[0], cy(p, y0, 6.5), p[1]], look: [home[0] + 3, y0 + 1.6, home[1] + 1], fov: fv(50) }; }
    if (st.cam === 'hall') { const p = [FRONT[0] + 4.6, SHED[1] + 2.4], y0 = sy; return { pos: [p[0], cy(p, y0, 2.4), p[1]], look: [SHED[0] + 0.2, y0 + 0.8, SHED[1]], fov: fv(48) }; }
    if (st.cam === 'fires') { const y0 = H(P.alley.x, P.alley.z); return c.cam.aspect < 1 ? { pos: [228, y0 + 380, 276], look: [228, y0 - 6, 206], fov: 72 } : { pos: [235, y0 + 128, 352], look: [226, y0 - 6, 196], fov: fv(46) }; }
    if (st.cam === 'dawn') { const p = [FRONT[0] + 5.6, SHED[1] + 3.2], y0 = sy; return { pos: [p[0], cy(p, y0, 3.0), p[1]], look: [SHED[0] + 0.4, y0 + 0.9, SHED[1]], fov: fv(48) }; }
    return null; };
  ch.tags = (put) => {
    const hy = (p) => H(p.x, p.z) + (p === bro ? 1.8 : 2.4);
    if (st.ph === 'carry') { for (const q of ITEMS) if (!st.saved.includes(q.k) && st.carry !== q.k && Math.hypot(S.px - q.at[0], S.pz - q.at[1]) < 30) put(q.at[0], H(q.at[0], q.at[1]) + 1.2, q.at[1], `${q.ic} ${q.name}`, ''); if (!st.hSaved && st.carry !== 'hb') put(HB.at[0], H(HB.at[0], HB.at[1]) + 1.2, HB.at[1], '🎒 할머니 보따리', 'good'); put(SHED[0], sy + 3.4, SHED[1], `🏚 헛간 ${st.saved.length}/${ITEMS.length}`, st.carry ? 'good' : ''); put(home[0], H(home[0], home[1]) + 6.4, home[1], `🏚 지붕까지 ${left()}초`, left() < 15 ? 'hot' : ''); }
    if (st.carry && st.ph === 'carry') put(S.px, H(S.px, S.pz) + 2.3, S.pz, ([...ITEMS, HB].find((q) => q.k === st.carry) || {}).ic || '');
    if (st.ph === 'straw' && !st.carry) put(STRAW[0], H(STRAW[0], STRAW[1]) + 1.8, STRAW[1], '🌾 할머니네 짚더미', 'good');
    if (st.ph === 'weave') { put(mom.x, hy(mom), mom.z, `👩 어머니 ${st.momP}켤레`); put(halmi.x, hy(halmi) + 0.3, halmi.z, `👵 할머니 ${st.halmiP}켤레`); if (st.broSleep && !st.covered) put(bro.x, hy(bro), bro.z, '💤 순돌이', 'good'); }
    if (st.ph === 'give' && !st.given) put(collector.x, hy(collector), collector.z, '💂 짚신 가지러 온 군사', 'hot');
    if (st.ph === 'fires') for (const f of WF) put(f.x, H(f.x, f.z) + 9, f.z, `🔥 ${f.name}${f.out && f.k0 > 0.6 ? ' — 꺼졌다' : ''}`, f.out && f.k0 > 0.6 ? 'hot' : 'good');
    if ((st.ph === 'intro' || (st.ph === 'carry' && S.cht < 34) || (st.ph === 'straw' && S.cht < 34)) && !st.cam) { put(halmi.x, hy(halmi), halmi.z, '👵 옆집 할머니'); put(bro.x, hy(bro), bro.z, '👦 순돌이'); }
  };
  ch.mini = (g, k, MX, MZ) => { const dot = (q, col, r = 5) => { if (!q) return; g.fillStyle = col; g.beginPath(); g.arc(MX(q[0]), MZ(q[1]), r, 0, 6.28); g.fill(); };
    dot(SHED, '#c8a050', 6); if (st.ph === 'carry') { for (const q of ITEMS) if (!st.saved.includes(q.k) && st.carry !== q.k) dot(q.at, '#e8a020', 4); if (!st.hSaved) dot(HB.at, '#3a8ad0', 4); }
    if (st.ph === 'straw') dot(STRAW, '#e8a020'); if (st.ph === 'look') dot(LOOK, '#e8a020'); if (st.ph === 'give' && collector) dot([collector.x, collector.z], '#e04a2a'); };
  /* ───── 채우기 3 · 숨죽이는 장면(가볍게 · 꾸민 것): 골목 순라 ─────
     살림(또는 짚단)을 나르는 길 한가운데를 순라 한 사람이 등불을 들고 오간다. 끝에 서면 등불을 들어 골목을 비춘다.
     등불 둘레에서 움직이면 👁 눈금이 찬다(짚가리 곁에 멈추면 차지 않는다). 다 차면 「들켰다」 — 순라가 든 것을 제자리에 두고 오라 한다(말로만 · 시간이 든다). */
  const RA = HOUSE ? at(home, -1, 5.6) : STRAW, RB = HOUSE ? DROP : MAT, rdx = RB[0] - RA[0], rdz = RB[1] - RA[1], rdl = Math.hypot(rdx, rdz) || 1, rux = rdx / rdl, ruz = rdz / rdl, rnx = -ruz, rnz = rux;
  const rmx = RA[0] + rdx * 0.55, rmz = RA[1] + rdz * 0.55, SPA = [rmx + rnx * 9, rmz + rnz * 9], SPB = [rmx - rnx * 9, rmz - rnz * 9];
  const sunra = ppl.cast('gen', SPA[0], SPA[1], 0, { name: '순라', shirt: 0x4a3a5a, pants: 0x2a2a34, lantern: true }); sunra.quiet = true; sunra.speed = 2.0;
  const sunL = new THREE.PointLight(0xffc070, 0, 9, 1.6); scene.add(sunL);
  const SCOV = [[rmx - rux * 2.4 + rnx * 1.3, rmz - ruz * 2.4 + rnz * 1.3], [rmx + rux * 2.2 - rnx * 1.3, rmz + ruz * 2.2 - rnz * 1.3]];
  for (const [i, p] of SCOV.entries()) fort.put('nh_straw_stook', p[0], p[1], i * 1.9, 1.15, [0.9, 1.1, 0.9, 0xc8a85a]);
  const sr = { eye: 0, caught: 0, look: 0, to: 1, cool: 0, near: false };
  st.sr = sr;
  const srOn = () => (HOUSE ? st.ph === 'carry' : st.ph === 'straw') && !S.frozen;
  const srCov = () => SCOV.some((p) => Math.hypot(S.px - p[0], S.pz - p[1]) < 1.9);
  const srR = () => (sr.look > 0 ? 4.4 : 2.6);
  function srCaught() { sr.caught++; S.tags.f05Sunra = sr.caught; sr.eye = 0; sr.cool = 6; const k = st.carry; SFX.bad(); S.frozen = true;
    ppl.talk(sunra, k ? '거기 누구냐! …분이로구나. 밤길에 짐 들고 뛰지 말고, 그건 제자리에 두고 다시 오너라.' : '거기 누구냐! …분이로구나. 조심해 가거라.', 3.4);
    c.beat('miss', { id: 'sr', miss: k ? '들켰다 — 든 것을 제자리에 두고 다시' : '들켰다 — 잠깐 붙들렸다', after: '순라에게 붙들려 시간이 흘렀다.' });
    later(2.2, () => { if (k) { setHeld(null); if (itemObj[k]) itemObj[k].visible = true; S.px = RA[0] + rnx * 0.8; S.pz = RA[1] + rnz * 0.8; } S.frozen = false; }); }
  function srTick(dt) {
    const act = HOUSE ? st.ph === 'carry' || st.ph === 'intro' : st.ph === 'straw' || st.ph === 'intro'; sunra.m.visible = act; sunL.intensity = act ? 5 + (sr.look > 0 ? 4 : 0) : 0; if (!act) { sr.near = false; return; }
    sunL.position.set(sunra.x, H(sunra.x, sunra.z) + (sr.look > 0 ? 2.8 : 2.0), sunra.z);
    if (sr.look > 0) { sr.look -= dt; if (sr.look <= 0) { sr.to = 1 - sr.to; const p = sr.to ? SPA : SPB; sunra.tx = p[0]; sunra.tz = p[1]; } }
    else { const p = sr.to ? SPA : SPB; sunra.tx = p[0]; sunra.tz = p[1]; if (Math.hypot(sunra.x - p[0], sunra.z - p[1]) < 0.6) { sr.look = 3.0; sunra.look = 'me'; } }
    if (sr.cool > 0) { sr.cool -= dt; sr.eye = 0; return; }
    if (!srOn()) return;
    const d = Math.hypot(S.px - sunra.x, S.pz - sunra.z); sr.near = d < srR() + 2;
    if (d < srR() && !srCov()) sr.eye += dt * (S.moving ? 0.55 : 0.08) * (sr.look > 0 ? 1.3 : 1); else sr.eye = Math.max(0, sr.eye - dt * 0.25);
    if (sr.eye >= 1) srCaught();
    if (sr.eye > 0) S.tension = Math.max(S.tension, Math.min(0.6, sr.eye * 0.6)); }
  /* 지붕 시계(살림을 다 옮기기 전에) */
  if (HOUSE) c.clock({ id: 'roof', total: ROOF, left: () => (st.ph === 'carry' && st.saved.length < ITEMS.length ? ROOF - st.roofT : null), ok: () => st.saved.length >= ITEMS.length, label: '🏚 지붕이 내려오기 전에',
    miss: '지붕이 내려오면 — 남은 살림은 잃는다', who: '어머니', hurry: '분아, 서둘러! 지붕이 내려온다!', relief: '어머니 「다 옮겼구나…!」' });
  const updF = ch.update; ch.update = (dt) => { updF(dt); srTick(dt); };
  const tagsF = ch.tags; ch.tags = (put) => { tagsF(put); if (!sunra.m.visible || Math.hypot(S.px - sunra.x, S.pz - sunra.z) > 32) return;
    put(sunra.x, H(sunra.x, sunra.z) + 2.6, sunra.z, sr.look > 0 ? '🏮 순라 — 골목을 비춘다' : '🏮 순라', sr.look > 0 || sr.eye > 0.3 ? 'hot' : '');
    if (sr.near || sr.eye > 0) put(S.px, H(S.px, S.pz) + 2.2, S.pz, srCov() ? '🌾 숨었다' : `👁 ${Math.round(sr.eye * 100)}%`, srCov() ? 'good' : sr.eye > 0.4 ? 'hot' : ''); };
  const miniF = ch.mini; ch.mini = (g, k, MX, MZ) => { miniF(g, k, MX, MZ); if (sunra.m.visible) { g.fillStyle = '#e8b040'; g.beginPath(); g.arc(MX(sunra.x), MZ(sunra.z), 4, 0, 6.28); g.fill(); } };
  ch.bot = { mode: () => (HOUSE ? 'house' : 'shoes'), next: () => { const q = ITEMS.find((i) => !st.saved.includes(i.k) && st.carry !== i.k); return st.carry ? DROP : q ? q.at : null; }, hb: HB.at, drop: DROP, sr: () => ({ x: sunra.x, z: sunra.z, look: sr.look, eye: sr.eye, R: srR(), cool: sr.cool, caught: sr.caught }), scov: SCOV, sit: SIT, straw: STRAW, mat: MAT, bro: () => [pads.bro.x, pads.bro.z], basket: () => [basketObj.position.x + 0.8, basketObj.position.z], give: () => [pads.give.x, pads.give.z], look: LOOK, win: () => inWin() };

  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = false; S.tension = 0; gauge(false);
    const NM = Object.fromEntries([...ITEMS, HB].map((q) => [q.k, q.name])), sv = st.saved.map((k) => NM[k]), ls = st.lost.map((k) => NM[k]);
    const KL = { house: '빈 집을 헐어 땔감으로 썼다', robe: '임금의 옷과 이불을 군사들에게 내주었다', endure: '「참으라」고 했다' }[D5];
    const sent = st.sent || st.pairs + st.momP + st.halmiP;
    Tg.f05 = HOUSE ? 'house' : 'shoes';
    if (HOUSE) { Tg.f05Saved = [...st.saved]; Tg.f05Lost = [...st.lost]; Tg.homeLost = 1; if (st.lost.includes('shoes')) Tg.lostShoes = 1; } else { Tg.f05Pairs = st.mine; Tg.f05Sent = sent; }
    const meL = HOUSE ? `우리가 살던 집이 헐렸다 — ${sv.length ? sv.join(' · ') + '을 헛간으로 옮기고' : '빈손으로'} 할머니 이불을 같이 덮었다` : `어머니 · 할머니와 짚신 ${sent}켤레를 삼아 성벽에 보냈다${OUT.length ? ` · ${outN} 불이 꺼지는 것을 보았다` : ''}`;
    Tg.kline = { ...(Tg.kline || {}), f05: [KL, meL] };
    Tg.diary = { ...(Tg.diary || {}), f05: HOUSE ? `닷새째 밤 — 「빈 집을 헐어 땔감으로」. 우리가 살던 집이 헐렸다. ${sv.length ? sv.join(' · ') + '을 헛간으로 날랐다.' : ''}${ls.length ? ' ' + ls.join(' · ') + '은 지붕 밑에 깔렸다.' : ''}${st.hSaved ? ' 할머니 보따리도.' : ''} 헛간에서 할머니 이불을 같이 덮었다.` : `닷새째 밤 — ${D5 === 'robe' ? '임금님이 이불을 군사들에게 내주셨다고 한다.' : '「참고 견뎌라.」'} 어머니 · 할머니와 짚신 ${sent}켤레를 삼았다(내가 ${st.mine}켤레).${OUT.length ? ` ${outN} 성벽 불이 꺼지는 것을 보았다.` : ''}` };
    const head = HOUSE ? (st.lost.length ? '집이 헐렸다 — 다 건지지는 못했다' : '집이 헐렸다 — 살림은 다 건졌다') : st.mine >= 5 ? '밤새 짚신을 삼았다' : `짚신 ${sent}켤레를 보냈다`;
    endChapter({ head, v0, t0,
      marks: HOUSE ? [{ t: `헛간에 옮긴 살림 ${st.saved.length}/${ITEMS.length}`, ok: st.saved.length >= ITEMS.length }, { t: st.hSaved ? '할머니 보따리를 들어 드렸다' : '할머니 보따리는 깔렸다', ok: st.hSaved }, { t: st.lost.includes('shoes') ? '순돌이 짚신이 깔렸다' : '순돌이 짚신을 챙겼다', ok: !st.lost.includes('shoes') }, { t: st.help ? `어머니가 거들었다(${st.help})` : '내 손으로 날랐다', ok: !st.help }]
        : [{ t: `내가 삼은 짚신 ${st.mine}켤레`, ok: st.mine >= GOAL }, { t: `보낸 짚신 ${sent}켤레(식구 모두)`, ok: true }, { t: st.covered ? '잠든 순돌이에게 이불을 덮어 주었다' : '순돌이는 웅크리고 잤다', ok: st.covered }, { t: st.help ? `어머니 · 할머니가 거들었다(${st.help})` : '「꼬아!」 박자를 맞췄다', ok: !st.help }],
      lines: HOUSE ? ['명령이 내려왔다 — 「빈 집을 헐어 땔감으로 써라.」 우리가 사는 집도 주인이 떠난 빈 집이었다.', `지붕이 내려오기 전에 ${sv.length ? sv.join(' · ') + '을 장터 곁 헛간으로 날랐다' : '아무것도 건지지 못했다'}.${ls.length ? ` ${ls.join(' · ')}은 지붕 밑에 깔렸다.` : ''}${st.hSaved ? ' 옆집 할머니 보따리도 들어 드렸다.' : ''}`, '집이 헐렸다. 아무도 다치지 않았다. 서까래는 성벽 화톳불로 갔다.', '찬 헛간 — 할머니가 「같이 덮자」며 이불을 펴 주었다.', OUT.length ? `성벽 네 쪽 불빛을 보았다. ${outN} 불은 꺼졌다.` : '성벽 네 쪽 불은 새벽까지 탔다.']
        : [`명령이 내려왔다 — ${D5 === 'robe' ? '임금님이 옷과 이불을 성벽 군사들에게 내주셨다. 집집마다 짚신을 보내 달라고 했다.' : '「땔감을 아끼고 참고 견뎌라.」 성벽 군사들 발이 다 얼었다고 했다.'}`, `할머니네 짚더미에서 짚을 안아 와 헛간 멍석에서 짚신을 삼았다 — 내가 ${st.mine}켤레, 어머니 ${st.momP} · 할머니 ${st.halmiP}켤레.`, `짚신 ${sent}켤레를 짚신 바구니에 담아 군사에게 건넸다.`, OUT.length ? `골목 끝에서 성벽 네 쪽 불빛을 보았다. ${outN} 불이 꺼져 갔다.` : '골목 끝에서 본 성벽 네 쪽 불은 새벽까지 탔다.'],
      quotes: HOUSE ? [['어머니', '집은 없어도 우리는 다 있다.'], ['옆집 할머니', '늙은이 이불이라도 넷이 덮으면 따뜻하다.'], ['순돌이', st.lost.includes('shoes') ? '내 짚신…' : '누나가 내 짚신 챙겨 줬어!']] : [['옆집 할머니', '발 시린 군사한테 꼭 신겨 주시오.'], ['어머니', '밤새 고생했다.'], ['군사', D5 === 'robe' ? '임금님 이불에 백성 짚신이라…' : '발이라도 따뜻하면 버팁니다.']],
      morning: HOUSE ? '「골목에 집 두 채가 헐린 자리만 남았다. 헛간 짚 바닥에 서리가 앉았다.」' : `「${OUT.length ? outN + ' 성벽에서 밤새 언 군사가 많다고 한다.' : '성벽 네 쪽 불이 새벽까지 탔다고 한다.'} 우리 짚신이 동쪽 성벽으로 갔다.」`,
      pass: HOUSE ? ['🏚 우리 집 — 헐렸다 · 이제 장터 곁 헛간에서 산다', st.lost.includes('shoes') ? '👟 순돌이 짚신 — 깔렸다' : '👟 순돌이 짚신 — 챙겼다'] : [`🤲 일손 — 짚신 ${st.mine}켤레`, `📜 임금이 고른 것 — ${KL}`],
      hist: '<b>진짜 역사는</b> — 남한산성 안에서는 식량과 땔감, 무기가 모자랐고, 추운 날씨를 견디기 어려웠다(사회 5-2 지도서).<br><small>분이네 식구 · 빈 집을 헐어 땔감으로 쓰는 명령 · 헛간의 밤 · 짚신 삼기 · 성벽 불빛 · 모든 숫자는 놀이로 꾸민 것이다.</small>' });
  }
  ch.dispose = () => { scene.remove(sunL); me.remove(held); me.rotation.x = 0; bro.m.rotation.z = 0; gauge(false); for (const q of puffs) scene.remove(q.sp); puffs.length = 0; S.frozen = false; S.tension = 0; S.zoom = 1; };
  return ch;
}
