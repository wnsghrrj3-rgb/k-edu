/* 5막 2장 「북쪽으로」 (며칠 뒤 · 눈보라 · 상촌 북쪽 끝 → 북쪽 고개 → 눈 덮인 숲) — 설계 「큰판셋 v1」 B-9 2장
   「부대는 더 북쪽으로 떠난다. 남는 사람과 가는 사람이 갈린다. 내 자리에서 누구와 인사할지가 한 해 동안의 일로 정해진다.」
   교과서(사회 5-2 지도서 287쪽)의 『독립신문』(1921) 기사 — 싸움 뒤 눈 덮인 긴 숲을 지나며 감자 몇 덩이로 버텼고, 동상에 걸린 사람이 많았으나
   독립을 바라며 아무도 원망하지 않았다 — 를 놀이로 옮긴다(줄여 옮김, 따옴표로 그대로 옮기지 않는다).
   차례: 1. 상촌 북쪽 끝 — 한 해 동안 만난 사람들(석이 · 봉이 · 구장 · 순이 가운데 그해에 맞는 사람)의 말 듣기 → 한 사람과 마지막 인사(나란히 서기 · 작은 선물)
        2. 눈보라 속 행군 — 줄 이끌기(1막 3장 짐꾼 줄의 쉬운 판) · 모닥불에서 손 녹이기(손이 언 사람 — 모자에 서리, 말로만) · 감자 나누기(배고픔)
        3. 고개 꼭대기 — 눈 덮인 골짜기를 한 번 돌아보고(장면) 북쪽 흰 숲으로. 끝 카드: 독립군은 그 뒤에도 싸움을 이어 갔다(교과서).
   다친 모습은 보여 주지 않는다 — 동상은 「손이 얼었다」 말과 모자의 서리로만. 처진 사람은 「마을로 돌아가 겨울을 난다」.
   넘기는 값: farewell · farewellName · north · cold · b52{ heard, avail, lost, stay, pot, fed, decl, assist, warmed }. 숫자 · 이름 · 말 · 선물은 놀이로 꾸민 것.
   한 줄 가운데 슬래시 두 개 주석 금지(블록 주석만). */
import { clamp, dist, lerp, canvasTex, noise } from '../scene/kit.js';
import { frostParts } from './art1920.js?v=1';

export const START = [183, 186], TOP = [138, -4], FIRE = [149.5, 95], WARM = [147, 98.5];
/* 남는 사람들이 기다리는 자리(상촌 북쪽 끝 길가) */
export const SPOT = { seok: [182, 153], sun: [177, 160], gujang: [189, 166], bong: [169, 165] };
/* 행군 길: 1길 = 상촌 북쪽 끝 → 모닥불 · 2길 = 모닥불 → 고개 꼭대기 · 끝 = 고개 너머 흰 숲 */
export const W1 = [[176, 158], [166, 143], [158, 128], [152, 113], [148, 101]];
export const W2 = [[146, 88], [143, 70], [141, 50], [140, 30], [139, 10], [138, -4]];
const NORTH = [[138, -4], [137.5, -30], [136.5, -60], [136, -100]];
const BACK = [[184, 238], [184, 220], [184, 204], [183.5, 190]];   /* 부대가 기다리는 상촌 길(내 뒤) */
const LEN = 600;
export const WHO = { seok: { cast: 'seok', name: '석이', ic: '🧑' }, bong: { cast: 'bong', name: '봉이', ic: '🧒' }, gujang: { cast: 'gu', name: '구장 할아버지', ic: '👴' }, sun: { cast: 'suni', name: '순이', ic: '👧' } };
const GIFT = {
  seok: { ic: '🧣', t: '석이와 — 목도리를 둘러 준다', s: '내 붉은 목도리를 석이 목에 — 석이는 상촌에 남아 학교를 돕는다', gain: '🏘 마을 +3 — 남는 석이가 마을과 학교를 돕는다', talk: '…따뜻하다. 봄에 강가에서 꼭 다시 보자.', say: '붉은 목도리를 석이 목에 둘러 주었다. 「봄에 강가에서 다시 보자.」', short: '목도리를 둘러 주었다' },
  bong: { ic: '🥔', t: '봉이와 — 구운 감자 두 알', s: '봉이가 품에서 꺼낸 따끈한 감자', gain: '🥔 감자 +2 — 모닥불에서 다 같이 나눈다', talk: '형, 아궁이에 묻어 구웠어요. 가다가 꼭 먹어요!', say: '봉이가 구운 감자 두 알을 주었다 — 모닥불에서 다 같이 나누자', short: '구운 감자 두 알을 받았다' },
  gujang: { ic: '🌾', t: '구장 할아버지와 — 짚신 한 꾸러미', s: '마을 사람들이 밤새 삼은 짚신', gain: '🦶 언 발이 덜하다 — 손발이 어는 사람이 준다', talk: '눈길엔 짚신을 겹쳐 신으시오. 발이 얼면 못 걷소.', say: '구장 할아버지가 짚신 한 꾸러미를 주었다 — 부대가 짚신을 겹쳐 신는다', short: '짚신 한 꾸러미를 받았다' },
  sun: { ic: '✉', t: '순이와 — 아이들이 쓴 편지', s: '상촌 학교 아이들이 우리말로 한 자 한 자 쓴 편지', gain: '👥 부대 +2 — 쉴 때마다 돌려 읽는다', talk: '아이들이 우리말로 썼어요. 쉴 때 읽어 주세요.', say: '순이가 학교 아이들이 쓴 편지를 주었다 — 쉴 때마다 돌려 읽자', short: '아이들이 쓴 편지를 받았다' } };
/* 빛: 눈보라(낮게 깔린 흰 하늘) ↔ 고개 위에서 잠깐 갠 하늘 */
const STORM = { sun: [0xe6ecf4, 1.05], hemi: [0xe2eaf4, 1.5, 0xa6aeb8], fog: [0xd0d8e0, 26, 200], sky: [0x8e9cac, 0xd6dce2, 0xeef0f2], dir: [-0.3, 0.4, 0.5], sk: 0.08, cl: [0xdfe4ea, 1], exp: 1.02 };
const CLEAR = { sun: [0xfff0dc, 1.9], hemi: [0xe8f0fa, 1.3, 0xa0a8b2], fog: [0xdfe6ee, 90, 560], sky: [0x8fb0d4, 0xe6ecf2, 0xfff2dc], dir: [-0.5, 0.25, 0.6], sk: 0.3, cl: [0xf2f4f6, 0.8], exp: 1.05 };
const jw = (s) => { const k = s.charCodeAt(s.length - 1) - 0xac00; return k >= 0 && k <= 11171 && k % 28 ? '과' : '와'; };

export default function b52(c) {
  const { S, say, cmd, band, pad, pads, put, ppl, army, choose, SFX, H, scene, THREE, card, cam } = c;
  const $ = (id) => document.getElementById(id);
  const T0 = S.tags, carry = T0.carry || [];
  const st = { ph: 'brief', t: 0, pt: 0, leg: 1, avail: [], heard: [], mt: 0, fw: null, opts: null, mem: [], crumbs: [], gust: 0, gustT: 14, gustOn: 0, idleT: 0, auto: false, assist: [], coldExtra: 0, lostN: 0, stay: 0,
    warmed: false, pot: 0, potLeft: 0, fed: 0, decl: 0, potT: 0, potDone: false, reach: false, reachT: 0, maxLag: 0, coldNow: 0, endT: 0, props: [], b0: null, t0: null, done: false, saidCold: false, shoes: false };
  const P = {};
  const has = (k) => st.avail.includes(k);
  const name = (k) => WHO[k].name;
  const mx = (m) => (m.u ? m.u.x : m.p.x), mz = (m) => (m.u ? m.u.z : m.p.z);
  const ch = {
    id: 'b52', title: '북쪽으로', when: '며칠 뒤 · 눈보라', place: '북쪽 고개 · 눈 덮인 숲', len: LEN, region: [100, -40, 230, 250], zones: ['sang', 'north', 'pass', 'west'], yaw: 0,
    goal: '남는 사람들과 인사하고 — 눈보라 속에 줄을 이끌고 북쪽 고개를 넘는다', idle: '눈이 내린다',
    sunOff: [-40, 70, 60],
    get st() { return st; }, W1, W2, FIRE, WARM, TOP, SPOT,
    get miniR() { return st.ph === 'brief' || st.ph === 'meet' || st.ph === 'pick' || st.ph === 'bye' || st.ph === 'together' ? [140, 130, 226, 236] : [96, -40, 210, 200]; },
    start() {
      st.b0 = { ...S.band }; st.t0 = { ...S.tags };
      const T = S.tags;
      /* 그해에 만난 사람만 나온다: 석이(함께 건넜을 때) · 봉이(봄에 말을 나눴을 때) · 구장(마을 믿음 50 이상) · 순이(늘) */
      if (T.seok) st.avail.push('seok');
      if (T.bong && T.bong !== 'none') st.avail.push('bong');
      if (S.band.village >= 50) st.avail.push('gujang');
      st.avail.push('sun');
      S.px = START[0]; S.pz = START[1]; S.pdir2 = Math.PI;
      ch.light(0); ch.snowMake(); ch.dress();
      for (const k of st.avail) { const [x, z] = SPOT[k]; const p = ppl.cast(WHO[k].cast, x, z, Math.atan2(START[0] - x, START[1] - z), { speed: 2.4 }); p.look = 'me'; p.quiet = true; P[k] = p; }
      /* 부대: 강 포수 · 막둥이 · 솥단지 + 무명옷 병사들(부대 띠만큼) — 내 뒤 상촌 길에 줄지어 기다린다 */
      const NV = clamp(Math.round(S.band.troop / 6), 5, 14), order = [];
      for (let i = 0; i < NV + 3; i++) order.push(i === 0 ? 'kang' : i === 4 ? 'mak' : i === NV + 2 ? 'sot' : null);
      st.crumbs = BACK.map((q) => q.slice());
      order.forEach((k, i) => { const m = { gap: 3 + i * 2.5, cold: 0.05, peak: 0, bit: false, rate: (1 / 90) * (0.75 + ((i * 37) % 11) / 16), lost: false, lagT: 0, lag: 0, hungry: false, fed: false, decl: false, ring: null, k };
        const [x, z] = ch.pos(m);
        if (k) { m.p = ppl.cast(k, x, z, Math.PI, { speed: 3.2 }); m.p.quiet = true; P[k] = m.p; } else m.u = army.iaS[i % 3].add({ x, z, ry: Math.PI });
        st.mem.push(m); });
      /* 모자 서리(손이 언 사람 — 말로만, 다친 모습은 없다) */
      const fp = frostParts(); st.frost = new THREE.InstancedMesh(fp ? fp[0] : new THREE.SphereGeometry(0.21, 9, 5), fp ? fp[1] : new THREE.MeshLambertMaterial({ color: 0xf6faff, emissive: 0x404850 }), st.mem.length); st.frost.count = 0; st.frost.frustumCulled = false; scene.add(st.frost); st.props.push(st.frost); st._o = new THREE.Object3D();
      pad('warm', WARM[0], WARM[1], 0xffa04a, 2.4); pad('top', TOP[0], TOP[1], 0x8ad08a, 3.6); pad('bye', 0, 0, 0xffcf4d, 1.8);
      ch.gapUi();
      st.white = document.createElement('div'); st.white.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;z-index:3;background:radial-gradient(ellipse at 50% 55%,rgba(238,243,248,0) 20%,rgba(238,243,248,.95) 100%)'; document.body.appendChild(st.white);
      c.later(0.6, () => say('며칠 뒤 — 밤새 눈보라가 쳤다. 상촌 지붕마다 눈이 무릎까지 쌓였다', null, 3.6));
      c.later(4.2, () => { const a4 = T.a4 || {}; cmd('강 포수', a4.lose ? '청산리에서 흩어졌던 사람들이 다 모였네. 눈이 더 쌓이기 전에 북쪽 고개를 넘세 — 남는 사람들에게 인사하고 오게.' : '눈이 더 쌓이기 전에 북쪽 고개를 넘세. 남는 사람들이 길가에 나와 있네 — 인사하고 오게.', 5.2); });
      c.later(6.5, () => { if (st.ph === 'brief') { st.ph = 'meet'; st.pt = 0; st.mt = 0; say(`길가에 ${st.avail.map(name).join(' · ')} — 한 사람씩 곁에 가서 말을 듣자`, null, 4); } });
    },
    light(k) { const m = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex(), A = STORM, D = CLEAR;
      c.setLight({ sun: [m(A.sun[0], D.sun[0]), lerp(A.sun[1], D.sun[1], k)], hemi: [m(A.hemi[0], D.hemi[0]), lerp(A.hemi[1], D.hemi[1], k), m(A.hemi[2], D.hemi[2])], fog: [m(A.fog[0], D.fog[0]), lerp(A.fog[1], D.fog[1], k), lerp(A.fog[2], D.fog[2], k)],
        sky: [m(A.sky[0], D.sky[0]), m(A.sky[1], D.sky[1]), m(A.sky[2], D.sky[2]), [lerp(A.dir[0], D.dir[0], k), lerp(A.dir[1], D.dir[1], k), lerp(A.dir[2], D.dir[2], k)], lerp(A.sk, D.sk, k)], clouds: [m(A.cl[0], D.cl[0]), lerp(A.cl[1], D.cl[1], k)], exp: lerp(A.exp, D.exp, k) });
      st.fogN = scene.fog.near; st.fogF = scene.fog.far; st.lightK = k; },
    /* 내리는 눈: 카메라 둘레 상자 안에서 — 점 한 묶음(그리기 한 번) */
    snowMake() { const N = c.LITE ? 700 : 1800, B = 30, HH = 20, pos = new Float32Array(N * 3), sd = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) { sd[i * 3] = (Math.random() - 0.5) * B * 2; sd[i * 3 + 1] = Math.random() * HH; sd[i * 3 + 2] = (Math.random() - 0.5) * B * 2; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const tex = canvasTex(32, 32, (q) => { const r = q.createRadialGradient(16, 16, 0, 16, 16, 15); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 32, 32); });
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: tex, size: 0.26, transparent: true, depthWrite: false, opacity: 0.95, fog: true })); pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts); st.props.push(pts);
      st.snow = { pts, pos, sd, N, B, HH, g }; },
    snowStep(dt) { const s = st.snow; if (!s) return; const cx = cam.position.x, cy = cam.position.y, cz = cam.position.z, wind = 1.2 + st.gust * 7, fall = 1.7 + st.gust * 1.2, B2 = s.B * 2;
      for (let i = 0; i < s.N; i++) { const o = i * 3; let y = s.sd[o + 1] - fall * (0.8 + (i % 7) * 0.06) * dt; if (y < 0) y += s.HH; s.sd[o + 1] = y;
        let x = s.sd[o] + (wind + Math.sin(S.t * 1.3 + i) * 0.6) * dt; if (x > s.B) x -= B2; s.sd[o] = x; let z = s.sd[o + 2] + Math.cos(S.t * 0.9 + i * 0.7) * 0.4 * dt; if (z > s.B) z -= B2; else if (z < -s.B) z += B2; s.sd[o + 2] = z;
        s.pos[o] = cx + x; s.pos[o + 1] = cy - 10 + y; s.pos[o + 2] = cz + z; }
      s.g.attributes.position.needsUpdate = true; },
    dress() { const F = c.firstArt;
      const fm = c.putArt(F('cs_fire', 'cs_fire_cold'), FIRE[0], FIRE[1], 0, 1); if (fm) st.props.push(fm);
      const glowT = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,140,1)'); r.addColorStop(0.4, 'rgba(255,150,60,.55)'); r.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
      st.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); st.glow.position.set(FIRE[0], H(FIRE[0], FIRE[1]) + 0.9, FIRE[1]); st.glow.scale.set(4.5, 4.5, 1); scene.add(st.glow); st.props.push(st.glow);
      st.fireL = new THREE.PointLight(0xffa050, 26, 18, 1.5); st.fireL.position.set(FIRE[0], H(FIRE[0], FIRE[1]) + 1.6, FIRE[1]); scene.add(st.fireL); st.props.push(st.fireL);
      st.smoke = c.smokeColumn(scene, FIRE[0], FIRE[1], { h: 12, col: 0xcfc8be, n: 6, w: 1.1 }); for (const s of st.smoke.sp) st.props.push(s);
      const sk = c.putArt(F('ga_sack', 'sack'), FIRE[0] + 1.6, FIRE[1] + 1.4, 0.4, 0.8); if (sk) st.props.push(sk);
      /* 짐 실은 발구(눈길 썰매) 둘 — 떠나는 길가와 모닥불 곁(보이기만 한다 · 길 밖) */
      if (c.ART.y_sled) for (const [x, z, r] of [[187.8, 183.2, 2.7], [FIRE[0] - 3.6, FIRE[1] + 2.4, 2.2]]) { const sl = c.putArt('y_sled', x, z, r, 1); if (sl) st.props.push(sl); }
      /* 마을로 달려간 날(1장) 늦었던 상촌이면 굴뚝 연기가 몇 집에서만 — 돌아온 사람들이 남은 집에 모여 불을 지핀다 */
      const sangOk = !S.tags.savedNames || S.tags.savedNames.includes('상촌'); if (!sangOk) c.chimneys.forEach((q, i) => { if (i < 8 && i % 3) q.on = false; }); },
    gapUi() { const g = $('gap'); g.style.setProperty('--a', '0%'); g.style.setProperty('--b', '55%'); g.style.setProperty('--ic', "'🧣'"); g.querySelector('.z0').textContent = ''; g.querySelector('.z1').textContent = '줄이 이어졌다'; g.querySelector('.z2').textContent = '끊긴다'; },
    timeK() { const ord = ['brief', 'meet', 'pick', 'bye', 'together', 'march', 'fire', 'potato', 'top', 'north', 'done'], i = ord.indexOf(st.ph) + (st.ph === 'march' && st.leg === 2 ? 2.5 : 0); return clamp(1 - i / 11, 0, 1); },
    /* ───── 한 걸음 ───── */
    update(dt) {
      st.t += dt; st.pt += dt;
      const tm = $('time').firstChild, lab = { brief: '눈보라 친 아침 ', meet: '남는 사람들 ', pick: '남는 사람들 ', bye: '마지막 인사 ', together: '마지막 인사 ', march: st.leg === 1 ? '모닥불까지 ' : '고개 꼭대기까지 ', fire: '모닥불 ', potato: '감자 나누기 ', top: '고개 꼭대기 ', north: '북쪽으로 ', done: '북쪽으로 ' }[st.ph]; if (tm && tm.textContent !== lab) tm.textContent = lab;
      ch.gustStep(dt); ch.snowStep(dt);
      if (st.glow) { st.glow.material.opacity = 0.8 + Math.sin(S.t * 11) * 0.12; st.fireL.intensity = 24 + Math.sin(S.t * 13) * 5; } if (st.smoke) st.smoke.update(dt);
      if (st.ph === 'meet') ch.meetStep(dt);
      if (st.ph === 'pick' && st.pt > 25 && c.choosing()) { c.closeChoice(); const o = st.opts.find((q) => q.k === 'sun') || st.opts[0]; st.assist.push('pick'); o.fn(); }
      if (st.ph === 'bye') ch.byeStep(dt);
      if (st.ph === 'together') { const p = P[st.fw]; if (st.pt > 1.4 && !p.moving) p.ry += Math.atan2(Math.sin(0.08 - p.ry), Math.cos(0.08 - p.ry)) * Math.min(1, dt * 4); if (st.pt > 1.4) S.pdir2 = -0.1; if (st.pt > 7.5) ch.march(); }
      if (st.ph === 'march' || st.ph === 'fire' || st.ph === 'potato') { ch.lineStep(dt); ch.autoStep(dt); }
      if (st.ph === 'march') ch.marchStep(dt);
      if (st.ph === 'potato') ch.potStep(dt);
      if (st.ph === 'top' || st.ph === 'north' || st.ph === 'done') ch.endStep(dt);
      ch.frostDraw();
      pads.warm.m.visible = st.ph === 'fire' || (st.ph === 'march' && st.leg === 1 && S.pz < 130); pads.top.m.visible = st.ph === 'march' && st.leg === 2 && S.pz < 40; pads.bye.m.visible = st.ph === 'bye';
      const g = $('gap'), on = st.ph === 'march' || st.ph === 'fire' || st.ph === 'potato'; g.style.display = on ? 'block' : 'none';
      if (on) { const k = clamp((st.maxLag - 6) / 16, 0, 1); g.querySelector('.mk').style.left = k * 100 + '%'; g.querySelector('.fire').style.width = clamp(st.coldNow, 0, 1) * 100 + '%'; g.className = 'gauge ' + (k > 0.55 ? 'far' : 'ok');
        g.querySelector('.lt').textContent = st.mem.some((m) => m.lost) ? '처진 사람이 있다 — 돌아가 데려오자' : k > 0.55 ? '줄이 늘어진다 — 멈춰서 기다리자' : st.gust > 0.5 ? '눈보라 — 줄을 모으자' : S.running ? '뛰면 줄이 못 따라온다' : '줄이 이어졌다';
        g.querySelector('.fl').textContent = `🥶 추위 — 손이 언 사람 ${st.mem.filter((m) => m.cold > 0.7).length} · 🥔 감자 ${st.ph === 'potato' ? st.potLeft : '모닥불에서'}`; }
    },
    /* 눈보라: 이따금 바람이 몰아친다 — 안개가 짙어지고 줄이 느려지고 더 춥다 */
    gustStep(dt) { const live = st.ph === 'march' || st.ph === 'meet' || st.ph === 'potato' || st.ph === 'fire';
      if (live) { st.gustT -= dt; if (st.gustT <= 0 && st.gustOn <= 0) { st.gustOn = 5; st.gustT = 15 + Math.random() * 8; if (st.ph === 'march') say('눈보라가 몰아친다 — 앞이 하얗다. 줄을 모으자', 'gust', 2.6); } }
      if (st.gustOn > 0) st.gustOn -= dt; const tgt = st.gustOn > 0 && live ? 1 : 0; st.gust += (tgt - st.gust) * Math.min(1, dt * 1.6);
      if (st.fogF && st.ph !== 'top' && st.ph !== 'north' && st.ph !== 'done') { scene.fog.near = st.fogN * (1 - st.gust * 0.6); scene.fog.far = st.fogF * (1 - st.gust * 0.5); }
      if (st.white) { const o = (st.ph === 'top' || st.ph === 'north' || st.ph === 'done' ? 0 : st.gust * 0.95).toFixed(2); if (st.white.style.opacity !== o) st.white.style.opacity = o; }
      if (!c.MUTE && st.gust > 0.2) { st.windT = (st.windT || 0) - dt; if (st.windT <= 0) { st.windT = 0.5; noise(0.7, 0.04 * st.gust, 500 + Math.random() * 300); } } },
    /* ───── 1. 남는 사람들 ───── */
    lineOf(k) { const T = S.tags, b31 = T.b31 || {};
      if (k === 'seok') { const r = { A: '넓은 얼음길', B: '갈대 여울', C: '금 간 지름길' }[T.cross]; return `${r ? `봄에 ${r}로 강을 건너던 밤 — 네 발자국만 밟고 왔지.` : '봄에 함께 강을 건너던 밤 생각나?'} 나는 여기 남을게. 학교 아이들 글 가르칠 사람이 있어야지.`; }
      if (k === 'bong') { const a = { hush: '형, 봄에 나 입 무겁다고 했잖아요. 끝까지 아무한테도 말 안 했어요!', brag: '봄에 동네방네 떠든 거 미안해요… 이제 입 꼭 다물게요.', farm: '봄엔 거짓말인 줄 알았는데… 형 진짜 독립군이었네요!' }[T.bong] || '형, 꼭 다시 와요!'; return a + (b31.shoes ? ' 가을에 준 짚신 아직 신어요?' : ''); }
      if (k === 'gujang') { const sv = T.savedNames || []; if (T.saved != null && sv.includes('상촌')) return '이번에도 자네가 먼저 달려와 알려 주었지. 상촌 사람은 다 무사하오.'; if (T.saved != null) return '집은 다시 지으면 되오. 사람이 다 무사하니 됐소.'; if (T.upN != null) return `여름밤, 자네가 문을 두드려 준 덕에 ${T.upN}명이 산으로 올랐지.`; if (typeof T.rice === 'number') return `봄에 집집이 쌀 ${T.rice}됫박을 모으던 날이 엊그제 같구려.`; return '그 한 해를 함께 버텼소. 고맙소.'; }
      const a = T.cross ? '얼음 풀리던 밤, 강 건너에서 등불 흔든 게 저였어요. 기억해요?' : '이 골짜기 길은 제가 눈 감고도 알아요.'; return a + (T.helped ? ` 산으로 오를 때 형이 ${T.helped}명이나 이끌었다면서요.` : typeof T.rice === 'number' ? ' 학교 아이들이 형 이름을 다 알아요.' : ''); },
    hear(k, came) { if (st.heard.includes(k) || st.ph !== 'meet') return; st.heard.push(k); st.mt = Math.min(st.mt, 14); const p = P[k]; p.look = 'me'; p.tx = p.x; p.tz = p.z;
      ppl.talk(p, ch.lineOf(k), 5.2, k === 'bong' ? 2.1 : 2.6); SFX.page(); if (came) st.assist.push('hear-' + k);
      if (st.heard.length >= st.avail.length) { say('다 들었다 — 이제 한 사람과 마지막 인사를', null, 3); c.later(4.4, () => ch.openPick()); } else say(`${name(k)}의 말을 들었다 (${st.heard.length}/${st.avail.length})`, null, 2.2); },
    meetStep(dt) { st.mt += dt; if (st.mt > 22) { const k = st.avail.find((q) => !st.heard.includes(q)); if (k) { const p = P[k]; p.tx = S.px + 1.4; p.tz = S.pz - 1.2; p.speed = 2.6; if (!st.saidCome) { st.saidCome = true; say(`${name(k)}이(가) 먼저 다가온다`, null, 2.4); } if (dist(p.x, p.z, S.px, S.pz) < 2.8) ch.hear(k, true); } } },
    openPick() { if (st.ph !== 'meet') return; st.ph = 'pick'; st.pt = 0;
      st.opts = st.avail.map((k) => ({ k, ic: GIFT[k].ic, t: GIFT[k].t, s: GIFT[k].s, gain: GIFT[k].gain, fn: () => ch.picked(k) }));
      choose('누구와 마지막 인사를 할까', st.opts, '모두에게 손을 흔들지만, 나란히 서서 인사할 사람은 한 사람 — 남는 사람과 가는 사람이 갈린다'); },
    picked(k) { if (st.fw) return; st.fw = k; st.ph = 'bye'; st.pt = 0; const p = P[k]; p.tx = p.x; p.tz = p.z; pad('bye', p.x, p.z + 1.6, 0xffcf4d, 1.8);
      say(`${name(k)} 곁(노란 고리)에 가서 나란히 서자`, null, 3); },
    byeStep() { const p = P[st.fw]; if (st.pt > 14) { p.tx = S.px + 1.2; p.tz = S.pz - 0.4; p.speed = 2.4; if (!st.byeCame) { st.byeCame = true; st.assist.push('bye'); } if (dist(p.x, p.z, S.px, S.pz) < 2.2) ch.together(); } },
    together() { if (st.ph !== 'bye') return; st.ph = 'together'; st.pt = 0; const k = st.fw, p = P[k], G = GIFT[k];
      p.tx = S.px + 1.3; p.tz = S.pz + 0.2; p.look = null; p.ry = Math.PI * 0.95; S.pdir2 = Math.PI * 0.95;
      ppl.talk(p, G.talk, 4.2, k === 'bong' ? 2.1 : 2.6); c.later(4.4, () => say(G.say, null, 3.4));
      if (k === 'seok') band('village', 3, '남는 석이가 마을과 학교를 돕는다'); if (k === 'sun') band('troop', 2, '아이들이 쓴 편지 — 부대가 기운을 낸다'); if (k === 'gujang') st.shoes = true; if (k === 'bong') st.bongPot = 2;
      for (const q of st.avail) if (q !== k) { const o = P[q]; o.look = 'me'; } c.later(1.2, () => { const o = st.avail.find((q) => q !== k); if (o) ppl.talk(P[o], '잘 가요 — 몸조심하고!', 2.6, o === 'bong' ? 2.1 : 2.6); }); },
    /* ───── 2. 행군 ───── */
    march() { if (st.ph !== 'together') return; st.ph = 'march'; st.leg = 1; st.pt = 0; st.idleT = 0; st.auto = false; SFX.drum(0.35);
      st.crumbs = BACK.map((q) => q.slice()); st.crumbs.push([S.px, S.pz]); ch.regap();
      cmd('강 포수', '맨 끝 사람 걸음으로 가게. 눈 속에 줄이 끊기면 사람을 잃네 — 고개 아래 모닥불에서 손을 녹이세.', 5);
      for (const q of st.avail) { const o = P[q]; o.look = 'me'; } c.later(2, () => { for (const q of st.avail) if (q !== st.fw) ppl.talk(P[q], { seok: '봄에 다시 보자!', bong: '형, 꼭 다시 와요!', gujang: '몸조심하시오!', sun: '잘 가요!' }[q], 2.6, q === 'bong' ? 2.1 : 2.6); }); },
    pos(q) { const cr = st.crumbs; let acc = 0; for (let i = cr.length - 1; i > 0; i--) { const l = dist(cr[i][0], cr[i][1], cr[i - 1][0], cr[i - 1][1]); if (acc + l >= q.gap) { const k = (q.gap - acc) / Math.max(1e-3, l); return [cr[i][0] + (cr[i - 1][0] - cr[i][0]) * k, cr[i][1] + (cr[i - 1][1] - cr[i][1]) * k]; } acc += l; } return cr[0]; },
    regap() { let k = 0; for (const m of st.mem) if (!m.lost) m.gap = 3 + (k++) * 2.5; },
    moveM(m, tx, tz, v, dt) { if (m.p) { m.p.tx = tx; m.p.tz = tz; m.p.speed = v; return; } const d = dist(m.u.x, m.u.z, tx, tz); if (d > 0.3) { const s = Math.min(d, v * dt); m.u.x += (tx - m.u.x) / d * s; m.u.z += (tz - m.u.z) / d * s; m.u.ry = Math.atan2(tx - m.u.x, tz - m.u.z); } },
    lineStep(dt) { const cr = st.crumbs, last = cr[cr.length - 1]; if (st.ph === 'march' && dist(last[0], last[1], S.px, S.pz) > 1) { cr.push([S.px, S.pz]); if (cr.length > 700) cr.shift(); }
      const vmax = (st.gust > 0.5 ? 2.1 : 3.3) * (S.band.hunger > 70 ? 0.9 : 1); let maxLag = 0, cs = 0, still = !S.moving && !st.auto;
      for (const m of st.mem) { const x = mx(m), z = mz(m); let tx, tz;
        if (st.ph === 'march') { if (m.lost) { tx = x; tz = z; if (dist(S.px, S.pz, x, z) < 6) { m.lost = false; m.lagT = 0; ch.regap(); say('처진 사람을 다시 줄에 넣었다 — 「고맙네, 눈 때문에 앞이 안 보였어」', null, 2.6); SFX.good(); } } else [tx, tz] = ch.pos(m); }
        else { if (!m.ring) { const a = (st.mem.indexOf(m) / st.mem.length) * Math.PI * 2 + 0.4, r = 3.0 + (st.mem.indexOf(m) % 2) * 1.3; m.ring = [FIRE[0] + Math.sin(a) * r, FIRE[1] + Math.cos(a) * r]; } [tx, tz] = m.ring; }
        const d = dist(x, z, tx, tz); if (!m.lost) ch.moveM(m, tx, tz, vmax, dt);
        if (st.ph !== 'march' && d < 0.6 && m.u) m.u.ry = Math.atan2(FIRE[0] - x, FIRE[1] - z);
        m.lag = d; if (st.ph === 'march' && !m.lost && m.u) { m.lagT = d > 12 ? m.lagT + dt : 0; if (m.lagT > 8) { m.lost = true; m.lagT = 0; st.lostN++; say('줄이 끊겼다! 눈보라 속에 한 사람이 처졌다 — 돌아가 데려오자', null, 3.6); SFX.bad(); } }
        if (st.ph === 'march') maxLag = Math.max(maxLag, m.lost ? 30 : d);
        /* 추위: 눈보라 속에서는 조금씩 언다(바람이 세면 두 배) · 모닥불 곁에서는 녹는다 · 겨울옷 · 짚신이면 덜 언다 */
        const nearFire = dist(x, z, FIRE[0], FIRE[1]) < 6.5 && st.ph !== 'march'; if (nearFire) m.cold = Math.max(0, m.cold - dt * 0.22);
        else { let r = m.rate * (1 + st.gust * 1.3) * (carry.includes('coat') ? 0.8 : 1) * (st.shoes ? 0.72 : 1) * (still && st.ph === 'march' ? 1.25 : 1); m.cold = Math.min(1, m.cold + r * dt); }
        if (m.cold > m.peak) m.peak = m.cold; if (m.cold >= 0.86 && !m.bit) { m.bit = true; if (!st.saidCold) { st.saidCold = true; say('「손이 얼었다…」 — 눈보라에 손이 언 사람이 생겼다. 모닥불까지 서두르되 줄은 놓치지 말자', null, 4); } }
        if (m.p && m.cold > 0.7 && !m.saidC) { m.saidC = true; ppl.talk(m.p, m.k === 'mak' ? '손이 얼었어요… 손가락이 안 움직여요.' : m.k === 'sot' ? '손이 얼어 솥도 못 들겠소.' : '손이 얼었다 — 그래도 가세.', 3); }
        cs += m.cold; }
      st.maxLag = maxLag; st.coldNow = cs / st.mem.length;
      if (st.ph === 'march') { const tail = st.mem.filter((m) => !m.lost).pop(); if (tail && tail.lag > 9) say('줄이 늘어진다 — 멈춰서 맨 끝 사람을 기다리자', 'stretch', 2.6); } },
    /* 도움(가만히 있으면): 강 포수가 앞장서고 나는 따라간다 — 대신 눈 속에 오래 있어 손발이 어는 사람이 는다 */
    autoTarget() { if (st.ph === 'march') { const l = st.mem.find((m) => m.lost); if (l) return [mx(l), mz(l)]; return ch.nextWay(); } if (st.ph === 'fire') return WARM; return null; },
    autoStep(dt) { if (S.moving) { st.idleT = 0; st.auto = false; return; } if (st.ph === 'potato') return; if (!st.auto && (st.reach || st.maxLag > 9 || st.mem.some((m) => m.lost && dist(S.px, S.pz, mx(m), mz(m)) < 8))) return; st.idleT += dt;
      if (!st.auto && st.idleT > 12) { st.auto = true; st.assist.push(st.ph + st.leg); st.coldExtra += 2; cmd('강 포수', '눈이 더 쌓이기 전에 — 내가 앞장서겠네. 따라오게.', 3.4); }
      if (!st.auto) return; const tg = ch.autoTarget(); if (!tg) return; if (st.ph === 'march' && st.maxLag > 9 && !st.mem.some((m) => m.lost)) return;
      const d = dist(S.px, S.pz, tg[0], tg[1]); if (d > 0.5) { const v = Math.min(d, 2.9 * dt); S.px += (tg[0] - S.px) / d * v; S.pz += (tg[1] - S.pz) / d * v; S.pdir2 = Math.atan2(tg[0] - S.px, tg[1] - S.pz); } },
    nextWay() { const W = st.leg === 1 ? [...W1, WARM] : W2; for (let i = 0; i < W.length; i++) if (W[i][1] < S.pz - 2.5) return W[i]; return W[W.length - 1]; },
    marchStep(dt) {
      if (st.leg === 1 && dist(S.px, S.pz, WARM[0], WARM[1]) < 5) { st.ph = 'fire'; st.pt = 0; st.idleT = 0; st.auto = false; say('고개 아래 모닥불 — 불 곁(주황 고리)에 서서 손을 녹이자. 줄도 불가에 둘러앉는다', null, 3.6); for (const m of st.mem) if (m.lost) { m.lost = false; } ch.regap(); return; }
      if (st.leg === 2) { if (!st.reach && dist(S.px, S.pz, TOP[0], TOP[1]) < 5) { st.reach = true; st.reachT = 0; say('고개 꼭대기다 — 줄이 다 올라오기를 기다리자', null, 3); }
        if (st.reach) { st.reachT += dt; const live = st.mem.filter((m) => !m.lost); if (live.every((m) => dist(mx(m), mz(m), TOP[0], TOP[1]) < 24) || st.reachT > 20) ch.top(); } } },
    warm() { if (st.ph !== 'fire') return; st.warmed = true; st.ph = 'potato'; st.pt = 0; st.potT = 0; SFX.good(); for (const m of st.mem) m.cold = Math.min(m.cold, 0.3);
      say('손을 불에 쬐었다 — 언 손가락이 다시 움직인다', null, 3); if (P.mak) c.later(1.4, () => ppl.talk(P.mak, '이제 손가락이 움직여요!', 2.6));
      const B = S.band.hunger; st.pot = (B >= 70 ? 3 : B >= 50 ? 4 : 5) + (st.bongPot || 0); st.potLeft = st.pot;
      const idx = [4, 1, 6, 3, 8, 10, 2, 9].filter((i) => i < st.mem.length).slice(0, 6); for (const i of idx) st.mem[i].hungry = true;
      c.later(2.6, () => { if (P.sot) ppl.talk(P.sot, `감자가 ${st.pot}알뿐이오${st.bongPot ? '(봉이 감자 두 알까지)' : ''}. 배고픈 사람부터 하나씩 건네시오.`, 4); say('🍚 표시한 사람에게 감자를 하나씩 — 곁에 <b>가만히</b>', null, 3.4); }); },
    give(m) { if (!st.potLeft || m.fed || st.ph !== 'potato') return; m.fed = true; st.potLeft--; st.fed++; band('hunger', -2, '감자 한 알을 나눠 먹었다'); SFX.page();
      if (m.p) ppl.talk(m.p, m.k === 'mak' ? '고마워요… 따뜻해요.' : '고맙네.', 2.2); else say('「고맙네」 — 언 손으로 감자를 받아 쥔다', null, 1.8);
      if (!st.potLeft || st.mem.every((q) => !q.hungry || q.fed)) ch.potEnd(); },
    potStep(dt) { st.potT += dt; if (st.potT > 22 && !st.potDone) { st.assist.push('potato'); if (P.sot) ppl.talk(P.sot, '내가 나눠 주리다.', 2.2); for (const m of st.mem) if (m.hungry && !m.fed && st.potLeft) { m.fed = true; st.potLeft--; st.fed++; band('hunger', -2, '솥단지가 감자를 나눴다', true); } ch.potEnd(); } },
    potEnd() { if (st.potDone) return; st.potDone = true; const left = st.mem.filter((m) => m.hungry && !m.fed); st.decl = left.length; for (const m of left) m.decl = true;
      if (left.length) { const p = (left.find((m) => m.p) || {}).p; if (p) ppl.talk(p, '나는 괜찮네 — 아직 견딜 만하오.', 3); say(`감자가 모자랐다 — 못 받은 ${left.length}명도 「괜찮다」며 아무도 원망하지 않았다`, null, 3.8); } else say('배고픈 사람 모두 감자 한 알씩 — 다 같이 불가에서 먹었다', null, 3.2);
      c.later(4, () => { if (st.ph !== 'potato') return; st.ph = 'march'; st.leg = 2; st.pt = 0; st.idleT = 0; st.auto = false; for (const m of st.mem) m.ring = null; st.crumbs = [[FIRE[0], FIRE[1] + 2], [S.px, S.pz]]; ch.regap(); cmd('강 포수', '자, 일어서세. 고개 꼭대기까지 한숨에 — 줄은 놓치지 말고.', 3.6); }); },
    /* ───── 3. 고개 꼭대기 — 돌아보고, 북쪽으로 ───── */
    top() { if (st.ph !== 'march') return; st.ph = 'top'; st.pt = 0; S.frozen = true; S.pdir2 = 0;
      const lost = st.mem.filter((m) => m.lost); st.stay = lost.length; for (const m of lost) { if (m.u) m.u.on = false; } if (st.stay) band('troop', -2 * st.stay, '눈 속에 처진 사람은 상촌으로 돌아가 겨울을 나기로 했다');
      const n = name(st.fw); say(`고개 꼭대기 — 눈 덮인 골짜기를 한 번 돌아본다. 저 아래 ${n}${jw(n) === '과' ? '이' : '가'} 있다`, null, 4.6); SFX.drum(0.3); },
    endStep(dt) { if (st.ph === 'top') { ch.light(clamp(st.pt / 3, 0, 1)); if (st.pt > 7.5) { st.ph = 'north'; st.pt = 0; st.np = c.path(NORTH); st.ns = 0; st.crumbs = [[TOP[0], TOP[1] + 30], [TOP[0], TOP[1] + 2], [S.px, S.pz]];
          c.later(3.6, () => cmd('『독립신문』 1921 · 줄여 옮김', '싸움 뒤 독립군은 눈 덮인 긴 숲을 지났다. 동상에 걸린 사람이 많았으나, 독립을 바라며 아무도 원망하지 않았다.', 6.5));
          c.later(10.5, () => card('그 뒤', '독립군은 그 뒤에도 싸움을 이어 갔다', 5, '교과서 · 사회 5-2')); } return; }
      if (st.ph === 'north') { ch.light(clamp(1 - st.pt / 4, 0.4, 1)); st.ns += dt * 2.2; const [x, z, ry] = st.np.at(st.ns); S.px = x; S.pz = z; S.pdir2 = ry; S.moving = true;
        const cr = st.crumbs, last = cr[cr.length - 1]; if (dist(last[0], last[1], S.px, S.pz) > 1) cr.push([S.px, S.pz]);
        for (const m of st.mem) if (!m.lost) { const [tx, tz] = ch.pos(m); ch.moveM(m, tx, tz, 2.6, dt); }
        if (st.pt > 16) { st.ph = 'done'; st.endT = 0; } return; }
      if (st.ph === 'done') { st.endT += dt; if (st.endT > 0.6) ch.finish(); } },
    /* 행군 때 내려다보기: 맨 앞(나)과 줄 가운데를 함께 — 줄이 화면에 들어오게 */
    camAt() { const ph = st.ph; if (ph !== 'march' && ph !== 'fire' && ph !== 'potato') return null;
      if (ph !== 'march') { const lx = (S.px + FIRE[0]) / 2, lz = (S.pz + FIRE[1]) / 2, y = H(lx, lz); return { pos: [lx + 12, y + 24, lz + 22], look: [lx, y + 1, lz], fov: 44 }; }
      const [bx, bz] = ch.pos({ gap: 20 }), dx = S.px - bx, dz = S.pz - bz, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, lx = (S.px + bx) / 2, lz = (S.pz + bz) / 2, y = H(lx, lz);
      return { pos: [lx - ux * 26 - uz * 10, y + 30, lz - uz * 26 + ux * 10], look: [lx + ux * 2, y + 1, lz + uz * 2], fov: 46 }; },
    cine() { const ph = st.ph, tall = innerWidth < innerHeight;
      if (ph === 'together' && st.pt > 0.4) { const p = P[st.fw], cx = (S.px + p.x) / 2, cz = (S.pz + p.z) / 2, y = H(cx, cz); return { pos: [cx - 2.5, y + 2.2, cz - 6], look: [cx, y + 1.3, cz], fov: tall ? 58 : 40, snap: st.pt < 0.6 }; }
      if (ph === 'top') { const y = H(TOP[0], TOP[1]); return { pos: [TOP[0] - 3, y + 6.5, TOP[1] - 12], look: [178, H(178, 190) + 3, 190], fov: tall ? 66 : 46 }; }
      if (ph === 'north' || ph === 'done') { const y = H(139, 10); return { pos: [140.5, y + 5.5, 12], look: [136.5, H(136.5, -60) + 3, -60], fov: tall ? 64 : 46 }; }
      return null; },
    /* ───── 할 일 ───── */
    job() { if (c.choosing()) return null; const ph = st.ph;
      if (ph === 'meet') { let b = null, bd = 3.2; for (const k of st.avail) if (!st.heard.includes(k)) { const d = dist(S.px, S.pz, P[k].x, P[k].z); if (d < bd) { bd = d; b = k; } } if (b) return { key: 'h' + b, need: 0.6, label: `${name(b)}의 말 듣기`, fn: () => ch.hear(b) }; }
      if (ph === 'bye' && dist(S.px, S.pz, P[st.fw].x, P[st.fw].z) < 2.8) return { key: 'bye', need: 1.4, label: `${name(st.fw)}${jw(name(st.fw))} 나란히 서기`, fn: () => ch.together() };
      if (ph === 'fire' && dist(S.px, S.pz, WARM[0], WARM[1]) < 2.8) return { key: 'warm', need: 2.4, label: '🔥 모닥불에 손 녹이기', fn: () => ch.warm() };
      if (ph === 'potato' && st.potLeft) { const m = ch.hungryNear(2.6); if (m) return { key: 'pot' + st.mem.indexOf(m), need: 0.5, label: '🥔 감자 한 알 건네기', fn: () => ch.give(m) }; }
      return null; },
    hungryNear(r) { let b = null, bd = r; for (const m of st.mem) if (m.hungry && !m.fed) { const d = dist(S.px, S.pz, mx(m), mz(m)); if (d < bd) { bd = d; b = m; } } return b; },
    hungryTo() { let b = null, bd = 1e9; for (const m of st.mem) if (m.hungry && !m.fed) { const d = dist(S.px, S.pz, mx(m), mz(m)); if (d < bd) { bd = d; b = m; } } return b; },
    tasks() { const L = [], ph = st.ph, ORD = ['brief', 'meet', 'pick', 'bye', 'together', 'march1', 'fire', 'potato', 'march2', 'top', 'north', 'done'], cur = ORD.indexOf(ph === 'march' ? 'march' + st.leg : ph), after = (p) => cur > ORD.indexOf(p);
      const un = st.avail.filter((k) => !st.heard.includes(k)), near = () => { let b = null, bd = 1e9; for (const k of un) { const d = dist(S.px, S.pz, P[k].x, P[k].z); if (d < bd) { bd = d; b = k; } } return b; };
      const g1 = cur <= ORD.indexOf('together'), g3 = cur >= ORD.indexOf('top'), g2 = !g1 && !g3;
      if (g1) {
      L.push({ id: 'hear', req: true, t: '남는 사람들의 말 듣기', n: () => [st.heard.length, st.avail.length], how: () => { const k = near(); return k ? `${WHO[k].ic} ${name(k)} 곁에 <b>가만히</b> — 한 해 동안의 이야기를 듣는다` : ''; }, done: () => un.length === 0, wait: ph === 'brief', at: () => { if (ph !== 'meet') return null; const k = near(); return k ? [P[k].x, P[k].z] : null; }, tag: () => { const k = near(); return k ? `${WHO[k].ic} ${name(k)}` : ''; } });
      L.push({ id: 'pick', req: true, t: '누구와 마지막 인사를 할까', how: '한 사람을 고른다 — 나란히 서서 작은 선물을 주고받는다', done: () => !!st.fw, wait: true, at: () => null });
      L.push({ id: 'bye', req: true, t: st.fw ? `${name(st.fw)}${jw(name(st.fw))} 나란히 서기` : '마지막 인사', how: () => (st.fw ? `${name(st.fw)} 곁(노란 고리)에 <b>가만히</b>` : ''), done: () => after('bye'), wait: ph !== 'bye', at: () => (ph === 'bye' ? [P[st.fw].x, P[st.fw].z] : null), tag: () => (st.fw ? `${WHO[st.fw].ic} ${name(st.fw)}` : '') });
      if (ph === 'together') L.push({ id: 'go', req: true, t: '줄 맨 앞에 선다 — 북쪽으로', how: '남는 사람들이 손을 흔든다', done: () => false, wait: true, at: () => null });
      }
      if (g2) {
      L.push({ id: 'lead', req: true, t: '눈보라 속 — 줄을 이끌고 모닥불까지', how: () => (st.mem.some((m) => m.lost) ? '처진 사람에게 돌아가자 — 여섯 걸음 안에 가면 다시 따라온다' : st.maxLag > 9 ? '아래 눈금이 노란 칸 — <b>멈춰서</b> 맨 끝 사람을 기다리자' : '맨 끝 사람 걸음으로 — 뛰면 줄이 끊긴다'), done: () => after('march1'), wait: !(ph === 'march' && st.leg === 1), at: () => (ph === 'march' && st.leg === 1 ? ch.leadAt() : null), tag: () => (st.mem.some((m) => m.lost) ? '🥶 처진 사람' : S.pz < 130 ? '🔥 모닥불' : '⛰ 북쪽 길') });
      L.push({ id: 'warm', req: true, t: '모닥불에서 손 녹이기', how: '불 곁(주황 고리)에 <b>가만히</b> — 줄도 불가에 둘러선다', done: () => st.warmed, wait: ph !== 'fire', at: () => (ph === 'fire' ? WARM : null), tag: '🔥 모닥불' });
      L.push({ id: 'potato', req: true, t: '감자 나누기', n: () => [st.fed, Math.min(st.pot, st.mem.filter((m) => m.hungry).length) || 0], how: '🍚 표시한 사람 곁에 <b>가만히</b> — 감자 한 알씩', done: () => st.potDone, wait: ph !== 'potato', at: () => { if (ph !== 'potato' || !st.potLeft) return null; const m = ch.hungryTo(); return m ? [mx(m), mz(m)] : null; }, tag: '🥔 배고픈 사람' });
      L.push({ id: 'top', req: true, t: '줄을 이끌고 고개 꼭대기까지', how: () => (st.mem.some((m) => m.lost) ? '처진 사람에게 돌아가자' : st.reach ? '줄이 다 올라오기를 기다리자' : st.maxLag > 9 ? '<b>멈춰서</b> 맨 끝 사람을 기다리자' : '맨 끝 사람 걸음으로 — 고개 꼭대기(초록 고리)까지'), done: () => after('march2'), wait: !(ph === 'march' && st.leg === 2), at: () => (ph === 'march' && st.leg === 2 ? ch.leadAt() : null), tag: () => (st.mem.some((m) => m.lost) ? '🥶 처진 사람' : '⛰ 고개 꼭대기') });
      }
      if (g3) L.push({ id: 'look', req: true, t: '고개 꼭대기 — 돌아보고, 북쪽으로', how: '눈 덮인 골짜기를 한 번 돌아본다', done: () => false, wait: true, at: () => null });
      return L; },
    leadAt() { const l = st.mem.find((m) => m.lost); if (l) return [mx(l), mz(l)]; if (st.leg === 2 && st.reach) return TOP; return ch.nextWay(); },
    tags(put) { const ph = st.ph;
      if (ph === 'meet' || ph === 'pick' || ph === 'bye') { const cur = c.CH && ph === 'meet' ? st.avail.filter((q) => !st.heard.includes(q)).sort((a, b) => dist(S.px, S.pz, P[a].x, P[a].z) - dist(S.px, S.pz, P[b].x, P[b].z))[0] : ph === 'bye' ? st.fw : null; for (const k of st.avail) { const p = P[k], heard = st.heard.includes(k); if (k !== cur && dist(S.px, S.pz, p.x, p.z) < 40 && !(p.m._talk && p.m._talk.t > 0)) put(p.x, H(p.x, p.z) + (k === 'bong' ? 2.2 : 2.8), p.z, `${WHO[k].ic} ${name(k)}${ph === 'meet' ? (heard ? '<small>✔ 들었다</small>' : '<small>남는 사람</small>') : ''}`, heard ? '' : 'good'); } }
      if (ph === 'march' || ph === 'fire' || ph === 'potato') { let n = 0;
        for (const m of st.mem) { const x = mx(m), z = mz(m); if (dist(S.px, S.pz, x, z) > 60) continue;
          if (m.lost) { put(x, H(x, z) + 2.6, z, '🥶 처졌다<small>눈 속에 앞이 안 보인다</small>', 'hot'); continue; }
          if (ph === 'potato' && m.hungry && !m.fed && st.potLeft) { if (m === ch.hungryTo()) continue; put(x, H(x, z) + 2.5, z, '🍚 배고프다', 'hot'); continue; }
          if (m.cold > 0.7 && n < 2 && !m.p) { n++; put(x, H(x, z) + 2.5, z, '🥶 「손이 얼었다」'); } }
        if (ph === 'march') { const tail = st.mem.filter((m) => !m.lost).pop(); if (tail && tail.lag > 8) put(mx(tail), H(mx(tail), mz(tail)) + 2.4, mz(tail), '맨 끝 사람<small>처진다 — 멈춰서 기다리자</small>', 'hot'); }
        if (ph !== 'potato' && st.leg === 1) put(FIRE[0], H(FIRE[0], FIRE[1]) + 3.2, FIRE[1], '🔥 모닥불<small>손을 녹일 곳</small>', 'good');
        if (ph === 'march' && st.leg === 2) put(TOP[0], H(TOP[0], TOP[1]) + 4, TOP[1], '⛰ 고개 꼭대기', 'good'); }
      if (ph === 'top') { const fp = P[st.fw], sp = [fp.x, fp.z]; put(sp[0], H(sp[0], sp[1]) + 3, sp[1], `👋 ${name(st.fw)}`, 'good'); put(184, H(184, 214) + 8, 214, '🏘 상촌<small>눈 덮인 골짜기</small>'); } },
    frostDraw() { const f = st.frost, o = st._o; if (!f) return; let n = 0;
      for (const m of st.mem) { if (m.lost && m.u && !m.u.on) continue; if (m.u && !m.u.on) continue; if (m.cold < 0.5) continue; const x = mx(m), z = mz(m), s = 0.5 + m.cold * 0.35; o.position.set(x, c.gy(x, z) + (m.p ? 1.76 : 1.72), z); o.scale.set(s, 0.3 * s, s); o.rotation.set(0, 0, 0); o.updateMatrix(); f.setMatrixAt(n++, o.matrix); }
      f.count = n; f.instanceMatrix.needsUpdate = true; },
    mini(g, k, X, Z) { const ph = st.ph;
      if (ph === 'meet' || ph === 'pick' || ph === 'bye' || ph === 'brief' || ph === 'together') { for (const q of st.avail) { const p = P[q]; g.fillStyle = st.heard.includes(q) ? '#7ad07a' : '#ffcf4d'; g.beginPath(); g.arc(X(p.x), Z(p.z), 4.5, 0, 6.28); g.fill(); } return; }
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.setLineDash([4, 3]); g.beginPath(); [...W1, ...W2].forEach((p, i) => (i ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1])))); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#ff9a40'; g.beginPath(); g.arc(X(FIRE[0]), Z(FIRE[1]), 4.5, 0, 6.28); g.fill(); g.fillStyle = '#8ad08a'; g.fillRect(X(TOP[0]) - 4, Z(TOP[1]) - 4, 8, 8);
      for (const m of st.mem) { g.fillStyle = m.lost ? '#ff6a4a' : '#e6e0d0'; g.beginPath(); g.arc(X(mx(m)), Z(mz(m)), m.lost ? 3.5 : 2.3, 0, 6.28); g.fill(); } },
    finish() { if (st.done) return; st.done = true; const T = S.tags, B = S.band, k = st.fw || 'sun', nm = name(k);
      const people = st.mem.length, north = Math.max(1, Math.round(B.troop * 0.7)), per = north / Math.max(1, people - st.stay), bit = st.mem.filter((m) => m.bit && !m.lost).length;
      const cold = Math.min(Math.round(north * 0.75), Math.round(bit * per + st.coldExtra)), stayP = Math.round(st.stay * per);
      T.farewell = k; T.farewellName = nm; T.north = north; T.cold = cold;
      T.b52 = { heard: st.heard.slice(), avail: st.avail.slice(), lost: st.lostN, stay: st.stay, pot: st.pot, fed: st.fed, decl: st.decl, assist: st.assist.slice(), warmed: st.warmed ? 1 : 0, shoes: st.shoes ? 1 : 0 };
      const head = st.stay ? `${north}명이 고개를 넘었다 — 처진 몇은 마을로 돌아갔다` : cold <= north * 0.2 ? `${north}명이 한 사람도 놓치지 않고 고개를 넘었다` : `${north}명이 함께 고개를 넘었다 — 손이 언 사람이 많았다`;
      S.frozen = false; $('gap').style.display = 'none';
      c.endChapter({ b0: st.b0, t0: st.t0, head,
        marks: [{ t: `${nm}${jw(nm)} 마지막 인사`, ok: true }, { t: `남는 사람들의 말 ${st.heard.length}/${st.avail.length}`, ok: !st.assist.some((a) => a.startsWith('hear')) }, { t: `함께 간 사람 ${north}명`, ok: !st.stay }, { t: `손이 언 사람 ${cold}명`, ok: cold <= 10 }, { t: `감자 ${st.fed}/${st.pot}알`, ok: !st.assist.includes('potato') }],
        lines: [`남는 사람들 — ${st.avail.map(name).join(' · ')}의 말을 들었다. ${nm}${jw(nm)} 나란히 서서 마지막 인사를 했다 — ${GIFT[k].short}`,
          `눈보라 속에 줄을 이끌고 북쪽 고개로 — ${st.lostN ? `줄이 ${st.lostN}번 끊겼다` : '줄이 한 번도 끊기지 않았다'}${st.stay ? ` · 처진 ${stayP}명은 상촌으로 돌아가 겨울을 나기로 했다` : ''}${st.assist.some((a) => a.startsWith('march')) ? ' · 강 포수가 앞장선 길이 있었다' : ''}`,
          `고개 아래 모닥불에서 손을 녹이고, 감자 ${st.pot}알을 ${st.fed}명에게 나눴다${st.decl ? ` — 못 받은 ${st.decl}명도 「괜찮다」며 원망하지 않았다` : ''}`,
          `손이 언 사람(동상) ${cold}명 — 그래도 아무도 원망하지 않았다. 고개 꼭대기에서 눈 덮인 골짜기를 한 번 돌아보고, 북쪽 흰 숲으로 들어갔다.`],
        pass: ['한 해를 마치는 화면으로 — 부대에 남은 사람 · 지켜 낸 마을 · 내 한 해 열일곱 줄'],
        hist: '역사 한 줄: 그때의 『독립신문』(1921)은, 독립군이 감자 몇 덩이로 버티며 싸움 뒤 눈 덮인 긴 숲을 지났고 동상에 걸린 사람이 많았지만 독립을 바라며 아무도 원망하지 않았다고 썼다(사회 5-2 지도서 287쪽). 독립군은 그 뒤에도 싸움을 이어 갔다.<br><small>석이 · 봉이 · 구장 · 순이 · 강 포수 · 막둥이 · 솥단지와 그 말, 작별 선물, 모닥불과 감자를 나눈 일, 처진 사람이 마을로 돌아간 일, 모든 숫자는 놀이로 꾸민 것이다. 부대가 어디로 · 어느 고개로 떠났는지는 교과서에 나오지 않아 놀이에서는 「북쪽」으로만 적었다. 동상은 말과 모자의 서리로만 보여 주고 다친 모습은 보여 주지 않는다. 기사는 줄여 옮긴 것이다.</small>', delay: 0.4 }); },
    dispose() { const g = $('gap'); if (g) g.style.display = 'none'; S.frozen = false; for (const o of st.props) if (o) scene.remove(o); if (st.white) { st.white.remove(); st.white = null; } if (st.snow) { st.snow.g.dispose(); st.snow = null; } } };
  return ch;
}
