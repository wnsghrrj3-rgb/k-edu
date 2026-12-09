/* 2막 2장 「골짜기 준비」 (그날 밤 · 새벽까지 · 봉오동 상촌) — 설계 「큰판셋 v1」 B-6 2장
   「봉오동은 사방이 산인 긴 골짜기다. 마을 사람들을 미리 산으로 올린다. 세 봉우리 가운데 어디에 누구를 숨길지 홍범도가 묻는다.
    지금 판의 「비탈 자리 살피기」를 넓힌다.」
   차례: 구장에게 알리기 → 집집이 문 두드리기(여덟 채 · 열두 사람) · 아궁이 불 끄기 · 김 노인 모시기(줄 이끌기 쉬운 판)
        → 세 봉우리 살피기(둘 이상) → 학교 마당에서 홍범도의 물음(큰 조 · 막는 조, 다 안 올라갔으면 기다릴까) → 새벽.
   맞물림(설계 B-4): 복순 어멈이 내놓는 밥 — 받으면 부대는 배부르지만 흔적이 남는다.
   넘기는 값: upN/upAll · villUp · fires · fireLeft · food · bigAt · stopAt · grade · late · surveyed. 숫자는 놀이로 꾸민 것. */
import { clamp, dist, canvasTex } from '../scene/kit.js';

export const HOME = [184, 262], SCHOOL_YARD = [190, 248], HIDE = [[196, 212], [214, 214], [244, 230], [272, 242]], REFUGE = [272, 242];
/* 봉우리 살피는 자리(봉우리 앞 비탈) · 살피면 알게 되는 것 */
export const LOOKS = {
  west: { x: 142, z: 200, name: '서봉', see: '골 안이 다 보인다 · 상촌 어귀 장승까지 한눈에', slope: '비탈이 가팔라 적이 기어오르지 못한다', risk: '', fan: [Math.PI * 0.42, Math.PI * 0.82] },
  east: { x: 228, z: 192, name: '동봉', see: '골 안이 보인다 · 장승은 나무에 가린다', slope: '비탈이 완만하다', risk: '바로 뒤가 피난 골 — 큰 싸움이 마을 사람 쪽으로 번진다', fan: [-Math.PI * 0.85, -Math.PI * 0.45] },
  north: { x: 196, z: 140, name: '북봉', see: '골 끝 북쪽 산길이 발밑이다 — 앞머리를 막는 자리', slope: '장승은 너무 멀어 안 보인다', risk: '', fan: [Math.PI * 0.85, Math.PI * 1.2] } };
/* 집마다 사는 사람(상촌 여덟 채 · 열두 사람) */
const HOUSEHOLD = [['gu', 'vil'], ['bok', 'bong'], ['kim'], ['vil', 'vilw'], ['vilw', 'kid'], ['vil'], ['vilw'], ['vil']];
const LEN = 300;

export default function b22(c) {
  const { S, say, cmd, band, pad, pads, put, ppl, choose, SFX, H, VILLAGES, chimneys, card, scene, THREE } = c;
  const st = { ph: 'night', t: 0, told: false, knocked: new Set(), fireOut: new Set(), food: null, surveyed: new Set(), met: false, bigAt: null, stopAt: null, grade: null, wait: null, dawnT: 0, endT: 0, b0: null, t0: null, vill: [], kimLed: false, fans: [], glow: [] };
  const P = {};
  const HOUSES = VILLAGES.sang.map(([x, z], i) => ({ i, x, z, dx: x + (x < 184 ? 5.5 : -5.5), dz: z }));
  const ch = {
    id: 'b22', title: '골짜기 준비', when: '그날 밤 · 새벽까지', place: '봉오동 상촌', len: LEN, region: [100, 100, 290, 300], miniR: [96, 96, 296, 306], zones: ['sang', 'west', 'east', 'north', 'refuge', 'jang'], yaw: 0,
    goal: '날이 밝기 전에 — 마을 사람들을 피난 골로, 세 봉우리를 살펴 홍범도에게', idle: '밤이 깊어 간다',
    get st() { return st; },
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      S.px = HOME[0]; S.pz = HOME[1]; S.pdir2 = Math.PI;
      st.lamp = new THREE.PointLight(0xffb060, 26, 16, 1.6); scene.add(st.lamp);   /* 내가 든 등불 */
      ch.night(0);
      /* 아궁이 불빛(문간) — 끄면 꺼진다. 굴뚝 연기도 같이 */
      const tex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,140,1)'); r.addColorStop(0.4, 'rgba(255,150,60,.55)'); r.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
      for (const h of HOUSES) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.position.set(h.x + (h.dx - h.x) * 0.45, H(h.x, h.z) + 1.1, h.z); s.scale.set(4, 4, 1); scene.add(s); st.glow.push(s); pad('h' + h.i, h.dx, h.dz, 0xffcf4d, 1.9); }
      /* 적의 모닥불 — 남쪽 하촌(봉우리에서 보인다) */
      for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); const x = 160 + i * 6, z = 456 + (i % 2) * 8; s.position.set(x, H(x, z) + 1, z); s.scale.set(7, 7, 1); scene.add(s); st.glow.push(s); s.userData.enemy = true; }
      c.addTarget({ id: 'camp', x: 172, get y() { return H(172, 460) + 2; }, z: 460, range: 400, need: 0.5, label: () => '적의 모닥불<small>하촌에서 밤을 샌다</small>', line: () => '🔥 하촌에 적의 모닥불 — 내일 아침이면 이 골로 들어온다', onSeen: () => say('하촌에 적의 모닥불 — 놈들은 거기서 밤을 샌다', 'camp', 3) });
      /* 사람들 */
      P.hong = ppl.cast('hong', SCHOOL_YARD[0], SCHOOL_YARD[1], Math.PI); P.hong.look = 'me';
      P.sot = ppl.cast('sot', SCHOOL_YARD[0] + 3, SCHOOL_YARD[1] + 1.5, -Math.PI / 2);
      HOUSES.forEach((h, i) => HOUSEHOLD[i].forEach((k, j) => { const p = ppl.cast(k, h.dx + (j ? 1.4 : -0.6) * (h.x < 184 ? -1 : 1), h.dz + j * 1.6 - 0.6, h.x < 184 ? Math.PI / 2 : -Math.PI / 2, { speed: k === 'kim' ? 1.5 : 2.6 }); p.quiet = true; p.m.visible = false; st.vill.push({ p, house: i, wp: -1, up: false, key: k }); }));
      P.gu = st.vill[0].p; P.gu.m.visible = true; P.gu.quiet = false; P.gu.x = HOUSES[0].dx + 2; P.gu.tx = P.gu.x; P.gu.look = 'me';
      for (const k of Object.keys(LOOKS)) pad('L' + k, LOOKS[k].x, LOOKS[k].z, 0x8ad0ff, 2.4);
      pad('hong', SCHOOL_YARD[0], SCHOOL_YARD[1] + 3, 0xffcf4d, 2.2);
      c.later(0.6, () => cmd('홍범도', '적은 하촌에서 밤을 샌다. 날이 밝으면 이 골로 들어온다. 그 전에 — 마을 사람들을 산으로, 그리고 세 봉우리를 살펴 오게.', 5.4));
      c.later(6.4, () => say('먼저 구장 할아버지(노란 고리)에게 알리자 — 마을 사람들이 구장 말을 듣는다', null, 4.2));
    },
    night(k) { /* k: 0 한밤 → 1 새벽 */ const m = (a, b) => { const A = new THREE.Color(a), B = new THREE.Color(b); return A.lerp(B, k).getHex(); };
      c.setLight({ sun: [m(0xa8c0f0, 0xffc890), 0.95 + k * 1.0], hemi: [m(0x6070a0, 0xc8cce0), 0.95 + k * 0.3, m(0x222a1c, 0x4a5236)], fog: [m(0x1c2840, 0xc8b8a8), 70 + k * 70, 300 + k * 240], sky: [m(0x0c1628, 0x5a7ab0), m(0x26365a, 0xf0c8a0), m(0xdce6ff, 0xffd090), [0.4, 0.5 - k * 0.38, -0.6], 0.3 + k * 0.35], clouds: [m(0x7a86a0, 0xf4dcc8), 0.6 + k * 0.3], exp: 1.12 - k * 0.04 });
      if (st.lamp) st.lamp.intensity = (1 - k) * 26;
      ch.sunOff = [60, 70 - k * 40, -40]; },
    /* 채우기 3: 마감 칩 */
    clock() { if (st.ph !== 'night') return null; return { id: 'b22night', what: '날이 밝기 전에 — 피난 골 · 세 봉우리', left: LEN - st.t, total: LEN, loss: '날이 밝으면 — 못 한 일은 남은 채로 아침을 맞는다', who: '홍범도', hurry: '동쪽 하늘이 희끄무레하다 — 서둘러라' }; },
    timeK() { return clamp(1 - st.t / LEN, 0, 1); },
    upN() { return st.vill.filter((v) => v.up).length; },
    update(dt) {
      st.t += dt; if (st.lamp) st.lamp.position.set(S.px + 0.6, H(S.px, S.pz) + 2.2, S.pz + 0.4);
      /* 불빛 깜박 · 끈 집은 꺼진다 */
      st.glow.forEach((s, i) => { if (s.userData.enemy) { s.material.opacity = 0.7 + Math.sin(S.t * 9 + i * 2) * 0.2; return; } const on = !st.fireOut.has(i); s.material.opacity += ((on ? 0.85 + Math.sin(S.t * 11 + i) * 0.12 : 0) - s.material.opacity) * Math.min(1, dt * 3); s.visible = s.material.opacity > 0.02; });
      HOUSES.forEach((h, i) => { if (chimneys[i]) chimneys[i].on = !st.fireOut.has(i); });
      /* 마을 사람: 문간 → 피난 골 길 */
      for (const v of st.vill) { const p = v.p; if (v.wp < 0 || v.up) continue;
        if (v.key === 'kim' && v.wp < 2 && !st.kimLed) { const d = dist(p.x, p.z, S.px, S.pz); if (d < 8) { p.tx = S.px + 1.5; p.tz = S.pz + 1.5; p.pose = 'stand'; } else { p.tx = p.x; p.tz = p.z; if (!st.kimWait) { st.kimWait = 1; ppl.talk(p, '여보게, 같이 가 주게… 길이 어두워.', 3); } } if (dist(p.x, p.z, HIDE[1][0], HIDE[1][1]) < 7) { st.kimLed = true; v.wp = 2; band('village', 2, '김 노인을 피난 길까지 모셨다'); ppl.talk(p, '고맙네. 여기서부턴 혼자 가겠네.', 3); } continue; }
        const w = HIDE[v.wp] || REFUGE, j = (v.p.x * 7 + v.house) % 5 - 2.5; p.tx = w[0] + j; p.tz = w[1] + j * 0.5;
        if (dist(p.x, p.z, p.tx, p.tz) < 1.2) { if (v.wp < HIDE.length - 1) v.wp++; else { v.up = true; p.tx = p.x; p.tz = p.z; band('village', 1, '마을 사람이 피난 골에 닿았다', true); } } }
      /* 밤이 끝난다 */
      if (st.ph === 'night' && st.t > LEN && !c.choosing()) ch.timeUp();
      if (st.ph === 'dawn') { st.dawnT += dt; ch.night(clamp(st.dawnT / 6, 0, 1)); if (st.dawnT > 7.5) ch.finish(); }
      for (const k of Object.keys(LOOKS)) pads['L' + k].m.visible = st.ph === 'night' && !st.surveyed.has(k);
      HOUSES.forEach((h, i) => { pads['h' + i].m.visible = st.ph === 'night' && st.told && (!st.knocked.has(i) || !st.fireOut.has(i)); });
      pads.hong.m.visible = st.ph === 'night' && st.surveyed.size >= 2;
      if (st.surveyed.size) ch.spot();
      S.tension = st.ph === 'night' ? clamp((st.t - LEN * 0.6) / (LEN * 0.4), 0, 0.6) : 0;
      if (st.ph === 'night' && st.t > LEN * 0.75) say('동쪽 하늘이 희끄무레하다 — 날이 곧 밝는다!', 'late', 3.4);
    },
    houseAt() { for (const h of HOUSES) if (dist(S.px, S.pz, h.dx, h.dz) < 2.4) return h; return null; },
    peakAt() { for (const k of Object.keys(LOOKS)) if (dist(S.px, S.pz, LOOKS[k].x, LOOKS[k].z) < 2.6) return k; return null; },
    job() { if (st.ph !== 'night' || c.choosing()) return null;
      if (!st.told && dist(S.px, S.pz, P.gu.x, P.gu.z) < 3.4) return { key: 'gu', need: 0.8, label: '구장 할아버지에게 알리기', fn: () => ch.tell() };
      const h = st.told && ch.houseAt();
      if (h && !st.knocked.has(h.i)) return { key: 'k' + h.i, need: 1.0, label: '문 두드리기', fn: () => ch.knock(h) };
      if (h && !st.fireOut.has(h.i)) return { key: 'f' + h.i, need: 1.2, label: '아궁이 불 끄기', fn: () => ch.fire(h) };
      const pk = ch.peakAt(); if (pk && !st.surveyed.has(pk)) return { key: 'L' + pk, need: 2.4, label: `${LOOKS[pk].name} — 비탈 자리 살피기(가만히)`, fn: () => ch.survey(pk) };
      if (st.surveyed.size >= 2 && dist(S.px, S.pz, P.hong.x, P.hong.z) < 3.6) return { key: 'meet', need: 0.6, label: '홍범도에게 알리기', fn: () => ch.meet() };
      return null; },
    tell() { st.told = true; SFX.knock(); band('village', 2, '구장이 마을 사람들에게 말을 돌린다');
      ppl.talk(P.gu, '내일 놈들이 이 골로 온다고? … 알겠소. 집집이 문을 두드려 주시오. 늙은이와 아이부터.', 4.6);
      ch.knock(HOUSES[0], true); say('집마다 문간(노란 고리)에 서서 문을 두드리자 · 불도 끄자 — 불 땐 자리는 「방금까지 사람이 있었다」는 흔적이다', null, 5); },
    knock(h, quiet) { if (st.knocked.has(h.i)) return; st.knocked.add(h.i); if (!quiet) SFX.knock();
      for (const v of st.vill) if (v.house === h.i) { v.p.m.visible = true; v.wp = v.key === 'kim' ? 0 : 0; if (v.key === 'gu') { v.p.look = null; v.p.quiet = true; } }
      const who = HOUSEHOLD[h.i];
      if (who.includes('bok')) { const b = st.vill.find((v) => v.key === 'bok'); b.wp = -1; b.p.m.visible = true; b.p.look = 'me'; ch.offer(b); }
      else if (who.includes('kim')) { const k = st.vill.find((v) => v.key === 'kim'); ppl.talk(k.p, '무릎이 시원찮아서… 길까지만 같이 가 주게.', 3.6); say('김 노인은 혼자 못 간다 — 곁에 붙어 피난 길(동쪽 오르막 어귀)까지 모시자', null, 3.8); }
      else if (!quiet) { const v = st.vill.find((q) => q.house === h.i); if (v) ppl.talk(v.p, ['알겠소, 곧 올라가리다.', '애들 깨워 올라가겠소.', '불은 우리가 끄리까?'][h.i % 3], 2.6); } },
    offer(b) { ppl.talk(b.p, '식은 밥이라도 드시오. 밤새 굶었을 텐데.', 3.4);
      choose('복순 어멈 — 「식은 밥이라도 드시오」', [
        { ic: '🍚', t: '고맙게 받는다', s: '부대가 마당에 앉아 먹는다', gain: '🍚 배고픔 −18', loss: '👣 흔적 +6 — 그릇 · 자리 · 발자국', fn: () => { st.food = 'eat'; band('hunger', -18, '마을 밥을 먹었다'); band('trace', 6, '마당에 우리가 먹은 자리'); ch.afterOffer(b, '많이 드시오. 그릇은 우리가 치우리다.'); } },
        { ic: '🍙', t: '주먹밥만 싸 간다', s: '먹은 자리 없이 들고 간다', gain: '🍚 배고픔 −8', loss: '👣 흔적 +2', fn: () => { st.food = 'pack'; band('hunger', -8, '주먹밥을 싸 갔다'); band('trace', 2, '쌀독이 비었다'); ch.afterOffer(b, '그럼 몇 덩이만 뭉쳐 드리리다.'); } },
        { ic: '🙏', t: '마음만 받는다', s: '마을 사람 몫을 남긴다', gain: '🏘 마을 +3', loss: '배는 그대로 고프다', fn: () => { st.food = 'no'; band('village', 3, '마을 사람 몫을 남겼다'); ch.afterOffer(b, '…고집도. 그럼 몸조심하시오.'); } }], '받으면 부대는 산다 — 그러나 적이 「누가 다녀갔다」를 안다');
    },
    afterOffer(b, line) { ppl.talk(b.p, line, 3); b.p.look = null; b.wp = 0; refresh(); },
    fire(h) { st.fireOut.add(h.i); SFX.rustle(); say(st.fireOut.size === 8 ? '여덟 집 아궁이를 다 껐다' : `아궁이 불을 껐다 (${st.fireOut.size}/8)`, null, 1.8); },
    survey(k) { st.surveyed.add(k); SFX.page(); const L = LOOKS[k];
      const fan = c.groundFan(scene, L.x, L.z, 70, L.fan[0], L.fan[1], k === 'east' ? 0xe8a040 : 0x8ad0ff, 0.16); st.fans.push(fan);
      card(`${L.name}에서 본 것`, L.see + (L.risk ? ' · ' + L.risk : ''), 4.4, '⛰ 비탈 자리 살피기');
      say(st.surveyed.size >= 2 ? '둘 이상 살폈다 — 학교 마당의 홍범도에게 가자(셋 다 보면 더 잘 고른다)' : '한 봉우리 더 살피자', null, 3.4); },
    spot() { const el = document.getElementById('spot'); if (st.ph !== 'night') { el.style.display = 'none'; return; } el.style.display = 'block';
      const row = (k) => { const L = LOOKS[k], s = st.surveyed.has(k); return `<tr class="${s ? '' : 'q'}"><th>${L.name}</th><td>${s ? `${L.see}<br><small>${L.slope}${L.risk ? ` · <b>${L.risk}</b>` : ''}</small>` : '아직 안 살폈다'}</td></tr>`; };
      const h = `<b>⛰ 봉우리 살핀 것 ${st.surveyed.size}/3</b><table>${['west', 'east', 'north'].map(row).join('')}</table>`; if (el._h !== h) { el.innerHTML = h; el._h = h; } },
    meet() { if (st.met) return; st.met = true; ppl.talk(P.hong, '어디에 누구를 숨기겠나?', 3);
      const info = (k) => (st.surveyed.has(k) ? LOOKS[k].see : '살피지 않았다 — 모른다');
      choose('홍범도 — 「큰 조(가장 많은 총)를 어느 봉우리에 숨길까?」', ['west', 'east', 'north'].map((k) => ({ ic: '⛰', t: LOOKS[k].name, s: info(k), gain: st.surveyed.has(k) ? (k === 'west' ? '골 안과 장승이 한눈에' : k === 'north' ? '앞머리를 바로 막는다' : '골 안이 보인다') : '', loss: st.surveyed.has(k) ? LOOKS[k].risk || (k === 'north' ? '장승이 안 보인다' : '') : '', fn: () => { st.bigAt = k; ch.askStop(); } })), '큰 조는 적의 옆구리를 치고, 막는 조는 앞머리를 막는다'); },
    askStop() { const ks = ['west', 'east', 'north'].filter((k) => k !== st.bigAt);
      choose('홍범도 — 「막는 조는?」', ks.map((k) => ({ ic: '🪨', t: LOOKS[k].name, s: st.surveyed.has(k) ? LOOKS[k].see : '살피지 않았다 — 모른다', gain: k === 'north' ? '골 끝 산길을 막는다' : '옆에서 받친다', loss: k === 'north' ? '' : '앞머리가 북쪽 산길로 빠질 수 있다', fn: () => { st.stopAt = k; ch.decide(); } })), `큰 조 — ${LOOKS[st.bigAt].name}`); },
    decide() { const b = st.bigAt, s = st.stopAt; st.grade = b === 'west' && s === 'north' ? 'A' : (b === 'west' && s === 'east') || (b === 'north' && s === 'west') ? 'B' : 'C';
      if (b === 'east') band('village', -6, '큰 싸움을 피난 골 쪽으로 끌어들인다');
      ppl.talk(P.hong, st.grade === 'A' ? '좋아. 서봉이 보고, 북봉이 막는다.' : st.grade === 'B' ? '그렇게 하세. 한쪽이 조금 비지만.' : '…그리하세. 다만 눈을 크게 뜨게.', 3.4);
      const left = st.vill.filter((v) => !v.up && (v.wp < 0 || (v.key === 'kim' && !st.kimLed))).length;
      if (left > 0) choose(`홍범도 — 「아직 마을 사람 ${left}명이 못 떠났네. 기다릴까?」`, [
        { ic: '⏳', t: '기다린다', s: '구장과 나눠 남은 집을 두드리고 다 올려 보낸다', gain: '🏘 마을 사람을 다 올린다', loss: '새벽이 늦다 — 3장에서 자리 잡을 틈이 빠듯하다 · 🍚 +6', fn: () => { st.wait = true; band('hunger', 6, '기다리느라 쉬지 못했다'); for (const v of st.vill) { if (v.wp < 0) { v.wp = 0; v.p.m.visible = true; } if (v.key === 'kim') st.kimLed = true; if (v.wp < 2) v.wp = Math.max(v.wp, 1); } HOUSES.forEach((h) => st.knocked.add(h.i)); ch.dawn(); } },
        { ic: '⛰', t: '지금 자리로 간다', s: '봉우리에 오를 틈을 넉넉히', gain: '3장 준비가 넉넉하다', loss: `🏘 마을 −${left * 3} · 남은 ${left}명은 집에 숨는다`, fn: () => { st.wait = false; band('village', -left * 3, '마을 사람을 두고 갔다'); ch.dawn(); } }], '「마을 사람이 다 올라갔는가」는 막이 끝날 때 남는다');
      else ch.dawn(); },
    timeUp() { /* 날이 밝았다 — 살핀 만큼으로 홍범도가 혼자 정한다 */ st.met = true; say('날이 밝았다 — 홍범도가 혼자 정했다', null, 3); cmd('홍범도', '시간이 없네. 큰 조는 북봉, 막는 조는 서봉.', 3.6); st.bigAt = 'north'; st.stopAt = 'west'; st.grade = st.surveyed.size >= 2 ? 'B' : 'C'; st.wait = false;
      const left = st.vill.filter((v) => !v.up && (v.wp < 0 || (v.key === 'kim' && !st.kimLed))).length; if (left) band('village', -left * 3, `마을 사람 ${left}명이 못 떠났다`);
      ch.dawn(); },
    dawn() { if (st.ph !== 'night') return; st.ph = 'dawn'; st.dawnT = 0; c.closeChoice(); document.getElementById('spot').style.display = 'none';
      /* 끄지 못한 불 · 남은 흔적 */
      const knockedFire = [...st.knocked].filter((i) => !st.fireOut.has(i)).length, unknocked = 8 - st.knocked.size, fireLeft = knockedFire + unknocked;
      if (fireLeft) band('trace', fireLeft * 2, `꺼지지 않은 아궁이 ${fireLeft}곳 — 「방금까지 사람이 있었다」`);
      st.fireLeft = fireLeft;
      let walking = 0; for (const v of st.vill) if (!v.up && v.wp >= 0 && (v.key !== 'kim' || st.kimLed)) { v.up = true; walking++; }   /* 길에 오른 사람은 다 닿는다 */
      if (walking) band('village', walking, `길에 오른 마을 사람 ${walking}명도 피난 골에 닿는다`, true);
      const T = S.tags; T.upAll = 12; T.upN = ch.upN(); T.villUp = T.upN >= 12 ? 1 : 0; T.fires = st.fireOut.size; T.fireLeft = fireLeft; T.food = st.food || 'none'; T.bigAt = st.bigAt; T.stopAt = st.stopAt; T.grade = st.grade; T.late = st.wait ? 1 : 0; T.surveyed = st.surveyed.size;
      SFX.crow(); },
    cine() { if (st.ph !== 'dawn') return null; const k = clamp(st.dawnT / 7, 0, 1); return { pos: [186 + k * 6, H(184, 300) + 34 - k * 6, 312 - k * 14], look: [184, H(184, 200) + 2, 196], fov: 48 }; },
    tasks() { const L = [], night = st.ph === 'night', near = (list) => { let b = null, bd = 1e9; for (const h of list) { const d = dist(S.px, S.pz, h.dx, h.dz); if (d < bd) { bd = d; b = h; } } return b ? [b.dx, b.dz] : null; };
      const unk = HOUSES.filter((h) => !st.knocked.has(h.i)), fires = HOUSES.filter((h) => st.knocked.has(h.i) && !st.fireOut.has(h.i)), unseen = Object.keys(LOOKS).filter((k) => !st.surveyed.has(k));
      L.push({ id: 'gu', req: true, t: '구장 할아버지에게 알리기', how: '구장 곁(노란 고리)에 <b>가만히</b> — 마을 사람들이 구장 말을 듣는다', done: () => st.told, gone: () => !night && !st.told, at: () => (night && !st.told ? [P.gu.x, P.gu.z] : null), tag: '👴 구장 할아버지' });
      L.push({ id: 'knock', req: true, t: '집집이 문 두드리기', n: () => [st.knocked.size, 8], how: '문간 노란 고리에 <b>가만히</b> — 늙은이와 아이부터 피난 골로 오른다', done: () => st.knocked.size >= 8, gone: () => !night, at: () => (night && st.told ? near(unk) : null), tag: '🏠 문 두드리기', wait: !st.told });
      L.push({ id: 'survey', req: true, t: '세 봉우리 비탈 자리 살피기(둘 이상)', n: () => [st.surveyed.size, 3], how: '봉우리 앞 파란 고리에 <b>가만히</b> — 무엇이 보이는지 표에 남는다', done: () => st.surveyed.size >= 2, gone: () => !night && st.surveyed.size < 2, at: () => (night ? (() => { let b = null, bd = 1e9; for (const k of unseen) { const d = dist(S.px, S.pz, LOOKS[k].x, LOOKS[k].z); if (d < bd) { bd = d; b = [LOOKS[k].x, LOOKS[k].z]; } } return b; })() : null), tag: () => { const k = unseen.slice().sort((a, b) => dist(S.px, S.pz, LOOKS[a].x, LOOKS[a].z) - dist(S.px, S.pz, LOOKS[b].x, LOOKS[b].z))[0]; return k ? `⛰ ${LOOKS[k].name} — 살피기` : ''; } });
      L.push({ id: 'meet', req: true, t: '학교 마당의 홍범도에게 알리기', how: '홍범도 곁에서 <b>가만히</b> — 어디에 누구를 숨길지 묻는다', done: () => st.met, at: () => (night && st.surveyed.size >= 2 ? [P.hong.x, P.hong.z] : null), tag: '🧔 홍범도', wait: st.surveyed.size < 2 });
      L.push({ id: 'fire', req: false, t: '아궁이 불 끄기', n: () => [st.fireOut.size, 8], how: '문을 두드린 집 문간에서 한 번 더 <b>가만히</b> — 끄지 못한 불은 👣 흔적', done: () => st.fireOut.size >= 8, gone: () => !night, at: () => (night ? near(fires) : null), tag: '🔥 불 끄기' });
      const kim = st.vill.find((v) => v.key === 'kim');
      L.push({ id: 'kim', req: false, t: '김 노인 모시기', how: '여덟 걸음 안에 붙어 걸으면 따라온다 — 동쪽 오르막 어귀까지', done: () => st.kimLed, gone: () => !night, at: () => (night && kim && kim.wp >= 0 && !st.kimLed ? (dist(S.px, S.pz, kim.p.x, kim.p.z) > 7 ? [kim.p.x, kim.p.z] : HIDE[1]) : null), tag: () => (kim && dist(S.px, S.pz, kim.p.x, kim.p.z) > 7 ? '👴 김 노인' : '⛰ 피난 길 어귀') });
      return L; },
    tags(put) { if (st.ph !== 'night') return; const n = ch.upN();
      put(REFUGE[0], H(REFUGE[0], REFUGE[1]) + 3, REFUGE[1], `피난 골<small>${n}/12 올라왔다</small>`, n >= 12 ? 'good' : '');
      for (const k of Object.keys(LOOKS)) if (!st.surveyed.has(k) && dist(S.px, S.pz, LOOKS[k].x, LOOKS[k].z) < 90) put(LOOKS[k].x, H(LOOKS[k].x, LOOKS[k].z) + 3, LOOKS[k].z, `⛰ ${LOOKS[k].name}`); },
    mini(g, k, X, Z) { g.fillStyle = '#8ad0ff'; for (const key of Object.keys(LOOKS)) { const L = LOOKS[key]; g.globalAlpha = st.surveyed.has(key) ? 0.5 : 1; g.beginPath(); g.arc(X(L.x), Z(L.z), 4, 0, 6.28); g.fill(); } g.globalAlpha = 1;
      HOUSES.forEach((h) => { g.fillStyle = st.knocked.has(h.i) ? (st.fireOut.has(h.i) ? '#7ad07a' : '#ffb04a') : '#ffffff'; g.fillRect(X(h.x) - 3, Z(h.z) - 3, 6, 6); });
      g.fillStyle = '#3fb46a'; g.beginPath(); g.arc(X(REFUGE[0]), Z(REFUGE[1]), 5, 0, 6.28); g.fill(); },
    finish() { if (st.done) return; st.done = true; const T = S.tags, B = S.band;
      const head = T.grade === 'A' && T.villUp ? '골짜기가 준비되었다' : T.villUp ? '마을은 다 올라갔다' : T.grade === 'A' ? '자리는 좋다 — 마을이 걱정이다' : '준비가 덜 된 채 아침이 왔다';
      c.endChapter({ b0: st.b0, t0: st.t0, head,
        marks: [{ t: `마을 사람 ${T.upN}/12 피난`, ok: T.upN >= 12 }, { t: `아궁이 ${T.fires}/8 껐다`, ok: T.fireLeft === 0 }, { t: `봉우리 ${T.surveyed}/3 살핌`, ok: T.surveyed >= 2 }, { t: `자리 ${T.grade}`, ok: T.grade === 'A' }, { t: `흔적 ${Math.round(B.trace)}`, ok: B.trace < 25 }],
        lines: [`큰 조 — ${LOOKS[T.bigAt].name} · 막는 조 — ${LOOKS[T.stopAt].name}${T.grade === 'A' ? ' — 서봉에서 골 안과 장승이 다 보이고, 북봉이 골 끝 산길을 막는다' : T.bigAt === 'east' ? ' — 큰 싸움이 피난 골 바로 앞에서 벌어진다' : T.stopAt !== 'north' ? ' — 골 끝 북쪽 산길이 비었다' : ' — 장승이 잘 안 보이는 자리에서 깃발을 기다린다'}`,
          `마을 사람 ${T.upN}명이 피난 골에 올랐다${T.villUp ? ' — 한 사람도 남지 않았다' : ` — ${12 - T.upN}명은 집에 숨었다`}${T.late ? ' (기다리느라 새벽이 늦었다)' : ''}`,
          T.food === 'eat' ? '복순 어멈의 밥을 먹었다 — 배는 불렀지만 마당에 우리가 먹은 자리가 남았다' : T.food === 'pack' ? '주먹밥을 싸 갔다 — 쌀독이 조금 비었다' : T.food === 'no' ? '밥을 사양했다 — 마을 사람 몫을 남겼다' : '복순 어멈 집에는 들르지 못했다',
          T.fireLeft ? `꺼지지 않은 아궁이 ${T.fireLeft}곳 — 적이 「방금까지 사람이 있었다」를 안다` : '아궁이 불을 다 껐다 — 빈 마을처럼 보인다'],
        pass: [`자리 ${T.grade} → 3장에서 ${T.grade === 'A' ? '세 봉우리가 한꺼번에 친다' : '한쪽이 조금 빈다'}`, `마을 사람 ${T.upN}/12 · 👣 흔적 ${Math.round(B.trace)}`, T.late ? '새벽이 늦었다 → 적이 조금 일찍 들어온다' : '자리 잡을 틈이 넉넉하다'],
        hist: '역사 한 줄: 홍범도를 중심으로 한 여러 독립군 부대가 봉오동에서 일본군을 물리쳤다(교과서).<br><small>골짜기의 생김새 · 마을 사람을 미리 피하게 한 이야기 · 구장 · 복순 어멈 · 김 노인 · 세 봉우리의 이름과 자리 등급은 교과서 밖이라 놀이로 꾸민 것이다.</small>', delay: 0.4 }); },
    dispose() { const el = document.getElementById('spot'); if (el) el.style.display = 'none'; } };
  const refresh = () => {};
  return ch;
}
