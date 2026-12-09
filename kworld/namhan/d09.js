/* 남한산성 · 아흐레째 「격문」(설계 v1 큰판셋 C-5 「9 · 격문」)
   그믐 밤 행궁 마루 — 성 밖 군사들에게 보낼 격문을 쓴다(반짝이는 점을 차례로 그어 「격」 한 글자, 나머지는 내관이 받아 적는다) →
   카드(막동이가 손을 든다 · 날랜 전령 · 둘 다) → 서쪽 성벽 암문 위에서 청 순찰 횃불 무리가 지나간 틈에 「지금!」 등불 신호 →
   빠져나가면 먼 산등성이에서 등불이 세 번 깜박이고, 들킬 뻔하면 엎드렸다가 돌아와 동트기 전에 한 번 더.
   넘기는 값: d9('mak' | 'run' | 'two') · gyeok('ok' | 'late' | 'back') · makOut(막동이가 성 밖으로 나갔으면 1). 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function d09(c) {
  const { S, THREE, scene, say, cmd, val, pad, pads, ppl, choose, SFX, PLACES, fort, ringAt, R, WALL_H, angD, glow, later, endChapter, ART, art, H } = c;
  const P = PLACES.palace, v0 = JSON.parse(JSON.stringify(S.v)), t0 = JSON.parse(JSON.stringify(S.tags));
  const WRITE_T = 40, TRY_T = 24, PV = 3.0;   /* 붓 시간 · 내관이 대신 신호하기까지 · 순찰 걸음(m/s) */
  const ch = { title: '격문', place: '행궁 마루 · 서쪽 성벽 암문', when: '아흐레째 · 그믐 밤', goal: '성 밖 군사들에게 보낼 격문을 쓰고, 청 순찰 횃불 사이로 전령을 내보낸다', len: 150, idle: '' };
  const st = { ph: 'walk', ink: 0, wT: 0, autoInk: false, who: null, onWall: false, tryN: 0, tryT: 0, pt: 0, running: false, result: null, done: false, hold: false, holdT: 0, hinted: false };
  ch.st = st;
  c.setLight({ sun: [0x6a78a8, 0.22], hemi: [0x3a4462, 0.62, 0x1a1e2a], fog: [0x161c2c, 34, 230], sky: [0x060a16, 0x1a2238, 0x8890b0, [-0.3, 0.2, 0.6], 0.12], clouds: [0x262e44, 0.5], exp: 1.32, snow: [0.12, 0.6] });

  const objs = [], lights = [], dist = (a, b, x, z) => Math.hypot(a - x, b - z);
  const add = (o, x, z, ry = 0, y = null) => { o.position.set(x, y != null ? y : H(x, z), z); o.rotation.y = ry; scene.add(o); objs.push(o); return o; };
  const box = (w, h, d, col, y = 0, em) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, emissive: em || 0x000000 })); m.position.y = y + h / 2; m.castShadow = true; return m; };
  const grp = (...ms) => { const g = new THREE.Group(); for (const m of ms) g.add(m); return g; };
  const prop = (n, fb) => (ART[n] ? art(n) : fb());
  const light = (col, i, d, x, y, z) => { const L = new THREE.PointLight(col, i, d, 1.4); L.position.set(x, y, z); scene.add(L); lights.push(L); return L; };
  const spr = (x, y, z, s, col) => { const g = glow(scene, x, y, z, s, col); g.material.fog = false; objs.push(g); return g; };

  /* ───── 행궁 마루 앞 — 붓 · 벼루 · 종이 · 촛불 · 병풍 ───── */
  const D = [P.x, P.z + 10.6], K = [P.x, P.z + 12.1], hD = H(D[0], D[1]);
  add(prop('nh_mat', () => grp(box(2.6, 0.04, 2.2, 0x8a6a3a))), D[0], D[1] + 0.5);   /* 돗자리 */
  add(prop('nh_desk', () => grp(box(0.92, 0.06, 0.44, 0x5a3a24, 0.26), box(0.08, 0.26, 0.4, 0x4a3020, 0))), D[0], D[1], 0);
  const top = hD + 0.32;
  add(prop('nh_paper', () => grp(box(0.5, 0.01, 0.36, 0xf0e6c8))), D[0] - 0.06, D[1] + 0.02, 0, top);
  add(prop('nh_inkstone', () => grp(box(0.2, 0.04, 0.14, 0x26262a))), D[0] + 0.33, D[1] - 0.06, 0, top);
  add(prop('nh_brush', () => grp(box(0.27, 0.02, 0.02, 0x6a4a2a))), D[0] + 0.3, D[1] + 0.12, 0.3, top);
  add(prop('nh_candle', () => grp(box(0.08, 0.38, 0.08, 0xf2ead8))), D[0] - 0.38, D[1] - 0.12, 0, top);
  const flame = spr(D[0] - 0.38, top + 0.47, D[1] - 0.12, 0.7, 0xffb860);
  const candleL = light(0xffb050, 16, 12, D[0] - 0.38, top + 0.9, D[1] - 0.12);
  add(prop('nh_screen', () => grp(box(2.4, 1.6, 0.08, 0xd8c8a0))), D[0], D[1] - 1.4, 0);
  const posts = [[P.x - 4.4, P.z + 12.6], [P.x + 4.4, P.z + 12.6]];
  for (const [x, z] of posts) { add(prop('nh_lantern_post', () => grp(box(0.16, 2.1, 0.16, 0x4a3426), box(0.4, 0.4, 0.4, 0xf0d8a0, 2.0, 0x8a5a20))), x, z, 0); spr(x, H(x, z) + 2.15, z, 1.6, 0xffc070); }
  light(0xffb060, 10, 16, P.x, H(P.x, P.z + 12.6) + 2.4, P.z + 12.6);
  const brz = [P.x + 5.8, P.z + 16.4]; add(prop('nh_brazier', () => grp(box(0.8, 0.5, 0.7, 0x3a3230))), brz[0], brz[1], 0); c.makeFire(brz[0], brz[1], { s: 0.3, light: false });
  pad('desk', K[0], K[1], 0xffcf4d, 2.2);

  /* ───── 사람 ───── */
  S.px = P.x + 2; S.pz = P.z + 26; S.pdir2 = Math.PI; ch.yaw = S.pdir2 + Math.PI;
  const nae = ppl.cast('nae', S.px - 1.5, S.pz + 1.5, 0, { lantern: true }); nae.quiet = true; nae.speed = 5.4;
  const lamp = light(0xffc070, 18, 22, nae.x, 2, nae.z);
  const kim = ppl.cast('kim', P.x - 3.2, P.z + 12.9, 0); kim.look = 'me'; kim.quiet = true;
  const choi = ppl.cast('choi', P.x - 4.6, P.z + 11.6, 0); choi.look = 'me'; choi.quiet = true;
  const gen = ppl.cast('gen', P.x + 3.2, P.z + 12.9, 0); gen.look = 'me'; gen.quiet = true;
  const mak = ppl.cast('mak', P.x + 4.4, P.z + 11.2, 0); mak.look = 'me'; mak.quiet = true; mak.speed = 5.4;
  const runner = ppl.cast('run', P.x + 5.6, P.z + 12.6, 0, { name: '날랜 전령', role: '발 빠른 군사' }); runner.look = 'me'; runner.quiet = true; runner.speed = 6.6;
  mak.spd = 5.4; mak.D = 10; mak.dth = -0.012; mak.delay = 0;
  runner.spd = 6.6; runner.D = 14; runner.dth = 0.014; runner.delay = 0;

  /* ───── 서쪽 성벽 암문 ───── */
  const TA = Math.PI - 0.15, live = fort.segs.filter((q) => !q.broken);
  const nearSeg = (a) => live.reduce((b, q) => (Math.abs(angD(q.th, a)) < Math.abs(angD(b.th, a)) ? q : b));
  const seg = nearSeg(TA), th = seg.th, nb = nearSeg(th + 0.078), topY = nb.y + WALL_H;
  const at = (k, dth = 0) => ringAt(th + dth, k);
  const hidden = [];
  if (ART.nh_secret_gate) {
    /* 성벽 조각 하나를 암문으로 바꾼다(그 칸만 크기 0 — 끝나면 되돌린다) */
    const M = new THREE.Matrix4(), Z = new THREE.Matrix4().makeScale(0, 0, 0), v = new THREE.Vector3();
    scene.traverse((o) => { if (!o.isInstancedMesh) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); v.setFromMatrixPosition(M); if (Math.abs(v.x - seg.x) < 0.6 && Math.abs(v.z - seg.z) < 0.6) { hidden.push([o, i, M.clone()]); o.setMatrixAt(i, Z); o.instanceMatrix.needsUpdate = true; } } });
    const g = add(art('nh_secret_gate'), seg.x, seg.z, seg.ry, seg.y); g.scale.set(seg.s, 1, 1);
  } else {
    const o = at(1, 0), ox = o[0] + Math.cos(th) * 1.34, oz = o[1] + Math.sin(th) * 1.34;
    add(grp(box(2.1, 2.7, 0.1, 0x8a8478), box(1.4, 2.2, 0.14, 0x101014)), ox, oz, seg.ry, H(ox, oz) - 0.1);
  }
  /* 암문 밖 비탈의 나무를 잠깐 비운다(숲 BatchedMesh 의 그 칸만 숨김 — 끝나면 되돌린다) */
  const treesOff = [];
  { const M = new THREE.Matrix4(), v = new THREE.Vector3();
    scene.traverse((o) => { if (!o.isBatchedMesh) return; const n = o.instanceCount != null ? o.instanceCount : (o._instanceInfo || []).length; for (let i = 0; i < n; i++) { try { if (!o.getVisibleAt(i)) continue; o.getMatrixAt(i, M); } catch (e) { continue; } v.setFromMatrixPosition(M); const [a, r] = c.polar(v.x, v.z), d = r - R(a); if (d > 4 && r < R(a) * 1.62 && Math.abs(angD(a, th)) < 0.42) { o.setVisibleAt(i, false); treesOff.push([o, i]); } } }); }
  const WP = at(0.935, 0.05); pad('wall', WP[0], WP[1], 0xffcf4d, 2.2);
  const KS = ringAt(th + 0.078, 0.995);   /* 성벽 위 임금 자리(암문 옆 조각) */
  const onTop = (x, z) => (st.onWall && dist(x, z, KS[0], KS[1]) < 4 ? topY : null);
  ch.ground = (x, z) => onTop(x, z);
  const wallSol = [0.035, 0.12].map((d) => { const q = ringAt(th + d, 0.99); const p = ppl.cast('sol', q[0], q[1], seg.ry + Math.PI, { spear: false }); p.pose = 'kneel'; p.quiet = true; p.yAt = (x, z) => (st.onWall ? topY : null); p.m.visible = false; return p; });

  /* ───── 청 순찰 — 횃불 무리 둘이 성 밖 비탈 길을 돈다 ───── */
  const RK = 1.22, Rk = R(th) * RK, L = 140, MID = L / 2, G0 = [MID - 12, MID - 12 + L / 2];
  const uPos = (u) => ringAt(th + (u - MID) / Rk, RK);
  const uOf = (g, i, t) => (((PV * t + G0[g] - 3.2 * i) % L) + L) % L;
  const pat = [0, 1].flatMap((g) => [0, 1, 2].map((i) => { const [x, z] = uPos(uOf(g, i, 0)); const p = ppl.cast('sol', x, z, 0, { name: '청 군사', role: '순찰', shirt: 0x2e3a58, pants: 0x262c3a, spear: false, torch: true }); p.quiet = true; p.g = g; p.i = i; p.speed = PV + 0.6; p.fl = spr(x, H(x, z) + 2.3, z, 2.6, 0xffa040); return p; }));
  const patL = [0, 1].map(() => light(0xff9a40, 9, 18, 0, -50, 0));
  function nearest(t) { let nd = 999; for (let g = 0; g < 2; g++) for (let i = 0; i < 3; i++) { const u = uOf(g, i, t); if (u > 3 && u < L - 3) nd = Math.min(nd, Math.abs(u - MID)); } return nd; }
  function clearFor(t0, T, Dd) { for (let t = t0; t <= t0 + T; t += 0.1) if (nearest(t) < Dd) return false; return true; }
  const crossT = (m) => dist(...at(1.04, m.dth), ...at(RK, m.dth + 0.02)) / m.spd + 0.6;
  const team = () => (st.who === 'mak' ? [mak] : st.who === 'run' ? [runner] : [mak, runner]);
  const okM = (m, t) => clearFor(t + 0.6 + m.delay, crossT(m), m.D + (st.who === 'two' ? 2 : 0));
  ch.safe = () => st.ph === 'watch' && !st.running && team().some((m) => okM(m, st.pt));
  const FP = ringAt(th + 0.07, 1.75), farL = spr(FP[0], H(FP[0], FP[1]) + 3, FP[1], 9, 0xffd070); farL.visible = false;
  const sigL = spr(KS[0], topY + 2.4, KS[1], 5, 0xffd890); sigL.visible = false;

  /* ───── 격문 쓰기 판(HTML) — 반짝이는 점을 차례로 긋는다 · 꾹 누르기 F/Enter ───── */
  const STROKES = [[[14, 22], [42, 22], [40, 36], [33, 52]], [[50, 29], [68, 29]], [[50, 44], [68, 44]], [[71, 11], [71, 59]], [[22, 70], [78, 70], [78, 92]]];
  const dots = [];
  STROKES.forEach((sk, si) => { let first = true; for (let j = 0; j < sk.length - 1; j++) { const [ax, ay] = sk[j], [bx, by] = sk[j + 1], l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(l / 9)); for (let k = first ? 0 : 1; k <= n; k++) dots.push({ x: ax + (bx - ax) * k / n, y: ay + (by - ay) * k / n, s: si, first: first && k === 0 }); first = false; } });
  const css = document.createElement('style'); css.textContent = `
#gyeok{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;flex-direction:column;gap:12px;background:radial-gradient(ellipse at 50% 58%,rgba(255,176,80,.20),rgba(6,8,16,.82) 68%);font-family:inherit;user-select:none;-webkit-user-select:none}
#gyeok .pp{position:relative;width:min(50vh,86vw,400px);aspect-ratio:3/4;background:radial-gradient(ellipse at 30% 18%,#f8f0da,#eadcb6 78%),#eadcb6;border-radius:6px;transform:rotate(-1deg);box-shadow:inset 0 0 0 7px #f1e6c8,inset 0 0 0 9px #9a3a2a,inset 0 0 40px rgba(120,80,30,.25),0 22px 60px rgba(0,0,0,.65);padding:5% 6%;box-sizing:border-box;display:flex;flex-direction:column}
#gyeok .hd{text-align:center;color:#7a2a1e;font-weight:800;font-size:clamp(12px,2.1vh,18px);letter-spacing:.12em;white-space:nowrap;border-bottom:1px solid rgba(154,58,42,.35);padding-bottom:4px}
#gyeok svg{width:100%;aspect-ratio:1;touch-action:none;cursor:crosshair;display:block;margin-top:2%}
#gyeok .nx{transform-box:fill-box;transform-origin:center;animation:gyP .8s ease-in-out infinite}
@keyframes gyP{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.45);opacity:.65}}
#gyeok .ln{color:#2a2018;font-size:clamp(12px,2.1vh,17px);line-height:1.7;text-align:center;opacity:0;transition:opacity .9s;margin-top:auto}
#gyeok .ln.on{opacity:1}
#gyeok .seal{position:absolute;right:8%;bottom:5%;width:13%;aspect-ratio:1;border:3px solid #b8281e;color:#b8281e;font-weight:900;display:flex;align-items:center;justify-content:center;font-size:clamp(11px,1.9vh,16px);border-radius:4px;transform:scale(2.4) rotate(-12deg);opacity:0;transition:all .35s cubic-bezier(.2,1.6,.4,1);background:rgba(184,40,30,.08)}
#gyeok .seal.on{transform:scale(1) rotate(-8deg);opacity:.9}
#gyeok .hp{color:#f4e6c4;font-size:clamp(13px,2.2vh,18px);text-shadow:0 2px 6px #000;text-align:center}
#gyeok .nae{color:#e8c890;font-size:clamp(12px,1.9vh,16px)}
#gyeok .hp kbd{background:#f4e2b0;color:#3a2a10;border-radius:4px;padding:0 6px;font:inherit;font-weight:800}
#gyeok .bar{width:min(50vh,86vw,400px);height:8px;border-radius:5px;background:rgba(255,255,255,.15);overflow:hidden}
#gyeok .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3a2a1a,#1a1410);transition:width .2s}`;
  document.head.appendChild(css);
  const ov = document.createElement('div'); ov.id = 'gyeok';
  const NS = 'http://www.w3.org/2000/svg';
  ov.innerHTML = `<div class="hp nae">내관 — 「전하, 먹을 갈아 두었습니다. 힘 있게 한 글자 — 격.」</div><div class="pp"><div class="hd">격 문 · 성 밖의 군사들에게</div><svg viewBox="0 0 100 100"><g class="gd"></g><g class="ik"></g><g class="dt"></g></svg>
<div class="ln">남한산성은 아직 버티고 있다.<br>이 글을 받는 군사들은<br>성으로 와서 도와 달라.</div><div class="seal">임금</div></div>
<div class="hp">✨ 반짝이는 점을 차례로 이어 그어요 — 「격」 한 글자 · 꾹 누르기 <kbd>F</kbd></div><div class="bar"><i></i></div>`;
  document.body.appendChild(ov);
  const svg = ov.querySelector('svg'), gGd = ov.querySelector('.gd'), gIk = ov.querySelector('.ik'), gDt = ov.querySelector('.dt');
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  for (const sk of STROKES) gGd.appendChild(el('polyline', { points: sk.map((p) => p.join(',')).join(' '), fill: 'none', stroke: '#b8a684', 'stroke-width': 6.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '1.5 3.2', opacity: 0.55 }));
  function drawInk() {
    gIk.innerHTML = ''; gDt.innerHTML = '';
    for (let s = 0; s < STROKES.length; s++) { const pts = dots.slice(0, st.ink).filter((d) => d.s === s); if (pts.length < 1) continue; const pp = pts.map((d) => `${d.x},${d.y}`).join(' ');
      if (pts.length === 1) { gIk.appendChild(el('circle', { cx: pts[0].x, cy: pts[0].y, r: 3.4, fill: '#1b1510' })); continue; }
      gIk.appendChild(el('polyline', { points: pp, fill: 'none', stroke: '#1b1510', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      gIk.appendChild(el('polyline', { points: pp, fill: 'none', stroke: '#4a3a2c', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.35, transform: 'translate(-0.8,-0.8)' })); }
    let num = 0;
    dots.forEach((d, i) => { if (i < st.ink) return; if (d.first) { num = d.s + 1; gDt.appendChild(el('text', { x: d.x - 5.5, y: d.y - 3.6, 'font-size': 4.2, fill: '#9a3a2a', 'font-weight': 800 })).textContent = num; }
      if (i === st.ink) gDt.appendChild(el('circle', { cx: d.x, cy: d.y, r: 3.6, fill: '#ffcf4d', stroke: '#b8801a', 'stroke-width': 0.8, class: 'nx' }));
      else if (i < st.ink + 6) gDt.appendChild(el('circle', { cx: d.x, cy: d.y, r: 1.3, fill: '#9a8a6a' })); });
    ov.querySelector('.bar i').style.width = (st.ink / dots.length) * 100 + '%'; }
  function inkTo(n) { if (st.ph !== 'write' || st.inked) return; const n2 = Math.min(dots.length, n); if (n2 <= st.ink) return; st.ink = n2; drawInk(); SFX.step(); if (st.ink >= dots.length) inked(); }
  let lastP = null;
  function pen(e) { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100; const a = lastP || [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - a[0], y - a[1]) / 2));
    for (let k = 1; k <= n; k++) { const qx = a[0] + (x - a[0]) * k / n, qy = a[1] + (y - a[1]) * k / n; let d = dots[st.ink]; while (d && Math.hypot(qx - d.x, qy - d.y) < 8.5) { inkTo(st.ink + 1); d = dots[st.ink]; } } lastP = [x, y]; }
  ov.addEventListener('pointerdown', (e) => e.stopPropagation());
  svg.addEventListener('pointerdown', (e) => { st.pen = true; lastP = null; try { svg.setPointerCapture(e.pointerId); } catch (er) { /* 없음 */ } pen(e); });
  svg.addEventListener('pointermove', (e) => { if (st.pen) pen(e); });
  const penUp = () => { st.pen = false; lastP = null; }; svg.addEventListener('pointerup', penUp); svg.addEventListener('pointercancel', penUp);
  const keyCap = (e) => { if (ov.style.display !== 'flex') return; if (e.code === 'Space' || e.code === 'KeyF' || e.code === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); if (e.code !== 'Space') st.hold = e.type === 'keydown'; } };
  addEventListener('keydown', keyCap, true); addEventListener('keyup', keyCap, true);

  function openWrite() { if (st.ph !== 'walk') return; st.ph = 'write'; st.wT = 0; S.frozen = true; S.px = K[0]; S.pz = K[1]; S.pdir2 = Math.PI;
    nae.tx = K[0] - 1.4; nae.tz = K[1] - 0.6; drawInk(); ov.style.display = 'flex'; SFX.page(); const cm = document.getElementById('cmd'); if (cm) cm.style.opacity = 0;
  }
  function inked() { st.inked = true; SFX.good(); ov.querySelector('.ln').classList.add('on'); ov.querySelector('.hp').textContent = st.autoInk ? '내관이 남은 획과 글월을 받아 적었다' : '「격」 — 힘 있는 글씨다. 내관이 나머지 글월을 받아 적는다';
    later(1.4, () => { ov.querySelector('.seal').classList.add('on'); SFX.thunk(); }); later(3.4, afterWrite); }
  function closeWrite() { ov.style.display = 'none'; st.hold = false; st.pen = false; }

  /* ───── 누가 들고 갈까 ───── */
  const makLine = S.tags.d5 === 'robe' ? '전하의 옷 덕에 발이 다 나았습니다. 제가 가겠습니다! 이 산 골짜기는 제가 잘 압니다.' : S.tags.frost && S.tags.frost.e > 2 ? '발이 아직 시리지만… 제가 가겠습니다! 이 산 골짜기는 제가 잘 압니다.' : '제가 가겠습니다! 이 산 골짜기는 제가 잘 압니다.';
  function afterWrite() { closeWrite(); st.ph = 'card'; S.frozen = true;
    cmd('장수', '격문을 품고 성을 빠져나갈 사람이 있어야 합니다. 서쪽 암문 밖에는 청의 순찰이 횃불을 들고 돕니다.', 3.8);
    later(3.6, () => { mak.tx = K[0] + 2.2; mak.tz = K[1] + 0.6; ppl.talk(mak, makLine, 3.4); });
    later(6.8, () => ppl.talk(runner, '발 빠르기로는 제가 으뜸입니다!', 2.6));
    later(9, card9); }
  function card9() {
    choose('격문을 누구에게 맡길까?', [
      { ic: '🧒', t: '막동이가 손을 든다', s: '열일곱 살 · 산 골짜기 길을 안다', gain: '골짜기로 숨어 가 틈이 넓다 · 동쪽 군사들 기운 +4', loss: '어린 군사를 위험한 길로 · 걸음이 조금 느리다', fn: () => pick9('mak') },
      { ic: '🏃', t: '날랜 전령 하나', s: '발 빠른 군사', gain: '빨리 빠져나간다', loss: '골짜기 길이 낯설다 — 틈이 좁다', fn: () => pick9('run') },
      { ic: '👥', t: '둘 다 보낸다', s: '막동이와 전령이 따로 — 하나라도 닿으면', gain: '하나라도 빠져나갈 수 있다', loss: '둘이 움직이면 눈에 잘 띈다 · 둘 다 위험하다', fn: () => pick9('two') }], '서쪽 성벽 암문 — 청 순찰 횃불 무리가 성 밖 비탈 길을 돈다', { timer: 40, miss: '정하지 못하면 날랜 전령 하나만 간다', onTimeout: () => pick9('run') }); }
  function pick9(k) { if (st.who) return; st.who = k; S.tags.d9 = k; c.meet('gyeok'); S.frozen = false; st.ph = 'go';
    if (k === 'two') runner.delay = 0.9;
    if (k !== 'run') { val('mor', { e: 4 }, '막동이가 손을 들었다'); ppl.talk(mak, '꼭 전하겠습니다!', 2.4); } else ppl.talk(runner, '바람처럼 다녀오겠습니다!', 2.4);
    if (k === 'run') { mak.tx = mak.x - 1; mak.look = 'me'; }
    later(2.4, () => cmd('내관', '서쪽 성벽 암문으로 — 성벽 위에서 등불로 신호를 보내시지요.', 3.4)); }

  /* ───── 성벽 위 — 「지금!」 ───── */
  const hb = document.createElement('button'); hb.id = 'sigBtn'; hb.innerHTML = '🏮 지금! — 등불을 흔든다 <kbd>F</kbd>';
  hb.style.cssText = 'position:fixed;left:50%;bottom:184px;transform:translateX(-50%);z-index:30;display:none;padding:12px 22px;font:700 18px/1.2 inherit;border-radius:14px;border:2px solid #7a5a1a;background:#f4e2b0;color:#3a2a10;box-shadow:0 4px 0 #7a5a1a;cursor:pointer';
  document.body.appendChild(hb); hb.onclick = (e) => { e.stopPropagation(); signal(); }; hb.addEventListener('pointerdown', (e) => e.stopPropagation());
  const onKey = (e) => { if (e.code === 'KeyF' && hb.style.display !== 'none') signal(); }; addEventListener('keydown', onKey);
  function climb() { if (st.ph !== 'go') return; st.ph = 'watch'; st.onWall = true; S.frozen = true; S.px = KS[0]; S.pz = KS[1]; st.tryN = 1; st.tryT = 0; st.pt = 0; SFX.step();
    for (const p of wallSol) p.m.visible = true;
    for (const m of team()) { const [x, z] = at(0.95, m.dth); m.x = m.tx = x; m.z = m.tz = z; m.m.visible = false; m.look = null; m.state = 'wait'; }
    const q = ringAt(th + 0.078 - 0.012, 0.995); nae.x = nae.tx = q[0]; nae.z = nae.tz = q[1]; nae.yAt = (x, z) => onTop(x, z);
    cmd('장수', '전하, 저 아래 — 횃불 무리가 비탈 길을 돕니다. 암문 안에서 전령이 등불 신호를 기다립니다.', 4);
    later(4.4, () => say('횃불 무리가 지나간 뒤, 다음 무리가 오기 전 — 「지금!」', 'w1', 3.6)); }
  function signal() { if (st.ph !== 'watch' || st.running) return; st.running = true; hb.style.display = 'none'; SFX.horn();
    sigL.visible = true; sigL.t = 0; say(st.autoSig ? '내관이 등불을 흔들었다 — 암문이 열린다' : '🏮 등불을 흔들었다 — 암문이 열린다', 'sg' + st.tryN, 2.4);
    const t = st.pt; for (const m of team()) m.state = 'wait'; for (const m of team()) { const ok = okM(m, t); later(0.6 + m.delay, () => launch(m, ok)); } }
  function launch(m, ok) { const [x, z] = at(1.04, m.dth); m.x = m.tx = x; m.z = m.tz = z; m.m.visible = true; m.pose = 'stand'; m.speed = m.spd; m.ok = ok; m.state = 'out'; SFX.door();
    m.route = ok ? [at(RK, m.dth + 0.02), at(1.45, m.dth + 0.05)] : [at(1.12, m.dth + 0.01)]; m.ri = 0; [m.tx, m.tz] = m.route[0]; }
  function stepM(m, dt) {
    if (m.state === 'out' && dist(m.x, m.z, m.tx, m.tz) < 0.6) { m.ri++;
      if (m.ri < m.route.length) [m.tx, m.tz] = m.route[m.ri];
      else if (m.ok) { m.state = 'gone'; m.m.visible = false; }
      else { m.state = 'hide'; m.pose = 'kneel'; m.hT = 2.4; ppl.talk(m, '…!', 1.6); } }
    if (m.state === 'hide' && (m.hT -= dt) <= 0) { m.state = 'ret'; m.pose = 'stand'; [m.tx, m.tz] = at(1.04, m.dth); }
    if (m.state === 'ret' && dist(m.x, m.z, m.tx, m.tz) < 0.6) { m.state = 'back'; m.m.visible = false; } }
  function resolveTry() { const T = team(), any = T.some((m) => m.state === 'gone'); st.running = false;
    if (T.includes(mak) && mak.state === 'gone') S.tags.makOut = 1;
    if (any) { st.result = st.tryN === 1 ? 'ok' : 'late'; st.ph = 'end'; SFX.good();
      const back = T.filter((m) => m.state === 'back');
      say(back.length ? `${back[0] === mak ? '막동이' : '전령'}는 돌아왔지만 — ${back[0] === mak ? '전령' : '막동이'}가 골짜기로 사라졌다` : `${T.length > 1 ? '막동이와 전령이' : T[0] === mak ? '막동이가' : '전령이'} 어둠 속 골짜기로 사라졌다`, 'gone', 3.2);
      later(0.4, () => c.reveal('먼 산등성이 — 등불이 깜박일까…', '하나… 둘… 셋! 빠져나갔다.', blink)); return; }
    if (st.tryN === 1) { st.tryN = 2; st.tryT = 0; st.hinted = false; SFX.bad(); c.reveal('먼 산등성이 — 등불이 깜박일까…', '…깜박이지 않는다. 횃불이 너무 가까웠다.', null, { hold: 2.4 });
      say('횃불이 너무 가까웠다 — 바위 뒤에 엎드렸다가 암문으로 돌아왔다', 'bk1', 3.4);
      later(3.6, () => cmd('내관', '전하, 동트기 전에 — 한 번 더 할 수 있습니다.', 3));
      c.setLight({ sky: [0x101830, 0x34446a, 0x9aa4c4, [-0.3, 0.15, 0.6], 0.14], hemi: [0x46506e, 0.7, 0x1e2230] }); return; }
    st.result = 'back'; st.ph = 'end'; SFX.bad(); say('동이 튼다 — 오늘 밤에는 나가지 못했다', 'bk2', 3.2);
    c.setLight({ sun: [0xffd0a0, 0.9], hemi: [0x9aa8c4, 1.0, 0x5a6070], fog: [0x8a94a8, 50, 300], sky: [0x4a6088, 0xe0c0a8, 0xffc890, [-0.9, 0.08, 0.2], 0.6], exp: 1.15 });
    later(4, finish); }
  function blink() { let n = 0; const tg = () => { farL.visible = !farL.visible; if (farL.visible) { SFX.tick(); n++; } if (n < 3 || farL.visible) later(0.45, tg); else { farL.visible = true; farL.material.opacity = 0.5; say('멀리 산등성이에서 등불이 세 번 깜박였다 — 무사히 빠져나갔다!', 'bl', 3.4); later(4, finish); } }; tg(); }

  /* ───── 할 일 ───── */
  const near = (k, r) => pads[k] && dist(S.px, S.pz, pads[k].x, pads[k].z) < (r || pads[k].r + 0.4);
  ch.tasks = () => [
    { id: 'desk', t: '행궁 마루 — 격문을 쓴다', req: true, done: () => !!st.inked, at: () => (st.ph === 'walk' ? K : null), how: () => (st.ph === 'write' ? '반짝이는 점을 차례로 이어 긋기 · 꾹 누르기 F' : '노란 고리에 가만히 서기'), tag: '📜 붓과 종이', wait: st.ph === 'write' },
    { id: 'wall', t: '서쪽 성벽 암문으로', req: true, done: () => st.onWall, at: () => (st.ph === 'go' ? WP : null), how: '노란 고리에 서면 성벽 위로', tag: '🌑 서쪽 암문', wait: st.ph === 'card' || (st.ph === 'write' && st.inked) },
    { id: 'sig', t: '청 순찰 횃불 사이 — 「지금!」', req: true, done: () => !!st.result, at: () => null, how: () => `횃불 무리가 지나간 뒤 등불 신호 · ${st.tryN === 2 ? '마지막 기회' : '기회 두 번'}`, tag: '🏮', wait: st.ph === 'watch' }];
  ch.job = () => {
    if (st.ph === 'walk' && near('desk', 2.6)) return { key: 'desk', label: '📜 붓을 든다', need: 0.6, fn: openWrite };
    if (st.ph === 'go' && near('wall', 2.6)) return { key: 'wall', label: '🌑 성벽 위로 오른다', need: 0.6, fn: climb };
    return null; };

  ch.start = () => {
    say('그믐 밤 — 달이 없다', 's0', 2.6);
    cmd('김상헌', '전하, 성 밖의 군사들에게 「성으로 와서 도와 달라」는 글을 보내시지요.', 4);
    later(4.2, () => cmd('최명길', '…청의 순찰이 성을 빙 둘러쌌습니다. 글을 들고 나갈 길부터 살피셔야 합니다.', 3.8));
    later(8.2, () => say('행궁 마루에 붓과 종이가 놓였다 — 노란 고리로', 's1', 3)); };
  ch.cine = () => {
    const hk = H(K[0], K[1]);
    if (st.ph === 'write') return { pos: [K[0] + 1.6, hk + 3.1, K[1] + 2.6], look: [D[0], hD + 0.4, D[1]], fov: 40 };
    if (st.ph === 'card') return { pos: [K[0] + 1.5, hk + 5, K[1] - 4.8], look: [K[0] + 2.4, hk + 1.1, K[1] + 0.6], fov: 50 };
    if (st.onWall && !S.scoping) { const far = st.ph === 'end' && st.result !== 'back', q = ringAt(th + 0.07, far ? 0.9 : 0.86), lk = far ? ringAt(th + 0.07, 1.78) : at(1.25, 0); return { pos: [q[0], topY + 16, q[1]], look: [lk[0], H(lk[0], lk[1]) + 0.5, lk[1]], fov: 50 }; }
    return null; };
  ch.eye = () => (st.onWall ? [S.px, topY + 1.7, S.pz] : null);
  ch.hideMe = false;

  ch.update = (dt) => {
    const t = S.t || 0;
    flame.scale.setScalar(0.62 + Math.sin(t * 13) * 0.05 + Math.random() * 0.05); candleL.intensity = 15 + Math.sin(t * 11) * 1.6 + Math.random() * 1.2;
    if (!st.onWall && st.ph !== 'write') { nae.tx = S.px + 1.4; nae.tz = S.pz + 1.4; }
    const ny = nae.yAt ? nae.yAt(nae.x, nae.z) : null; lamp.position.set(nae.x, (ny != null ? ny : H(nae.x, nae.z)) + 2.6, nae.z);
    if (st.ph === 'go') { team().forEach((m, i) => { const d = dist(m.x, m.z, S.px, S.pz); if (d > 3 + i) { m.tx = S.px - 1.6 - i * 1.2; m.tz = S.pz + 1.8; m.look = null; } }); }
    if (st.ph === 'write') { st.wT += dt;
      if (st.hold && !st.inked) { st.holdT += dt; while (st.holdT > 0.28) { st.holdT -= 0.28; inkTo(st.ink + 1); } } else st.holdT = 0;
      if (st.wT > WRITE_T * 0.5 && !st.wHint && !st.inked) { st.wHint = true; ov.querySelector('.nae').textContent = '내관 — 「전하, 반짝이는 점에 붓을 대고 쭉 — 다음 점으로.」'; }
      if (st.wT > WRITE_T && !st.inked) autoInk(); }
    if (st.autoInking && !st.inked && (st.aiT = (st.aiT || 0) + dt) > 0.07) { st.aiT = 0; inkTo(st.ink + 1); }
    /* 순찰 */
    if (st.ph === 'watch' || st.ph === 'end') st.pt += dt;
    for (const p of pat) { const u = uOf(p.g, p.i, st.pt), [x, z] = uPos(u), [ax, az] = uPos(u + 1.2); const vis = u > 3 && u < L - 3; p.m.visible = vis; p.fl.visible = vis;
      p.x = x; p.z = z; p.tx = ax; p.tz = az; p.fl.position.set(x + Math.sin(p.ry) * 0.3, H(x, z) + 2.3 + Math.sin(t * 9 + p.i) * 0.04, z + Math.cos(p.ry) * 0.3); p.fl.material.opacity = 0.75 + Math.random() * 0.25;
      if (p.i === 0) patL[p.g].position.set(x, vis ? H(x, z) + 2.6 : -50, z); }
    if (st.ph === 'watch') { const nd = nearest(st.pt); S.tension = Math.max(0, Math.min(0.7, (1 - nd / 34) * 0.7));
      if (!st.running) { st.tryT += dt; hb.style.display = 'block';
        if (st.tryT > 10 && !st.hinted) { st.hinted = true; cmd('내관', '전하, 횃불 무리가 막 지나간 뒤 — 다음 무리가 오기 전이 틈입니다.', 3.4); }
        if (st.tryT > TRY_T && !ch.safe()) { st.autoSig = true; cmd('내관', '전하, 동이 트기 전에 — 신이 등불을 흔들겠습니다!', 2.6); signal(); } }
      else { for (const m of team()) stepM(m, dt); if (team().every((m) => m.state === 'gone' || m.state === 'back')) resolveTry(); } }
    else { hb.style.display = 'none'; if (st.ph !== 'end') S.tension = 0; }
    if (st.ph === 'end') { S.tension = 0; for (const m of team()) if (m.state === 'out' || m.state === 'hide' || m.state === 'ret') stepM(m, dt); }
    if (sigL.visible) { sigL.t += dt; sigL.material.opacity = Math.max(0, 1 - sigL.t / 1.6) * (0.6 + 0.4 * Math.sin(sigL.t * 18)); if (sigL.t > 1.6) sigL.visible = false; }
    const g = document.getElementById('gauge');
    if (g) { if (st.ph === 'watch') { const nd = nearest(st.pt), D0 = Math.max(...team().map((m) => m.D)); g.style.display = 'block'; g.querySelector('.lt').textContent = `🏮 ${st.tryN === 1 ? '첫 번째' : '마지막'} 신호 — 횃불 무리 사이의 틈`; g.querySelector('i').style.width = Math.min(100, nd / 45 * 100) + '%'; g.querySelector('.fl').textContent = `가장 가까운 횃불 ${Math.round(nd)}걸음 · ${st.running ? '전령이 나갔다…' : nd < D0 ? '가깝다 — 기다리자' : '멀다'}`; g.className = 'gauge' + (nd < D0 ? ' hot' : ''); }
      else g.style.display = 'none'; }
    pads.desk.m.visible = st.ph === 'walk'; pads.wall.m.visible = st.ph === 'go';
  };
  function autoInk() { if (st.inked || st.autoInking) return; st.autoInk = true; st.autoInking = true; ov.querySelector('.nae').textContent = '내관 — 「전하, 신이 받아 적겠습니다.」'; }
  ch.tags = (put) => {
    if (st.ph === 'walk') put(D[0], hD + 1.6, D[1], '📜 붓과 종이');
    if (st.ph === 'go') put(WP[0], H(WP[0], WP[1]) + 3, WP[1], '🌑 서쪽 암문');
    if (st.onWall && !S.scoping) {
      const gp = at(1.06); put(gp[0], H(gp[0], gp[1]) + 3.4, gp[1], '🌑 암문');
      if (st.ph === 'watch') for (const p of pat) if (p.i === 0 && p.m.visible) { const d = Math.abs(uOf(p.g, 0, st.pt) - MID); put(p.x, H(p.x, p.z) + 3.4, p.z, d < 16 ? '🔥 청 순찰 — 가깝다' : '🔥 청 순찰', d < 16 ? 'hot' : ''); }
      for (const m of team()) if (m.m.visible) put(m.x, H(m.x, m.z) + 2.6, m.z, m === mak ? '🧒 막동이' : '🏃 전령', 'good'); }
  };
  ch.mini = (g, k, X, Z) => { for (const p of pat) { if (!p.m.visible) continue; g.fillStyle = '#e04a2a'; g.beginPath(); g.arc(X(p.x), Z(p.z), 3, 0, 6.28); g.fill(); } const gp = at(1.0); g.fillStyle = '#222'; g.fillRect(X(gp[0]) - 3, Z(gp[1]) - 3, 6, 6); if (st.ph === 'go') { g.fillStyle = '#e8a020'; g.beginPath(); g.arc(X(WP[0]), Z(WP[1]), 5, 0, 6.28); g.fill(); } };
  ch.timeK = () => (st.ph === 'watch' ? Math.max(0, 1 - st.tryT / TRY_T) : 1);
  /* 채우기 3: 붓 시간 · 「지금!」을 고를 시간 */
  c.clock({ id: 'ink', total: WRITE_T, left: () => st.ph === 'write' && !st.inked && !st.autoInking ? WRITE_T - st.wT : null, ok: () => !st.autoInk, label: '🖌 먹이 마르기 전에',
    miss: '내 손 글씨 — 내관이 대신 받아 적는다', who: '내관', hurry: '전하, 먹이 마릅니다 — 반짝이는 점을 이어 주시지요.', relief: '내관 「힘 있는 글씨입니다!」' });
  c.clock({ id: 'sig', total: TRY_T, left: () => st.ph === 'watch' && !st.running ? TRY_T - st.tryT : null, ok: () => !st.autoSig, label: () => st.tryN === 1 ? '🏮 첫 신호' : '🏮 마지막 신호',
    miss: '「지금!」을 고를 틈 — 내관이 대신 등불을 흔든다', who: '내관', hurry: '전하, 동이 트기 전에 신호를…!', relief: '장수 「지금이다 — 암문을 열어라!」' });
  ch.th = th; ch.farL = farL; ch.topY = topY; ch.ringAt = ringAt; ch.H = H; ch.ink = (n = 1) => inkTo(st.ink + n); ch.dots = dots.length; ch.signal = signal; ch.nearest = () => nearest(st.pt); ch.K = K; ch.WP = WP;

  ch.assist = (lv) => {
    if (lv === 1) { cmd('내관', st.ph === 'walk' ? '전하, 행궁 마루에 붓과 종이를 놓아 두었습니다.' : st.ph === 'go' ? '전하, 서쪽 성벽 암문으로 가시지요.' : st.ph === 'write' ? '전하, 반짝이는 점을 차례로 이으시면 됩니다.' : '전하, 횃불 무리가 지나간 뒤를 노리시지요.', 3); return; }
    if (st.ph === 'walk') { S.px = K[0]; S.pz = K[1]; say('내관이 전하를 마루로 모신다', 'as1', 2.4); openWrite(); return; }
    if (st.ph === 'write') { autoInk(); return; }
    if (st.ph === 'card' && c.choosing()) { c.closeChoice(); pick9('run'); return; }
    if (st.ph === 'go') { S.px = WP[0]; S.pz = WP[1]; say('내관이 전하를 성벽 위로 모신다', 'as2', 2.4); climb(); return; }
    if (st.ph === 'watch' && !st.running) { st.autoSig = true; signal(); } };

  function finish() { if (st.done) return; st.done = true;
    const g = st.result || 'back', T = team(), who = st.who === 'mak' ? '막동이' : st.who === 'run' ? '날랜 전령' : '막동이와 날랜 전령';
    S.tags.gyeok = g; if (!S.tags.makOut) delete S.tags.makOut;
    if (g === 'ok') { val('mor', 4, '격문이 성을 빠져나갔다'); val('voice', 3, '「도움이 온다 — 버티자」'); val('folk', 3, '성 밖에 소식이 닿는다'); }
    if (g === 'late') { val('mor', 2, '동트기 직전에 빠져나갔다'); val('voice', 1, '「도움이 올지도」'); }
    if (g === 'back') { val('mor', -3, '격문이 나가지 못했다'); val('voice', -2, '「살 길을 찾자」 쪽'); }
    const outL = g === 'ok' ? '첫 신호에 서쪽 암문을 빠져나갔다 — 먼 산등성이에서 등불이 세 번 깜박였다.' : g === 'late' ? '한 번은 횃불에 막혀 돌아왔다가, 동트기 직전에 빠져나갔다.' : '청의 순찰 횃불에 막혀 두 번 다 암문으로 돌아왔다.';
    S.tags.diary = { ...(S.tags.diary || {}), d09: `아흐레째 — 그믐 밤에 격문을 써서 ${who}에게 맡겼다. ${outL}` };
    endChapter({ head: g === 'ok' ? '등불이 세 번 깜박였다' : g === 'late' ? '동트기 직전에 빠져나갔다' : '격문은 성 안에 남았다', v0, t0,
      marks: [{ t: st.autoInk ? '격문 — 내관이 받아 적었다' : '「격」을 내 손으로 썼다', ok: !st.autoInk }, { t: st.autoSig ? '신호 — 내관이 대신 흔들었다' : '「지금!」을 내가 골랐다', ok: !st.autoSig }, { t: g === 'ok' ? '첫 신호에 빠져나갔다' : g === 'late' ? '두 번째에 빠져나갔다' : '전령이 돌아왔다', ok: g !== 'back' }],
      lines: [`그믐 밤, 행궁 마루에서 「격」 한 글자를 ${st.autoInk ? '쓰다가 내관이 받아 적었다' : '힘 있게 썼다'} — 「성으로 와서 도와 달라」.`, `${who}에게 격문을 맡겼다. 서쪽 성벽 암문 밖 비탈 길에는 청의 순찰 횃불이 돌았다.`, outL],
      quotes: [S.tags.makOut ? ['막동이', '(골짜기 아래에서) …꼭 전하겠습니다!'] : st.who === 'run' ? ['막동이', '저도 갈 수 있었는데…'] : ['막동이', '횃불이 코앞까지 왔습니다. 죄송합니다…'], ['장수', g === 'back' ? '청의 순찰이 생각보다 촘촘합니다.' : '암문으로 나간 사람이 길을 찾을 것입니다.'], ['김상헌', g === 'back' ? '포기해서는 안 됩니다. 다시 보내야 합니다.' : '이제 성 밖에서 군사들이 올 것입니다. 버텨야 합니다!'], ['최명길', '글이 닿는다 해도, 그 군사들이 청군을 뚫고 올 수 있을지…']],
      morning: g === 'ok' ? '「서쪽 산등성이에서 등불이 세 번 깜박였다. 격문이 성 밖으로 나갔다 — 이제 기다린다.」' : g === 'late' ? '「동트기 직전, 전령이 골짜기로 사라졌다. 격문이 닿을까.」' : '「격문은 행궁으로 돌아왔다. 청의 순찰이 성을 더 단단히 둘러쌌다.」',
      pass: [`📜 격문 — ${g === 'back' ? '성 안에 남았다' : '성 밖으로 나갔다(보름째 구원군 이야기로 이어진다)'}`, S.tags.makOut ? '🧒 막동이 — 성 밖으로 나갔다' : st.who !== 'run' ? '🧒 막동이 — 나가지 못하고 돌아왔다' : '🧒 막동이 — 성 안에 남았다'],
      hist: '<b>진짜 역사는</b> — 인조는 남한산성으로 피신했으나 곧 청군에 포위됐다(사회 5-2 지도서).<br><small>격문 · 암문 · 순찰 횃불 · 막동이와 전령이 성 밖으로 나가는 장면은 놀이로 꾸민 것이다 — 성 밖에 도움을 청하는 글을 보냈다는 이야기는 지도서에서 찾지 못했다.</small>' });
  }
  ch.dispose = () => { for (const [o, i] of treesOff) o.setVisibleAt(i, true); for (const [o, i, M] of hidden) { o.setMatrixAt(i, M); o.instanceMatrix.needsUpdate = true; } for (const o of objs) { scene.remove(o); if (o.material) o.material.dispose(); } for (const L2 of lights) scene.remove(L2);
    ov.remove(); css.remove(); hb.remove(); removeEventListener('keydown', keyCap, true); removeEventListener('keyup', keyCap, true); removeEventListener('keydown', onKey);
    const g = document.getElementById('gauge'); if (g) g.style.display = 'none'; S.frozen = false; S.tension = 0; };
  return ch;
}
