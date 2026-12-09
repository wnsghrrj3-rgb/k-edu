/* 남한산성 · 스무닷새째 「두 목소리」(이야기 설계 넷째 장 · 큰판셋 C-5 「25 · 찢어진 편지」)
   깊은 밤 — 장터에서 행궁 앞마당으로(가는 길: 화로 곁 군사들의 수군거림 · 곳간). 행궁 앞 마루에 두 신하가 마주 선다.
   김상헌 「끝까지 싸워야 합니다」 · 최명길 「백성이 살아야 나라도 있습니다」 — 둘 다 운다. 카드(이 판에서 가장 무거운 선택):
   ⚔ 김상헌의 말을 따른다 → 성벽 네 쪽을 돌며 「끝까지 싸운다」를 알린다(깃발이 선다)
   📜 최명길에게 편지를 쓰게 한다 → 김상헌이 편지를 찢는다(전해 오는 이야기) → 바람에 흩어진 조각을 줍는다 → 조각 맞추기
   🤐 답하지 않는다 → 화로 곁에서 밤이 간다.
   넘기는 값: d25 · pieces(조각 n/8) · kimSides. 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function d25(c) {
  const { S, THREE, scene, say, cmd, val, pad, pads, ppl, choose, SFX, GATES, SIDES, PLACES, HOUSES, TENTS, later, endChapter, H, fort, ART, art, glow, wallD, avg } = c;
  const P = PLACES, v0 = JSON.parse(JSON.stringify(S.v)), t0 = JSON.parse(JSON.stringify(S.tags)), GATHER = 70, WALLS = 150;
  const ch = { title: '두 목소리', place: '행궁 앞마당', when: '스무닷새째 · 깊은 밤', goal: '두 신하의 말을 듣고 — 이 판에서 가장 무거운 것을 고른다', len: 240, idle: '' };
  const st = { ph: 'walk', heard: {}, chose: false, got: 0, lost: 0, placed: 0, sides: {}, done: false, t: 0 };
  ch.st = st;
  c.setLight({ sun: [0x6a7aa8, 0.3], hemi: [0x3e4866, 0.62, 0x1e2232], fog: [0x1c2232, 30, 220], sky: [0x080c18, 0x1e2640, 0x4a5880, [-0.3, 0.35, 0.6], 0.15], clouds: [0x2a3244, 0.5], exp: 1.32, snow: [0.18, 0.25] });

  /* ───── 자리 ───── */
  const X = P.palace.x, Z = P.palace.z, yard = [X, Z + 21.5], stageZ = Z + 17;
  const brz = [X + 10, Z + 26], gran = [P.granary.x, P.granary.z - 7.5];
  S.px = P.market.x - 4; S.pz = P.market.z + 10; S.pdir2 = Math.atan2(yard[0] - S.px, yard[1] - S.pz); ch.yaw = S.pdir2 + Math.PI;
  pad('yard', yard[0], yard[1], 0xffcf4d, 2.6); pad('br', brz[0] - 2.4, brz[1] + 1.2, 0x8ad0ff, 2.2); pad('gr', gran[0], gran[1], 0x8ad0ff, 2.2); pad('vig', brz[0] - 2.4, brz[1] + 1.2, 0xffcf4d, 2.2);
  const wallPts = Object.values(GATES).map((g) => ({ k: g.k, side: ({ S: 's', E: 'e', N: 'n', W: 'w' })[g.k] || g.k.toLowerCase(), name: g.name, x: g.ix, z: g.iz }));
  for (const w of wallPts) pad('w_' + w.k, w.x, w.z, 0xffcf4d, 2.2);
  /* 네 문 안쪽 횃불(「끝까지」 길에서만 켠다) */
  const wallL = wallPts.map((w) => { const l = new THREE.PointLight(0xffa850, 0, 18, 1.4); l.position.set(w.x + 1.6, H(w.x, w.z) + 3, w.z + 1.2); scene.add(l); return l; });

  /* ───── 마루 꾸미기: 병풍 · 서안 · 촛불 · 등롱 둘 · 화로 ───── */
  const lights = [];
  const addL = (x, y, z, col, I, d) => { const l = new THREE.PointLight(col, I, d, 1.4); l.position.set(x, y, z); scene.add(l); lights.push(l); return l; };
  fort.put('nh_screen', X, stageZ - 1.6, 0, 1, [2.6, 1.6, 0.2, 0x8a6a4a]);
  fort.put('nh_desk', X, stageZ + 0.2, 0, 1, [0.9, 0.32, 0.45, 0x6a4a30]);
  const cand = fort.put('nh_candle', X + 0.25, stageZ + 0.2, 0, 1, [0.08, 0.3, 0.08, 0xf0e0c0], null, H(X, stageZ) + 0.32);
  const candL = addL(X, H(X, stageZ) + 1.2, stageZ + 0.6, 0xffc070, 9, 9); glow(scene, X + 0.25, H(X, stageZ) + 0.75, stageZ + 0.2, 1.2, 0xffd090);
  for (const sx of [-6.5, 6.5]) { fort.put(ART.nh_lantern_post ? 'nh_lantern_post' : 'nh_torch_post', X + sx, stageZ + 1, 0, 1, [0.2, 2.2, 0.2, 0x5a4030]); addL(X + sx, H(X + sx, stageZ) + 2.6, stageZ + 1.4, 0xffb060, 14, 16); glow(scene, X + sx, H(X + sx, stageZ) + 2.1, stageZ + 1, 2.2, 0xffc080); }
  const paper = fort.put(ART.nh_paper ? 'nh_paper' : null, X - 0.15, stageZ + 0.2, 0.1, 1, [0.5, 0.01, 0.36, 0xf4ecd8], null, H(X, stageZ) + 0.33);
  const fire = c.makeFire(brz[0], brz[1], { s: 0.55 }); fire.level = 0.8;
  if (ART.nh_brazier) fort.put('nh_brazier', brz[0], brz[1], 0, 1);

  /* ───── 사람 ───── */
  const kim = ppl.cast('kim', X - 2.6, stageZ + 0.4, 0), choi = ppl.cast('choi', X + 2.6, stageZ + 0.4, 0);
  kim.look = choi.look = 'me'; kim.quiet = choi.quiet = true;
  const nae = ppl.cast('nae', S.px - 1.4, S.pz + 1.4, 0, { lantern: true }); nae.quiet = true; nae.speed = 5.4;
  const lamp = addL(S.px, 3, S.pz, 0xffc070, 16, 20);
  const gen = ppl.cast('gen', X - 8, stageZ + 4, 0.4); gen.look = 'me'; gen.quiet = true;
  const brSol = [[-1.6, 0.8], [1.4, 1.2], [0.2, -1.6]].map(([dx, dz]) => { const p = ppl.cast('sol', brz[0] + dx, brz[1] + dz, Math.atan2(-dx, -dz)); p.pose = 'shiver'; p.quiet = true; return p; });
  const offs = [[-5, stageZ + 2.6], [5, stageZ + 2.6], [-4, stageZ + 4.2], [4.2, stageZ + 4.2]].map(([dx, z], i) => { const p = ppl.cast('nae', X + dx, z, Math.PI * 0, { robeC: i % 2 ? 0x5a4a6a : 0x4a5a6a }); p.quiet = true; p.look = 'me'; return p; });
  const granK = ppl.cast('mabu', gran[0] + 2, gran[1] - 1, Math.PI, { name: '곳간지기' }); granK.quiet = true; granK.look = 'me';

  ch.start = () => {
    say('깊은 밤 — 행궁에서 두 신하가 기다린다', 'w0', 3);
    cmd('내관', `전하, 쌀이 앞으로 ${Math.round(S.v.rice)}날 치입니다. 두 대감께서 마루에서 기다리십니다.`, 4);
  };
  ch.assist = (lv) => {
    if (lv === 1) { cmd('내관', st.ph === 'walk' ? '전하, 행궁 앞마당으로 드시지요.' : st.ph === 'gather' ? '전하, 하얀 종잇조각이 바람에 날립니다 — 주우셔야 합니다.' : st.ph === 'puzzle' ? '전하, 조각의 생김새를 빈자리에 맞춰 보십시오.' : st.ph === 'walls' ? '전하, 성벽 네 쪽 군사들이 기다립니다.' : '전하…', 3); return; }
    if (st.ph === 'walk') { S.px = yard[0]; S.pz = yard[1] + 1; say('내관이 전하를 행궁 앞으로 모셨다', 'as1', 2.4); arrive(); return; }
    if (st.ph === 'gather') { const left = pcs.filter((q) => !q.got && !q.lost).sort((a, b) => Math.hypot(a.x - S.px, a.z - S.pz) - Math.hypot(b.x - S.px, b.z - S.pz)).slice(0, 2); for (const q of left) grab(q, true); say('내관이 가까운 조각 둘을 주워 왔다', 'as2', 2.6); return; }
    if (st.ph === 'puzzle') { for (const q of pcs) if (q.got && !q.placed) placePiece(q.i, true); S.tags.puzzleHelp = 1; return; }
    if (st.ph === 'walls') { const w = wallPts.find((q) => !st.sides[q.k]); if (w) { st.sides[w.k] = 'gen'; val('mor', { [w.side]: 2 }, '장수가 대신 알렸다'); say(`장수가 ${w.name} 쪽에 대신 알렸다`, 'as3', 2.6); if (wallPts.every((q) => st.sides[q.k])) wallsDone(); } return; }
    if (st.ph === 'vigil') { S.px = brz[0] - 2.4; S.pz = brz[1] + 1.2; vigil(); }
  };

  /* ───── 가는 길 ───── */
  function arrive() { if (st.ph !== 'walk') return; st.ph = 'talk'; st.t = 0; S.frozen = true; SFX.gong();
    later(0.6, () => { ppl.talk(kim, '전하! 오랑캐에게 무릎을 꿇으면 나라가 살아도 산 것이 아닙니다.', 4.2); });
    later(5, () => ppl.talk(kim, '나라가 망하는 것을 각오하고라도, 끝까지 싸워야 합니다!', 4.2));
    later(9.6, () => ppl.talk(choi, '저도 분합니다. 그러나 성벽에서 군사들이 얼고, 쌀은 날마다 줍니다.', 4.4));
    later(14.2, () => ppl.talk(choi, '백성이 살아야 나라도 있습니다. 욕은 제가 먹겠습니다.', 4.2));
    later(18.6, () => { say('두 사람 다 눈물을 흘린다 — 둘 다 나라를 생각한다', 'cry', 3.2); kim.pose = choi.pose = 'bent'; });
    later(21.6, card25); }
  function card25() { kim.pose = choi.pose = 'stand';
    choose('두 목소리 — 어느 말을 따를까?', [
      { ic: '⚔', t: '김상헌의 말을 따른다', s: '「끝까지 싸운다」', gain: '군사들 기운 +8 · 성벽 네 쪽에 알리러 간다', loss: '화친의 길이 닫힌다', fn: () => pick25('kim') },
      { ic: '📜', t: '최명길에게 편지를 쓰게 한다', s: '청나라 진영에 보낼 편지', gain: '적이 공격을 늦춘다 · 백성 마음 +', loss: '「임금이 항복하려 한다」는 수군거림', fn: () => pick25('letter') },
      { ic: '🤐', t: '답하지 않는다', s: '오늘 밤은 아무것도 정하지 않는다', gain: '아무도 등을 돌리지 않는다', loss: '하루가 그냥 간다 · 쌀이 준다', fn: () => pick25('none') }],
    `쌀 앞으로 ${Math.round(S.v.rice)}날 · 군사들 ${Math.round(avg(S.v.mor))} · 백성 ${Math.round(S.v.folk)}`); }
  function pick25(k) { S.tags.d25 = k; st.chose = true;
    if (k === 'kim') { val('mor', 8, '「끝까지 싸운다」'); val('voice', 20, '김상헌의 말'); val('folk', -3, '백성들이 걱정한다');
      ppl.talk(kim, '전하…! 성은 무너지지 않습니다!', 3.2); later(2.4, () => ppl.talk(choi, '……', 2.4));
      later(3.6, () => { for (const l of wallL) l.intensity = 16; for (const w of wallPts) { fort.put('nh_torch_post', w.x + 1.6, w.z + 1.2, 0, 1, [0.2, 2.2, 0.2, 0x5a4030]); glow(scene, w.x + 1.6, H(w.x, w.z) + 2.4, w.z + 1.2, 2.4, 0xffb060); } S.frozen = false; st.ph = 'walls'; st.t = 0; gauge(true); say('성벽 네 쪽을 돌며 「끝까지 싸운다」를 알린다 — 새벽 전에', 'k0', 3.4); }); }
    if (k === 'letter') { val('voice', -20, '최명길의 편지'); val('mor', -3, '「임금이 항복하려 한다」는 수군거림'); val('folk', 5, '백성들이 숨을 돌린다');
      st.ph = 'tear'; st.t = 0; ppl.talk(choi, '밤새 쓰겠습니다.', 2.6); choi.tx = X + 0.5; choi.tz = stageZ + 0.9;
      later(2.6, () => { choi.pose = 'kneel'; say('최명길이 촛불 아래에서 편지를 쓴다…', 'tw', 2.8); });
      later(6, () => { kim.tx = X - 0.4; kim.tz = stageZ + 1.4; ppl.talk(kim, '이런 글을 오랑캐에게 보낼 수는 없소!', 3.2); });
      later(8.6, () => { SFX.thunk(); say('김상헌이 편지를 찢어 버린다! 조각이 바람에 흩어진다', 'tear', 3.2); if (paper) paper.visible = false; scatter(); kim.tx = X - 2.6; kim.tz = stageZ + 0.4; });
      later(11.2, () => { ppl.talk(choi, '……', 2); choi.pose = 'kneel'; });
      later(12.6, () => { S.frozen = false; st.ph = 'gather'; st.t = 0; gauge(true); say('바람에 흩어진 조각을 줍자 — 바람이 다 날려 보내기 전에', 'g0', 3.4); }); }
    if (k === 'none') { val('rice', -2, '하루가 그냥 갔다'); val('mor', -3, '임금이 말이 없다'); val('folk', -2, '아무것도 정하지 못했다');
      ppl.talk(kim, '전하!', 2); later(2, () => ppl.talk(choi, '……전하.', 2.4));
      later(3.4, () => { S.frozen = false; st.ph = 'vigil0'; say('화로 곁으로 — 오늘 밤은 아무것도 정하지 않았다', 'v0', 3); }); }
  }

  /* ───── 편지 조각: 줍기 ───── */
  const okSpot = (x, z) => wallD(x, z) < -5 && !HOUSES.some((h) => Math.hypot(h[0] - x, h[1] - z) < 5.5) && !TENTS.some((t) => Math.hypot(t[0] - x, t[1] - z) < 3.5) && Math.hypot(x - X, z - Z) > 13 && Math.hypot(x - P.granary.x, z - P.granary.z) > 8 && Math.hypot(x - P.well.x, z - P.well.z) > 3 && Math.hypot(x - P.stable.x, z - P.stable.z) > 8 && Math.hypot(x - brz[0], z - brz[1]) > 3;
  const pcs = [];
  function scatter() { const out = []; let seed = 7; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (let i = 0; i < 8; i++) { let x = 0, z = 0, tries = 0; const far = i >= 5; do { const a = far ? -0.3 + rnd() * 1.1 : rnd() * Math.PI * 2, r = far ? 18 + rnd() * 12 : 5 + rnd() * 11; x = yard[0] + Math.cos(a) * r; z = yard[1] + Math.sin(a) * r * 0.9 + (far ? -2 : 2); tries++; } while ((!okSpot(x, z) || out.some((q) => Math.hypot(q[0] - x, q[1] - z) < 4)) && tries < 80); out.push([x, z]); }
    out.forEach(([x, z], i) => { const m = ART.nh_letter_piece ? art('nh_letter_piece') : new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26), new THREE.MeshBasicMaterial({ color: 0xf6efdc, side: THREE.DoubleSide }));
      if (ART.nh_letter_piece) m.scale.setScalar(1.8); scene.add(m); const g = glow(scene, x, H(x, z) + 0.5, z, 1.4, 0xfff4d0);
      const q = { i, x, z, m, g, got: false, lost: false, placed: false, fx: X, fz: stageZ + 1, k: 0 }; pcs.push(q); pad('p' + i, x, z, i >= 5 ? 0xff9a4d : 0x8ad0ff, 1.6); }); }
  function grab(q, byNae) { if (q.got || q.lost) return; q.got = true; st.got++; scene.remove(q.m); q.g.visible = false; pads['p' + q.i].m.visible = false; SFX.page();
    if (!byNae) say(`조각을 주웠다 — ${st.got}/8`, 'gp' + q.i, 1.6); if (pcs.every((p) => p.got || p.lost)) gatherDone(); }
  function gatherDone() { if (st.ph !== 'gather') return; st.ph = 'gathered'; gauge(false); S.tags.pieces = st.got; c.meet('letter');
    say(st.got === 8 ? '여덟 조각을 다 주웠다' : `${st.got}조각을 주웠다 — ${8 - st.got}조각은 바람에 날아갔다`, 'gd', 2.8);
    later(1.2, () => { ppl.talk(choi, '전하께서 손수…', 2.4); });
    later(2.6, openPuzzle); }

  /* ───── 조각 맞추기(종이 위 빈자리 여덟) ───── */
  let pz = null;
  const SH = (() => { const W = 400, Hh = 240, cols = 4, rows = 2, vx = [], jit = [[0, 0], [7, -9], [-8, 6], [9, 8], [0, 0], [-6, 10], [8, -7], [-9, -6], [6, 9], [0, 0], [5, 0], [-7, 0], [6, 0], [0, 0], [0, 0]];
    for (let r = 0; r <= rows; r++) for (let cI = 0; cI <= cols; cI++) { const edge = r === 0 || r === rows || cI === 0 || cI === cols, j = jit[(r * 5 + cI) % jit.length]; vx.push([cI * W / cols + (edge && (cI === 0 || cI === cols) ? 0 : j[0]), r * Hh / rows + (edge && (r === 0 || r === rows) ? 0 : j[1])]); }
    const V = (r, cI) => vx[r * (cols + 1) + cI], mid = (a, b, s) => [(a[0] + b[0]) / 2 + s[0], (a[1] + b[1]) / 2 + s[1]];
    const out = []; for (let r = 0; r < rows; r++) for (let cI = 0; cI < cols; cI++) { const a = V(r, cI), b = V(r, cI + 1), d = V(r + 1, cI), e = V(r + 1, cI + 1), k = r * cols + cI;
      const t = r === 0 ? null : [((k * 7) % 5) - 2, ((k * 3) % 7) - 3], rgt = cI === cols - 1 ? null : [((k * 5) % 7) - 3, ((k * 11) % 5) - 2], bot = r === rows - 1 ? null : [((k * 13) % 7) - 3, ((k * 7) % 5) - 2], lft = cI === 0 ? null : [((k * 3) % 5) - 2, ((k * 5) % 7) - 3];
      const pts = [a, ...(t ? [mid(a, b, [t[0] * 3, t[1] * 2])] : []), b, ...(rgt ? [mid(b, e, [rgt[0] * 2, rgt[1] * 3])] : []), e, ...(bot ? [mid(e, d, [bot[0] * 3, bot[1] * 2])] : []), d, ...(lft ? [mid(d, a, [lft[0] * 2, lft[1] * 3])] : [])];
      out.push(pts); }
    return out; })();
  const LINES = ['… 성 안의 군사와 백성이', '추위와 굶주림에 지쳐 있으니', '싸움을 멈추고 이야기로', '이 일을 풀기를 바랍니다 …'];
  function pieceSvg(i, w) { const pts = SH[i], xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs) - 2, y0 = Math.min(...ys) - 2, x1 = Math.max(...xs) + 2, y1 = Math.max(...ys) + 2;
    return `<svg viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" width="${w}" style="display:block"><defs><clipPath id="cp${i}_${w}"><polygon points="${pts.map((p) => p.join(',')).join(' ')}"/></clipPath></defs><polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="#f6eedb" stroke="#8a7350" stroke-width="1.6"/><g clip-path="url(#cp${i}_${w})">${LINES.map((l, k) => `<text x="200" y="${48 + k * 52}" text-anchor="middle" font-size="25" font-family="serif" fill="#2a2018">${l}</text>`).join('')}</g></svg>`; }
  function openPuzzle() { st.ph = 'puzzle'; st.t = 0; ch.speedK = () => 0;
    const got = pcs.filter((q) => q.got), order = got.map((q) => q.i).sort((a, b) => ((a * 5 + 3) % 8) - ((b * 5 + 3) % 8));
    pz = document.createElement('div'); pz.id = 'nhPuzzle';
    pz.style.cssText = 'position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2vh;background:rgba(10,12,20,.72);font-family:inherit;color:#f4ead6;padding:2vh 2vw;box-sizing:border-box;touch-action:manipulation';
    pz.innerHTML = `<div style="font-size:min(4.4vw,22px);font-weight:700;text-align:center">찢어진 편지를 맞춘다 <small style="display:block;font-weight:400;font-size:min(3.4vw,15px);opacity:.8">조각을 누르고 → 맞는 빈자리를 누른다${got.length < 8 ? ` · 바람에 날아간 ${8 - got.length}조각은 빈자리로 남는다` : ''}</small></div>
      <div id="pzBoard" style="position:relative;width:min(92vw,560px);aspect-ratio:400/240;background:#3a3026;border-radius:6px;box-shadow:0 8px 30px #000a"><svg viewBox="0 0 400 240" style="position:absolute;inset:0;width:100%;height:100%">${SH.map((pts, i) => `<polygon data-s="${i}" points="${pts.map((p) => p.join(',')).join(' ')}" fill="${got.some((q) => q.i === i) ? 'rgba(246,238,219,.10)' : 'rgba(0,0,0,.25)'}" stroke="#d8c8a0" stroke-dasharray="5 4" stroke-width="1.4" style="cursor:pointer"/>`).join('')}</svg><div id="pzIn" style="position:absolute;inset:0;pointer-events:none"></div></div>
      <div id="pzTray" style="display:flex;flex-wrap:wrap;gap:1.6vw;justify-content:center;max-width:96vw">${order.map((i, n) => `<button data-p="${i}" style="background:none;border:2px solid transparent;border-radius:8px;padding:4px;cursor:pointer;transform:rotate(${((n * 37) % 21) - 10}deg)">${pieceSvg(i, 'min(19vw,104px)')}</button>`).join('')}</div>
      <div id="pzMsg" style="min-height:1.4em;font-size:min(3.6vw,16px)">&nbsp;</div>`;
    document.body.appendChild(pz);
    pz.addEventListener('pointerdown', (e) => { e.stopPropagation(); const b = e.target.closest('[data-p]'), s = e.target.closest('[data-s]');
      if (b) { st.sel = +b.dataset.p; for (const x of pz.querySelectorAll('[data-p]')) x.style.borderColor = +x.dataset.p === st.sel ? '#ffcf4d' : 'transparent'; SFX.page(); return; }
      if (s && st.sel != null) { const si = +s.dataset.s; if (si === st.sel) placePiece(st.sel); else { const m = pz.querySelector('#pzMsg'); m.textContent = '그 자리가 아니다 — 찢어진 생김새를 보자'; SFX.bad(); } } });
    say('조각을 맞춘다 — 찢어진 생김새를 보고', 'pz0', 3); }
  function placePiece(i, byNae) { const q = pcs.find((p) => p.i === i); if (!q || !q.got || q.placed || !pz) return; q.placed = true; st.placed++; st.sel = null;
    const b = pz.querySelector(`[data-p="${i}"]`); if (b) b.style.visibility = 'hidden';
    const pts = SH[i], xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs) - 2, y0 = Math.min(...ys) - 2, x1 = Math.max(...xs) + 2, y1 = Math.max(...ys) + 2;
    const d = document.createElement('div'); d.style.cssText = `position:absolute;left:${x0 / 4}%;top:${y0 / 2.4}%;width:${(x1 - x0) / 4}%`; d.innerHTML = pieceSvg(i, '100%'); pz.querySelector('#pzIn').appendChild(d);
    SFX.wood(); pz.querySelector('#pzMsg').textContent = byNae ? '내관이 남은 조각을 맞췄다' : `맞았다! ${st.placed}/${st.got}`;
    if (pcs.filter((p) => p.got).every((p) => p.placed)) later(1.4, puzzleDone); }
  function puzzleDone() { if (st.ph !== 'puzzle') return; st.ph = 'outro'; st.t = 0; ch.speedK = null; if (pz) { pz.remove(); pz = null; }
    S.frozen = true; choi.pose = 'stand'; choi.tx = X + 1.2; choi.tz = stageZ + 2;
    ppl.talk(choi, '찢는 사람도 있어야 하고, 주워 붙이는 사람도 있어야 합니다.', 4.4);
    later(4.6, () => ppl.talk(kim, '…………', 2.6));
    later(7.4, () => { say(st.got >= 6 ? '편지가 이어 붙여졌다 — 새벽에 성 밖으로 나간다' : '빈 곳은 최명길이 다시 써 넣었다 — 새벽에 성 밖으로 나간다', 'pd', 3); });
    later(10.4, finish); }

  /* ───── ⚔ 성벽 네 쪽 ───── */
  function tellSide(w) { if (st.sides[w.k]) return; st.sides[w.k] = 'me'; val('mor', { [w.side]: 5 }, `${w.name} 쪽 군사들`); SFX.drum(0.6); say(`${w.name} 쪽 — 「끝까지 싸운다!」 군사들이 깃발을 세운다`, 'ws' + w.k, 2.6);
    const p = ppl.cast('sol', w.x + 1.4, w.z + 1, 0); p.look = 'me'; ppl.talk(p, '전하와 함께 끝까지!', 2.6);
    if (wallPts.every((q) => st.sides[q.k])) wallsDone(); }
  function wallsDone() { if (st.ph !== 'walls') return; st.ph = 'outro'; st.t = 0; gauge(false); S.tags.kimSides = wallPts.filter((q) => st.sides[q.k] === 'me').length; S.frozen = true;
    say(S.tags.kimSides >= 4 ? '네 쪽 깃발이 다 섰다 — 새벽이 온다' : '새벽이 온다', 'wd', 3); later(3.4, finish); }

  /* ───── 🤐 화로 곁 ───── */
  function vigil() { if (st.ph !== 'vigil0') return; st.ph = 'outro'; st.t = 0; S.frozen = true; ppl.talk(brSol[0], '…전하께서도 잠을 못 이루시는구나.', 3.2);
    later(3.4, () => say('아무 말 없이 밤이 간다. 화로의 불이 사그라든다', 'vg', 3.2)); later(6.8, finish); }

  /* ───── 할 일 ───── */
  const near = (k, r = 2.6) => pads[k] && Math.hypot(S.px - pads[k].x, S.pz - pads[k].z) < r;
  const kind = () => S.tags.d25 || (st.chose ? '' : null);
  ch.tasks = () => {
    const L = [
      { id: 'go', t: '행궁 앞마당으로 간다', req: true, done: () => st.ph !== 'walk', at: () => st.ph === 'walk' ? yard : null, how: '노란 고리에 가만히 서기 — 두 신하가 마루에 있다', tag: '🏛 행궁 앞마당' },
      { id: 'br', t: '화로 곁 군사들의 수군거림', req: false, done: () => !!st.heard.br, gone: () => !st.heard.br && st.ph !== 'walk', at: () => st.ph === 'walk' ? [pads.br.x, pads.br.z] : null, how: '파란 고리에 가만히 서기', tag: '🔥 화로 곁', can: () => st.ph === 'walk' },
      { id: 'gr', t: '곳간 — 남은 쌀', req: false, done: () => !!st.heard.gr, gone: () => !st.heard.gr && st.ph !== 'walk', at: () => st.ph === 'walk' ? gran : null, how: '파란 고리에 가만히 서기', tag: '🍚 곳간', can: () => st.ph === 'walk' },
      { id: 'talk', t: '두 신하의 말을 듣고 고른다', req: true, done: () => st.chose, at: () => st.ph === 'talk' ? yard : null, how: '김상헌과 최명길', tag: '⚖ 두 목소리', wait: st.ph === 'walk' || st.ph === 'talk' }];
    const k = S.tags.d25;
    if (k === 'letter') L.push(
      { id: 'gather', t: '흩어진 편지 조각을 줍는다', req: true, done: () => ['gathered', 'puzzle', 'outro', 'end'].includes(st.ph), at: () => { if (st.ph !== 'gather') return null; const q = pcs.filter((p) => !p.got && !p.lost).sort((a, b) => Math.hypot(a.x - S.px, a.z - S.pz) - Math.hypot(b.x - S.px, b.z - S.pz))[0]; return q ? [q.x, q.z] : null; }, how: '하얀 조각 곁 고리에 가만히 서기 — 주황 고리는 바람에 멀리 날아간 것', tag: '📜 편지 조각', n: () => [st.got, 8], wait: st.ph === 'tear' },
      { id: 'puzzle', t: '찢어진 편지를 맞춘다', req: true, done: () => ['outro', 'end'].includes(st.ph), at: () => st.ph === 'puzzle' ? [S.px, S.pz] : null, how: '조각을 누르고 → 맞는 빈자리를 누른다', tag: '🧩 조각 맞추기', n: () => [st.placed, st.got], wait: st.ph !== 'puzzle' });
    if (k === 'kim') L.push({ id: 'walls', t: '성벽 네 쪽에 「끝까지 싸운다」를 알린다', req: true, done: () => ['outro', 'end'].includes(st.ph), at: () => { if (st.ph !== 'walls') return null; const w = wallPts.filter((q) => !st.sides[q.k]).sort((a, b) => Math.hypot(a.x - S.px, a.z - S.pz) - Math.hypot(b.x - S.px, b.z - S.pz))[0]; return w ? [w.x, w.z] : null; }, how: '네 문 안쪽 노란 고리에 가만히 서기 — 새벽 전에', tag: () => '🚩 성벽', n: () => [wallPts.filter((q) => st.sides[q.k]).length, 4] });
    if (k === 'none') L.push({ id: 'vigil', t: '화로 곁에서 밤을 보낸다', req: true, done: () => ['outro', 'end'].includes(st.ph), at: () => st.ph === 'vigil0' ? brz : null, how: '화로 곁 노란 고리에 가만히 서기', tag: '🔥 화로' });
    L.push({ id: 'dawn', t: '새벽을 맞는다', req: true, done: () => st.done, at: () => null, how: '', tag: '', wait: true });
    return L; };
  ch.job = () => {
    if (st.ph === 'walk') {
      if (near('yard', 2.8)) return { key: 'yard', label: '🏛 마루 앞에 선다', need: 0.6, fn: arrive };
      if (!st.heard.br && near('br', 2.4)) return { key: 'br', label: '🔥 군사들 곁에 선다', need: 1.2, fn: () => { st.heard.br = 1; ppl.talk(brSol[0], '대감들은 싸우자고만 하신다던데…', 3); later(3, () => ppl.talk(brSol[1], '쉿 — 전하시다!', 2.4)); later(5.2, () => ppl.talk(brSol[2], '전하, 저희는 전하만 따르겠습니다.', 3)); val('mor', 3, '임금이 화로 곁에 왔다'); } };
      if (!st.heard.gr && near('gr', 2.4)) return { key: 'gr', label: '🍚 곳간지기의 말을 듣는다', need: 1.2, fn: () => { st.heard.gr = 1; ppl.talk(granK, `전하, 쌀은 앞으로 ${Math.round(S.v.rice)}날 치뿐입니다. 죽을 더 묽게 쑤고 있습니다.`, 4); val('folk', 2, '곳간을 살폈다'); } };
      return null; }
    if (st.ph === 'gather') { for (const q of pcs) if (!q.got && !q.lost && Math.hypot(S.px - q.x, S.pz - q.z) < 2) return { key: 'p' + q.i, label: '📜 조각을 줍는다', need: 0.4, fn: () => grab(q) }; return null; }
    if (st.ph === 'walls') { for (const w of wallPts) if (!st.sides[w.k] && near('w_' + w.k, 2.6)) return { key: 'w' + w.k, label: `🚩 ${w.name} 쪽 군사들에게 알린다`, need: 1, fn: () => tellSide(w) }; return null; }
    if (st.ph === 'vigil0' && near('vig', 2.6)) return { key: 'vig', label: '🔥 화로 곁에 앉는다', need: 1, fn: vigil };
    return null; };

  function gauge(on) { const g = document.getElementById('gauge'); if (g) { g.style.display = on ? 'block' : 'none'; if (!on) g.className = 'gauge'; } }
  ch.update = (dt) => {
    st.t += dt; const sp = 1;
    nae.tx = S.px + 1.4; nae.tz = S.pz + 1.4; lamp.position.set(nae.x, H(nae.x, nae.z) + 2.6, nae.z);
    candL.intensity = 8 + Math.sin(S.t * 13) * 1.2 + Math.sin(S.t * 7.3) * 0.8;
    for (const q of pcs) { if (q.got || q.lost) continue; q.k += dt; const y = H(q.x, q.z) + 0.35 + Math.sin(q.k * 3 + q.i) * 0.12; q.m.position.set(q.x, y, q.z); q.m.rotation.set(Math.sin(q.k * 2.2 + q.i) * 0.6 - 1.2, q.k * 1.4 + q.i, Math.cos(q.k * 1.7) * 0.4); }
    if (st.ph === 'gather') { const left = Math.max(0, GATHER - st.t), g = document.getElementById('gauge');
      if (st.t > 38 && !st.gust) { st.gust = true; SFX.bad(); say('바람이 분다! 조각 하나가 더 멀리 날아간다', 'gust', 2.6); const q = pcs.filter((p) => !p.got && !p.lost).sort((a, b) => Math.hypot(b.x - S.px, b.z - S.pz) - Math.hypot(a.x - S.px, a.z - S.pz))[0]; if (q) { const nx = q.x + 7, nz = q.z - 3; if (okSpot(nx, nz)) { q.x = nx; q.z = nz; pads['p' + q.i].m.position.set(nx, pads['p' + q.i].m.position.y, nz); pads['p' + q.i].x = nx; pads['p' + q.i].z = nz; q.g.position.set(nx, H(nx, nz) + 0.5, nz); } } }
      if (g) { g.querySelector('.lt').textContent = `🌬 바람이 다 날려 보내기 전에 ${Math.ceil(left)}초 · 주운 조각 ${st.got}/8`; g.querySelector('i').style.width = (left / GATHER) * 100 + '%'; g.querySelector('.fl').textContent = '하얀 조각 곁에 서면 줍는다'; g.className = 'gauge' + (left < 15 ? ' hot' : ''); }
      S.tension = left < 15 ? 0.5 : 0.15;
      if (left <= 0) { for (const q of pcs) if (!q.got && !q.lost) { q.lost = true; st.lost++; scene.remove(q.m); q.g.visible = false; pads['p' + q.i].m.visible = false; } gatherDone(); } }
    if (st.ph === 'walls') { const left = Math.max(0, WALLS - st.t), g = document.getElementById('gauge'), n = wallPts.filter((q) => st.sides[q.k]).length;
      if (g) { g.querySelector('.lt').textContent = `🌙 새벽까지 ${Math.ceil(left)}초 · 알린 쪽 ${n}/4`; g.querySelector('i').style.width = (left / WALLS) * 100 + '%'; g.querySelector('.fl').textContent = '네 문 안쪽 — 군사들이 기다린다'; g.className = 'gauge' + (left < 25 ? ' hot' : ''); }
      if (left <= 0) wallsDone(); }
    if (st.ph !== 'gather') S.tension = 0;
    pads.yard.m.visible = st.ph === 'walk'; pads.br.m.visible = st.ph === 'walk' && !st.heard.br; pads.gr.m.visible = st.ph === 'walk' && !st.heard.gr; pads.vig.m.visible = st.ph === 'vigil0';
    for (const w of wallPts) pads['w_' + w.k].m.visible = st.ph === 'walls' && !st.sides[w.k];
    for (const q of pcs) pads['p' + q.i].m.visible = st.ph === 'gather' && !q.got && !q.lost;
    fire.level = st.ph === 'outro' && S.tags.d25 === 'none' ? Math.max(0.25, fire.level - dt * 0.08) : 0.8;
  };
  ch.cine = () => {
    if (st.ph === 'talk' && !st.chose) { const sw = st.t < 9.4 ? -1 : st.t < 18.4 ? 1 : 0; return { pos: [X + sw * 3.2, H(X, stageZ) + 2.4, stageZ + 7.5], look: [X + sw * 2.4, H(X, stageZ) + 1.6, stageZ + 0.2], fov: 40 }; }
    if (st.ph === 'tear') return { pos: [X + 4.5, H(X, stageZ) + 2.8, stageZ + 6.5], look: [X - 0.2, H(X, stageZ) + 1.1, stageZ + 0.8], fov: 42 };
    if (st.ph === 'outro' && S.tags.d25 === 'letter') return { pos: [X + 3.4, H(X, stageZ) + 2.2, stageZ + 6], look: [X + 0.6, H(X, stageZ) + 1.5, stageZ + 1.4], fov: 40 };
    return null; };
  ch.tags = (put) => {
    if (st.ph === 'walk') { put(kim.x, H(kim.x, kim.z) + 2.6, kim.z, '김상헌 · 「끝까지 싸워야 합니다」'); put(choi.x, H(choi.x, choi.z) + 2.6, choi.z, '최명길 · 「화친해야 백성이 삽니다」', 'good'); }
    if (st.ph === 'gather') for (const q of pcs) if (!q.got && !q.lost && Math.hypot(S.px - q.x, S.pz - q.z) < 60) put(q.x, H(q.x, q.z) + 1.6, q.z, '📜', q.i >= 5 ? 'hot' : 'good');
    if (st.ph === 'walls') for (const w of wallPts) if (!st.sides[w.k]) put(w.x, H(w.x, w.z) + 3, w.z, `🚩 ${w.name}`);
  };
  ch.mini = (g, k, MX, MZ) => {
    g.fillStyle = '#e8a020'; if (st.ph === 'walk') { g.beginPath(); g.arc(MX(yard[0]), MZ(yard[1]), 5, 0, 6.28); g.fill(); }
    if (st.ph === 'gather') for (const q of pcs) { if (q.got || q.lost) continue; g.fillStyle = q.i >= 5 ? '#e0602a' : '#f4ecd8'; g.beginPath(); g.arc(MX(q.x), MZ(q.z), 4, 0, 6.28); g.fill(); }
    if (st.ph === 'walls') for (const w of wallPts) { if (st.sides[w.k]) continue; g.fillStyle = '#e8a020'; g.beginPath(); g.arc(MX(w.x), MZ(w.z), 5, 0, 6.28); g.fill(); } };
  /* 채우기 3: 바람이 조각을 다 날리기 전에 · 새벽 전에 네 쪽에 알리기 */
  c.clock({ id: 'gather', total: GATHER, left: () => st.ph === 'gather' ? GATHER - st.t : null, ok: () => !st.lost, label: '🌬 바람이 다 날리기 전에',
    miss: '못 주운 조각 — 편지가 다 맞춰지지 않는다', who: '내관', hurry: '전하, 바람이 거세집니다 — 조각이 날아갑니다!', relief: '내관 「다 주웠습니다!」' });
  c.clock({ id: 'walls', total: WALLS, left: () => st.ph === 'walls' ? WALLS - st.t : null, ok: () => wallPts.every((q) => st.sides[q.k]), label: '🌙 새벽까지',
    miss: '못 알린 쪽 — 그 쪽 군사들은 임금의 말을 못 듣는다', who: '김상헌', hurry: '전하, 곧 새벽입니다 — 남은 쪽에도!', relief: '김상헌 「네 쪽이 다 들었습니다!」' });
  ch.timeK = () => st.ph === 'gather' ? Math.max(0, 1 - st.t / GATHER) : st.ph === 'walls' ? Math.max(0, 1 - st.t / WALLS) : 1;
  /* 몰이꾼 손잡이 */
  ch.bot = { pieces: () => pcs.map((q) => ({ i: q.i, x: q.x, z: q.z, got: q.got, lost: q.lost, placed: q.placed })), place: (i) => placePiece(i), walls: () => wallPts.map((w) => ({ k: w.k, x: w.x, z: w.z, done: !!st.sides[w.k] })), brz: () => [pads.vig.x, pads.vig.z] };

  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = false; gauge(false);
    const k = S.tags.d25, V = S.v, n = st.got, sides = S.tags.kimSides || 0;
    if (k === 'letter') { if (n >= 7) { val('folk', 4, '편지가 온전히 나갔다'); val('mor', 3, '적의 공격이 늦춰졌다'); } else if (n <= 4) val('mor', -2, '조각이 모자란 편지'); if (S.tags.puzzleHelp) val('folk', -1, '내관이 맞췄다', true); }
    if (k === 'kim' && sides >= 4) val('voice', 5, '네 쪽 군사들이 한목소리');
    const head = k === 'letter' ? (n >= 7 && !S.tags.puzzleHelp ? '찢어진 편지를 다시 붙였다' : n >= 5 ? '편지가 성 밖으로 나갔다' : '조각이 모자란 편지') : k === 'kim' ? (sides >= 4 ? '네 쪽 깃발이 다 섰다' : sides >= 2 ? '「끝까지 싸운다」' : '김상헌의 말을 따랐다') : '아무것도 정하지 않은 밤';
    const line = k === 'letter' ? `스무닷새째 — 최명길에게 화친의 편지를 쓰게 했다. 김상헌이 찢은 편지를 ${n}/8조각 주워 다시 붙였다.` : k === 'kim' ? `스무닷새째 — 김상헌의 말을 따라 「끝까지 싸운다」고 정했다. 성벽 ${sides}쪽을 직접 돌며 알렸다.` : '스무닷새째 — 두 신하의 말을 듣고도 아무것도 정하지 않았다. 하루가 그냥 갔다.';
    S.tags.diary = { ...(S.tags.diary || {}), d25: line };
    const marks = [{ t: ({ kim: '⚔ 김상헌의 말', letter: '📜 최명길의 편지', none: '🤐 답하지 않음' })[k], ok: k !== 'none' }];
    if (k === 'letter') marks.push({ t: `조각 ${n}/8`, ok: n >= 6 }, { t: S.tags.puzzleHelp ? '내관이 맞춤' : '손수 맞춤', ok: !S.tags.puzzleHelp });
    if (k === 'kim') marks.push({ t: `알린 쪽 ${sides}/4`, ok: sides >= 3 });
    marks.push({ t: '수군거림을 들었다', ok: !!st.heard.br });
    endChapter({ head, v0, t0, marks,
      lines: [ ...(st.heard.br ? ['화로 곁 군사들의 수군거림을 들었다.'] : []), '행궁 앞 마루 — 김상헌은 「끝까지 싸워야 합니다」, 최명길은 「백성이 살아야 나라도 있습니다」. 둘 다 울었다.',
        k === 'letter' ? `최명길이 밤새 쓴 편지를 김상헌이 찢었다. 바람에 흩어진 조각을 ${n}개 주워 맞췄다${n < 8 ? ` — 빈 곳은 최명길이 다시 써 넣었다` : ''}.` : k === 'kim' ? `네 문을 돌며 「끝까지 싸운다」를 알렸다 — ${sides}쪽은 임금이 직접${sides < 4 ? `, 나머지는 장수가 대신` : ''}.` : '아무것도 정하지 않았다. 화로 곁에서 밤이 갔다.'],
      quotes: k === 'letter' ? [['최명길', '찢는 사람도 있어야 하고, 주워 붙이는 사람도 있어야 합니다.'], ['김상헌', '……'], ['군사', '전하께서 항복하신다는 게 정말이야?']]
        : k === 'kim' ? [['김상헌', '전하, 성은 무너지지 않습니다!'], ['최명길', '……쌀이 앞으로 며칠인지 잊지 마십시오.'], ['군사', sides >= 3 ? '전하가 직접 오셨어!' : '대감들이 싸우자고 하신대.']]
        : [['김상헌', '전하, 오늘도 정하지 않으시면…'], ['최명길', '하루하루가 쌀입니다.']],
      morning: k === 'letter' ? '「편지가 성 밖으로 나갔다. 김상헌은 밥을 먹지 않는다.」' : k === 'kim' ? `「성벽 네 쪽에 「끝까지 싸운다」는 말이 돌았다. 쌀은 앞으로 ${Math.round(V.rice)}날.」` : `「아무것도 정하지 않은 채 날이 밝았다. 쌀은 앞으로 ${Math.round(V.rice)}날.」`,
      pass: [`⚖ 두 목소리 — ${k === 'kim' ? '「싸우자」 쪽으로' : k === 'letter' ? '「화친하자」 쪽으로' : '그대로'} · 스무아흐레째 청의 답장이 이 선택을 따라온다`],
      hist: '<b>진짜 역사는</b> — 청군이 남한산성을 포위하자 성안의 신하들은 의견이 나뉘었다. 김상헌을 비롯한 척화파는 나라가 망하는 것을 각오하고 끝까지 싸우자고 했고, 최명길을 비롯한 주화파는 백성을 살리고 나라를 지키기 위해 치욕을 견뎌야 한다고 맞섰다(사회 5-2 지도서).<br><small>김상헌이 편지를 찢고 최명길이 주워 붙였다는 것은 전해 오는 이야기다. 두 사람의 말 글귀 · 화로 곁 군사들 · 조각 맞추기 · 성벽을 돌며 알리기는 놀이로 꾸민 것이다.</small>' });
  }
  ch.dispose = () => { if (pz) { pz.remove(); pz = null; } gauge(false); S.frozen = false; ch.speedK = null; S.tension = 0; };
  return ch;
}
