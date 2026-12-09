/* 1막 2장 「간도 마을」 (며칠 뒤 · 봄날 한낮 · 봉오동 상촌) — 설계 「큰판셋 v1」 B-5 2장
   「걸어 다니는 큰 마을. 학교(우리말과 역사, 체조), 밭, 방앗간. 집집이 쌀 한 됫박씩 모으는 것을 돕는다. 낯선 장사꾼이 마을을 기웃거린다.
    누구에게 무엇을 말할까(말을 많이 하면 흔적이 남는다). 장면: 군자금 모으기, 수상한 사람 따라가 보기.」
   2막에서 피난시키는 바로 그 상촌 사람들(구장 · 복순 어멈 · 봉이 · 김 노인)을 여기서 처음 만난다 — 여름에 누구를 지키는지 알고 가게.
   차례: 구장에게 인사 → 집집이 쌀 한 됫박(여덟 집 · 밭에 나간 집은 밭으로 · 복순 어멈 집은 카드) → 낯선 장사꾼이 말을 걸면 카드
        → 장사꾼이 마을을 떠나면 따라가 보기(사이 눈금 · 돌아볼 때 엎드리기) → 학교 마당의 박 선생께 쌀 전하기.
   골라서 할 일: 방앗간에서 쌀 찧기 · 아이들과 체조 · 봉이의 물음.
   넘기는 값: rice(됫박) · peddler(no · talk · gu) · tail(seen · lost · none) · bong · drill. 숫자는 놀이로 꾸민 것. */
import { clamp, dist } from '../scene/kit.js';

export const START = [178, 282], YARD = [190, 248], MILL = [152, 222], MEET = [192, 384];
export const FIELDS = [[222, 222], [150, 192]];   /* 밭에 나간 두 집(3 · 4번 집) 사람이 일하는 곳 */
export const TPATH = [[186, 230], [184, 252], [178, 270], [176, 298], [182, 330], [188, 356], [192, 380]];
const HOUSEHOLD = [['gu', 'vil'], ['bok', 'bong'], ['kim'], ['vil', 'vilw'], ['vilw', 'kid'], ['vil'], ['vilw'], ['vil']];
const SAY = ['', '', '쌀은 귀하지만, 아이들 공부가 더 귀하지. 가져가게.', '', '', '학교가 서야 아이들이 우리말을 잊지 않지요.', '우리 집 몫이오. 많지 않아 미안하오.', '독립이 되는 날까지 해마다 내리다.'];
const LEN = 420;

export default function b12(c) {
  const { S, say, cmd, band, pad, pads, put, ppl, choose, SFX, H, VILLAGES, card, scene, THREE, ART } = c;
  const st = { ph: 'village', t: 0, greeted: false, rice: 0, gave: new Set(), field: new Set(), ped: null, pedState: 'away', pedTalk: null, tail: 'none', gap: 0, sus: 0, lostT: 0, lookT: 0, nextLook: 8, meetT: 0, saw: 0, reported: false, milled: false, drill: 0, drillOn: false, bong: null, delivered: false, endT: 0, b0: null, t0: null };
  const P = {};
  const HOUSES = VILLAGES.sang.map(([x, z], i) => ({ i, x, z, dx: x + (x < 184 ? 5.5 : -5.5), dz: z }));
  const ch = {
    id: 'b12', title: '간도 마을', when: '며칠 뒤 · 봄날 한낮', place: '봉오동 상촌', len: LEN, region: [110, 130, 280, 400], miniR: [104, 124, 286, 404], zones: ['sang', 'jang', 'jung', 'west', 'east', 'north'], yaw: 0,
    goal: '상촌에 자리 잡기 — 집집이 쌀 한 됫박을 모아 학교에, 그리고 낯선 사람을 조심하기', idle: '봄볕이 따뜻하다',
    get st() { return st; }, TPATH, MEET,
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      S.px = START[0]; S.pz = START[1]; S.pdir2 = Math.PI;
      c.setLight({ sun: [0xfff0d4, 2.4], hemi: [0xeef2ff, 1.28, 0x7a7a5a], fog: [0xdfe4e6, 150, 640], sky: [0x6aa2dc, 0xe8eef0, 0xfff2d4, [-0.4, 0.7, 0.4], 0.3], clouds: [0xffffff, 0.85], exp: 1.08 });
      ch.sunOff = [-40, 90, 40];
      ch.dressSpring();
      /* 사람들 */
      P.suni = ppl.cast('suni', START[0] - 1.8, START[1] - 2, Math.PI); P.suni.look = 'me';
      if (S.tags.seok !== 0) { P.seok = ppl.cast('seok', START[0] + 1.8, START[1] + 1.4, Math.PI); P.seok.tx = 170; P.seok.tz = 236; P.seok.speed = 2.6; }
      P.teach = ppl.cast('teach', YARD[0] + 2, YARD[1] - 1, Math.PI); P.teach.look = 'me';
      st.kids = []; for (let i = 0; i < 6; i++) { const k = ppl.cast(i === 0 ? 'bong' : 'kid', YARD[0] - 4 + (i % 3) * 2.6, YARD[1] + 3 + Math.floor(i / 3) * 2.4, Math.PI, { speed: 2 }); k.quiet = i !== 0; st.kids.push(k); }
      P.bong = st.kids[0];
      st.vill = []; HOUSES.forEach((h, i) => { if (i === 3 || i === 4) { pad('h' + h.i, h.dx, h.dz, 0xffcf4d, 1.9); const [fx, fz] = FIELDS[i - 3]; const p = ppl.cast(HOUSEHOLD[i][0], fx, fz, i * 1.3); p.pose = 'bent'; p.quiet = true; st.vill.push({ p, house: i, field: true }); return; }
        HOUSEHOLD[i].forEach((k, j) => { if (j && k !== 'bong') return; if (k === 'bong') return; const p = ppl.cast(k, h.dx + (h.x < 184 ? -0.8 : 0.8), h.dz + 1.2, h.x < 184 ? Math.PI / 2 : -Math.PI / 2); p.quiet = k !== 'gu'; p.look = 'me'; st.vill.push({ p, house: i }); }); pad('h' + h.i, h.dx, h.dz, 0xffcf4d, 1.9); });
      P.gu = st.vill.find((v) => v.p.key === 'gu').p; P.bok = st.vill.find((v) => v.p.key === 'bok').p;
      FIELDS.forEach((f, i) => pad('f' + i, f[0], f[1] + 2.2, 0xffcf4d, 2));
      pad('yard', YARD[0], YARD[1] + 1.8, 0xffcf4d, 2.2); pad('mill', MILL[0] + 2.5, MILL[1] + 2.5, 0x8ad0ff, 2); pad('drill', YARD[0] - 1.4, YARD[1] + 6.5, 0x8ad0ff, 2.2);
      /* 낯선 장사꾼 — 조금 뒤 상촌 어귀에서 들어온다 · 고개 아래에서 만날 사내 */
      P.ped = ppl.cast('ped', 176, 304, Math.PI); P.ped.m.visible = false; P.ped.quiet = true; P.ped.speed = 1.8;
      const pk = c.firstArt('ga_peddler_pack', 'cs_pack'); if (ART[pk]) { const a = c.art(pk, { bundle: 0x8a6a9a, cloth: 0x8a6a9a }); P.ped.m.add(a); }
      P.spy = ppl.cast('spy', MEET[0] + 2, MEET[1] + 4, 0); P.spy.m.visible = false; P.spy.quiet = true;
      c.later(1, () => cmd('순이', '여기가 우리 상촌이에요! 학교도 있고, 방앗간도 있어요. 먼저 구장 할아버지께 가요.', 4.8));
      c.later(6.4, () => say('상촌 — 여름에 우리가 지켜야 할 마을이다. 구장 할아버지(노란 고리)께 인사하자', null, 4.2));
      c.later(48, () => ch.pedArrive());
    },
    /* 이른 봄 상촌: 진달래(비탈) · 살구꽃(집 둘레) · 갈아엎은 밭 · 버드나무 · 높은 데 남은 눈 · 방앗간 */
    dressSpring() { const F = c.firstArt, put1 = (n, x, z, ry, s) => (n && ART[n] ? c.putArt(n, x, z, ry, s) : null);
      put1(F('bo_shed'), MILL[0], MILL[1], 1.2, 1);
      const az = [F('ga_azalea'), F('ga_azalea_b', 'ga_azalea')].filter((n) => ART[n]);
      if (az.length) { let k = 0; for (let i = 0; i < 260 && k < 70; i++) { const x = 110 + (i * 53 % 170), z = 130 + (i * 97 % 260), up = H(x, z) - c.floorAt(x, z); if (up < 3 || up > 22 || c.slopeAt(x, z) > 1.25) continue; put1(az[k % az.length], x, z, i, 0.8 + (i % 4) * 0.15); k++; } }
      const ap = F('ga_apricot'); if (ART[ap]) HOUSES.forEach((h, i) => { if (i % 2 === 0) put1(ap, h.x + (h.x < 184 ? -7 : 7), h.z - 5, i, 0.9 + (i % 3) * 0.1); });
      const wl = F('ga_willow'); if (ART[wl]) for (const [x, z] of [[156, 214], [148, 238], [204, 262], [170, 290]]) put1(wl, x, z, x, 1);
      const fu = F('ga_furrow'); if (ART[fu]) for (const [x, z, r] of [[222, 222, 0.2], [150, 192, -0.3], [204, 158, 0.1], [214, 250, 0.4], [160, 160, 0]]) put1(fu, x, z, r, 1);
      const sn = [F('ga_snow_patch'), F('ga_snow_patch_b', 'ga_snow_patch')].filter((n) => ART[n]); if (sn.length) for (let i = 0; i < 40; i++) { const x = 100 + (i * 71 % 190), z = 100 + (i * 37 % 220), up = H(x, z) - c.floorAt(x, z); if (up < 16) continue; put1(sn[i % sn.length], x, z, i, 0.9 + (i % 3) * 0.3); }
      const sk = F('ga_sack_pile'); if (ART[sk]) put1(sk, MILL[0] - 2.5, MILL[1] + 1, 0.4, 1);
      const bd = F('ga_board'); if (ART[bd]) put1(bd, YARD[0] + 4, YARD[1] - 2.5, Math.PI + 0.3, 1);
      const mt = F('ga_mat'); if (ART[mt]) put1(mt, YARD[0] - 1, YARD[1] + 4.2, 0, 1.2); },
    /* 채우기 3: 마감 칩 */
    clock() { if (st.ph !== 'village') return null; return { id: 'b12day', what: '해 지기 전에 — 쌀 모아 학교로', left: LEN - st.t, total: LEN, loss: '해가 지면 — 모은 만큼만 학교에(덜 모인 쌀은 빈 그릇)', who: '구장', hurry: '해가 기운다 — 남은 집을 서둘러 돌자', noIntro: st.t < 3 }; },
    timeK() { return clamp(1 - st.t / LEN, 0, 1); },
    update(dt) {
      st.t += dt;
      if (P.suni && !st.greeted) { P.suni.tx = S.px - 1.6; P.suni.tz = S.pz + 1.6; P.suni.speed = 4.2; } else if (P.suni && st.greeted && !st.suniHome) { st.suniHome = true; P.suni.tx = YARD[0] - 3; P.suni.tz = YARD[1] + 1; P.suni.speed = 2.4; }
      /* 아이들 체조: 박 선생의 구령(넷 박자) */
      const beat = Math.floor(st.t / 0.8) % 4; for (let i = 1; i < st.kids.length; i++) { const k = st.kids[i]; k.pose = beat % 2 ? 'kneel' : 'stand'; }
      if (st.drillOn) { if (dist(S.px, S.pz, pads.drill.x, pads.drill.z) < 2.4 && !S.moving) { st.drill += dt; if (Math.floor(st.drill / 0.8) !== Math.floor((st.drill - dt) / 0.8)) SFX.drum(0.15); if (st.drill >= 6) { st.drillOn = false; st.drillDone = true; band('village', 2, '아이들과 체조를 했다 — 마을이 우리를 반긴다'); ppl.talk(P.teach, '하나 둘! 셋 넷! — 잘하는구먼.', 2.6); } } }
      /* 밭에서 일하는 사람 — 허리 굽혔다 폈다 */
      for (const v of st.vill) if (v.field && !st.field.has(v.house)) v.p.pose = Math.sin(S.t * 1.6 + v.house) > 0 ? 'bent' : 'stand';
      ch.peddler(dt);
      if (st.ph === 'done') { st.endT += dt; if (st.endT > 4) ch.finish(); }
      /* 고리 */
      HOUSES.forEach((h, i) => { const q = pads['h' + h.i]; if (q) q.m.visible = st.ph === 'village' && st.greeted && !st.gave.has(h.i) && (!(h.i === 3 || h.i === 4) || !(st.knockedField && st.knockedField.has(h.i))) || (h.i === 0 && !st.greeted); });
      FIELDS.forEach((f, i) => { pads['f' + i].m.visible = st.ph === 'village' && st.greeted && !st.gave.has(i + 3) && st.knockedField && st.knockedField.has(i + 3); });
      pads.yard.m.visible = st.ph === 'village' && ch.canDeliver(); pads.mill.m.visible = st.ph === 'village' && st.rice >= 3 && !st.milled; pads.drill.m.visible = st.ph === 'village' && !st.drillDone;
      if (st.ph === 'village' && st.t > LEN && !c.choosing()) { st.timeUp = true; ch.deliver(); }
      S.tension = st.pedState === 'tail' ? clamp(0.3 + st.sus / 150, 0, 1) : 0;
    },
    canDeliver() { return st.greeted && (st.rice >= 6 || st.gave.size >= 8) && (st.tail !== 'none' || st.pedState === 'gone' || st.pedState === 'away' && st.t > 200) && (st.tail !== 'seen' || st.reported); },
    /* 장사꾼: 들어온다 → 집을 기웃거린다(말을 건다) → 떠난다(따라가기) → 고개 아래에서 사내를 만난다 */
    pedArrive() { if (st.pedState !== 'away') return; st.pedState = 'wander'; P.ped.m.visible = true; P.ped.x = 176; P.ped.z = 304; st.pedI = 0; say('낯선 봇짐장수가 마을에 들어온다 — 이 골짜기 사람이 아니다', null, 3.4); SFX.page(); },
    peddler(dt) { const p = P.ped; if (st.pedState === 'away' || st.pedState === 'gone') return;
      if (st.pedState === 'wander') { const h = HOUSES[[6, 3, 0, 5, 1, 7][st.pedI % 6]]; p.tx = h.dx + 2; p.tz = h.dz + 2; p.speed = 1.8; if (dist(p.x, p.z, p.tx, p.tz) < 1) { st.pedWait = (st.pedWait || 0) + dt; if (st.pedWait > 5) { st.pedWait = 0; st.pedI++; if (Math.random() < 0.5) ppl.talk(p, ['좋은 바늘 있수.', '이 마을엔 젊은이가 많구먼?', '요새 낯선 손님이 많이 오우?'][st.pedI % 3], 2.6); } }
        if (!st.pedTalk && dist(p.x, p.z, S.px, S.pz) < 4 && !c.choosing()) ch.pedAsk();
        const leave = st.pedTalk === 'gu' ? st.t > st.guT + 12 : (st.rice >= 4 && st.pedTalk) || st.t > 210; if (leave) ch.pedLeave(); }
      if (st.pedState === 'tail') ch.tailStep(dt);
      if (st.pedState === 'meet') { st.meetT += dt; p.tx = p.x; p.tz = p.z; const d = dist(S.px, S.pz, p.x, p.z); if (d < 40 && c.losClear(S.px, H(S.px, S.pz) + 1.5, S.pz, p.x, H(p.x, p.z) + 1.4, p.z, 3)) st.saw += dt;
        if (st.meetT > 1 && st.meetT < 1.1) { ppl.talk(p, '(쪽지를 건넨다)', 3); ppl.talk(P.spy, '…수고했네.', 2.6); }
        if (st.meetT > 8) { st.pedState = 'gone'; st.tail = st.saw > 2.5 ? 'seen' : 'lost'; P.ped.tx = 200; P.ped.tz = 470; P.spy.tx = 204; P.spy.tz = 470; P.ped.speed = P.spy.speed = 3; document.getElementById('gap').style.display = 'none';
          if (st.tail === 'seen') { say('봇짐장수가 양복 입은 사내에게 쪽지를 건넸다 — 마을 일을 적어 간 것이다! 구장 할아버지께 알리자', null, 5); SFX.bad(); } else say('멀어서 무엇을 주고받았는지 못 보았다…', null, 3.4); } } },
    pedAsk() { st.pedAsked = true; const p = P.ped; p.look = 'me'; ppl.talk(p, '젊은이, 이 마을에 총 든 사람들이 드나든다던데… 정말이우?', 4);
      choose('낯선 봇짐장수 — 「총 든 사람들이 드나든다던데?」', [
        { ic: '🤐', t: '모른다고 한다', s: '「우린 농사짓는 사람이오.」', gain: '👣 흔적이 남지 않는다', loss: '장사꾼이 다른 집에서 더 캐묻는다', fn: () => { st.pedTalk = 'no'; ppl.talk(p, '흠… 그렇수?', 2); p.look = null; } },
        { ic: '💬', t: '부대 이야기를 해 준다', s: '그가 떡을 나눠 주며 고개를 끄덕인다', gain: '🍚 배고픔 −4', loss: '👣 흔적 +8 — 말이 새어 나간다', fn: () => { st.pedTalk = 'talk'; band('hunger', -4, '봇짐장수의 떡'); band('trace', 8, '낯선 사람에게 부대 이야기를 했다'); ppl.talk(p, '오호, 그렇구먼! 고맙수.', 2.4); p.look = null; } },
        { ic: '👴', t: '구장 할아버지께 데려간다', s: '「낯선 손님은 구장께 먼저 인사하시오.」', gain: '🏘 마을 +2 · 구장이 지켜본다', loss: '장사꾼이 서둘러 떠난다 — 따라가기 어렵다', fn: () => { st.pedTalk = 'gu'; st.guT = st.t; band('village', 2, '낯선 사람을 구장이 맞았다'); ppl.talk(p, '…아, 나는 바빠서 이만.', 2.4); p.look = null; } }], '말을 많이 하면 흔적이 남는다'); },
    pedLeave() { if (st.pedState !== 'wander') return; st.pedState = 'tail'; st.tailI = Math.max(0, TPATH.findIndex((w) => w[1] > P.ped.z + 4));   /* 서 있던 자리에서 곧장 남쪽으로 */ st.sus = 0; st.lostT = 0; st.nextLook = 6; P.ped.look = null; P.ped.speed = st.pedTalk === 'gu' ? 2.9 : 2.4;
      say('봇짐장수가 마을을 떠난다 — 서둘러 남쪽으로? 몰래 따라가 보자. 돌아보면 C 로 엎드려라', null, 4.6); SFX.drum(0.4);
      const g = document.getElementById('gap'); g.style.setProperty('--a', '22%'); g.style.setProperty('--b', '68%'); g.style.setProperty('--ic', "'🕵'"); g.querySelector('.z0').textContent = '너무 가깝다'; g.querySelector('.z1').textContent = '딱 좋다'; g.querySelector('.z2').textContent = '놓친다'; g.querySelector('.fl').textContent = '👁 장사꾼의 의심'; },
    tailStep(dt) { const p = P.ped; st.tailT = (st.tailT || 0) + dt; const W = TPATH[Math.min(st.tailI, TPATH.length - 1)]; p.tx = W[0]; p.tz = W[1];
      if (dist(p.x, p.z, W[0], W[1]) < 1.2) { if (st.tailI < TPATH.length - 1) st.tailI++; else { st.pedState = 'meet'; st.meetT = 0; P.spy.m.visible = true; P.spy.look = null; P.spy.ry = Math.atan2(p.x - P.spy.x, p.z - P.spy.z); return; } }
      /* 돌아보기 */
      if (st.lookT > 0) { st.lookT -= dt; p.tx = p.x; p.tz = p.z; p.ry = Math.atan2(S.px - p.x, S.pz - p.z); } else { st.nextLook -= dt; if (st.nextLook <= 0) { st.lookT = 2.6; st.nextLook = 7 + Math.random() * 5; ppl.talk(p, '…?', 1.4); say('장사꾼이 뒤를 돌아본다 — 엎드려!', null, 1.8); } }
      const d = dist(p.x, p.z, S.px, S.pz); st.gap = d;
      const seen = st.lookT > 0 && d < 42 && c.losClear(p.x, H(p.x, p.z) + 1.6, p.z, S.px, H(S.px, S.pz) + (S.crouch ? 0.4 : 1.5), S.pz, 3);
      if (seen) st.sus += 46 * c.exposure() * (d < 14 ? 1.8 : 1) * dt; else if (d < 12) st.sus += 9 * dt; else st.sus = Math.max(0, st.sus - 3 * dt); st.sus = clamp(st.sus, 0, 100);
      if (d <= 46) st.near = true; if (d > 46 && (st.near || st.tailT > 15)) { st.lostT += dt; if (st.lostT > 6) ch.tailEnd('lost', '봇짐장수를 놓쳤다 — 너무 멀리 떨어졌다'); } else st.lostT = 0;
      if (st.sus >= 100) ch.tailEnd('lost', '봇짐장수가 눈치챘다! 걸음을 재촉해 사라진다', true);
      const g = document.getElementById('gap'); g.style.display = 'block'; const k = clamp((d - 4) / 46, 0, 1); g.querySelector('.mk').style.left = k * 100 + '%'; g.querySelector('.fire').style.width = st.sus + '%'; g.className = 'gauge ' + (d < 12 ? 'near' : d > 35 ? 'far' : 'ok');
      g.querySelector('.lt').textContent = st.lookT > 0 ? (S.crouch ? '돌아본다 — 꼼짝 마라' : '돌아본다! — 엎드려!') : d < 12 ? '너무 가깝다 — 눈치챈다' : d > 35 ? '너무 멀다 — 놓친다' : '딱 좋다 — 이대로 따라간다'; },
    tailEnd(how, line, noticed) { st.pedState = 'gone'; st.tail = how; if (noticed) band('trace', 4, '장사꾼이 「누가 나를 따라온다」를 알았다'); P.ped.tx = 200; P.ped.tz = 470; P.ped.speed = 3.6; say(line, null, 3.6); SFX.bad(); document.getElementById('gap').style.display = 'none'; },
    report() { st.reported = true; band('trace', -6, '구장이 마을 사람들에게 말조심을 시켰다'); band('village', 3, '마을이 한마음으로 조심한다'); ppl.talk(P.gu, '그런 일이! … 오늘부터 낯선 이에게는 아무 말도 말라고 이르겠소.', 4); SFX.good(); },
    job() { if (st.ph !== 'village' || c.choosing()) return null;
      if (!st.greeted && dist(S.px, S.pz, P.gu.x, P.gu.z) < 3.4) return { key: 'gu', need: 0.8, label: '구장 할아버지께 인사', fn: () => ch.greet() };
      if (st.tail === 'seen' && !st.reported && dist(S.px, S.pz, P.gu.x, P.gu.z) < 3.4) return { key: 'rep', need: 0.8, label: '구장께 본 것을 알리기', fn: () => ch.report() };
      if (st.greeted) { for (const h of HOUSES) if (!st.gave.has(h.i) && !(h.i === 3 || h.i === 4) && dist(S.px, S.pz, h.dx, h.dz) < 2.4) return { key: 'h' + h.i, need: 1, label: '쌀 한 됫박 부탁하기', fn: () => ch.ask(h) };
        for (const h of HOUSES) if ((h.i === 3 || h.i === 4) && !st.gave.has(h.i) && dist(S.px, S.pz, h.dx, h.dz) < 2.4 && !(st.knockedField && st.knockedField.has(h.i))) return { key: 'h' + h.i, need: 0.8, label: '문 두드리기', fn: () => ch.empty(h) };
        for (let i = 0; i < 2; i++) { const f = FIELDS[i]; if (!st.gave.has(i + 3) && dist(S.px, S.pz, f[0], f[1] + 2.2) < 2.6) return { key: 'f' + i, need: 1, label: '밭에서 쌀 부탁하기', fn: () => ch.fieldAsk(i + 3) }; } }
      if (st.rice >= 3 && !st.milled && dist(S.px, S.pz, pads.mill.x, pads.mill.z) < 2.4) return { key: 'mill', need: 3, label: '디딜방아로 쌀 찧기', fn: () => ch.mill() };
      if (!st.drillDone && !st.drillOn && dist(S.px, S.pz, pads.drill.x, pads.drill.z) < 2.4) return { key: 'drill', need: 0.4, label: '아이들 줄에 서기', fn: () => { st.drillOn = true; ppl.talk(P.teach, '자, 형도 같이! 하나 둘, 셋 넷!', 2.6); } };
      if (ch.canDeliver() && dist(S.px, S.pz, pads.yard.x, pads.yard.z) < 2.6) return { key: 'yard', need: 1, label: '박 선생께 쌀 전하기', fn: () => ch.deliver() };
      if (!st.bong && dist(S.px, S.pz, P.bong.x, P.bong.z) < 3 && st.greeted) return { key: 'bong', need: 0.5, label: '봉이와 이야기', fn: () => ch.bongAsk() };
      return null; },
    greet() { st.greeted = true; SFX.knock(); band('village', 2, '구장 할아버지께 인사드렸다'); ppl.talk(P.gu, '강을 건너왔다고? 고생했네. 우리 마을은 집집이 쌀 한 됫박씩 모아 학교를 꾸리고 독립군을 돕네. 좀 거들어 주게.', 5);
      st.gave.add(0); st.rice += 1; SFX.good(); say('구장 댁에서 한 됫박. 집집마다 문간(노란 고리)에 가만히 서서 쌀을 부탁하자', null, 4.6); P.gu.look = 'me'; },
    ask(h) { if (h.i === 1) return ch.bokAsk(h); st.gave.add(h.i); st.rice += 1; SFX.knock(); SFX.good(); const v = st.vill.find((q) => q.house === h.i); if (v) ppl.talk(v.p, SAY[h.i] || '여기 있소.', 3); say(`쌀 ${st.rice}됫박 — ${st.gave.size}/8집`, null, 1.6); },
    empty(h) { (st.knockedField = st.knockedField || new Set()).add(h.i); SFX.knock(); say('빈집이다 — 밭에 나갔나 보다. 작은 지도의 밭(노란 고리)으로 가 보자', null, 3.4); },
    fieldAsk(i) { st.gave.add(i); st.rice += 1; const v = st.vill.find((q) => q.house === i); if (v) { v.p.pose = 'stand'; ppl.talk(v.p, '밭까지 오셨수? 집에 가서 꺼내 드리리다 — 한 됫박!', 3); } SFX.good(); say(`쌀 ${st.rice}됫박 — ${st.gave.size}/8집`, null, 1.6); },
    bokAsk(h) { ppl.talk(P.bok, '우리 집은 봉이 아버지가 산에 가 있어서… 쌀독이 얼마 안 남았소.', 4);
      choose('복순 어멈 — 「쌀독이 얼마 안 남았소」', [
        { ic: '🍚', t: '한 됫박을 다 받는다', s: '약속은 약속이다', gain: '쌀 +1 됫박', loss: '🏘 마을 −2 · 봉이네 끼니가 빠듯하다', fn: () => { st.gave.add(1); st.rice += 1; band('village', -2, '봉이네 쌀독을 비웠다'); ppl.talk(P.bok, '…그래요. 독립만 되면야.', 2.6); } },
        { ic: '🥣', t: '반 됫박만 받는다', s: '나머지는 아이 몫으로', gain: '쌀 +½ 됫박 · 🏘 마을 +1', loss: '쌀이 덜 모인다', fn: () => { st.gave.add(1); st.rice += 0.5; band('village', 1, '봉이네 몫을 남겼다'); ppl.talk(P.bok, '고맙소. 봉이 먹일 것은 남았네.', 2.6); } },
        { ic: '🙏', t: '받지 않는다', s: '「봉이 먹이세요. 다음 해에 주세요.」', gain: '🏘 마을 +3', loss: '쌀이 한 됫박 모자란다', fn: () => { st.gave.add(1); band('village', 3, '어려운 집의 쌀은 받지 않았다'); ppl.talk(P.bok, '…이 은혜를 어찌 갚을꼬.', 2.6); } }], '모은 쌀은 학교와 부대의 살림이 된다'); },
    bongAsk() { st.bongAsked = true; ppl.talk(P.bong, '형! 형은 독립군이에요? 총도 있어요?', 3.4);
      choose('봉이 — 「형은 독립군이에요?」', [
        { ic: '🤫', t: '「쉿, 비밀이야」', s: '손가락을 입에 댄다', gain: '봉이가 비밀을 지킨다', loss: '', fn: () => { st.bong = 'hush'; ppl.talk(P.bong, '쉿! … 저 입 무거워요!', 2.4); } },
        { ic: '📣', t: '「그래! 독립군이야」', s: '아이들이 우르르 몰려든다', gain: '아이들이 좋아한다', loss: '👣 흔적 +4 — 온 동네에 소문이 난다', fn: () => { st.bong = 'brag'; band('trace', 4, '아이들 입으로 소문이 났다'); ppl.talk(P.bong, '우와! 얘들아, 이 형 독립군이래!', 2.6); } },
        { ic: '🌾', t: '「그냥 농사꾼이야」', s: '머리를 쓰다듬는다', gain: '아무 일도 없다', loss: '', fn: () => { st.bong = 'farm'; ppl.talk(P.bong, '에이, 거짓말.', 2); } }], '누구에게 무엇을 말할까'); },
    mill() { st.milled = true; for (let i = 0; i < 4; i++) c.later(i * 0.5, () => SFX.drum(0.3)); band('village', 1, '방앗간에서 쌀을 찧었다', true); band('hunger', -4, '찧다 남은 싸라기로 죽을 쑤었다'); say('쿵, 쿵 — 디딜방아로 쌀을 찧었다. 찧은 쌀은 오래 간다', null, 3); },
    deliver() { if (st.ph !== 'village') return; c.closeChoice(); st.ph = 'done'; st.endT = 0; st.delivered = !st.timeUp; S.tension = 0; document.getElementById('gap').style.display = 'none';
      const r = st.rice; band('village', Math.round(r), `쌀 ${r}됫박 — 학교와 부대 살림`); if (st.milled) band('hunger', -2, '찧은 쌀은 오래 간다 — 부대 끼니가 든든하다', true);
      ppl.talk(P.teach, st.timeUp ? '해가 지네 — 모은 만큼만 받겠소. 고맙소.' : `${r}됫박이나! 아이들 한 철 공부는 걱정 없겠소.`, 4); SFX.good(); },
    cine() { if (st.ph === 'done') return { pos: [YARD[0] + 16, H(YARD[0], YARD[1]) + 9, YARD[1] + 18], look: [YARD[0] - 2, H(YARD[0], YARD[1]) + 1.5, YARD[1] - 4], fov: 44 }; return null; },
    tasks() { const L = [], v = st.ph === 'village', near = (list) => { let b = null, bd = 1e9; for (const q of list) { const d = dist(S.px, S.pz, q[0], q[1]); if (d < bd) { bd = d; b = q; } } return b; };
      const left = HOUSES.filter((h) => !st.gave.has(h.i)).map((h) => ((h.i === 3 || h.i === 4) && st.knockedField && st.knockedField.has(h.i) ? [FIELDS[h.i - 3][0], FIELDS[h.i - 3][1] + 2.2] : [h.dx, h.dz]));
      L.push({ id: 'gu', req: true, t: '구장 할아버지께 인사', how: '구장 곁(노란 고리)에 <b>가만히</b>', done: () => st.greeted, at: () => (v && !st.greeted ? [P.gu.x, P.gu.z] : null), tag: '👴 구장 할아버지' });
      L.push({ id: 'ped', req: true, t: '낯선 봇짐장수', how: '가까이 가면 말을 건다 — 무엇을 말할지 고른다', done: () => !!st.pedTalk || st.pedState === 'tail' || st.pedState === 'gone' || st.pedState === 'meet', at: () => (v && st.pedState === 'wander' && !st.pedTalk ? [P.ped.x, P.ped.z] : null), tag: '🎒 낯선 봇짐장수', wait: st.pedState === 'away' });
      L.push({ id: 'tail', req: true, t: '봇짐장수 몰래 따라가 보기', how: () => (st.lookT > 0 ? '돌아본다 — <kbd>C</kbd> 엎드려 가만히!' : '아래 눈금을 <b>초록 칸</b>에 — 너무 붙으면 눈치채고, 너무 떨어지면 놓친다'), done: () => st.tail !== 'none', gone: () => false, at: () => (v && (st.pedState === 'tail' || st.pedState === 'meet') ? [P.ped.x, P.ped.z] : null), tag: () => (st.pedState === 'meet' ? '👀 무엇을 주고받나?' : '🕵 봇짐장수'), wait: st.pedState === 'away' || st.pedState === 'wander' });
      L.push({ id: 'rep', req: true, t: '구장께 본 것을 알리기', how: '구장 곁에 <b>가만히</b> — 마을이 말조심을 한다', done: () => st.reported || st.tail !== 'seen', at: () => (v && st.tail === 'seen' && !st.reported ? [P.gu.x, P.gu.z] : null), tag: '👴 구장께 알리기', wait: st.tail !== 'seen' });
      L.push({ id: 'rice', req: true, t: '집집이 쌀 한 됫박', n: () => [st.gave.size, 8], how: () => (st.knockedField && [...st.knockedField].some((i) => !st.gave.has(i)) ? '빈집 사람은 밭에 있다 — 노란 고리의 밭으로' : '문간 노란 고리에 <b>가만히</b> — 여섯 됫박이면 학교에 낼 수 있다'), done: () => st.rice >= 6 || st.gave.size >= 8, at: () => (v && st.greeted && left.length ? near(left) : null), tag: '🍚 쌀 한 됫박', wait: !st.greeted });
      L.push({ id: 'yard', req: true, t: '학교 마당의 박 선생께 쌀 전하기', how: '학교 마당 노란 고리에 <b>가만히</b>', done: () => st.ph === 'done', at: () => (v && ch.canDeliver() ? [pads.yard.x, pads.yard.z] : null), tag: '🏫 박 선생', wait: !ch.canDeliver() });
      L.push({ id: 'rice8', req: false, t: '여덟 집 모두 들르기', n: () => [st.gave.size, 8], how: '밭에 나간 집은 밭으로', done: () => st.gave.size >= 8, gone: () => st.ph === 'done' && st.gave.size < 8, at: () => (v && st.greeted && left.length ? near(left) : null), tag: '🍚 남은 집' });
      L.push({ id: 'mill', req: false, t: '방앗간에서 쌀 찧기', how: '쌀이 세 됫박 넘으면 — 파란 고리에서 <b>가만히</b>', done: () => st.milled, gone: () => st.ph === 'done' && !st.milled, at: () => (v && st.rice >= 3 && !st.milled ? [pads.mill.x, pads.mill.z] : null), tag: '🏚 방앗간' });
      L.push({ id: 'drill', req: false, t: '아이들과 체조', how: '아이들 줄(파란 고리)에 서서 <b>가만히</b> — 구령에 맞춰', done: () => !!st.drillDone, gone: () => st.ph === 'done' && !st.drillDone, at: () => (v && !st.drillDone ? [pads.drill.x, pads.drill.z] : null), tag: '🙆 체조' });
      L.push({ id: 'bong', req: false, t: '봉이의 물음', how: '봉이 곁에 가면 묻는다', done: () => !!st.bong, gone: () => st.ph === 'done' && !st.bong, at: () => (v && st.greeted && !st.bong ? [P.bong.x, P.bong.z] : null), tag: '🧒 봉이' });
      return L; },
    tags(put) { if (st.ph !== 'village') return; put(YARD[0] + 4, H(YARD[0], YARD[1]) + 5, YARD[1] - 4, `🏫 학교<small>쌀 ${st.rice}됫박 모았다</small>`, ch.canDeliver() ? 'good' : '');
      if (st.pedState === 'wander' && dist(S.px, S.pz, P.ped.x, P.ped.z) < 40) put(P.ped.x, H(P.ped.x, P.ped.z) + 2.8, P.ped.z, '🎒 낯선 봇짐장수');
      if (st.pedState === 'tail') put(P.ped.x, H(P.ped.x, P.ped.z) + 2.8, P.ped.z, `🕵 ${Math.round(st.gap)}m`, st.gap < 12 ? 'hot' : '');
      for (let i = 0; i < 2; i++) if (st.knockedField && st.knockedField.has(i + 3) && !st.gave.has(i + 3)) put(FIELDS[i][0], H(FIELDS[i][0], FIELDS[i][1]) + 3, FIELDS[i][1], '🌱 밭에 나간 집'); },
    mini(g, k, X, Z) { HOUSES.forEach((h) => { g.fillStyle = st.gave.has(h.i) ? '#7ad07a' : '#ffffff'; g.fillRect(X(h.x) - 3, Z(h.z) - 3, 6, 6); }); g.fillStyle = '#ffd27a'; for (const f of FIELDS) { g.beginPath(); g.arc(X(f[0]), Z(f[1]), 3, 0, 6.28); g.fill(); }
      g.fillStyle = '#3fb46a'; g.beginPath(); g.arc(X(YARD[0]), Z(YARD[1]), 5, 0, 6.28); g.fill(); if (st.pedState === 'wander' || st.pedState === 'tail' || st.pedState === 'meet') { g.fillStyle = '#c070e0'; g.beginPath(); g.arc(X(P.ped.x), Z(P.ped.z), 4, 0, 6.28); g.fill(); } },
    finish() { if (st.done) return; st.done = true; const T = S.tags; T.rice = st.rice; T.peddler = st.pedTalk || 'none'; T.tail = st.tail; T.bong = st.bong || 'none'; T.drill = st.drillDone ? 1 : 0; T.milled = st.milled ? 1 : 0;
      const head = st.rice >= 7 && st.tail === 'seen' ? '마을이 우리 편이 되었다' : st.rice >= 6 ? '쌀을 모았다' : '모자란 채 해가 졌다';
      c.endChapter({ b0: st.b0, t0: st.t0, head,
        marks: [{ t: `쌀 ${st.rice}/8 됫박`, ok: st.rice >= 7 }, { t: { no: '장사꾼에게 모른다', talk: '장사꾼에게 말했다', gu: '구장께 데려갔다', none: '장사꾼을 못 만남' }[st.pedTalk || 'none'], ok: st.pedTalk === 'no' || st.pedTalk === 'gu' }, { t: st.tail === 'seen' ? '쪽지를 건네는 것을 봤다' : st.tail === 'lost' ? '따라가다 놓쳤다' : '따라가지 않았다', ok: st.tail === 'seen' }, { t: `👣 흔적 ${Math.round(S.band.trace)}`, ok: S.band.trace < 12 }],
        lines: [`집집이 쌀을 모아 ${st.rice}됫박을 학교에 냈다${st.gave.has(1) && st.rice % 1 ? ' — 봉이네는 반 됫박만 받았다' : ''}`,
          st.pedTalk === 'talk' ? '낯선 봇짐장수에게 부대 이야기를 했다 — 말이 어디로 새어 나갈지 모른다' : st.pedTalk === 'gu' ? '낯선 봇짐장수를 구장께 데려갔다 — 그는 서둘러 떠났다' : st.pedTalk === 'no' ? '낯선 봇짐장수에게는 모른다고 했다' : '봇짐장수와는 말을 섞지 않았다',
          st.tail === 'seen' ? '그를 몰래 따라가, 중촌 아래에서 양복 입은 사내에게 쪽지를 건네는 것을 보았다 — 구장이 마을에 말조심을 시켰다' : st.tail === 'lost' ? '그를 따라가다 놓쳤다 — 무엇을 하러 왔는지 모른다' : '',
          st.bong === 'brag' ? '봉이에게 총 이야기를 했다 — 온 동네 아이들이 다 안다' : st.bong === 'hush' ? '봉이와 비밀을 하나 나눴다' : '', st.milled ? '방앗간에서 쌀을 찧었다' : '', st.drillDone ? '학교 마당에서 아이들과 체조를 했다' : ''].filter(Boolean),
        pass: [`🏘 마을 ${Math.round(S.band.village)} — 여름에 이 마을이 우리를 숨겨 준다`, `👣 흔적 ${Math.round(S.band.trace)} — ${S.band.trace >= 15 ? '말이 새어 나갔다' : '말을 아꼈다'}`, st.tail !== 'seen' && st.pedTalk === 'talk' ? '→ 3장 밤 고갯길에 낯선 불빛이 있을지 모른다' : ''].filter(Boolean),
        hist: '역사 한 줄: 국외로 건너간 독립운동가들은 학교를 세우고 독립운동 단체를 만들었다. 이회영은 만주에 신흥 강습소(신흥 무관 학교)를 세워 독립군을 길렀다(교과서).<br><small>상촌의 학교 · 집집이 쌀 한 됫박 · 봇짐장수와 양복 입은 사내 · 마을 사람 이름은 놀이로 꾸민 것이다. 이 학교는 신흥 무관 학교가 아니라 마을 학교다.</small>', delay: 0.4 }); },
    dispose() { const g = document.getElementById('gap'); if (g) g.style.display = 'none'; } };
  return ch;
}
