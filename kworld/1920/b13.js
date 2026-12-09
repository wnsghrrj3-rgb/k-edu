/* 1막 3장 「훈련과 짐」 (한 달 뒤 · 낮부터 밤까지 · 상촌 학교 마당 → 북쪽 고개) — 설계 「큰판셋 v1」 B-5 3장
   「무관 학교식 훈련 셋(줄 맞춰 걷기, 지도 읽기, 신호)이 뒤 막의 조작을 가르친다. 밤에 무기 짐을 지고 고개를 넘는다.
    장면: 짐을 진 줄 이끌기(지금 완루구의 줄 이끌기를 쉬운 판으로).」
   훈련 셋이 2막에서 쓰는 것을 미리 가르친다: 줄 맞춰 걷기 = 2막 1장 「사이 눈금」 · 지도 읽기 = 작은 지도 보기 · 신호 = 2막 3장 「때 맞춰 F」(Space 꾹 살피기와 함께).
   밤: 북쪽 고개에서 짐꾼 여섯을 이끌고 상촌 학교까지. 너무 빨리 가면 줄이 끊기고, 지치면 쉼터 바위에서 쉰다.
   2장에서 봇짐장수에게 말이 새어 나갔으면(흔적) 고갯길에 낯선 등불이 오간다 — 불빛이 오면 엎드리면 짐꾼들도 엎드린다.
   짐을 어디서 구했는지는 교과서에 나오지 않아 놀이에서도 말하지 않는다(설계 B-10).
   넘기는 값: train(0~3) · loads/loadAll · watch · 부대(훈련) · 탄약(짐). 숫자는 놀이로 꾸민 것. */
import { clamp, dist } from '../scene/kit.js';
import { sigCloth } from './art1920.js?v=1';

export const YARD = [190, 248], SLOT = [176, 252], SIGP = [190, 254], SIGT = [232, 232], PASS = [138, 22], REST = [146, 98], SCHOOLP = [190, 246];
export const DRILL = [[172, 262], [172, 254], [208, 252], [209, 264], [172, 262]];   /* 학교 건물 앞마당을 도는 길 */
export const MARKS = [[200, 152], [150, 196], [228, 214]];
export const RW = [[140, 52], [146, 98], [152, 118], [160, 136], [176, 158], [184, 176], [186, 216], [190, 246]];
const HINT = [[12, -9], [-10, 8], [9, 10]];   /* 지도 읽기: 빛기둥은 「이 언저리」까지만 */
const NP = 6, NIGHT = 300;

export default function b13(c) {
  const { S, say, cmd, band, pad, pads, put, ppl, choose, SFX, H, scene, THREE, card, army, ART } = c;
  const st = { ph: 'brief', t: 0, pt: 0, file: { s: 0, green: 0, total: 0, lap: 0, on: false }, found: new Set(), holdT: 0, sig: { round: 0, hits: 0, miss: 0, bad: 0, col: 'white', ct: 3, armed: false }, train: 0, res: {}, b0: null, t0: null, porters: [], crumbs: [], stam: 100, rested: false, watch: false, spotN: 0, alert: 0, arrived: 0, lostN: 0, endT: 0 };
  const P = {};
  const fp = c.path(DRILL), SL = fp.at(fp.L - 4 * 3.2).slice(0, 2);   /* 줄 맨 끝 자리 = 동기 셋 뒤 */
  const ch = {
    id: 'b13', title: '훈련과 짐', when: '한 달 뒤 · 낮부터 밤까지', place: '상촌 학교 마당 · 북쪽 고개', len: 900, region: [110, 130, 260, 280], miniR: [110, 130, 260, 290], zones: ['sang', 'west', 'east', 'north'], yaw: 0,
    sameDay: true, sameLine: '🌿 봄이 가고 여름이 온다 — 2막 「봉오동」', goal: '훈련 셋을 마치고 척후가 된다 — 그리고 밤에 짐꾼 줄을 이끌고 고개를 넘는다', idle: '교관이 기다린다',
    get st() { return st; }, SLOT: SL, DRILL, MARKS, RW, fp,
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      S.px = YARD[0] - 2; S.pz = YARD[1] + 8; S.pdir2 = Math.PI;
      ch.day();
      ch.dress();
      P.yun = ppl.cast('yun', SL[0] + 4, SL[1] - 6, Math.PI); P.yun.look = 'me'; P.yun.speed = 2.4;
      P.suni = ppl.cast('suni', YARD[0] + 6, YARD[1] + 5, -Math.PI / 2); P.suni.look = 'me';
      if (S.tags.seok !== 0) { P.seok = ppl.cast('seok', SL[0] + 2, SL[1] + 3, Math.PI); }
      st.rec = []; for (let i = 0; i < 3; i++) st.rec.push(army.iaS[i % 3].add({ x: SL[0] + 1 + i * 1.6, z: SL[1] - 2, ry: Math.PI }));
      st.stakes = MARKS.map(([x, z]) => c.putArt(c.firstArt('ga_stake', 'bo_signal_flag'), x, z, 0, 1));
      st.cloth = sigCloth(0xffffff) || new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.75), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })); st.cloth.visible = false; scene.add(st.cloth);
      pad('slot', SL[0], SL[1], 0xffcf4d, 1.8); pad('sigp', SIGP[0], SIGP[1], 0xffcf4d, 2); pad('yun', 0, 0, 0xffcf4d, 1.8);
      MARKS.forEach((m, i) => pad('m' + i, m[0], m[1], 0x8ad0ff, 2.4));
      c.addTarget({ id: 'yun', get x() { return P.yun.x; }, get y() { return H(P.yun.x, P.yun.z) + 2; }, get z() { return P.yun.z; }, range: 200, need: 0.2, off: () => st.ph !== 'signal', label: () => ch.clothName(), line: () => `🚩 교관의 천 — ${ch.clothName()}`, cls: 'seen' });
      c.later(0.8, () => cmd('윤 교관', '강을 건너온 지 한 달 — 오늘은 척후가 배울 셋을 한다. 줄 맞춰 걷기, 지도 읽기, 신호.', 5));
      c.later(6, () => { st.ph = 'file'; say('먼저 줄 맞춰 걷기 — 줄 맨 끝 자리(노란 고리)에 서자', null, 3.6); });
    },
    day() { c.setLight({ sun: [0xfff2da, 2.5], hemi: [0xeef2ff, 1.3, 0x7a7a5a], fog: [0xdfe4e6, 150, 640], sky: [0x62a0de, 0xe8eef0, 0xfff2d4, [-0.4, 0.7, 0.4], 0.3], clouds: [0xffffff, 0.85], exp: 1.08 }); ch.sunOff = [-40, 90, 40]; },
    night() { c.setLight({ sun: [0x9fb4e8, 0.9], hemi: [0x5c6ca4, 1.0, 0x20261a], fog: [0x1a2638, 60, 280], sky: [0x0a1426, 0x26365a, 0xdce6ff, [0.4, 0.5, -0.6], 0.3], clouds: [0x6a7690, 0.55], exp: 1.18 }); ch.sunOff = [60, 70, -40]; },
    dress() { const F = c.firstArt, put1 = (n, x, z, ry, s) => (n && ART[n] ? c.putArt(n, x, z, ry, s) : null);
      put1(F('bo_shed'), 152, 222, 1.2, 1); put1(F('ga_board'), YARD[0] + 4, YARD[1] - 2.5, Math.PI + 0.3, 1);
      for (const [x, z, r] of [[182, 258, 0], [198, 258, 0]]) put1(F('ga_hurdle'), x, z, r, 1);
      const az = [F('ga_azalea'), F('ga_azalea_b', 'ga_azalea')].filter((n) => ART[n]); if (az.length) { let k = 0; for (let i = 0; i < 220 && k < 50; i++) { const x = 110 + (i * 53 % 170), z = 120 + (i * 97 % 200), up = H(x, z) - c.floorAt(x, z); if (up < 3 || up > 22 || c.slopeAt(x, z) > 1.25) continue; put1(az[k % az.length], x, z, i, 0.8 + (i % 4) * 0.15); k++; } }
      const fu = F('ga_furrow'); if (ART[fu]) for (const [x, z, r] of [[222, 222, 0.2], [150, 192, -0.3], [204, 158, 0.1]]) put1(fu, x, z, r, 1);
      const pl = F('ga_bridge_plank'); if (ART[pl]) { const m = put1(pl, 152, 118, 0.4, 1); if (m) m.position.y = H(152, 118) + 0.05; } },
    clothName() { if (st.ph !== 'signal') return ''; const n = { white: '흰 천 — 기다려', red: '붉은 천 — 지금!', yellow: '노란 천 — 속지 마라' }[st.sig.col]; return S.scoping || dist(S.px, S.pz, P.yun.x, P.yun.z) < 18 || dist(S.px, S.pz, SIGP[0], SIGP[1]) < 2.4 ? n : '🚩 ? — 신호 자리(노란 고리)에 서자'; },
    /* 채우기 3: 밤 마감 · 낯선 등불(작은 지도 · 걸음) · 등불 앞에서 고르기 → 드러남 */
    clock() { if (st.ph === 'carry' && !st.reach) return { id: 'b13night', what: '날이 새기 전에 상촌 학교까지', left: NIGHT - st.pt, total: NIGHT, loss: '날이 새면 — 다 못 들인 짐은 잃는다', who: '윤 교관', hurry: '동이 튼다 — 서둘러라' };
      if (st.ph === 'map') return { id: 'b13map', what: '지도 읽기 — 표시 셋 찾기', left: 150 - st.pt, total: 150, loss: '지도 읽기 「아쉬움」 — 2막 작은 지도가 낯설다', who: '윤 교관', hurry: '해가 진다 — 남은 표시를 찾아라' }; return null; },
    threats() { const w = P.w || P.lv; if (st.ph !== 'carry' || !w || st.reach || (st.chkPick && !st.watch)) return null; const d = dist(S.px, S.pz, w.x, w.z); return [{ name: '낯선 등불', ic: '🏮', x: w.x, z: w.z, d, sub: st.alert > 0 ? '이쪽을 비춘다!' : P.w ? '고갯길 아래를 오간다' : '고갯길 아래에 멈춰 있다', near: d < 24, mini: '등불' }]; },
    meetLamp() { const w = P.w || P.lv; if (st.chk || st.ph !== 'carry' || !w || st.reach || dist(S.px, S.pz, w.x, w.z) > (P.w ? 42 : 30)) return; st.chk = 1; st.chkT = 0;
      choose('고갯길 아래 낯선 등불 — 어떻게 할까?', [
        { ic: '🌿', t: '짐을 내리고 엎드린다', s: '덤불 옆에 짐을 내려 가리고, 등불이 지나가길 기다린다', gain: '밤 시간을 잃지 않는다', loss: '등불이 이쪽으로 오면 들킬 수도 있다', fn: () => ch.lampPick('hide') },
        { ic: '🥾', t: '옛 사냥길로 돌아간다', s: '등불을 크게 비켜 동쪽 비탈로', gain: '등불이 멀어져 잘 안 들킨다', loss: '⏳ 밤 시간 −30초 · 💪 짐꾼들 힘 −15', fn: () => ch.lampPick('long') }], '⏳ 10초 안에 못 고르면 그 자리에 엎드린다'); },
    lampPick(k, auto) { if (st.chkPick) return; st.chkPick = k; if (auto) c.closeChoice();
      if (k === 'long') { st.pt += 30; st.stam = clamp(st.stam - 15, 0, 100); st.detour = true; }
      const w = P.w, toward = w && Math.sign(S.px - w.x) === Math.sign(st.wx);
      if (!w) { const v = P.lv; c.reveal(k === 'long' ? '옛 사냥길 — 저 등불은 누구였을까…' : '엎드려 숨죽인다 — 저 등불은 누구일까…', { head: '상촌 아주머니가 등불을 들고 마중 나왔다', sub: k === 'long' ? '괜히 먼 길로 돌았다 — 그래도 조심해서 나쁠 것은 없다' : '「짐꾼들 오느라 애썼소 — 학교까지 비춰 주리다」', cls: 'good' }); c.later(1.6, () => { if (v) { v.tx = SCHOOLP[0] - 2; v.tz = SCHOOLP[1] + 2; } }); return; }
      c.reveal(k === 'long' ? '옛 사냥길 — 등불이 따라올까…' : '엎드려 숨죽인다 — 등불이 이쪽으로 올까…', k === 'long' ? { head: '등불이 고갯길에 남았다 — 멀리 비켜 간다', sub: '대신 밤이 짧아졌다. 짐꾼들이 숨을 몰아쉰다', cls: 'good' } : toward ? { head: '등불이 이쪽으로 온다 — 꼼짝 마라!', sub: '불빛이 지나갈 때까지 엎드려 있자. 짐꾼들도 엎드린다', cls: 'bad' } : { head: '등불이 반대쪽으로 멀어진다', sub: '지금이다 — 불빛이 돌아오기 전에 지나가자', cls: 'good' }); },
    timeK() { if (st.ph === 'carry') return clamp(1 - st.pt / NIGHT, 0, 1); if (st.ph === 'map') return clamp(1 - st.pt / 150, 0, 1); return clamp(st.train / 3, 0, 1); },
    update(dt) {
      st.t += dt; st.pt += dt;
      const tm = document.getElementById('time').firstChild, lab = st.ph === 'carry' ? '날이 새기 전에 ' : st.ph === 'map' ? '지도 읽기 ' : '훈련 ' + st.train + '/3 ';
      if (tm.textContent !== lab) tm.textContent = lab;
      if (st.ph === 'file') ch.fileStep(dt);
      if (st.ph === 'map') ch.mapStep(dt);
      if (st.ph === 'signal') ch.sigStep(dt);
      if (st.ph === 'grad') { st.gradT = (st.gradT || 0) + dt; if (st.gradT > 6) ch.toNight(); }
      if (st.ph === 'carry') ch.carry(dt);
      if (st.ph === 'done') { st.endT += dt; if (st.endT > 4.5) ch.finish(); }
      pads.slot.m.visible = st.ph === 'file' && !st.file.on; pads.sigp.m.visible = st.ph === 'signal' && dist(S.px, S.pz, SIGP[0], SIGP[1]) > 2;
      MARKS.forEach((m, i) => { pads['m' + i].m.visible = st.ph === 'map' && !st.found.has(i) && dist(S.px, S.pz, m[0], m[1]) < 14; });
      if (st.cloth.visible) { st.cloth.material.color.set({ white: 0xf4f2ec, red: 0xd8402e, yellow: 0xe8c040 }[st.sig.col]); const y = H(P.yun.x, P.yun.z); st.cloth.position.set(P.yun.x + 0.9, y + 2.6 + Math.sin(S.t * 6) * 0.05, P.yun.z); st.cloth.lookAt(S.px, y + 2.6, S.pz); }
    },
    /* 훈련 1 — 줄 맞춰 걷기: 교관이 앞장, 동기 셋, 나는 맨 끝. 앞사람과 2~4.5 걸음 */
    fileStep(dt) { const f = st.file, L = fp.L, sp = 3.2;
      if (!f.on) { const k = fp.at(0); P.yun.tx = k[0]; P.yun.tz = k[1]; st.rec.forEach((u, i) => { const q = fp.at(Math.max(0, L - (i + 1) * sp)); u.x += (q[0] - u.x) * Math.min(1, dt * 3); u.z += (q[1] - u.z) * Math.min(1, dt * 3); u.ry = q[2]; });
        if (dist(S.px, S.pz, SL[0], SL[1]) < 2) { f.on = true; f.s = 0; ppl.talk(P.yun, '앞사람 등만 보고 걸어라. 너무 붙지도, 처지지도 말고!', 3.4); ch.gapUi('줄 맞춰 걷기', ['너무 붙음', '딱 좋다', '처졌다'], '22%', '58%', "'🚶'"); } if (!f.on) { f.wait = (f.wait || 0) + dt; if (f.wait > 40 && !f.nag) { f.nag = true; say('줄 맨 끝 자리(노란 고리)로!', null, 2); } if (f.wait > 100) ch.pass('file', false, '줄에 서지 않았다'); } return; }
      f.s += 2.3 * dt; const ss = (s) => ((s % L) + L) % L; const lead = fp.at(ss(f.s)); P.yun.tx = lead[0]; P.yun.tz = lead[1]; P.yun.speed = 3;
      let back = null; st.rec.forEach((u, i) => { const q = fp.at(ss(f.s - (i + 1) * sp)); u.x += (q[0] - u.x) * Math.min(1, dt * 4); u.z += (q[1] - u.z) * Math.min(1, dt * 4); u.ry = q[2]; u.bob = Math.abs(Math.sin(S.t * 5 + i)) * 0.06; back = u; });
      const d = dist(S.px, S.pz, back.x, back.z); f.total += dt; const ok = d >= 2 && d <= 4.6; if (ok) f.green += dt;
      const g = document.getElementById('gap'); g.style.display = 'block'; g.querySelector('.mk').style.left = clamp((d - 0.5) / 9, 0, 1) * 100 + '%'; g.querySelector('.fire').style.width = (f.green / Math.max(1, f.total)) * 100 + '%'; g.className = 'gauge ' + (d < 2 ? 'near' : d > 4.6 ? 'far' : 'ok');
      g.querySelector('.lt').textContent = d < 2 ? '너무 붙었다 — 걸음을 늦추자' : d > 4.6 ? '처졌다 — 따라붙자' : '딱 좋다 — 앞사람 등만 보고'; g.querySelector('.fl').textContent = `✔ 줄 맞춘 시간 ${Math.round((f.green / Math.max(1, f.total)) * 100)}% (예순 넘으면 합격)`;
      if (f.s >= L * 2) ch.pass('file', f.green / Math.max(1, f.total) >= 0.6, `줄 맞춘 시간 ${Math.round((f.green / Math.max(1, f.total)) * 100)}%`); },
    gapUi(t, z, a, b, ic) { const g = document.getElementById('gap'); g.style.setProperty('--a', a); g.style.setProperty('--b', b); g.style.setProperty('--ic', ic); g.querySelector('.z0').textContent = z[0]; g.querySelector('.z1').textContent = z[1]; g.querySelector('.z2').textContent = z[2]; g.querySelector('.lt').textContent = t; },
    pass(k, ok, why) { if (st.res[k] != null) return; st.res[k] = ok; for (const u of st.rec) u.bob = 0; if (ok) { st.train++; band('troop', 3, '훈련을 해냈다 — 부대가 꼴을 갖춘다'); SFX.good(); } else SFX.bad(); document.getElementById('gap').style.display = 'none';
      ppl.talk(P.yun, ok ? '좋아! 합격이다.' : '아직 멀었다. 그래도 몸이 기억할 게다.', 2.8); card(ok ? '합격' : '아쉽다', `${{ file: '줄 맞춰 걷기', map: '지도 읽기', signal: '신호' }[k]} — ${why}`, 3, `훈련 ${Object.keys(st.res).length}/3`);
      st.pt = 0; if (k === 'file') { st.ph = 'map'; c.later(3, () => { ppl.talk(P.yun, '이 종이 지도의 세 자리에 깃대를 꽂고 오너라. 빛기둥은 「그 언저리」만 알려 준다 — 작은 지도를 읽어라!', 5); say('작은 지도(오른쪽 아래)의 ①②③ — 그 자리에 서면 깃대를 꽂는다', null, 4.6); }); }
      else if (k === 'map') { st.ph = 'signal'; P.yun.tx = SIGT[0]; P.yun.tz = SIGT[1]; P.yun.speed = 4; st.sig = { round: 0, hits: 0, miss: 0, bad: 0, col: 'white', ct: 6, armed: false }; c.later(2, () => say('마지막 — 신호. 학교 마당 노란 고리에 서서, 동쪽 비탈의 교관이 든 천을 Space 꾹으로 살피자. 붉으면 F!', null, 5)); }
      else if (k === 'signal') { st.ph = 'grad'; st.gradT = 0; st.cloth.visible = false; P.yun.tx = YARD[0] + 1; P.yun.tz = YARD[1] - 1; S.tags.train = st.train; c.later(1.5, () => cmd('윤 교관', st.train >= 2 ? '이제 너는 척후다. 먼저 보고, 먼저 알리는 사람 — 오늘 밤 첫 일을 맡긴다.' : '모자라도 척후다. 몸으로 배우는 게다 — 오늘 밤 첫 일을 맡긴다.', 5)); } },
    /* 훈련 2 — 지도 읽기 */
    mapStep(dt) { let at = -1; MARKS.forEach((m, i) => { if (!st.found.has(i) && dist(S.px, S.pz, m[0], m[1]) < 2.8) at = i; });
      if (at >= 0 && !S.moving) { st.holdT += dt; if (st.holdT > 1.2) { st.found.add(at); st.holdT = 0; SFX.flag(); say(`${'①②③'[at]} 자리에 깃대를 꽂았다 (${st.found.size}/3)`, null, 2); } } else st.holdT = 0;
      if (st.found.size >= 3) ch.pass('map', true, `세 자리 다 찾았다 · ${Math.round(st.pt)}초`); else if (st.pt > 150) ch.pass('map', st.found.size >= 3, `${st.found.size}/3 자리`); },
    /* 훈련 3 — 신호: 흰 천(기다려) · 노란 천(속임) · 붉은 천(지금) */
    sigStep(dt) { const g = st.sig, at = dist(S.px, S.pz, SIGP[0], SIGP[1]) < 2.4; st.cloth.visible = dist(P.yun.x, P.yun.z, SIGT[0], SIGT[1]) < 2;
      if (!at || !st.cloth.visible) { if (st.pt > 120 && !g.round) ch.pass('signal', false, '자리에 서지 않았다'); return; }
      g.ct -= dt; if (g.ct <= 0) { if (g.col === 'red' && g.armed) { g.miss++; say('놓쳤다 — 붉은 천이 내려갔다', null, 1.6); }
        if (g.col !== 'white') { g.col = 'white'; g.ct = 2 + Math.random() * 2.6; g.armed = false; } else if (g.round >= 5) { ch.pass('signal', g.hits >= 4 && g.bad <= 1, `붉은 천 ${g.hits}/5 · 속은 것 ${g.bad}`); return; } else if (Math.random() < 0.3 && g.round > 0 && !g.lastY) { g.col = 'yellow'; g.ct = 1.4; g.lastY = true; } else { g.col = 'red'; g.ct = 1.9; g.armed = true; g.round++; g.lastY = false; SFX.whistle(); } } },
    signal() { if (st.ph !== 'signal') return false; const g = st.sig; if (dist(S.px, S.pz, SIGP[0], SIGP[1]) > 2.4) { say('노란 고리에 서서 하자', null, 1.6); return true; }
      if (g.col === 'red' && g.armed) { g.hits++; g.armed = false; g.col = 'white'; g.ct = 1.6 + Math.random() * 2; say(`맞았다! (${g.hits})`, null, 1.2); SFX.good(); } else { g.bad++; say(g.col === 'yellow' ? '노란 천에 속았다!' : '아직이다 — 붉은 천일 때만', null, 1.6); SFX.bad(); } return true; },
    /* 밤 — 고개에서 짐꾼 줄을 이끌고 상촌으로 */
    toNight() { if (st.ph !== 'grad') return; st.ph = 'carry'; st.pt = 0; ch.night(); S.px = PASS[0]; S.pz = PASS[1]; S.pdir2 = 0; S.yaw = S.yawT = Math.PI; for (const u of st.rec) u.on = false; P.suni.m.visible = false; if (P.seok) P.seok.m.visible = false;
      P.yun.x = P.yun.tx = SCHOOLP[0] + 2; P.yun.z = P.yun.tz = SCHOOLP[1] - 1; st.lamp = new THREE.PointLight(0xffb060, 34, 26, 1.3); scene.add(st.lamp);
      const nm = c.firstArt('ga_porter', 'bo_vil_man'), cr = c.crowd(scene, nm, NP, { fallback: 0xe6e0d0, walk: ART.ga_porter ? ['ga_porter', c.firstArt('ga_porter_b', 'ga_porter')] : null, loose: true });
      st.crowd = cr; for (let i = 0; i < NP; i++) st.porters.push({ u: cr.add({ x: PASS[0] - 1, z: PASS[1] - 3 - i * 2.4, ry: 0 }), gap: 3 + i * 2.6, lost: false, home: false, drop: false });
      st.crumbs = [[PASS[0], PASS[1] - 2], [S.px, S.pz]];
      st.watch = (S.tags.peddler === 'talk' && S.tags.tail !== 'seen') || S.band.trace >= 14 || S.tags.tail === 'lost';
      if (!st.watch) { P.lv = ppl.cast('vilw', 171, 156, -Math.PI / 2, { lantern: true, name: '등불 든 사람', role: '고갯길 아래' }); P.lv.quiet = true; P.lv.speed = 1.2; }   /* 채우기 3: 낯선 등불이 없는 밤에도 고갯길 아래 등불 하나(누구인지는 고른 뒤에 드러난다) */
      if (st.watch) { P.w = ppl.cast('spy', 168, 150, Math.PI / 2, { lantern: true }); P.w.quiet = true; P.w.speed = 1.4; st.wx = 1; st.wspot = new THREE.SpotLight(0xffd890, 55, 22, 0.6, 0.55, 1.4); scene.add(st.wspot); scene.add(st.wspot.target); }
      pad('rest', REST[0] + 3, REST[1], 0x8ad0ff, 2.4); pad('school', SCHOOLP[0], SCHOOLP[1], 0x8ad08a, 4);
      card('그날 밤 — 북쪽 고개', '짐꾼 여섯 · 짐 여섯 · 날이 새기 전에 상촌 학교까지', 4, '1막 3장');
      ch.gapUi('짐꾼 줄', ['', '줄이 이어졌다', '끊긴다'], '0%', '55%', "'🎒'");
      c.later(1.5, () => cmd('윤 교관(낮에 한 말)', '짐꾼은 짐이 무겁다. 맨 끝 사람 걸음으로 가라. 줄이 끊기면 짐을 잃는다.', 5));
      if (st.watch) c.later(8, () => say('고갯길 아래 낯선 등불이 오간다 — 말이 새어 나간 걸까? 불빛이 오면 <kbd>C</kbd> 엎드리자(짐꾼들도 엎드린다)', null, 5)); },
    pos(q) { /* 내가 지나온 길에서 gap 걸음 뒤 */ const cr = st.crumbs; let acc = 0; for (let i = cr.length - 1; i > 0; i--) { const l = dist(cr[i][0], cr[i][1], cr[i - 1][0], cr[i - 1][1]); if (acc + l >= q.gap) { const k = (q.gap - acc) / l; return [cr[i][0] + (cr[i - 1][0] - cr[i][0]) * k, cr[i][1] + (cr[i - 1][1] - cr[i][1]) * k]; } acc += l; } return cr[0]; },
    carry(dt) { const cr = st.crumbs, last = cr[cr.length - 1]; if (dist(last[0], last[1], S.px, S.pz) > 1) { cr.push([S.px, S.pz]); if (cr.length > 600) cr.shift(); }
      if (st.lamp) st.lamp.position.set(S.px + 0.5, H(S.px, S.pz) + 2.2, S.pz);
      /* 힘: 걸을수록 준다 · 쉼터 바위에서 쉬면 다시 */
      const moving = st.porters.some((p) => p.u.moving); st.stam = clamp(st.stam - (moving ? 0.42 : -0.05) * dt, 0, 100); const vmax = st.stam < 35 ? 2.2 : 3.4;
      if (st.stam < 35) say('짐꾼들이 지쳤다 — 쉼터 바위(파란 고리)에서 쉬자', 'tired', 3.4);
      if (!st.rested && dist(S.px, S.pz, pads.rest.x, pads.rest.z) < 2.6 && !S.moving) { st.restT = (st.restT || 0) + dt; if (st.restT > 4) { st.rested = true; st.stam = 100; band('hunger', -3, '주먹밥을 나눠 먹고 쉬었다'); say('한숨 돌렸다 — 짐꾼들 걸음이 다시 가볍다', null, 2.6); SFX.good(); } } else st.restT = 0;
      let maxGap = 0, i = 0;
      for (const q of st.porters) { if (q.drop || q.home) { i++; continue; } const [tx, tz] = q.lost ? [q.u.x, q.u.z] : ch.pos(q); const d = dist(q.u.x, q.u.z, tx, tz);
        if (q.lost && dist(S.px, S.pz, q.u.x, q.u.z) < 6) { q.lost = false; ch.regap(); say('처진 짐꾼을 다시 줄에 넣었다', null, 2); }
        if (!q.lost && d > 0.3) { const v = Math.min(d, vmax * dt); q.u.x += (tx - q.u.x) / d * v; q.u.z += (tz - q.u.z) / d * v; q.u.ry = Math.atan2(tx - q.u.x, tz - q.u.z); q.u.moving = true; } else q.u.moving = false;
        q.u.pitch = S.crouch ? 0.9 : 0; q.lag = d; if (!q.lost) { q.lagT = d > 12 ? (q.lagT || 0) + dt : 0; if (q.lagT > 8) { q.lost = true; q.lagT = 0; say('줄이 끊겼다! 짐꾼이 어둠 속에 처졌다 — 돌아가 데려오자', null, 3.6); SFX.bad(); st.lostN++; } }
        maxGap = Math.max(maxGap, q.gap + (q.lost ? 30 : d)); if (st.reach && (dist(q.u.x, q.u.z, SCHOOLP[0], SCHOOLP[1]) < 7 || (q.lag < 0.6 && dist(q.u.x, q.u.z, SCHOOLP[0], SCHOOLP[1]) < 26))) q.home = true; i++; }
      const g = document.getElementById('gap'); g.style.display = 'block'; const k = clamp((maxGap - 8) / 36, 0, 1); g.querySelector('.mk').style.left = k * 100 + '%'; g.querySelector('.fire').style.width = st.stam + '%'; g.className = 'gauge ' + (k > 0.55 ? 'far' : 'ok');
      g.querySelector('.lt').textContent = st.porters.some((q) => q.lost) ? '짐꾼이 처졌다 — 돌아가 데려오자' : k > 0.55 ? '줄이 늘어진다 — 멈춰서 기다리자' : S.running ? '뛰면 짐꾼이 못 따라온다' : '줄이 이어졌다'; g.querySelector('.fl').textContent = `💪 짐꾼들 힘 ${Math.round(st.stam)}`;
      if (st.crowd) st.crowd.flush(dt, S.t);
      if (st.watch) ch.watcher(dt);
      if (st.ph === 'carry') { ch.meetLamp(); if (st.chk && !st.chkPick) { st.chkT += dt; if (st.chkT > 10) ch.lampPick('hide', true); } }
      if (!st.reach && dist(S.px, S.pz, SCHOOLP[0], SCHOOLP[1]) < 4) { st.reach = true; st.reachT = 0; say('학교 마당이다 — 짐꾼들이 다 들어오기를 기다리자', null, 3); }
      if (st.reach) { st.reachT += dt; const live = st.porters.filter((q) => !q.drop && !q.lost), home = live.filter((q) => q.home).length; if ((home >= live.length && live.length) || st.reachT > 25) ch.arrive(); }
      if (st.pt > NIGHT) ch.arrive(true); },
    regap() { let k = 0; for (const q of st.porters) if (!q.drop && !q.home) q.gap = 3 + (k++) * 2.6; },
    watcher(dt) { const w = P.w; if (!w) return; const x0 = 150, x1 = 204; if (st.alert > 0) { st.alert -= dt; w.tx = w.x; w.tz = w.z; } else { w.tx = st.wx > 0 ? x1 : x0; w.tz = 152; if (Math.abs(w.x - w.tx) < 1) st.wx = -st.wx; }
      const look = st.alert > 0 ? Math.atan2(S.px - w.x, S.pz - w.z) : (st.wx > 0 ? Math.PI / 2 : -Math.PI / 2) + Math.sin(S.t * 0.8) * 0.9; st.wlook = look; if (!st.wcone) st.wcone = c.hush({ visual: true, name: '낯선 등불', eye: () => [P.w.x, P.w.z], yaw: () => st.wlook, half: 0.55, range: st.detour ? 14 : 20, hot: () => S.det > 25, active: () => st.ph === 'carry' }); const y = H(w.x, w.z); st.wspot.position.set(w.x, y + 2, w.z); st.wspot.target.position.set(w.x + Math.sin(look) * 12, y - 1, w.z + Math.cos(look) * 12);
      let lit = 0; const chk = (x, z, crouch) => { const d = dist(x, z, w.x, w.z), brg = Math.atan2(x - w.x, z - w.z), dif = Math.abs(Math.atan2(Math.sin(brg - look), Math.cos(brg - look))); if (d < (st.detour ? 5 : 7) || (d < (st.detour ? 14 : 20) && dif < 0.55)) { if (c.losClear(w.x, y + 1.6, w.z, x, H(x, z) + (crouch ? 0.4 : 1.4), z, 3)) lit = Math.max(lit, (1 - d / 24) * (crouch ? 0.08 : 1)); } };
      chk(S.px, S.pz, S.crouch); for (const q of st.porters) if (!q.drop && !q.home && !q.lost) chk(q.u.x, q.u.z, S.crouch);
      S.detOn = lit > 0 || S.det > 0; if (lit > 0) S.det += 60 * (S.crouch ? 0.15 : S.moving ? 1 : 0.6) * lit * dt; else S.det = Math.max(0, S.det - 10 * dt); S.det = clamp(S.det, 0, 100);
      S.detLabel = lit > 0 ? (S.crouch ? '불빛이 지나간다 — 짐꾼들도 엎드렸다' : '낯선 등불! — 엎드려!') : '어둠 속';
      if (S.det >= 100) { S.det = 30; st.alert = 5; st.spotN++; const q = st.porters.filter((p) => !p.drop && !p.home && !p.lost).pop(); if (q) { q.drop = true; q.u.on = false; } band('trace', 5, '낯선 등불에 짐꾼 줄이 들켰다'); SFX.whistle(); say('들켰다! 맨 끝 짐꾼이 짐을 버리고 달아났다', null, 3.4); ch.regap(); } },
    arrive(late) { if (st.ph !== 'carry') return; c.clockEnd('b13night', !late, { k: clamp(1 - st.pt / NIGHT, 0, 1), who: '윤 교관', line: '날이 새기 직전이다 — 잘 이끌었다', lost: '날이 샜다 — 다 못 들인 짐은 고갯길에 두고 왔다', road: '짐 없이 부대는 2막을 맞는다', warm: '윤 교관 — 「다들 들어왔구나. 오늘 밤은 푹 자거라」' }); st.ph = 'done'; st.endT = 0; S.detOn = false; document.getElementById('gap').style.display = 'none';
      const n = st.porters.filter((q) => q.home || (!q.drop && !q.lost && dist(q.u.x, q.u.z, SCHOOLP[0], SCHOOLP[1]) < 30)).length; st.arrived = n;
      band('ammo', n * 6, `짐 ${n}짐을 상촌까지 날랐다`); if (late) band('trace', 3, '날이 새도록 짐을 날랐다 — 길에 발자국'); if (st.lostN === 0 && st.spotN === 0) band('village', 2, '짐꾼들이 무사히 돌아갔다');
      ppl.talk(P.yun, n >= NP ? '여섯 짐 다 왔구나! 수고했다, 척후.' : `${n}짐… 잃은 짐은 다음에 다시 나르자.`, 3.6); SFX.good(); },
    cine() { if (st.ph === 'done') return { pos: [SCHOOLP[0] + 14, H(SCHOOLP[0], SCHOOLP[1]) + 8, SCHOOLP[1] + 16], look: [SCHOOLP[0], H(SCHOOLP[0], SCHOOLP[1]) + 1, SCHOOLP[1] - 6], fov: 46 }; if (st.ph === 'grad' && st.gradT > 1) return { pos: [YARD[0] + 8, H(YARD[0], YARD[1]) + 4, YARD[1] + 9], look: [P.yun.x, H(P.yun.x, P.yun.z) + 1.6, P.yun.z], fov: 38 }; return null; },
    job() { return null; },
    nextWay() { let b = RW.length - 1; for (let i = 0; i < RW.length; i++) { if (RW[i][1] > S.pz + 3) { b = i; break; } } return RW[b]; },
    tasks() { const L = [], ph = st.ph, dayDone = (k) => st.res[k] != null;
      L.push({ id: 'file', req: true, t: '훈련 1 — 줄 맞춰 걷기', how: () => (st.file.on ? '아래 눈금 <b>초록 칸</b> — 앞사람과 두세 걸음' : '줄 맨 끝 자리(노란 고리)에 서면 시작'), done: () => dayDone('file'), at: () => (ph === 'file' ? (st.file.on ? [st.rec[2].x, st.rec[2].z] : SL) : null), tag: () => (st.file.on ? '🚶 앞사람' : '🟡 줄 맨 끝'), wait: ph === 'brief' });
      L.push({ id: 'map', req: true, t: '훈련 2 — 지도 읽기', n: () => [st.found.size, 3], how: '작은 지도(오른쪽 아래)의 ①②③ — 빛기둥은 「그 언저리」까지만. 그 자리에 <b>가만히</b>', done: () => dayDone('map'), at: () => { if (ph !== 'map') return null; const i = [0, 1, 2].find((q) => !st.found.has(q)); if (i == null) return null; const m = MARKS[i], h = HINT[i]; return dist(S.px, S.pz, m[0], m[1]) < 14 ? m : [m[0] + h[0], m[1] + h[1]]; }, tag: () => { const i = [0, 1, 2].find((q) => !st.found.has(q)); return i == null ? '' : `🗺 ${'①②③'[i]} 이 언저리`; }, wait: ph === 'brief' || ph === 'file' });
      L.push({ id: 'signal', req: true, t: '훈련 3 — 신호', n: () => [st.sig.hits, 5], how: () => (dist(S.px, S.pz, SIGP[0], SIGP[1]) > 2.4 ? '학교 마당 노란 고리에 서자' : '<kbd>Space</kbd> 꾹 — 교관의 천이 <b>붉으면</b> <kbd>F</kbd> · 노란 천에 속지 마라'), done: () => dayDone('signal'), at: () => (ph === 'signal' ? (dist(S.px, S.pz, SIGP[0], SIGP[1]) > 2.4 ? SIGP : [P.yun.x, P.yun.z]) : null), tag: () => (dist(S.px, S.pz, SIGP[0], SIGP[1]) > 2.4 ? '🟡 신호 자리' : '🚩 교관의 천'), wait: ph === 'brief' || ph === 'file' || ph === 'map' });
      L.push({ id: 'carry', req: true, t: '짐꾼 줄 이끌고 상촌 학교까지', n: () => [st.porters.filter((q) => q.home).length, NP], how: () => (st.porters.some((q) => q.lost) ? '처진 짐꾼에게 돌아가자 — 여섯 걸음 안에 가면 다시 따라온다' : st.watch && S.det > 20 ? '<kbd>C</kbd> 엎드리면 짐꾼들도 엎드린다' : '아래 눈금이 노란 칸이면 <b>멈춰서</b> 기다리자 — 뛰면 줄이 끊긴다'), done: () => ph === 'done', at: () => { if (ph !== 'carry') return null; const lost = st.porters.find((q) => q.lost); if (lost) return [lost.u.x, lost.u.z]; return st.reach ? SCHOOLP : ch.nextWay(); }, tag: () => (st.porters.some((q) => q.lost) ? '🎒 처진 짐꾼' : st.reach ? '🏫 짐꾼 기다리기' : '⛰ 상촌으로'), wait: ph !== 'carry' });
      L.push({ id: 'rest', req: false, t: '쉼터 바위에서 쉬기', how: '파란 고리에서 <b>가만히</b> — 짐꾼들 힘이 다시 찬다', done: () => st.rested, gone: () => ph === 'done' && !st.rested, at: () => (ph === 'carry' && !st.rested && S.pz < REST[1] + 10 ? [pads.rest.x, pads.rest.z] : null), tag: '🪨 쉼터 바위' });
      return L; },
    tags(put) { if (st.ph === 'map') MARKS.forEach((m, i) => { if (!st.found.has(i) && dist(S.px, S.pz, m[0], m[1]) < 12) put(m[0], H(m[0], m[1]) + 2.4, m[1], `${'①②③'[i]} 깃대 자리`); });
      if (st.ph === 'carry') { if (st.watch && P.w) put(P.w.x, H(P.w.x, P.w.z) + 2.8, P.w.z, '🏮 낯선 등불', 'hot'); for (const q of st.porters) if (q.lost) put(q.u.x, H(q.u.x, q.u.z) + 2.6, q.u.z, '🎒 처졌다', 'hot'); const tail = st.porters.filter((q) => !q.drop && !q.home && !q.lost).pop(); if (tail && !st.reach) put(tail.u.x, H(tail.u.x, tail.u.z) + 2.4, tail.u.z, `🎒 맨 끝 짐꾼${tail.lag > 8 ? '<small>처진다 — 멈춰서 기다리자</small>' : ''}`, tail.lag > 8 ? 'hot' : ''); put(SCHOOLP[0], H(SCHOOLP[0], SCHOOLP[1]) + 4, SCHOOLP[1], '🏫 상촌 학교<small>짐을 내려놓을 곳</small>', 'good'); } },
    mini(g, k, X, Z) { if (st.ph === 'map' || st.ph === 'file' || st.ph === 'signal') MARKS.forEach((m, i) => { g.fillStyle = st.found.has(i) ? '#7ad07a' : '#ffffff'; g.strokeStyle = '#2a2410'; g.lineWidth = 2; g.beginPath(); g.arc(X(m[0]), Z(m[1]), 8, 0, 6.28); g.fill(); g.stroke(); g.fillStyle = '#2a2410'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.fillText('①②③'[i], X(m[0]), Z(m[1]) + 4); });
      if (st.ph === 'carry') { g.strokeStyle = 'rgba(255,220,140,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(PASS[0]), Z(PASS[1])); for (const w of RW) g.lineTo(X(w[0]), Z(w[1])); g.stroke(); g.fillStyle = '#e6e0d0'; for (const q of st.porters) if (!q.drop) { g.beginPath(); g.arc(X(q.u.x), Z(q.u.z), 2.5, 0, 6.28); g.fill(); } if (P.w) { g.fillStyle = '#ffb040'; g.beginPath(); g.arc(X(P.w.x), Z(P.w.z), 4, 0, 6.28); g.fill(); } } },
    get miniR() { return st.ph === 'carry' ? [80, 0, 260, 270] : [110, 130, 260, 290]; },
    finish() { if (st.done) return; st.done = true; const T = S.tags; T.train = st.train; T.loads = st.arrived; T.loadAll = NP; T.watch = st.watch ? 1 : 0; T.trainRes = { ...st.res };
      const head = st.train >= 2 && st.arrived >= NP ? '척후가 되어, 짐을 다 날랐다' : st.arrived >= NP - 1 ? '짐을 날랐다' : '짐을 잃었다';
      c.endChapter({ b0: st.b0, t0: st.t0, head,
        marks: [{ t: `줄 맞춰 걷기 ${st.res.file ? '합격' : '아쉬움'}`, ok: !!st.res.file }, { t: `지도 읽기 ${st.found.size}/3`, ok: !!st.res.map }, { t: `신호 ${st.sig.hits}/5`, ok: !!st.res.signal }, { t: `짐 ${st.arrived}/${NP}`, ok: st.arrived >= NP }, { t: st.watch ? (st.spotN ? `낯선 등불에 ${st.spotN}번 들킴` : '낯선 등불을 피했다') : '고갯길이 조용했다', ok: !st.spotN }],
        lines: [`훈련 셋 가운데 ${st.train}가지 합격 — 「이제 너는 척후다」`, `밤에 북쪽 고개에서 짐 ${st.arrived}짐을 상촌 학교까지 날랐다${st.lostN ? ` — 줄이 ${st.lostN}번 끊겼다` : ' — 줄이 한 번도 끊기지 않았다'}`,
          st.watch ? (st.spotN ? '고갯길의 낯선 등불에 들켜 짐을 잃었다 — 봄에 새어 나간 말 때문이다' : '고갯길에 낯선 등불이 오갔다 — 엎드려 줄을 지켰다') : '봄에 말을 아낀 덕에 고갯길이 조용했다', st.rested ? '쉼터 바위에서 짐꾼들과 주먹밥을 나눠 먹었다' : ''].filter(Boolean),
        pass: [`🎯 탄약 ${Math.round(S.band.ammo)} — 나른 짐만큼 · 👥 부대 ${Math.round(S.band.troop)} — 훈련만큼`, '2막에서 쓰는 것: 사이 눈금(줄 맞춰 걷기) · 살피고 때 맞춰 F(신호)'],
        hist: '역사 한 줄: 국외의 독립운동가들은 학교를 세워 독립군을 길렀다. 이회영이 세운 신흥 강습소(신흥 무관 학교)가 그런 곳이다(교과서).<br><small>윤 교관 · 훈련 셋 · 밤 고갯길의 짐꾼과 짐 · 낯선 등불은 놀이로 꾸민 것이다. 짐을 어디서 구했는지는 교과서에 나오지 않아 말하지 않는다.</small>', delay: 0.4 }); },
    dispose() { const g = document.getElementById('gap'); if (g) g.style.display = 'none'; if (st.crowd) { st.crowd.clear(); st.crowd.flush(0, 0); } for (const o of [st.cloth, st.lamp, st.wspot, st.wspot && st.wspot.target]) if (o) scene.remove(o); } };
  return ch;
}
