// 물건 사기 여덟 단계. 장면(scene.js)이 준 것들로 물건 · 손짓 · 사람의 움직임을 엮는다.
//   8단계의 내기(설계 7장): 카드 / 돈(그냥 내기 · 넉넉히 내기) / 아이가 고름 → 거스름돈과 영수증 → 봉투를 물어봄 → 받기 → 인사
//   1 살 것 보기(쪽지) → 2 들어가기 → 3 살 것이 있는 칸으로 → 4 집기 → 5 줄 서기 → 6 기다리기 → 7 올려놓기 → 8 계산하고 인사하고 나가기 → 끝
// 틀림은 없다. 다른 곳을 누르면 눌러야 할 곳이 은은하게 밝아질 뿐이다.
// 살 것이 놓인 곳 · 서는 자리 · 보는 화면은 손으로 적지 않는다: tools/make_items.mjs 가 찾아 둔 표(assets/items.json)를 읽는다(c.spots).
// 지금 찾을 것은 cur 하나에 모여 있다. useItem(id) 로 바꾼다(목록을 차례로 살 때 같은 길을 쓴다).
import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { itemOf } from './items.js?v=3';
import { helpSay, PAY_SAY, SOLD_SAY } from './guide_data.js?v=9';
import { billsFor, handBills, enough, changeOf, coinsOf, canMore, won } from './pay.js?v=1';
import { makeBill, makeCoin, makeReceipt, makeTray, makeBag, slotK } from './money.js?v=2';
import { createCycle } from '../../js/choose.js?v=4';
import { eul } from '../../js/josa.js?v=1';

export function createFlow(c) {
  const { B, scene, camera, SP, data, actors, play, nav, kid, st, S, cam } = c;
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const F = { step: 1, sub: '', busy: false, idle: 0, pending: null, done: false, stuck: false, askCam: null, hold: !!c.hold };      // hold: 시작에서 아이가 고르는 동안(고르기 판) 장면은 기다린다
  // 얹는 층(할 일 카드 · 글씨 · 말소리 · 물어보기)에 알리는 길. 없으면 지금까지처럼 돈다
  const g = c.guide || null, CLEAR = c.view === 'clear' || c.view === 'top', TOP = c.view === 'top';      // TOP(?view=top): 찾기 · 줄 · 인사를 위에서 내려다보는 옛 화면. 보통은 아이 어깨 뒤에서 따라간다(걷는 것이 보인다)
  const span = (t) => (g ? g.span(t) : 1.6);
  const listeners = [];
  const setStep = (n, sub = '') => { F.step = n; F.sub = sub; F.idle = 0; listeners.forEach((f) => f(n, sub)); };

  // ── 차례로 하는 일(시간은 움직임 설정에 따라 느려진다)
  const q = [];
  const tw = (d, on, end) => q.push({ d, t: 0, on, end });
  const wait = (d) => tw(d, null, null);
  const then = (fn) => tw(0, null, fn);
  function runList(list, dt) {
    let left = dt * S.pace, guard = 0;
    while (list.length && guard++ < 20) { const a = list[0]; if (a.d <= 0) { list.shift(); a.end && a.end(); continue; }
      const use = Math.min(left, a.d - a.t); a.t += use; left -= use; a.on && a.on(ease(a.t / a.d)); if (a.t >= a.d - 1e-6) { list.shift(); a.end && a.end(); } if (left <= 1e-6) break; }
    return list.length > 0;
  }
  const runQ = (dt) => { F.busy = runList(q, dt); };

  // ── 뼈를 한쪽으로 돌리는 손짓(걷기 · 숨쉬기 위에 덧입힌다)
  // 뼈 이름은 세 사람이 같아서 불러올 때 뒤에 _1, _2 가 붙는다. 그 사람 뼈대 안에서 찾는다
  const bone = (a, n) => { if (!a) return null; a.bones ||= {}; if (n in a.bones) return a.bones[n]; const re = new RegExp('^' + n.replace('.', '[.]?') + '(_[0-9]+)?$'); let hit = null; a.root.traverse((o) => { if (!hit && o.isBone && re.test(o.name)) hit = o; }); return (a.bones[n] = hit); };
  for (const a of Object.values(actors)) a.root = a.holder.children[0];
  const G = { kid: { reach: 0, T: V(), carry: 0, bow: 0, wave: 0 }, clerk: { reach: 0, T: V(), wave: 0, bow: 0 }, customer: { reach: 0, T: V() } };
  const pb = V(), pc = V(), dq = new THREE.Quaternion(), wq = new THREE.Quaternion(), pq = new THREE.Quaternion();
  function aim(b, ch, dir, w) {
    if (!b || !ch || w <= 0.002) return; b.updateWorldMatrix(true, true);
    pb.setFromMatrixPosition(b.matrixWorld); pc.setFromMatrixPosition(ch.matrixWorld); pc.sub(pb).normalize();
    dq.setFromUnitVectors(pc, dir); b.getWorldQuaternion(wq).premultiply(dq); b.parent.getWorldQuaternion(pq).invert().multiply(wq); b.quaternion.slerp(pq, Math.min(1, w)); b.updateWorldMatrix(false, true);
  }
  const fwdOf = (a) => V(Math.sin(a.holder.rotation.y), 0, Math.cos(a.holder.rotation.y));
  const handOf = (a) => { const h = bone(a, 'hand.R'); h.updateWorldMatrix(true, false); return V().setFromMatrixPosition(h.matrixWorld); };
  function pose(a, g, t) {
    if (!a) return; a.holder.updateMatrixWorld(true);
    const f = fwdOf(a), right = V().crossVectors(f, UP), ua = bone(a, 'upperarm.R'), fa = bone(a, 'forearm.R'), ha = bone(a, 'hand.R');
    if (g.bow > 0.002) aim(bone(a, 'spine'), bone(a, 'chest'), V().copy(UP).multiplyScalar(Math.cos(g.bow * 0.55)).addScaledVector(f, Math.sin(g.bow * 0.55)).normalize(), 1);
    if (g.carry > 0.002) { aim(ua, fa, V(0, -1, 0).addScaledVector(f, 0.22).addScaledVector(right, 0.08).normalize(), g.carry); aim(fa, ha, V().copy(f).addScaledVector(UP, 0.18).normalize(), g.carry); }
    if (g.wave > 0.002) { aim(ua, fa, V().copy(UP).multiplyScalar(0.55).addScaledVector(right, 0.7).addScaledVector(f, 0.3).normalize(), g.wave); aim(fa, ha, V().copy(UP).addScaledVector(right, Math.sin(t * 5.5) * 0.45).normalize(), g.wave); }
    if (g.reach > 0.002) { ua.updateWorldMatrix(true, false); const s = V().setFromMatrixPosition(ua.matrixWorld);
      aim(ua, fa, V().copy(g.T).sub(s).normalize().addScaledVector(UP, -0.22).normalize(), g.reach); fa.updateWorldMatrix(true, false);
      aim(fa, ha, V().copy(g.T).sub(V().setFromMatrixPosition(fa.matrixWorld)).normalize(), g.reach); }
  }

  // ── 물건
  // 지금 찾을 것 하나: 표의 줄(def) · 놓인 자리와 화면(sp) · 손에 드는 것(held)
  const cur = { id: '', def: null, sp: null, at: V(), stand: [0, 0], face: 0, size: [0.1, 0.1, 0.1], place: V(), say: {}, held: null };
  let milk = null;                                 // 손에 드는 물건(이름은 처음 만든 때의 것. 어떤 물건이든 이 자리에 온다)
  // o.spec: 표(items.json) 대신 쓸 자리(갈래 묶음 안의 그 낱개) · o.keep: 이미 꺼내 둔 그 낱개를 그대로 쓴다
  // 장보기 목록(설계 6장): 살 것이 둘 · 셋이면 차례로 찾아 바구니에 담는다. ids: 목록의 칸(낱개의 열쇠 또는 갈래째 g:…. 갈래에서 고르면 그 칸이 고른 것으로 바뀐다) · left: 아직 못 담은 칸 · got: 담은 것
  const LST = { ids: (c.list && c.list.length ? c.list : [c.item]).slice(), i: 0, left: [], got: [] };
  const many = () => LST.ids.length > 1;
  // 바구니: 문 안쪽 더미에서 하나 든다(왼손). at: stack 더미에 · hand 손에 · free 옮기는 중 · counter 계산대 위
  const BKT = c.basket || null, BK = { at: 'stack', mesh: BKT ? BKT.hand : null };
  const BSTAND = BKT ? BKT.stand : [0, 0], BTOP = BKT ? B(BKT.at[0], BKT.at[1], BKT.top) : V(), BKC = B(2.72, 3.14, 0.947), BKROT = Math.PI / 2;      // 계산대 위 바구니 자리(찍는 기계 옆)와 방향(긴 쪽이 계산대를 따라)
  const basketSlot = (k) => V((k - (LST.ids.length - 1) / 2) * 0.105, 0.016, 0).applyMatrix4(BK.mesh.matrixWorld);
  // 뜻밖의 일 「다 팔렸어요」(설계 8장): 목록의 그 물건 자리가 비어 있다. on: 아직 물어보지 않았다 · alts: 대신 고를 것(같은 갈래의 다른 것 둘까지)
  let SOLD = c.sold ? { ...c.sold, on: true, got: '', dropped: false } : null;
  const setSold = (p) => { SOLD = p ? { ...p, on: true, got: '', dropped: false } : null; };
  const soldNow = () => !!SOLD && SOLD.on && cur.id === SOLD.id;
  function useItem(id, o = {}) {
    const def = itemOf(id), sp = o.spec || c.spots[def.id], sameDoor = o.keep && cur.sp && cur.sp.door === sp.door;
    cur.id = def.id; cur.def = def; cur.sp = sp; cur.at.copy(B(...sp.pos)); cur.stand = sp.stand; cur.face = sp.face; cur.place.copy(B(...sp.at));
    cur.size = sp.n[0] ? [def.size[1], def.size[0], def.size[2]] : def.size;      // 놓인 방향에 맞춘 크기(가게 좌표)
    cur.say = helpSay(def.w, sp.place);
    if (milk && !LST.got.some((r) => r.mesh === milk)) milk.visible = false;      // 담은 것은 그대로 둔다
    M.at = 'shelf'; if (!sameDoor) fdoor = 0; milk = c.itemSpot(sp, def.proto, { keep: !!o.keep }); cur.held = milk; if (SOLD && SOLD.hid) c.soldOut(SOLD.id); if (soldNow() && milk) milk.visible = false;      // 손에 드는 것 = 진열대에서 따로 꺼내 둔 그 한 개(같은 모델 · 같은 크기)
  }
  const heldAt = () => { const h = handOf(actors.kid), d = V(c.camera.position.x - h.x, 0, c.camera.position.z - h.z); if (d.lengthSq() > 1e-6) d.normalize(); return h.addScaledVector(d, 0.05).add(V(0, -0.035, 0)); };      // 든 것의 자리: 손보다 화면 쪽으로 조금(손이 포장의 이름을 덮지 않게)
  const M = { at: 'shelf' };                       // shelf | hand | free | basket(바구니에 담았다)
  // 왼손에 든 바구니의 자리와 방향(긴 쪽이 걷는 쪽을 따라), 품에 안은 것들의 자리
  const handBasket = () => { const a = actors.kid, h = bone(a, 'hand.L'); h.updateWorldMatrix(true, false); const p = V().setFromMatrixPosition(h.matrixWorld), f = fwdOf(a), right = V().crossVectors(f, UP); return { pos: p.addScaledVector(right, -0.045).add(V(0, -BKT.grip + 0.02, 0)), rot: a.holder.rotation.y - Math.PI / 2 }; };      // 손잡이가 손에 걸리는 자리(몸 옆에 따로 떠 있지 않게)
  const armSlot = (i) => { const f = fwdOf(actors.kid), right = V().crossVectors(f, UP), h = heldAt(); return i === 0 ? h : i === 1 ? h.addScaledVector(right, -0.17).add(V(0, 0.01, 0)) : h.addScaledVector(right, -0.08).addScaledVector(f, -0.02).add(V(0, 0.15, 0)); };
  let fdoor = 0; const hasDoor = () => cur.sp.door != null, setDoor = (k) => { fdoor = k; if (hasDoor()) c.fridge(cur.sp.door, k); };      // 그 칸의 냉장고 문(0 닫힘 ~ 1 열림). 진열대의 물건이면 문이 없다
  // 카드: 지어낸 연습용 카드(가게의 해 · 금빛 칩 · 「연습용 카드」). 진짜 카드의 그림 · 이름을 옮기지 않는다
  const card = (() => { const cv = Object.assign(document.createElement('canvas'), { width: 430, height: 270 }), x = cv.getContext('2d'), gr = x.createLinearGradient(0, 0, 430, 270); gr.addColorStop(0, '#3a9299'); gr.addColorStop(1, '#236b72'); x.fillStyle = gr; x.fillRect(0, 0, 430, 270);
    x.fillStyle = '#e9c35a'; x.beginPath(); x.roundRect(40, 92, 82, 62, 10); x.fill(); x.strokeStyle = '#a8862a'; x.lineWidth = 4; for (const yy of [112, 134]) { x.beginPath(); x.moveTo(40, yy); x.lineTo(122, yy); x.stroke(); }
    x.fillStyle = '#f2b530'; x.beginPath(); x.arc(350, 78, 30, 0, 7); x.fill(); x.strokeStyle = '#f2b530'; x.lineWidth = 8; x.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; x.beginPath(); x.moveTo(350 + Math.cos(a) * 40, 78 + Math.sin(a) * 40); x.lineTo(350 + Math.cos(a) * 52, 78 + Math.sin(a) * 52); x.stroke(); }
    x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = '800 44px "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif'; x.fillText('연습용 카드', 38, 212);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const side = new THREE.MeshStandardMaterial({ color: 0x2f7f86, roughness: 0.35 }), face = new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.12 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.004, 0.054), [side, side, face, side, side, side]); m.castShadow = true; m.visible = false; scene.add(m); return m; })();
  const K = { at: 'none' };                        // none | hand | free
  // ── 돈 내기(설계 7장). mode: 맞춘 값(card · cash 그냥 내기 · cash2 넉넉히 내기 · ask · ask2 아이가 고름) · how: 이 판에서 낸 방식(card · cash · cash2)
  //    돈은 연습용 돈(money.js), 천 원만. 넘치게 낼 수 없다: 올린 돈이 합과 같거나 넘는 순간 점원이 받는다. 모자라면 기다릴 뿐이다
  const PY = { mode: (c.pay && c.pay.mode) || 'card', price: !!(c.pay && c.pay.price), bagAsk: !!(c.pay && c.pay.bag), how: '', total: 0, need: 0, slotN: 1, placed: 0, hand: [], onTray: [], coins: [], receipt: null, show: 0, cshow: 0, card: 0, said: -1, heyT: 0, dip: 0, paid: false, bagged: false, bag: null, bagAt: '' };
  const BS = () => slotK(PY.slotN), FAN = 1.3;      // 접시 위의 돈 · 손에 든 돈의 크기
  const CASHY = PY.mode !== 'card', TRAYP = B(2.63, 2.86, 0.947), IDQ = new THREE.Quaternion();
  const tray = CASHY ? makeTray() : null; if (tray) { tray.position.copy(TRAYP); scene.add(tray); tray.updateMatrixWorld(true); }
  // 손에 든 것을 크게 보여 주는 자리: 카메라 앞, 화면의 (nx, ny)(−1~1). 쪽지와 같은 길(장면 속 물건이 화면 앞으로 온다)
  const camD = V(), camR = V(), camU = V(), faceQ = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2), rollQ = new THREE.Quaternion();
  const UPD = 0.55, upAt = (nx, ny, back = 0) => { camera.getWorldDirection(camD); camR.setFromMatrixColumn(camera.matrixWorld, 0); camU.setFromMatrixColumn(camera.matrixWorld, 1); const hh = Math.tan(camera.fov * Math.PI / 360) * UPD, hw = hh * camera.aspect; return V().copy(camera.position).addScaledVector(camD, UPD - back).addScaledVector(camR, nx * hw).addScaledVector(camU, ny * hh); };
  const upQuat = (roll = 0) => new THREE.Quaternion().copy(camera.quaternion).multiply(rollQ.setFromAxisAngle(V(0, 0, 1), roll)).multiply(faceQ);
  // 손안의 천 원 j 째(m 장 가운데)의 자리: 완만한 부채꼴. 맨 뒤의 것(오른쪽 끝, 다 보이는 것)이 다음에 낼 것이다
  // 손에 든 돈: 아이의 손에서 부채꼴로 펼쳐 든다(장면 속 물건의 크기 그대로. 화면 앞으로 띄우지 않는다). 한 장 한 장의 귀퉁이가 보여 몇 장인지 셀 수 있다
  const fanPose = (j, m) => { const h = handOf(actors.kid); camera.getWorldDirection(camD); camR.setFromMatrixColumn(camera.matrixWorld, 0); camU.setFromMatrixColumn(camera.matrixWorld, 1);
    const R = 0.26, step = m > 1 ? Math.min(0.24, 1.25 / (m - 1)) : 0, a = (j - (m - 1) / 2) * step;
    // 손이 화면 아래쪽(아래 글 줄 뒤)에 있으면 돈을 그만큼 들어 올린다: 부채꼴과 그 둘레의 테가 위의 순서 띠와 아래 글 줄 사이에 다 들어오게(창의 크기가 달라도)
    const pr = V().copy(h).project(camera), lift = Math.max(0, -0.36 - pr.y) * Math.tan(camera.fov * Math.PI / 360) * Math.max(0.3, V().copy(h).sub(camera.position).dot(camD));
    return { pos: h.addScaledVector(camU, 0.07 + lift + R * (Math.cos(a) - 1)).addScaledVector(camR, R * Math.sin(a)).addScaledVector(camD, -0.03 - j * 0.0025), quat: upQuat(-a) }; };
  const HOLDC = B(2.5, 2.0, 1.1);      /* 손질 4: 카드 기계 앞에 서서 기계 쪽으로 든다 */ //      // 카드를 들어 보이는 자리(아이 왼쪽 앞): 아이 왼쪽 뒤에서 보는 화면에서 손의 카드가 몸에 가리지 않는다
  const HOLD = B(2.45, 2.6, 1.2);      // 돈 · 카드를 들어 보이는 자리(아이의 오른쪽 앞. 계산대 위의 산 것을 가리지 않는다)
  const items = ['pet_water', 'can_cider', 'tri_tuna'].map((n) => { const g = c.protoGroup(n); g.visible = false; scene.add(g); return g; });
  // ── 갈래째 넣었을 때(설계 5.2): 가게 안, 그 갈래의 것들이 나란히 보이는 화면에서 아이가 고른다. 어느 것이든 된다. 고르기 전까지 「지금 찾을 것」은 갈래다
  let GRP = null; const CH = { units: [], cyc: null, lit: -1, kind: '', t0: 0, view: false, rung: '' };
  const fitCam = new THREE.PerspectiveCamera(50, 1.6, 0.1, 120), fp = V();
  function fitGroup() {
    // 고르는 화면을 고를 것들에 맞춘다: 모든 것과 그 둘레의 테가 위의 순서 띠와 아래의 글 줄 사이에 다 들어오게, 지금 창의 가로세로로 재서 카메라 자리를 잡는다
    const G = GRP, n = G.spots[G.ids[0]].n, T = [-n[1], n[0]]; if (!CH.units.length) return;
    // 도구가 찾아 둔 자리(가리는 것이 없는 자리)는 그대로 두고, 보는 쪽과 당겨 보는 정도만 고친다: 고를 것 모두의 네모가 가운데 틀(X · Y0~Y1) 안에 꽉 차게
    { const v0 = (G.view0 ||= G.view), base = camera.aspect >= 1.5 ? 50 : camera.aspect >= 1 ? 58 : 72, tc = fitCam, X = 0.72, Y0 = -0.56, Y1 = 0.66, pts = [];
      CH.units.forEach((u, i) => { const d = itemOf(G.ids[i]), k = u.userData.k0 * 1.1, hw = d.size[0] * k / 2 + 0.02, hd = d.size[1] * k / 2; for (const a of [-1, 1]) for (const b2 of [-1, 1]) for (const e of [-0.02, d.size[2] * k + 0.03]) pts.push(V(a * hw, e, b2 * hd).applyQuaternion(u.quaternion).add(u.position)); });
      const look = B(...v0.look), mid = V(); for (const q2 of pts) mid.add(q2); mid.multiplyScalar(1 / pts.length); look.copy(mid); let zoom = v0.zoom || 1; tc.aspect = camera.aspect; tc.position.copy(B(...v0.pos));
      for (let it = 0; it < 6; it++) { tc.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(base) / 2) / zoom)); tc.updateProjectionMatrix(); tc.lookAt(look); tc.updateMatrixWorld(true); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const q2 of pts) { fp.copy(q2).project(tc); x0 = Math.min(x0, fp.x); x1 = Math.max(x1, fp.x); y0 = Math.min(y0, fp.y); y1 = Math.max(y1, fp.y); }
        zoom = Math.max(0.6, Math.min(4.5, zoom * Math.min(2 * X / (x1 - x0), (Y1 - Y0) / (y1 - y0)))); const dist = tc.position.distanceTo(look), tv = Math.tan(tc.fov * Math.PI / 360), ex = (x0 + x1) / 2, ey = (y0 + y1) / 2 - (Y0 + Y1) / 2;
        camR.setFromMatrixColumn(tc.matrixWorld, 0); camU.setFromMatrixColumn(tc.matrixWorld, 1); look.addScaledVector(camR, ex * tv * tc.aspect * dist).addScaledVector(camU, ey * tv * dist); }
      G.view = { ...v0, look: [look.x, -look.z, look.y], zoom, open: null }; }
    G.view = { ...G.view, open: G.ids.flatMap((id) => { const sp = G.spots[id], h = itemOf(id).size[2]; return [[sp.pos[0] + sp.n[0] * 0.12, sp.pos[1] + sp.n[1] * 0.12, sp.pos[2] + h * 0.15], [sp.pos[0] + sp.n[0] * 0.12, sp.pos[1] + sp.n[1] * 0.12, sp.pos[2] + h * 1.1]]; }) }; cur.sp.views = { find: G.find, pick: G.view, after: G.view, eye: G.view };
  }
  function useGroup(key) {
    GRP = { ...c.groups[key], key }; CH.cyc = null; CH.lit = -1; CH.kind = ''; CH.view = false;
    if (LST.got.length) { const took = LST.got.map((r) => r.id), ids = GRP.ids.filter((id) => !took.includes(id)); GRP.ids = ids; }
    const G = GRP, n = G.spots[G.ids[0]].n, T = [-n[1], n[0]]; let l0 = 1e9, l1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const id of G.ids) { const sp = G.spots[id], d = itemOf(id), l = sp.pos[0] * T[0] + sp.pos[1] * T[1]; l0 = Math.min(l0, l - d.size[0] / 2); l1 = Math.max(l1, l + d.size[0] / 2); z0 = Math.min(z0, sp.pos[2]); z1 = Math.max(z1, sp.pos[2] + d.size[2] * G.k); }
    G.span = [l1 - l0, z1 - z0];
    cur.id = ''; cur.def = { id: 'g:' + G.key, w: G.w, proto: '', size: [G.span[0], 0.1, 0] };
    cur.sp = { pos: [G.c[0], G.c[1], G.c[2]], n, door: G.door, stand: G.stand, face: G.face, place: G.place, at: G.at, aim: G.aim, views: { find: G.find, pick: G.view, after: G.view, eye: G.view } };
    cur.at.copy(B(...G.c)); cur.stand = G.stand; cur.face = G.face; cur.place.copy(B(...G.at)); cur.size = [G.span[0], 0.1, G.span[1]];
    cur.say = { ...helpSay(G.w, G.place), pick: '하나를 골라요' };
    milk = null; cur.held = null; M.at = 'shelf'; fdoor = 0; CH.units = c.groupSpot(G);
    // 고르는 화면: 카메라와 고를 것 사이의 진열대 · 벽은 옅게(찾기 화면과 같은 길)
    fitGroup();
    if (!G.view.open) { G.view = { ...G.view, open: G.ids.flatMap((id) => { const sp = G.spots[id], h = itemOf(id).size[2]; return [[sp.pos[0] + sp.n[0] * 0.12, sp.pos[1] + sp.n[1] * 0.12, sp.pos[2] + h * 0.15], [sp.pos[0] + sp.n[0] * 0.12, sp.pos[1] + sp.n[1] * 0.12, sp.pos[2] + h * 1.1]]; }) }; cur.sp.views = { find: G.find, pick: G.view, after: G.view, eye: G.view }; }
  }
  // 목록의 i 째 칸을 지금 찾을 것으로
  function useEntry(i) { LST.i = i; F.at = i; const k = LST.ids[i]; if (k.startsWith('g:')) useGroup(k.slice(2)); else { GRP = null; useItem(k); } }
  const standOf = (k) => (k.startsWith('g:') ? c.groups[k.slice(2)].stand : c.spots[k].stand);
  LST.left = LST.ids.map((_, i) => i); useEntry(0);
  const takeOne = () => c.itemTaken();
  // 쪽지: 살 것 그림 하나. 그림은 가게에 놓인 그 물건을 그 자리에서 찍은 것이다
  const noteTex = new THREE.CanvasTexture(Object.assign(document.createElement('canvas'), { width: 256, height: 320 })); noteTex.colorSpace = THREE.SRGBColorSpace;
  // 글씨를 고르면 그림 아래에 이름이 놓인다(할 일 카드 아래. 글이 놓이는 두 자리 가운데 하나)
  let noteImg = null, noteUrl = '';
  const drawNote = (img) => { const x = noteTex.image.getContext('2d'), name = g ? g.noteName() : '', pr = PY.price && cur.id && cur.def.price && LST.ids.length === 1 ? won(cur.def.price) : ''; x.fillStyle = '#fbf7ec'; x.fillRect(0, 0, 256, 320);
    if (pr && !(img && img.width > img.height)) { if (img) { if (name) x.drawImage(img, 49, 6, 158, 190); else x.drawImage(img, 33, 12, 190, 224); } x.fillStyle = '#1f2a30'; x.textAlign = 'center'; x.textBaseline = 'middle'; if (name) { x.font = `800 ${name.length > 3 ? 40 : 48}px system-ui, 'Malgun Gothic', sans-serif`; x.fillText(name, 128, 226, 236); } x.fillStyle = '#2f5f66'; x.font = `800 44px system-ui, 'Malgun Gothic', sans-serif`; x.fillText(pr, 128, 280, 236); x.strokeStyle = 'rgba(60,70,80,0.18)'; x.lineWidth = 6; x.strokeRect(3, 3, 250, 314); noteTex.needsUpdate = true; return; }      // 값 보이기: 그림 아래에 값
    if (img && img.width > img.height) x.drawImage(img, 10, name ? 44 : 72, 236, 177);      // 갈래 그림(가로로 긴 것)
    else if (img) { if (name) x.drawImage(img, 33, 12, 190, 224); else x.drawImage(img, 18, 30, 220, 260); }
    if (name) { x.fillStyle = '#1f2a30'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${name.length > 3 ? 46 : 58}px system-ui, 'Malgun Gothic', sans-serif`; x.fillText(name, 128, 278, 236); }
    x.strokeStyle = 'rgba(60,70,80,0.18)'; x.lineWidth = 6; x.strokeRect(3, 3, 250, 314); noteTex.needsUpdate = true; };
  drawNote(null);
  const note = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.2125), new THREE.MeshBasicMaterial({ map: noteTex, side: THREE.DoubleSide, toneMapped: false })); scene.add(note);
  // 쪽지 둘레의 주황 테: 첫 걸음에 누를 것이 쪽지라는 표시(문 · 바닥 고리 · 고르기 테와 같은 주황)
  { const bar = (w, h, x, y, col) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.003), new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); m.position.set(x, y, 0); m.raycast = () => {}; note.add(m); };
    const W = 0.17, H = 0.2125, t = 0.011, d = 0.004; for (const [tt, off, col] of [[t, t / 2, 0xf08a1c], [d, t + d / 2, 0x3a2606]]) { bar(W + 2 * (off + tt / 2), tt, 0, H / 2 + off, col); bar(W + 2 * (off + tt / 2), tt, 0, -H / 2 - off, col); bar(tt, H + 2 * (off + tt / 2), W / 2 + off, 0, col); bar(tt, H + 2 * (off + tt / 2), -W / 2 - off, 0, col); } }
  const N = { zoom: 0, up: 1 };
  // 물건 하나를 그 자리에서 찍는다(쪽지 · 할 일 카드 · 순서 띠가 같은 길을 쓴다). 냉장고 안의 것은 문을 열고 찍는다(유리의 비침이 그림에 끼지 않게)
  function shootItem(w, h, fov = 30, fill = 0.62) {
    // 내가 넣은 것: 쪽지 · 할 일 카드에는 넣은 사진이 그대로 나온다(설계 10.1)
    if (cur.def.own && fov === 30 && fill === 0.62) { const im = c.pics && c.pics[cur.id]; if (im && im.width) { const cv = Object.assign(document.createElement('canvas'), { width: w * 2, height: h * 2 }), x = cv.getContext('2d'), k = Math.max(cv.width / im.width, cv.height / im.height); x.drawImage(im, (cv.width - im.width * k) / 2, (cv.height - im.height * k) / 2, im.width * k, im.height * k); return cv.toDataURL('image/jpeg', 0.88); } }
    const [x, y, z] = cur.sp.pos, n = cur.sp.n, [sw, sd, sh] = cur.def.size, flat = sh < 0.06 && sd > sh * 2;      // 납작하게 누운 것(도시락)은 위에서 비스듬히
    const t = Math.tan(fov * Math.PI / 360), need = flat ? Math.max(sw / (w / h), sd * 0.8 + sh) : Math.max(sh, sw / (w / h)), far = need / (2 * t * fill) + sd / 2;
    const up = flat ? far * 0.75 : 0.035, out = flat ? far * 0.66 : far;
    if (hasDoor()) c.fridge(cur.sp.door, 1);
    // 그림을 찍는 동안에는 「집을 것」의 밝힘을 낮춘다: 냉장고의 흰 포장이 빛 번짐에 하얗게 날아가 이름이 안 읽혔다
    const dim = []; if (cur.held) cur.held.traverse((o) => { if (o.isMesh && o.material.emissiveIntensity != null) { dim.push([o.material, o.material.emissiveIntensity]); o.material.emissiveIntensity = Math.min(o.material.emissiveIntensity, hasDoor() ? 0.04 : 0.16); } });
    const url = c.snapshot([x + n[0] * out + 0.02 * Math.abs(n[1]), y + n[1] * out + 0.02 * Math.abs(n[0]), z + sh / 2 + up, x, y, z + sh / 2], w, h, fov);
    if (hasDoor()) c.fridge(cur.sp.door, fdoor); for (const [m, v] of dim) m.emissiveIntensity = v;
    return url;
  }
  // 갈래 그림: 그 갈래의 것들이 나란히 놓인 그 자리를 찍는다(가로로 긴 그림)
  function shootGroup(w, h) {
    const v = GRP.view, [cx, cy, cz] = GRP.c, d = Math.hypot(v.pos[0] - cx, v.pos[1] - cy, v.pos[2] - cz), R = Math.max(GRP.span[1] / 2, GRP.span[0] / 2 / (w / h)) * 1.22 + 0.03;
    if (GRP.door != null) c.fridge(GRP.door, 1);
    const url = c.snapshot([...v.pos, cx, cy, cz], w, h, 2 * Math.atan(R / d) * 180 / Math.PI);
    if (GRP.door != null) c.fridge(GRP.door, fdoor); return url;
  }
  const choosing = () => !!GRP && !cur.id;                 // 아직 고르지 않았다
  // 목록의 쪽지: 살 것 그림들을 한 장에 나란히(둘은 옆으로, 셋은 위 둘 · 아래 하나). 그림은 맞추기 한 장 · 고르기 판과 같은 그림(가게에서 찍어 둔 것)이다
  function listPic(w = 440, h = 550) {
    const cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = cv.getContext('2d'), n = LST.ids.length; x.fillStyle = '#fbf7ec'; x.fillRect(0, 0, w, h);
    const cw = w * 0.46, ch = cw * 1.25, at = n === 2 ? [[w * 0.03, (h - ch) / 2], [w * 0.51, (h - ch) / 2]] : [[w * 0.03, h * 0.02], [w * 0.51, h * 0.02], [(w - cw) / 2, h * 0.5]];
    LST.ids.forEach((k, i) => { const im = c.pics && c.pics[k]; if (!im || !at[i]) return; const [px, py] = at[i]; if (im.width > im.height) { const hh = cw * im.height / im.width; x.drawImage(im, px, py + (ch - hh) / 2, cw, hh); } else x.drawImage(im, px, py, cw, ch);
      const d = PY.price && !k.startsWith('g:') ? itemOf(k) : null; if (d && d.price) { x.fillStyle = 'rgba(255,255,255,0.92)'; x.beginPath(); x.roundRect(px + cw * 0.12, py + ch - h * 0.085, cw * 0.76, h * 0.075, h * 0.03); x.fill(); x.fillStyle = '#2f5f66'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${Math.round(h * 0.058)}px system-ui, 'Malgun Gothic', sans-serif`; x.fillText(won(d.price), px + cw / 2, py + ch - h * 0.045); } });
    return cv.toDataURL('image/jpeg', 0.86);
  }
  function shootNote() {
    const url = many() ? listPic() : choosing() ? shootGroup(480, 360) : shootItem(220, 260);
    noteUrl = url; const im = new Image(); im.onload = () => { noteImg = im; drawNote(im); }; im.src = url;
  }
  // 순서 띠의 3 찾기 · 4 집기 · 7 올려놓기 그림: 시작할 때 그 물건으로 그 자리에서 찍는다
  function shootThumbs(w = 160, h = 120) {
    const pk = cur.sp.views.pick, [x, y, z] = cur.sp.pos, sh = cur.def.size[2], out = {};
    out[3] = c.snapshot([...pk.pos, x, y, Math.min(1.1, z + sh / 2 + 0.1)], w, h, 62);                      // 그 칸을 넓게
    out[4] = choosing() ? shootGroup(w, h) : shootItem(w, h, 30, 0.5);                                                                        // 그 물건을 가까이
    if (many() && BK.mesh) { const b = BK.mesh, keep = [b.visible, b.position.clone(), b.rotation.y]; b.visible = true; b.position.copy(BKC); b.rotation.y = BKROT; b.updateMatrixWorld(true);
      out[7] = c.snapshot([2.1, 2.5, 1.45, 2.75, 3.1, 1.0], w, h, 40); b.visible = keep[0]; b.position.copy(keep[1]); b.rotation.y = keep[2]; }      // 계산대 위의 바구니
    else if (milk) { const keep = [milk.visible, milk.position.clone(), milk.rotation.y]; milk.visible = true; milk.position.copy(CT); milk.rotation.y = 0;
      out[7] = c.snapshot([2.1, 2.35, 1.3, 2.75, 2.92, 1.0], w, h, 40); milk.visible = keep[0]; milk.position.copy(keep[1]); milk.rotation.y = keep[2]; }      // 계산대 위의 그 물건
    return out;
  }

  // ── 눌러야 할 곳의 은은한 빛(깜빡이지 않는다. 잠깐 기다린 뒤 천천히 밝아져 그대로 있다)
  const haloTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 8, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,214,110,0.10)'); gr.addColorStop(0.5, 'rgba(255,208,96,0.75)'); gr.addColorStop(0.72, 'rgba(255,214,120,0.35)'); gr.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(cv); })();
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); halo.renderOrder = 9; scene.add(halo);
  const H = { on: 0, at: null, size: 0.4 };
  const near = (p, nx, ny, r) => { const s = V().copy(p).project(camera); return s.z < 1 && Math.hypot((s.x - nx) * camera.aspect, s.y - ny) < r; };

  // ── 자리들
  const CT = CASHY ? B(2.66, 3.1, 0.947) : B(2.66, 2.92, 0.947), CC = B(3.02, 2.86, 1.05), CPAY = [2.2, 2.86], LINE1 = [1.85, 2.55], LINE2 = [1.85, 3.65], DOORIN = [0.6, 1.15];
  const DOORC = B(0.6, 0.05, 1.2);
  const at = (p, r = 0.5) => !kid.path && Math.hypot(kid.x - p[0], kid.y - p[1]) < r;

  // ── 손님
  // 손님 수(?guests=0|1|2): 없음이면 줄에 앞사람이 없다(기다리지 않고 한 칸 나아간다). 두 사람이면 한 사람이 창가 자리에 더 서 있다(줄은 서지 않는다). 사람은 지금 있는 손님 모델을 한 번 더 쓴다(옷 색만 다르다)
  const LONG = c.odd === 'line', GUESTS = LONG ? Math.max(1, c.guests ?? 1) : c.guests ?? 1, LINEK = LONG ? [1.85, 4.75] : LINE2;      // 뜻밖의 일 「줄이 길어요」: 앞에 손님 둘. 아이의 줄 끝은 한 칸 뒤다
  const cu = { x: SP.customer[0], y: SP.customer[1], yaw: SP.customer[2], path: null, seg: 0, end: null, gone: false, atCounter: false };
  if (GUESTS === 0) { cu.gone = true; if (actors.customer) actors.customer.holder.visible = false; }
  else nav.person(SP.customer[0], SP.customer[1]);                  // 손님이 서 있는 자리는 비켜서 걷는다(사람을 뚫고 지나가지 않게)
  let guest2 = null; const G2 = [-3.4, 1.02, 0];                    // 창가 긴 탁자 앞, 둥근 의자 사이. 창밖을 보고 선다
  if (GUESTS >= 2 && actors.customer) { const k = actors.customer, root = SkeletonUtils.clone(k.root), holder = new THREE.Group(); holder.add(root); scene.add(holder);
    const tint = { customer_jacket: 0x3f5f8a, customer_bottom: 0x4a4f57, customer_top: 0xe9d9c4 };
    root.traverse((o) => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; const one = (m) => { if (!(m.name in tint)) return m; const n = m.clone(); n.color.set(tint[m.name]); return n; }; o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); });
    const mixer = new THREE.AnimationMixer(root); if (k.clips.idle) { mixer.clipAction(k.clips.idle.getClip()).play(); mixer.setTime(3.4); }
    holder.position.copy(B(G2[0], G2[1], 0)); holder.rotation.y = G2[2]; guest2 = { holder, mixer }; holder.traverse((o) => { if (o.isMesh) o.renderOrder = 1; }); nav.person(G2[0], G2[1], 0.5, 2); }
  // 판마다 가게가 조금 다르다(설계 9장): 이 창에서 끝까지 간 판의 수(c.vary)에 따라 손님의 옷 색과 서 있는 자리가 바뀐다. 첫 판(0)은 늘 같은 모습이다. 사람은 지금 있는 모델 그대로
  const VARY = c.vary | 0;
  if (VARY > 0 && actors.customer && GUESTS > 0) {
    const pal = [null, { customer_jacket: 0x8a4a3c, customer_top: 0xe8e2d2 }, { customer_jacket: 0x4d7358, customer_top: 0xf0e6c8 }, { customer_jacket: 0x6b5a8c, customer_top: 0xe6e9ee }][VARY % 4];
    if (pal) actors.customer.root.traverse((o) => { if (!o.isMesh) return; const one = (m) => { if (!(m.name in pal)) return m; const n = m.clone(); n.name = m.name; n.color.set(pal[m.name]); return n; }; o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); });
    // 서 있는 자리: 냉장고 앞 · 진열대 사이. 오늘 살 것의 서는 자리에서 한 걸음 넘게 떨어져 있고, 그 사람이 서 있어도 살 것마다 길이 나는 자리만 쓴다
    const stands = []; for (const k of LST.ids) { if (k.startsWith('g:')) { const G0 = c.groups[k.slice(2)]; stands.push(G0.stand); for (const id of G0.ids) if (c.spots[id]) stands.push(c.spots[id].stand); } else stands.push(c.spots[k].stand); }
    if (SOLD) for (const id of SOLD.alts) stands.push(c.spots[id].stand);
    const ok = [[-0.9, 7.8, Math.PI], [-3.2, 7.8, Math.PI], [0.25, 7.8, Math.PI], [-3.5, 5.0, -Math.PI / 2], [1.6, 6.2, -Math.PI / 2]].filter(([x, y]) => nav.free(x, y) && stands.every((p) => Math.hypot(p[0] - x, p[1] - y) > 1.15) && Math.hypot(x - LINEK[0], y - LINEK[1]) > 1.2);
    const pick = [null, ...ok][VARY % (ok.length + 1)];
    if (pick) { nav.person(pick[0], pick[1]); const a = nav.nearest(DOORIN[0], DOORIN[1], 1), fine = a && [...stands, LINE1, LINEK].every((p) => { const b = nav.nearest(p[0], p[1], 0.6); return b && nav.path(a, b); });
      if (fine) { cu.x = pick[0]; cu.y = pick[1]; cu.yaw = pick[2]; actors.customer.holder.position.copy(B(cu.x, cu.y, 0)); actors.customer.holder.rotation.y = cu.yaw; } else nav.person(SP.customer[0], SP.customer[1]); }
  }
  // 「줄이 길어요」의 맨 앞 손님: 계산대 앞에 서 있고, 물건을 여섯 개 올려 두었다. 지금 있는 손님 모델을 한 번 더 쓴다(옷 색만 다르다)
  const LONG_IDS = ['cup_red', 'pet_tea', 'box_cookie', 'can_orange', 'bag_potato', 'milk_choco'].filter((id) => data.size[id]), CU_IDS = ['pet_water', 'can_cider', 'tri_tuna'];
  let c2 = null; const items2 = [], LQ = { ph: 0, i: 0, turn: 1 };
  if (LONG && actors.customer) { const k = actors.customer, root = SkeletonUtils.clone(k.root), holder = new THREE.Group(); holder.add(root); scene.add(holder);
    const tint = { customer_jacket: 0x9a7a3a, customer_bottom: 0x3f4650, customer_top: 0xdfe6ea };
    root.traverse((o) => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; const one = (m) => { if (!(m.name in tint)) return m; const n = m.clone(); n.color.set(tint[m.name]); return n; }; o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); });
    const mixer = new THREE.AnimationMixer(root), clips = {}; for (const n of ['idle', 'walk']) if (k.clips[n]) clips[n] = mixer.clipAction(k.clips[n].getClip()); if (clips.idle) { clips.idle.play(); mixer.setTime(1.7); }
    holder.traverse((o) => { if (o.isMesh) o.renderOrder = 1; }); c2 = { holder, mixer, clips, x: LINE1[0], y: LINE1[1], yaw: Math.PI / 2, want: Math.PI / 2, path: null, seg: 0, end: null, gone: false }; holder.position.copy(B(c2.x, c2.y, 0)); holder.rotation.y = c2.yaw; nav.person(c2.x, c2.y, 0.45, 3);
    LONG_IDS.forEach((id, i) => { const it = c.protoGroup(id); it.position.copy(B(2.48 + (i % 2) * 0.19, 2.3 + Math.floor(i / 2) * 0.21, 0.947)); scene.add(it); items2.push(it); });
    if (c.screen && c.screen.queue) c.screen.queue(LONG_IDS); }
  function c2Tick(dt) {
    if (!c2) return; c2.mixer.update(dt * S.people); if (c2.gone) return;
    if (c2.path) { let d = 0.8 * S.pace * dt;
      while (d > 0 && c2.path) { const [tx, ty] = c2.path[c2.seg], dx = tx - c2.x, dy = ty - c2.y, L = Math.hypot(dx, dy);
        if (L <= d) { c2.x = tx; c2.y = ty; d -= L; if (++c2.seg >= c2.path.length) { c2.path = null; const e = c2.end; c2.end = null; e && e(); } }
        else { c2.x += dx / L * d; c2.y += dy / L * d; c2.want = Math.atan2(dx, -dy); d = 0; } } }
    c2.yaw = c.turn(c2.yaw, c2.want, dt * 4); c2.holder.position.copy(B(c2.x, c2.y, 0)); c2.holder.rotation.y = c2.yaw;
    if (c2.path && c2.y < 1.9 && c2.y > -0.6) st.doorTo = 1; else if (c2.path && c2.y < -1.0 && !c2.shut) { c2.shut = true; if (F.step < 8) st.doorTo = 0; }
  }
  function c2Leaves() {
    nav.person(null, null, 0, 3); const from = nav.nearest(c2.x, c2.y, 1.5), to = nav.nearest(0.75, 1.0, 1), p = (from && to && nav.path(from, to)) || [];
    if (c2.clips.walk) { c2.clips.idle && c2.clips.idle.stop(); c2.clips.walk.play(); }
    c2.path = [...p, [0.75, 0.2], [0.8, -1.3], [3.2, -2.0], [7.5, -2.2]]; c2.seg = 0; c2.end = () => { c2.gone = true; c2.holder.visible = false; };
  }
  function cuGo(pts, end) { cu.path = pts; cu.seg = 0; cu.end = end; play(actors.customer, 'walk', 0.3); }
  function cuTick(dt) {
    const a = actors.customer; if (!a || cu.gone) return;
    if (cu.path) { let d = 0.8 * S.pace * dt;
      while (d > 0 && cu.path) { const [tx, ty] = cu.path[cu.seg], dx = tx - cu.x, dy = ty - cu.y, L = Math.hypot(dx, dy);
        if (L <= d) { cu.x = tx; cu.y = ty; d -= L; if (++cu.seg >= cu.path.length) { cu.path = null; play(a, 'idle', 0.4); const e = cu.end; cu.end = null; e && e(); } }
        else { cu.x += dx / L * d; cu.y += dy / L * d; cu.want = Math.atan2(dx, -dy); d = 0; } } }
    if (cu.want != null) cu.yaw = c.turn(cu.yaw, cu.want, dt * 4);
    a.holder.position.copy(B(cu.x, cu.y, 0)); a.holder.rotation.y = cu.yaw;
  }
  function customerToCounter() {
    if (GUESTS === 0) return;
    nav.person(null);                                              // 손님이 자리를 뜬다: 그 자리를 다시 지나갈 수 있다
    if (LONG && c2) { const from = nav.nearest(cu.x, cu.y, 1.5), to = nav.nearest(LINE2[0], LINE2[1], 1), p = (from && to && nav.path(from, to)) || [LINE2]; cuGo(p.length ? p : [LINE2], () => { cu.want = 0; }); return; }      // 줄이 긴 날: 앞 손님 뒤에 선다
    const from = nav.nearest(cu.x, cu.y, 1.5), to = nav.nearest(LINE1[0], LINE1[1], 1); const p = (from && to && nav.path(from, to)) || [LINE1];
    cuGo(p.length ? p : [LINE1], () => { cu.want = Math.PI / 2; cu.atCounter = true; items.forEach((it, i) => { it.visible = true; it.scale.setScalar(1); it.position.copy(B(2.5, 2.36 + i * 0.17, 0.947)); }); });      // 앞 손님의 물건: 계산대 화면 뒤가 아니라 손님 쪽 가장자리에 나란히(화면 너머로 겹쳐 보이면 무엇인지 알 수 없었다)
  }
  function customerLeaves() {
    const from = nav.nearest(cu.x, cu.y, 1.5), to = nav.nearest(0.75, 1.0, 1); const p = (from && to && nav.path(from, to)) || [];
    cu.atCounter = false; cuGo([...p, [0.75, 0.2], [0.8, -1.3], [3.2, -2.0], [7.5, -2.2]], () => { cu.gone = true; actors.customer.holder.visible = false; });
  }

  // ── 단계마다 「이 단계의 일」(누르기가 맞으면 이것을 부른다. 자동 확인도 이것을 부른다)
  function act() {
    if (F.busy || q.length || F.done || F.hold) return false;      // 줄 선 움직임이 있으면(같은 틀 안에서 두 번 불려도) 다시 시작하지 않는다: 집기가 두 번 줄 서면 다음 물건을 건너뛴다
    const s = F.step;
    if (s === 4 && choosing()) return at(cur.stand, 0.45) ? false : c.walkTo(cur.stand[0], cur.stand[1], cur.face);      // 고르는 것은 아이의 일이다: 대신 골라 주지 않는다
    if (s === 1) {            // 쪽지를 크게 보았다가 내린다
      // 쪽지가 곧 할 일 카드다: 카메라 앞으로 커지고(이름 · 말소리는 층이 맡는다), 3초 머문 뒤 또는 누르면 내려간다
      const card = !!g && g.card() !== 'off';
      then(() => { if (card) g.goal('show', noteUrl); }); tw(0.7, (k) => { N.zoom = k; }); q.push({ d: card ? (many() ? 6 : 3) : 2.4, t: 0, skip: true }); tw(0.7, (k) => { N.zoom = 1 - k; }, () => { if (card) g.goal('dock', noteUrl); });
      tw(0.6, (k) => { N.up = 1 - k; G.kid.reach = 1 - k; }, () => { note.visible = false; setStep(2); c.hint(true); });
      return true;
    }
    if (s === 2 && F.sub === 'basket') {      // 바구니를 든다(목록이 둘 · 셋일 때): 더미 앞으로 가서, 맨 위의 것을 왼손에
      if (!at(BSTAND, 0.4)) { F.pending = 2; return c.walkTo(BSTAND[0], BSTAND[1], BKT.face); }
      kid.want = BKT.face; G.kid.T.copy(BTOP);
      tw(0.7, (k) => { G.kid.reach = k; }, () => { BKT.take(); BK.at = 'free'; BK.mesh.visible = true; BK.mesh.position.copy(BTOP).add(V(0, -BKT.h, 0)); BK.mesh.rotation.y = 0; });
      { const p0 = V(), r0 = { v: 0 }; tw(0.9, (k) => { if (k < 0.02) { p0.copy(BK.mesh.position); r0.v = BK.mesh.rotation.y; } const to = handBasket(); BK.mesh.position.lerpVectors(p0, to.pos, k).add(V(0, Math.sin(k * Math.PI) * 0.18, 0)); BK.mesh.rotation.y = r0.v + (to.rot - r0.v) * k; G.kid.reach = 1 - k; }, () => { BK.at = 'hand'; G.kid.reach = 0; }); }
      wait(0.5); then(() => setStep(3));
      return true;
    }
    if (s === 2) return c.enter();
    if (s === 3) return c.walkTo(cur.stand[0], cur.stand[1], cur.face);
    if (s === 4 && F.sub === 'sold') return c.askSold ? !!c.askSold() : false;      // 자리가 비어 있다: 점원에게 묻는다(물어보기 단추 · 빈 자리 누르기 · 쉬운 누르기가 같은 길)
    if (s === 4 && F.sub === 'soldpick') return false;
    if (s === 4) {
      if (!at(cur.stand, 0.45)) { F.pending = 4; return c.walkTo(cur.stand[0], cur.stand[1], cur.face); }
      kid.want = cur.face; G.kid.T.copy(cur.at).add(V(0, Math.min(0.06, cur.def.size[2] / 2), 0));
      if (hasDoor()) tw(0.9, (k) => setDoor(Math.max(fdoor, k))); tw(0.7, (k) => { G.kid.reach = k; }, () => { takeOne(); M.at = 'free'; });
      { const p0 = V(); tw(0.6, (k) => { if (k < 0.02) p0.copy(milk.position); milk.position.lerpVectors(p0, heldAt(), k); }, () => { M.at = 'hand'; }); }
      then(() => { const a = VIEWS.after.pos; kid.want = Math.atan2(a[0] - kid.x, -(a[1] - kid.y)); });      // 집으면 「집은 뒤 화면」 쪽으로 돌아선다(든 것을 앞에 들고)
      tw(0.7, (k) => { G.kid.reach = 1 - k; G.kid.carry = k; }); tw(hasDoor() ? 0.9 : 0.3, (k) => setDoor(1 - k)); wait(1.2);
      if (many()) {      // 바구니에 담는다: 든 것이 바구니로 들어가고, 목록 카드의 그 그림이 바구니 그림 쪽으로 간다. 그다음 것을 찾으러 간다
        const p0 = V(), rec = { id: '', mesh: null, at: 'free', k: LST.got.length, i: LST.i };
        then(() => { rec.id = cur.id; rec.mesh = milk; rec.def = cur.def; LST.got.push(rec); M.at = 'basket'; p0.copy(milk.position); });
        tw(0.8, (k) => { rec.mesh.position.lerpVectors(p0, basketSlot(rec.k), k).add(V(0, Math.sin(k * Math.PI) * 0.1, 0)); G.kid.carry = 1 - k; }, () => { rec.at = 'basket'; if (c.itemKept) c.itemKept(rec.mesh); if (c.onGot) c.onGot(rec.i, rec.id); });
        wait(1.1); then(() => { LST.left = LST.left.filter((i) => i !== LST.i); if (LST.left.length) { useEntry(LST.left[0]); if (c.onNext) c.onNext(LST.i); setStep(3); } else { setStep(5); customerToCounter(); } });
      } else then(() => { setStep(5); customerToCounter(); });      // 든 모습을 한 박자 보여 준 뒤, 걸음 이름과 화면이 같이 다음으로 넘어간다
      return true;
    }
    if (s === 5) return c.walkTo(LINEK[0], LINEK[1], 0);
    if (s === 6) return false;                                         // 기다리는 단계는 누르지 않는다
    if (s === 7) {
      if (!at(CPAY, 0.45)) { F.pending = 7; return c.walkTo(CPAY[0], CPAY[1], Math.PI / 2); }
      if (many()) {      // 바구니를 계산대에 올린다(한 번). 점원이 하나씩 꺼내 찍는다: 찍을 때마다 「삑」, 계산대 화면에 그 물건의 그림이 한 줄씩 쌓인다
        kid.want = Math.PI / 2; G.kid.T.copy(BKC).add(V(0, 0.25, 0));
        { const p0 = V(), r0 = { v: 0 }; then(() => { BK.at = 'free'; p0.copy(BK.mesh.position); r0.v = BK.mesh.rotation.y; });
          tw(1.0, (k) => { G.kid.reach = Math.sin(k * Math.PI) * 0.85; BK.mesh.position.lerpVectors(p0, BKC, k).add(V(0, Math.sin(k * Math.PI) * 0.3, 0)); BK.mesh.rotation.y = r0.v + (BKROT - r0.v) * k; }, () => { BK.at = 'counter'; G.kid.reach = 0; }); }
        tw(0.6, (k) => { G.clerk.bow = Math.sin(k * Math.PI) * 0.45; }); then(() => { if (c.screen) c.screen.reset(true); }); wait(0.4);
        const SCN = B(2.84, 2.71, 1.24); let off = 0;
        LST.got.forEach((r, i) => { const a = V(), w = r.def.size[0] * 1.1, P = B(2.72, 2.6 - off - w / 2, 0.947); off += w + 0.04;
          then(() => { r.at = 'free'; a.copy(r.mesh.position); G.clerk.T.copy(SCN); });
          tw(0.8, (k) => { G.clerk.reach = k * 0.9; r.mesh.position.lerpVectors(a, SCN, k).add(V(0, Math.sin(k * Math.PI) * 0.12, 0)); });
          then(() => { if (c.beep) c.beep(); if (c.screen) c.screen.add(r.id); if (c.onScan) c.onScan(i, r.id); }); wait(0.9);
          tw(0.7, (k) => { r.mesh.position.lerpVectors(SCN, P, k); G.clerk.reach = 0.9 * (1 - k); }, () => { r.at = 'done'; }); wait(0.3); });
        // 빈 바구니는 점원이 계산대 아래로 치운다(나갈 때 빈 바구니가 계산대에 남아 있지 않게)
        { const p0 = V(); then(() => { p0.copy(BK.mesh.position); G.clerk.T.copy(p0); }); tw(0.7, (k) => { G.clerk.reach = Math.sin(k * Math.PI) * 0.7; BK.mesh.position.copy(p0).add(B(0.34 * k, 0, -0.5 * k * k)); BK.mesh.scale.setScalar(0.9 * (1 - 0.55 * k)); }, () => { BK.mesh.visible = false; BK.at = 'gone'; G.clerk.reach = 0; }); }
        then(startPay);
        return true;
      }
      kid.want = Math.PI / 2; G.kid.T.copy(CT).add(V(0, 0.1, 0));
      tw(0.7, (k) => { G.kid.reach = k; G.kid.carry = 1 - k; }, () => { M.at = 'free'; });
      { const p0 = V(); tw(0.5, (k) => { if (k < 0.02) p0.copy(milk.position); milk.position.lerpVectors(p0, CT, k); milk.rotation.y = 0; }); }
      tw(0.6, (k) => { G.kid.reach = 1 - k; G.clerk.bow = Math.sin(k * Math.PI) * 0.45; });
      // 점원이 찍는다(「삑」, 계산대 화면에 그 물건이 뜬다). 그다음에 낸다: 값은 내기 전에 보인다
      { const a = V().copy(CT), b = B(3.0, 2.62, 0.947); tw(0.9, (k) => { milk.position.lerpVectors(a, b, k); }, () => { if (c.beep) c.beep(); if (c.screen) { c.screen.reset(true); c.screen.add(cur.id); } }); wait(0.7); tw(0.9, (k) => { milk.position.lerpVectors(b, a, k); }); }
      then(startPay);
      return true;
    }
    if (s === 8 && (F.sub === 'payask' || F.sub === 'bag')) return false;      // 고르는 것은 아이의 일이다(고르기 판)
    if (s === 8 && (F.sub === 'cash' || F.sub === 'cash2')) {      // 돈을 낸다. 그냥 내기: 든 돈을 한 번에. 넉넉히 내기: 천 원 한 장을 접시에 올린다(합과 같거나 넘으면 점원이 받는다)
      if (!PY.hand.length) return false;
      then(() => G.kid.T.copy(TRAYP).add(V(0, 0.08, 0)));
      const n = F.sub === 'cash' ? PY.hand.length : 1;
      const going = PY.hand.slice(PY.hand.length - n).reverse();
      for (let j = 0; j < n; j++) { const bl = going[j], i = PY.placed + j, p0 = V(), q0 = new THREE.Quaternion(), to = tray.localToWorld(tray.userData.slot(i, PY.slotN).clone()); 
        then(() => { const at = PY.hand.indexOf(bl); if (at >= 0) PY.hand.splice(at, 1); p0.copy(bl.position); q0.copy(bl.quaternion); PY.fly = true; if (g && g.bubbleOff) g.bubbleOff('adult'); });      /* 한 장을 올리는 순간 앞의 말(「조금 더 주세요」 「천 원, 한 장 더」)은 거둔다 */
        tw(n > 1 ? 0.32 : 0.6, (k) => { bl.position.lerpVectors(p0, to, k).add(V(0, Math.sin(k * Math.PI) * 0.07, 0)); bl.quaternion.slerpQuaternions(q0, IDQ, k); bl.scale.setScalar(FAN + (BS() - FAN) * k); G.kid.reach = Math.max(G.kid.reach * 0.9, Math.sin(k * Math.PI) * 0.75); },
          () => { bl.userData.at = 'tray'; bl.position.copy(to); bl.quaternion.copy(IDQ); bl.scale.setScalar(BS()); bl.userData.face.emissiveIntensity = 0.05; PY.onTray.push(bl); PY.placed++; if (c.onBill) c.onBill(PY.placed, PY.total); }); }
      then(() => { PY.fly = false; if (PY.hand.length) G.kid.T.copy(HOLD); else G.kid.reach = 0; if (enough(PY.placed, PY.total)) clerkTakes(); });      /* 남은 돈은 손에 든 채로 있다(손을 내리면 돈만 허공에 남는다) */
      return true;
    }
    if (s === 8 && F.sub === 'change') {      // 거스름돈과 영수증을 받는다: 내민 것이 아이 손으로 들어간다
      const things = [PY.receipt, ...PY.coins], from = things.map((o) => o.position.clone()), s0 = things.map((o) => o.scale.x); PY.cAt = 'take'; G.kid.T.copy(PY.how === 'card' && !TOP ? PY.receipt.position : TRAYP).add(V(0, PY.how === 'card' && !TOP ? 0.02 : 0.1, 0));
      tw(0.5, (k) => { G.kid.reach = k * 0.8; });
      tw(0.7, (k) => { const h = handOf(actors.kid); things.forEach((o, i) => { o.position.lerpVectors(from[i], h, k); o.scale.setScalar(s0[i] * (1 - k * 0.9)); }); G.kid.reach = 0.8 * (1 - k); G.kid.carry = 0.5 * (1 - k); }, () => { for (const o of things) o.visible = false; if (PY.how !== 'card') { PY.paid = true; if (c.onPaid) c.onPaid({ pay: PY.how, bills: PY.placed, total: PY.total, change: changeOf(PY.total, PY.placed) }); } });
      then(() => { if (PY.how === 'card' && !TOP && !at(CPAY, 0.3)) { F.sub = 'cardback'; F.cbT = 0; if (!c.walkTo(CPAY[0], CPAY[1], Math.PI / 2)) afterPay(); } else afterPay(); });
      return true;
    }
    if (s === 8 && F.sub === 'card') {      // 카드를 건넨다 → 점원이 찍는다 → 우유와 카드가 돌아온다
      // 불이 켜진 카드 단말기 앞으로 한 걸음 옮겨 서서, 손에 든 카드를 단말기에 댄다 → 「삑」 → 카드는 손에 든 채 제자리로 돌아온다 → 점원이 영수증을 내민다
      if (!at(CARDP, 0.3) && !PY.cardHere) { F.pending = 8; if (c.walkTo(CARDP[0], CARDP[1], Math.PI / 2)) return true; F.pending = null; PY.cardHere = true; }
      kid.want = Math.PI / 2; then(() => G.kid.T.copy(PADP).add(V(0, 0.05, 0)));
      tw(0.7, (k) => { G.kid.reach = 0.6 + 0.4 * k; G.kid.carry = 0.85 * (1 - k); }, () => { K.at = 'free'; });
      { const p0 = V(), q0 = new THREE.Quaternion(), s0 = { v: 1 }; tw(0.5, (k) => { if (k < 0.02) { p0.copy(card.position); q0.copy(card.quaternion); s0.v = card.scale.x; } card.position.lerpVectors(p0, PADP, k); card.quaternion.slerpQuaternions(q0, IDQ, k); card.scale.setScalar(s0.v + (1.25 - s0.v) * k); }); }
      then(() => { if (c.beep) c.beep(); PY.paid = true; if (c.onPaid) c.onPaid({ pay: 'card', total: PY.total }); }); wait(1.0);
      tw(0.6, (k) => { G.kid.reach = 1 - k; G.kid.carry = 0.85 * k; if (k > 0.3) K.at = 'hand'; });
      wait(0.3); then(() => { if (!TOP) { F.sub = 'cardrc'; giveReceipt(); return; } F.sub = 'cardback'; if (!c.walkTo(CPAY[0], CPAY[1], Math.PI / 2)) kid.want = Math.PI / 2; });      // 손질 4: 카드 기계 앞에 선 채 영수증을 받고, 그 뒤에 제자리로 돌아간다(화면이 한 자리에 있다)
      return true;
    }
    if (s === 8 && F.sub === 'take' && many() && PY.bagged) {      // 봉투를 받는다: 산 것이 든 봉투를 오른손에 들고 나간다
      G.kid.T.copy(PY.bag.position).add(V(0, 0.3, 0));
      tw(0.7, (k) => { G.kid.reach = k; }, () => { card.visible = false; K.at = 'none'; PY.bagAt = 'free'; });
      { const p0 = V(); then(() => p0.copy(PY.bag.position)); tw(0.6, (k) => { PY.bag.position.lerpVectors(p0, bagHang(), k).add(V(0, Math.sin(k * Math.PI) * 0.12, 0)); G.kid.reach = 1 - k; }, () => { PY.bagAt = 'hand'; G.kid.reach = 0; }); }
      wait(0.3); then(() => setStep(8, 'bye'));
      return true;
    }
    if (s === 8 && F.sub === 'take' && many()) {      // 산 것들과 카드를 받는다: 계산대 위에 놓인 것들을 품에 안는다(바구니는 가게에 두고 간다)
      G.kid.T.copy(LST.got[Math.floor(LST.got.length / 2)].mesh.position).add(V(0, 0.1, 0));
      tw(0.7, (k) => { G.kid.reach = k; }, () => { card.visible = false; K.at = 'none'; });
      LST.got.forEach((r, i) => { const p0 = V(); tw(0.45, (k) => { if (k < 0.02) { p0.copy(r.mesh.position); r.at = 'free'; } r.mesh.position.lerpVectors(p0, armSlot(i), k); }, () => { r.at = 'arms'; }); });
      tw(0.7, (k) => { G.kid.reach = 1 - k; G.kid.carry = k; }, () => setStep(8, 'bye'));
      return true;
    }
    if (s === 8 && F.sub === 'take') {      // 우유와 카드를 받는다
      G.kid.T.copy(CT).add(V(0, 0.1, 0));
      tw(0.7, (k) => { G.kid.reach = k; }, () => { card.visible = false; K.at = 'none'; });
      { const p0 = V(); tw(0.5, (k) => { if (k < 0.02) p0.copy(milk.position); milk.position.lerpVectors(p0, heldAt(), k); }, () => { M.at = 'hand'; }); }
      tw(0.7, (k) => { G.kid.reach = 1 - k; G.kid.carry = k; }, () => setStep(8, 'bye'));
      return true;
    }
    if (s === 8 && F.sub === 'bye') {       // 인사하고 문으로 나간다
      then(() => { if (g) { g.bubble('kid', '감사합니다', headOf(actors.kid, KID_H)); } });
      tw(1.5, (k) => { G.kid.bow = Math.sin(k * Math.PI); G.clerk.wave = Math.sin(Math.min(1, k * 1.2) * Math.PI); });
      if (g) { wait(Math.max(0, span('감사합니다') - 1.2)); then(() => g.bubble('kid', '안녕히 계세요', headOf(actors.kid, KID_H))); }
      tw(0.9, (k) => { G.clerk.wave = Math.max(G.clerk.wave, Math.sin(k * Math.PI) * 0.9); }, () => { G.clerk.wave = 0; });
      if (g) wait(Math.max(0, span('안녕히 계세요') - 0.6));      // 인사말이 끝난 뒤에 돌아선다(점원이 같이 보이는 화면에서 인사한다)
      then(() => { if (g && g.bubbleOff) g.bubbleOff('kid'); F.sub = 'leave'; c.walkTo(DOORIN[0], DOORIN[1], 0); });
      return true;
    }
    return false;
  }

  // ── 내기의 차례들(설계 7장)
  // 다 찍었다: 합을 세고(값 보이기면 계산대 화면에 크게), 내는 것을 정한다. 「아이가 고름」이면 고르기 판(카드 그림 · 돈 그림)이 뜬다
  function startPay() {
    PY.total = (c.pay && c.pay.sum) || (many() ? LST.got.reduce((a, r) => a + (r.def.price || 0), 0) : cur.def.price || 0); PY.need = billsFor(PY.total); PY.slotN = PY.need;
    if (c.screen && PY.price) c.screen.pay(PY.total);
    const ask = PY.mode === 'ask' || PY.mode === 'ask2';
    if (ask && c.onPayAsk) { setStep(8, 'payask'); c.onPayAsk(); } else beginPay(ask ? 'card' : PY.mode);
  }
  function beginPay(how) {
    if (how !== 'card' && !tray) how = 'card'; if (how === 'cash2' && !canMore(PY.total)) how = 'cash';      // 천 원이 아홉 장 넘게 드는 합은 그냥 내기로
    PY.how = how;
    if (how === 'card') { then(() => { K.at = 'hand'; card.visible = true; }); tw(0.6, (k) => { G.kid.carry = k * 0.85; }, () => setStep(8, 'card')); return; }
    then(() => { const n = how === 'cash2' ? handBills(PY.total) : PY.need; for (let i = 0; i < n; i++) { const bl = makeBill(); bl.userData.at = 'hand'; bl.position.copy(handOf(actors.kid)); scene.add(bl); PY.hand.push(bl); } tray.userData.setSlots(PY.slotN); if (c.screen) c.screen.pay(PY.total); });
    tw(0.8, (k) => { PY.show = k; G.kid.carry = k * 0.5; }, () => setStep(8, how));
  }
  // 고르기 판에서 골랐다: 'card' 또는 'cash'(돈. 맞춘 값이 ask2 면 넉넉히 내기)
  function payWith(id) { if (!(F.step === 8 && F.sub === 'payask')) return false; F.sub = 'paying'; beginPay(id === 'card' ? 'card' : PY.mode === 'ask2' ? 'cash2' : 'cash'); return true; }
  // 점원이 접시의 돈을 받는다 → 거스름돈(동전)과 영수증을 접시에 놓고 내민다
  const TILL = B(3.1, 2.55, 1.0), PADP = B(2.67, 1.975, 1.012), CARDP = [2.2, 2.05], LONG_ON = () => LONG && F.step <= 6;
  // 카드로 낸 뒤: 점원이 영수증을 내민다(돈으로 낸 날과 같은 길. 동전은 없다)
  function giveReceipt() {
    then(() => { const rows = (many() ? LST.got.map((r) => r.def) : [cur.def]).map((d) => ({ w: d.w, price: d.price })); PY.receipt = makeReceipt(c.shop, rows, PY.total, PY.price); PY.coins = []; PY.cAt = 'give'; PY.receipt.position.copy(TILL); scene.add(PY.receipt); G.clerk.T.copy(TRAYP).add(V(0, 0.05, 0)); });
    { const from = V().copy(TILL); tw(0.8, (k) => { PY.receipt.position.lerpVectors(from, changeAt(0), k).add(V(0, Math.sin(k * Math.PI) * 0.06, 0)); G.clerk.reach = 0.9 * Math.sin(k * Math.PI); }, () => { PY.cAt = 'tray'; G.clerk.reach = 0; }); }
    then(() => { card.visible = false; K.at = 'none'; G.kid.carry = 0; setStep(8, 'change'); });
  }
  function clerkTakes() {
    const bills = PY.onTray.slice(), from = bills.map(() => V()), rest = PY.hand.slice();
    then(() => { G.clerk.T.copy(TRAYP).add(V(0, 0.05, 0)); if (c.onEnough) c.onEnough(PY.placed); });
    tw(0.6, (k) => { G.clerk.reach = k * 0.9; G.clerk.bow = Math.sin(k * Math.PI) * 0.3; });
    then(() => bills.forEach((bl, i) => from[i].copy(bl.position)));
    tw(0.7, (k) => { bills.forEach((bl, i) => { bl.position.lerpVectors(from[i], TILL, k); bl.scale.setScalar(BS() * (1 - 0.7 * k)); }); G.clerk.reach = 0.9 * (1 - k * 0.5); PY.show = Math.min(PY.show, 1 - k); }, () => { for (const bl of [...bills, ...rest]) bl.visible = false; PY.hand.length = 0; PY.show = 0; });
    tw(0.6, (k) => { G.kid.reach = Math.min(G.kid.reach, 0.6 * (1 - k)); });
    then(() => { const chg = changeOf(PY.total, PY.placed), rows = (many() ? LST.got.map((r) => r.def) : [cur.def]).map((d) => ({ w: d.w, price: d.price }));
      PY.receipt = makeReceipt(c.shop, rows, PY.total, PY.price, PY.placed * 1000); PY.coins = coinsOf(chg).map((v) => makeCoin(v)); PY.cAt = 'give';
      for (const o of [PY.receipt, ...PY.coins]) { o.position.copy(TILL); scene.add(o); } });
    { const from = V().copy(TILL); tw(0.8, (k) => { [PY.receipt, ...PY.coins].forEach((o, i) => { o.position.lerpVectors(from, changeAt(i), k).add(V(0, Math.sin(k * Math.PI) * 0.06, 0)); }); G.clerk.reach = 0.45 + 0.45 * Math.sin(k * Math.PI); }, () => { PY.cAt = 'tray'; }); }
    tw(0.5, (k) => { G.clerk.reach = 0.45 * (1 - k); }, () => setStep(8, 'change'));
  }
  // 거스름돈과 영수증이 접시 위에 놓이는 자리(i = 0 영수증, 그 뒤 동전들)
  const trayAt = (v) => (PY.how === 'card' && !TOP ? v.add(B(2.5, 2.32, 0.947)) : tray ? tray.localToWorld(v) : v.add(many() ? B(2.5, 2.88, 0.947) : B(2.46, 2.68, 0.947)));      // 카드로 낸 날에는 접시가 없다: 계산대 위 그 자리에
  const changeAt = (i) => (i === 0 ? trayAt(V(-0.07, 0.007, 0)) : trayAt(V(0.0 + ((i - 1) % 3) * 0.034, 0.006, -0.03 + Math.floor((i - 1) / 3) * 0.036)));
  // 내민 것: 접시 위에서 조금 커진다(화면 앞으로 띄우지 않는다. 계산대 위의 산 것을 가리지 않는다). 영수증은 왼쪽에 비스듬히 서고, 동전은 그 오른쪽에 나란히 눕는다
  const leanQ = new THREE.Quaternion();
  // 영수증은 접시에 기대어 낮게 눕는다(종이가 허공에 서 있지 않게). 동전은 크게, 사이를 띄워 무엇인지 보이게
  const leanC = new THREE.Quaternion();
  const changeUp = (i, n) => (i === 0 ? { pos: trayAt(V(n > 1 ? -0.11 : 0, 0.034, 0.02)), quat: leanQ.copy(IDQ).slerp(upQuat(0), tray ? 0.36 : 0.14), k: 1.7 } : { pos: trayAt(V(0.0 + ((i - 1) % 3) * 0.1, 0.06, -0.055 + Math.floor((i - 1) / 3) * 0.105)), quat: leanC.copy(IDQ).slerp(upQuat(0), 0.55), k: 4.0 });      /* 동전은 화면 쪽으로 세워 든다(낮은 눈높이에서 눕혀 두면 얇은 금만 보인다) */
  // 내고 난 뒤: 봉투를 물어볼 날이면(목록이 둘 · 셋) 점원이 묻고 고르기 판이 뜬다. 아니면 산 것을 받는다
  function afterPay() {
    if (PY.bagAsk && many() && c.onBagAsk && g) { setStep(8, 'bag'); g.bubble('adult', PAY_SAY.bagAsk, headOf(actors.clerk, 1.74)); wait(span(PAY_SAY.bagAsk) + 0.3); then(() => c.onBagAsk()); }
    else setStep(8, 'take');
  }
  // 고르기 판에서 골랐다: 봉투에 담기(점원이 봉투를 꺼내 산 것을 담는다) / 그냥 들고 가기
  const BAGP = B(2.62, 2.4, 0.947), BAGK = 0.92;
  function bagWith(yes) {
    if (!(F.step === 8 && F.sub === 'bag')) return false; F.sub = 'bagging';
    if (!yes) { then(() => setStep(8, 'take')); return true; }
    const bag = (PY.bag = makeBag(c.shop)), n = LST.got.length; bag.position.copy(BAGP); bag.rotation.y = -0.6; /* 넓은 쪽(가게 이름)이 아이 쪽 화면을 본다 */ bag.scale.setScalar(0.01); scene.add(bag); PY.bagAt = 'counter';
    // 점원이 몸을 숙여 봉투를 벌리고, 물건을 하나씩 손으로 집어 봉투에 넣는다(물건이 점원의 손을 거쳐 간다). 가장 넓은 것이 가운데 칸에 들어가 봉투 밖으로 삐져나오지 않는다
    const wide = LST.got.map((r, i) => i).sort((a, b) => LST.got[b].def.size[0] - LST.got[a].def.size[0]), order = n === 3 ? [wide[1], wide[0], wide[2]] : wide, slotOf = {}; order.forEach((gi, k) => { slotOf[gi] = k; });
    then(() => { G.clerk.T.copy(BAGP).add(V(0, 0.3, 0)); }); tw(0.6, (k) => { bag.scale.setScalar(Math.max(0.01, k * BAGK)); G.clerk.reach = k * 0.95; G.clerk.bow = k * 0.55; });
    LST.got.forEach((r, i) => { const p0 = V(), mid = V(); then(() => { p0.copy(r.mesh.position); r.at = 'free'; G.clerk.T.copy(p0).add(V(0, 0.12, 0)); });
      // 물건은 공중에 뜨지 않는다: 계산대 위를 미끄러져 봉투 옆까지 간 다음, 봉투 테두리를 살짝 넘어 안으로 들어간다(점원의 손이 그 물건을 따라간다)
      tw(0.55, (k) => { mid.copy(p0).sub(BAGP).setY(0); const L = mid.length() || 1; mid.multiplyScalar(Math.min(L, 0.24) / L).add(BAGP).setY(p0.y); r.mesh.position.lerpVectors(p0, mid, k * k * (3 - 2 * k)); r.mesh.scale.setScalar(1 - 0.15 * k); G.clerk.T.copy(r.mesh.position).add(V(0, 0.12, 0)); });
      then(() => { p0.copy(r.mesh.position); });
      tw(0.4, (k) => { bag.updateMatrixWorld(true); r.mesh.position.lerpVectors(p0, bag.localToWorld(bag.userData.slot(slotOf[i], n, r.def.size[2] * 0.85).clone()), k).add(V(0, Math.sin(k * Math.PI) * 0.2, 0)); G.clerk.T.copy(r.mesh.position).add(V(0, 0.1, 0)); }, () => { r.at = 'bag'; r.k = slotOf[i]; }); });
    tw(0.5, (k) => { G.clerk.reach = 0.95 * (1 - k); G.clerk.bow = 0.55 * (1 - k); }, () => { PY.bagged = true; setStep(8, 'take'); });
    return true;
  }
  const bagHang = () => { const h = handOf(actors.kid); return h.add(V(0, -PY.bag.userData.grip, 0)); };
  // 고르기 판과 끝 화면에 쓰는 그림: 카드 · 연습용 돈(천 원 석 장) · 봉투(산 것이 든) · 손에 든 것. 장면과 같은 물건을 같은 빛에서 찍는다
  function payPics() {
    const out = {}; if (!c.shootObj) return out;
    { const k = card.clone(); k.visible = true; k.position.set(0, 0.004, 0); k.rotation.set(0, 0, 0); k.scale.setScalar(1); out.card = c.shootObj(k, { span: 0.12, tall: 0.09, el: 0.95, turn: 0.35 }); }
    { const grp = new THREE.Group(); for (let i = 0; i < 3; i++) { const bl = makeBill(); bl.position.set((i - 1) * 0.022, 0.003 + i * 0.002, (i - 1) * 0.03); bl.rotation.y = (i - 1) * -0.16; grp.add(bl); } out.cash = c.shootObj(grp, { span: 0.24, tall: 0.17, el: 0.95, turn: 0.2 }); }
    { const bl = makeBill(); bl.position.y = 0.003; out.bill = c.shootObj(bl, { w: 640, h: 360, span: 0.17, tall: 0.085, el: 1.25, turn: 0.12 }); }
    { const grp = new THREE.Group(); [500, 100].forEach((v, i) => { const co = makeCoin(v); co.position.set((i - 0.5) * 0.04, 0.001, 0); grp.add(co); }); out.coins = c.shootObj(grp, { w: 640, h: 360, span: 0.1, tall: 0.05, el: 1.2 }); }
    const ids = (LST.got.length ? LST.got.map((r) => r.id) : LST.ids.filter((k) => !k.startsWith('g:'))).slice(0, 3);
    if (ids.length > 1) {
      { const bag = makeBag(c.shop); ids.forEach((id, i) => { const d = itemOf(id), it = c.protoGroup(d.proto); it.position.copy(bag.userData.slot(i, ids.length, d.size[2])); bag.add(it); }); out.bagYes = c.shootObj(bag, { span: 0.42, tall: 0.42, el: 0.3, cy: 0.17, turn: -0.45 }); }
      { const grp = new THREE.Group(); let x = 0; const ws = ids.map((id) => itemOf(id).size[0]), tot = ws.reduce((a, b2) => a + b2, 0) + 0.04 * (ids.length - 1); x = -tot / 2; ids.forEach((id, i) => { const it = c.protoGroup(itemOf(id).proto); it.position.set(x + ws[i] / 2, 0, 0); x += ws[i] + 0.04; grp.add(it); }); out.bagNo = c.shootObj(grp, { span: Math.max(0.42, tot + 0.08), tall: 0.42, el: 0.3, cy: 0.12, turn: -0.3 }); }
    }
    return out;
  }
  // 묶음 그림(tools/shot_items.mjs): 고를 것들을 나란히 비스듬히, 돈으로 내는 묶음은 그 앞에 연습용 돈 석 장
  function bundlePic(ids, cash) {
    const grp = new THREE.Group(), ws = ids.map((id) => itemOf(id).size[0]), tot = ws.reduce((a, b2) => a + b2, 0) + 0.05 * (ids.length - 1); let x = -tot / 2, tall = 0;
    ids.forEach((id, i) => { const d = itemOf(id), it = c.protoGroup(d.proto); it.position.set(x + ws[i] / 2, 0, cash ? -0.06 : 0); it.rotation.y = -0.5; x += ws[i] + 0.05; tall = Math.max(tall, d.size[2]); grp.add(it); });
    if (cash) for (let i = 0; i < 3; i++) { const bl = makeBill(); bl.position.set((i - 1) * 0.05, 0.003 + i * 0.002, 0.07 + (i - 1) * 0.012); bl.rotation.y = (i - 1) * -0.2; grp.add(bl); }
    return c.shootObj(grp, { w: 480, h: 360, span: tot + 0.1, tall: tall + (cash ? 0.14 : 0.06), el: cash ? 0.6 : 0.36, cy: tall * 0.42 });
  }
  // 화면에서 차지하는 네모(−1~1): 누를 것 둘레의 주황 테와, 그것을 눌렀는지를 같은 네모로 본다
  const bp = V();
  function rectOf(objs, pad = 0.02) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const o of objs) { if (!o || !o.visible) continue; o.updateMatrixWorld(true); o.traverse((m) => { if (!m.isMesh || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox;
      for (const xx of [bb.min.x, bb.max.x]) for (const yy of [bb.min.y, bb.max.y]) for (const zz of [bb.min.z, bb.max.z]) { bp.set(xx, yy, zz).applyMatrix4(m.matrixWorld).project(camera); if (bp.z > 1) continue; x0 = Math.min(x0, bp.x); x1 = Math.max(x1, bp.x); y0 = Math.min(y0, bp.y); y1 = Math.max(y1, bp.y); } }); }
    return x1 > x0 ? { x0: x0 - pad, x1: x1 + pad, y0: y0 - pad * 1.6, y1: y1 + pad * 1.6, kind: 'mark', lit: false } : null; }
  const inRect = (r, nx, ny) => !!r && nx > r.x0 && nx < r.x1 && ny > r.y0 && ny < r.y1;
  // 지금 누를 것(낼 것 · 받을 것): 손에 든 카드 · 손안의 돈 · 내민 거스름돈과 영수증 · 받을 물건(봉투). 장면이 움직이는 동안에는 없다
  function payMark() {
    if (F.busy || q.length || kid.path || out || F.done || F.step !== 8) return null;
    const up = (r) => { if (r && HP.level >= 1) { r.kind = 'peek'; r.lit = true; } return r; };      // 도움 1(밝힘): 테가 굵고 밝아진다
    if (F.sub === 'card') return K.at === 'hand' && PY.card > 0.9 ? up(rectOf([card])) : null;
    if (F.sub === 'cash' || F.sub === 'cash2') return PY.show > 0.9 ? up(rectOf(PY.hand)) : null;
    if (F.sub === 'change') return PY.cshow > 0.9 ? up(rectOf([PY.receipt, ...PY.coins])) : null;
    if (F.sub === 'take') return rectOf(many() ? (PY.bagged ? [PY.bag] : LST.got.map((r) => r.mesh)) : [milk], 0.03);
    return null;
  }
  // 계산대 위의 주황 고리: 올려놓을 자리(바닥 고리와 같은 빛깔 · 같은 테)
  const ctRing = (() => { const grp = new THREE.Group(), mk = (a, b2, col) => { const m = new THREE.Mesh(new THREE.RingGeometry(a, b2, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; m.raycast = () => {}; grp.add(m); return m.material; };
    const mats = [mk(0.078, 0.112, 0xf06400), mk(0.112, 0.124, 0x3a2606), mk(0.066, 0.078, 0x3a2606)]; grp.userData.mats = mats; grp.visible = false; scene.add(grp); return grp; })();
  function payTick(dt) {
    const s8 = F.step === 8, idle = !F.busy && !q.length;
    // 카드: 낼 차례에는 손에 든 카드가 화면 앞으로 크게 온다
    PY.card += ((s8 && F.sub === 'card' && idle && K.at === 'hand' ? 1 : 0) - PY.card) * Math.min(1, dt * 4);
    if (K.at === 'hand' && PY.card > 0.002) { const e = ease(PY.card), h = handOf(actors.kid); camera.getWorldDirection(camD); camU.setFromMatrixColumn(camera.matrixWorld, 1); card.position.lerp(h.addScaledVector(camU, 0.075).addScaledVector(camD, -0.03), e); card.quaternion.slerp(upQuat(-0.1), e); card.scale.setScalar(1 + e * (TOP ? 1.3 : 0.45)); G.kid.T.copy(TOP ? HOLD : HOLDC); if (!F.busy) G.kid.reach += (0.6 * e - G.kid.reach) * Math.min(1, dt * 4); } else if (K.at !== 'free') card.scale.setScalar(1);      // 카드는 손에 들어 보인다(화면 앞으로 띄우지 않는다)
    // 손안의 돈: 부채꼴. 도움 1(밝힘)에서는 다음에 낼 한 장이 밝아진다
    if (PY.hand.length) { const h = handOf(actors.kid), e = ease(PY.show), m = PY.hand.length, lit = s8 && HP.level >= 1 && (F.sub === 'cash2' || F.sub === 'cash');
      if (s8 && !PY.fly && (F.sub === 'cash' || F.sub === 'cash2')) { G.kid.T.copy(HOLD); G.kid.reach += (0.6 - G.kid.reach) * Math.min(1, dt * 4); }      // 돈을 든 손을 앞으로 들어 보인다
      PY.hand.forEach((bl, j) => { const to = fanPose(j, m); bl.position.lerpVectors(h, to.pos, e); bl.quaternion.copy(IDQ).slerp(to.quat, e); bl.scale.setScalar(FAN * (0.4 + 0.6 * e)); const f = bl.userData.face, want = lit && (F.sub === 'cash' || j === m - 1) ? 0.5 : 0.05; f.emissiveIntensity += (want - f.emissiveIntensity) * Math.min(1, dt * 3); }); }
    // 접시의 자리(옅은 테두리): 도움 2(자리와 짧은 말)에서만 보인다
    if (tray) { const m = tray.userData.lineM, on = s8 && F.sub === 'cash2' && HP.level >= 2, want = on ? 0.95 : 0; m.opacity += (want - m.opacity) * Math.min(1, dt * 2.5); const nm = tray.userData.nextM; nm.opacity += (want - nm.opacity) * Math.min(1, dt * 2.5); if (on && PY.nextAt !== PY.placed) { PY.nextAt = PY.placed; tray.userData.setNext(PY.placed, PY.slotN); } }      // 다음에 올릴 자리 하나는 굵은 주황 테로
    // 넉넉히 내기: 모자란 채 6초면 점원이 말한다 「조금 더 주세요」(올린 장수마다 한 번)
    if (s8 && F.sub === 'cash2' && idle && PY.placed > 0 && F.idle > 6 && PY.said !== PY.placed && g) { PY.said = PY.placed; g.bubble('adult', PAY_SAY.short, headOf(actors.clerk, 1.74)); }
    // 거스름돈과 영수증: 받을 차례에는 화면 앞으로 내민다. 「잠깐만요」 하고 다시 내밀 때는 한 번 물러났다 온다
    PY.heyT = Math.max(0, PY.heyT - dt); PY.dip = Math.max(0, PY.dip - dt * 1.6);
    // 돈으로 내는 동안에는 계산대 화면이 아이 쪽 화면을 보고 조금 커진다(내야 할 합이 접시 옆에서 읽히게. 값 보이기를 켠 날)
    if (c.screen && c.screen.mesh && PY.price && !LONG_ON()) { const on = s8 && PY.how && PY.how !== 'card' && !PY.paid && (F.sub === 'cash' || F.sub === 'cash2' || (F.busy && F.sub !== 'change')) ? 1 : 0; PY.scr = (PY.scr || 0) + (on - (PY.scr || 0)) * Math.min(1, dt * 2.5); c.screen.mesh.rotation.y = 0.35 * PY.scr; c.screen.mesh.position.x = (PY.scrX ??= c.screen.mesh.position.x) - 0.085 * PY.scr; }      // 돌린 만큼 앞으로 뺀다(뒤의 손님 쪽 작은 화면이 뚫고 나오지 않게)
    if (PY.receipt && PY.cAt === 'tray') { PY.cshow += ((s8 && F.sub === 'change' && idle ? 1 : 0) - PY.cshow) * Math.min(1, dt * 3.5); const e = ease(Math.max(0, PY.cshow - Math.sin(PY.dip * Math.PI) * 0.45)), all = [PY.receipt, ...PY.coins];
      if (PY.how !== 'card' && s8 && F.sub === 'change') { G.clerk.T.copy(TRAYP).add(V(0, 0.09, 0)); G.clerk.reach += (0.75 * e - G.clerk.reach) * Math.min(1, dt * 4); }      /* 점원이 접시 위로 손을 내밀고 있다: 거스름돈을 건네는 모습 */
      all.forEach((o, i) => { const up = changeUp(i, all.length); o.position.lerpVectors(changeAt(i), up.pos, e); o.quaternion.copy(IDQ).slerp(up.quat, e); o.scale.setScalar(1 + (up.k - 1) * e); }); }
    // 계산대의 고리: 올려놓을 차례에 올려놓을 자리에
    { const on = F.step === 7 && idle && !kid.path && at(CPAY, 0.45) ? 1 : 0, mats = ctRing.userData.mats, o = mats[0].opacity + (on * 0.95 - mats[0].opacity) * Math.min(1, dt * 3); for (const m of mats) m.opacity = o; ctRing.visible = o > 0.02; if (on) { ctRing.position.copy(many() ? BKC : CT).add(V(0, 0.004, 0)); ctRing.scale.setScalar(many() ? 1.6 : 1); } }
    // 봉투: 손에 들면 오른손에 매달린다. 담은 것은 봉투 안의 제 칸에
    if (PY.bag) { if (PY.bagAt === 'hand') { PY.bag.position.copy(bagHang()); PY.bag.rotation.y = actors.kid.holder.rotation.y + Math.PI / 2; } PY.bag.updateMatrixWorld(true); const n = LST.got.length; for (const r of LST.got) if (r.at === 'bag') { r.mesh.position.copy(PY.bag.localToWorld(PY.bag.userData.slot(r.k, n, r.def.size[2] * 0.85).clone())); r.mesh.rotation.y = PY.bag.rotation.y; } }
  }
  // 「잠깐만요」: 거스름돈을 받지 않고 다른 곳(문 · 물건)을 눌렀다. 점원이 한 번 더 내민다
  function hey() { if (PY.heyT > 0 || !g) return; PY.heyT = 4; PY.dip = 1; g.bubble('adult', PAY_SAY.hey, headOf(actors.clerk, 1.74)); G.clerk.T.copy(TRAYP).add(V(0, 0.1, 0)); tw(0.5, (k) => { G.clerk.reach = Math.sin(k * Math.PI) * 0.8; }); F.idle = Math.max(F.idle, WAIT); if (c.onHey) c.onHey(); }

  // 나가기: 문이 열리고, 걸어 나가고, 카메라가 가게 앞 자리로 돌아간다
  let out = null;
  function startOut() {
    st.doorTo = 1; out = { k: 0, wait: true, from: [kid.x, kid.y], c0: cam.pos.clone(), l0: cam.look.clone() };
  }
  function outTick(dt) {
    if (out.wait) { if (st.door > 0.8) { out.wait = false; st.phase = 'out'; play(actors.kid, 'walk', 0.25); } return; }
    const END = [-0.75, -1.75]; const dist = Math.hypot(END[0] - out.from[0], END[1] - out.from[1]); out.k = Math.min(1, out.k + dt * 0.82 * S.pace / dist);
    const x = out.from[0] + (END[0] - out.from[0]) * out.k, y = out.from[1] + (END[1] - out.from[1]) * out.k, e = ease(out.k), u = 1 - e;
    kid.x = x; kid.y = y; kid.yaw = c.turn(kid.yaw, out.k < 1 ? Math.atan2(END[0] - out.from[0], -(END[1] - out.from[1])) : -0.55, dt * 3);
    actors.kid.holder.position.copy(B(x, y, 0)); actors.kid.holder.rotation.y = kid.yaw;
    if (!TOP) { if (out.k < 0.5) { cam.pos.copy(out.c0); cam.look.copy(out.l0); } else { cam.pos.copy(c.camA); cam.look.copy(c.lookA); } }      // 문을 나서는 것을 등 뒤에서 보다가, 밖에 나오면 가게 앞 화면으로 한 번에 바꾼다(문을 지나며 미끄러지면 가게 안을 되돌아보는 화면이 낀다)
    else cam.pos.set(0, 0, 0).addScaledVector(out.c0, u * u).addScaledVector(c.camC, 2 * u * e).addScaledVector(c.camA, e * e); cam.look.lerpVectors(out.l0, c.lookA, e);
    if (out.k >= 1 && !out.end) { out.end = true; play(actors.kid, 'idle', 0.4); st.doorTo = 0;
      wait(0.5); tw(0.9, (k) => { { const f = fwdOf(actors.kid); G.kid.T.copy(actors.kid.holder.position).addScaledVector(f, 0.3).addScaledVector(V().crossVectors(f, UP), 0.2).add(V(0, 1.3, 0)); } G.kid.reach = k * 0.8; G.kid.carry = 1 - k * 0.5; }, () => { F.done = true; setStep(9); }); }
  }

  // ── 누르기. true 를 돌려주면 장면은 더 하지 않는다
  function tap(nx, ny, spotName) {
    if (F.done || F.hold) return true;
    if (F.step === 4 && choosing() && !F.busy && at(cur.stand, 0.45)) { if (!CH.cyc || (g && g.easy && g.easy() && CH.el < 1.2)) return true;      // 쉬운 누르기: 앞 단계에서 이어 누르던 손이 고른 것으로 세어지지 않게, 고르는 화면이 선 뒤 한 박자는 받지 않는다
      let i = g && g.easy && g.easy() ? -1 : GRP.ids.indexOf(c.hitItem(nx, ny)), how = 'tap'; if (i < 0) i = unitAt(nx, ny); if (i < 0) { i = CH.cyc ? CH.cyc.press() : -1; how = 'scan'; } if (i >= 0) chooseAt(i, how); return true; }      // 쉬운 누르기에서는 앞으로 꺼내 둔 그 하나를 곧바로 누른 것만 「곧바로 고름」으로 친다(진열의 다른 낱개에 손이 스친 것은 밝은 것을 고른 것으로)
    if (F.busy || out) {      // 크게 뜬 쪽지를 누르면 바로 내려간다. 쪽지가 내려가는 동안 문을 누르면 그 누르기를 기억했다가 쪽지가 내려가자마자 들어간다(쪽지를 내린 바로 뒤의 누르기가 먹지 않던 것)
      if (F.step === 1 && q[0] && q[0].skip) q[0].t = q[0].d; else if (F.step === 1 && !q.some((a) => a.skip) && c.pickDoor && c.pickDoor(nx, ny)) F.pending = 2;
      return true; }
    const s = F.step; let ok = false;
    if (s === 1) { if (near(note.position, nx, ny, 0.2)) return act(); return false; }      // 문을 바로 눌러도 된다(장면이 받는다)
    if (s === 2 && F.sub === 'basket') { if (spotName === 'basket' || near(BTOP, nx, ny, 0.2) || near(B(BSTAND[0], BSTAND[1], 0.02), nx, ny, 0.16)) return act(); F.idle = Math.max(F.idle, WAIT); return false; }
    if (s === 3 && many() && c.anyOrder) {      // 수준 층 3: 아무 것부터 된다. 목록에 있는 다른 물건을 누르면 그것이 지금 찾을 것이 된다
      const name = c.hitItem(nx, ny), j = LST.left.find((i) => i !== LST.i && (LST.ids[i] === name || (LST.ids[i].startsWith('g:') && c.groups[LST.ids[i].slice(2)].ids.includes(name))));
      if (j != null) { useEntry(j); if (c.onNext) c.onNext(j); c.walkTo(cur.stand[0], cur.stand[1], cur.face); return true; } }
    if (s === 3 || s === 5) return false;                                                      // 걸어 다니는 단계: 장면에 맡긴다(정한 곳이든 아무 데나든)
    if (s === 4 && F.sub === 'sold') { if (spotName === 'item' || near(cur.at, nx, ny, 0.26)) act(); else F.idle = Math.max(F.idle, WAIT); return true; }      // 빈 자리를 누르면 묻는다. 다른 곳을 누르면 도움이 바로 온다
    if (s === 4 && F.sub === 'soldpick') return true;
    if (s === 4 && many() && !F.busy && at(cur.stand, 0.45) && !near(cur.at, nx, ny, 0.13)) {      // 목록에 없는 것을 눌렀다(설계 6.4): 그 물건이 살짝 흔들리고 목록 카드가 한 번 밝아진다. 그뿐이다
      const name = c.hitItem(nx, ny); if (name && name !== cur.id) { c.wiggle && c.wiggle(nx, ny); g && g.flash && g.flash(); F.idle = Math.max(F.idle, WAIT); return true; } }
    if (s === 4) ok = spotName === 'item' || near(cur.at, nx, ny, 0.2);
    else if (s === 6) { F.poke = 3; return true; }
    else if (s === 7) ok = spotName === 'counter' || near(CT, nx, ny, 0.22);
    else if (s === 8 && (F.sub === 'cash' || F.sub === 'cash2')) ok = inRect(payMark(), nx, ny) || spotName === 'counter' || near(TRAYP, nx, ny, 0.22);
    else if (s === 8 && F.sub === 'change') { ok = inRect(payMark(), nx, ny) || near(TRAYP, nx, ny, 0.16); if (!ok) { hey(); return true; } }
    else if (s === 8 && F.sub === 'card') ok = inRect(payMark(), nx, ny) || near(card.position, nx, ny, 0.2) || spotName === 'counter' || near(PADP, nx, ny, 0.2);
    else if (s === 8 && F.sub === 'take') ok = inRect(payMark(), nx, ny) || (milk && near(milk.position, nx, ny, 0.22)) || spotName === 'counter' || LST.got.some((r) => near(r.mesh.position, nx, ny, 0.2));
    else if (s === 8 && F.sub === 'bye') ok = spotName === 'door' || near(B(DOORIN[0], DOORIN[1], 0.05), nx, ny, 0.3) || near(DOORC, nx, ny, 0.3) || near(B(0.6, 0.05, 0.6), nx, ny, 0.25) || near(B(0.6, 0.05, 1.8), nx, ny, 0.25);
    else if (s === 8) return true;
    if (ok) act(); else F.idle = Math.max(F.idle, WAIT);    // 다른 곳을 누르면 기다리지 않고 바로 도와준다
    return s >= 6 || ok || (s === 4 && at(cur.stand, 0.45));
  }

  // ── 가게 안에서 고르기: 누른 것이 어느 것인가 · 고른 것을 지금 찾을 것으로 · 차례로 밝혀 주기와 도움(special/js/choose.js 의 createCycle)
  const unitMid = (i) => { const u = CH.units[i], id = GRP.ids[i]; return V().copy(u.position).add(V(0, itemOf(id).size[2] * u.userData.k0 / 2, 0)); };
  function unitAt(nx, ny) {
    let best = -1, bd = 1e9;
    for (let i = 0; i < CH.units.length; i++) { const d = itemOf(GRP.ids[i]), k = CH.units[i].userData.k0, m = unitMid(i), a = m.clone().project(camera), top = m.clone().add(V(0, d.size[2] * k / 2, 0)).project(camera); if (a.z > 1) continue;
      const hh = Math.max(0.07, Math.abs(top.y - a.y) * 1.25), hw = Math.max(0.07 / camera.aspect, hh * (d.size[0] / d.size[2]) / camera.aspect), dx = Math.abs(nx - a.x), dy = Math.abs(ny - a.y);
      if (dx < hw && dy < hh) { const dd = Math.hypot(dx * camera.aspect, dy); if (dd < bd) { bd = dd; best = i; } } }
    return best;
  }
  function chooseAt(i, how) {
    const id = GRP.ids[i], ms = Math.round(CH.el * 1000); frame.visible = false; if (CH.cyc) CH.cyc.stop(); CH.cyc = null; CH.lit = -1; CH.kind = '';
    for (const u of CH.units) u.scale.setScalar(u.userData.k0); c.tint(null); if (CH.clear) { CH.clear(); CH.clear = null; } if (actors.kid) actors.kid.holder.visible = true;
    useItem(id, { spec: GRP.spots[id], keep: true });      // 다른 것들은 제자리로 돌아가고, 고른 그 낱개가 집을 것이 된다
    LST.ids[LST.i] = id;
    if (c.onChoose) c.onChoose({ at: 'shelf', from: GRP.ids.slice(), got: id, how, ms, i: LST.i });
    c.say && c.say(cur.def.w); wait(Math.max(0.9, span(cur.def.w) + 0.3)); F.pending = 4;      // 이름을 읽어 준 뒤 그것을 집는다(서는 자리가 다르면 한두 걸음 옮겨서)
  }
  const frame = (() => { const g = new THREE.Group(), mk = (color, t, z) => { const m = new THREE.MeshBasicMaterial({ color, toneMapped: false, depthTest: false, depthWrite: false, transparent: true });
      for (const [x, y, w, h] of [[0, 0.5, 1, 0], [0, -0.5, 1, 0], [0.5, 0, 0, 1], [-0.5, 0, 0, 1]]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); b.userData.f = [x, y, w, h, t]; b.position.z = z; b.renderOrder = 9; b.raycast = () => {}; g.add(b); } };
    mk(0x3a2606, 0.03, 0); mk(0xf08a1c, 0.018, 0.001); g.visible = false; scene.add(g);
    g.onBeforeRender = null; g.userData.fit = () => { for (const b of g.children) { const [x, y, w, h, t] = b.userData.f; b.position.x = x; b.position.y = y; b.scale.set(w ? 1 + t / g.scale.x : t / g.scale.x, h ? 1 + t / g.scale.y : t / g.scale.y, 1); } }; return g; })();
  // 고를 것마다의 화면 테(가로세로가 화면에 반듯한 주황 테는 화면 층이 그린다): 화면에서 차지하는 네모(−1~1)와 지금 밝은 것인지
  // 바구니 더미가 화면에서 차지하는 네모(바구니를 들 차례에 더미 둘레에 주황 테)
  function stackRect() { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const dx of [-0.26, 0.26]) for (const dy of [-0.2, 0.2]) for (const z of [0, BKT.top + 0.04]) { bp.copy(B(BKT.at[0] + dx, BKT.at[1] + dy, z)).project(camera); x0 = Math.min(x0, bp.x); x1 = Math.max(x1, bp.x); y0 = Math.min(y0, bp.y); y1 = Math.max(y1, bp.y); } return { x0, x1, y0, y1, kind: 'mark', lit: false }; }
  function frames() { if (F.step === 8) { const m = payMark(); return m ? [m] : null; }
    if (F.step === 1) return !F.busy && !q.length && !F.hold && note.visible && N.zoom === 0 && st.phase === 'front' ? [rectOf([note], 0.012)] : null;      // 처음 누를 것: 손에 든 쪽지
    if (F.step === 2 && F.sub === 'basket') return !F.busy && !q.length && !kid.path && BKT && BK.at === 'stack' && at(BSTAND, 1.6) ? [stackRect()] : null;      // 들 것: 바구니 더미
    if (F.step === 7) { if (F.busy || q.length || kid.path || !at(CPAY, 0.7)) return null; let x0 = 9, x1 = -9, y0 = 9, y1 = -9;      // 올려놓을 곳: 계산대 위 한 자리
      for (const dx of [-0.2, 0.2]) for (const dz of [-0.16, 0.16]) { bp.set(CT.x + dx, CT.y + 0.005, CT.z + dz).project(camera); x0 = Math.min(x0, bp.x); x1 = Math.max(x1, bp.x); y0 = Math.min(y0, bp.y); y1 = Math.max(y1, bp.y); }
      return [{ x0, x1, y0, y1, kind: HP.level >= 1 ? 'peek' : 'mark', lit: HP.level >= 1 }]; }
    // 직접 넣은 것을 집을 때: 넣은 것 셋이 같은 크기로 나란히 서 있어 어느 것을 집을지 값표의 빛깔만으로는 약하다. 집을 그 하나에 화면에 붙는 주황 테를 두른다
    if (F.step === 4 && !choosing() && cur.def && cur.def.own && milk && milk.visible && M.at === 'shelf' && !F.busy && !q.length && !kid.path && at(cur.stand, 0.5)) { const r = rectOf([milk], 0.012); if (r && HP.level >= 1) { r.kind = 'peek'; r.lit = true; } return r ? [r] : null; }
    if (!(F.step === 4 && choosing() && CH.cyc && !kid.path)) return null;
    const fr = CH.units.map((u, i) => { const d = itemOf(GRP.ids[i]), k = u.scale.x, hw = d.size[0] * k / 2, hd = d.size[1] * k / 2, hh = d.size[2] * k; let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const a of [-1, 1]) for (const b2 of [-1, 1]) for (const e of [0, 1]) { const p = V(a * hw, e * hh, b2 * hd).applyQuaternion(u.quaternion).add(u.position).project(camera); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
      return { x0, x1, y0, y1, kind: CH.kind, lit: CH.lit === i, slow: CH.rung === 'slow' }; });
    // 테끼리 겹치지 않게: 겹친 둘은 덜 겹친 쪽으로 반씩 물러난다(화면 층이 테 둘레에 두는 여백까지 셈해서)
    { const gx = 0.05 / camera.aspect + 0.024, gy = 0.1; for (let a = 0; a < fr.length; a++) for (let b2 = a + 1; b2 < fr.length; b2++) { const A = fr[a], Bq = fr[b2], ox = Math.min(A.x1, Bq.x1) - Math.max(A.x0, Bq.x0) + gx, oy = Math.min(A.y1, Bq.y1) - Math.max(A.y0, Bq.y0) + gy; if (ox <= 0 || oy <= 0) continue;
        if (ox < oy) { const [L, R] = A.x0 < Bq.x0 ? [A, Bq] : [Bq, A]; L.x1 -= ox / 2; R.x0 += ox / 2; } else { const [Lo, Hi] = A.y0 < Bq.y0 ? [A, Bq] : [Bq, A]; Lo.y1 -= oy / 2; Hi.y0 += oy / 2; } } }
    return fr; }
  function chooseTick(dt) {
    if (!(F.step === 4 && choosing() && at(cur.stand, 0.45) && !kid.path)) return;
    if (!CH.cyc) { CH.el = 0; if (g && g.lit) g.lit(''); fitGroup();
      // 고를 것만 보이게: 사이에 낀 다른 물건을 치우고, 아이는 이 화면에서 빠진다(몸이 선반을 가리지 않게). 고르면 돌아온다
      if (c.clearView) CH.clear = c.clearView(GRP.view.pos, CH.units.flatMap((u, i) => [unitMid(i), u.position.clone()]), GRP.ids); if (actors.kid) actors.kid.holder.visible = false; CH.cyc = createCycle({ n: GRP.ids.length, easy: !!(g && g.easy && g.easy()), per: g && g.slow && g.slow() ? 3.5 : 2.5, lead: 1.6,
      onLit(i, kind) { CH.lit = i; CH.kind = kind; if (i >= 0 && c.say) c.say(itemOf(GRP.ids[i]).w); if (g && g.lit) g.lit(i >= 0 && kind === 'scan' ? itemOf(GRP.ids[i]).w : ''); },
      onPeg(on) { if (g && g.peg) g.peg(on); } }); }
    CH.el += dt; CH.cyc.tick(dt); CH.rung = CH.cyc.state.rung;
    // 고를 것(과 그 둘레의 테)이 위의 순서 띠 아래로 들어가지 않게: 맨 위 테가 띠에 닿으면 화면을 조금 올려 본다
    { const fr = null, top = 0; if (top > 0.7 && GRP.view && (CH.nudge = (CH.nudge || 0)) < 0.5) { const d = Math.min(0.02, dt * 0.25); CH.nudge += d; GRP.view = { ...GRP.view, pos: [GRP.view.pos[0], GRP.view.pos[1], GRP.view.pos[2] + d], look: [GRP.view.look[0], GRP.view.look[1], GRP.view.look[2] + d] }; } }
    c.tint((name) => { const i = GRP.ids.indexOf(name); return CH.rung === 'slow' ? (i < 0 ? 0.05 : 0.12) : i < 0 ? 0.13 : 0.3; });      // 도움 셋째 칸(천천히 계속): 둘레가 훨씬 어두워지고 밝은 하나만 남는다      // 고를 수 있는 것만 제 빛깔. 차례로 밝혀 줄 때는 밝은 그것만
    // 차례로 밝혀 주기: 밝은 그것 둘레에 주황 테(고르기 판의 밝은 그림 · 찾기의 바닥 고리와 같은 빛깔)
    if (CH.kind === 'scan' && CH.lit >= 0) { const d = itemOf(GRP.ids[CH.lit]), u = CH.units[CH.lit], n = GRP.spots[GRP.ids[CH.lit]].n, k = u.userData.k0 * 1.1;
      frame.visible = false; frame.position.copy(u.position).add(V(0, d.size[2] * k / 2, 0)).add(B(n[0] * (d.size[1] / 2 + 0.03), n[1] * (d.size[1] / 2 + 0.03), 0)); frame.rotation.y = Math.atan2(n[0], -n[1]); frame.scale.set(d.size[0] * k + 0.05, d.size[2] * k + 0.05, 1); }
    else frame.visible = false;
    frame.userData.fit();
    CH.units.forEach((u, i) => { const to = u.userData.k0 * (i === CH.lit ? (CH.rung === 'slow' ? 1.1 : CH.kind === 'scan' ? 1.1 : 1.07) : CH.rung === 'slow' ? 0.9 : 1), k = u.scale.x + (to - u.scale.x) * Math.min(1, dt * 5); u.scale.setScalar(k);
      const e = (GRP.door != null ? 0.34 : 0.16) * (CH.kind === 'scan' ? (i === CH.lit ? (CH.rung === 'slow' ? 2 : 1.5) : CH.rung === 'slow' ? 0.05 : 0.35) : 1); u.traverse((o) => { if (o.isMesh) o.material.emissiveIntensity += (e - o.material.emissiveIntensity) * Math.min(1, dt * 5); }); });
  }

  // ── 잘 보이는 화면(설계 5장): 겨냥할 것이 가운데 가까이, 크게, 가리지 않게
  // 찾기 · 집기 · 집은 뒤의 화면은 물건마다 도구가 찾아 둔 것(cur.sp.views)이다: 가운데 가까이 · 화면 높이의 12% 이상 · 가리는 것 없음을 크기 셋에서 통과한 자리
  const PAY = { pos: [2.02, 1.0, 1.55], look: [2.8, 2.9, 1.0], zoom: 1.12 };      // 아이 키에 가깝게 낮췄다(어른 키에서 비스듬히 내려다보지 않는다)
  const VIEWS = { get find() { return cur.sp.views.find; }, get pick() { return cur.sp.views.pick; }, get after() { return cur.sp.views.after; }, get eye() { return cur.sp.views.eye; }, pay: PAY };
  // 겨냥할 것의 상자(가운데 · 크기, 블렌더 좌표). 검사(tools/sight.mjs)가 이것의 자리 · 크기 · 가림을 잰다
  const AIMS = {
    3: () => ({ view: 'find', c: cur.sp.aim.c, s: cur.sp.aim.s }),
    4: () => ({ view: 'pick', c: [cur.sp.pos[0], cur.sp.pos[1], cur.sp.pos[2] + cur.def.size[2] / 2], s: cur.size }),
    7: () => ({ view: 'pay', c: [2.84, 2.88, 1.03], s: [0.5, 0.6, 0.3] }),
    8: () => ({ view: 'pay', c: [2.84, 2.88, 1.03], s: [0.5, 0.6, 0.3] }),
  };
  // 줄 화면: 물건을 집고 돌아서면 줄 끝이 진열대 뒤라 누를 곳이 화면에 없었다. 가게를 위에서 열어, 아이와 줄 끝(바닥 고리)이 한 화면에 들어오게 한다(찾기 화면과 같은 결: 가게를 돌리지 않는다)
  let lineV = null;
  function lineView() {
    if (lineV) return lineV;
    const K = [kid.x, kid.y], L = LINEK, mx = (K[0] + L[0]) / 2, my = (K[1] + L[1]) / 2, asp = camera.aspect, ZL = 1.6, f0 = asp >= 1.5 ? 50 : asp >= 1 ? 58 : 72, t = new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(f0) / 2) / ZL)), asp, 0.1, 120);      // ZL: 더 멀리서 좁게 본다(가장자리의 사람이 누워 보이지 않게: 넓게 보면 선 사람이 바깥으로 기운다)
    const pts = [[K[0], K[1], 0], [K[0], K[1], 1.75], [L[0], L[1], 0], [L[0] - 0.5, L[1] - 0.5, 0], [L[0] + 0.5, L[1] + 0.5, 0]]; let v = null;
    for (let h = 3.0 * ZL; h <= 9 * ZL; h += 0.3) { const pos = [mx, my - h * 0.5, h], look = [mx, my, 0.6]; t.position.copy(B(...pos)); t.lookAt(B(...look)); t.updateMatrixWorld(true);
      v = { pos, look, zoom: ZL, roof: true, open: [[L[0], L[1], 0.05], [K[0], K[1], 0.9], [K[0], K[1], 0.1], [mx, my, 0.1]] };
      if (pts.every((q) => { const s2 = B(...q).project(t); return Math.abs(s2.x) < 0.7 && s2.y > -0.44 && s2.y < 0.6; })) break; }
    return (lineV = v);
  }
  // 찾기 화면을 지금 서 있는 아이와 가는 곳(바닥 고리)에 맞춘다: 도구가 잡아 둔 자리는 그대로 두고, 보는 쪽과 당겨 보는 정도만 고쳐 아이와 고리가 위의 순서 띠 · 왼쪽 목록 카드 · 아래의 글 줄과 귀퉁이 단추 밖에 다 들어오게 한다
  let findV = null, findK = '';
  function findView() { const v0 = VIEWS.find; if (!v0 || !cur.stand) return v0; const key = LST.i + '|' + cur.id + '|' + camera.aspect.toFixed(2); if (findV && findK === key) return findV;
    const tc = fitCam, base = camera.aspect >= 1.5 ? 50 : camera.aspect >= 1 ? 58 : 72, X0 = -0.72, X1 = 0.74, Y0 = -0.4, Y1 = 0.56, st = cur.stand, R = 0.42;
    const pts = [[kid.x, kid.y, 0], [kid.x, kid.y, 1.5], [kid.x - 0.25, kid.y, 0.7], [kid.x + 0.25, kid.y, 0.7], [st[0] - R, st[1], 0], [st[0] + R, st[1], 0], [st[0], st[1] - R, 0], [st[0], st[1] + R, 0]].map((q) => B(...q));
    const look = B(...v0.look), z0 = v0.zoom || 1; let zoom = z0; tc.aspect = camera.aspect; tc.position.copy(B(...v0.pos));
    // 먼저 아이와 고리를 같이(조금만 물러난다: 많이 물러나면 가게가 작아지고 고리가 안 보인다), 그다음 고리만 한 번 더(고리가 띠 밖에 있는 것이 먼저다)
    for (const [P, zmin] of [[pts, z0 * 0.82], [pts.slice(4), 0]]) for (let it = 0; it < 6; it++) { tc.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(base) / 2) / zoom)); tc.updateProjectionMatrix(); tc.lookAt(look); tc.updateMatrixWorld(true); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const q2 of P) { fp.copy(q2).project(tc); x0 = Math.min(x0, fp.x); x1 = Math.max(x1, fp.x); y0 = Math.min(y0, fp.y); y1 = Math.max(y1, fp.y); }
      const k = Math.min(1, (X1 - X0) / (x1 - x0), (Y1 - Y0) / (y1 - y0)), zn = zmin ? Math.max(zmin, zoom * k) : zoom, wide = (a, b2, A, C) => b2 - a > C - A;
      const ex = wide(x0, x1, X0, X1) ? (x0 + x1) / 2 - (X0 + X1) / 2 : x0 < X0 ? x0 - X0 : x1 > X1 ? x1 - X1 : 0, ey = wide(y0, y1, Y0, Y1) ? (y0 + y1) / 2 - (Y0 + Y1) / 2 : y0 < Y0 ? y0 - Y0 : y1 > Y1 ? y1 - Y1 : 0; if (zn === zoom && Math.abs(ex) < 0.01 && Math.abs(ey) < 0.01) break; zoom = zn;
      const dist = tc.position.distanceTo(look), tv = Math.tan(tc.fov * Math.PI / 360); camR.setFromMatrixColumn(tc.matrixWorld, 0); camU.setFromMatrixColumn(tc.matrixWorld, 1); look.addScaledVector(camR, ex * tv * tc.aspect * dist).addScaledVector(camU, ey * tv * dist); }
    findK = key; return (findV = { ...v0, look: [look.x, -look.z, look.y], zoom }); }
  // 인사 화면: 계산을 마치면 문이 아이 등 뒤라 누를 곳이 화면에 없었다. 문 · 아이 · 점원이 한 화면에 들어오게 가게 안쪽 위에서 문 쪽을 본다
  const BYE = { pos: [2.05, 5.9, 3.05], look: [1.45, 1.9, 0.85], roof: true,      /* 조금 더 뒤 · 더 낮게: 가까이서 내려다보면 화면 가장자리의 점원이 뒤로 젖혀져 보인다 */
    open: [[0.6, 0.05, 1.2], [2.2, 2.86, 1.0], [0.6, 1.15, 0.2], [2.2, 2.86, 0.1]] };
  // 인사 화면(어깨 뒤 결): 아이 바로 뒤에서는 점원이 계산대 화면 뒤에 가린다. 줄 쪽으로 조금 비켜서 아이의 등과 점원의 얼굴이 같이 보이게
  const BYEV = { pos: [0.75, 4.45, 1.75], look: [2.85, 2.75, 1.02] };
  // 돈을 낼 때의 화면: 접시가 가운데, 점원과 계산대 화면이 같이 보이고, 손안의 돈은 화면 아래에 크게
  const PAYV = { pos: [2.04, 1.66, 1.5], look: [2.78, 2.95, 1.0], zoom: 1 };
  // 줄이 긴 날의 기다리는 화면: 아이 등 뒤에서 보면 맨 앞 손님이 둘째 손님에 가려 몇 사람이 앞에 있는지 셀 수 없다. 줄 옆 위에서 비스듬히 본다 — 앞의 두 사람 · 아이 · 계산대 화면의 그림 띠가 한 화면에 들어온다
  const LONGV = { pos: [0.75, 6.35, 2.5], look: [2.2, 3.3, 0.72], roof: true };
  const longCam = () => (TOP && LONG && c2 && F.step === 6 ? LONGV : null);      // 줄이 긴 날의 높은 화면은 옛 화면(?view=top)에서만. 보통은 아이 등 뒤에서 앞 손님들과 계산대를 본다(내려다보지 않는다)
  // 카드로 내는 화면: 아이 등 뒤를 따라가는 화면에서는 단말기 앞으로 한 걸음 가면 아이가 화면 아래로 빠져 머리 꼭대기만 남는다. 아이 · 든 팔 · 단말기 · 점원이 한 화면에 드는 자리에 세워 둔다
  const CARDV = { pos: [1.9, 4.0, 1.5], look: [2.6, 2.25, 1.0], zoom: 1.25 };      /* 손질 4: 카드 걸음 내내 이 한 자리. 아이는 카드 기계 앞에 서 있고, 기계에 대는 손이 화면 가운데쯤에 온다 */ //      // 아이 왼쪽 뒤에서: 아이가 계산대(카드 기계) 쪽을 보고 서서 카드를 든 팔을 기계로 뻗는 것이 보인다. 기계로 한 걸음 옮길 때도 등이 보인다(문 쪽에서 보면 아이가 화면을 보고 걸어온다)
  const CHGV = { pos: [1.9, 4.3, 1.5], look: [2.65, 2.8, 1.08], zoom: 1.35 };      // 거스름돈: 아이 왼쪽 뒤에서 — 접시 위의 동전 · 영수증과 내민 점원 손이 보인다(문 쪽에서 보면 계산대 화면이 점원과 접시를 가린다)
  const BSKV = { pos: [-0.6, 2.2, 1.5], look: [2.3, 0.7, 0.6], zoom: 1 };
  const LEAVEV = { pos: [1.9, 4.6, 1.62], look: [0.6, 0.05, 1.1], zoom: 1 };
  const payCam = () => (F.step === 8 && PY.how === 'card' && !TOP && F.sub === 'cardback' ? null : F.step === 8 && PY.how === 'card' && (F.sub === 'card' || F.sub === 'cardback' || F.sub === 'cardrc' || F.sub === 'change') ? CARDV : F.step === 8 && PY.how && PY.how !== 'card' && F.sub === 'change' && !TOP ? CHGV : F.step === 8 && PY.how && PY.how !== 'card' && !PY.paid && at(CPAY, 0.7) ? PAYV : null);
  let stayV = null;      // 물건을 집은 뒤 다음 걸음을 떼기 전까지는 「집은 뒤 화면」에 머문다(어깨 뒤 화면은 진열대에 막혀 아이가 화면 밖으로 빠진다)
  // 집는 화면(어깨 너머): 아이의 어깨 · 팔 · 손이 물건으로 뻗는 것이 같이 보인다. 물건만 크게 잡던 옛 화면은 ?view=top 에서만
  const SHB = 0.6, SHS = 0.6, SHZ = 1.1, SHH = 0.5, SHL = 0.3;      // SHL: 보는 곳을 아이 반대쪽으로 조금 민다(아이가 화면 한쪽 가장자리로 간다)
  let shV = null, shFor = null;
  const POP = { k: 0, m: null, s: 1, dirty: false }, now = () => performance.now() / 1000;
  const shoulder = () => { if (shFor === cur.sp) return shV; shFor = cur.sp; const [x, y, z] = cur.sp.pos, [sx, sy] = cur.stand, h = cur.def.size[2]; let fx = x - sx, fy = y - sy; const l = Math.hypot(fx, fy) || 1; fx /= l; fy /= l;
    const at = (bk, sg) => [sx - fx * bk - fy * SHS * sg, sy - fy * bk + fx * SHS * sg]; let p = at(0.3, 1), sgn = 1; for (let bk = SHB; bk >= 0.3; bk -= 0.05) { const a = at(bk, 1), b = at(bk, -1); if (nav.clear(a[0], a[1])) { p = a; break; } if (nav.clear(b[0], b[1])) { p = b; sgn = -1; break; } }      // 뒤 진열대 안으로 들어가지 않는 데까지만 물러난다
    shV = { pos: [p[0], p[1], Math.max(1.2, Math.min(1.5, z + SHH))], look: [x - fx * 0.15 - fy * SHL * sgn, y - fy * 0.15 + fx * SHL * sgn, z + h * 0.5], zoom: SHZ }; return shV; };
  function clearCam() {
    const s = F.step; if (s !== 5) lineV = null; { const pv = payCam(); if (pv) return pv; }
    if (s === 2 && F.sub === 'basket') return TOP ? BKT.view : BSKV;      // 바구니: 낮은 등 뒤 화면(정수리를 내려다보지 않는다)
    if (kid.path || (s !== 3 && s !== 4 && s !== 5)) stayV = null;
    if (s === 3) return TOP ? findView() : c.nonext ? null : stayV;      // 「다음」 단추가 없는 계단: 아이가 갈 곳 쪽으로 돌아서고(아래 tick) 화면이 등 뒤에서 그쪽을 본다 — 누를 곳(진열대 너머로 비치는 고리)이 화면에 든다
    if (s === 5) return TOP ? lineView() : c.nonext ? null : stayV;      // 「다음」 단추가 없는 계단: 높은 화면 대신 아이가 줄 끝 쪽으로 돌아서고 등 뒤에서 그쪽을 본다(누를 곳이 화면에 든다)
    if (s === 8 && F.sub === 'bye' && !kid.path && at(CPAY, 0.7)) return TOP ? BYE : c.nonext && !F.busy && !q.length ? LEAVEV : BYEV;      // 「다음」 단추가 없는 계단: 누르기 전에는 등 뒤에서 문 앞 고리(누를 곳)가 보이는 자리, 누르면 점원이 같이 보이는 인사 화면
    if (s === 8 && F.sub === 'leave' && !TOP) return LEAVEV;      // 나가는 걸음: 아이 등 뒤에서 문이 앞에 보인다
    if (s === 4 && CH.view) return GRP.view;      // 갈래에서 고르는 동안, 그리고 고른 것 앞으로 옮겨 설 때까지: 나란히 보이는 화면 그대로
    if (s === 4 && at(cur.stand, 0.5)) { if (M.at === 'hand' || M.at === 'basket') return (stayV = VIEWS.after); return TOP || !cur.def || !cur.def.size || cur.def.own ? VIEWS.pick : shoulder(); }      /* 직접 넣은 것(얇은 그림 판)은 옆에서 보면 안 보인다: 앞에서 보는 화면 */      // 바구니에 담는 동안에도 그 화면 그대로(든 바구니와 담기는 물건이 보인다)      // 물건이 손에 오면: 돌아선 아이와 든 물건이 다 들어오는 화면으로(집기 화면은 선반에 바짝 붙어 있어 든 것이 화면을 넘친다)
    if ((s === 7 || (s === 8 && F.sub !== 'leave' && F.sub !== 'bye')) && (at(CPAY, 0.7) || (s === 8 && F.sub.startsWith('card')))) return VIEWS.pay;
    return null;
  }

  // ── 물어보기(설계 6장): 아이가 몸을 돌려 손을 들고 묻는다 → 카메라가 대답하는 사람을 보여 준다 → 그 사람이 가리킨다 → 가리킨 곳이 한 번 밝아지고 발자국이 놓인다
  const KID_H = 1.36, headOf = (a, h) => () => V().copy(a.holder.position).add(V(0, h, 0));
  const AG = { t: 0, pos: V(), size: 1, tg: null };
  function ask(a, n = 1) {
    if (!g || F.busy || F.done || kid.path || out || st.phase !== 'inside') return false;
    const isCu = a.who === 'customer', who = isCu ? actors.customer : actors.clerk, GW = isCu ? G.customer : G.clerk; if (!who) return false;
    const soldAsk = !!a.must && F.step === 4 && F.sub === 'sold'; if (a.must && !soldAsk) return false;
    const mk = soldAsk ? TARGETS['4sold'] : TARGETS[a.point] || TARGETS[F.step]; if (!mk) return false; const tg = mk();
    const wx = who.holder.position.x, wy = -who.holder.position.z, dx = kid.x - wx, dy = kid.y - wy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const back = kid.want; kid.want = Math.atan2(-dx, dy);
    // 대답하는 사람을 보여 주는 자리: 그 사람과 아이 사이, 조금 옆(막히지 않은 쪽)
    // 걸을 수 있는 바닥 위이고, 거기서 그 사람의 얼굴과 아이가 막힘 없이 보이는 자리만 고른다(진열대 속에 들어가지 않게)
    let cp = null, bestS = -1e9;
    for (const far of [2.3, 1.9, 1.5, 2.8, 1.2]) for (const sd of [0.75, -0.75, 0.3, -0.3, 1.3, -1.3]) { const x = wx + ux * far - uy * sd, y = wy + uy * far + ux * sd;
      if (!nav.clear(x, y) || !c.sees([x, y, 1.56], [wx, wy, 1.45]) || !c.sees([x, y, 1.56], [wx, wy, 0.9])) continue;
      const sc = -Math.abs(far - 2.1) - Math.abs(Math.abs(sd) - 0.75) * 0.6 - Math.max(0, 0.9 - Math.hypot(x - kid.x, y - kid.y)) * 3; if (sc > bestS) { bestS = sc; cp = [x, y]; } }
    if (!cp) cp = [wx + ux * 1.4, wy + uy * 1.4];
    const camWho = soldAsk ? { pos: [1.7, 3.3, 1.56], look: [wx, wy, 1.32] } : { pos: [cp[0], cp[1], 1.56], look: [wx, wy, 1.32] };      // 다 팔린 것을 물을 때는 점원이 멀다: 계산대 앞에서 점원을 보는 자리
    // 가리킨 쪽을 보여 주는 자리: 잘 보이는 화면이면 그 화면, 아니면 아이의 어깨 뒤에서 그쪽으로
    const tx = tg.pos.x, ty = -tg.pos.z, ex = tx - kid.x, ey = ty - kid.y, EL = Math.hypot(ex, ey) || 1;
    // 가리킨 곳 둘레에서, 걸을 수 있는 바닥 위이고 그곳이 막힘 없이 보이는 자리를 고른다. 아이가 서 있는 쪽에서 보는 자리가 먼저. 없으면 어깨 뒤 화면 그대로
    const tz = Math.min(1.1, tg.pos.y); let cq = null, bq = -1e9;
    for (const dist of [2.6, 3.4, 1.9]) for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6, x = tx + Math.cos(an) * dist, y = ty + Math.sin(an) * dist;
      if (!nav.clear(x, y) || !c.sees([x, y, 1.7], [tx, ty, tz]) || !c.sees([x, y, 1.7], [tx, ty, 0.12])) continue;
      const sc = -(Math.cos(an) * ex + Math.sin(an) * ey) / EL - Math.abs(dist - 2.6) * 0.3; if (sc > bq) { bq = sc; cq = [x, y]; } }
    const camPoint = TOP && F.step === 3 ? VIEWS.find : cq ? { pos: [cq[0], cq[1], 1.7], look: [tx, ty, tz] } : null;
    // 다 팔린 것을 물을 때: 선반 바짝 앞의 화면에서 몸을 돌리면 아이의 팔이 화면을 가린다. 먼저 아이가 손을 들고 묻는 모습이 온전히 보이는 자리로 옮긴다(점원 쪽에서 아이를 본다)
    if (soldAsk) { let ck = null, bk = -1e9;
      for (const far of [2.3, 1.9, 2.8, 1.5]) for (let i = 0; i < 16; i++) { const an = i * Math.PI / 8, x = kid.x + Math.cos(an) * far, y = kid.y + Math.sin(an) * far;
        if (!nav.clear(x, y) || !c.sees([x, y, 1.4], [kid.x, kid.y, 1.25]) || !c.sees([x, y, 1.4], [kid.x, kid.y, 0.55])) continue;
        const sc = -(Math.cos(an) * ux + Math.sin(an) * uy) - Math.abs(far - 2.3) * 0.4; if (sc > bk) { bk = sc; ck = [x, y]; } }
      if (ck) { F.askCam = { pos: [ck[0], ck[1], 1.4], look: [kid.x, kid.y, 0.98] }; kid.camCut = 1; } }
    tw(0.6, (k) => { G.kid.wave = k * 0.85; }); then(() => g.bubble('kid', a.q, headOf(actors.kid, KID_H), { img: a.img, mark: '?' })); wait(span(a.q) + 0.2);
    then(() => { F.askCam = camWho; if (soldAsk) kid.camCut = 1; }); tw(0.8, (k) => { G.kid.wave = 0.85 * (1 - k); });
    then(() => { g.bubble(n > 1 ? 'slow' : 'adult', a.a, headOf(who, 1.74), { img: a.aimg, mark: '!' }); GW.T.copy(tg.pos); });
    if (soldAsk) {      // 「○○는 다 팔렸어요」: 가리키지 않는다. 대신 고를 것이 있으면 고르기 판이 뜨고, 없으면 「다음에 와요」 하고 그 칸이 목록에서 빠진다
      tw(0.8, (k) => { GW.bow = Math.sin(k * Math.PI) * 0.3; }); wait(span(a.a) * (n > 1 ? 1.25 : 1));
      if (!SOLD.alts.length) { then(() => { g.bubble('adult', SOLD_SAY.next, headOf(who, 1.74)); if (c.onSoldDrop && !SOLD.told) { SOLD.told = true; c.onSoldDrop(LST.i); } }); wait(span(SOLD_SAY.next) + 0.4); }      /* 「다음에 와요」라고 말하는 그때 그 칸이 목록에서 빠진다 */
      then(() => { F.askCam = null; kid.camCut = 1; F.idle = 0; kid.want = back; F.sub = 'soldpick'; if (SOLD.alts.length) { if (c.onSold) c.onSold({ i: LST.i, id: SOLD.id, alts: SOLD.alts.slice() }); } else soldDrop(); });
      return true; }
    tw(0.8, (k) => { GW.reach = k * 0.95; }); wait(span(a.a) * (n > 1 ? 1.25 : 1));
    then(() => { F.askCam = camPoint; AG.t = 8; AG.pos.copy(tg.pos); AG.size = tg.size; AG.tg = tg; layFootprints(tg); FP.key = 'ask'; });
    tw(0.8, (k) => { GW.reach = 0.95 * (1 - k); }); wait(1.2);
    then(() => g.bubble('kid', '감사합니다', headOf(actors.kid, KID_H))); wait(span('감사합니다') + 0.3);
    then(() => { F.askCam = null; F.idle = 0; kid.want = isCu ? back : Math.atan2(ex, -ey); });
    return true;
  }

  // 다 팔린 것 대신 고른 것이 그 칸의 살 것이 된다(목록 카드 · 계산대 · 끝 화면 · 기록이 그것으로 바뀐다). 다시 찾으러 간다
  function soldPick(id) { if (!SOLD || !SOLD.on || !c.spots[id]) return false; SOLD.on = false; SOLD.got = id; const i = LST.i; LST.ids[i] = id; useEntry(i); if (c.onNext) c.onNext(i); setStep(3); return true; }
  // 대신 고를 것이 없다(하나짜리 갈래): 그 칸은 오늘 사지 않는다. 남은 것을 찾으러 가거나, 남은 것이 없으면 줄을 서러 간다
  function soldDrop() { if (!SOLD || !SOLD.on) return false; SOLD.on = false; SOLD.dropped = true; const i = LST.i; LST.left = LST.left.filter((j) => j !== i); if (c.onSoldDrop && !SOLD.told) c.onSoldDrop(i);
    if (LST.left.length) { useEntry(LST.left[0]); if (c.onNext) c.onNext(LST.i); setStep(3); } else { setStep(5); customerToCounter(); } return true; }
  let waitT = 0, wi = 0;
  // 목록이면 시작하자마자 살 것들을 크게 보여 준다(쪽지를 누르기를 기다리지 않는다. 손에 든 쪽지는 작아 무엇을 사는지 안 보인다)
  function auto1() { if (many() && g && g.card() !== 'off') F.auto1 = true; }
  function tick(dt) {
    if (F.auto1 && F.step === 1 && !F.busy && !q.length && !F.hold && st.phase === 'front') { F.auto1 = false; act(); }
    const t = st.t;
    runQ(dt); cuTick(dt); c2Tick(dt);
    if (LONG && c.screen && c.screen.mesh) { const on = F.step <= 6 && F.sub !== 'step' ? 1 : 0; LQ.turn += (on - LQ.turn) * Math.min(1, dt * 2.5); c.screen.mesh.rotation.y = -1.15 * LQ.turn; c.screen.mesh.scale.setScalar(1 + 0.6 * LQ.turn); c.screen.mesh.position.x = (LQ.x0 ??= c.screen.mesh.position.x) - 0.3 * LQ.turn; c.screen.mesh.position.y = (LQ.y0 ??= c.screen.mesh.position.y) + 0.12 * LQ.turn; }      // 줄이 긴 날: 기다리는 동안 계산대 화면이 줄 쪽을 보고 조금 커진다(남은 물건의 그림 띠가 줄에서 보이게). 내 차례가 오면 제자리로
    if (SOLD && !SOLD.hid && st.phase === 'inside') { SOLD.hid = true; c.soldOut(SOLD.id); if (soldNow() && milk) milk.visible = false; }      // 가게에 들어서면 그 칸이 비어 있다(그림들은 들어오기 전에 찍어 둔다)
    // 들어오면 3단계
    if (F.step <= 2 && st.phase !== 'front') { if (F.step === 1) { q.length = 0; N.zoom = 0; note.visible = false; G.kid.reach = 0; if (g && g.card() !== 'off') g.goal('skip', noteUrl); } if (st.phase === 'inside') { if (many() && BKT && BK.at === 'stack') { if (F.sub !== 'basket') { setStep(2, 'basket'); kid.want = BKT.face; } } else if (F.sub !== 'basket' || !F.busy) setStep(3); } else if (F.step === 1) setStep(2); }
    // 수준 층 3: 목록에 있는 다른 물건의 칸 앞에 서면 그것이 지금 찾을 것이 된다
    if (F.step === 3 && many() && c.anyOrder && !kid.path && !F.busy && !at(cur.stand, 0.45)) { const j = LST.left.find((i) => i !== LST.i && at(standOf(LST.ids[i]), 0.45)); if (j != null) { useEntry(j); if (c.onNext) c.onNext(j); } }
    if (F.step === 3 && at(cur.stand, 0.45)) { kid.want = cur.face; if (choosing()) { fitGroup(); CH.view = true; } if (SOLD && !SOLD.hid) { SOLD.hid = true; c.soldOut(SOLD.id); } setStep(4, soldNow() ? 'sold' : ''); }
    if (CH.view && !choosing() && !kid.path && at(cur.stand, 0.45)) CH.view = false;
    chooseTick(dt);
    // 냉장고에서 집을 때: 집을 그 하나만 제 빛깔로, 둘레의 것은 한 걸음 물러난 빛으로(흰 포장이 흰 냉장고 속에서 바래 보이지 않게)
    // 살 것 하나가 진열대에서 조금 앞으로 나와 커진다(어깨 너머 화면에서 어느 것을 집을지 또렷하게)
    if (milk && !TOP && cur.def && cur.def.size) { const on = F.step === 4 && !choosing() && F.sub === '' && M.at === 'shelf' && at(cur.stand, 0.5) && !kid.path ? 1 : 0; POP.k += (on - POP.k) * Math.min(1, dt * (on ? 3 : 9));
      if (POP.m !== milk) { POP.m = milk; POP.s = milk.scale.x; POP.k = 0; }
      if (M.at === 'shelf' && (on || POP.k > 0.01)) { const fx = cur.stand[0] - cur.sp.pos[0], fy = cur.stand[1] - cur.sp.pos[1], l = Math.hypot(fx, fy) || 1, e = ease(POP.k), d = B(fx / l, fy / l, 0); if (!F.busy) milk.position.copy(cur.at).addScaledVector(d, 0.05 * e).add(V(0, 0.012 * e, 0)); milk.scale.setScalar(POP.s * (1 + (0.34 + 0.03 * Math.sin(now() * 3)) * e)); POP.dirty = true; }
      else if (POP.dirty) { milk.scale.setScalar(POP.s); POP.dirty = false; } }
    { const on = F.step === 4 && !choosing() && F.sub === '' && hasDoor() && at(cur.stand, 0.5) && M.at === 'shelf'; if (on) { c.tint(() => 0.5); F.coldTint = true; if (milk) milk.traverse((o) => { if (o.isMesh && o.material.emissiveIntensity != null) o.material.emissiveIntensity = 0.05; }); } else if (F.coldTint) { F.coldTint = false; if (!(F.step === 4 && choosing())) c.tint(null); } }
    if (F.step === 5 && at(LINEK, 0.4)) { kid.want = 0; setStep(6); waitT = 0; wi = 0; }
    if (F.pending && !kid.path && !F.busy && !q.length) { const p = F.pending; F.pending = null; if (p === F.step) act(); }
    // 6 기다리기: 앞사람의 물건 셋이 하나씩 계산된다 → 앞사람이 나간다 → 한 칸 나아간다
    if (LONG && c2 && F.step === 6 && LQ.ph === 0 && !F.busy) {      // 줄이 긴 날: 맨 앞 손님의 물건 여섯이 하나씩 계산된다(계산대 화면의 그림 띠가 하나씩 줄어든다) → 나간다 → 한 칸씩 나아간다
      if (LQ.i < items2.length) { const it = items2[LQ.i++], a = it.position.clone(), b = B(3.02, 2.5, 0.947), left = LONG_IDS.slice(LQ.i); G.clerk.T.copy(b).add(V(0, 0.12, 0));
        wait(0.7); tw(0.5, (k) => { G.clerk.reach = k * 0.9; }); tw(0.8, (k) => { it.position.lerpVectors(a, b, k); }, () => { if (c.screen.queue) c.screen.queue(left); }); tw(0.45, (k) => { it.scale.setScalar(1 - k); G.clerk.reach = 0.9 * (1 - k); }, () => { it.visible = false; }); }
      else { LQ.ph = 1; wait(0.8); then(() => c2Leaves()); wait(1.6);
        then(() => { cuGo([LINE1], () => { cu.want = Math.PI / 2; cu.atCounter = true; items.forEach((it, i) => { it.visible = true; it.scale.setScalar(1); it.position.copy(B(2.5, 2.36 + i * 0.17, 0.947)); }); if (c.screen.queue) c.screen.queue(CU_IDS); }); }); wait(1.0); then(() => { c.walkTo(LINE2[0], LINE2[1], 0); }); }
    }
    if (F.step === 6 && cu.atCounter && !F.busy && !(LONG && kid.path)) {
      if (wi < items.length) { const it = items[wi++], a = it.position.clone(), b = B(3.02, 2.5, 0.947); G.clerk.T.copy(b).add(V(0, 0.12, 0));
        wait(0.9); tw(0.5, (k) => { G.clerk.reach = k * 0.9; }); tw(0.9, (k) => { it.position.lerpVectors(a, b, k); }); tw(0.45, (k) => { it.scale.setScalar(1 - k); G.clerk.reach = 0.9 * (1 - k); }, () => { it.visible = false; if (LONG && c.screen.queue) c.screen.queue(CU_IDS.slice(wi)); }); }
      else { if (tray && actors.customer) {      // 돈으로 내는 날: 앞 손님이 먼저 천 원을 한 장씩 접시에 올려 낸다(본보기). 점원이 받는다
          const demoB = [0, 1].map(() => { const bl = makeBill(); bl.visible = false; scene.add(bl); return bl; }); G.customer.T.copy(TRAYP).add(V(0, 0.08, 0));
          demoB.forEach((bl, i) => { const p0 = V(), to = tray.localToWorld(tray.userData.slot(i, 2).clone()); then(() => { bl.visible = true; p0.copy(handOf(actors.customer)); bl.position.copy(p0); }); tw(0.8, (k) => { bl.position.lerpVectors(p0, to, k).add(V(0, Math.sin(k * Math.PI) * 0.1, 0)); G.customer.reach = Math.sin(k * Math.PI) * 0.85; }); wait(0.5); });
          then(() => { G.clerk.T.copy(TRAYP).add(V(0, 0.05, 0)); }); { const from = demoB.map(() => V()); then(() => demoB.forEach((bl, i) => from[i].copy(bl.position))); tw(0.9, (k) => { demoB.forEach((bl, i) => { bl.position.lerpVectors(from[i], TILL, k); bl.scale.setScalar(1 - 0.7 * k); }); G.clerk.reach = Math.sin(k * Math.PI) * 0.9; }, () => { for (const bl of demoB) bl.visible = false; G.customer.reach = 0; }); } }
        wait(0.7); then(() => { customerLeaves(); }); wait(1.6); then(() => { F.sub = 'step'; c.walkTo(LINE1[0], LINE1[1], Math.PI / 2); }); wi = 99; cu.atCounter = false; }
    }
    if (F.step === 6 && GUESTS === 0 && !F.busy && wi !== 99) { wait(1.6); then(() => { F.sub = 'step'; c.walkTo(LINE1[0], LINE1[1], Math.PI / 2); }); wi = 99; }      // 손님이 없는 날: 앞에 아무도 없다. 한 박자 서 있다가 계산대 앞으로
    if (F.step === 6 && F.sub === 'step' && at(LINE1, 0.3)) setStep(7);
    if (guest2) guest2.mixer.update(dt * S.people);
    if (F.step === 8 && F.sub === 'cardback' && !kid.path && !F.busy && (at(CPAY, 0.3) || (F.cbT = (F.cbT || 0) + dt) > 4)) { if (TOP) { F.sub = 'cardrc'; giveReceipt(); } else { F.cbT = 0; afterPay(); } }
    if (!TOP && F.step === 8 && F.sub === 'card' && !PY.cardHere && !F.busy && !q.length && !kid.path) { if (at(CARDP, 0.3) || !c.walkTo(CARDP[0], CARDP[1], Math.PI / 2)) { PY.cardHere = true; kid.want = Math.PI / 2; } }      // 손질 4: 카드를 꺼내면 카드 기계 앞으로 먼저 간다(누르기 전부터 기계 앞)
    if (F.step === 8 && F.sub === 'leave' && at(DOORIN, 0.4) && !out) startOut();
    if (out) outTick(dt);
    if (st.door < 0.3 && cu.path && !cu.gone && cu.y < 1.9 && cu.y > -0.6 && !cu.atCounter && wi === 99) st.doorTo = 1;
    if (wi === 99 && !out && (cu.gone || cu.y < -1.0) && st.doorTo === 1 && F.step < 8) st.doorTo = 0;

    // 잘 보이는 화면: 냉장고 앞에 서면 문이 먼저 열린다(유리의 비침이 우유를 가리지 않게)
    if (CLEAR && F.step === 4 && !F.busy && fdoor < 1 && at(cur.stand, 0.45)) setDoor(Math.min(1, fdoor + dt * 0.9 * S.pace));
    if (c.nonext && !TOP && (F.step === 3 || F.step === 5) && !F.busy && !q.length && !kid.path && !F.askCam && !out && st.phase === 'inside') { const to0 = F.step === 5 ? LINEK : cur.stand, to = c.wayOf ? c.wayOf(to0[0], to0[1]) : to0, dx = to[0] - kid.x, dy = to[1] - kid.y; if (Math.hypot(dx, dy) > 0.3) kid.want = Math.atan2(dx, -dy); }      // 「다음」 단추가 없는 계단의 찾기: 서 있는 동안 갈 곳 쪽을 본다(등 뒤 화면에 갈 곳이 들어온다)
    kid.side = F.step === 4 ? 0.15 : F.step >= 7 && F.step <= 8 && F.sub !== 'leave' ? 1.05 : 0.36;
    // 우유를 집을 때는 냉장고 앞 통로에서 옆으로 본다(아이 몸이 우유를 가리지 않게)
    // ?view=clear(기본): 찾고 집고 놓는 단계에는 가게를 잘 보이게 열어 준다. ?view=eye: 지금까지의 눈높이 화면
    { const was = kid.camFix; kid.camFix = F.askCam || payCam() || longCam() || (CLEAR ? clearCam() : c.nonext && F.step === 8 && F.sub === 'bye' && !kid.path && at(CPAY, 0.7) && !F.busy && !q.length ? LEAVEV : F.step === 4 && at(cur.stand, 0.5) ? (M.at === 'hand' ? VIEWS.after : VIEWS.eye) : null); if (kid.camFix && was && kid.camFix !== was && kid.camFix === VIEWS.after) kid.camCut = 1; }
    // 손짓
    pose(actors.kid, G.kid, t); pose(actors.clerk, G.clerk, t); pose(actors.customer, G.customer, t);
    // 거의 바로 위에서 내려다보이는 손님은 그 화면에서 뺀다(선 사람이 머리와 어깨만 보여 바닥에 누운 것처럼 읽힌다). 비스듬히 보이는 곳에서는 그대로 있다
    { const kp = actors.kid ? actors.kid.holder.position : null, inWay = (h) => { if (!kp || TOP) return false; const p = h.position, cx = camera.position.x, cz = camera.position.z, dx = kp.x - cx, dz = kp.z - cz, L2 = dx * dx + dz * dz; if (L2 < 0.04) return false; const t = ((p.x - cx) * dx + (p.z - cz) * dz) / L2; return t > -0.15 && t < 0.85 && Math.hypot(p.x - cx - dx * t, p.z - cz - dz * t) < 0.42 && Math.hypot(p.x - cx, p.z - cz) < 1.5; };      /* 카메라와 아이 사이에 바짝 든 손님은 그 동안 그리지 않는다(뒤통수가 화면을 덮는다) */ const steep = (h) => { const p = h.position, dy = camera.position.y - (p.y + 0.9); return dy / Math.hypot(camera.position.x - p.x, dy, camera.position.z - p.z) > 0.8; };
      if (actors.customer) actors.customer.holder.visible = !cu.gone && !inWay(actors.customer.holder) && (!steep(actors.customer.holder) || (F.step === 5 && cu.atCounter));      /* 줄 화면에서는 계산대 앞의 손님이 보여야 맨 앞 발자국이 「앞 사람의 자리」로 읽힌다 */ if (guest2) guest2.holder.visible = !steep(guest2.holder) && !inWay(guest2.holder); if (c2 && !c2.gone) c2.holder.visible = !steep(c2.holder) && !inWay(c2.holder); }
    // 손에 든 것
    if (actors.kid) { const h = handOf(actors.kid), f = fwdOf(actors.kid);
      if (M.at === 'hand') milk.position.copy(heldAt());
      // 바구니: 손에 있으면 왼손을 따라간다. 담은 것은 바구니 안의 제 칸에(바구니가 계산대로 갈 때도 같이 간다). 계산대에 놓인 것 · 품에 안은 것은 앞면이 화면을 본다
      if (BK.mesh && BK.at !== 'stack') { if (BK.at === 'hand') { const to = handBasket(); BK.mesh.position.copy(to.pos); BK.mesh.rotation.y = to.rot; } BK.mesh.updateMatrixWorld(true);
        for (const r of LST.got) { if (r.at === 'bag') continue; if (r.at === 'basket') { r.mesh.position.copy(basketSlot(r.k)); r.mesh.rotation.y = BK.mesh.rotation.y + Math.PI / 2; } else { if (r.at === 'arms') r.mesh.position.copy(armSlot(r.k)); r.mesh.rotation.y = Math.atan2(camera.position.x - r.mesh.position.x, camera.position.z - r.mesh.position.z); } } }
      if (milk && milk.visible && (M.at === 'hand' || M.at === 'free')) milk.rotation.y = Math.atan2(camera.position.x - milk.position.x, camera.position.z - milk.position.z);      // 든 것 · 놓은 것은 늘 앞면(이름이 적힌 쪽)이 화면을 본다. 진열된 것과 같은 모델 · 같은 포장이다
      if (K.at === 'hand') { card.position.copy(h).addScaledVector(f, 0.05).add(V(0, 0.02, 0)); card.rotation.set(0, actors.kid.holder.rotation.y, 0); }
      // 쪽지: 오른손에 들어 올린다. 누르면 카메라 앞으로 커졌다가 돌아간다
      if (F.step === 1 && note.visible) {
        const right = V().crossVectors(f, UP), base = actors.kid.holder.position;
        G.kid.T.copy(base).addScaledVector(right, 0.34).addScaledVector(f, 0.12).add(V(0, 1.02, 0)); if (!F.busy) G.kid.reach += (1 - G.kid.reach) * Math.min(1, dt * 2);
        const hp = handOf(actors.kid).add(V(0, 0.12 * N.up, 0)), dir = V(); camera.getWorldDirection(dir);
        const big = V().copy(camera.position).addScaledVector(dir, 0.72).addScaledVector(V(0, 1, 0).applyQuaternion(camera.quaternion), 0.018);      /* 위 순서 띠 · 아래 이름 띠에 닿지 않게 조금 멀리 · 조금 위로 */ const z = ease(N.zoom);
        note.position.lerpVectors(hp, big, z); note.quaternion.copy(camera.quaternion); note.scale.setScalar(1 + z * (many() ? 0.82 : 1.1));      // 목록 쪽지는 위의 순서 띠에 닿지 않는 크기로
      }
    }
    payTick(dt); help(dt, t);
  }

  // ── 도움 4단계: 0 기다림 → 1 밝힘 → 2 발자국과 짧은 말 → 3 본보기 친구. 틀림은 없고, 도움만 한 칸씩 늘어난다.
  //    혼자 해내면 다음번에는 한 칸 낮은 도움에서 시작한다(이 기기에만 적어 둔다)
  const WAIT = c.wait > 0 ? c.wait : 3, GAP = 9;      // 도움이 나오는 때: 계단마다 다르다(쉬움 3초 · 보통 8초 · 스스로 15초, ?wait=)
  // 도움 수준은 이 창이 열려 있는 동안만 기억한다. 기기에도 서버에도 남기지 않는다(동의된 아이의 저장은 뒤 관문)
  const stored = {}; try { localStorage.removeItem('kedu-sp:help:v1'); } catch (_) {}
  const HP = { key: '', base: 1, max: 0, level: 0, said: false, demoAt: -99 };
  const TARGETS = {
    1: () => ({ pos: note.position, size: 0.5, say: cur.say.note }),
    2: () => ({ pos: B(0.6, -0.12, 1.2), size: 1.6, stand: [0.6, -0.45], say: cur.say.door }),
    '2basket': () => ({ pos: BTOP, size: 0.8, stand: BSTAND, say: '바구니를 들어요' }),
    3: () => ({ pos: cur.place, size: 1.3, stand: cur.stand, say: cur.say.go }),
    4: () => ({ pos: V().copy(cur.at).add(V(0, cur.def.size[2] / 2, 0)), size: Math.max(0.36, cur.def.size[2] * 2.2, cur.def.size[0] * 1.8), say: cur.say.pick }),
    5: () => ({ pos: B(LINEK[0], LINEK[1], 0.05), size: 0.9, stand: LINEK, say: cur.say.line }),
    '4sold': () => ({ pos: V().copy(cur.at).add(V(0, 0.08, 0)), size: 0.5, say: SOLD_SAY.help, noHalo: true, noDemo: true }),
    '8card': () => ({ pos: card.position, size: 0.34, say: cur.say.card, demo: PADP, noHalo: true }),
    '8cash': () => ({ pos: PY.hand.length ? PY.hand[PY.hand.length - 1].position : TRAYP, size: 0.26, say: PAY_SAY.cashGo, demo: TRAYP, noHalo: true, noDemo: true, ghost: true }),
    '8cash2': () => ({ pos: PY.hand.length ? PY.hand[PY.hand.length - 1].position : TRAYP, size: 0.24, say: PAY_SAY.one, demo: TRAYP, noHalo: true, bubble: true, noDemo: true, ghost: true }),
    '8change': () => ({ pos: PY.receipt ? PY.receipt.position : TRAYP, size: 0.3, say: PY.coins.length ? PAY_SAY.change : PAY_SAY.receipt, demo: TRAYP, noHalo: true }),
    7: () => ({ pos: CT, size: 0.55, say: cur.say.put }),
    '8take': () => (many() && PY.bagged ? { pos: V().copy(PY.bag.position).add(V(0, 0.15, 0)), size: 0.6, say: PAY_SAY.bagTake } : many() ? { pos: LST.got[Math.floor(LST.got.length / 2)].mesh.position, size: 0.6, say: '산 것을 받아요' } : { pos: milk.position, size: 0.36, say: cur.say.take }),
    '8bye': () => ({ pos: B(DOORIN[0], DOORIN[1], 0.05), size: 1.1, stand: DOORIN, say: cur.say.bye }),      // 밝힘도 문 유리가 아니라 문 앞 고리 자리에(유리 위의 빛은 잘 안 보였다)
  };
  // 발자국
  const fpMat = new THREE.MeshBasicMaterial({ color: 0xffc85a, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const fpGeo = new THREE.CircleGeometry(0.06, 20); fpGeo.scale(1, 1.75, 1); fpGeo.rotateX(-Math.PI / 2);
  const steps = Array.from({ length: 44 }, () => { const m = new THREE.Mesh(fpGeo, fpMat); m.visible = false; m.renderOrder = 4; scene.add(m); return m; });
  const FP = { on: 0, key: '' };
  function layFootprints(tg) {
    steps.forEach((m) => { m.visible = false; }); if (!tg.stand) return;
    let pts = null; if (st.phase === 'inside') { const a = nav.nearest(kid.x, kid.y, 1.5), b = nav.nearest(tg.stand[0], tg.stand[1], 1.5); pts = a && b && nav.path(a, b); }
    const from = st.phase === 'inside' ? [kid.x, kid.y] : [SP.kid[0], SP.kid[1]]; pts = [from, ...(pts && pts.length ? pts : [tg.stand])];
    let n = 0, carry = 0.3;
    for (let i = 0; i < pts.length - 1 && n < steps.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], L = Math.hypot(bx - ax, by - ay); if (L < 1e-3) continue; const ux = (bx - ax) / L, uy = (by - ay) / L;
      for (let d = carry; d <= L && n < steps.length; d += 0.3) { const sd = n % 2 ? 0.075 : -0.075, m = steps[n++]; m.position.copy(B(ax + ux * d + uy * sd, ay + uy * d - ux * sd, 0.016)); m.rotation.y = Math.atan2(ux, -uy) + Math.PI; m.visible = true; carry = d + 0.3 - L; } }
  }
  // 본보기 친구: 주인공과 같은 모습인데 몸이 살짝 비쳐 보인다. 해 보이고 사라진다
  const GH = { m: null, src: null, t: 0 };
  let friend = null; const fq = [], GF = { reach: 0, T: V(), carry: 0, bow: 0, wave: 0 }, FR = { x: 0, y: 0, yaw: 0, want: 0, path: null, seg: 0, op: 0, on: false, end: null };
  function makeFriend() {
    const k = actors.kid; if (!k) return null; const root = SkeletonUtils.clone(k.root), holder = new THREE.Group(); holder.add(root); scene.add(holder);
    const mats = []; root.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0; o.castShadow = false; o.frustumCulled = false; mats.push(o.material); } });
    const mixer = new THREE.AnimationMixer(root), clips = {}; for (const n of ['idle', 'walk']) if (k.clips[n]) clips[n] = mixer.clipAction(k.clips[n].getClip());
    return { holder, root, mixer, clips, now: null, mats };
  }
  function demo(tg) {
    friend ||= makeFriend(); if (!friend) return; fq.length = 0; FR.on = true; GF.reach = 0;
    const f = fwdOf(actors.kid), base = [kid.x, kid.y], inside = st.phase === 'inside'; if (!inside) { base[0] = SP.kid[0]; base[1] = SP.kid[1]; }
    // 주인공 옆(빈 쪽)에 선다. three 의 (x, z) → 블렌더 (x, −z)
    let side = [base[0] + f.z * 0.55, base[1] + f.x * 0.55]; if (inside && !nav.free(side[0], side[1])) side = [base[0] - f.z * 0.55, base[1] - f.x * 0.55]; if (inside && !nav.free(side[0], side[1])) side = nav.nearest(base[0], base[1], 1.5) || base;
    FR.x = side[0]; FR.y = side[1]; FR.yaw = FR.want = actors.kid.holder.rotation.y; FR.path = null; play(friend, 'idle', 0);
    const ftw = (d, on, end) => fq.push({ d, t: 0, on, end });
    ftw(0.7, (k) => { FR.op = k; });
    if (tg.stand) fq.push({ d: 0, t: 0, end: () => { let pts = null; if (inside) { const a = nav.nearest(FR.x, FR.y, 1.5), b = nav.nearest(tg.stand[0], tg.stand[1], 1.5); pts = a && b && nav.path(a, b); } FR.path = pts && pts.length ? pts : [tg.stand]; FR.seg = 0; play(friend, 'walk', 0.25); } });
    fq.push({ d: 600, t: 0, on: () => { if (!FR.path) { fq[0].t = fq[0].d; } } });                // 다 걸을 때까지
    fq.push({ d: 0, t: 0, end: () => { const tp = tg.demo || tg.pos; GF.T.copy(tp); const p = friend.holder.position, dx = tp.x - p.x, dz = tp.z - p.z; if (Math.hypot(dx, dz) > 0.15) FR.want = Math.atan2(dx, dz); } });
    ftw(0.8, (k) => { GF.reach = k * 0.95; }); ftw(1.1, null); ftw(0.7, (k) => { GF.reach = 0.95 * (1 - k); }); ftw(0.7, (k) => { FR.op = 1 - k; }, () => { FR.on = false; });
  }
  function friendTick(dt, t) {
    if (!friend) return; if (!FR.on && FR.op <= 0.001) { friend.holder.visible = false; return; }
    friend.holder.visible = true; runList(fq, dt); friend.mixer.update(dt * S.pace);
    if (FR.path) { let d = 0.9 * S.pace * dt; while (d > 0 && FR.path) { const [tx, ty] = FR.path[FR.seg], dx = tx - FR.x, dy = ty - FR.y, L = Math.hypot(dx, dy);
      if (L <= d) { FR.x = tx; FR.y = ty; d -= L; if (++FR.seg >= FR.path.length) { FR.path = null; play(friend, 'idle', 0.4); } } else { FR.x += dx / L * d; FR.y += dy / L * d; FR.want = Math.atan2(dx, -dy); d = 0; } } }
    FR.yaw = c.turn(FR.yaw, FR.want, dt * 4.5); friend.holder.position.copy(B(FR.x, FR.y, 0)); friend.holder.rotation.y = FR.yaw;
    pose(friend, GF, t); for (const m of friend.mats) m.opacity = FR.op * 0.5;
  }
  const stopDemo = () => { if (!FR.on) return; fq.length = 0; FR.path = null; FR.on = false; GF.reach = 0; fq.push({ d: 0.4, t: 0, on: (k) => { FR.op = Math.min(FR.op, 1 - k); } }); };

  function help(dt, t) {
    const s = F.step, key = String(s === 8 || (s === 2 && F.sub === 'basket') || (s === 4 && F.sub.startsWith('sold')) ? s + F.sub : s), mk = TARGETS[key];
    if (key !== HP.key) {                                  // 단계가 바뀜: 앞 단계에서 쓴 도움을 적어 두고 새로 시작
      if (HP.key && TARGETS[HP.key]) { stored[HP.key] = Math.max(1, (HP.max || HP.base) - 1); }
      HP.key = key; HP.base = Math.min(3, Math.max(1, stored[key] ?? 1)); HP.max = 0; HP.said = false; HP.demoAt = -99; F.idle = 0; stopDemo();
    }
    F.idle += dt; F.poke = Math.max(0, (F.poke || 0) - dt);
    const quiet = F.busy || kid.path || out || F.done || F.hold || (s === 4 && choosing()) || !mk || (s === 1 && N.zoom > 0) || (s === 2 && F.sub !== 'basket' && st.phase !== 'front');
    if (quiet && !FR.on) F.idle = Math.min(F.idle, 0.5);
    const tg = mk ? mk() : null;
    // 물어보기 단추가 떠 있는 동안에는 자동 도움이 한 박자 늦게 오른다(물어볼 틈)
    const hold = g ? g.hold() : 0; F.stuck = !quiet && F.idle >= WAIT; AG.t = Math.max(0, AG.t - dt);
    const level = quiet || F.idle < WAIT + hold ? 0 : Math.min(3, HP.base + Math.floor((F.idle - WAIT - hold) / GAP)); F.level = level;
    HP.level = level; HP.max = Math.max(HP.max, level);
    // 1 밝힘
    let hOn = level >= 1 ? 1 : 0, hPos = tg && tg.pos, hSize = tg ? tg.size : 0.4;
    if (tg && tg.noHalo) hOn = 0;
    if (s === 1 && !TOP) hOn = 0;      // 가게 앞 먼 화면에서는 흰 빛이 아이 몸을 통째로 덮는다. 쪽지의 주황 테만 둔다      // 돈 · 영수증은 흰 빛으로 덮지 않는다(숫자가 바랜다). 둘레의 주황 테가 굵어지고 그 한 장이 밝아진다
    if (s === 6 && F.poke > 0) { hOn = 1; hPos = B(kid.x, kid.y, 0.05); hSize = 0.9; }
    if (AG.t > 0 && level < 1) { hOn = AG.t > 1 ? 1 : 0; hPos = AG.pos; hSize = AG.size; }      // 물어본 대답: 가리킨 곳이 한 번 밝아진다(도움으로 세지 않는다)
    H.on += (hOn - H.on) * Math.min(1, dt * 1.2); if (hPos) { halo.position.copy(hPos); halo.scale.setScalar(hSize); halo.quaternion.copy(camera.quaternion); } halo.material.opacity = H.on * 0.85 * (TOP || !hPos ? 1 : Math.max(0, Math.min(1, (6 - camera.position.distanceTo(halo.position)) / 1.5)));      /* 가게 앞처럼 먼 화면에서는 흰 빛이 아이 몸을 통째로 덮는다: 멀면 끈다(주황 고리 · 테가 남는다) */
    // 2 발자국과 짧은 말(한 번)
    if (level >= 2 && tg) { if (FP.key !== key + '|' + HP.said) { layFootprints(tg); FP.key = key + '|' + HP.said; } if (!HP.said) { HP.said = true; layFootprints(tg); FP.key = key + '|true'; if (tg.bubble && g) g.bubble('adult', tg.say, headOf(actors.clerk, 1.74)); else c.say && c.say(tg.say); } }      // 돈 낼 때의 짧은 말은 점원이 말풍선으로 한다(「천 원, 한 장 더」가 화면에도 보이게)
    const fpOn = level >= 2 || AG.t > 1;
    FP.on += ((fpOn ? 1 : 0) - FP.on) * Math.min(1, dt * 1.5); fpMat.opacity = FP.on * 0.8; if (FP.on < 0.01 && !fpOn) steps.forEach((m) => { m.visible = false; });
    // 3 본보기 친구(해 보이고 사라진다. 그래도 가만히 있으면 얼마 뒤 한 번 더)
    if (level >= 3 && tg && !tg.noDemo && !FR.on && t - HP.demoAt > 16) { HP.demoAt = t; demo(tg); }
    if (quiet && FR.on) stopDemo();
    // 돈 내기의 본보기: 화면이 계산대 바짝 앞이라 본보기 친구가 화면을 가린다. 대신 낼 돈의 옅은 한 장이 손에서 접시의 제자리로 천천히 건너가 보인다(되풀이. 진짜 돈은 손에 그대로 있다)
    { const on = level >= 3 && tg && tg.ghost && PY.hand.length && !F.busy; if (on) { const src = PY.hand[PY.hand.length - 1];
        if (!GH.m || GH.src !== src) { if (GH.m) scene.remove(GH.m); GH.m = src.clone(true); GH.m.traverse((o) => { if (o.isMesh) { const ms = (Array.isArray(o.material) ? o.material : [o.material]).map((m) => { const k = m.clone(); k.transparent = true; k.depthWrite = false; return k; }); o.material = Array.isArray(o.material) ? ms : ms[0]; o.raycast = () => {}; } }); GH.src = src; GH.t = 0; scene.add(GH.m); }
        GH.t = (GH.t + dt) % 3.4; const k = Math.min(1, GH.t / 1.5), e = k * k * (3 - 2 * k), to = tray.localToWorld(tray.userData.slot(PY.placed, PY.slotN).clone()), fade = GH.t < 0.25 ? GH.t / 0.25 : GH.t > 2.6 ? Math.max(0, 1 - (GH.t - 2.6) / 0.6) : 1;
        GH.m.visible = true; GH.m.position.lerpVectors(src.position, to, e).add(V(0, Math.sin(e * Math.PI) * 0.07, 0)); GH.m.quaternion.copy(src.quaternion).slerp(IDQ, e); GH.m.scale.setScalar(FAN + (BS() - FAN) * e); GH.m.traverse((o) => { if (o.isMesh) for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.opacity = 0.62 * fade; }); }
      else if (GH.m) { scene.remove(GH.m); GH.m = null; GH.src = null; } }
    // 다 팔린 자리: 본보기 친구가 해 보일 것이 없다(빈 자리다). 도움의 맨 끝 칸에서는 아이가 스스로 손을 들고 묻는다(끝까지 가만히 있어도 길이 막히지 않게. 도움 셋으로 적힌다)
    if (level >= 3 && key === '4sold' && !F.busy && t - HP.demoAt > 6) { HP.demoAt = t; act(); }
    friendTick(dt, t);
  }

  // 시작에서 아이가 골랐다(고르기 판): 그 물건이 살 것이 되고, 쪽지 없이 바로 2단계로 이어진다(고른 그림이 할 일 카드가 되어 왼쪽 위로 간 뒤에 부른다)
  function begin(id) {
    if (!F.hold) return false; F.hold = false;
    if (Array.isArray(id)) { LST.ids = id.slice(); LST.left = LST.ids.map((_, i) => i); useEntry(0); } else if (id && id !== cur.id) { LST.ids = [id]; LST.left = [0]; useEntry(0); }      // 고른 것들이 목록이 된다
    shootNote(); note.visible = false; N.zoom = 0; N.up = 0; G.kid.reach = 0; if (g && g.card() !== 'off') g.goal('skip', noteUrl);
    setStep(2); c.hint(true); return true;
  }
  if (F.hold) note.visible = false;
  // 지금 누를 곳의 자리(확인용: 곳을 찾아 누르기로 끝까지 가 보는 도구가 읽는다)
  const targetAt = () => { const f = TARGETS[String(F.step) + (F.sub || '')] || TARGETS[F.step]; try { const t = f && f(); return !t ? null : t.stand && F.step !== 2 ? B(t.stand[0], t.stand[1], 0.05) : t.pos ? V().copy(t.pos) : null; }      /* 걸어가는 걸음(찾기 · 줄 · 나가기)은 바닥의 고리 자리 */ catch (_) { return null; } };
  return { targetAt, auto1, coldOn: () => F.step === 4 && hasDoor() && at(cur.stand, 0.5) && !kid.path, pay: PY, payWith, bagWith, payPics, bundlePic, payView: PAYV, tray, begin, list: LST, many, basket: BK, listPic, frames, choosing: () => F.step === 4 && choosing() && at(cur.stand, 0.45) && !kid.path && !F.busy, choose: CH, get group() { return GRP; }, shoot: shootNote, shootItem, thumbs: shootThumbs, tick, tap, act, ask, state: F, help: HP, on: (f) => listeners.push(f), gestures: G, redrawNote: () => drawNote(noteImg), noteUrl: () => noteUrl, aims: AIMS, cur, useItem, views: VIEWS, line: LINEK, get sold() { return SOLD; }, setSold, noteMesh: note, homeBag: () => makeBag(c.shop), soldPick, soldDrop, customerAt: () => [cu.x, cu.y, cu.yaw], handAt: () => { pose(actors.kid, G.kid, 0); const h = handOf(actors.kid); return [h.x, -h.z, h.y]; }, long: LONG };
}
