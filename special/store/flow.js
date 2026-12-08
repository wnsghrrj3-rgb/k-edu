// 우유 사기 여덟 단계. 장면(scene.js)이 준 것들로 물건 · 손짓 · 사람의 움직임을 엮는다.
//   1 살 것 보기(쪽지) → 2 들어가기 → 3 냉장고로 → 4 우유 집기 → 5 줄 서기 → 6 기다리기 → 7 올려놓기 → 8 계산하고 인사하고 나가기 → 끝
// 틀림은 없다. 다른 곳을 누르면 눌러야 할 곳이 은은하게 밝아질 뿐이다.
import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

export function createFlow(c) {
  const { B, scene, camera, SP, data, actors, play, nav, kid, st, S, cam } = c;
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const F = { step: 1, sub: '', busy: false, idle: 0, pending: null, done: false };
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
  const G = { kid: { reach: 0, T: V(), carry: 0, bow: 0 }, clerk: { reach: 0, T: V(), wave: 0, bow: 0 }, customer: { reach: 0, T: V() } };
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
  const milk = c.protoGroup('milk_white'); milk.visible = false; milk.scale.setScalar(1.3); scene.add(milk);   // 손에 든 것이 보이게 조금 크게
  const M = { at: 'shelf' };                       // shelf | hand | free
  const card = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.004, 0.054), new THREE.MeshStandardMaterial({ color: 0x2f7f86, roughness: 0.35 })); card.visible = false; scene.add(card);
  { const st2 = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.0045, 0.012), new THREE.MeshStandardMaterial({ color: 0xf3e6c0, roughness: 0.4 })); st2.position.z = 0.012; card.add(st2); }
  const K = { at: 'none' };                        // none | hand | free
  const items = ['pet_water', 'can_cider', 'tri_tuna'].map((n) => { const g = c.protoGroup(n); g.visible = false; scene.add(g); return g; });
  // 우유: 우유 칸 맨 앞줄, 아이 손이 닿는 높이의 한 갑
  const mw = data.inst_cold.milk_white; let pickI = 0, best = 1e9;
  for (let i = 0; i < mw.length; i += 4) { if (mw[i] < SP.milk_door[0] || mw[i] > SP.milk_door[1] || mw[i + 2] > 1.1) continue; const d = Math.hypot(mw[i] - SP.milk_stand[0], mw[i + 1] - SP.milk_stand[1]) + Math.abs(mw[i + 2] - 0.78) * 0.5; if (d < best) { best = d; pickI = i / 4; } }
  const milkAt = B(mw[pickI * 4], mw[pickI * 4 + 1], mw[pickI * 4 + 2]);
  const standFace = Math.atan2(mw[pickI * 4] - SP.milk_stand[0], -(mw[pickI * 4 + 1] - SP.milk_stand[1]));
  // 쪽지: 살 것(우유) 그림 하나. 그림은 냉장고의 그 우유를 찍은 것이다
  const noteTex = new THREE.CanvasTexture(Object.assign(document.createElement('canvas'), { width: 256, height: 320 })); noteTex.colorSpace = THREE.SRGBColorSpace;
  const drawNote = (img) => { const g = noteTex.image.getContext('2d'); g.fillStyle = '#fbf7ec'; g.fillRect(0, 0, 256, 320); if (img) g.drawImage(img, 18, 30, 220, 260); g.strokeStyle = 'rgba(60,70,80,0.18)'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 314); noteTex.needsUpdate = true; };
  drawNote(null);
  const note = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.2125), new THREE.MeshBasicMaterial({ map: noteTex, side: THREE.DoubleSide, toneMapped: false })); scene.add(note);
  const N = { zoom: 0, up: 1 };
  function shootNote() {
    const x = mw[pickI * 4], y = mw[pickI * 4 + 1], z = mw[pickI * 4 + 2];
    const url = c.snapshot([x + 0.02, y - 0.2, z + 0.09, x, y, z + 0.055], 220, 260, 30);
    const im = new Image(); im.onload = () => drawNote(im); im.src = url;
  }

  // ── 눌러야 할 곳의 은은한 빛(깜빡이지 않는다. 잠깐 기다린 뒤 천천히 밝아져 그대로 있다)
  const haloTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 8, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,214,110,0.10)'); gr.addColorStop(0.5, 'rgba(255,208,96,0.75)'); gr.addColorStop(0.72, 'rgba(255,214,120,0.35)'); gr.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(cv); })();
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); halo.renderOrder = 9; scene.add(halo);
  const H = { on: 0, at: null, size: 0.4 };
  const near = (p, nx, ny, r) => { const s = V().copy(p).project(camera); return s.z < 1 && Math.hypot((s.x - nx) * camera.aspect, s.y - ny) < r; };

  // ── 자리들
  const CT = B(2.66, 2.92, 0.947), CC = B(3.02, 2.86, 1.05), CPAY = [2.2, 2.86], LINE1 = [1.85, 2.55], LINE2 = [1.85, 3.65], DOORIN = [0.6, 1.15];
  const FRIDGE = B((SP.milk_door[0] + SP.milk_door[1]) / 2, 8.2, 1.15), DOORC = B(0.6, 0.05, 1.2);
  const at = (p, r = 0.5) => !kid.path && Math.hypot(kid.x - p[0], kid.y - p[1]) < r;

  // ── 손님
  const cu = { x: SP.customer[0], y: SP.customer[1], yaw: SP.customer[2], path: null, seg: 0, end: null, gone: false, atCounter: false };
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
    const from = nav.nearest(cu.x, cu.y, 1.5), to = nav.nearest(LINE1[0], LINE1[1], 1); const p = (from && to && nav.path(from, to)) || [LINE1];
    cuGo(p.length ? p : [LINE1], () => { cu.want = Math.PI / 2; cu.atCounter = true; items.forEach((it, i) => { it.visible = true; it.scale.setScalar(1); it.position.copy(B(2.66, 2.2 + i * 0.2, 0.947)); }); });
  }
  function customerLeaves() {
    const from = nav.nearest(cu.x, cu.y, 1.5), to = nav.nearest(0.75, 1.0, 1); const p = (from && to && nav.path(from, to)) || [];
    cu.atCounter = false; cuGo([...p, [0.75, 0.2], [0.8, -1.3], [3.2, -2.0], [7.5, -2.2]], () => { cu.gone = true; actors.customer.holder.visible = false; });
  }

  // ── 단계마다 「이 단계의 일」(누르기가 맞으면 이것을 부른다. 자동 확인도 이것을 부른다)
  function act() {
    if (F.busy || F.done) return false;
    const s = F.step;
    if (s === 1) {            // 쪽지를 크게 보았다가 내린다
      tw(0.7, (k) => { N.zoom = k; }); wait(2.4); tw(0.7, (k) => { N.zoom = 1 - k; }); tw(0.6, (k) => { N.up = 1 - k; G.kid.reach = 1 - k; }, () => { note.visible = false; setStep(2); c.hint(true); });
      return true;
    }
    if (s === 2) return c.enter();
    if (s === 3) return c.walkTo(SP.milk_stand[0], SP.milk_stand[1], standFace);
    if (s === 4) {
      if (!at(SP.milk_stand, 0.45)) { F.pending = 4; return c.walkTo(SP.milk_stand[0], SP.milk_stand[1], standFace); }
      kid.want = standFace; G.kid.T.copy(milkAt).add(V(0, 0.06, 0));
      tw(0.9, (k) => c.fridge(k)); tw(0.7, (k) => { G.kid.reach = k; }, () => { c.hideInst('milk_white', true, pickI); milk.visible = true; milk.position.copy(milkAt); M.at = 'free'; });
      { const p0 = V(); tw(0.6, (k) => { if (k < 0.02) p0.copy(milk.position); milk.position.lerpVectors(p0, handOf(actors.kid), k); }, () => { M.at = 'hand'; }); }
      tw(0.7, (k) => { G.kid.reach = 1 - k; G.kid.carry = k; }); tw(0.9, (k) => c.fridge(1 - k), () => { setStep(5); customerToCounter(); });
      return true;
    }
    if (s === 5) return c.walkTo(LINE2[0], LINE2[1], 0);
    if (s === 6) return false;                                         // 기다리는 단계는 누르지 않는다
    if (s === 7) {
      if (!at(CPAY, 0.45)) { F.pending = 7; return c.walkTo(CPAY[0], CPAY[1], Math.PI / 2); }
      kid.want = Math.PI / 2; G.kid.T.copy(CT).add(V(0, 0.1, 0));
      tw(0.7, (k) => { G.kid.reach = k; G.kid.carry = 1 - k; }, () => { M.at = 'free'; });
      { const p0 = V(); tw(0.5, (k) => { if (k < 0.02) p0.copy(milk.position); milk.position.lerpVectors(p0, CT, k); milk.rotation.y = 0; }); }
      tw(0.6, (k) => { G.kid.reach = 1 - k; G.clerk.bow = Math.sin(k * Math.PI) * 0.45; }, () => { K.at = 'hand'; card.visible = true; });
      tw(0.6, (k) => { G.kid.carry = k * 0.85; }, () => setStep(8, 'card'));
      return true;
    }
    if (s === 8 && F.sub === 'card') {      // 카드를 건넨다 → 점원이 찍는다 → 우유와 카드가 돌아온다
      G.kid.T.copy(CC); G.clerk.T.copy(CC);
      tw(0.8, (k) => { G.kid.reach = k; G.kid.carry = 0.85 * (1 - k); G.clerk.reach = k; }, () => { K.at = 'free'; });
      { const p0 = V(); tw(0.4, (k) => { if (k < 0.02) p0.copy(card.position); card.position.lerpVectors(p0, CC, k); }); }
      tw(0.6, (k) => { G.kid.reach = 1 - k; });
      { const a = V().copy(CT), b = B(3.0, 2.62, 0.947); tw(0.9, (k) => { milk.position.lerpVectors(a, b, k); }); wait(0.7); tw(0.9, (k) => { milk.position.lerpVectors(b, a, k); }); }
      { const p0 = V(), p1 = B(2.64, 3.1, 0.95); tw(0.7, (k) => { if (k < 0.02) p0.copy(card.position); card.position.lerpVectors(p0, p1, k); card.rotation.set(0, 0.3, 0); G.clerk.reach = 1 - k; }, () => setStep(8, 'take')); }
      return true;
    }
    if (s === 8 && F.sub === 'take') {      // 우유와 카드를 받는다
      G.kid.T.copy(CT).add(V(0, 0.1, 0));
      tw(0.7, (k) => { G.kid.reach = k; }, () => { card.visible = false; K.at = 'none'; });
      { const p0 = V(); tw(0.5, (k) => { if (k < 0.02) p0.copy(milk.position); milk.position.lerpVectors(p0, handOf(actors.kid), k); }, () => { M.at = 'hand'; }); }
      tw(0.7, (k) => { G.kid.reach = 1 - k; G.kid.carry = k; }, () => setStep(8, 'bye'));
      return true;
    }
    if (s === 8 && F.sub === 'bye') {       // 인사하고 문으로 나간다
      tw(1.5, (k) => { G.kid.bow = Math.sin(k * Math.PI); G.clerk.wave = Math.sin(Math.min(1, k * 1.2) * Math.PI); });
      tw(0.9, (k) => { G.clerk.wave = Math.max(G.clerk.wave, Math.sin(k * Math.PI) * 0.9); }, () => { G.clerk.wave = 0; F.sub = 'leave'; c.walkTo(DOORIN[0], DOORIN[1], 0); });
      return true;
    }
    return false;
  }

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
    cam.pos.set(0, 0, 0).addScaledVector(out.c0, u * u).addScaledVector(c.camC, 2 * u * e).addScaledVector(c.camA, e * e); cam.look.lerpVectors(out.l0, c.lookA, e);
    if (out.k >= 1 && !out.end) { out.end = true; play(actors.kid, 'idle', 0.4); st.doorTo = 0;
      wait(0.5); tw(0.9, (k) => { { const f = fwdOf(actors.kid); G.kid.T.copy(actors.kid.holder.position).addScaledVector(f, 0.3).addScaledVector(V().crossVectors(f, UP), 0.2).add(V(0, 1.3, 0)); } G.kid.reach = k * 0.8; G.kid.carry = 1 - k * 0.5; }, () => { F.done = true; setStep(9); }); }
  }

  // ── 누르기. true 를 돌려주면 장면은 더 하지 않는다
  function tap(nx, ny, spotName) {
    if (F.done) return true;
    if (F.busy || out) return true;
    const s = F.step; let ok = false;
    if (s === 1) { if (near(note.position, nx, ny, 0.2)) return act(); return false; }      // 문을 바로 눌러도 된다(장면이 받는다)
    if (s === 3 || s === 5) return false;                                                      // 걸어 다니는 단계: 장면에 맡긴다(정한 곳이든 아무 데나든)
    if (s === 4) ok = spotName === 'milk' || near(milkAt, nx, ny, 0.2);
    else if (s === 6) { F.poke = 3; return true; }
    else if (s === 7) ok = spotName === 'counter' || near(CT, nx, ny, 0.22);
    else if (s === 8 && F.sub === 'card') ok = near(card.position, nx, ny, 0.2) || spotName === 'counter' || near(CC, nx, ny, 0.2);
    else if (s === 8 && F.sub === 'take') ok = near(milk.position, nx, ny, 0.22) || spotName === 'counter';
    else if (s === 8 && F.sub === 'bye') ok = spotName === 'door' || near(DOORC, nx, ny, 0.3);
    else if (s === 8) return true;
    if (ok) act(); else F.idle = Math.max(F.idle, WAIT);    // 다른 곳을 누르면 기다리지 않고 바로 도와준다
    return s >= 6 || ok || (s === 4 && at(SP.milk_stand, 0.45));
  }

  let waitT = 0, wi = 0;
  function tick(dt) {
    const t = st.t;
    runQ(dt); cuTick(dt);
    // 들어오면 3단계
    if (F.step <= 2 && st.phase !== 'front') { if (F.step === 1) { q.length = 0; N.zoom = 0; note.visible = false; G.kid.reach = 0; } if (st.phase === 'inside') setStep(3); else if (F.step === 1) setStep(2); }
    if (F.step === 3 && at(SP.milk_stand, 0.45)) { kid.want = standFace; setStep(4); }
    if (F.step === 5 && at(LINE2, 0.4)) { kid.want = 0; setStep(6); waitT = 0; wi = 0; }
    if (F.pending && !kid.path && !F.busy) { const p = F.pending; F.pending = null; if (p === F.step) act(); }
    // 6 기다리기: 앞사람의 물건 셋이 하나씩 계산된다 → 앞사람이 나간다 → 한 칸 나아간다
    if (F.step === 6 && cu.atCounter && !F.busy) {
      if (wi < items.length) { const it = items[wi++], a = it.position.clone(), b = B(3.02, 2.5, 0.947); G.clerk.T.copy(b).add(V(0, 0.12, 0));
        wait(0.9); tw(0.5, (k) => { G.clerk.reach = k * 0.9; }); tw(0.9, (k) => { it.position.lerpVectors(a, b, k); }); tw(0.45, (k) => { it.scale.setScalar(1 - k); G.clerk.reach = 0.9 * (1 - k); }, () => { it.visible = false; }); }
      else { wait(0.7); then(() => { customerLeaves(); }); wait(1.6); then(() => { F.sub = 'step'; c.walkTo(LINE1[0], LINE1[1], Math.PI / 2); }); wi = 99; cu.atCounter = false; }
    }
    if (F.step === 6 && F.sub === 'step' && at(LINE1, 0.3)) setStep(7);
    if (F.step === 8 && F.sub === 'leave' && at(DOORIN, 0.4) && !out) startOut();
    if (out) outTick(dt);
    if (st.door < 0.3 && cu.path && !cu.gone && cu.y < 1.9 && cu.y > -0.6 && !cu.atCounter && wi === 99) st.doorTo = 1;
    if (wi === 99 && !out && (cu.gone || cu.y < -1.0) && st.doorTo === 1 && F.step < 8) st.doorTo = 0;

    kid.side = F.step === 4 ? 0.15 : F.step >= 7 && F.step <= 8 && F.sub !== 'leave' ? 1.05 : 0.36;
    // 우유를 집을 때는 냉장고 앞 통로에서 옆으로 본다(아이 몸이 우유를 가리지 않게)
    kid.camFix = F.step === 4 && at(SP.milk_stand, 0.5) ? { pos: [SP.milk_stand[0] + 1.25, 7.72, 1.32], look: [SP.milk_stand[0] - 0.35, 8.3, 0.8] } : null;
    // 손짓
    pose(actors.kid, G.kid, t); pose(actors.clerk, G.clerk, t); pose(actors.customer, G.customer, t);
    // 손에 든 것
    if (actors.kid) { const h = handOf(actors.kid), f = fwdOf(actors.kid);
      if (M.at === 'hand') { milk.position.copy(h).addScaledVector(f, 0.035).add(V(0, -0.03, 0)); milk.rotation.y = actors.kid.holder.rotation.y; }
      if (K.at === 'hand') { card.position.copy(h).addScaledVector(f, 0.05).add(V(0, 0.02, 0)); card.rotation.set(0, actors.kid.holder.rotation.y, 0); }
      // 쪽지: 오른손에 들어 올린다. 누르면 카메라 앞으로 커졌다가 돌아간다
      if (F.step === 1 && note.visible) {
        const right = V().crossVectors(f, UP), base = actors.kid.holder.position;
        G.kid.T.copy(base).addScaledVector(right, 0.34).addScaledVector(f, 0.12).add(V(0, 1.02, 0)); if (!F.busy) G.kid.reach += (1 - G.kid.reach) * Math.min(1, dt * 2);
        const hp = handOf(actors.kid).add(V(0, 0.12 * N.up, 0)), dir = V(); camera.getWorldDirection(dir);
        const big = V().copy(camera.position).addScaledVector(dir, 0.62); const z = ease(N.zoom);
        note.position.lerpVectors(hp, big, z); note.quaternion.copy(camera.quaternion); note.scale.setScalar(1 + z * 1.1);
      }
    }
    help(dt, t);
  }

  // ── 도움 4단계: 0 기다림 → 1 밝힘 → 2 발자국과 짧은 말 → 3 본보기 친구. 틀림은 없고, 도움만 한 칸씩 늘어난다.
  //    혼자 해내면 다음번에는 한 칸 낮은 도움에서 시작한다(이 기기에만 적어 둔다)
  const WAIT = 3, GAP = 9, HKEY = 'kedu-sp:help:v1';
  let stored = {}; try { stored = JSON.parse(localStorage.getItem(HKEY) || '{}') || {}; } catch (_) {}
  const HP = { key: '', base: 1, max: 0, level: 0, said: false, demoAt: -99 };
  const TARGETS = {
    1: () => ({ pos: note.position, size: 0.5, say: '쪽지를 봐요' }),
    2: () => ({ pos: B(0.6, -0.12, 1.2), size: 1.6, stand: [0.6, -0.45], say: '문을 눌러요' }),
    3: () => ({ pos: FRIDGE, size: 1.3, stand: SP.milk_stand, say: '냉장고로 가요' }),
    4: () => ({ pos: milkAt, size: 0.36, say: '우유를 집어요' }),
    5: () => ({ pos: B(LINE2[0], LINE2[1], 0.05), size: 0.9, stand: LINE2, say: '줄 끝에 서요' }),
    '8card': () => ({ pos: card.position, size: 0.34, say: '카드를 내요' }),
    7: () => ({ pos: CT, size: 0.55, say: '우유를 올려놓아요' }),
    '8take': () => ({ pos: milk.position, size: 0.36, say: '우유를 받아요' }),
    '8bye': () => ({ pos: DOORC, size: 1.6, stand: DOORIN, say: '인사하고 문으로 가요' }),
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
    fq.push({ d: 0, t: 0, end: () => { GF.T.copy(tg.pos); const p = friend.holder.position, dx = tg.pos.x - p.x, dz = tg.pos.z - p.z; if (Math.hypot(dx, dz) > 0.15) FR.want = Math.atan2(dx, dz); } });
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
    const s = F.step, key = String(s === 8 ? s + F.sub : s), mk = TARGETS[key];
    if (key !== HP.key) {                                  // 단계가 바뀜: 앞 단계에서 쓴 도움을 적어 두고 새로 시작
      if (HP.key && TARGETS[HP.key]) { stored[HP.key] = Math.max(1, (HP.max || HP.base) - 1); try { localStorage.setItem(HKEY, JSON.stringify(stored)); } catch (_) {} }
      HP.key = key; HP.base = Math.min(3, Math.max(1, stored[key] ?? 1)); HP.max = 0; HP.said = false; HP.demoAt = -99; F.idle = 0; stopDemo();
    }
    F.idle += dt; F.poke = Math.max(0, (F.poke || 0) - dt);
    const quiet = F.busy || kid.path || out || F.done || !mk || (s === 1 && N.zoom > 0) || (s === 2 && st.phase !== 'front');
    if (quiet && !FR.on) F.idle = Math.min(F.idle, 0.5);
    const tg = mk ? mk() : null;
    const level = quiet || F.idle < WAIT ? 0 : Math.min(3, HP.base + Math.floor((F.idle - WAIT) / GAP));
    HP.level = level; HP.max = Math.max(HP.max, level);
    // 1 밝힘
    let hOn = level >= 1 ? 1 : 0, hPos = tg && tg.pos, hSize = tg ? tg.size : 0.4;
    if (s === 6 && F.poke > 0) { hOn = 1; hPos = B(kid.x, kid.y, 0.05); hSize = 0.9; }
    H.on += (hOn - H.on) * Math.min(1, dt * 1.2); if (hPos) { halo.position.copy(hPos); halo.scale.setScalar(hSize); halo.quaternion.copy(camera.quaternion); } halo.material.opacity = H.on * 0.85;
    // 2 발자국과 짧은 말(한 번)
    if (level >= 2 && tg) { if (FP.key !== key + '|' + HP.said) { layFootprints(tg); FP.key = key + '|' + HP.said; } if (!HP.said) { HP.said = true; layFootprints(tg); FP.key = key + '|true'; c.say && c.say(tg.say); } }
    FP.on += ((level >= 2 ? 1 : 0) - FP.on) * Math.min(1, dt * 1.5); fpMat.opacity = FP.on * 0.8; if (FP.on < 0.01 && level < 2) steps.forEach((m) => { m.visible = false; });
    // 3 본보기 친구(해 보이고 사라진다. 그래도 가만히 있으면 얼마 뒤 한 번 더)
    if (level >= 3 && tg && !FR.on && t - HP.demoAt > 16) { HP.demoAt = t; demo(tg); }
    if (quiet && FR.on) stopDemo();
    friendTick(dt, t);
  }

  return { shoot: shootNote, tick, tap, act, state: F, help: HP, on: (f) => listeners.push(f), gestures: G };
}
