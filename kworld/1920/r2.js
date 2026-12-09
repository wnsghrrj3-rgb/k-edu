/* 2막 · 연락원 「봉우리 사이」 (1920년 여름 · 봉오동 전투 날 · 상촌을 둘러싼 세 봉우리) — 설계 「큰판셋 v1」 ③ B-3 연락원 · 안내 b6_brief.md
   나는 강 포수의 아이(연락원). 1막에서 「봉우리 사이를 쪽지를 들고 달린다」고 했던 그날이다. 아버지(강 포수)는 꾀는 조를 이끌고 골짜기 아래에서 적을 꾄다.
   북봉과 동봉에서는 장승(상촌 어귀)이 나무와 거리에 가려 안 보인다(b22 의 봉우리 살피기와 같다) — 그래서 연락원이 그 봉우리들의 눈이 된다.
   차례: 서봉에서 홍범도에게 쪽지 «아직이다» → 골 위쪽을 가로질러 북봉 윤 교관에게(앞머리가 장승에 닿기 전에)
        → 동쪽 능선 오솔길로 동봉 오 조장에게(앞머리가 학교 앞에 닿기 전에) → 매바위에 엎드려 장승을 지켜본다
        → 꼬리가 장승을 다 지나면 능선길로 북봉까지 «꼬리가 다 들어왔다» — 너무 이르면 꼬리가 달아나고, 너무 늦으면 앞머리가 산길로 빠진다
        → 북봉이 흰 천을 흔들고, 서봉에 깃발 — 싸움은 골 아래 먼 불빛과 소리로만(나는 바위 뒤에 엎드린다)
        → 비가 쏟아진다. 나팔 소리를 빗소리에 못 들었을 동봉에 «비를 틈타 빠진다»(번개가 깜박이면 엎드린다).
   연락원은 한곳에 머물지 못한다: 쪽지마다 시계가 흐르고, 오래 서 있으면 재촉한다. 장승은 서봉 곁과 매바위에서만 보인다 — 다른 데서는 「몇 초 전에 본 것」만 안다.
   가만히 있어도 끝난다: 홍범도가 와서 쪽지를 쥐여 주고, 늦은 쪽지는 석이가 대신 달리고, 북봉은 앞머리가 산길에 닿으면 스스로 막고, 동봉은 두 번째 나팔에 스스로 빠진다(값이 든다).
   넘기는 값: S.tags.r2 { head, ok, timing(good · early · late · none), by(me · yun), n1, e1(ok · late · seok), rock, seen, win, bolts, boltOk, rain(ok · late) }
             · b23 과 같은 이름으로 win · sigEarly · sigLate · spotted · boltOk · bolts · retOk(3막 · 한 해 끝이 읽는다).
   띠: 👥 부대(쪽지가 제때 → 부대가 온전하다) · 🎯 탄약(세 봉우리가 쏜 만큼) · 👣 흔적(골 바닥에서 들킴 · 매바위에 서 있다 들킴).
   사람 이름(윤 교관 · 오 조장 · 석이) · 매바위 · 능선 오솔길 · 흰 천 · 쪽지와 그 말 · 숫자는 놀이로 꾸민 것. 한 줄 가운데 슬래시 두 개 주석 금지. */
import { clamp, dist } from '../scene/kit.js';
import { flagRig } from './art1920.js?v=1';
import { LOOKS } from './b22.js?v=3';
import { BPATH } from './b23.js?v=3';

export const START = [135.5, 204], HONG = [139.4, 199.6], SEOK0 = [134.2, 207.6], YUN = [197.5, 137.8], OH = [231.6, 190.5], ROCK = [232, 240], HOLLOW = [214.5, 147];
/* 서봉 → 골 위쪽을 가로질러 → 북봉(적이 멀 때만 건넌다) */
export const WAY1 = [[148, 195], [166, 170], [184, 151], [196.5, 140]];
/* 동쪽 능선 오솔길: 북봉 → 동봉 → 매바위(골 바닥에서 마흔 걸음 넘게 떨어져 있다) */
export const RIM = [[201.5, 141], [217, 151], [228, 168], [OH[0] + 1.4, OH[1] + 1.6], [235, 214], ROCK];
const COLN = 60, SPEED = 2.3, S0 = 90, NEAR = 40, LATE_K = 14, RAIN_MAX = 60, ASSIST = 15;
const LEG = {
  n1: { to: YUN, who: '윤 교관', where: '북봉', note: '«아직이다»', from: '서봉', route: WAY1 },
  e1: { to: OH, who: '오 조장', where: '동봉', note: '«아직이다»', from: '북봉', route: RIM.slice(1, 4) },
  rock: { to: ROCK, where: '매바위', from: '동봉', route: RIM.slice(4) },
  n2: { to: YUN, who: '윤 교관', where: '북봉', note: '«꼬리가 다 들어왔다»', from: '매바위', route: [RIM[4], RIM[3], RIM[2], RIM[1], [YUN[0] + 0.5, YUN[1] + 2.2]] },
  e2: { to: OH, who: '오 조장', where: '동봉', note: '«비를 틈타 빠진다»', from: '북봉', route: null } };
const ORDER = ['n1', 'e1', 'rock', 'n2'];
/* 다리마다 카메라 자리: 봉우리 비탈은 숲이라, 늘 골짜기(트인 쪽) 위에서 본다 */
const YAW = { n1: 0.4, e1: -1.25, rock: -1.45, n2: -1.15, e2: -1.3 };

export default function r2(c) {
  const { S, say, cmd, band, pad, pads, ppl, army, fx, SFX, H, JANG, weather, scene, THREE, card } = c;
  const T = S.tags;
  const st = { ph: 'brief', t: 0, b0: null, t0: null, note: false, legK: null, legT: 0, route: null, wi: 0, d0: 1, sLeg: 0, tLeg: 0, dl: { n1: {}, e1: {} }, col: null, sJ: 0, sX: 0, sS: 0, tailB: 0,
    view: null, seeing: false, seenRock: false, rockT: 0, leftEarly: false, timing: null, by: null, sOpen: 0, sigT: 0, battleT: 0, win: 0, inside: 0, fell: 0, rainT: 0, bolts: 0, boltOk: 0, boltHit: 0,
    rainBy: null, endT: 0, seen: 0, grace: 0, stillT: 0, units: [], trail: [], kS: 0, dadIn: false, dadSeen: false, hushOk: false, walkers: [], cloth: null, done: false };
  const P = {}, $ = (id) => document.getElementById(id);
  const sOfZ = (p, z) => { for (const q of p.segs) { const za = q.a[1], zb = q.b[1]; if ((z - za) * (z - zb) <= 0 && za !== zb) return q.s0 + q.l * (z - za) / (zb - za); } return 0; };
  const tail = () => st.col.s - st.tailB, open = () => tail() >= st.sJ, near = (p, r) => dist(S.px, S.pz, p[0], p[1]) < r;
  const ch = {
    id: 'r2', title: '봉우리 사이', when: '1920년 여름 · 봉오동 전투 날', place: '봉오동 세 봉우리', len: 240, region: [112, 104, 262, 318], miniR: [108, 100, 266, 322], zones: ['sang', 'west', 'east', 'north', 'jang'], yaw: 0.4,
    goal: '봉우리 사이를 달려 쪽지를 — 꼬리가 다 들어온 때를 북봉에', idle: '홍범도가 쪽지를 들고 기다린다',
    get st() { return st; }, P, LEG, RIM, WAY1, ROCK, YUN, OH, HOLLOW,
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      c.setLight({ sun: [0xfff0d8, 2.3], hemi: [0xe4ecf4, 1.3, 0x6a7a4a], fog: [0xd0d6d8, 120, 520], sky: [0x7a9cc4, 0xe0e4e4, 0xfff0c8, [0.2, 0.7, 0.3], 0.4], clouds: [0xe8eaea, 1], exp: 1.05 });
      ch.sunOff = [30, 90, 40];
      S.px = START[0]; S.pz = START[1]; S.pdir2 = Math.PI / 2;
      /* 세 봉우리에 숨은 우리 편(엎드림) — 서봉 큰 조가 가장 많다 */
      for (const k of Object.keys(LOOKS)) { const L = LOOKS[k], n = k === 'west' ? 12 : 8, a = Math.atan2(184 - L.x, (k === 'north' ? 150 : 230) - L.z);
        for (let i = 0; i < n; i++) { const r = 3 + (i % 4) * 2.2, side = (Math.floor(i / 4) - n / 8) * 3.2, x = L.x + Math.sin(a) * (r - 6) + Math.cos(a) * side, z = L.z + Math.cos(a) * (r - 6) - Math.sin(a) * side;
          if (k === 'west' && dist(x, z, HONG[0], HONG[1]) < 2.6) continue; if (k === 'north' && dist(x, z, YUN[0], YUN[1]) < 2.4) continue; if (k === 'east' && dist(x, z, OH[0], OH[1]) < 2.4) continue;
          st.units.push({ u: army.iaP[i % 3].add({ x, z, ry: a }), k, x, z, a }); } }
      P.hong = ppl.cast('hong', HONG[0], HONG[1], Math.atan2(184 - HONG[0], 200 - HONG[1])); P.hong.pose = 'kneel'; P.hong.quiet = true; P.hong.look = 'me';
      P.seok = ppl.cast('seok', SEOK0[0], SEOK0[1], 1.2, { role: '연락원 동무' }); P.seok.quiet = true; P.seok.pose = 'kneel';
      P.yun = ppl.cast('yun', YUN[0], YUN[1], Math.atan2(170 - YUN[0], 170 - YUN[1]), { role: '북봉 · 막는 조' }); P.yun.pose = 'kneel'; P.yun.quiet = true; P.yun.look = 'me';
      P.oh = ppl.cast('dok', OH[0], OH[1], Math.atan2(184 - OH[0], 215 - OH[1]), { name: '오 조장', role: '동봉 조장' }); P.oh.pose = 'kneel'; P.oh.quiet = true; P.oh.look = 'me';
      /* 적: 하촌 · 중촌에서 올라오는 긴 줄(쪽지를 받으면 움직인다) · 앞에 꾀는 조(아버지) */
      const p = c.path(BPATH); st.sJ = sOfZ(p, JANG[1]); st.sX = sOfZ(p, 140); st.sS = sOfZ(p, 240);
      st.col = army.column({ n: COLN, p, files: 3, gap: 3.2, speed: SPEED, s0: S0, name: '추격대', seed: 12 }); st.tailB = army.tailBack(st.col); st.col.halt = 1e9;
      P.kang = ppl.cast('kang', 0, 0, Math.PI, { role: '아버지 · 꾀는 조' }); P.kang.quiet = true; P.kang.speed = 5;
      for (let i = 0; i < 4; i++) st.trail.push({ u: army.iaS[i % 3].add({ x: 0, z: 0, ry: Math.PI }), off: 5 + i * 2.2, lat: (i % 2 ? 1 : -1) * 1.2 });
      pad('hong', HONG[0] - 1.2, HONG[1] + 1.6, 0xffcf4d, 2.0); pad('yun', YUN[0] + 0.4, YUN[1] + 2.2, 0xffcf4d, 2.2); pad('oh', OH[0] + 1.4, OH[1] + 1.6, 0xffcf4d, 2.2); pad('rock', ROCK[0], ROCK[1], 0x8ad0ff, 3.0); pad('hollow', HOLLOW[0], HOLLOW[1], 0x8ad08a, 3.0);
      ch.dress();
      weather.onWarn = () => ch.warn(); weather.onBolt = () => ch.bolt();
      c.later(4.6, () => cmd('홍범도', '북봉과 동봉에서는 장승이 안 보인다. 오늘은 네가 봉우리 사이를 달려 그쪽의 눈이 되어라.', 5.2));
      c.later(10.2, () => { if (!st.note) say('홍범도 곁에 가만히 서서 쪽지를 받자', null, 3.4); });
    },
    /* 매바위(바위 몇 개) · 오솔길 돌무더기 */
    dress() { const F = c.firstArt, ART = c.ART, put1 = (n, x, z, ry, s) => (n && ART[n] ? c.putArt(n, x, z, ry, s) : null), rk = F('bo_rock_c', 'cs_rocks');
      put1(rk, ROCK[0] + 2.4, ROCK[1] + 0.8, 0.6, 1.5); put1(rk, ROCK[0] - 0.6, ROCK[1] + 2.6, 2.1, 1.1); put1(rk, HOLLOW[0] + 2.2, HOLLOW[1] - 1.2, 1.2, 1.3);
      for (const [x, z] of [RIM[1], RIM[2], RIM[4], WAY1[1]]) put1(F('bo_rock_s', 'bo_rock_c', 'cs_rocks'), x + 1.6, z + 0.4, x, 0.55); },
    timeK() { if (st.ph !== 'run' || !st.note) return 0; return clamp(1 - (st.sX - st.col.s) / (st.sX - S0), 0, 1); },
    update(dt) {
      st.t += dt; const col = st.col;
      const tm = $('time').firstChild, lab = st.ph === 'rain' ? '빗속에 ' : st.ph === 'done' ? '봉오동 전투 날 ' : '봉오동 전투 날 · 아침 ';
      if (tm.textContent !== lab) tm.textContent = lab;
      ch.lure(dt);
      st.seeing = st.ph === 'run' && (near(HONG, 10) || near(ROCK, 4));
      if (st.seeing || (st.ph === 'brief')) { st.view = { tail: tail(), head: col.s, at: st.t }; col.seen = true; }
      if (st.ph === 'brief') ch.brief(dt);
      if (st.ph === 'run') ch.run(dt);
      if (st.ph === 'signal') { st.sigT += dt; if (st.cloth) st.cloth.rotation.y = 0.6 + Math.sin(st.sigT * 9) * 0.5; if (st.sigT > 2.4 && !st.fired) ch.fire(); }
      if (st.ph === 'battle') ch.battle(dt);
      if (st.ph === 'rain') ch.rain(dt);
      if (st.ph === 'done') { st.endT += dt; ch.walk(dt); if (st.endT > 4.6) ch.finish(); }
      if (st.ph === 'run' || st.ph === 'rain') ch.still(dt);
      const lk = st.legK; pads.hong.m.visible = st.ph === 'brief'; pads.yun.m.visible = st.ph === 'run' && (lk === 'n1' || lk === 'n2') && near(YUN, 30);
      pads.oh.m.visible = (st.ph === 'run' && lk === 'e1' || st.ph === 'rain') && near(OH, 30); pads.rock.m.visible = st.ph === 'run' && (lk === 'rock' || (lk === 'n2' && !open())) && near(ROCK, 40);
      pads.hollow.m.visible = st.ph === 'battle' && !st.hushOk && near(HOLLOW, 40);
      ch.gauge(); ch.vbar();
    },
    /* 꾀는 조(아버지 + 넷): 앞머리 앞 서른 걸음을 달린다 → 깃발 뒤엔 북쪽 산길로 빠져 사라진다 */
    lure(dt) { const col = st.col; if (st.ph === 'brief' || st.ph === 'run' || st.ph === 'signal') st.kS = Math.min(col.p.L - 2, col.s + 32); else st.kS = Math.min(col.p.L - 2, st.kS + 6 * dt);
      const [kx, kz] = col.p.at(st.kS); P.kang.tx = kx; P.kang.tz = kz; if (st.t < 0.2) { P.kang.x = kx; P.kang.z = kz; } P.kang.m.visible = st.kS < 420;
      for (const r of st.trail) { const [x, z, a] = col.p.at(Math.max(0, st.kS - r.off)); r.u.x += (x + Math.cos(a) * r.lat - r.u.x) * Math.min(1, dt * 3); r.u.z += (z - Math.sin(a) * r.lat - r.u.z) * Math.min(1, dt * 3); r.u.ry = a; r.u.on = st.kS < 420; }
      if (!st.dadIn && st.kS >= st.sJ && st.ph === 'run') { st.dadIn = true; st.dadSeen = st.seeing; say(st.seeing ? '아버지(꾀는 조)가 장승을 지나 골 안으로 달려 들어온다 — 적이 그 뒤를 따른다' : '골 아래에서 총소리가 가까워진다 — 아버지(꾀는 조)가 골 안으로 들어왔나 보다', null, 3.6); SFX.far(); } },
    /* 서봉: 홍범도에게 쪽지 — 14초 지나면 홍범도가 다가와 쥐여 준다 */
    brief() { if (st.t > 14 && !st.note) { P.hong.pose = 'stand'; P.hong.tx = S.px + 0.8; P.hong.tz = S.pz - 0.6; P.hong.speed = 2.4; if (dist(P.hong.x, P.hong.z, S.px, S.pz) < 2.4) ch.takeNote(true); } },
    takeNote(assist) { if (st.note) return; st.note = true; st.ph = 'run'; st.col.halt = 0; SFX.page();
      card('쪽지를 품에 넣었다', '«아직이다 — 앞머리가 와도 쏘지 마라» · 북봉 먼저, 그다음 동봉', 3, '연락원');
      c.later(3.2, () => cmd('홍범도', (assist ? '멍하니 있으면 앞머리가 먼저 온다! ' : '') + '꼬리가 장승을 다 지나면 매바위에서 보고 북봉에 알려라. 북봉이 흰 천을 흔들면 깃발을 올린다. 너무 일러도, 너무 늦어도 안 된다.', 5.6));
      c.later(4.2, () => { P.hong.pose = 'kneel'; P.hong.tx = HONG[0]; P.hong.tz = HONG[1]; ppl.talk(P.seok, '늦으면 내가 대신 뛸게. 그래도 네가 먼저야!', 3); });
      ch.gapUi(); ch.leg('n1'); },
    gapUi() { const g = $('gap'); g.style.setProperty('--a', '0%'); g.style.setProperty('--b', '100%'); g.style.setProperty('--ic', "'🏃'"); },
    /* 쪽지 하나 = 다리 하나: 어디서 어디로, 길잡이 돌, 그때의 시계 */
    leg(k) { st.legK = k; st.legT = 0; st.wi = 0; const L = LEG[k]; st.route = L.route ? L.route.slice() : [L.to]; st.sLeg = st.col.s; st.tLeg = tail(); st.d0 = Math.max(8, dist(S.px, S.pz, L.to[0], L.to[1]));
      S.yawT = YAW[k]; },
    guide() { const R = st.route; if (!R) return null; const tg = R[R.length - 1], rem = (i) => { let s = 0; for (let j = i; j < R.length - 1; j++) s += dist(R[j][0], R[j][1], R[j + 1][0], R[j + 1][1]); return s; };
      while (st.wi < R.length - 1 && (near(R[st.wi], 6) || dist(S.px, S.pz, tg[0], tg[1]) < rem(st.wi) - 3)) st.wi++; return R[st.wi]; },
    /* 지금 길잡이가 가리키는 곳: 사람 곁이면 그 사람, 아니면 다음 돌 */
    aim() { const k = st.legK, L = LEG[k]; if (!L) return null; if (k === 'n2' && st.seenRock && !open() && near(ROCK, 12) && !st.leftEarly) return ROCK;
      const man = k === 'n1' || k === 'n2' ? P.yun : k === 'e1' || k === 'e2' ? P.oh : null; if (man && dist(S.px, S.pz, man.x, man.z) < 14) return [man.x, man.z]; return ch.guide() || L.to; },
    run(dt) { const col = st.col, k = st.legK; st.legT += dt;
      /* 쪽지 시계: 늦으면 값이 들고, 더 늦으면 석이가 대신 달린다 */
      ch.due('n1', st.sJ, '북봉', '앞머리가 장승에 닿았다 — 북봉에서 누가 고개를 들었다! 적이 멈칫한다');
      ch.due('e1', st.sS, '동봉', '앞머리가 학교 앞에 닿았다 — 동봉에서 누가 먼저 일어섰다! 적이 멈칫한다');
      if (k === 'rock' && near(ROCK, 3.4)) { st.seenRock = true; st.rockT = st.t; SFX.good(); say(open() ? '매바위 — 꼬리가 벌써 장승을 지났다! 북봉으로 달려라' : '매바위 — 장승이 보인다. C 로 엎드려 꼬리를 지켜보자', null, 3.4); ch.leg('n2'); }
      if (k === 'n2' && st.seenRock && !open() && !near(ROCK, 6) && !st.leftEarly) { st.leftEarly = true; say('꼬리가 아직 장승 밖이다 — 일찍 알리면 꼬리가 달아난다', null, 3.2); }
      if (k === 'n2' && st.leftEarly && near(ROCK, 3.4) && !open()) st.leftEarly = false;
      if (open() && !st.sOpen) { st.sOpen = col.s; if (st.seeing) { say('꼬리가 장승을 다 지났다 — 지금! 북봉으로 «꼬리가 다 들어왔다»', null, 3.4); SFX.drum(0.5); } }
      if (col.s >= st.sX - 4) { cmd('윤 교관', '앞머리가 산길에 닿는다 — 쪽지를 더 기다릴 수 없다! 막아라!', 3.4); ch.deliverN2('yun'); return; }
      S.tension = k === 'n2' && open() ? 0.65 : near(ROCK, 5) ? 0.4 : 0.15;
      ch.detect(dt); },
    due(k, sD, where, line) { const d = st.dl[k]; if (d.done) return; const col = st.col;
      if (!d.late && col.s >= sD) { d.late = true; band('troop', -2, `${where}에 «아직이다»가 늦었다 — 먼저 들킬 뻔했다`); col.halt = Math.max(col.halt, 3); col.look = 1; say(line, null, 3.6); SFX.bad(); }
      if (d.late && col.s >= sD + SPEED * ASSIST) ch.deliver(k, 'seok'); },
    deliver(k, by) { const d = st.dl[k]; if (d.done) return; d.done = true; d.by = by; const man = k === 'n1' ? P.yun : P.oh; SFX.page();
      if (by === 'seok') { P.seok.x = P.seok.tx = man.x + 1.4; P.seok.z = P.seok.tz = man.z + 1.2; P.seok.pose = 'stand'; ppl.talk(P.seok, '헉헉… «아직이다»래요!', 2.6); say(`석이가 대신 달려 ${k === 'n1' ? '북봉' : '동봉'}에 알렸다 — 늦었다`, null, 3.2); }
      else { ppl.talk(man, k === 'n1' ? (d.late ? '늦었구나! … 알았다, 앞머리는 그냥 보낸다.' : '«아직이다»… 알았다. 앞머리는 그냥 보낸다.') : (d.late ? '하마터면 먼저 쏠 뻔했다. 알았다.' : '알았다 — 깃발을 기다리마. 장승은 여기서 안 보이니 네 눈을 믿는다.'), 3.4); if (!d.late) band('troop', 1, `${k === 'n1' ? '북봉' : '동봉'}이 쪽지를 제때 받았다`); }
      const i = ORDER.indexOf(k); if (st.legK === k) ch.leg(ORDER[i + 1]);
      if (by !== 'seok') c.later(1.6, () => say(k === 'n1' ? '다음은 동봉 — 동쪽 능선 오솔길로(골 바닥은 곧 적이 지난다)' : '이제 매바위로 — 장승을 볼 수 있는 곳은 거기뿐이다', null, 3.2)); },
    deliverN2(by) { if (st.ph !== 'run') return; const tl = tail(), col = st.col; st.by = by;
      st.tailAt = Math.round(tl - st.sJ); st.timing = by === 'yun' ? 'late' : tl < st.sJ - 2 ? 'early' : col.s >= st.sX - LATE_K ? 'late' : 'good';
      /* 골 안에 든 몫은 쪽지가 닿은 그 순간으로 센다(흰 천 · 깃발 사이에 줄이 조금 더 걷는 것은 치지 않는다) */
      const alive = col.men.filter((m) => m.st === 'walk'), hi = st.timing === 'late' ? st.sX + 6 : st.sX + 30; let inn = 0; for (const m of alive) { const arc = col.s - m.back; if (arc >= st.sJ - 2 && arc <= hi) inn++; } st.inside = alive.length ? inn / alive.length : 0;
      st.ph = 'signal'; st.sigT = 0; S.detOn = false; S.det = 0; S.tension = 0.5; c.setCrouch(false);
      if (by === 'me') ppl.talk(P.yun, { early: '꼬리가 다 들어왔다고? … 좋다, 흰 천을 올려라!', good: '꼬리가 다 들어왔다! — 흰 천을 올려라!', late: '이제야! 앞머리가 코앞이다 — 흰 천!' }[st.timing], 3);
      P.yun.pose = 'stand'; const fr = flagRig(0xf6f2e6), g = fr ? fr.piv : new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.05), new THREE.MeshStandardMaterial({ color: 0xf6f2e6, side: THREE.DoubleSide })); g.position.set(YUN[0] + (fr ? 0.1 : 0.9), H(YUN[0], YUN[1]) + 3.1, YUN[1]); g.rotation.y = 0.6; const pole = fr ? fr.pole : new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 3.4, 5), new THREE.MeshStandardMaterial({ color: 0x5a4028 })); pole.position.set(YUN[0] + 0.1, H(YUN[0], YUN[1]) + 1.9, YUN[1]); scene.add(g, pole); st.cloth = g; SFX.flag(); },
    /* 서봉 깃발 → 세 봉우리 */
    fire() { st.fired = true; const col = st.col; st.ph = 'battle'; st.battleT = 0;
      const lateN = (st.dl.n1.late ? 1 : 0) + (st.dl.e1.late ? 1 : 0);
      st.win = clamp(st.inside * 0.94 * Math.pow(0.92, lateN) * (st.seen ? 0.92 : 1) * (st.timing === 'late' ? 0.8 : st.timing === 'early' ? 0.85 : 1), 0, 1);
      T.win = Math.round(st.win * 100) / 100; T.sigEarly = st.timing === 'early' ? 1 : 0; T.sigLate = st.timing === 'late' ? 1 : 0; T.spotted = st.seen ? 1 : 0;
      col.halt = 1e9; col.look = 1; band('ammo', -10, '세 봉우리가 한꺼번에 쏘았다');
      if (st.timing === 'good') band('troop', 3, '꼬리가 다 들어온 때에 막았다 — 부대가 온전하다'); else if (st.timing === 'early') band('troop', -2, '너무 일러 꼬리가 달아났다 — 다시 올까 봐 오래 지켰다'); else band('troop', -3, '늦어서 앞머리가 산길로 빠지며 북봉을 쏘았다');
      ch.raiseFlag(); cmd('홍범도(서봉)', st.timing === 'early' ? '쳐라! — 꼬리가 아직 밖이다!' : st.timing === 'late' ? '쳐라! 앞머리를 막아라!' : '지금이다 — 쳐라!', 3);
      c.later(0.3, () => SFX.volley(0.7)); c.later(1.0, () => SFX.volley(0.6)); c.later(1.7, () => SFX.bugle()); c.later(2.2, () => ppl.talk(P.yun, '아이는 바위 뒤로! 엎드려 있어라!', 2.8)); },
    raiseFlag() { const n = c.firstArt('bo_signal_flag'), x = HONG[0] + 1, z = HONG[1] + 1; let m = n ? c.putArt(n, x, z, 0, 1.3) : null;
      if (!m) { const g = new THREE.Group(), pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 4.2, 6), new THREE.MeshStandardMaterial({ color: 0x5a4028 })); pole.position.y = 2.1; g.add(pole); const cl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshStandardMaterial({ color: 0xd8402e, side: THREE.DoubleSide })); cl.position.set(0.82, 3.6, 0); g.add(cl); g.position.set(x, H(x, z), z); scene.add(g); }
      P.hong.pose = 'stand'; },
    /* 싸움: 골 아래 먼 불빛 · 연기 · 소리. 나는 바위 뒤에 엎드린다 */
    battle(dt) { const col = st.col; st.battleT += dt; const bt = st.battleT;
      for (const u of st.units) if (Math.random() < dt * (u.k === 'west' ? 1.8 : 1.3)) { const y = H(u.x, u.z) + 0.5; fx.flash(u.x + Math.sin(u.a) * 1.2, y, u.z + Math.cos(u.a) * 1.2, 1.1); if (Math.random() < 0.4) fx.puff(u.x, y + 0.3, u.z, { size: 1.2, life: 2, vy: 0.4, op: 0.4 }); }
      if (Math.random() < dt * 3) SFX.shot(0.3 + Math.random() * 0.3);
      const target = Math.round(COLN * (0.12 + st.win * 0.42));
      if (st.fell < target && Math.random() < dt * 6) { const ms = col.men.filter((m) => m.st === 'walk'), inside = ms.filter((m) => col.s - m.back >= st.sJ - 6), pool = inside.length ? inside : ms, m = pool[Math.floor(Math.random() * pool.length)]; if (m) { army.fall(m); st.fell++; } }
      if (bt > 4.5 && !st.fled) { st.fled = true; for (const m of col.men) if (Math.random() < 0.85) army.flee(col, m); col.dir = -1; col.speed = 3.5; col.halt = 0; if (col.off) { col.off.st = 'flee'; col.off.arc = col.s - col.off.back; } say('적이 무너져 골 아래로 물러간다!', null, 2.6); }
      if (!st.hushOk && S.crouch && (near(HOLLOW, 4) || !ch.hollowOk())) { st.hushOk = true; say('바위 뒤에 엎드렸다 — 싸움은 골 아래 먼 불빛과 소리뿐이다', null, 3); }
      if (bt > 10 && !st.rainOn) { st.rainOn = true; weather.set({ rain: 1, dark: 1, lightning: true, firstBolt: 6, rebase: true }); SFX.far(); ppl.cloakAll(true); }
      if (bt > 12.5) ch.toRain(); },
    hollowOk() { return dist(S.px, S.pz, HOLLOW[0], HOLLOW[1]) < 70; },
    toRain() { if (st.ph !== 'battle') return; st.ph = 'rain'; st.rainT = 0; SFX.bugle(); P.yun.pose = 'stand';
      cmd('윤 교관', '나팔이다 — 비를 틈타 빠지라는 소리! 동봉은 빗소리에 못 들었을 거다. 달려라 — «북쪽 산길 어귀에서 모인다»!', 5);
      c.later(5.4, () => say('하늘이 깜박이면 곧 번개 — C 로 엎드리자. 번쩍일 때 서 있으면 드러난다', 'rainHow', 4));
      ch.leg('e2'); st.route = near(YUN, 40) ? RIM.slice(1, 4) : [[OH[0] + 1.4, OH[1] + 1.6]]; },
    warn() { if (st.ph === 'rain') say('하늘이 깜박인다 — 엎드려!', null, 1.4); },
    bolt() { if (st.ph !== 'rain') return; st.bolts++; if (S.crouch) st.boltOk++; else { st.boltHit++; if (st.boltHit <= 3) band('troop', -1, '번개 빛에 내가 드러났다 — 남은 적이 봉우리 쪽으로 쏘았다'); SFX.shot(0.5); fx.shake = 0.3; } },
    rain(dt) { st.rainT += dt; S.tension = weather.warning ? 0.8 : 0.3; if (st.rainT > RAIN_MAX) ch.deliverE2('self'); },
    deliverE2(by) { if (st.ph !== 'rain') return; st.rainBy = by; st.ph = 'done'; st.endT = 0; weather.set({ lightning: false }); S.tension = 0; c.setCrouch(false);
      if (by === 'me') { ppl.talk(P.oh, '빗소리에 나팔을 못 들었다 — 고맙다! 모두 일어나라, 북쪽 산길 어귀로!', 3.6); band('troop', 2, '동봉이 비를 틈타 제때 빠졌다'); SFX.good(); }
      else { cmd('오 조장(동봉)', '두 번째 나팔이다 — 늦었다, 서둘러 빠져라!', 3.4); band('troop', -2, '동봉이 늦게 빠졌다 — 빗속에 남은 적과 마주쳤다'); }
      for (const u of st.units) if (u.k === 'east') u.u.on = false;
      const n = 8; for (let i = 0; i < n; i++) { const x = OH[0] - 2 + (i % 3) * 1.4, z = OH[1] + 2 + Math.floor(i / 3) * 1.8; st.walkers.push({ u: army.iaR.add({ x, z, ry: Math.PI }), gap: 1.5 + i * 0.4 }); }
      P.oh.pose = 'stand'; P.oh.tx = RIM[2][0]; P.oh.tz = RIM[2][1]; P.oh.speed = 3.2; },
    /* 동봉 사람들이 일어나 능선길로 북쪽 산길 어귀 쪽으로 */
    walk(dt) { const tg = RIM[1]; for (const w of st.walkers) { if (st.endT < w.gap) continue; const d = dist(w.u.x, w.u.z, tg[0], tg[1]); if (d > 0.4) { const v = Math.min(d, 3.4 * dt); w.u.x += (tg[0] - w.u.x) / d * v; w.u.z += (tg[1] - w.u.z) / d * v; w.u.ry = Math.atan2(tg[0] - w.u.x, tg[1] - w.u.z); } } },
    /* 들킴: 골 바닥 적 마흔 걸음 안 · 매바위 위에 서 있으면(적이 골 안에 있을 때) */
    detect(dt) { const col = st.col; if (st.grace > 0) { st.grace -= dt; S.det = Math.max(0, S.det - 8 * dt); S.detOn = S.det > 0; return; }
      let best = 1e9; const py = H(S.px, S.pz), ty = py + (S.crouch ? 0.4 : 1.5), safe = near(YUN, 6) || near(OH, 6) || near(HONG, 8);
      if (!safe) for (let i = 0; i < col.men.length; i += 3) { const m = col.men[i]; if (m.st !== 'walk') continue; const [x, z, , arc] = army.manPos(col, m); if (arc <= 0) continue; const d = dist(x, z, S.px, S.pz); if (d < best && d < NEAR && c.losClear(x, H(x, z) + 1.6, z, S.px, ty, S.pz, 4)) best = d; }
      const onRock = near(ROCK, 3.6) && !S.crouch && col.s > st.sJ - 40 && tail() < st.sX;
      let rate = 0; if (best < NEAR) rate += 34 * c.exposure() * (1 - best / NEAR); if (onRock) rate += 7;
      if (rate > 0) S.det += rate * dt; else S.det = Math.max(0, S.det - 8 * dt); S.det = clamp(S.det, 0, 100); S.detOn = S.det > 0 || rate > 0;
      S.detLabel = onRock && best >= NEAR ? '매바위 위에 서 있으면 골 안에서 보인다 — C 엎드려' : best < NEAR ? (S.crouch ? '적이 가깝다 — 숨죽여' : '골 바닥 적이 가깝다 — 능선 오솔길로!') : '숨어 있다';
      if (S.det >= 100) ch.spotted(); },
    spotted() { st.seen++; S.det = 30; st.grace = 6; const col = st.col; col.halt = Math.max(col.halt, 3.2); col.look = 1; if (st.seen <= 3) band('trace', 3, '연락원이 적 눈에 띄었다 — 봉우리에 누가 있는 줄 안다'); SFX.whistle();
      say(st.seen === 1 ? '들켰다! 적이 멈춰서 봉우리 쪽을 올려다본다 — 엎드리거나 능선 뒤로!' : '또 들켰다! — 적이 두리번거린다', null, 3.4); },
    still(dt) { const busy = (S.moving) || (c.CH && ch.job()) || near(ROCK, 4) || st.ph === 'rain' && S.crouch; if (!busy) { st.stillT += dt; if (st.stillT > 14) { st.stillT = 0; say('연락원은 한곳에 머물지 않는다 — 쪽지가 기다린다!', null, 3); if (dist(P.seok.x, P.seok.z, S.px, S.pz) < 30) ppl.talk(P.seok, '뛰어! 내가 뒤에 있을게.', 2.4); } } else st.stillT = 0; },
    job() { const k = st.legK;
      if (st.ph === 'brief' && !st.note && dist(S.px, S.pz, P.hong.x, P.hong.z) < 3) return { key: 'note', need: 0.6, label: '홍범도에게 쪽지 받기', fn: () => ch.takeNote() };
      if (st.ph === 'run' && (k === 'n1' || k === 'e1')) { const man = k === 'n1' ? P.yun : P.oh; if (dist(S.px, S.pz, man.x, man.z) < 2.9) return { key: k, need: 0.7, label: `${LEG[k].who}에게 쪽지 «아직이다»`, fn: () => ch.deliver(k, 'me') }; }
      if (st.ph === 'run' && k === 'n2' && dist(S.px, S.pz, P.yun.x, P.yun.z) < 2.9) { if (!st.seenRock) { if (!st.toldRock) { st.toldRock = true; ppl.talk(P.yun, '장승을 보고 왔느냐? 매바위에서 보고 오너라.', 3); } return null; } return { key: 'n2', need: 0.6, label: '윤 교관에게 «꼬리가 다 들어왔다»', fn: () => ch.deliverN2('me') }; }
      if (st.ph === 'rain' && dist(S.px, S.pz, P.oh.x, P.oh.z) < 2.9) return { key: 'e2', need: 0.6, label: '오 조장에게 «비를 틈타 빠진다»', fn: () => ch.deliverE2('me') };
      return null; },
    /* 쪽지 시계(아래 띠): 어디서 어디로 · 얼마나 왔나 · 시계 */
    gauge() { const g = $('gap'), k = st.legK, on = (st.ph === 'run' || st.ph === 'rain') && !!k && !(k === 'n2' && st.seeing); g.style.display = on ? 'block' : 'none'; if (!on) return;
      const L = LEG[k], col = st.col, d = dist(S.px, S.pz, L.to[0], L.to[1]), prog = clamp(1 - d / st.d0, 0, 1); let tl = 1, ln = '', urgent = false;
      if (k === 'n1' || k === 'e1') { const sD = k === 'n1' ? st.sJ : st.sS; tl = clamp((sD - col.s) / Math.max(1, sD - st.sLeg), 0, 1); urgent = st.dl[k].late || tl < 0.3; ln = `📜 ${L.note} → ${L.where} ${L.who} · ${st.dl[k].late ? '늦었다 — 석이가 뛰기 전에!' : k === 'n1' ? '앞머리가 장승에 닿기 전에' : '앞머리가 학교 앞에 닿기 전에'}`; }
      else if (k === 'rock') { tl = clamp((st.sJ - tail()) / Math.max(1, st.sJ - st.tLeg), 0, 1); urgent = tl < 0.3; ln = '🪨 매바위로 — 꼬리가 장승을 지나기 전에 가서 지켜보자'; }
      else if (k === 'n2') { const o = open(); tl = o ? clamp((st.sX - LATE_K - col.s) / Math.max(1, st.sX - LATE_K - (st.sOpen || col.s)), 0, 1) : 1; urgent = o; const v = st.view, ago = v ? Math.max(0, Math.round(st.t - v.at)) : 0, saw = v ? (v.tail >= st.sJ ? '꼬리가 장승을 지났다' : `꼬리가 장승까지 ${Math.round(st.sJ - v.tail)}m`) : ''; ln = (o ? '📜 «꼬리가 다 들어왔다» → 북봉 · 앞머리가 산길에 닿기 전에' : '🪨 꼬리가 장승을 다 지나면 — 북봉으로') + (v && ago > 1 ? ` · 👁 ${ago}초 전: ${saw}` : ''); }
      else if (k === 'e2') { tl = clamp(1 - st.rainT / RAIN_MAX, 0, 1); urgent = tl < 0.35; ln = '📜 «비를 틈타 빠진다» → 동봉 오 조장 · 두 번째 나팔 전에'; }
      g.querySelector('.z0').textContent = k === 'e2' && !near(YUN, 60) ? '' : L.from; g.querySelector('.z1').textContent = ''; g.querySelector('.z2').textContent = L.where;
      g.querySelector('.mk').style.left = (4 + prog * 88) + '%'; g.querySelector('.fire').style.width = tl * 100 + '%'; g.className = 'gauge ' + (urgent ? 'near' : 'ok');
      const man = k === 'n1' || k === 'n2' ? P.yun : k === 'rock' ? null : P.oh, close = man && dist(S.px, S.pz, man.x, man.z) < 4;
      const lt = k === 'n2' && !open() && near(ROCK, 4) ? (S.crouch ? '엎드려 지켜본다 — 꼬리가 장승을 지나면 뛰자' : 'C 로 엎드려 지켜보자 — 서 있으면 보인다')
        : k === 'n2' && !open() && st.leftEarly ? '꼬리가 아직 장승 밖이다 — 일찍 알리면 꼬리가 달아난다'
        : close ? `${man.name} 곁에 가만히 서면 쪽지를 건넨다` : S.detOn && S.det > 30 ? '적 눈에 띈다 — 능선 오솔길로!' : st.ph === 'rain' && weather.warning ? '⚡ 번쩍이기 전에 — 엎드려!' : S.running ? '달린다 — 돌무더기를 따라' : '뛰어라 — 연락원은 멈추지 않는다';
      g.querySelector('.lt').textContent = lt; g.querySelector('.fl').textContent = ln; },
    /* 골짜기 눈금: 장승이 보이는 곳(서봉 곁 · 매바위)에서만 지금 것, 다른 데서는 「몇 초 전에 본 것」 */
    vbar() { const el = $('vbar'); if (!el) return; const on = st.ph === 'run' && !!st.view && st.seeing; el.style.display = on ? 'block' : 'none'; if (!on) return;
      const v = st.view, L = st.sX + 30, k = (s) => clamp(s / L, 0, 1) * 100, stale = !st.seeing, ago = Math.max(0, Math.round(st.t - v.at)), o = v.tail >= st.sJ && v.head < st.sX;
      el.querySelector('.span').style.left = k(v.tail) + '%'; el.querySelector('.span').style.width = Math.max(1, k(v.head) - k(v.tail)) + '%';
      el.querySelector('.jang').style.left = k(st.sJ) + '%'; el.querySelector('.exit').style.left = k(st.sX) + '%';
      el.className = 'gauge ' + (stale ? '' : o ? 'open' : v.tail >= st.sJ - 25 ? 'near' : ''); el.style.opacity = stale ? 0.6 : 1;
      const what = v.tail >= st.sJ ? '꼬리가 장승을 지났다' : `꼬리가 장승까지 ${Math.round(st.sJ - v.tail)}m`;
      el.querySelector('.lt').textContent = stale ? `👁 장승이 안 보인다 — ${ago}초 전에 본 것: ${what}` : o ? '👁 꼬리가 다 들어왔다 — 북봉으로!' : v.tail < st.sJ ? `👁 ${what}` : '👁 앞머리가 산길에 닿는다!'; },
    /* 매바위: 바위 뒤 높은 데서 장승 쪽으로(장승 · 꼬리가 화면 가운데) · 숲 비탈: 나무 위로 높이(조작 방향은 그대로) */
    camAt() { const ph = innerWidth < innerHeight, py = H(S.px, S.pz);
      if (st.ph === 'run' && near(ROCK, 5)) { const y = H(ROCK[0], ROCK[1]), mx = (ROCK[0] + JANG[0]) / 2, mz = (ROCK[1] + JANG[1]) / 2; return ph ? { pos: [ROCK[0] + 26, y + 96, ROCK[1] - 40], look: [ROCK[0] * 0.8 + JANG[0] * 0.2, 10, ROCK[1] * 0.8 + JANG[1] * 0.2 + 14], fov: 60 } : { pos: [ROCK[0] + 30, y + 66, ROCK[1] - 30], look: [mx + 2, 8, mz + 2], fov: 48 }; }
      /* 폰: 아래쪽 반은 단추가 덮으니 늘 높이 — 나는 화면 가운데보다 조금 위에 */
      if (ph && (st.ph === 'run' || st.ph === 'rain' || st.ph === 'battle' || st.ph === 'brief')) { const a = S.yaw; return { pos: [S.px + Math.sin(a) * 15, py + 36, S.pz + Math.cos(a) * 15], look: [S.px + Math.sin(a) * 5, py, S.pz + Math.cos(a) * 5], fov: 54 }; }
      if ((st.ph === 'run' || st.ph === 'rain' || st.ph === 'battle' || st.ph === 'brief') && c.forestAt(S.px, S.pz) >= 2) { const a = S.yaw, bk = ph ? 18 : 20, hh = ph ? 40 : 34; return { pos: [S.px + Math.sin(a) * bk, py + hh, S.pz + Math.cos(a) * bk], look: [S.px - Math.sin(a) * 3, py, S.pz - Math.cos(a) * 3], fov: ph ? 52 : 46 }; }
      return null; },
    cine() { const ph = innerWidth < innerHeight;
      if (st.ph === 'brief' && st.t < 4.5) return { pos: [HONG[0] - 6, H(HONG[0], HONG[1]) + 6.5, HONG[1] + 5.5], look: [HONG[0] + 5, H(HONG[0], HONG[1]) - 1, HONG[1] - 1.5], fov: ph ? 60 : 46, snap: st.t < 0.1 };
      if (st.ph === 'signal') return { pos: [YUN[0] + 7, H(YUN[0], YUN[1]) + 4, YUN[1] + 5], look: [YUN[0] - 2, H(YUN[0], YUN[1]) + 2, YUN[1] - 1], fov: ph ? 60 : 46, snap: st.sigT < 0.1 };
      if (st.ph === 'battle' && st.battleT < 6) { const q = army.center(st.col) || [184, 220]; return { pos: [206, H(206, 124) + 6, 124], look: [q[0], H(q[0], q[1]) + 1, q[1]], fov: ph ? 56 : 42 }; }
      if (st.ph === 'done') return { pos: [OH[0] - 18, H(OH[0], OH[1]) + 12, OH[1] + 8], look: [OH[0] - 3, H(OH[0], OH[1]) + 1, OH[1] - 10], fov: ph ? 60 : 46 };
      return null; },
    tasks() { const L = [], ph = st.ph, k = st.legK, dl = st.dl, run = ph === 'run';
      L.push({ id: 'note', req: true, t: '홍범도에게 쪽지 받기', how: '홍범도 곁에 <b>가만히</b> 서면 쪽지를 받는다', done: () => st.note, at: () => (ph === 'brief' ? [P.hong.x, P.hong.z] : null), tag: '🎖 홍범도 — 쪽지' });
      L.push({ id: 'n1', req: true, t: dl.n1.by === 'seok' ? '북봉에 «아직이다» (석이가 대신)' : '북봉 윤 교관에게 «아직이다»', how: () => (dl.n1.late ? '늦었다! 서두르자 — 앞머리가 벌써 장승을 지났다' : '골 위쪽을 가로질러 북봉으로 — 적이 아직 멀 때'), done: () => !!dl.n1.done, wait: ph === 'brief', at: () => (run && k === 'n1' ? ch.aim() : null), tag: () => ch.tagFor('n1') });
      L.push({ id: 'e1', req: true, t: dl.e1.by === 'seok' ? '동봉에 «아직이다» (석이가 대신)' : '동봉 오 조장에게 «아직이다»', how: () => (dl.e1.late ? '늦었다! 서두르자' : '동쪽 <b>능선 오솔길</b>로 — 돌무더기를 따라(골 바닥은 곧 적이 지난다)'), done: () => !!dl.e1.done, wait: ph === 'brief' || k === 'n1', at: () => (run && k === 'e1' ? ch.aim() : null), tag: () => ch.tagFor('e1') });
      L.push({ id: 'rock', req: true, t: '매바위에서 장승 지켜보기', how: '장승이 보이는 곳은 서봉 곁과 매바위뿐 — 매바위로', done: () => st.seenRock, gone: () => ph !== 'brief' && ph !== 'run' && !st.seenRock, wait: ph === 'brief' || k === 'n1' || k === 'e1', at: () => (run && k === 'rock' ? ch.aim() : null), tag: () => ch.tagFor('rock') });
      L.push({ id: 'n2', req: true, t: '북봉에 «꼬리가 다 들어왔다» — 때 맞춰', how: () => (!open() ? (near(ROCK, 5) ? '<kbd>C</kbd> 엎드려 아래 「골짜기 눈금」을 보자 — 꼬리가 장승을 다 지나면 뛴다' : '꼬리가 아직 장승 밖이다 — 너무 이르면 꼬리가 달아난다') : '능선 오솔길로 북봉까지 — 앞머리가 산길에 닿기 전에'), done: () => !!st.by && st.by !== 'yun', gone: () => st.by === 'yun', wait: ph === 'brief' || (k !== 'n2'), at: () => (run && k === 'n2' ? ch.aim() : null), tag: () => ch.tagFor('n2') });
      L.push({ id: 'hush', req: true, t: '바위 뒤에 엎드리기', how: () => (st.hushOk ? '엎드려 기다린다 — 하늘이 어두워진다' : ch.hollowOk() ? '북봉 동쪽 바위 뒤(초록 고리)에서 <kbd>C</kbd>' : '그 자리에서 <kbd>C</kbd> 엎드리자'), done: () => ph === 'rain' || ph === 'done', wait: ph !== 'battle', at: () => (ph === 'battle' ? (ch.hollowOk() && !near(HOLLOW, 3.5) ? HOLLOW : [S.px, S.pz]) : null), tag: () => (st.hushOk ? '🤫 엎드려 기다리기' : ch.hollowOk() && !near(HOLLOW, 3.5) ? '🪨 바위 뒤로' : '🙇 C — 엎드리기') });
      L.push({ id: 'e2', req: true, t: '빗속에 동봉으로 «비를 틈타 빠진다»', how: '동쪽 능선 오솔길로 동봉 오 조장에게 — 하늘이 깜박이면 <kbd>C</kbd>', done: () => st.rainBy === 'me', gone: () => st.rainBy === 'self', wait: ph !== 'rain', at: () => (ph === 'rain' ? ch.aim() : null), tag: () => ch.tagFor('e2') });
      L.push({ id: 'bolt', req: false, t: '번개 칠 때 엎드리기', n: () => [st.boltOk, Math.max(2, st.bolts)], how: '하늘이 희미하게 깜박이면 곧 번쩍인다 — 그 사이 <kbd>C</kbd>', done: () => st.boltOk >= 2 && !st.boltHit, gone: () => st.boltHit > 0 || (ph === 'done' && st.boltOk < 2), at: () => (ph === 'rain' ? ch.aim() : null), tag: '⚡ 깜박이면 C' });
      return L; },
    tagFor(k) { const L = LEG[k], a = ch.aim(); if (!L || !a) return ''; const man = k === 'n1' || k === 'n2' ? P.yun : k === 'rock' ? null : P.oh;
      if (k === 'n2' && st.seenRock && !open() && near(ROCK, 12) && !st.leftEarly) return S.crouch ? '🤫 엎드려 지켜보기' : '🙇 C — 엎드려 지켜보기';
      if (man && a[0] === man.x && a[1] === man.z) return `🎖 ${L.who} — ${L.note}`; if (k === 'rock' && a === ROCK) return '🪨 매바위'; return `🪨 돌무더기 — ${L.where} 가는 길`; },
    tags(put) { const ph = st.ph; if (ph !== 'run' && ph !== 'rain' && ph !== 'brief') return;
      const cur = ch.aim(), lab = (p, who, sub, r) => { if (cur && cur[0] === p.x && cur[1] === p.z) return; if (dist(S.px, S.pz, p.x, p.z) < r && dist(S.px, S.pz, p.x, p.z) > 4) put(p.x, H(p.x, p.z) + 2.7, p.z, `${who}<small>${sub}</small>`, ''); };
      if (ph !== 'brief') lab(P.hong, '홍범도', '서봉 · 큰 조', 70); lab(P.yun, '윤 교관', '북봉 · 막는 조', 80); lab(P.oh, '오 조장', '동봉', 80);
      if (ph === 'run' && (st.legK === 'rock' || st.legK === 'n2') && !near(ROCK, 5)) put(ROCK[0], H(ROCK[0], ROCK[1]) + 3.4, ROCK[1], '🪨 매바위<small>장승이 보인다</small>', 'good');
      if (st.seeing) { put(JANG[0], H(JANG[0], JANG[1]) + 4.2, JANG[1], '🪵 장승<small>꼬리가 여기를 지나면</small>', open() ? 'good' : '');
        const q = army.center(st.col); if (q) put(q[0], H(q[0], q[1]) + 3, q[1], `일본군 약 ${army.alive(st.col)}명<small>골 안으로 올라온다</small>`, 'hot');
        if (P.kang.m.visible && st.kS < st.sX + 20) put(P.kang.x, H(P.kang.x, P.kang.z) + 3, P.kang.z, '🏃 아버지(강 포수)<small>꾀는 조</small>', 'good'); } },
    mini(g, k, X, Z) { g.setLineDash([4, 4]); g.lineWidth = 2.4; g.strokeStyle = 'rgba(255,214,110,.95)'; g.beginPath(); g.moveTo(X(START[0]), Z(START[1])); for (const w of WAY1) g.lineTo(X(w[0]), Z(w[1])); g.stroke();
      g.beginPath(); g.moveTo(X(RIM[0][0]), Z(RIM[0][1])); for (const w of RIM) g.lineTo(X(w[0]), Z(w[1])); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#d8a94a'; g.beginPath(); g.arc(X(JANG[0]), Z(JANG[1]), 4, 0, 6.28); g.fill();
      g.fillStyle = '#8ad0ff'; g.beginPath(); g.arc(X(ROCK[0]), Z(ROCK[1]), 4.5, 0, 6.28); g.fill();
      for (const [p, col] of [[HONG, '#ffcf4d'], [YUN, '#ffcf4d'], [OH, '#ffcf4d']]) { g.fillStyle = col; g.fillRect(X(p[0]) - 3.5, Z(p[1]) - 3.5, 7, 7); }
      if (P.kang.m.visible && st.dadIn) { g.fillStyle = '#7ad07a'; g.beginPath(); g.arc(X(P.kang.x), Z(P.kang.z), 3.4, 0, 6.28); g.fill(); } },
    finish() { if (st.done) return; st.done = true; const tmg = st.timing || 'none', ok = tmg === 'good', dl = st.dl;
      const nk = (d) => (d.by === 'seok' ? 'seok' : d.late ? 'late' : 'ok'), n1 = nk(dl.n1), e1 = nk(dl.e1);
      T.boltOk = st.boltOk; T.bolts = st.bolts; T.retOk = st.rainBy === 'me' ? 1 : 0;
      const idle = st.by === 'yun' && n1 === 'seok' && e1 === 'seok';
      const head = idle ? '봉우리 사이를 달리지 못했다 — 석이와 북봉이 대신 했다' : ok ? (n1 === 'ok' && e1 === 'ok' && !st.seen ? '봉우리 사이를 달려, 꼬리가 다 들어온 때를 북봉에 전했다' : '「꼬리가 다 들어왔다」를 제때 전했다') : tmg === 'early' ? '「꼬리가 다 들어왔다」가 너무 일렀다 — 꼬리가 달아났다' : '「꼬리가 다 들어왔다」가 늦었다 — 북봉이 스스로 막았다';
      T.r2 = { head, ok, timing: tmg, by: st.by || 'none', n1, e1, rock: st.seenRock ? 1 : 0, tailAt: st.tailAt || 0, seen: st.seen, win: T.win || 0, bolts: st.bolts, boltOk: st.boltOk, rain: st.rainBy === 'me' ? 'ok' : 'late', dad: st.dadSeen ? 1 : 0 };
      const nm = { ok: '제때', late: '늦게', seok: '석이가 대신' };
      c.endChapter({ b0: st.b0, t0: st.t0, head,
        marks: [{ t: `북봉 «아직이다» — ${nm[n1]}`, ok: n1 === 'ok' }, { t: `동봉 «아직이다» — ${nm[e1]}`, ok: e1 === 'ok' }, { t: st.seenRock ? '매바위에서 지켜봤다' : '장승을 못 봤다', ok: st.seenRock },
          { t: { good: '「꼬리가 다 들어왔다」 — 때가 맞았다', early: '「꼬리가 다 들어왔다」 — 너무 일렀다', late: st.by === 'yun' ? '북봉이 스스로 막았다' : '「꼬리가 다 들어왔다」 — 늦었다', none: '—' }[tmg], ok }, { t: st.seen ? `적 눈에 ${st.seen}번 띔` : '들키지 않았다', ok: !st.seen }, { t: st.rainBy === 'me' ? '빗속에 동봉에 알렸다' : '동봉이 늦게 빠졌다', ok: st.rainBy === 'me' }],
        lines: [`서봉의 홍범도에게서 «아직이다»를 받아 ${n1 === 'seok' ? '석이가 북봉에 대신 전했다' : `북봉 윤 교관에게 ${nm[n1]} 전했고`}, ${e1 === 'seok' ? '동봉에는 석이가 대신 달렸다' : `동봉 오 조장에게 ${nm[e1]} 전했다`}`,
          st.seenRock ? `매바위에 엎드려 장승을 지켜보았다${st.dadSeen ? ' — 아버지(꾀는 조)가 적을 꾀어 골 안으로 달려 들어오는 것을 보았다' : ''}` : '매바위에 가지 못해 장승을 보지 못했다 — 북봉은 앞머리를 보고서야 알았다',
          { good: `꼬리가 장승을 다 지난 때에 북봉에 닿았다 — 흰 천, 그리고 서봉의 깃발. 적의 ${Math.round(st.inside * 100)}%가 골 안에 있었다`, early: `꼬리가 장승을 다 지나기 전에 알렸다 — 깃발이 일러 적의 ${Math.round((1 - st.inside) * 100)}%가 골 밖에서 달아났다`, late: st.by === 'yun' ? '앞머리가 산길에 닿자 북봉이 쪽지를 기다리지 못하고 막았다' : '늦게 닿아 앞머리가 산길에 바짝 다가왔다', none: '' }[tmg],
          st.seen ? `골 바닥 적 눈에 ${st.seen}번 띄어 적이 봉우리를 올려다보았다` : '능선 오솔길로 다녀 한 번도 들키지 않았다',
          `비가 쏟아졌다 — ${st.rainBy === 'me' ? '나팔을 못 들은 동봉에 «비를 틈타 빠진다»를 전했다' : '동봉은 두 번째 나팔에 늦게 빠졌다'}${st.bolts ? ` · 번개 ${st.bolts}번 가운데 ${st.boltOk}번 엎드렸다` : ''}`].filter(Boolean),
        pass: [`이긴 크기 ${Math.round((T.win || 0) * 100)}% · 👥 부대 ${Math.round(S.band.troop)} — 쪽지가 제때 닿은 만큼 · 👣 흔적 ${Math.round(S.band.trace)}`, '3막에서 쓰는 것: 앞서 달려 길을 찾기 — 다른 부대를 찾아 북쪽 숲길로'],
        hist: '역사 한 줄: 홍범도를 중심으로 한 여러 독립군 부대는 봉오동에서 일본군을 물리쳤다(교과서).<br><small>나(강 포수의 아이) · 아버지(강 포수)와 꾀는 조 · 석이 · 윤 교관 · 오 조장 · 매바위 · 능선 오솔길 · 쪽지와 그 말(«아직이다» · «꼬리가 다 들어왔다») · 흰 천 · 장승 · 소나기와 번개 · 모든 숫자는 놀이로 꾸민 것이다. 그날 누가 어느 봉우리 사이를 달렸는지, 싸움 날의 비 이야기는 교과서에 나오지 않는다. 홍범도와 윤 교관의 말도 꾸민 말이다.</small>', delay: 0.4 }); },
    dispose() { for (const id of ['gap', 'vbar']) { const el = $(id); if (el) { el.style.display = 'none'; el.style.opacity = ''; } } weather.onWarn = null; weather.onBolt = null; S.detOn = false; } };
  return ch;
}
