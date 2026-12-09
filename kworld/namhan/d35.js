/* 남한산성 · 서른닷새째 「말을 잡다」(이야기 설계 다섯째 장 · 큰판셋 C-5 「35 · 기습과 달아나기」)
   시린 새벽 — 아침 보고(쌀 「앞으로 N날」 · 멀건 죽) → 마구간에서 말 울음(마부) · 골라서 곳간 · 남쪽 화톳불(멀건 죽) → 행궁 앞 회의 카드:
   말을 잡아 군사들을 먹인다 / 배급을 반으로 줄인다 / 성문을 열고 기습한다(장수들 「한 번은 싸워 봐야 합니다」).
   큰 장면이 고른 것마다 다르다 —
   기습: 임금은 북문 위에서 북을 울려 군사를 내보낸다(직접 싸우지 않는다) → 적 진영이 너무 조용하다 · 함정 → 양쪽 숲에서 기병(멀리서만) →
         「물러나라」 깃발 → 문 곁에 서서 문을 열어 둔다(뒤처진 사람이 작게 보인다) → 문이 닫히고 돌아온 사람을 센다 → 막동이가 없다 → 한참 뒤 두드리는 소리(기운이 높았으면).
         첫날 화약 수레를 끌고 왔으면 성벽 위 총포 연기가 돌아오는 길을 가린다.
   말: 마부가 말들에게 말로 작별(잡는 장면은 없다) → 부엌 가마솥에서 죽 동이를 들고 식기 전에 성벽 네 쪽으로(셋은 꼭).
   반: 밤 — 반 그릇을 받은 군사들을 찾아 성벽 네 쪽 불가를 돈다(셋은 꼭).
   넘기는 값: d35 · mak('ok' | 'hurt' | 'lost' | 'hurt2') · raidBack · noRide · half35 · diary. 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function d35(c) {
  const { S, THREE, scene, say, cmd, val, pad, pads, ppl, choose, SFX, GATES, PLACES, FIRES, SIDES, CAMPS, later, endChapter, H, fort, ART, art, glow, ringAt, setGates, WALL_H, avg, wallD } = c;
  const P = PLACES, G = GATES.N, clone = (v) => JSON.parse(JSON.stringify(v)), v0 = clone(S.v), t0 = clone(S.tags);
  const ch = { title: '말을 잡다', place: '마구간 · 북문 밖 비탈', when: '서른닷새째 · 시린 새벽', goal: '쌀이 바닥나 간다 — 마구간을 보고, 무엇으로 버틸지 정한다', len: 300, idle: '' };
  const st = { ph: 'dawn', heard: {}, pick: null, done: false, t: 0, mor0: 0, drum: false, trapT: -1, signal: -1, closeAt: 0, cap: 0, closed: false, back: 0, held: 0, inN: 0, farewell: false, carry: null, deliv: {}, vis: {}, graceT: -1, makRes: null, wave: 0, smokeT: 0, cineK: null, cineT: 0 };
  ch.st = st;
  const POW = (S.tags.carts || []).includes('powder');
  const DAWN = { sun: [0xffd6c0, 1.05], hemi: [0xd2dbec, 1.22, 0x6e7890], fog: [0xcdd2de, 80, 430], sky: [0x7f8fae, 0xead6cc, 0xffd0b0, [0.8, 0.12, 0.3], 0.6], clouds: [0xe8e4ec, 0.7], exp: 1.06, snow: [0.06, 0.5] };
  const GREY = { sun: [0xe8ecf6, 1.25], hemi: [0xd8e0ec, 1.28, 0x7a8698], fog: [0xc6cdd8, 110, 520], sky: [0x8a98aa, 0xd6dce4, 0xeeeee8, [-0.3, 0.45, 0.4], 0.15], clouds: [0xdfe4ea, 0.95], exp: 1.05, snow: [0.08, 0.4] };
  const DUSK = { sun: [0xffb890, 0.85], hemi: [0x9aa4c4, 1.05, 0x4a4e62], fog: [0x8e90aa, 60, 380], sky: [0x3a4870, 0xd89a80, 0xffa070, [-0.85, 0.1, 0.3], 0.7], clouds: [0x9a90a8, 0.6], exp: 1.14, snow: [0.04, 0.3] };
  const NIGHT = { sun: [0x7a8ab8, 0.4], hemi: [0x4a5678, 0.85, 0x242a3c], fog: [0x1c2232, 50, 380], sky: [0x080c18, 0x1e2640, 0x4a5880, [-0.3, 0.35, 0.6], 0.15], clouds: [0x2a3244, 0.5], exp: 1.32, snow: [0.1, 0.3] };
  c.setLight(DAWN);

  /* ───── 자리 ───── */
  const yard = [P.palace.x, P.palace.z + 21.5], stableP = [P.stable.x, P.stable.z - 6], granP = [P.granary.x, P.granary.z - 7.5];
  const inw = (f, d) => [f.x - Math.cos(f.ang) * d, f.z - Math.sin(f.ang) * d];
  const FS = FIRES.map((f) => ({ ...f, pd: inw(f, 2.6) })), fS = FS.find((f) => f.k === 's'), porrP = fS.pd;
  const K = [P.market.x + 6, P.market.z + 19], potP = [K[0] + 2.8, K[1] + 0.4];
  const dir = [Math.cos(G.ang), Math.sin(G.ang)], perp = [-dir[1], dir[0]], at = (d, p = 0) => [G.x + dir[0] * d + perp[0] * p, G.z + dir[1] * d + perp[1] * p];
  const drumP = at(-8, -3.6), flagP = at(-8, 3.6), gateP = at(-3.2, 0), gY = H(G.x, G.z), FAR = 54, projD = (x, z) => (x - G.x) * dir[0] + (z - G.z) * dir[1];
  S.px = P.granary.x - 8; S.pz = P.granary.z - 15; S.pdir2 = Math.atan2(stableP[0] - S.px, stableP[1] - S.pz); ch.yaw = S.pdir2 + Math.PI;
  pad('stable', stableP[0], stableP[1], 0xffcf4d, 2.4); pad('gr', granP[0], granP[1], 0x8ad0ff, 2.2); pad('porr', porrP[0], porrP[1], 0x8ad0ff, 2.2); pad('council', yard[0], yard[1], 0xffcf4d, 2.6);
  pad('drum', drumP[0], drumP[1], 0xffcf4d, 2.2); pad('flag', flagP[0], flagP[1], 0xff7a5a, 2.2); pad('gate', gateP[0], gateP[1], 0xffcf4d, 2.4); pad('pot', potP[0], potP[1], 0xffcf4d, 2.2);
  for (const f of FS) pad('d_' + f.k, f.pd[0], f.pd[1], 0xff9a4d, 2.3);

  /* ───── 소품 ───── */
  const M = (col, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, ...o });
  const cyl = (rt, rb, h, col, y = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 14), M(col)); m.position.y = y + h / 2; m.castShadow = true; return m; };
  const grp = (...ms) => { const g = new THREE.Group(); for (const m of ms) g.add(m); return g; };
  const potFb = () => { const g = grp(cyl(0.62, 0.48, 0.55, 0x2a2a2e, 0.42), cyl(0.66, 0.66, 0.06, 0x3a3a3e, 0.95)); for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.24, 7, 5), M(0x8a8680)); s.position.set(Math.cos(i * 1.26) * 0.62, 0.18, Math.sin(i * 1.26) * 0.62); g.add(s); } return g; };
  const pot = fort.put('nh_pot', K[0], K[1], 0.3, 1, potFb); if (pot) pot.visible = false;
  const potFire = { f: null };
  const drumFb = () => { const d = cyl(0.55, 0.55, 0.7, 0x9a3a2a); d.rotation.z = Math.PI / 2; d.position.set(0, 1.05, 0); const g = grp(d, cyl(0.06, 0.06, 0.8, 0x5a4030, 0), cyl(0.06, 0.06, 0.8, 0x5a4030, 0)); g.children[1].position.x = -0.3; g.children[2].position.x = 0.3; return g; };
  const ryIn = Math.atan2(-dir[0], -dir[1]);
  const drum = fort.put('nh_drum', drumP[0] - perp[0] * 1.6, drumP[1] - perp[1] * 1.6, ryIn, 1, drumFb);
  const flag = fort.put('nh_flag', flagP[0] + perp[0] * 1.5, flagP[1] + perp[1] * 1.5, ryIn + Math.PI / 2, 0.9, () => grp(cyl(0.06, 0.06, 5, 0x6a4a30), (() => { const f = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 0.05), M(0xc8402e)); f.position.set(0.8, 4.3, 0); return f; })()), { flag: 0xc8402e });
  if (drum) drum.visible = false; if (flag) flag.visible = false;
  /* 연기 · 김(부드러운 동그라미) */
  const puffTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); })();
  const puffs = [];
  function puff(x, y, z, s, col, op, life, rise = 2) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: col, transparent: true, opacity: op, depthWrite: false })); sp.position.set(x, y, z); sp.scale.set(s, s, 1); scene.add(sp); puffs.push({ sp, op, life, t: 0, s, rise }); return sp; }

  /* ───── 사람 ───── */
  const nae = ppl.cast('nae', S.px - 1.4, S.pz + 1.4, 0); nae.quiet = true; nae.speed = 5.6;
  const mabu = ppl.cast('mabu', P.stable.x + 2, P.stable.z - 4, Math.PI); mabu.look = 'me'; mabu.quiet = true;
  const granK = ppl.cast('mabu', P.granary.x + 2, P.granary.z - 8.5, Math.PI, { name: '곳간지기' }); granK.quiet = true; granK.look = 'me';
  const gen = ppl.cast('gen', yard[0] + 3.4, yard[1] - 3.6, 0); gen.look = 'me'; gen.quiet = true;
  const kim = ppl.cast('kim', yard[0] - 2.6, yard[1] - 4.1, 0), choi = ppl.cast('choi', yard[0] + 0.4, yard[1] - 4.6, 0); kim.look = choi.look = 'me'; kim.quiet = choi.quiet = true;
  /* 성벽 네 쪽 불가의 군사들(남쪽은 처음부터 — 멀건 죽) */
  const sideSol = FS.flatMap((f) => [[1.8, 1], [-1.6, 1.4], [0.4, -2]].map(([dx, dz], j) => { const ma = f.k === 'e' && j === 0 && S.tags.mak !== 'lost'; const p = ppl.cast(ma ? 'mak' : 'sol', f.x + dx, f.z + dz, Math.atan2(-dx, -dz), ma ? {} : { spear: false }); p.pose = 'shiver'; p.side = f.k; p.quiet = true; p.look = 'me'; p.m.visible = f.k === 's'; return p; }));
  const sideFire = {}; sideFire.s = c.makeFire(fS.x, fS.z, { s: 0.7, light: false }); sideFire.s.level = 0.35;
  /* 기습 무리: 열둘(삼백을 대신한다) + 막동이 */
  const RG = Array.from({ length: 12 }, (_, i) => { const row = i >> 1, sd = i % 2 ? 1 : -1, h0 = at(-12 - row * 1.8, sd * 1.3); const p = ppl.cast('sol', h0[0], h0[1], ryIn + Math.PI, { spear: true }); p.quiet = true; p.speed = 5.4; p.i = i; p.lat = (i - 5.5) * 1.5; p.m.visible = false; p.wp = null; p.wpi = 0; return p; });
  const mak = ppl.cast('mak', ...at(-23.5, 0), ryIn + Math.PI); mak.quiet = true; mak.speed = 5.4; mak.lat = 0.6; mak.m.visible = false; mak.wp = null; mak.wpi = 0;
  const RID = [];
  for (const sg of [-1, 1]) for (let j = 0; j < 4; j++) { const s0 = at(84 + j * 4, sg * (62 + j * 3)); const p = ppl.cast('run', s0[0], s0[1], 0, { shirt: 0x2a3348, pants: 0x1c2030, hat: 'scarf', name: '청 기병' }); p.quiet = true; p.pose = 'sit'; p.yAt = (x, z) => H(x, z) + 1.25; p.speed = 10; p.sg = sg; p.j = j; p.m.visible = false;
    const hs = ART.nh_horse ? art('nh_horse') : (() => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.4, 2.2), M(0x3a2a22)); b.position.y = 0.7; return grp(b); })(); hs.visible = false; scene.add(hs); p.horse = hs; RID.push(p); }
  const stretch = { g: null, a: null, b: null };

  ch.start = () => {
    S.frozen = true; SFX.gong();
    cmd('곳간지기', `전하, 쌀이 앞으로 ${Math.round(S.v.rice)}날 치뿐입니다. 오늘 아침 죽은 물처럼 멀겋습니다.`, 4.6);
    later(4.8, () => { SFX.hoof(); say('히히힝— 마구간에서 말 울음소리가 난다', 'neigh', 3); });
    later(7.4, () => { S.frozen = false; st.ph = 'walk'; say('마구간으로 — 곳간과 남쪽 불가도 들러 볼 수 있다', 'w0', 3.2); });
  };
  const toYard = () => { st.ph = 'toCouncil'; c.setLight(GREY); cmd('장수', '전하, 대신들과 장수들이 행궁 앞에서 기다립니다.', 3.4); };
  ch.assist = (lv) => {
    const P1 = { walk: '전하, 마구간이 저쪽입니다.', toCouncil: '전하, 행궁 앞마당으로 가시지요.', drum: '전하, 북 곁에 서시면 군사들이 나갑니다.', trap: '전하! 깃발로 물러나라 하셔야 합니다!', hold: '전하, 문 곁에 서 계시면 문을 열어 둡니다!', wait: '전하, 북문 앞에서 기다리시지요.', open: '전하, 문을 열어 주십시오!', toStable: '전하, 마부가 마구간에서 기다립니다.', pots: '전하, 가마솥에서 죽 동이를 드시지요.', walls: '전하, 불가의 군사들을 찾아가시지요.' };
    if (lv === 1) { cmd('내관', P1[st.ph] || '전하…', 3); return; }
    if (st.ph === 'walk') { S.px = stableP[0]; S.pz = stableP[1]; say('내관이 마구간으로 모셨다', 'as1', 2.4); seeStable(); return; }
    if (st.ph === 'toCouncil') { S.px = yard[0]; S.pz = yard[1] + 1; council(); return; }
    if (st.ph === 'drum') { S.tags.raidHelp = 1; say('장수가 대신 북을 울렸다', 'as2', 2.6); beatDrum(); return; }
    if (st.ph === 'trap') { signal(true); return; }
    if (st.ph === 'wait') { S.px = gateP[0]; S.pz = gateP[1]; afterWait(); return; }
    if (st.ph === 'open') { openForMak(); return; }
    if (st.ph === 'toStable') { S.px = stableP[0]; S.pz = stableP[1]; farewell(); return; }
    if (st.ph === 'pots') { S.tags.potHelp = 1; let n = 0; for (const f of FS) if (!st.deliv[f.k] && Object.keys(st.deliv).length < 3) { st.deliv[f.k] = 1; val('mor', { [f.k]: 1 }, '군사들이 저희끼리 날랐다', true); n++; } st.carry = null; say('군사들이 저희끼리 죽 동이를 날랐다 — 조금 식었다', 'as3', 2.8); potsDone(); return; }
    if (st.ph === 'walls') { S.tags.halfHelp = 1; for (const f of FS) if (!st.vis[f.k] && Object.keys(st.vis).length < 3) { st.vis[f.k] = 1; val('mor', { [f.k]: 1 }, '장수가 대신 돌았다', true); } say('장수가 대신 성벽을 돌았다', 'as4', 2.6); wallsDone(); }
  };

  /* ───── 아침: 마구간 · 곳간 · 남쪽 불가 ───── */
  function seeStable() { if (st.ph !== 'walk') return; st.ph = 'stable'; S.frozen = true; S.tags.heardMabu = 1; SFX.hoof();
    ppl.talk(mabu, '전하, 말은 이제 네 마리뿐입니다. 꼴은 오늘로 끝입니다.', 3.6);
    later(3.8, () => ppl.talk(mabu, '이 녀석들도 배가 고파 밤새 웁니다…', 3));
    later(7, () => { S.frozen = false; toYard(); }); }
  function council() { if (st.ph !== 'toCouncil') return; st.ph = 'council'; S.frozen = true; SFX.gong();
    later(0.4, () => ppl.talk(gen, `쌀이 ${Math.round(S.v.rice)}날 치입니다. 무엇이든 정하셔야 합니다.`, 3.4));
    later(4, () => ppl.talk(kim, '한 번은 싸워 봐야 합니다! 북문 밖 진영을 치면 길이 열립니다.', 3.8));
    later(8, () => ppl.talk(choi, '말을 잡으면 며칠은 버팁니다. 군사를 잃으면 되돌릴 수 없습니다.', 3.8));
    later(12, () => ppl.talk(gen, '장수들 모두 한 번은 싸워 봐야 한다고 합니다.', 3.2));
    later(15.4, card35); }
  function card35() { choose('쌀이 바닥나 간다 — 무엇으로 버틸까?', [
      { ic: '🐴', t: '말을 잡아 군사들을 먹인다', s: '마구간의 말 네 마리', gain: '쌀 +4날 · 군사들 기운 +', loss: '다시는 말을 타고 나가 싸울 수 없다', fn: () => pick35('horse') },
      { ic: '🥣', t: '배급을 반으로 줄인다', s: '임금의 수라도 반으로', gain: '쌀 +3날', loss: '군사들 기운이 크게 떨어진다 · 백성 마음 −', fn: () => pick35('half') },
      { ic: '⚔', t: '성문을 열고 기습한다', s: '장수들 「한 번은 싸워 봐야 합니다」', gain: '「싸우자」 쪽이 힘을 얻는다 · 한 번은 이겨 볼 수도', loss: '나간 군사가 돌아오지 못할 수 있다', fn: () => pick35('raid') }],
      `쌀 앞으로 ${Math.round(S.v.rice)}날 · 군사들 ${Math.round(avg(S.v.mor))} · ${POW ? '첫날 끌고 온 화약이 있다' : '화약은 없다'}`, { timer: 30, miss: '정하지 못하면 대신들이 「말을 잡자」로 정한다', onTimeout: () => pick35('horse') }); }
  function pick35(k) { st.pick = k; S.tags.d35 = k; st.mor0 = avg(S.v.mor);
    if (k !== 'raid' && !S.tags.mak) S.tags.mak = 'ok';
    if (k === 'horse') { val('rice', 4, '말을 잡았다'); val('mor', 2, '고깃국 냄새'); val('voice', -5, '다시는 말을 타고 나가지 않는다'); S.tags.noRide = 1; ppl.talk(choi, '…마부에게는 제가 말하겠습니다.', 3); ppl.talk(kim, '……', 2.4);
      later(3.4, () => { S.frozen = false; st.ph = 'toStable'; c.setLight(DUSK); say('마구간으로 — 마부가 말들과 작별한다', 'h0', 3); }); }
    if (k === 'half') { val('rice', 3, '배급을 반으로'); val('mor', -8, '죽이 반 그릇'); val('folk', -4, '백성 몫도 반'); S.tags.half35 = 1; ppl.talk(gen, '…군사들에게 그리 전하겠습니다.', 3); ppl.talk(kim, '전하의 수라까지요?', 2.6);
      later(3.6, startWalls); }
    if (k === 'raid') { val('voice', 15, '한 번은 싸워 본다'); val('mor', 2, '장수들이 기뻐한다'); ppl.talk(gen, '북문을 열 준비를 하겠습니다! 전하께서는 문 위에서 북을 울려 주십시오.', 3.8); ppl.talk(choi, '전하…!', 2.4);
      later(4, startRaid); } }

  /* ───── 기습: 북문 ─────
     북문 밖 비탈의 나무를 이 날만 감춘다(멀리 내려가는 무리와 기병이 숲에 가리지 않게) — dispose 에서 되돌린다 */
  const hidT = [];
  function clearSlope() { const m4 = new THREE.Matrix4(), v = new THREE.Vector3();
    scene.traverse((o) => { if (!o.isBatchedMesh) return; const n = o.instanceCount || 0; for (let id = 0; id < n; id++) { try { if (!o.getVisibleAt(id)) continue; o.getMatrixAt(id, m4); } catch (e) { continue; } v.setFromMatrixPosition(m4); const d = projD(v.x, v.z), l = (v.x - G.x) * perp[0] + (v.z - G.z) * perp[1];
      if (d > 6 && d < 125 && Math.abs(l) < 12 + d * 0.45 && wallD(v.x, v.z) > 5) { o.setVisibleAt(id, false); hidT.push([o, id]); } } }); }
  function startRaid() { st.ph = 'gateGo'; try { clearSlope(); } catch (e) { console.warn('slope', e); } S.frozen = true; st.cineK = 'gate'; st.cineT = S.cht;
    later(1.6, () => { S.px = drumP[0] - dir[0] * 2.5; S.pz = drumP[1] - dir[1] * 2.5; nae.x = S.px - 1.4; nae.z = S.pz; S.pdir2 = Math.atan2(dir[0], dir[1]); S.yaw = S.yawT = Math.atan2(-dir[0], -dir[1]); S.zoom = 1.45;
      for (const p of [...RG, mak]) p.m.visible = true; if (drum) drum.visible = true; if (flag) flag.visible = true; gen.x = gateP[0] + perp[0] * 3; gen.z = gateP[1] + perp[1] * 3; gen.tx = gen.x; gen.tz = gen.z; });
    later(3, () => { st.cineK = null; S.frozen = false; st.ph = 'drum'; cmd('장수', '북문 군사 삼백, 모두 모였습니다! 전하, 북을!', 3.2); say('북 곁 노란 고리에 서서 — 북을 울린다', 'dr0', 3); }); }
  function beatDrum() { if (st.ph !== 'drum') return; st.ph = 'march'; st.drum = true; S.frozen = true; for (let i = 0; i < 4; i++) later(i * 0.5, () => SFX.drum(0.6));
    setGates({ N: true }); SFX.door(); st.cineK = 'march'; st.cineT = S.cht;
    for (const p of RG) { p.wp = [at(-2, p.lat * 0.2), at(12, p.lat * 0.4), at(FAR + (p.i % 3) * 2, p.lat)]; p.wpi = 0; p.speed = 5.6; }
    mak.wp = [at(-2, 0), at(12, 0.4), at(FAR + 10, 1)]; mak.wpi = 0; mak.speed = 5.6;
    later(1, () => ppl.talk(RG[3], '가자!', 1.8)); later(2.2, () => ppl.talk(mak, '전하, 다녀오겠습니다!', 2.6));
    later(11.5, () => { st.cineK = 'quiet'; st.cineT = S.cht; say('적 진영이 조용하다. …너무 조용하다.', 'q0', 3); ppl.talk(RG[6], '…아무도 없나?', 2.2); });
    later(14.6, trap); }
  function trap() { st.ph = 'trapC'; st.trapT = S.cht; st.cineK = 'trap'; st.cineT = S.cht; SFX.hoof(); later(0.6, () => SFX.hoof()); SFX.horn();
    for (const r of RID) { r.m.visible = true; r.horse.visible = true; const t = at(58 + r.j * 3, r.sg * (18 + r.j * 3)); r.tx = t[0]; r.tz = t[1]; r.speed = 10; }
    cmd('장수', '함정이다! 양쪽 숲에서 말 탄 군사가 쏟아집니다!', 3.4); later(1.2, () => ppl.talk(RG[2], '함정이다!', 2));
    later(3.6, () => { st.cineK = null; S.frozen = false; st.ph = 'trap'; say('물러나라 신호를 — 붉은 깃발 고리로!', 'tp0', 3); }); }
  function signal(auto) { if (st.ph !== 'trap') return; st.ph = 'hold'; st.signal = S.cht - st.trapT; st.wave = 3; SFX.horn(); later(0.4, () => SFX.drum(0.5));
    if (auto) { S.tags.raidHelp = 1; cmd('장수', '(장수가 대신 깃발을 흔든다) 물러나라— 늦었다, 뛰어라!', 3.2); } else cmd('장수', '물러나라! 성문으로 뛰어라!', 3);
    RG.forEach((p, k) => { p.ret = true; p.speed = 2.6 + p.i * 0.25 + (POW ? 0.3 : 0); p.wp = [at(12, p.lat * 0.3), at(0, p.lat * 0.1), at(-9 - (k % 6) * 1.5, (k % 2 ? 1 : -1) * 2.4)]; p.wpi = 0; });
    mak.ret = true; mak.speed = 2.1; mak.wp = [at(12, 0.3), at(0, 0), at(-6, 1.5)]; mak.wpi = 0;
    for (const r of RID) { const t = at(30 + r.j * 4, r.sg * (12 + r.j * 2)); r.tx = t[0]; r.tz = t[1]; r.speed = 2.4; }
    st.closeAt = st.trapT + 26 + (POW ? 4 : 0); st.cap = st.trapT + 34 + (POW ? 4 : 0); gauge(true);
    if (POW) later(1.5, () => { say('첫날 끌고 온 화약 — 성벽 위에서 총포가 울린다! 연기가 길을 가린다', 'pw', 3.4); });
    later(auto ? 0.6 : 1.4, () => say('성문으로! — 문 곁 고리에 서 있으면 문을 열어 둔다', 'hd0', 3.2)); }
  function closeGate() { if (st.closed) return; st.closed = true; st.ph = 'count'; gauge(false); setGates({ N: false }); SFX.door(); S.zoom = 1;
    const ins = RG.filter((p) => projD(p.x, p.z) < -2.5); st.back = ins.length; const fig = st.back / RG.length;
    const rb = Math.min(0.9, Math.round((0.3 + 0.6 * fig + (POW ? 0.05 : 0)) * 100) / 100); S.tags.raidBack = rb; st.N = Math.round(300 * rb / 10) * 10;
    for (const p of [...RG, mak]) if (projD(p.x, p.z) >= -2.5) { const d = projD(p.x, p.z), sg = p.lat >= 0 ? 1 : -1; p.wp = [at(d + 6, sg * 40)]; p.wpi = 0; p.speed = 4; p.lostOut = true; }
    later(3, () => { for (const p of [...RG, mak]) if (p.lostOut) p.m.visible = false; });
    later(3.5, () => { for (const r of RID) { const t = at(100, r.sg * 50); r.tx = t[0]; r.tz = t[1]; r.speed = 5; } });
    later(14, () => { for (const r of RID) { r.m.visible = false; r.horse.visible = false; } });
    val('mor', -Math.round(4 + (1 - rb) * 16), '북문 밖에서 군사를 잃었다'); val('folk', -2, '북문 밖 소식');
    ins.forEach((p, k) => { p.wp = [at(-8 - (k % 6) * 1.6, (k % 2 ? 1 : -1) * 2.6)]; p.wpi = 0; p.speed = 2; p.pose = 'stand'; });
    S.frozen = true; st.cineK = 'count'; st.cineT = S.cht; S.px = gateP[0] - dir[0] * 2; S.pz = gateP[1] - dir[1] * 2;
    later(1.6, () => cmd('장수', `문을 닫았다! …돌아온 군사 — 삼백 가운데 ${st.N}.`, 4));
    later(6, () => { ppl.talk(ins[0] || gen, '막동이…! 막동이가 없습니다!', 3.2); say('돌아온 얼굴들 사이에 막동이가 없다', 'mk0', 3); });
    later(10, () => { st.cineK = null; S.frozen = false; st.ph = 'wait'; c.setLight(DUSK); say('해가 진다 — 북문 앞에서 기다린다', 'wt0', 3); }); }
  let gateL = null;
  function afterWait() { if (st.ph !== 'wait') return; const up = st.mor0 >= 45; st.makRes = up ? 'hurt' : c.gentle ? 'hurt2' : 'lost'; S.tags.mak = st.makRes;
    c.setLight(NIGHT); const tq = at(-4, 3.4); fort.put(ART.nh_torch_post ? 'nh_torch_post' : 'nh_lantern_post', tq[0], tq[1], ryIn, 1, [0.2, 2.2, 0.2, 0x5a4030]); gateL = new THREE.PointLight(0xffb060, 16, 20, 1.5); gateL.position.set(tq[0], H(tq[0], tq[1]) + 2.6, tq[1]); scene.add(gateL); glow(scene, tq[0], H(tq[0], tq[1]) + 2.2, tq[1], 2.4, 0xffc080);
    if (st.makRes === 'lost') { st.ph = 'end'; S.frozen = true; say('밤이 깊도록 성문을 두드리는 소리는 없었다', 'ls0', 3.6); later(2.5, () => ppl.talk(gen, '…전하, 들어가 쉬시지요.', 2.8)); later(6, finish); return; }
    st.ph = 'knock'; S.frozen = true; SFX.knock(); later(1.2, () => SFX.knock()); later(0.4, () => cmd('군사', '똑, 똑… 누가 성문을 두드립니다!', 3));
    later(3, () => { S.frozen = false; st.ph = 'open'; say('문을 조금 연다 — 문 곁 노란 고리', 'op0', 3); }); }
  function openForMak() { if (st.ph !== 'open') return; st.ph = 'makIn'; S.frozen = true; setGates({ N: true }); SFX.door();
    const o = at(7, 0); if (st.makRes === 'hurt') { mak.x = o[0]; mak.z = o[1]; mak.m.visible = true; mak.lostOut = false; mak.wp = [at(-5, 1.6)]; mak.wpi = 0; mak.speed = 1.3; mak.pose = 'bent';
      later(4, () => ppl.talk(mak, '전하… 넘어진 동무를 일으키느라 늦었습니다. 다리를 조금 다쳤어요.', 4)); }
    else { const a = ppl.cast('sol', o[0] + perp[0] * 0.6, o[1] + perp[1] * 0.6, 0, { spear: false }), b = ppl.cast('sol', o[0] + dir[0] * 2.2, o[1] + dir[1] * 2.2, 0, { spear: false }); a.quiet = b.quiet = true; a.speed = b.speed = 1.3;
      const t1 = at(-5, 1.6), t2 = at(-2.8, 1.6); b.tx = t1[0]; b.tz = t1[1]; a.tx = t2[0]; a.tz = t2[1];
      const g = fort.put('nh_stretcher', o[0], o[1], ryIn, 1, () => { const pl = M(0x6a4a30), q = grp(); for (const s of [-0.3, 0.3]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 2.2), pl); m.position.set(s, 0.75, 0); q.add(m); } const cl = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.03, 1.7), M(0xd8ccb0)); cl.position.y = 0.76; q.add(cl); return q; });
      const lie = ppl.mk({ shirt: 0x8a7a5a, pants: 0x5e5446, hat: 'guard' }); lie.scale.setScalar(0.93); lie.rotation.set(-Math.PI / 2, 0, 0); lie.position.set(0, 0.95, 0.85); if (lie.userData.quilt) lie.userData.quilt.visible = true; if (g) g.add(lie);
      stretch.g = g; stretch.a = a; stretch.b = b;
      later(4.4, () => { ppl.talk(b, '막동이가 크게 다쳤습니다! 동무들이 들것에 실어 왔습니다.', 3.8); say('막동이는 크게 다쳤다 — 그래도 돌아왔다', 'h2', 3.4); }); }
    later(9, () => { setGates({ N: false }); SFX.door(); finish(); }); }

  /* ───── 말: 작별 → 죽 동이 ───── */
  function farewell() { if (st.ph !== 'toStable') return; st.ph = 'farewell'; S.frozen = true; st.farewell = true; SFX.hoof();
    later(0.5, () => ppl.talk(mabu, '청총아, 백설아, 누렁아, 얼룩아… 고맙다.', 3.6));
    later(4.4, () => ppl.talk(mabu, '너희 덕에 군사들이 오늘 밤 따뜻한 죽을 먹는다.', 3.6));
    later(8.4, () => ppl.talk(mabu, '다음엔 넓은 들판에서 마음껏 달려라…', 3.4));
    later(12.2, () => { S.frozen = false; st.ph = 'pots'; for (const h of fort.horses) if (h) h.visible = false; mabu.m.visible = false; startPots(); }); }
  function startPots() { if (pot) pot.visible = true; potFire.f = c.makeFire(K[0], K[1], { s: 0.8, light: true }); potFire.f.level = 0.7;
    for (const p of sideSol) p.m.visible = true; for (const f of FS) if (!sideFire[f.k]) { sideFire[f.k] = c.makeFire(f.x, f.z, { s: 0.7, light: f.k !== 's' }); sideFire[f.k].level = 0.4; }
    cmd('부엌 아낙', '죽이 끓었습니다! 식기 전에 성벽으로 날라 주세요!', 3.4); say('가마솥에서 죽 동이를 들고 — 식기 전에 성벽 네 쪽으로(셋은 꼭)', 'pt0', 3.6); }
  function takePot() { st.carry = { heat: 1 }; SFX.wood(); say('뜨거운 죽 한 동이 — 식기 전에!', 'tk' + Object.keys(st.deliv).length, 2); }
  function deliver(f) { const warm = st.carry && st.carry.heat > 0; st.carry = null; st.deliv[f.k] = warm ? 2 : 1; st.lastWarm = warm; SFX.good(); val('mor', { [f.k]: warm ? 3 : 1 }, warm ? '따뜻한 죽' : '식은 죽');
    const p = sideSol.find((q) => q.side === f.k && q.key === 'mak') || sideSol.find((q) => q.side === f.k); for (const q of sideSol) if (q.side === f.k) q.pose = 'stand';
    ppl.talk(p, p.key === 'mak' ? (warm ? '전하가 직접 들고 오셨어! 따뜻해요!' : '식었어도 맛있어요, 전하!') : warm ? '따뜻하다…! 고맙습니다, 전하!' : '식었지만… 고맙습니다.', 3);
    if (st.ph === 'grace' && nd() >= 4) { st.ph = 'end'; later(2.4, finish); } else if (nd() >= 3 && st.graceT < 0) potsDone(); }
  function potsDone() { if (Object.keys(st.deliv).length >= 4) { st.ph = 'end'; later(2.4, finish); return; } st.graceT = S.cht + 18; st.ph = 'grace'; say('세 쪽에 죽이 돌았다 — 남은 한 쪽에도 가져가면 좋다', 'gr0', 3); }
  /* ───── 반: 밤의 성벽 네 쪽 ───── */
  function startWalls() { S.frozen = false; st.ph = 'walls'; c.setLight(NIGHT); for (const p of sideSol) p.m.visible = true;
    for (const f of FS) { if (!sideFire[f.k]) sideFire[f.k] = c.makeFire(f.x, f.z, { s: 0.7, light: true }); sideFire[f.k].level = 0.45; }
    st.wT0 = S.cht;   /* 채우기 3 · 얼어붙는 밤: 네 쪽 불가가 하나씩 사그라든다(찾아가 앉으면 다시 일어난다) */
    say('밤 — 반 그릇을 받은 군사들을 찾아간다(셋은 꼭)', 'hw0', 3.4); }
  const HALF = { n: '반 그릇이라도 전하와 같이 먹으니 낫습니다.', e: '전하도 반 그릇 드신다면서요? 그럼 저도 참을래요.', s: '배가 고파 잠이 안 와요… 그래도 성은 지킵니다.', w: '서쪽은 바람이 셉니다. 곁에 앉아 주셔서 고맙습니다.' };
  function visit(f) { st.vis[f.k] = 1; SFX.page(); val('mor', { [f.k]: 3 }, '임금이 곁에 앉았다'); for (const q of sideSol) if (q.side === f.k) q.pose = 'sit';
    const p = sideSol.find((q) => q.side === f.k && q.key === 'mak') || sideSol.find((q) => q.side === f.k); ppl.talk(p, p.key === 'mak' ? HALF.e : f.k === 'e' ? '막동이 녀석도 참겠답니다. 저희도요.' : HALF[f.k], 3.4);
    if (st.ph === 'grace' && nv() >= 4) { st.ph = 'end'; later(3, finish); } else if (nv() >= 3 && st.graceT < 0) wallsDone(); }
  function wallsDone() { if (Object.keys(st.vis).length >= 4) { st.ph = 'end'; later(3, finish); return; } st.graceT = S.cht + 18; st.ph = 'grace'; say('세 쪽을 돌았다 — 남은 한 쪽에 가 보거나, 기다리면 밤이 끝난다', 'gw0', 3.2); }

  /* ───── 할 일 ───── */
  const near = (k, r = 2.6) => pads[k] && Math.hypot(S.px - pads[k].x, S.pz - pads[k].z) < r;
  const nearF = (f, r = 2.8) => Math.hypot(S.px - f.pd[0], S.pz - f.pd[1]) < r;
  const nd = () => Object.keys(st.deliv).length, nv = () => Object.keys(st.vis).length;
  const nextF = (m) => FS.filter((f) => !m[f.k]).sort((a, b) => Math.hypot(a.pd[0] - S.px, a.pd[1] - S.pz) - Math.hypot(b.pd[0] - S.px, b.pd[1] - S.pz))[0];
  const inside = () => RG.filter((p) => p.ret && projD(p.x, p.z) < -2.5).length;
  ch.tasks = () => {
    const ph = st.ph, L = [];
    const T = (id, t, req, done, atF, how, tag, o = {}) => { const a = atF(); L.push({ id, t, req, done, at: atF, how, tag, wait: !done() && !a, ...o }); };
    T('stable', '마구간 — 말 울음소리', true, () => !!S.tags.heardMabu, () => (ph === 'walk' ? stableP : null), '마구간 앞 노란 고리에 가만히 서기', '🐴 마구간');
    if (ph === 'walk' || ph === 'dawn') {
      L.push({ id: 'gr', t: '곳간 — 남은 쌀', req: false, done: () => !!st.heard.gr, at: () => (ph === 'walk' && !st.heard.gr ? granP : null), how: '파란 고리에 가만히 서기', tag: '🍚 곳간' });
      L.push({ id: 'porr', t: '남쪽 불가 — 멀건 아침 죽', req: false, done: () => !!st.heard.porr, at: () => (ph === 'walk' && !st.heard.porr ? porrP : null), how: '파란 고리에 가만히 서기', tag: '🥣 남쪽 불가' }); }
    T('council', '행궁 앞 회의 — 무엇으로 버틸까', true, () => !!st.pick, () => (ph === 'toCouncil' ? yard : null), '행궁 앞마당 노란 고리', '🏛 행궁 앞마당');
    if (st.pick === 'raid') {
      T('drum', '북문 위에서 북을 울린다', true, () => st.drum, () => (ph === 'drum' ? drumP : null), '북 곁 노란 고리에 가만히 서기 — 임금은 싸우지 않고 북으로 이끈다', '🥁 북');
      T('signal', '「물러나라!」 깃발을 흔든다', true, () => st.signal >= 0, () => (ph === 'trap' ? flagP : null), () => `붉은 고리 — 빨리 흔들수록 많이 돌아온다 · ${Math.max(0, Math.ceil(st.trapT + 12 - S.cht))}초 뒤엔 장수가 대신`, '🚩 물러나라!');
      T('hold', '문을 열어 두고 군사들을 맞는다', true, () => st.closed, () => (ph === 'hold' ? gateP : null), () => `문 곁 노란 고리에 서 있기 — 돌아온 군사 ${inside()}/${RG.length}`, () => `🚪 ${inside()}/${RG.length}`);
      T('wait', '북문 앞에서 기다린다', true, () => !!st.makRes, () => (ph === 'wait' ? gateP : null), '문 곁 노란 고리에 가만히 서기', '🕯 북문');
      if (st.makRes && st.makRes !== 'lost') T('open', '성문을 조금 연다', true, () => ph === 'makIn' || st.done, () => (ph === 'open' ? gateP : null), '문 곁 노란 고리에 가만히 서기', '🚪 문을 연다'); }
    if (st.pick === 'horse') {
      T('farewell', '마구간 — 마부와 말들의 작별', true, () => st.farewell, () => (ph === 'toStable' ? stableP : null), '마구간 앞 노란 고리', '🐴 마구간');
      const f = nextF(st.deliv);
      T('pots', '죽 동이를 성벽으로 — 식기 전에', true, () => nd() >= 3, () => (ph === 'pots' ? (st.carry ? f.pd : potP) : null), () => (st.carry ? `${f.name} 불가(주황 고리)로 — 식기까지 ${Math.ceil(st.carry.heat * 30)}초` : '가마솥 곁 노란 고리에서 한 동이 들기'), () => (st.carry ? `🥣 ${f.name}` : '🍲 가마솥'), { n: () => [nd(), 3] });
      if (ph === 'grace') { L.push({ id: 'p4', t: '남은 한 쪽에도 죽을', req: false, done: () => nd() >= 4, at: () => (ph === 'grace' && f ? (st.carry ? f.pd : potP) : null), how: st.carry ? '주황 고리로' : '가마솥에서 한 동이 더', tag: () => (st.carry ? `🥣 ${f.name}` : '🍲 가마솥') });
        T('night', '밤이 온다', true, () => st.done, () => null, '', ''); } }
    if (st.pick === 'half') {
      const f = nextF(st.vis);
      T('walls', '반 그릇 받은 군사들을 찾아간다', true, () => nv() >= 3, () => (ph === 'walls' && f ? f.pd : null), () => `${f ? f.name : ''} 불가 주황 고리에 가만히 서기`, () => `🔥 ${f ? f.name : ''}`, { n: () => [nv(), 3] });
      if (ph === 'grace') { L.push({ id: 'w4', t: '남은 한 쪽 불가', req: false, done: () => nv() >= 4, at: () => (ph === 'grace' && f ? f.pd : null), how: '주황 고리에 가만히 서기', tag: () => `🔥 ${f ? f.name : ''}` });
        T('night', '밤이 깊어 간다', true, () => st.done, () => null, '', ''); } }
    if (!st.pick && ph !== 'walk' && ph !== 'dawn' && ph !== 'toCouncil') T('wait0', '회의', true, () => !!st.pick, () => null, '', '');
    return L; };
  ch.job = () => {
    const ph = st.ph;
    if (ph === 'walk') {
      if (near('stable')) return { key: 'st', label: '🐴 마부 곁에 선다', need: 0.8, fn: seeStable };
      if (!st.heard.gr && near('gr', 2.4)) return { key: 'gr', label: '🍚 곳간지기의 말을 듣는다', need: 1, fn: () => { st.heard.gr = 1; ppl.talk(granK, `쌀가마가 이것뿐입니다. 앞으로 ${Math.round(S.v.rice)}날 — 아껴도 열흘을 넘기 어렵습니다.`, 4); val('folk', 1, '곳간을 살폈다'); } };
      if (!st.heard.porr && near('porr', 2.4)) return { key: 'po', label: '🥣 군사들 곁에 선다', need: 1, fn: () => { st.heard.porr = 1; const s = sideSol.filter((q) => q.side === 's'); ppl.talk(s[0], '죽이 물 같아요… 숟가락이 비칩니다.', 3); later(3.2, () => ppl.talk(s[1], '말 울음소리가 여기까지 들려요.', 2.8)); val('mor', { s: 1 }, '임금이 들렀다'); } };
      return null; }
    if (ph === 'toCouncil' && near('council', 2.8)) return { key: 'cc', label: '🏛 회의를 연다', need: 0.6, fn: council };
    if (ph === 'drum' && near('drum', 2.4)) return { key: 'dr', label: '🥁 북을 울린다 — 군사들이 나간다', need: 1.2, fn: beatDrum };
    if (ph === 'trap' && near('flag', 2.4)) return { key: 'fl', label: '🚩 「물러나라!」', need: 0.6, fn: () => signal(false) };
    if (ph === 'wait' && near('gate', 2.6)) return { key: 'wt', label: '🕯 문 앞에서 기다린다', need: 3, fn: afterWait };
    if (ph === 'open' && near('gate', 2.6)) return { key: 'op', label: '🚪 문을 조금 연다', need: 0.8, fn: openForMak };
    if (ph === 'toStable' && near('stable')) return { key: 'fw', label: '🐴 마부 곁에 선다', need: 0.8, fn: farewell };
    if (ph === 'pots' || (ph === 'grace' && st.pick === 'horse')) {
      if (!st.carry && near('pot', 2.4)) return { key: 'tp' + nd(), label: '🍲 죽 한 동이를 든다', need: 0.8, fn: takePot };
      if (st.carry) for (const f of FS) if (!st.deliv[f.k] && nearF(f)) return { key: 'dv' + f.k, label: `🥣 ${f.name} 군사들에게 내려놓는다`, need: 0.6, fn: () => deliver(f) };
      return null; }
    if (ph === 'walls' || (ph === 'grace' && st.pick === 'half')) { for (const f of FS) if (!st.vis[f.k] && nearF(f)) return { key: 'vs' + f.k, label: '🔥 군사들 곁에 앉는다', need: 1.2, fn: () => visit(f) }; return null; }
    return null; };
  ch.block = (x, z) => (st.pick === 'raid' && wallD(x, z) > -1.6);

  function gauge(on) { const g = document.getElementById('gauge'); if (g) { g.style.display = on ? 'block' : 'none'; if (!on) g.className = 'gauge'; } }
  function steer(p) { if (!p.wp || p.wpi >= p.wp.length) return; const w = p.wp[p.wpi]; p.tx = w[0]; p.tz = w[1]; if (Math.hypot(p.x - w[0], p.z - w[1]) < 0.7) p.wpi++; }
  ch.update = (dt) => {
    st.t += dt; const ph = st.ph;
    if (!(st.pick === 'raid' && ph !== 'council')) { nae.tx = S.px + 1.4; nae.tz = S.pz + 1.4; } else { nae.tx = S.px - 1.6; nae.tz = S.pz - 1.2; }
    for (const p of RG) steer(p); steer(mak);
    for (const r of RID) { r.horse.position.set(r.x, H(r.x, r.z), r.z); r.horse.rotation.y = r.ry; }
    if (stretch.g) { const a = stretch.a, b = stretch.b; stretch.g.position.set((a.x + b.x) / 2, H((a.x + b.x) / 2, (a.z + b.z) / 2), (a.z + b.z) / 2); stretch.g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); }
    if (flag) flag.rotation.z = st.wave > 0 ? Math.sin(S.t * 9) * 0.35 : 0; if (st.wave > 0) st.wave -= dt;
    for (let i = puffs.length - 1; i >= 0; i--) { const q = puffs[i]; q.t += dt; const k = q.t / q.life; q.sp.position.y += dt * q.rise; const s = q.s * (1 + k * 1.6); q.sp.scale.set(s, s, 1); q.sp.material.opacity = q.op * (1 - k); if (k >= 1) { scene.remove(q.sp); puffs.splice(i, 1); } }
    if (pot && pot.visible && Math.floor(S.t * 3) !== Math.floor((S.t - dt) * 3)) puff(K[0] + (Math.random() - 0.5) * 0.5, H(K[0], K[1]) + 1.3, K[1] + (Math.random() - 0.5) * 0.5, 0.9, 0xffffff, 0.5, 2.4, 1.2);
    if (st.carry && Math.floor(S.t * 2) !== Math.floor((S.t - dt) * 2) && st.carry.heat > 0) puff(S.px, H(S.px, S.pz) + 2.4, S.pz, 0.5, 0xffffff, 0.45 * st.carry.heat, 1.6, 1);
    if (st.carry) st.carry.heat = Math.max(0, st.carry.heat - dt / 30);
    if (ph === 'hold') {
      const onPad = near('gate', 2.4), n = inside(); if (onPad) { st.held += dt; st.closeAt = Math.min(st.cap, Math.max(st.closeAt, S.cht + 4)); }
      if (POW) { st.smokeT -= dt; if (st.smokeT <= 0) { st.smokeT = 2.4; for (const s of [-1, 1]) { const w = ringAt(G.ang + s * 0.045, 1.0); puff(w[0], H(w[0], w[1]) + WALL_H + 1, w[1], 4, 0xd8d4cc, 0.7, 5, 1.4); const o = at(18 + Math.random() * 14, s * (6 + Math.random() * 6)); puff(o[0], H(o[0], o[1]) + 2, o[1], 7, 0xcfcac4, 0.55, 6, 0.8); } SFX.thunk(); } }
      const left = Math.max(0, st.closeAt - S.cht), g = document.getElementById('gauge');
      if (g) { g.querySelector('.lt').textContent = `🚪 문을 열어 둔다 — 돌아온 군사 ${n}/${RG.length}`; g.querySelector('i').style.width = Math.min(100, left / (st.cap - st.trapT - st.signal) * 100) + '%'; g.querySelector('.fl').textContent = onPad ? '문 곁에 서 있다 — 군사들이 들어온다' : `문 곁 고리로! 비워 두면 ${Math.ceil(left)}초 뒤 문이 닫힌다`; g.className = 'gauge' + (onPad ? ' ok' : ' hot'); }
      S.tension = onPad ? 0.45 : 0.6;
      if (S.cht >= st.closeAt || (n >= RG.length && S.cht > st.trapT + st.signal + 3)) { S.tension = 0; closeGate(); } }
    else if (ph === 'trap') { S.tension = 0.6; if (S.cht > st.trapT + 12) signal(true); }
    else S.tension = 0;
    if (st.graceT > 0 && st.ph === 'grace' && S.cht > st.graceT && !st.carry) { st.ph = 'end'; finish(); }
    if (st.ph === 'grace' && st.carry && st.carry.heat <= 0 && S.cht > st.graceT) { st.carry = null; st.ph = 'end'; finish(); }
    const show = { stable: ph === 'walk' || ph === 'toStable', gr: ph === 'walk' && !st.heard.gr, porr: ph === 'walk' && !st.heard.porr, council: ph === 'toCouncil', drum: ph === 'drum', flag: ph === 'trap', gate: ph === 'hold' || ph === 'wait' || ph === 'open', pot: (ph === 'pots' || (ph === 'grace' && st.pick === 'horse')) && !st.carry };
    for (const k in show) pads[k].m.visible = show[k];
    if (st.pick === 'half' && st.wT0 != null) for (const [i, f] of FS.entries()) if (sideFire[f.k]) sideFire[f.k].level = st.vis[f.k] ? 0.9 : Math.max(0.02, 0.45 * (1 - (S.cht - st.wT0) / (70 + i * 14)));
    for (const f of FS) pads['d_' + f.k].m.visible = ((ph === 'pots' || ph === 'grace') && st.pick === 'horse' && st.carry && !st.deliv[f.k]) || ((ph === 'walls' || ph === 'grace') && st.pick === 'half' && !st.vis[f.k]);
  };
  /* 장면 카메라 */
  const campN = [...CAMPS].sort((a, b) => Math.hypot(a.x - G.x, a.z - G.z) - Math.hypot(b.x - G.x, b.z - G.z))[0];
  const cen = () => { let x = 0, z = 0, n = 0; for (const p of RG) if (p.m.visible) { x += p.x; z += p.z; n++; } return n ? [x / n, z / n] : at(20, 0); };
  ch.cine = () => {
    const K0 = st.cineK, top = gY + WALL_H;
    if (K0 === 'gate') { const p = at(-14, 8); return { pos: [p[0], top + 6, p[1]], look: [G.x, top - 1, G.z], fov: 50 }; }
    if (K0 === 'march') { const p = at(-18, 6), q = cen(); return { pos: [p[0], top + 15, p[1]], look: [q[0], H(q[0], q[1]) + 1, q[1]], fov: 48 }; }
    if (K0 === 'quiet') { const p = at(-14, 0), q = [(campN.x + at(FAR, 0)[0]) / 2, (campN.z + at(FAR, 0)[1]) / 2]; return { pos: [p[0], top + 16, p[1]], look: [q[0], H(q[0], q[1]) + 2, q[1]], fov: 52 }; }
    if (K0 === 'trap') { const p = at(-14, 0), q = at(56, 0); return { pos: [p[0], top + 18, p[1]], look: [q[0], H(q[0], q[1]) + 1, q[1]], fov: 64 }; }
    if (K0 === 'count') { const p = at(-20, 7), q = at(-8, 0); return { pos: [p[0], H(p[0], p[1]) + 4.5, p[1]], look: [q[0], H(q[0], q[1]) + 1.2, q[1]], fov: 50 }; }
    if (st.ph === 'council') return { pos: [yard[0] + 1.5, H(yard[0], yard[1]) + 3, yard[1] + 6.5], look: [yard[0], H(yard[0], yard[1]) + 1.4, yard[1] - 4], fov: 48 };
    if (st.ph === 'stable' || st.ph === 'farewell') { const p = [P.stable.x - 4, P.stable.z - 13]; return { pos: [p[0], H(p[0], p[1]) + 3.4, p[1]], look: [P.stable.x + 1, H(P.stable.x, P.stable.z) + 1.4, P.stable.z - 2], fov: 46 }; }
    if (st.ph === 'makIn') { const p = at(-12, -5), q = at(-1, 1); return { pos: [p[0], H(p[0], p[1]) + 3.6, p[1]], look: [q[0], H(q[0], q[1]) + 1, q[1]], fov: 48 }; }
    if (st.ph === 'knock' || (st.ph === 'end' && st.pick === 'raid')) { const p = at(-11, -4); return { pos: [p[0], H(p[0], p[1]) + 3.4, p[1]], look: [G.x, gY + 2, G.z], fov: 48 }; }
    return null; };
  ch.tags = (put) => {
    const ph = st.ph;
    if (ph === 'walk' || ph === 'dawn') put(P.stable.x, H(P.stable.x, P.stable.z) + 5, P.stable.z, '🐴 히히힝—', 'hot');
    if (st.pick === 'raid') {
      if (['march', 'quiet', 'trapC', 'trap', 'hold'].includes(ph)) { const q = cen(); put(q[0], H(q[0], q[1]) + 3.2, q[1], '⚔ 북문 군사 삼백'); }
      if (ph === 'march' || ph === 'quiet') put(campN.x, H(campN.x, campN.z) + 8, campN.z, '⛺ 청 진영 — 조용하다…', 'hot');
      if (['trapC', 'trap', 'hold'].includes(ph)) for (const sg of [-1, 1]) { const r = RID.find((q) => q.sg === sg && q.j === 1); if (r) put(r.x, H(r.x, r.z) + 3.4, r.z, '🐎 청 기병', 'hot'); }
      if (ph === 'hold') { const sl = [...RG, mak].filter((p) => p.ret && projD(p.x, p.z) > 2).sort((a, b) => projD(b.x, b.z) - projD(a.x, a.z))[0]; if (sl) put(sl.x, H(sl.x, sl.z) + 2.6, sl.z, '🏃 뒤처진 군사'); }
      if (ph === 'count') { const q = at(-8, 0); put(q[0], H(q[0], q[1]) + 2.8, q[1], `🛡 돌아온 군사 — 삼백 가운데 ${st.N}`, 'hot'); } }
    if (st.pick === 'horse' && (ph === 'pots' || ph === 'grace')) { for (const f of FS) put(f.x, H(f.x, f.z) + 3.6, f.z, st.deliv[f.k] ? `✅ ${f.name}${st.deliv[f.k] === 1 ? ' (식은 죽)' : ''}` : `🥣 ${f.name} — 기다린다`, st.deliv[f.k] ? 'good' : '');
      if (st.carry) { const h = Math.ceil(st.carry.heat * 5); put(S.px, H(S.px, S.pz) + 3.2, S.pz, h > 0 ? `🥣 따뜻한 죽 ${'▮'.repeat(h)}${'▯'.repeat(5 - h)}` : '🥣 식었다…', h <= 1 ? 'hot' : 'good'); } }
    if (st.pick === 'half' && (ph === 'walls' || ph === 'grace')) for (const f of FS) put(f.x, H(f.x, f.z) + 3.6, f.z, st.vis[f.k] ? `✅ ${f.name}` : `🥣 ${f.name} — 반 그릇`, st.vis[f.k] ? 'good' : '');
  };
  ch.mini = (g, k, MX, MZ) => { const dot = (p, col) => { g.fillStyle = col; g.beginPath(); g.arc(MX(p[0]), MZ(p[1]), 5, 0, 6.28); g.fill(); };
    if (st.ph === 'walk' || st.ph === 'toStable') dot(stableP, '#e8a020'); if (st.ph === 'toCouncil') dot(yard, '#e8a020');
    if (st.pick === 'raid') { dot(G.ix ? [G.ix, G.iz] : gateP, '#e8a020'); for (const r of RID) if (r.m.visible) dot([r.x, r.z], '#3a3a50'); }
    if (st.pick === 'horse' || st.pick === 'half') { const m = st.pick === 'horse' ? st.deliv : st.vis; for (const f of FS) dot([f.x, f.z], m[f.k] ? '#5ab05a' : '#f08a30'); if (st.pick === 'horse') dot(K, '#8a6440'); } };
  /* 채우기 3: 식기 전에 · 「물러나라」 깃발 · 문이 닫히기 전에 · 얼어붙는 밤의 네 쪽 불가 */
  c.clock({ id: 'heat', total: 30, left: () => st.carry && st.carry.heat > 0 ? st.carry.heat * 30 : null, ok: () => !!st.lastWarm, label: '🍲 죽이 식기 전에',
    miss: '식은 죽 — 그 쪽 군사들 기운이 덜 오른다', who: '부엌 아낙', hurry: '죽이 식어요 — 서두르세요!', relief: '군사 「따뜻하다…!」' });
  c.clock({ id: 'flag', total: 12, left: () => st.ph === 'trap' ? 12 - (S.cht - st.trapT) : null, ok: () => st.signal != null && st.signal < 11.9, label: '🚩 「물러나라」 깃발',
    miss: '깃발이 늦다 — 돌아오는 길이 멀어진다', who: '장수', hurry: '전하, 함정입니다! 깃발을!', relief: '장수 「물러난다 — 모두 문으로!」' });
  c.clock({ id: 'gate', total: 30, left: () => st.ph === 'hold' ? Math.min(30, st.closeAt - S.cht) : null, ok: () => inside() >= RG.length, label: '🚪 문이 닫히기 전에',
    miss: '문 밖에 남은 군사 — 군사들 기운이 더 크게 준다', who: '장수', hurry: '전하, 문을 더는 열어 둘 수 없습니다!', relief: '장수 「마지막 군사까지 들어왔습니다!」', after: '문은 닫혔다 — 뒤처진 사람은 한참 뒤에야 돌아온다.' });
  for (const [i, f] of FS.entries()) { const T = 70 + i * 14, lv = () => (st.wT0 != null ? Math.max(0, 1 - (S.cht - st.wT0) / T) : 0);
    c.clock({ id: 'side_' + f.k, total: T, left: () => (st.ph === 'walls' || st.ph === 'grace') && st.pick === 'half' && !st.vis[f.k] ? lv() * T : null, ok: () => !!st.vis[f.k], label: `🔥 ${f.name} 불가`,
      miss: `${f.name} 불가가 꺼졌다 — 그 쪽 군사들은 어둠 속에서 임금을 기다렸다`, who: '내관', hurry: `전하, ${f.name} 불가가 사그라듭니다.`, relief: `${f.name} 군사 「전하…! 불이 다시 일어납니다.」` }); }
  ch.bot = { via: () => [P.granary.x - 9, P.granary.z - 14], stable: () => stableP, gran: () => granP, porr: () => porrP, yard: () => yard, drum: () => drumP, flag: () => flagP, gate: () => gateP, pot: () => potP, carry: () => !!st.carry,
    nextDeliv: () => { const f = nextF(st.deliv); return f ? f.pd : null; }, nextVisit: () => { const f = nextF(st.vis); return f ? f.pd : null; }, inside: () => inside() };

  function finish() {
    if (st.done) return; st.done = true; st.ph = 'end'; S.frozen = false; S.tension = 0; gauge(false);
    const k = S.tags.d35, V = S.v, mk = S.tags.mak, rice = Math.round(V.rice);
    const head = k === 'raid' ? (mk === 'lost' ? '북문 밖 — 막동이가 돌아오지 못했다' : mk === 'hurt2' ? '북문 밖 — 막동이가 크게 다쳐 돌아왔다' : '북문 밖 — 다리를 절며 막동이가 돌아왔다') : k === 'horse' ? '말을 잡아 군사들을 먹였다' : '배급을 반으로 줄였다';
    const kn = { raid: '성문을 열고 기습했다', horse: '말을 잡아 군사들을 먹였다', half: '배급을 반으로 줄였다' }[k];
    const line = `서른닷새째 — 쌀이 앞으로 ${Math.round(v0.rice)}날. ${kn}.${k === 'raid' ? ` 삼백 가운데 ${st.N}이 돌아왔다. ${({ hurt: '막동이는 다리를 절며 돌아왔다', hurt2: '막동이는 크게 다쳐 들것에 실려 왔다', lost: '막동이는 돌아오지 못했다' })[mk] || ''}.` : k === 'horse' ? ` 죽 동이를 성벽 ${nd()}쪽에 날랐다.` : ` 밤에 성벽 ${nv()}쪽 불가를 돌았다.`}`;
    S.tags.diary = { ...(S.tags.diary || {}), d35: line };
    const marks = k === 'raid' ? [{ t: '북을 울렸다', ok: !S.tags.raidHelp }, { t: `「물러나라」 ${st.signal >= 0 ? Math.round(st.signal) + '초 만에' : ''}`, ok: st.signal >= 0 && st.signal < 8 }, { t: `돌아온 군사 ${st.N}/300`, ok: st.N >= 200 }, { t: mk === 'hurt' ? '막동이가 돌아왔다' : mk === 'hurt2' ? '막동이가 크게 다쳤다' : '막동이를 잃었다', ok: mk === 'hurt' }]
      : k === 'horse' ? [{ t: '마부의 작별을 들었다', ok: true }, { t: `죽 동이 ${nd()}/4`, ok: nd() >= 3 && !S.tags.potHelp }, { t: `따뜻하게 닿은 동이 ${Object.values(st.deliv).filter((v) => v === 2).length}`, ok: Object.values(st.deliv).filter((v) => v === 2).length >= 3 }]
        : [{ t: `불가를 돌았다 ${nv()}/4`, ok: nv() >= 3 && !S.tags.halfHelp }, { t: '임금도 반 그릇', ok: true }];
    if (S.tags.heardMabu) marks.push({ t: '말 울음소리를 들었다', ok: true });
    const lines = [`아침 보고 — 쌀이 앞으로 ${Math.round(v0.rice)}날. 죽이 물처럼 멀겋고, 마구간에서 말이 울었다.`];
    if (k === 'raid') lines.push(`장수들 말대로 북문을 열었다. 임금은 문 위에서 북을 울렸다. 적 진영은 너무 조용했다 — 함정이었다.`, `${st.signal >= 0 ? Math.round(st.signal) + '초 만에' : ''} 「물러나라」 ${S.tags.raidHelp ? '— 장수가 대신 깃발을 흔들었다' : '깃발을 흔들었다'}. ${st.held > 2 ? '임금이 문 곁에 서서 문을 열어 두었다.' : '문은 일찍 닫혔다.'} 삼백 가운데 ${st.N}이 돌아왔다. 나머지는 돌아오지 못했다.${POW ? ' 첫날 끌고 온 화약 — 성벽 위 총포 연기가 돌아오는 길을 가렸다.' : ''}`,
      mk === 'hurt' ? '해가 지고 성문을 두드리는 소리 — 막동이였다. 넘어진 동무를 일으키느라 늦었다. 다리를 절었다.' : mk === 'hurt2' ? '해가 지고 성문을 두드리는 소리 — 동무들이 크게 다친 막동이를 들것에 실어 왔다.' : '밤이 깊도록 성문을 두드리는 소리는 없었다. 막동이는 돌아오지 못했다.');
    if (k === 'horse') lines.push('마부가 말 네 마리에게 하나하나 이름을 불러 작별했다.', `가마솥 죽을 들고 성벽 ${nd()}쪽에 날랐다${S.tags.potHelp ? ' — 군사들이 저희끼리 나르기도 했다' : ''}. 쌀이 며칠 늘었다. 다시는 말을 타고 나가 싸울 수 없다.`);
    if (k === 'half') lines.push('임금의 수라까지 반으로 줄였다. 군사들 기운이 크게 떨어졌다.', `밤에 성벽 ${nv()}쪽 불가를 돌며 반 그릇을 받은 군사들 곁에 앉았다${S.tags.halfHelp ? ' — 장수가 대신 돌기도 했다' : ''}.`);
    endChapter({ head, v0, t0, marks, lines,
      quotes: [['마부', k === 'horse' ? '청총아, 백설아… 고맙다.' : '이 녀석들 꼴이 오늘로 끝입니다.'], ['김상헌', k === 'raid' ? '한 번은 싸웠습니다. 부끄럽지 않습니다.' : k === 'horse' ? '…이제 말을 타고 나갈 길도 없습니다.' : '전하의 수라까지 줄이시다니…'], ['최명길', k === 'raid' ? '군사는 쌀보다 되찾기 어렵습니다.' : k === 'horse' ? '며칠을 벌었습니다. 그 며칠이 길이 될지도 모릅니다.' : '날수는 늘었지만, 마음은 줄었습니다.'],
        ['막동이', k === 'raid' ? (mk === 'lost' ? '(빈자리)' : mk === 'hurt2' ? '…전하… 돌아왔어요…' : '다리는 나을 거예요. 전하가 문을 열어 두셨잖아요.') : k === 'horse' ? '전하가 직접 죽을 들고 오셨어요!' : '반 그릇이라도 참을래요.']],
      morning: k === 'raid' ? '「북문 밖에서 군사를 많이 잃었다. 장수들이 더는 나가자고 하지 않는다.」' : k === 'horse' ? `「말 네 마리로 쑨 죽이 성벽에 돌았다. 마구간이 텅 비었다. 쌀은 앞으로 ${rice}날.」` : `「죽이 반 그릇이 되었다. 군사들 얼굴이 하얗다. 그래도 쌀은 앞으로 ${rice}날.」`,
      pass: [`⚖ 두 목소리 — ${V.voice > 15 ? '「싸우자」 쪽' : V.voice < -15 ? '「화친하자」 쪽' : '가운데'}`, k === 'raid' ? `🧒 막동이 — ${({ hurt: '다리를 다쳤다', hurt2: '크게 다쳤다', lost: '돌아오지 못했다' })[mk]} · 끝 화면 「함께 성문을 나선 사람」에 남는다` : '🧒 막동이 — 동쪽 성벽에 그대로 있다', k === 'raid' ? '⚔ 병사 판 서른닷새째 — 막동이가 북문 밖으로 나간다' : k === 'horse' ? '🐴 말이 없다 — 다시는 말을 타고 나가 싸울 수 없다' : '🥣 백성 판 서른닷새째 — 분이네 배급이 반으로 준다'],
      hist: '<b>진짜 역사는</b> — 남한산성 안은 식량과 땔감, 무기가 모자랐고, 추위와 배고픔에 포위를 뚫을 가능성도 점점 사라졌다(사회 5-2 지도서 198쪽).<br><small>말을 잡는 일 · 배급을 반으로 줄이는 일 · 북문 밖 기습과 함정 · 군사 삼백 · 돌아온 숫자 · 마부의 작별 · 막동이는 놀이로 꾸민 것이다(지도서에서 찾지 못했다).</small>' });
  }
  ch.dispose = () => { for (const [o, id] of hidT) { try { o.setVisibleAt(id, true); } catch (e) { /* 그대로 */ } } hidT.length = 0; if (gateL) scene.remove(gateL); gauge(false); S.frozen = false; S.tension = 0; S.zoom = 1; for (const h of fort.horses) if (h) h.visible = true; for (const q of puffs) scene.remove(q.sp); puffs.length = 0; };
  return ch;
}
