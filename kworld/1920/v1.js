/* 1막 · 마을 사람 「쌀 한 됫박」 (1920년 봄 · 한낮 · 봉오동 상촌) — 설계 「큰판셋 v1」 B-3 마을 사람 · 안내 b6_brief.md
   「나」는 상촌에서 자란 열다섯 살. 어머니 · 동생 복남이와 산다. 하는 일: 밥과 짚신 · 길 안내 · 소문 듣기. 싸움터에는 못 간다(이 장에는 싸움이 없다).
   차례: 우리 집 몫 한 됫박(어머니) → 학교 종 · 박 선생의 우리말 시간(땅에 쓴 글자 넷 가운데 맞는 글자 위에 서기 · 세 번) → 봉이의 물음
        → 집집이 쌀 한 됫박(빈집은 밭으로 · 복순 어멈은 카드 · 김 노인은 쌀 대신 짚신) → 낯선 장사꾼이 다가와 묻는다(말이 많으면 👣)
        → (되물어 들은 말이 있으면) 구장께 전하기 → 마을 어귀에 강을 건너온 세 사람 → 집에서 짚신 · 감자 바구니 → 나눠 주기
        → 학교 마당까지 천천히 모셔 가기(길 안내) → 박 선생께 쌀 전하기.
   가만히 있어도 끝난다: 어머니가 됫박을 들고 나오고 · 봉이가 글자를 가리키고 · 복남이가 옆집을 돌고(마을 −1) · 장사꾼은 제가 다가오고
        · 구장이 찾아오고 · 어머니가 바구니를 나눠 주고(마을 −1) · 구장이 사람들을 데려가고 · 박 선생이 쌀을 받으러 온다.
   넘기는 값: S.tags.v1 { head, ok, rice, gave, lesson, peddler, reported, bong, shoes, fed, led, help } · 함께 읽는 값 rice · peddler · seok(석이를 맞았다) · bong. 숫자는 놀이로 꾸민 것. */
import { clamp, dist } from '../scene/kit.js';
import { model } from './art1920.js?v=1';

const YARD = [190, 248], ENTR = [177.5, 282.5], FIELD = [222, 222], LEN = 720;
const MY = 6, GU = 0, BOK = 1, KIM = 2, EMPTY = 3;
/* 집마다 사는 사람과 한마디(우리 집은 6번) */
const HH = [{ k: 'gu', say: '구장 댁 몫이다. 학교와 산 위 사람들 살림에 보태라.' }, { k: 'bok' }, { k: 'kim' }, { k: 'vil', field: true, say: '밭까지 왔구나! 집에 가서 꺼내 주마 — 한 됫박.' }, { k: 'vilw', say: '우리 집 몫이다. 많지 않아 미안하구나.' }, { k: 'vil', say: '학교가 서야 아이들이 우리말을 잊지 않지.' }, { k: 'mom' }, { k: 'vilw', say: '독립이 되는 날까지 해마다 내마.' }];
/* 우리말 시간: 땅에 쓴 글자 넷 가운데 하나 */
const LES = [{ ask: '「나라」의 첫 글자', ok: '나', opts: ['너', '나', '노', '누'], board: '나 ○' }, { ask: '「나라」의 둘째 글자', ok: '라', opts: ['러', '로', '리', '라'], board: '나 라' }, { ask: '「우리말」의 끝 글자', ok: '말', opts: ['물', '말', '멀', '몰'], board: '우 리 ○' }];
const TILE = (j) => [YARD[0] - 9 + j * 3.6, YARD[1] + 4.5];
/* 강을 건너온 세 사람 */
const NC = [{ k: 'seok', x: 174.2, z: 279.8, name: '석이', ok: '…따뜻하다. 만세를 부르던 날부터 쫓겨 다녔어. 여기서 다시 시작할래.', bare: '감자만으로도 살 것 같아. 발은… 참아 볼게.' },
  { k: 'vilw', x: 173.6, z: 282.9, name: '강 건너온 아주머니', ok: '아이 발부터 감싸야겠네. 고마워라, 고마워라.', bare: '감자를 아이와 나눠 먹을게요. 고마워요.' },
  { k: 'vil', x: 174.4, z: 286, name: '강 건너온 아저씨', ok: '얼음물에 짚신이 떠내려갔지 뭔가. 이 은혜를 어찌 갚을꼬.', bare: '감자만이라도 고맙네. 맨발로 몇 걸음 더 못 걷겠나.' }];

export default function v1(c) {
  const { S, say, cmd, band, pad, pads, ppl, choose, SFX, H, VILLAGES, THREE, ART } = c;
  const st = { ph: 'home', t: 0, pT: 0, rice: 0, gave: new Set(), knocked: false, shoes: 0, kim: false, les: { on: false, r: 0, rt: 0, score: 0, tries: 0, wrong: null, wrongT: 0, done: false }, bong: null, ped: 'away', pedTalk: null, heard: false, reported: false, met: false, basket: false, fed: 0, shod: 0, led: false, ledBy: null, lagT: 0, delivered: false, help: [], chT: 0, chDef: null, endT: 0, b0: null, t0: null };
  const P = {}, HOUSES = VILLAGES.sang.map(([x, z], i) => ({ i, x, z, dx: x + (x < 184 ? 5.5 : -5.5), dz: z })), MYH = HOUSES[MY];
  const DOOR = [MYH.dx + 1.2, MYH.dz + 2.4];
  const fmt = (r) => (r % 1 ? `${Math.floor(r)}됫박 반` : `${r}됫박`);
  const prog = () => { st.pT = 0; };
  const helpOnce = (k, line, cost = 1) => { st.help.push(k); if (cost) band('village', -cost, line); prog(); };
  const ch = {
    id: 'v1', title: '쌀 한 됫박', when: '1920년 봄 · 한낮', place: '봉오동 상촌', len: LEN, region: [110, 130, 280, 400], miniR: [140, 150, 240, 320], zones: ['sang', 'jang'], yaw: 0,
    goal: '우리 마을의 봄 — 집집이 쌀 한 됫박을 모아 학교에, 강을 건너온 사람들을 맞기', idle: '봄볕이 따뜻하다',
    get st() { return st; }, YARD, ENTR, FIELD, HOUSES, NC, LES, TILE, DOOR,
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      S.px = DOOR[0] + 3.5; S.pz = DOOR[1] + 6.5; S.pdir2 = Math.PI;
      c.setLight({ sun: [0xfff0d4, 2.4], hemi: [0xeef2ff, 1.28, 0x7a7a5a], fog: [0xdfe4e6, 150, 640], sky: [0x6aa2dc, 0xe8eef0, 0xfff2d4, [-0.4, 0.7, 0.4], 0.3], clouds: [0xffffff, 0.85], exp: 1.08 });
      ch.sunOff = [-40, 90, 40];
      ch.dressSpring();
      /* 우리 집: 어머니 · 동생 복남이 */
      P.mom = ppl.cast('vilw', DOOR[0], DOOR[1], Math.PI / 2, { name: '어머니', role: '우리 집', shirt: 0xf0e6d0 }); P.mom.quiet = true; P.mom.look = 'me';
      P.sib = ppl.cast('kid', S.px - 1.6, S.pz + 1.2, Math.PI, { name: '복남이', role: '내 동생(일곱 살)', small: 0.62, speed: 4.6 }); P.sib.quiet = true;
      /* 학교: 박 선생 · 아이들(봉이) */
      P.teach = ppl.cast('teach', YARD[0] + 2.5, YARD[1] - 1.5, 0); P.teach.look = 'me'; P.teach.quiet = true;
      st.kids = []; for (let i = 0; i < 5; i++) { const k = ppl.cast(i === 0 ? 'bong' : 'kid', YARD[0] - 6 + i * 3, YARD[1] + 9.5, Math.PI, { speed: 2.2 }); k.quiet = true; st.kids.push(k); }
      P.bong = st.kids[0];
      /* 이웃들 */
      st.vill = []; HOUSES.forEach((h) => { const d = HH[h.i]; if (h.i === MY) return; pad('h' + h.i, h.dx, h.dz, 0xffcf4d, 1.9);
        if (d.field) { const p = ppl.cast(d.k, FIELD[0], FIELD[1], 1.3); p.pose = 'bent'; p.quiet = true; st.vill.push({ p, house: h.i, field: true }); return; }
        const p = ppl.cast(d.k, h.dx + (h.x < 184 ? -0.8 : 0.8), h.dz + 1.2, h.x < 184 ? Math.PI / 2 : -Math.PI / 2); p.quiet = true; p.look = 'me'; st.vill.push({ p, house: h.i }); });
      P.gu = st.vill.find((v) => v.house === GU).p; P.bok = st.vill.find((v) => v.house === BOK).p; P.kim = st.vill.find((v) => v.house === KIM).p;
      pad('field', FIELD[0], FIELD[1] + 2.2, 0xffcf4d, 2); pad('mom', DOOR[0] + 0.4, DOOR[1] + 1.4, 0xffcf4d, 1.9); pad('yard', YARD[0], YARD[1] + 1.8, 0xffcf4d, 2.2); pad('meet', ENTR[0], ENTR[1], 0xffcf4d, 2.2);
      LES[0].opts.forEach((_, j) => { const [x, z] = TILE(j); pad('t' + j, x, z, 0xffffff, 1.5); });
      /* 낯선 장사꾼 — 나중에 남쪽 어귀로 들어온다 */
      P.ped = ppl.cast('ped', 176, 312, Math.PI); P.ped.m.visible = false; P.ped.quiet = true; P.ped.speed = 2.2;
      const pk = c.firstArt('ga_peddler_pack', 'cs_pack'); if (ART[pk]) P.ped.m.add(c.art(pk, { bundle: 0x8a6a9a, cloth: 0x8a6a9a }));
      /* 강을 건너온 사람들 — 나중에 어귀에 앉아 있다 */
      st.nc = NC.map((n, i) => { const p = ppl.cast(n.k, n.x, n.z, Math.PI / 2, n.k === 'seok' ? {} : { name: n.name, role: '강을 건너온 사람', shirt: i === 1 ? 0xd8d0c0 : 0xb8b0a0, pants: 0x8a8678 }); p.quiet = true; p.pose = 'kneel'; p.m.visible = false; p.speed = 2.6; return { ...n, i, p, food: false, shoe: false }; });
      P.child = ppl.cast('kid', NC[1].x - 1.1, NC[1].z + 0.4, Math.PI, { name: '아주머니의 아이', small: 0.56, speed: 2.6 }); P.child.quiet = true; P.child.pose = 'kneel'; P.child.m.visible = false;
      /* 바구니(들고 다닐 때만) */
      st.basketM = model('y_hand_basket') || new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.18, 0.28, 10), new THREE.MeshStandardMaterial({ color: 0xa8844e, roughness: 0.9 })); st.basketM.position.set(0.42, 0.85, 0.18); st.basketM.visible = false; if (c.me) c.me.add(st.basketM);
      c.later(0.8, () => ppl.talk(P.mom, '구장 댁에서 집집이 쌀을 모은단다. 우리 집 몫부터 가져가렴.', 4.4));
      c.later(5.4, () => say('오늘은 상촌이 쌀을 모으는 날 — 어머니(노란 고리) 곁에 가만히 서자', null, 4));
    },
    /* 이른 봄 상촌: 진달래 · 살구꽃 · 버드나무 · 밭고랑 · 산 위 눈 · 칠판 · 멍석 */
    dressSpring() { const F = c.firstArt, put1 = (n, x, z, ry, s) => (n && ART[n] ? c.putArt(n, x, z, ry, s) : null);
      const az = [F('ga_azalea'), F('ga_azalea_b', 'ga_azalea')].filter((n) => ART[n]);
      if (az.length) { let k = 0; for (let i = 0; i < 260 && k < 60; i++) { const x = 110 + (i * 53 % 170), z = 130 + (i * 97 % 260), up = H(x, z) - c.floorAt(x, z); if (up < 3 || up > 22 || c.slopeAt(x, z) > 1.25) continue; put1(az[k % az.length], x, z, i, 0.8 + (i % 4) * 0.15); k++; } }
      const ap = F('ga_apricot'); if (ART[ap]) HOUSES.forEach((h, i) => { if (i % 2 === 0) put1(ap, h.x + (h.x < 184 ? -7 : 7), h.z - 5, i, 0.9 + (i % 3) * 0.1); });
      const wl = F('ga_willow'); if (ART[wl]) for (const [x, z] of [[156, 214], [148, 238], [204, 262], [158, 302]]) put1(wl, x, z, x, 1);
      const fu = F('ga_furrow'); if (ART[fu]) for (const [x, z, r] of [[222, 222, 0.2], [150, 192, -0.3], [204, 158, 0.1], [214, 250, 0.4]]) put1(fu, x, z, r, 1);
      const sn = [F('ga_snow_patch'), F('ga_snow_patch_b', 'ga_snow_patch')].filter((n) => ART[n]); if (sn.length) for (let i = 0; i < 40; i++) { const x = 100 + (i * 71 % 190), z = 100 + (i * 37 % 220), up = H(x, z) - c.floorAt(x, z); if (up < 16) continue; put1(sn[i % sn.length], x, z, i, 0.9 + (i % 3) * 0.3); }
      const bd = F('ga_board'); if (ART[bd]) put1(bd, YARD[0] + 5.5, YARD[1] - 2.5, Math.PI + 0.25, 1);
      const mt = F('ga_mat'); if (ART[mt]) put1(mt, YARD[0], YARD[1] + 9.8, 0, 1.4);
      const jr = F('bo_jars'); if (ART[jr]) put1(jr, MYH.dx - 2.4, MYH.dz + 4.2, 0.6, 0.9);
      const sk = F('ga_sack_pile'); if (ART[sk]) put1(sk, YARD[0] + 7, YARD[1] - 4, 0.4, 0.9); },
    /* 채우기 3: 마감 칩 */
    clock() { if (st.ph === 'done') return null; return { id: 'v1day', what: '해 지기 전에 — 쌀 모아 학교로', left: LEN - st.t, total: LEN, loss: '해가 지면 — 모은 만큼만 학교에', who: '어머니', hurry: '해가 기운다 — 남은 집을 서둘러 돌자', noIntro: st.t < 3 }; },
    timeK() { return clamp(1 - st.t / LEN, 0, 1); },
    update(dt) {
      st.t += dt; st.pT += dt;
      if (c.choosing()) { st.chT += dt; if (st.chT > 18 && st.chDef) { const f = st.chDef; st.chDef = null; st.chT = 0; c.closeChoice(); f(); ch.advance(); } } else st.chT = 0;
      ch.sib(dt); ch.kidsStep(); ch.fieldStep();
      if (st.ph === 'home' && st.pT > 18) { ch.homeRice(true); }
      if (st.ph === 'lesson') ch.lessonStep(dt);
      if (st.ph === 'rice' || st.ph === 'river') { if (st.ph === 'rice' && st.pT > 22 && !c.choosing() && st.ped !== 'come') ch.sibCollect(); }
      ch.pedStep(dt);
      if (st.pedTalk === 'listen' && !st.reported) { st.repT = (st.repT || 0) + dt; if (st.repT > 25) { P.gu.tx = S.px + 1.4; P.gu.tz = S.pz + 1; P.gu.speed = 2.6; if (dist(P.gu.x, P.gu.z, S.px, S.pz) < 2.6 && !c.choosing()) { ppl.talk(P.gu, '얘야, 장사꾼이 뭐라더냐? 내가 찾아왔다.', 2.6); ch.report(); } } }
      if (st.ph === 'river') ch.riverHelp();
      if (st.ph === 'lead') ch.leadStep(dt);
      if (st.ph === 'deliver') { if (st.pT > 25) { P.teach.tx = S.px + 1.4; P.teach.tz = S.pz - 1; P.teach.speed = 2.8; if (dist(P.teach.x, P.teach.z, S.px, S.pz) < 2.8) { helpOnce('teach', '박 선생이 쌀을 받으러 찾아왔다', 0); ch.deliver(); } } }
      if (st.ph === 'done') { st.endT += dt; if (st.endT > 4.5) ch.finish(); }
      if (st.t > LEN && st.ph !== 'done' && !c.choosing()) { st.timeUp = true; ch.deliver(); }
      ch.advance();
      /* 고리 */
      const ricePh = st.ph === 'rice' || st.ph === 'river';
      HOUSES.forEach((h) => { const q = pads['h' + h.i]; if (q) q.m.visible = ricePh && !st.gave.has(h.i) && !(h.i === EMPTY && st.knocked); });
      pads.field.m.visible = ricePh && st.knocked && !st.gave.has(EMPTY);
      pads.mom.m.visible = st.ph === 'home' || (st.ph === 'river' && st.met && !st.basket);
      pads.yard.m.visible = (st.ph === 'lesson' && !st.les.on) || st.ph === 'lead' || st.ph === 'deliver';
      pads.meet.m.visible = st.ph === 'river' && !st.met;
      for (let j = 0; j < 4; j++) { const q = pads['t' + j]; q.m.visible = st.ph === 'lesson' && st.les.on && !st.les.done; }
      S.tension = 0;
    },
    /* 복남이: 형을 졸졸 따라다닌다(수업 때는 아이들 곁) */
    sib(dt) { const p = P.sib; if (st.ph === 'done') { p.tx = YARD[0] - 3; p.tz = YARD[1] + 6; return; } if (st.sibTask) return;
      const d = dist(p.x, p.z, S.px, S.pz); if (d > 30) { p.x = S.px + 2; p.z = S.pz + 2; } if (d > 2.6) { const a = Math.atan2(p.x - S.px, p.z - S.pz); p.tx = S.px + Math.sin(a) * 1.8; p.tz = S.pz + Math.cos(a) * 1.8; p.speed = d > 8 ? 6 : 4.2; } else { p.tx = p.x; p.tz = p.z; } },
    kidsStep() { const on = st.ph === 'lesson' && st.les.on && !st.les.done; st.kids.forEach((k, i) => { if (k === P.bong && (st.bongPoint || st.bongCome)) return; k.pose = on || st.ph === 'done' ? 'kneel' : 'stand'; if (!on && st.ph !== 'done' && i > 0) { const a = S.t * 0.6 + i * 1.3; k.tx = YARD[0] - 3 + Math.sin(a) * 4; k.tz = YARD[1] + 10 + Math.cos(a) * 2; } else { k.tx = YARD[0] - 6 + i * 3; k.tz = YARD[1] + 9.5; } }); },
    fieldStep() { const v = st.vill.find((q) => q.field); if (v && !st.gave.has(EMPTY)) v.p.pose = Math.sin(S.t * 1.6) > 0 ? 'bent' : 'stand'; },
    /* 단계 넘기기 — 한 일 바로 뒤에도 부른다(할 일이 비지 않게) */
    advance() {
      if (st.ph === 'rice') { if (st.ped === 'away' && (st.gave.size >= 3 || st.rice >= 3 || st.t - st.riceT0 > 50)) ch.pedArrive();
        if ((st.rice >= 5 || st.gave.size >= 7) && st.pedTalk && (st.pedTalk !== 'listen' || st.reported) && !c.choosing()) ch.riverStart(); }
      if (st.ph === 'river' && st.met && st.basket && st.fed >= 3) ch.leadStart();
    },
    homeRice(helped) { if (st.ph !== 'home') return; st.rice += 1; st.gave.add(MY); SFX.good(); prog();
      if (helped) { P.mom.tx = S.px + 1.2; P.mom.tz = S.pz; ppl.talk(P.mom, '얘가 멍하니 서서는! 자, 우리 집 한 됫박.', 3); } else ppl.talk(P.mom, '자, 우리 집 한 됫박. 쏟지 말고 잘 들고 다니렴.', 3.2);
      st.ph = 'lesson'; st.lesT0 = st.t; c.later(helped ? 3 : 1.5, () => { P.mom.tx = DOOR[0]; P.mom.tz = DOOR[1]; });
      c.later(1.2, () => { for (let i = 0; i < 3; i++) c.later(i * 0.45, () => SFX.drum(0.25)); say('땡, 땡 — 학교 종이다. 쌀을 모으기 전에 우리말 시간! 학교 마당(노란 고리)으로', null, 4.2); });
      cmd('복남이', '형, 종 쳤어! 박 선생님이 오늘은 글자 놀이 한대!', 3.4); },
    /* ───── 우리말 시간 ───── */
    lessonStart() { const L = st.les; if (L.on) return; L.on = true; L.r = 0; L.rt = 0; prog(); SFX.page();
      ppl.talk(P.teach, '자, 앉거라. 오늘은 우리 글자 놀이다. 내가 말하는 글자를 땅에서 찾아 그 위에 서 보아라.', 4.6); c.later(4.8, () => ch.lessonAsk()); },
    lessonAsk() { const L = st.les; if (L.done) return; L.rt = 0; L.tries = 0; L.wrong = null; st.bongPoint = false; ppl.talk(P.teach, `${LES[L.r].ask}를 찾아라!`, 3.4); say(`${LES[L.r].ask} — 땅에 쓴 글자 넷 가운데 하나 위에 서기`, null, 3); },
    lessonStep(dt) { const L = st.les; if (!L.on) { if (dist(S.px, S.pz, pads.yard.x, pads.yard.z) < 3 || st.t - st.lesT0 > 25) ch.lessonStart(); return; } if (L.done) return;
      L.rt += dt; if (L.wrongT > 0) L.wrongT -= dt;
      if (L.rt > 22 && L.rt < 100) { L.rt = 100; st.bongPoint = true; const j = LES[L.r].opts.indexOf(LES[L.r].ok), [x, z] = TILE(j); P.bong.tx = x; P.bong.tz = z + 1.4; ppl.talk(P.bong, `형, 이거! 「${LES[L.r].ok}」!`, 2.6); st.help.push('bong' + L.r); c.later(2.6, () => ch.lessonNext(false)); } },
    tileStep(j) { const L = st.les, R = LES[L.r], g = R.opts[j]; L.tries++; prog();
      if (g === R.ok) { SFX.good(); ppl.talk(P.teach, L.tries === 1 ? `옳지! 「${g}」.` : `그렇지, 「${g}」!`, 2); ch.lessonNext(L.tries === 1); }
      else { SFX.knock(); L.wrong = j; L.wrongT = 1.6; ppl.talk(P.teach, `그건 「${g}」구나. 입을 크게 — 「${R.ok}」!`, 2.6); } },
    lessonNext(first) { const L = st.les; if (L.done || L.rt === -1) return; if (first) L.score++; L.r++; L.rt = -1;
      if (L.r >= LES.length) { L.done = true; st.bongPoint = false; if (L.score >= 2) band('village', 1, '아이들이 우리말을 배운다 — 마을이 학교를 믿는다');
        ppl.talk(P.teach, L.score >= 2 ? '잘했다. 우리말을 잊지 않으면 나라도 잊지 않는 법이다.' : '괜찮다. 내일 또 하자. 우리말은 날마다 쓰면 는다.', 4); c.later(4.4, () => ch.bongAsk()); return; }
      c.later(1.4, () => ch.lessonAsk()); },
    bongAsk() { if (st.bong) return; st.bongCome = true; P.bong.tx = S.px + 1.2; P.bong.tz = S.pz + 1.2; ppl.talk(P.bong, '형, 산에 총 든 아저씨들 있다며? 형은 봤어?', 3.4);
      const def = () => { st.bong = 'none'; ppl.talk(P.bong, '…치, 대답도 안 해 주고.', 2); ch.riceStart(); };
      st.chDef = def; choose('봉이 — 「산에 총 든 아저씨들 있다며?」', [
        { ic: '🤫', t: '「쉿 — 그런 건 크게 말하는 거 아냐」', s: '손가락을 입에 댄다', gain: '봉이가 입을 다문다', loss: '', fn: () => { st.chDef = null; st.bong = 'hush'; ppl.talk(P.bong, '쉿! … 나 입 무거워!', 2.4); ch.riceStart(); } },
        { ic: '📣', t: '「응! 북쪽 골에 있어. 우리가 밥도 해 줘」', s: '아이들이 우르르 몰려든다', gain: '아이들이 신난다', loss: '👣 흔적 +4 — 온 동네 아이들 입에 오른다', fn: () => { st.chDef = null; st.bong = 'brag'; band('trace', 4, '아이들 입으로 소문이 났다'); ppl.talk(P.bong, '우와! 얘들아, 북쪽 골에 총 든 아저씨들 있대!', 2.8); ch.riceStart(); } },
        { ic: '🌾', t: '「몰라, 사냥꾼 아저씨들이겠지」', s: '머리를 쓰다듬는다', gain: '아무 일도 없다', loss: '', fn: () => { st.chDef = null; st.bong = 'farm'; ppl.talk(P.bong, '에이, 거짓말.', 2); ch.riceStart(); } }], '누구에게 무엇을 말할까'); },
    riceStart() { if (st.ph !== 'lesson') return; st.bongCome = false; st.ph = 'rice'; st.riceT0 = st.t; prog(); c.refreshTasks(); P.bong.tx = YARD[0] - 6; P.bong.tz = YARD[1] + 9.5;
      c.later(0.6, () => cmd('박 선생', '이제 쌀을 모아 오너라. 집집이 한 됫박씩 — 다섯 됫박이 모이면 학교로.', 4)); c.later(4.8, () => say('집집이 문간(노란 고리)에 가만히 서서 쌀 한 됫박을 부탁하자', null, 3.6)); },
    /* ───── 집집이 쌀 한 됫박 ───── */
    ask(h) { prog(); if (h.i === BOK) return ch.bokAsk(); if (h.i === KIM) return ch.kimAsk(); if (h.i === EMPTY) { st.knocked = true; SFX.knock(); say('빈집이다 — 밭에 나갔나 보다. 밭(노란 고리)으로 가 보자', null, 3.2); return; }
      st.gave.add(h.i); st.rice += 1; SFX.knock(); SFX.good(); const v = st.vill.find((q) => q.house === h.i); if (v) ppl.talk(v.p, HH[h.i].say || '여기 있다.', 3); say(`쌀 ${fmt(st.rice)} — ${st.gave.size}/8집`, null, 1.8); ch.advance(); },
    fieldAsk() { prog(); st.gave.add(EMPTY); st.rice += 1; const v = st.vill.find((q) => q.field); if (v) { v.p.pose = 'stand'; ppl.talk(v.p, HH[EMPTY].say, 3); } SFX.good(); say(`쌀 ${fmt(st.rice)} — ${st.gave.size}/8집`, null, 1.8); ch.advance(); },
    kimAsk() { st.gave.add(KIM); st.kim = true; st.shoes += 2; SFX.good(); ppl.talk(P.kim, '쌀독은 비었고… 대신 겨우내 삼은 짚신이 있네. 강 건너오는 사람들 발이 성할 날이 없지. 두 켤레 가져가게.', 4.6); say(`김 노인 댁 — 쌀 대신 짚신 두 켤레 (${st.gave.size}/8집)`, null, 2.6); ch.advance(); },
    bokAsk() { ppl.talk(P.bok, '봉이 아버지가 산에 가 있어서… 쌀독이 얼마 안 남았구나.', 4);
      const def = () => { st.gave.add(BOK); st.rice += 0.5; band('village', 1, '봉이네 몫을 남겼다'); ppl.talk(P.bok, '반만 주마. 봉이 먹일 것은 남겨야지.', 2.6); };
      st.chDef = def; choose('복순 어멈 — 「쌀독이 얼마 안 남았구나」', [
        { ic: '🍚', t: '한 됫박을 다 받는다', s: '약속은 약속이다', gain: '쌀 +1 됫박', loss: '🏘 마을 −2 · 봉이네 끼니가 빠듯하다', fn: () => { st.chDef = null; st.gave.add(BOK); st.rice += 1; band('village', -2, '봉이네 쌀독을 비웠다'); ppl.talk(P.bok, '…그래, 독립만 되면야.', 2.6); ch.advance(); } },
        { ic: '🥣', t: '반 됫박만 받는다', s: '나머지는 봉이 몫으로', gain: '쌀 +½ 됫박 · 🏘 마을 +1', loss: '쌀이 덜 모인다', fn: () => { st.chDef = null; def(); ch.advance(); } },
        { ic: '🙏', t: '받지 않는다', s: '「봉이 먹이세요. 가을에 주세요.」', gain: '🏘 마을 +3', loss: '쌀이 한 됫박 모자란다', fn: () => { st.chDef = null; st.gave.add(BOK); band('village', 3, '어려운 집의 쌀은 받지 않았다'); ppl.talk(P.bok, '…이 고마움을 어찌 갚을꼬.', 2.6); ch.advance(); } }], '모은 쌀은 학교 살림과 산 위 사람들의 끼니가 된다'); },
    /* 가만히 있으면 복남이가 옆집을 돈다(마을 −1) */
    sibCollect() { const left = HOUSES.filter((h) => h.i !== MY && !st.gave.has(h.i)); if (!left.length) return; const order = [7, 5, 4, GU, EMPTY, BOK, KIM], i = order.find((k) => left.some((h) => h.i === k)); if (i == null) return;
      st.gave.add(i); if (i === KIM) { st.kim = true; st.shoes += 2; } else st.rice += i === BOK ? 0.5 : 1; if (i === EMPTY) st.knocked = true;
      helpOnce('sib' + i, '내가 할 일을 동생이 대신 했다'); cmd('복남이', i === KIM ? '형! 김 할아버지가 짚신 두 켤레 줬어!' : '형! 내가 옆집 가서 받아 왔어! 헤헤.', 3); say(`쌀 ${fmt(st.rice)} — ${st.gave.size}/8집 (복남이가 대신)`, null, 2.2); ch.advance(); },
    /* ───── 낯선 장사꾼 ───── */
    pedArrive() { if (st.ped !== 'away') return; st.ped = 'come'; st.pedT = 0; P.ped.m.visible = true; P.ped.x = 176; P.ped.z = 312; say('낯선 봇짐장수가 마을에 들어온다 — 이 골짜기 사람이 아니다', null, 3.4); SFX.page(); c.later(2, () => cmd('복남이', '형, 저 아저씨 누구야? 처음 봐.', 2.8)); },
    pedStep(dt) { const p = P.ped; if (st.ped === 'come') { st.pedT += dt; p.tx = S.px + 1.6; p.tz = S.pz + 1.6; p.speed = st.pedT > 30 ? 3.4 : 2.2; if ((st.pedT | 0) % 9 === 4 && st.pedT % 9 < 4 + dt) ppl.talk(p, ['좋은 바늘 있수. 실도 있고.', '여보게, 잠깐만!', '이 마을엔 젊은이가 많구먼?'][(st.pedT / 9 | 0) % 3], 2.4);
        if (dist(p.x, p.z, S.px, S.pz) < 3.4 && !c.choosing()) ch.pedAsk(); }
      if (st.ped === 'leave') { p.tx = 186; p.tz = 380; p.speed = 3; if (p.z > 340) { st.ped = 'gone'; p.m.visible = false; ch.advance(); } } },
    pedAsk() { st.ped = 'ask'; const p = P.ped; p.tx = p.x; p.tz = p.z; p.look = 'me'; ppl.talk(p, '얘야, 이 골짜기에 총 든 사람들이 드나든다던데… 어느 집에서 밥을 해 주니?', 4.4);
      const leave = () => { st.ped = 'leave'; p.look = null; ch.advance(); c.refreshTasks(); };
      const def = () => { st.pedTalk = 'no'; ppl.talk(p, '흠… 그렇구먼.', 2); cmd('복남이', '(형 손을 꼭 잡는다)', 2); leave(); };
      st.chDef = def; choose('낯선 봇짐장수 — 「어느 집에서 밥을 해 주니?」', [
        { ic: '🤐', t: '「저는 잘 몰라요」', s: '고개를 젓는다', gain: '👣 흔적이 남지 않는다', loss: '', fn: () => { st.chDef = null; def(); } },
        { ic: '💬', t: '묻는 대로 다 말해 준다', s: '「우리 집이랑 구장 댁이요! 쌀도 모아요」', gain: '엿 한 가락을 받는다', loss: '👣 흔적 +8 — 우리 마을 일이 새어 나간다', fn: () => { st.chDef = null; st.pedTalk = 'talk'; band('trace', 8, '낯선 사람에게 마을 일을 다 말했다'); ppl.talk(p, '오호, 그렇구먼! 착하기도 하지. 옜다, 엿.', 2.6); leave(); } },
        { ic: '👂', t: '되물어 본다', s: '「아저씨는 어디서 오셨어요?」', gain: '그의 말을 듣는다 — 구장께 알리면 마을이 조심한다', loss: '👣 흔적 +3 — 말을 조금 섞었다', fn: () => { st.chDef = null; st.pedTalk = 'listen'; st.heard = true; band('trace', 3, '낯선 사람과 말을 섞었다');
          ppl.talk(p, '나? 강 건너 장터에서 왔지. 거기 순사 나리가 이 골짜기 일을 알아 오면 값을 쳐준다더구먼… 아, 아니다, 아무것도 아니다.', 5.2); c.later(5.4, () => say('들었다 — 장사꾼은 이 골짜기 일을 알아 가려는 사람이다. 구장 할아버지께 알리자', null, 4)); leave(); } },
        { ic: '👴', t: '구장 할아버지께 모셔 간다', s: '「손님은 구장 어른께 먼저 인사하셔야 해요」', gain: '🏘 마을 +2 · 구장이 지켜본다', loss: '그가 서둘러 떠난다 — 아무것도 못 듣는다', fn: () => { st.chDef = null; st.pedTalk = 'gu'; band('village', 2, '낯선 사람을 구장께 모셔 갔다'); ppl.talk(p, '…아, 나는 바빠서 이만.', 2.4); leave(); } }], '말을 많이 하면 흔적이 남는다'); },
    report() { if (st.reported) return; st.reported = true; prog(); c.refreshTasks(); band('trace', -3, '구장이 마을에 말조심을 시켰다'); band('village', 3, '마을이 한마음으로 조심한다'); ppl.talk(P.gu, '그런 말을 하더냐! … 오늘부터 낯선 이에게는 아무 말도 말라고 집집이 이르겠다. 잘 들었다.', 4.4); SFX.good(); P.gu.speed = 2.2; c.later(5, () => { const h = HOUSES[GU]; P.gu.tx = h.dx - 0.8; P.gu.tz = h.dz + 1.2; }); ch.advance(); },
    /* ───── 강을 건너온 사람들 ───── */
    riverStart() { if (st.ph !== 'rice') return; st.ph = 'river'; st.rT = 0; prog(); c.refreshTasks(); for (const n of st.nc) n.p.m.visible = true; P.child.m.visible = true;
      cmd('복남이', '형! 마을 어귀에 낯선 사람들이 왔어! 강을 건너왔대 — 발이 다 젖었어!', 4); c.later(4.4, () => say('마을 어귀(노란 고리)로 — 강을 건너온 사람들을 맞자', null, 3.4)); },
    meet() { st.met = true; prog(); SFX.page(); const s = st.nc[0].p; ppl.talk(s, '여기가 상촌이야? 얼음 풀린 두만강을 밤새 건넜어. 짚신은 강물에 떠내려가고…', 4.4);
      c.later(4.6, () => say(st.basket ? '바구니의 짚신과 감자를 한 사람씩 나눠 주자' : '맨발에 배도 고프다 — 집에서 어머니께 짚신과 감자를 받아 오자', null, 3.8)); ch.advance(); },
    basketGet(helped) { st.basket = true; st.shoes += 1; st.basketM.visible = !helped; prog(); SFX.good();
      if (!helped) ppl.talk(P.mom, st.kim ? '감자 셋 쪄 두었다. 짚신은 우리 집에 한 켤레뿐인데 — 김 노인 짚신까지 있으면 되겠구나.' : '감자 셋 쪄 두었다. 짚신은 한 켤레뿐이구나… 김 노인 댁에 삼아 둔 짚신이 있을 게다.', 4.6);
      say(`🧺 감자 셋 · 짚신 ${st.shoes}켤레`, null, 2.4); ch.advance(); },
    give(n, by) { n.food = true; st.fed++; if (st.shoes > 0) { st.shoes--; n.shoe = true; st.shod++; } n.p.pose = 'stand'; prog(); SFX.good(); if (n.i === 1) P.child.pose = 'stand';
      ppl.talk(n.p, n.shoe ? n.ok : n.bare, 3.8); if (!by) say(`${n.name}에게 감자${n.shoe ? '와 짚신' : ''} — ${st.fed}/3`, null, 2); if (st.fed >= 3) st.basketM.visible = false; ch.advance(); },
    /* 가만히 있으면: 구장이 먼저 맞고 · 어머니가 바구니를 들고 나와 나눠 준다 */
    riverHelp() { if (c.choosing() || st.pT < 22) return;
      if (!st.met) { helpOnce('meet', '구장이 먼저 어귀에 나가 사람들을 맞았다'); ch.meet(); cmd('구장', '먼 길 오셨소. 이 마을에서 쉬어 가시오.', 3); return; }
      if (!st.basket) { helpOnce('basket', '', 0); ch.basketGet(true); P.mom.x = ENTR[0] + 2; P.mom.z = ENTR[1] + 2; P.mom.tx = P.mom.x; P.mom.tz = P.mom.z; ppl.talk(P.mom, '얘는 어딜 갔누. 내가 들고 나왔다.', 3); return; }
      const n = st.nc.find((q) => !q.food); if (n) { helpOnce('give' + n.i, '어머니가 대신 나눠 주었다'); P.mom.tx = n.p.x + 1.2; P.mom.tz = n.p.z - 1; ch.give(n, 'mom'); } },
    leadStart() { if (st.ph !== 'river') return; st.ph = 'lead'; st.lT = 0; prog(); c.refreshTasks(); for (const n of st.nc) { n.p.pose = 'stand'; n.p.look = null; } P.child.pose = 'stand'; P.mom.tx = DOOR[0]; P.mom.tz = DOOR[1];
      c.later(1.6, () => ppl.talk(st.nc[0].p, '학교에 가면 구장 어른을 뵐 수 있다고? 앞장서 줘. 우린 길을 몰라.', 3.8)); c.later(5.6, () => say('학교 마당까지 길 안내 — 천천히 걸어야 지친 사람들이 따라온다', null, 3.6));
      P.gu.tx = YARD[0] - 3; P.gu.tz = YARD[1] + 0.5; P.gu.speed = 2.4; },
    /* 길 안내: 세 사람이 줄지어 나를 따라온다 — 너무 멀어지면 멈춰 기다린다 */
    leadStep(dt) { st.lT += dt; const by = st.ledBy; let prev = by ? { x: P.gu.x, z: P.gu.z } : { x: S.px, z: S.pz }, far = 0;
      if (by) { P.gu.tx = YARD[0] - 3; P.gu.tz = YARD[1] + 1; }
      const yd = (q) => dist(q.x, q.z, YARD[0], YARD[1] + 2), home = yd(st.nc[0].p) < 16 && (by ? yd(P.gu) < 6 : yd({ x: S.px, z: S.pz }) < 10);
      if (home) st.home = true;
      st.nc.forEach((n, i) => { const p = n.p, d = dist(p.x, p.z, prev.x, prev.z), lead0 = i === 0 && !by && !st.home && d > 16; if (st.home) { p.tx = YARD[0] - 4 + i * 2.4; p.tz = YARD[1] + 4; p.speed = 2.7; prev = p; return; }
        if (lead0) far = d; if (d > 2.2) { const a = Math.atan2(p.x - prev.x, p.z - prev.z); p.tx = prev.x + Math.sin(a) * 2; p.tz = prev.z + Math.cos(a) * 2; p.speed = lead0 ? 2.2 : d > 5 ? 4.4 : 2.7; } else { p.tx = p.x; p.tz = p.z; }
        prev = p; });
      P.child.tx = st.nc[1].p.x + 0.9; P.child.tz = st.nc[1].p.z + 0.6; P.child.speed = 2.9;
      st.far = far; if (far) { st.lagT += dt; if (st.lagT > 3) { st.lagT = -6; ppl.talk(st.nc[0].p, '조금만 천천히… 다리가 얼어서.', 2.4); } } else st.lagT = Math.min(st.lagT, 0);
      if (st.nc[0].p.moving || st.nc[2].p.moving) st.pT = Math.min(st.pT, 4);
      if (!by && st.pT > 30) { st.ledBy = 'gu'; helpOnce('lead', '구장이 대신 사람들을 학교로 데려갔다'); P.gu.x = st.nc[0].p.x + 2; P.gu.z = st.nc[0].p.z - 2; cmd('구장', '내가 모시고 가마. 이쪽이오.', 3); }
      if (st.home && st.nc.every((n) => yd(n.p) < 8)) { st.led = !by; st.ph = 'deliver'; prog(); c.refreshTasks(); ppl.talk(P.gu, '먼 길 오셨소. 오늘부터 상촌 사람이오.', 3.2); c.later(1, () => { if (st.ph === 'deliver') say('박 선생께 모은 쌀을 전하자 — 학교 마당 노란 고리', null, 3); }); } },
    deliver() { if (st.ph === 'done') return; c.closeChoice(); st.chDef = null; st.ph = 'done'; st.endT = 0; st.delivered = !st.timeUp; prog(); st.basketM.visible = false; if (P.ped.m.visible) { P.ped.m.visible = false; st.ped = 'gone'; }
      const r = st.rice; band('hunger', -Math.round(r * 1.5), `쌀 ${fmt(r)} — 학교 살림과 산 위 사람들의 끼니`); band('village', Math.round(r / 2) + (st.gave.size >= 8 ? 2 : 0), st.gave.size >= 8 ? '여덟 집이 모두 쌀을 냈다' : '집집이 쌀을 냈다');
      const join = st.nc.filter((n) => n.food && n.i !== 1).length; if (join) band('troop', join * 3, '강을 건너온 젊은이들이 산 위 부대에 들었다'); if (st.nc[1].food) band('village', 1, '강을 건너온 아주머니네가 마을 사람이 되었다', true);
      for (const n of st.nc) { n.p.tx = YARD[0] - 4 + n.i * 2.4; n.p.tz = YARD[1] + 4; } P.gu.tx = YARD[0] - 2; P.gu.tz = YARD[1] + 1.5; P.teach.tx = YARD[0] + 2.5; P.teach.tz = YARD[1] - 1.5;
      ppl.talk(P.teach, st.timeUp ? '해가 지는구나 — 모은 만큼만 받겠다. 고맙다.' : `${fmt(r)}이나! 아이들 한 철 공부도, 산 위 사람들 끼니도 걱정 덜었다.`, 4.4); SFX.good(); },
    cine() { if (st.ph === 'done') return { pos: [YARD[0], H(YARD[0], YARD[1]) + 12, YARD[1] + 22], look: [YARD[0] - 1, H(YARD[0], YARD[1]) + 1.4, YARD[1] + 2], fov: 46 }; return null; },
    /* 우리말 시간: 글자 넷이 화면 가운데 오게(좁은 화면이면 더 물러난다) */
    camAt() { if (st.ph !== 'lesson' || !st.les.on || st.les.done) return null; const a = (c.cam && c.cam.aspect) || 1.7, D = Math.max(24, 17 / a), cx = YARD[0] - 3.6, cz = YARD[1] + 3.5, h = H(cx, cz), sx = a > 1.2 ? 3 : 0; return { pos: [cx + sx, h + D * 0.62, cz + D * 0.78], look: [cx + sx, h, cz - 1], fov: 44 }; },
    /* ───── 가만히 서서 하는 일 ───── */
    job() { if (c.choosing() || st.ph === 'done') return null; const near = (x, z, r = 2.4) => dist(S.px, S.pz, x, z) < r;
      if (st.ph === 'home' && near(pads.mom.x, pads.mom.z)) return { key: 'mom', need: 0.8, label: '우리 집 몫 한 됫박 받기', fn: () => ch.homeRice(false) };
      if (st.ph === 'lesson' && st.les.on && !st.les.done && st.les.rt >= 0 && st.les.rt < 100) for (let j = 0; j < 4; j++) { const [x, z] = TILE(j); if (near(x, z, 1.4) && st.les.wrong !== j) return { key: 't' + st.les.r + j, need: 0.5, label: `「${LES[st.les.r].opts[j]}」 위에 서기`, fn: () => ch.tileStep(j) }; }
      if (st.ph === 'rice' || st.ph === 'river') { for (const h of HOUSES) if (h.i !== MY && !st.gave.has(h.i) && !(h.i === EMPTY && st.knocked) && near(h.dx, h.dz)) return { key: 'h' + h.i, need: h.i === EMPTY ? 0.8 : 1, label: h.i === EMPTY ? '문 두드리기' : h.i === KIM ? '김 노인 댁에 들르기' : '쌀 한 됫박 부탁하기', fn: () => ch.ask(h) };
        if (st.knocked && !st.gave.has(EMPTY) && near(pads.field.x, pads.field.z, 2.6)) return { key: 'field', need: 1, label: '밭에서 쌀 부탁하기', fn: () => ch.fieldAsk() }; }
      if (st.pedTalk === 'listen' && !st.reported && near(P.gu.x, P.gu.z, 3.2)) return { key: 'rep', need: 0.8, label: '구장께 들은 말 전하기', fn: () => ch.report() };
      if (st.ph === 'river') { if (!st.met && near(ENTR[0], ENTR[1], 2.6)) return { key: 'meet', need: 0.8, label: '강을 건너온 사람들 맞기', fn: () => ch.meet() };
        if (st.met && !st.basket && near(pads.mom.x, pads.mom.z)) return { key: 'basket', need: 0.8, label: '짚신과 감자 바구니 받기', fn: () => ch.basketGet(false) };
        if (st.met && st.basket) for (const n of st.nc) if (!n.food && near(n.p.x, n.p.z, 2.4)) return { key: 'g' + n.i, need: 0.8, label: `${n.name}에게 ${st.shoes > 0 ? '짚신과 감자' : '감자'} 주기`, fn: () => ch.give(n) }; }
      if (st.ph === 'deliver' && near(pads.yard.x, pads.yard.z, 2.6)) return { key: 'yard', need: 1, label: '박 선생께 쌀 전하기', fn: () => ch.deliver() };
      return null; },
    tasks() { const L = [], ph = st.ph, nearest = (list) => { let b = null, bd = 1e9; for (const q of list) { const d = dist(S.px, S.pz, q[0], q[1]); if (d < bd) { bd = d; b = q; } } return b; };
      const left = HOUSES.filter((h) => h.i !== MY && !st.gave.has(h.i)).map((h) => (h.i === EMPTY && st.knocked ? [pads.field.x, pads.field.z] : [h.dx, h.dz]));
      const lesOn = st.les.on && !st.les.done, R = LES[Math.min(st.les.r, LES.length - 1)];
      L.push({ id: 'home', req: true, t: '어머니께 우리 집 몫 한 됫박 받기', how: '어머니 곁 노란 고리에 <b>가만히</b>', done: () => ph !== 'home', at: () => (ph === 'home' ? [pads.mom.x, pads.mom.z] : null), tag: '👩 어머니' });
      L.push({ id: 'les', req: true, t: lesOn ? `우리말 시간 — ${R.ask} 찾기` : '학교 마당 — 박 선생의 우리말 시간', n: () => [Math.min(st.les.r + 1, 3), 3], how: () => (lesOn ? `땅에 쓴 글자 넷 가운데 <b>${R.ask}</b> 위에 서서 <b>가만히</b>` : '학교 마당 노란 고리로'), done: () => ph !== 'home' && ph !== 'lesson', gone: () => false, at: () => (ph === 'lesson' ? (lesOn ? [YARD[0] - 3.6, YARD[1] + 2] : [pads.yard.x, pads.yard.z]) : null), tag: () => (lesOn ? `🏫 ${LES[st.les.r] ? LES[st.les.r].board : ''}` : '🏫 박 선생'), wait: ph === 'home' });
      const pedRep = st.pedTalk === 'listen' && !st.reported;
      L.push({ id: 'rice', req: true, t: '집집이 쌀 한 됫박', n: () => [st.gave.size, 8], how: () => (st.knocked && !st.gave.has(EMPTY) ? '빈집 사람은 밭에 있다 — 노란 고리의 밭으로' : '문간 노란 고리에 <b>가만히</b> — 다섯 됫박이면 된다'), done: () => ph !== 'home' && ph !== 'lesson' && (st.rice >= 5 || st.gave.size >= 7) || st.delivered, at: () => (ph === 'rice' && st.ped !== 'come' && left.length ? nearest(left) : null), tag: () => `🍚 쌀 ${fmt(st.rice)}`, wait: ph === 'home' || ph === 'lesson' });
      L.push({ id: 'ped', req: true, t: pedRep ? '구장께 장사꾼이 한 말 전하기' : '낯선 봇짐장수가 묻는다', how: pedRep ? '구장 곁에 <b>가만히</b> — 마을이 말조심을 한다' : '그가 다가와 말을 건다 — 무엇을 말할지 고른다', done: () => !!st.pedTalk && (st.pedTalk !== 'listen' || st.reported), at: () => (st.ped === 'come' ? [P.ped.x, P.ped.z] : pedRep ? [P.gu.x, P.gu.z] : null), tag: pedRep ? '👴 구장 할아버지' : '🎒 낯선 봇짐장수', wait: st.ped === 'away' });
      const hungry = st.nc.filter((n) => !n.food).map((n) => [n.p.x, n.p.z]), rv = ph === 'river';
      L.push({ id: 'river', req: true, t: !st.met ? '마을 어귀 — 강을 건너온 사람들 맞기' : !st.basket ? '집에서 짚신과 감자 바구니 받아 오기' : '세 사람에게 감자와 짚신 나눠 주기', n: () => [st.fed, 3], how: () => (!st.met ? '어귀 노란 고리에 <b>가만히</b>' : !st.basket ? '우리 집 어머니 곁에 <b>가만히</b>' : `한 사람씩 곁에 <b>가만히</b> — 짚신 ${st.shoes}켤레 남음`), done: () => st.fed >= 3, at: () => (!rv ? null : !st.met ? [ENTR[0], ENTR[1]] : !st.basket ? [pads.mom.x, pads.mom.z] : hungry.length ? nearest(hungry) : null), tag: () => (!st.met ? '🧍 강을 건너온 사람들' : !st.basket ? '🧺 어머니' : st.shoes > 0 ? '🥔👡 나눠 주기' : '🥔 감자 주기'), wait: !rv && st.fed < 3 });
      L.push({ id: 'yard', req: true, t: ph === 'lead' ? '학교 마당까지 길 안내' : '박 선생께 쌀 전하기', how: () => (ph !== 'lead' ? '학교 마당 노란 고리에 <b>가만히</b>' : st.far ? '사람들이 처졌다 — <b>멈춰서</b> 기다리자' : '천천히 걸어 학교 마당으로 — 뛰면 처진다'), done: () => ph === 'done', at: () => (ph === 'lead' ? (st.far ? [st.nc[0].p.x, st.nc[0].p.z] : [pads.yard.x, pads.yard.z]) : ph === 'deliver' ? [pads.yard.x, pads.yard.z] : null), tag: () => (ph === 'lead' && st.far ? '🧍 사람들이 처졌다' : '🏫 학교 마당'), wait: ph !== 'lead' && ph !== 'deliver' });
      L.push({ id: 'all8', req: false, t: '여덟 집 모두 들르기', n: () => [st.gave.size, 8], how: '김 노인 댁은 쌀 대신 짚신을 준다', done: () => st.gave.size >= 8, gone: () => ph === 'lead' || ph === 'deliver' || ph === 'done', at: () => ((ph === 'rice' || ph === 'river') && left.length ? nearest(left) : null), tag: '🍚 남은 집' });
      L.push({ id: 'kim', req: false, t: '김 노인 댁 짚신', how: '짚신이 모자라면 김 노인 댁 문간에 <b>가만히</b>', done: () => st.kim, gone: () => !st.kim && (st.fed >= 3 || ph === 'lead' || ph === 'deliver' || ph === 'done'), at: () => (ph === 'river' && st.basket && !st.kim ? [HOUSES[KIM].dx, HOUSES[KIM].dz] : null), tag: '👴 김 노인 — 짚신' });
      return L; },
    tags(put) { if (st.ph === 'done') return;
      if (st.ph === 'lesson' && st.les.on && !st.les.done) { const R = LES[st.les.r]; R.opts.forEach((g, j) => { const [x, z] = TILE(j); put(x, H(x, z) + 0.6, z, `<b style="font-size:1.5em">${g}</b>`, st.les.wrong === j && st.les.wrongT > 0 ? 'hot' : ''); }); put(YARD[0] + 5.5, H(YARD[0], YARD[1]) + 3.4, YARD[1] - 2.5, `📝 ${R.board}<small>${R.ask}</small>`); }
      if (st.ph === 'rice' || st.ph === 'river') put(YARD[0] + 7, H(YARD[0], YARD[1]) + 3.6, YARD[1] - 4, `🏫 학교<small>쌀 ${fmt(st.rice)} 모았다</small>`, st.rice >= 5 ? 'good' : '');
      if (st.ped === 'come' && dist(S.px, S.pz, P.ped.x, P.ped.z) < 40) put(P.ped.x, H(P.ped.x, P.ped.z) + 2.8, P.ped.z, '🎒 낯선 봇짐장수');
      if (st.knocked && !st.gave.has(EMPTY) && (st.ph === 'rice' || st.ph === 'river')) put(FIELD[0], H(FIELD[0], FIELD[1]) + 3, FIELD[1], '🌱 밭에 나간 집');
      if ((st.ph === 'river' || st.ph === 'lead') && dist(S.px, S.pz, ENTR[0], ENTR[1]) < 70) { const p = st.nc[0].p; put(p.x, H(p.x, p.z) + 2.6, p.z, st.ph === 'lead' ? '🧍 세 사람이 따라온다' : `🧍 강을 건너온 사람들<small>감자 ${st.fed}/3 · 짚신 ${st.shod}</small>`, st.far ? 'hot' : ''); }
      if (st.ph === 'river' && st.met && !st.basket) put(DOOR[0], H(DOOR[0], DOOR[1]) + 3, DOOR[1], '🏠 우리 집'); },
    mini(g, k, X, Z) { HOUSES.forEach((h) => { g.fillStyle = h.i === MY ? '#ffd27a' : st.gave.has(h.i) ? '#7ad07a' : '#ffffff'; g.fillRect(X(h.x) - 3, Z(h.z) - 3, 6, 6); });
      g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(X(FIELD[0]), Z(FIELD[1]), 3, 0, 6.28); g.fill();
      g.fillStyle = '#3fb46a'; g.beginPath(); g.arc(X(YARD[0]), Z(YARD[1]), 5, 0, 6.28); g.fill();
      if (st.ped === 'come' || st.ped === 'ask' || st.ped === 'leave') { g.fillStyle = '#c070e0'; g.beginPath(); g.arc(X(P.ped.x), Z(P.ped.z), 4, 0, 6.28); g.fill(); }
      if (st.ph === 'river' || st.ph === 'lead') { g.fillStyle = '#e8904a'; for (const n of st.nc) { g.beginPath(); g.arc(X(n.p.x), Z(n.p.z), 3, 0, 6.28); g.fill(); } } },
    finish() { if (st.done) return; st.done = true; const T = S.tags, r = st.rice, ok = r >= 5, lw = st.les.score;
      const pedTxt = { no: '장사꾼에게는 「잘 몰라요」', talk: '장사꾼에게 다 말했다', listen: st.reported ? '장사꾼의 말을 듣고 구장께 알렸다' : '장사꾼의 말을 들었다', gu: '장사꾼을 구장께 모셨다' }[st.pedTalk] || '장사꾼과는 마주치지 않았다';
      const head = ok && st.shod >= 3 && st.pedTalk !== 'talk' ? '마을이 한 집처럼 움직였다' : ok ? '쌀 한 됫박씩 — 다 모였다' : '모자란 채 해가 졌다';
      const yl = `쌀 ${fmt(r)}을 모으고, 강을 건너온 ${['', '한', '두', '세'][st.fed] || st.fed} 사람을 맞았다.${st.pedTalk === 'talk' ? ' 장사꾼에게 말이 많았다.' : ''}`;
      T.v1 = { head: yl, ok, rice: r, gave: st.gave.size, lesson: lw, peddler: st.pedTalk || 'none', reported: st.reported ? 1 : 0, bong: st.bong || 'none', shoes: st.shod, fed: st.fed, led: st.led ? 1 : 0, help: st.help.length };
      T.rice = r; T.peddler = st.pedTalk || 'none'; T.seok = 1; T.bong = st.bong || 'none';
      c.endChapter({ b0: st.b0, t0: st.t0, head,
        marks: [{ t: `쌀 ${fmt(r)} / 7`, ok: r >= 6 }, { t: `우리말 ${lw}/3`, ok: lw >= 2 }, { t: pedTxt, ok: st.pedTalk === 'no' || st.pedTalk === 'gu' || (st.pedTalk === 'listen' && st.reported) }, { t: `짚신 ${st.shod}/3켤레`, ok: st.shod >= 3 }, { t: `👣 흔적 ${Math.round(S.band.trace)}`, ok: S.band.trace < 6 }],
        lines: [`어머니가 내준 우리 집 몫부터, 집집이 쌀을 모아 ${fmt(r)}을 학교에 냈다${st.timeUp ? ' — 해가 져서 모은 만큼만' : ''}.`,
          lw >= 2 ? `박 선생의 우리말 시간 — 땅에 쓴 글자 셋 가운데 ${lw}개를 단번에 찾았다.` : '박 선생의 우리말 시간 — 봉이가 옆에서 글자를 가리켜 주었다.',
          st.bong === 'brag' ? '봉이에게 산 위 사람들 이야기를 했다 — 온 동네 아이들이 다 안다.' : st.bong === 'hush' ? '봉이에게 「쉿」 — 봉이와 비밀을 하나 나눴다.' : st.bong === 'farm' ? '봉이에게는 「사냥꾼이겠지」 하고 넘겼다.' : '',
          st.pedTalk === 'talk' ? '낯선 봇짐장수에게 어느 집이 밥을 해 주는지 다 말했다 — 말이 어디로 새어 나갈지 모른다.' : st.pedTalk === 'listen' ? (st.reported ? '봇짐장수에게 되물어, 그가 이 골짜기 일을 알아 가려는 사람이라는 것을 들었다 — 구장이 집집에 말조심을 시켰다.' : '봇짐장수의 말을 들었지만 구장께 전하지 못했다.') : st.pedTalk === 'gu' ? '봇짐장수를 구장께 모셔 갔다 — 그는 서둘러 떠났다.' : '봇짐장수에게는 「잘 몰라요」라고만 했다.',
          `마을 어귀에서 강을 건너온 세 사람(석이 · 아주머니와 아이 · 아저씨)에게 감자를 나눴다${st.shod >= 3 ? ' — 짚신도 모두 신겼다.' : st.shod ? ` — 짚신은 ${st.shod}켤레뿐이었다.` : ' — 짚신은 모자랐다.'}`,
          st.led ? '내가 앞장서 학교 마당까지 길을 안내했다.' : '구장이 사람들을 학교로 데려갔다.',
          st.help.length >= 3 ? `오늘은 어머니 · 동생 · 이웃이 ${st.help.length}번 대신 해 주었다.` : ''].filter(Boolean),
        pass: [`🏘 마을 ${Math.round(S.band.village)} — 여름밤, 이 마을 사람들이 함께 산으로 오른다`, `👣 흔적 ${Math.round(S.band.trace)} — ${S.band.trace >= 8 ? '말이 새어 나갔다' : '말을 아꼈다'}`, `🍚 배고픔 ${Math.round(S.band.hunger)} — 모은 쌀이 산 위 사람들의 끼니가 된다`],
        hist: '역사 한 줄: 국외에서는 만주와 연해주를 중심으로 무장 독립 투쟁이 활발하게 벌어졌다(사회 5-2 지도서 287쪽). 이 장은 그 무렵 간도 마을의 하루를 꾸며 본 것이다.<br><small>나 · 어머니 · 동생 복남이 · 상촌 사람들(구장 · 복순 어멈 · 봉이 · 김 노인) · 박 선생의 우리말 시간 · 집집이 쌀 한 됫박 · 김 노인의 짚신 · 낯선 봇짐장수와 그가 한 말 · 강을 건너온 석이와 사람들 · 모든 숫자는 놀이로 꾸민 것이다.</small>', delay: 0.4 }); },
    dispose() { if (st.basketM && st.basketM.parent) st.basketM.parent.remove(st.basketM); } };
  return ch;
}
