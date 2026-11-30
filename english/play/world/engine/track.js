/* 공통 엔진 · 흘러가는 길 — 주인공(기차 · 달리는 고고)은 화면의 제자리에 있고 세상이 뒤로 흘러간다(새 구역 넷 설계 3장 ②).
 * 하는 일은 둘: ① 땅 조각을 되풀이해 이어 붙인다(조각 몇 개를 돌려 쓴다 — 느린 태블릿에서도 가볍게)  ② 다가오는 것(오리 · 울타리 · 역 · 터널)을 길 위의 거리로 지니고 차례로 내보낸다.
 * 길은 「간 거리 x」 하나로 움직인다: 놀이가 advance(빠르기 × dt) 로 밀면, 거리 s 에 놓인 것은 화면에서 origin + axis × (s − x) 에 선다.
 * 빠르기 · 서기 · 무엇이 언제 나오는지는 놀이가 정한다(이 부품은 수를 세지 않는다). 때는 놀이의 시계로 — 자동 확인에서도 같게 돈다. */
import * as THREE from 'three';

/** o = { scene, origin:[x, y, z](주인공이 선 자리 — 거리 x 인 곳), axis:[x, y, z](나아가는 쪽 — 세상은 그 반대로 흐른다),
 *        LEN(땅 조각 하나의 길이), tiles:[Object3D…](조각 — 제 원점에서 axis 쪽으로 LEN 만큼 뻗은 꼴. 여럿이면 차례로 돌려 쓴다),
 *        AHEAD · BEHIND(앞 · 뒤로 보이는 거리 — 그 밖의 조각과 물건은 치운다),
 *        every(길에 무언가 놓을 사이 — 거리), plan(s, n, track)(거리 s 에 n 번째 것을 놓을 차례 — 안에서 track.add 를 부른다) } */
export function createTrack(o) {
  const origin = new THREE.Vector3(...(o.origin || [0, 0, 0])), axis = new THREE.Vector3(...(o.axis || [1, 0, 0])).normalize(), LEN = o.LEN, AHEAD = o.AHEAD ?? 14, BEHIND = o.BEHIND ?? 8;
  const root = new THREE.Group(); o.scene.add(root);
  const V = o.tiles.length, n = Math.ceil((AHEAD + BEHIND) / LEN) + 1, slots = [];
  for (let j = 0; j < n; j++) { const g = new THREE.Group(), kinds = o.tiles.map(t => { const c = t.clone(); c.visible = false; g.add(c); return c; }); root.add(g); slots.push({ g, kinds, i: null }); }
  const T = { x: 0, items: [], nextAt: o.first ?? (o.every || 0), count: 0, laid: 0 }, v = new THREE.Vector3();
  const place = (obj, d, off) => { obj.position.copy(origin).addScaledVector(axis, d); if (off) obj.position.add(off); };
  function lay() {                                                   // 땅 조각: 지금 보이는 범위를 덮게 자리를 돌려 쓴다
    const i0 = Math.floor((T.x - BEHIND) / LEN);
    for (let j = 0; j < n; j++) { const sl = slots[j], i = i0 + j; if (sl.i !== i) { sl.i = i; const k = ((i % V) + V) % V; sl.kinds.forEach((c, q) => { c.visible = q === k; }); T.laid++; } place(sl.g, sl.i * LEN - T.x); }
  }
  /** 길 위 거리 s 에 무언가를 놓는다. obj = 보일 것(없어도 된다 — 자리만 지닌 일). data 는 그대로 item 에 얹힌다. off = 길 옆 · 위로 비킨 자리(Vector3). */
  function add(kind, s, obj, data = {}) { const it = { kind, s, obj: obj || null, off: data.off || null, gone: false, done: false, ...data }; if (obj) { root.add(obj); place(obj, s - T.x, it.off); } T.items.push(it); return it; }
  /** 길에서 치운다(지나간 것 · 놀이가 가져간 것). keep = 모형은 장면에 남긴다(기차에 올라탄 오리처럼 놀이가 넘겨받을 때). */
  function remove(it, keep = false) { if (it.gone) return; it.gone = true; if (it.obj && !keep) root.remove(it.obj); const i = T.items.indexOf(it); if (i >= 0) T.items.splice(i, 1); if (it.onGone) it.onGone(it); }
  /** 그 물건까지 남은 거리(+ 앞 · − 지나침). */
  const dist = it => it.s - T.x;
  /** 앞에 있는 가장 가까운 것(kind 를 주면 그 종류만 · pad = 이만큼 지나친 것까지는 「앞」으로 친다). 끝난 것(done)은 빼고. */
  function ahead(kind, pad = 0) { let best = null; for (const it of T.items) { if (it.done || (kind && it.kind !== kind)) continue; const d = it.s - T.x; if (d >= -pad && (!best || d < best.s - T.x)) best = it; } return best; }
  /** 그 물건이 지금 세계의 어디인가. */
  const where = (it, out = v) => { out.copy(origin).addScaledVector(axis, it.s - T.x); if (it.off) out.add(it.off); return out; };
  /** 나아간다(d = 간 거리). 뒤로는 가지 않는다. */
  function advance(d) { if (d > 0) T.x += d; }
  /** 매 장면: 조각과 물건을 제자리에 놓고, 지나간 것을 치우고, 때가 된 것을 내보낸다. */
  function tick() {
    lay();
    for (let i = T.items.length - 1; i >= 0; i--) { const it = T.items[i], d = it.s - T.x; if (d < -BEHIND && !it.stay) { remove(it); continue; } if (it.obj) place(it.obj, d, it.off); }
    if (o.plan && o.every) while (T.x + AHEAD >= T.nextAt) { const s = T.nextAt; T.nextAt += o.every; o.plan(s, T.count++, api); }
  }
  /** 다음에 내보낼 거리를 옮긴다(확인용 — 「지금 바로 앞에 오리」). */
  function planAt(s) { T.nextAt = s; }
  const api = { root, add, remove, dist, ahead, where, advance, tick, planAt, origin, axis, LEN, AHEAD, BEHIND, get x() { return T.x; }, get items() { return T.items; }, get nextAt() { return T.nextAt; },
    summary: () => ({ x: +T.x.toFixed(2), items: T.items.map(it => it.kind + '@' + (it.s - T.x).toFixed(1)), laid: T.laid, slots: n }) };
  lay();
  return api;
}
