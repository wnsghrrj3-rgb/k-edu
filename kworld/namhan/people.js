/* 남한산성 · 사람들(한겨울) — 1920 people.js 의 틀(가까이 오면 한마디 · 말풍선 · 걷기)을 조선 옷으로(2026-12-08).
   실제 인물: 인조(나) · 김상헌 · 최명길(지도서 5-2 p.198 「김상헌을 비롯해 척화파… 최명길을 비롯한 주화파」). 대사는 꾸민 것.
   꾸민 사람: 막동이(동쪽 성벽 군사) · 분이네(피란 온 집) · 내관 · 장수 · 전령 · 수레꾼 · 마부. 옷: 블렌더 nh_robe_* · nh_hat_*(없으면 kit 갓 · 전립). */
import * as THREE from 'three';
import { $, dist, ART, art, people as kitPeople, tone } from '../scene/kit.js';
import { Hq } from './map.js';

export const CAST = {
  king: { name: '임금', role: '나', shirt: 0xb8302a, pants: 0x8a2a24, hat: 'iksun', robe: 'king', mood: 'soft' },
  nae: { name: '내관', role: '임금 곁을 지키는 사람', shirt: 0x5a6a5a, pants: 0x4a544a, hat: 'samo', robe: 'off', robeC: 0x4a6050 },
  kim: { name: '김상헌', role: '「끝까지 싸워야 합니다」', shirt: 0x9a3a30, pants: 0x6a2a24, hat: 'samo', robe: 'off', robeC: 0x9a3a30, mood: 'stern', beard: true, hairC: 0xe8e4dc },
  choi: { name: '최명길', role: '「화친해야 백성이 삽니다」', shirt: 0x34486a, pants: 0x2a364a, hat: 'samo', robe: 'off', robeC: 0x34486a, beard: true },
  gen: { name: '장수', role: '성을 지키는 장수', shirt: 0x6a4a34, pants: 0x4a3a2c, hat: 'guard', mood: 'stern', beard: true },
  run: { name: '전령', role: '앞서 간 군사', shirt: 0x8a7a62, pants: 0x5a5244, hat: 'guard' },
  sol: { name: '군사', role: '성을 지키는 군사', shirt: 0x7a6a52, pants: 0x5a5244, hat: 'guard', spear: true },
  mak: { name: '막동이', role: '열일곱 살 · 동쪽 성벽 군사', shirt: 0x8a7a5a, pants: 0x5e5446, hat: 'guard', small: 0.93 },
  buni: { name: '분이', role: '열두 살 · 피란 온 집', shirt: 0xf2e6cc, pants: 0xb04a3a, hat: 'braid', chima: true, small: 0.78, civ: true },
  bmom: { name: '분이 어머니', role: '피란 온 집', shirt: 0xf0e8d6, pants: 0x6a6a7a, hat: 'bun', chima: true, civ: true },
  bbro: { name: '분이 동생', role: '여섯 살', shirt: 0xe8dcc0, pants: 0xc8bca0, hat: 'braid', small: 0.58, civ: true },
  halmi: { name: '옆집 할머니', role: '피란 온 집', shirt: 0xeeeadc, pants: 0x8a8a8a, hat: 'bun', chima: true, civ: true, hairC: 0xd8d4cc },
  folk: { name: '백성', role: '피란 온 사람', shirt: 0xeae2cc, pants: 0xb8ae96, hat: 'scarf', civ: true },
  folkw: { name: '백성', role: '피란 온 사람', shirt: 0xf0e8d4, pants: 0x7a6a5a, hat: 'bun', chima: true, civ: true },
  carter: { name: '수레꾼', role: '수레를 끄는 사람', shirt: 0xd8ccb0, pants: 0x8a8070, hat: 'scarf', civ: true },
  mabu: { name: '마부', role: '마구간을 지키는 사람', shirt: 0x9a8a6a, pants: 0x6a5e4a, hat: 'paeraengi', civ: true },
  mason: { name: '석수', role: '성벽 고치는 사람', shirt: 0xc8bca0, pants: 0x7a7060, hat: 'scarf', civ: true } };

const pick = (a) => a[Math.floor(Math.random() * a.length)];
/* 다가가면 처지에 맞는 한마디 — 값(V)과 꼬리표(T)를 보고 고른다 */
export const LINES = {
  nae: (V) => [V.rice < 30 ? '전하, 수라상도 줄이시지요…' : '전하, 발밑이 미끄럽습니다.', '전하 곁에 있겠습니다.'],
  kim: (V) => [V.voice < -30 ? '…이 늙은이의 말은 이제 들리지 않으시는가 봅니다.' : '오랑캐에게 무릎을 꿇을 수는 없습니다.', '성벽이 버티는 한 우리도 버팁니다.'],
  choi: (V) => [V.voice > 30 ? '…싸우자는 말만 높으니, 백성의 소리가 묻힙니다.' : '저도 분합니다. 그러나 군사들이 얼고 있습니다.', '욕은 제가 먹겠습니다.'],
  gen: (V) => [avg(V.mor) < 45 ? '군사들 얼굴이 얼었습니다. 불이 필요합니다.' : '성벽은 높고, 군사들은 아직 버팁니다.'],
  sol: (V) => [avg(V.mor) < 45 ? '…발가락에 감각이 없어요.' : '전하께서 직접 오셨다!', '눈이 그치질 않네.'],
  mak: (V, T) => [T.quilt === 'sol' || T.d5 === 'robe' ? '솜옷이 따뜻해요. 고맙습니다!' : '전하, 저는 괜찮습니다.', '우리가… 이길 수 있습니까?'],
  buni: (V, T) => [T.famHelped ? '그날 밤 길에서 도와주셔서 고맙습니다!' : '동생이 자꾸 배고프대요.', '우물이 꽁꽁 얼었어요.'],
  bmom: () => ['애들 아버지는 한양에 남았습니다.', '주먹밥이라도 뭉쳐서 성벽에 나르겠습니다.'],
  bbro: () => ['누나, 집에 언제 가?'], halmi: () => ['이 늙은 것이 무슨 쓸모가 있을까… 짚신이라도 삼아야지.'],
  folk: (V) => [V.folk < 40 ? '나라님은 군사들만 챙기신다더라…' : '임금님이 여기 계시니 든든하오.', '쌀이 쉰 날 치밖에 없다면서?'],
  folkw: () => ['애들이 밤새 떨었어요.', '물을 길으려면 얼음부터 깨야 해요.'],
  carter: () => ['수레가 눈에 빠지면 다 같이 밀어야 합니다!'], mabu: () => ['말 먹일 꼴이 얼마 안 남았습니다.'], mason: () => ['돌이 얼어서 잘 붙질 않아요.'], run: () => ['길이 막혔습니다!'] };
export const avg = (m) => (m.n + m.e + m.s + m.w) / 4;

export function makePeople(scene, { mute = false, getS = null, onTalk = null } = {}) {
  const { person, walkAnim } = kitPeople(scene);
  const list = [];
  /* 사람 하나: 갓 · 전립은 kit 것, 익선관 · 사모 · 곤룡포 · 단령은 nh_* (없으면 갓 · 짙은 저고리) */
  function mk(o) {
    const iks = o.hat === 'iksun', samo = o.hat === 'samo', kh = iks ? (ART.nh_hat_iksun ? null : 'boktu') : samo ? (ART.nh_hat_samo ? null : 'gat') : o.hat;
    const m = person({ shirt: o.shirt, pants: o.pants, hat: kh, mood: o.mood || 'soft', skin: o.skin || 0xf0c896, hairC: o.hairC, chima: !!o.chima, spear: !!o.spear, lantern: !!o.lantern, torch: !!o.torch }); if (o.small) m.scale.setScalar(o.small);
    m.rotation.order = 'YXZ';
    const add = (n, tints = {}, to = m) => { if (!n || !ART[n]) return null; const a = art(n, tints); to.add(a); return a; };
    if (iks) add('nh_hat_iksun'); if (samo) add('nh_hat_samo');
    if (o.robe === 'king') m.userData.robe = add('nh_robe_king'); else if (o.robe === 'off') m.userData.robe = add('nh_robe_official', { robe: o.robeC || o.shirt });
    if (o.beard) add(ART.nh_beard ? 'nh_beard' : 'cs_mustache', { hair: o.hairC != null ? o.hairC : 0x2b2118 });
    m.userData.quilt = add('nh_quilt'); if (m.userData.quilt) m.userData.quilt.visible = false;
    return m;
  }
  function cast(key, x, z, ry = 0, extra = {}) { const c = { ...CAST[key], ...extra }; const m = mk(c); const p = { key, name: c.name, role: c.role, m, x, z, ry, tx: x, tz: z, pose: 'stand', speed: c.speed || 3.2, look: null };
    m.position.set(x, Hq(x, z), z); m.rotation.y = ry; walkAnim(m, 0, false); list.push(p); return p; }
  function update(dt, t, px, pz) {
    for (const p of list) { if (!p.m.visible) continue;
      const S = getS && getS(); p.cool = (p.cool || 0) - dt; if (S && S.mode === 'play' && p.cool <= 0 && LINES[p.key] && !p.quiet && dist(p.x, p.z, px, pz) < 3.6 && !(p.m._talk && p.m._talk.t > 0)) { p.cool = 14; talk(p, pick(LINES[p.key](S.v, S.tags)), 3.2); }
      const d = dist(p.x, p.z, p.tx, p.tz); let mv = false;
      if (d > 0.4) { const v = Math.min(d, p.speed * dt); p.x += (p.tx - p.x) / d * v; p.z += (p.tz - p.z) / d * v; p.ry = Math.atan2(p.tx - p.x, p.tz - p.z); mv = true; }
      else if (p.look === 'me' && dist(p.x, p.z, px, pz) < 9) { const to = Math.atan2(px - p.x, pz - p.z); p.ry += Math.atan2(Math.sin(to - p.ry), Math.cos(to - p.ry)) * Math.min(1, dt * 5); }
      const y0 = p.yAt ? p.yAt(p.x, p.z) : null, y = y0 != null ? y0 : Hq(p.x, p.z);
      p.m.position.set(p.x, y + (p.pose === 'sit' ? -0.35 : 0), p.z); p.m.rotation.y = p.ry; p.m.rotation.x = p.pose === 'kneel' ? 0.15 : p.pose === 'bent' ? 0.3 : p.pose === 'shiver' ? 0.12 + Math.sin(t * 30) * 0.02 : 0;
      walkAnim(p.m, t * (mv ? (p.speed < 2.4 ? 7 : 10) : 0) + p.x, mv); p.moving = mv; }
  }
  const box = $('tags'), talks = Array.from({ length: 6 }, () => { const d = document.createElement('div'); d.className = 'talk'; box.appendChild(d); return d; }), TALKERS = [];
  function talk(target, text, sec = 3.4, h = 2.7) { const m = target.m || target; if (!m || !text) return; if (!TALKERS.includes(m)) TALKERS.push(m); m._talk = { text, t: sec, h }; if (!mute) tone(520 + Math.random() * 200, 700, 0.06, 'triangle', 0.05);
    /* 도감(채우기 2): 이름 있는 사람이 처음 말을 건넨 때를 판 엔진에 알린다 */
    if (onTalk) { const p = target.m ? target : list.find((q) => q.m === m); if (p) onTalk(p); } }
  const v3 = new THREE.Vector3();
  function drawTalk(cam, dt, play, px, pz) { let bi = 0; for (const m of TALKERS) { const tk = m._talk; if (!tk || tk.t <= 0 || !m.visible) continue; tk.t -= dt; const d = talks[bi]; if (!d) break; const q = v3.set(m.position.x, m.position.y + tk.h, m.position.z).project(cam); if (!play || q.z > 1 || Math.abs(q.x) > 1 || Math.abs(q.y) > 1 || dist(px, pz, m.position.x, m.position.z) > 70) continue; bi++; d.style.display = 'block'; d.style.left = ((q.x + 1) / 2) * innerWidth + 'px'; d.style.top = ((1 - q.y) / 2) * innerHeight + 'px'; d.style.opacity = Math.min(1, tk.t * 3); if (d._h !== tk.text) { d.textContent = tk.text; d._h = tk.text; } } for (; bi < talks.length; bi++) talks[bi].style.display = 'none'; }
  function clear() { for (const p of list) scene.remove(p.m); list.length = 0; TALKERS.length = 0; }
  return { mk, cast, list, update, talk, drawTalk, walkAnim, clear, get: (k) => list.find((p) => p.key === k) };
}
