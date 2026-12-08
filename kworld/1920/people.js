/* 독립군의 1920년 · 사람들(여름) — 청산리 people.js 의 틀을 그대로, 옷과 사람만 여름 봉오동으로(2026-12-07)
   가까이 있는 사람만 블렌더 사람(kit people) + 탄띠·각반·총·등짐. 털모자·누비옷은 안 쓴다(여름).
   홍범도만 실제 인물(지도서: 「홍범도를 중심으로 한 여러 독립군 부대가 봉오동에서 일본군을 물리쳤다」). 나머지 이름은 꾸민 것 — 막둥이·솥단지는 4막(청산리)에도 나온다. */
import * as THREE from 'three';
import { $, dist, ART, art, people as kitPeople, tone } from '../scene/kit.js';
import { Hq } from './map.js';

export const CAST = {
  hong: { name: '홍범도', role: '대한 독립군', shirt: 0x7a6a50, pants: 0x5a5244, hat: 'cap', mood: 'stern', beard: true, belt: true, satchel: true },
  kang: { name: '강 포수', role: '꾀는 조 조장', shirt: 0x9a8a6a, pants: 0x5a5448, hat: 'scarf', mood: 'stern', beard: true, belt: true },
  mak: { name: '막둥이', role: '신병', shirt: 0xd8d0bc, pants: 0x7a7464, hat: 'crop', belt: true },
  sot: { name: '솥단지', role: '취사병', shirt: 0xe0d6c0, pants: 0x6a665a, hat: 'scarf' },
  dok: { name: '덕보', role: '동기', shirt: 0xc8bea4, pants: 0x6a665a, hat: 'scarf', belt: true },
  gu: { name: '구장 할아버지', role: '상촌 구장', shirt: 0xf2eee2, pants: 0xe4ded0, hat: 'gat', mood: 'stern', civ: true },
  bok: { name: '복순 어멈', role: '상촌 사람', shirt: 0xf4efe2, pants: 0xe8e2d2, hat: 'scarf', chima: true, civ: true },
  bong: { name: '봉이', role: '상촌 아이(열 살)', shirt: 0xf0e8d4, pants: 0xd8d0bc, hat: 'braid', civ: true, small: 0.74 },
  kim: { name: '김 노인', role: '상촌 사람', shirt: 0xeeeadc, pants: 0xdcd6c6, hat: 'paeraengi', civ: true },
  vil: { name: '마을 사람', role: '상촌 사람', shirt: 0xf2ede0, pants: 0xe2dccc, hat: 'scarf', civ: true },
  vilw: { name: '마을 사람', role: '상촌 사람', shirt: 0xf4f0e4, pants: 0xe6e0d0, hat: 'bun', chima: true, civ: true },
  kid: { name: '아이', role: '상촌 아이', shirt: 0xf0e8d4, pants: 0xd8d0bc, hat: 'braid', civ: true, small: 0.72 },
  /* 1막(봄) 사람들 — 다 꾸민 이름 */
  seok: { name: '석이', role: '함께 쫓긴 동무', shirt: 0xd8d2c4, pants: 0x8a8678, hat: 'scarf', civ: true, mood: 'soft' },
  mun: { name: '문 서방', role: '강을 건네주는 사람', shirt: 0x8a7a62, pants: 0x5e584a, hat: 'satgat', civ: true, mood: 'stern', beard: true },
  suni: { name: '순이', role: '간도에서 자란 열다섯 살', shirt: 0xf2ece0, pants: 0xb04a3a, hat: 'braid', chima: true, civ: true, small: 0.9 },
  yun: { name: '윤 교관', role: '무관 학교를 나온 교관', shirt: 0x6e6a52, pants: 0x4e4a3c, hat: 'cap', mood: 'stern', belt: true },
  teach: { name: '박 선생', role: '상촌 학교 선생님', shirt: 0xf2eee4, pants: 0x3e3a34, hat: 'crop', civ: true, coat: true },
  ped: { name: '낯선 장사꾼', role: '봇짐장수', shirt: 0xc8b898, pants: 0x7a6e58, hat: 'scarf', civ: true, mood: 'soft' },
  pol: { name: '순찰', role: '강가 순찰', shirt: 0x4a4a42, pants: 0x3a3a34, hat: 'jcap', civ: true },
  porter: { name: '짐꾼', role: '상촌 젊은이', shirt: 0xe6e0d0, pants: 0xb8b2a2, hat: 'scarf', civ: true },
  spy: { name: '양복 입은 사내', role: '낯선 사람', shirt: 0x3e3e42, pants: 0x2e2e32, hat: 'fedora', civ: true, coat: true, mood: 'stern' } };

const pick = (a) => a[Math.floor(Math.random() * a.length)];
/* 다가가면 처지에 맞는 한마디 — 띠(B)와 꼬리표(T)를 보고 고른다 */
export const LINES = {
  hong: (B, T) => [T.lure >= 2 ? '적이 미끼를 물었네. 이제 골짜기가 할 일이야.' : '포수는 숲을 읽는다네. 골짜기도 마찬가지지.', B.village > 60 ? '마을이 우리 편이면 산도 우리 편이네.' : '마을 사람들 먼저 챙기게.'],
  kang: (B) => [B.troop < 80 ? '…너무 가까이 붙었었나.' : '너무 빨리 뛰면 적이 안 따라온다. 미끼는 보여야 미끼야.'],
  mak: (B, T) => [T.calm ? '형 곁이면 안 무서워요.' : '여름인데도 손이 떨려요.', B.hunger > 60 ? '배가 너무 고파요…' : '오늘 밥은 감자 두 알이래요!'],
  sot: (B) => [B.hunger > 60 ? '쌀이 바닥났소… 마을에 손 벌리긴 싫은데.' : '주먹밥은 싸움보다 먼저요!'],
  dok: (B) => [B.ammo < 30 ? '총알이 몇 알 안 남았어.' : '이번엔 내가 제일 먼저 쏠 테다!'],
  gu: (B, T) => [T.villUp ? '마을 사람들은 다 올라갔소. 고맙소.' : '아이들과 늙은이부터 산으로 보내 주시오.'],
  bok: () => ['장독은 묻었소. 솥은 엎어 두었고.', '우리 바깥양반도 저 산 어딘가에 있다오.'],
  bong: () => ['형, 무서운 사람들이 와요?', '저 골을 질러가면 금방이에요!'],
  kim: () => ['무릎이 시원찮아서… 천천히 가세.', '이 골짜기에서 예순 해를 살았네.'],
  vil: () => ['몸조심하시오.', '불은 다 껐소.'], vilw: () => ['식은 밥이라도 드시오.', '애들은 먼저 올려 보냈소.'], kid: () => ['형, 총 쏴 봤어요?'],
  seok: (B, T) => [T.wet ? '으… 발이 얼어 버렸어.' : '만세 부르던 날 생각나? 우리 이제 진짜 가는 거야.', '네 발자국만 밟고 갈게.'],
  mun: () => ['얼음 풀리는 밤이 제일 위험하네. 그래도 배는 못 띄우지.', '불빛이 지나가면 그대로 엎드려 있게.'],
  suni: (B, T) => [T.rice != null ? '우리 학교 아이들이 형 오기만 기다려요.' : '저도 다 커서 무언가 하고 싶어요.', '이 골짜기 길은 제가 눈 감고도 알아요.'],
  yun: (B, T) => [(T.train || 0) >= 2 ? '잘했다. 척후는 먼저 보고, 먼저 알리는 사람이다.' : '천천히. 줄은 맨 끝 사람 걸음으로 걷는다.'],
  teach: () => ['아이들에게 우리말과 우리 역사를 가르칩니다.', '쌀 한 됫박이 학교 한 달을 버티게 하지요.'],
  ped: () => ['좋은 바늘 있수. 실도 있고.', '이 마을엔 젊은이가 많구먼?'],
  pol: () => [''], spy: () => [''], porter: () => ['짐이 무거워도 쉬지 않고 가세.', '앞사람 발만 보고 가네.'] };

export function makePeople(scene, { mute = false, getS = null } = {}) {
  const { person, walkAnim } = kitPeople(scene);
  const list = [];
  /* 사람 하나: o = { shirt, pants, hat, rifle, pack, belt, satchel, beard, jcap, cloak, chima, small } */
  function mk(o) {
    const kh = o.hat === 'jcap' ? 'crop' : o.hat;
    const m = person({ shirt: o.shirt, pants: o.pants, hat: kh, mood: o.mood || 'soft', skin: o.skin || 0xf0c48e, style: o.coat ? 'coat' : null, chima: !!o.chima, lantern: !!o.lantern }); if (o.small) m.scale.setScalar(o.small);
    m.rotation.order = 'YXZ';
    const tn = { shirt: o.shirt, pants: o.pants, cloth: o.scarf || 0xb8a888 };
    const add = (n, to = m) => { if (!n || !ART[n]) return null; const a = art(n, tn); to.add(a); return a; };
    if (o.hat === 'jcap') { add('cs_hat_jcap'); add('cs_jp_gear'); }
    const gear = (a, k) => { if (a) a.userData.gear = k; return a; };   /* 자리마다 차림을 바꾼다(main.js outfit) */
    if (o.rifle) add('cs_rifle'); if (o.pack) gear(add('cs_pack'), 'pack');
    if (o.belt || o.rifle) { gear(add('cs_belt'), 'belt'); gear(add('cs_puttee_L', m.userData.legL), 'belt'); gear(add('cs_puttee_R', m.userData.legR), 'belt'); }
    if (o.satchel) gear(add('cs_satchel'), 'satchel'); if (o.beard) add('cs_mustache');
    m.userData.cloak = add(ART.bo_raincloak ? 'bo_raincloak' : null); if (m.userData.cloak) m.userData.cloak.visible = !!o.cloak;
    m.userData.scope = add('cs_scope'); if (m.userData.scope) m.userData.scope.visible = false;
    return m;
  }
  function cast(key, x, z, ry = 0, extra = {}) { const c = { ...CAST[key], ...extra }; const m = mk({ rifle: !c.civ && !['hong', 'sot'].includes(key), pack: false, ...c }); const p = { key, name: c.name, role: c.role, m, x, z, ry, tx: x, tz: z, pose: 'stand', talkT: 0, speed: c.speed || 3.2, look: null };
    m.position.set(x, Hq(x, z), z); m.rotation.y = ry; walkAnim(m, 0, false); list.push(p); return p; }
  function update(dt, t, px, pz) {
    for (const p of list) { if (!p.m.visible) continue;
      const S = getS && getS(); p.cool = (p.cool || 0) - dt; if (S && S.mode === 'play' && p.cool <= 0 && LINES[p.key] && !p.quiet && dist(p.x, p.z, px, pz) < 3.6 && !(p.m._talk && p.m._talk.t > 0)) { p.cool = 14; talk(p, pick(LINES[p.key](S.band, S.tags)), 3.2); } const d = dist(p.x, p.z, p.tx, p.tz); let mv = false;
      if (d > 0.4) { const v = Math.min(d, p.speed * dt); p.x += (p.tx - p.x) / d * v; p.z += (p.tz - p.z) / d * v; p.ry = Math.atan2(p.tx - p.x, p.tz - p.z); mv = true; }
      else if (p.look === 'me' && dist(p.x, p.z, px, pz) < 9) { const to = Math.atan2(px - p.x, pz - p.z); p.ry += Math.atan2(Math.sin(to - p.ry), Math.cos(to - p.ry)) * Math.min(1, dt * 5); }
      const prone = p.pose === 'prone', y0 = p.yAt ? p.yAt(p.x, p.z) : null, y = y0 != null ? y0 : Hq(p.x, p.z);   /* yAt: 장이 정한 바닥(얼음장 위) */
      p.m.position.set(p.x, y + (prone ? 0.28 : 0), p.z); p.m.rotation.y = p.ry; p.m.rotation.x = prone ? 1.42 : p.pose === 'kneel' ? 0.15 : p.pose === 'bent' ? 0.22 : 0;
      walkAnim(p.m, t * (mv ? (p.speed < 2.4 ? 7 : 10) : 0) + p.x, mv); p.moving = mv;
      if (p.pose === 'cough') { p.m.rotation.x = 1.25 + Math.max(0, Math.sin(t * 9)) * 0.15; p.m.position.y = y + 0.32; } }
  }
  const box = $('tags'), talks = Array.from({ length: 6 }, () => { const d = document.createElement('div'); d.className = 'talk'; box.appendChild(d); return d; }), TALKERS = [];
  function talk(target, text, sec = 3.4, h = 2.6) { const m = target.m || target; if (!m || !text) return; if (!TALKERS.includes(m)) TALKERS.push(m); m._talk = { text, t: sec, h }; if (!mute) tone(520 + Math.random() * 200, 700, 0.06, 'triangle', 0.05); }
  const v3 = new THREE.Vector3();
  function drawTalk(cam, dt, play, px, pz) { let bi = 0; for (const m of TALKERS) { const tk = m._talk; if (!tk || tk.t <= 0 || !m.visible) continue; tk.t -= dt; const d = talks[bi]; if (!d) break; const q = v3.set(m.position.x, m.position.y + tk.h, m.position.z).project(cam); if (!play || q.z > 1 || Math.abs(q.x) > 1 || Math.abs(q.y) > 1 || dist(px, pz, m.position.x, m.position.z) > 70) continue; bi++; d.style.display = 'block'; d.style.left = ((q.x + 1) / 2) * innerWidth + 'px'; d.style.top = ((1 - q.y) / 2) * innerHeight + 'px'; d.style.opacity = Math.min(1, tk.t * 3); if (d._h !== tk.text) { d.textContent = tk.text; d._h = tk.text; } } for (; bi < talks.length; bi++) talks[bi].style.display = 'none'; }
  function cloakAll(on) { for (const p of list) if (p.m.userData.cloak && !CAST[p.key]?.civ) p.m.userData.cloak.visible = on; }
  function clear() { for (const p of list) scene.remove(p.m); list.length = 0; TALKERS.length = 0; }
  return { mk, cast, list, update, talk, drawTalk, walkAnim, clear, cloakAll, get: (k) => list.find((p) => p.key === k) };
}
