/* 반 전체 한 판 — 전자칠판. 놀이 고르기 → 「방 열기」 → 큰 QR · 방코드 · 모둠마다 들어온 사람 점 → 「시작」 → 셋 둘 하나 → 달리는 화면 → 끝 화면 → 「한 판 더」.
 * 달리는 화면에 있는 것은 바다 · 모둠의 배(Prop_Rowboat) · 결승 말뚝(Environment_Dock_Pole)뿐이다. 배의 자리 = 모둠 평균 ÷ 그 놀이의 결승 점수.
 * 배 · 말뚝은 기성 모형이고, 코드로 그리는 것은 바다(무대) · 깃발 천과 깃대 · 2D(모둠 번호 · 시간 띠 · 합계 · 나무 판)뿐이다.
 * 오가는 것과 판의 흐름은 pad-live.js(케이플 코어 위의 게임 'pad_live')가 한다. 여기는 그것을 그릴 뿐이다.
 *   ?fake=28   진짜 방 대신 창 안의 가짜 방에 가짜 태블릿 28대(사진 · 검수용)     ?len=12  한 판 길이를 초로(시험)     ?seed=3  가짜 태블릿의 씨앗 */
import { createStage, THREE } from '../core/stage3d.js';
const Q = new URLSearchParams(location.search), FAKE = Math.min(48, Math.max(0, Math.round(+Q.get('fake')) || 0)), $ = s => document.querySelector(s);
const PL = window.PadLive, TARGETS = window.PAD_LIVE_TARGETS || [], COLORS = PL.COLORS, T = PL.T;
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const targetOf = key => TARGETS.find(t => t.key === key) || null;
/* 카메라 그림(카메라가 있어야 하는 놀이의 문에 붙는다) — 이모지 · 납작한 기호가 아니라 빛과 그늘이 있는 그림 */
const CAM = `<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7688"/><stop offset="1" stop-color="#2c3340"/></linearGradient><radialGradient id="cl" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#bfe9ff"/><stop offset=".45" stop-color="#2f7fc4"/><stop offset="1" stop-color="#0c2a4a"/></radialGradient></defs>
<path d="M18 38h12l3 6H15z" fill="#4a5262"/><rect x="5" y="8" width="38" height="29" rx="9" fill="url(#cb)" stroke="#1b2029" stroke-width="2"/><circle cx="24" cy="22.5" r="11" fill="#1b2029"/><circle cx="24" cy="22.5" r="8.4" fill="url(#cl)"/><circle cx="20.6" cy="19.2" r="2.4" fill="#fff" opacity=".85"/><circle cx="37" cy="13.5" r="1.9" fill="#7dff9a"/></svg>`;

const B = window.__padBoard = { screen: 'pick', game: '', len: [60, 90].includes(+Q.get('len')) ? +Q.get('len') : 60, n: PL.clampN(Q.get('n') || 7), five: true, ctx: null, live: null, fake: null, bus: null, boats: [], poles: [], ready: false, dirty: true, shown: 0, lenTest: +Q.get('len') > 0 && ![60, 90].includes(+Q.get('len')) ? +Q.get('len') : 0 };

/* ── 무대: 바다 · 배 · 결승 말뚝 ─────────────────────────────────────── */
const X0 = -8.2, X1 = 6.4, BOAT_LEN = 2.7;                 // 출발 자리 · 결승 말뚝 자리(x) · 배 길이
const stage = createStage({ canvas: $('#scene'), seaW: 160, fog: [300, 900], shadow: { left: -16, right: 16, top: 12, bottom: -12, far: 70 } });
/* 카메라는 멀리서 좁게 본다(물길이 위아래로 고르게 놓이게). 물길은 화면 높이의 15%~97% 사이에 고르게 — 물길 사이(세계 길이)는 화면 비에 맞춰 여기서 정한다. */
const VIEW = { fov: 7, pitch: 60 * Math.PI / 180, halfW: 12.4, top: .2, bottom: .975, span: 12 };
const laneZ = (i, n) => (i - (n - 1) / 2) * Math.min(3.1, VIEW.span / n);
function place(w, h) { const a = w / h, v = VIEW.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(v / 2) * a), d = VIEW.halfW / Math.tan(hf / 2), p = VIEW.pitch, vh = 2 * d * Math.tan(v / 2);
  VIEW.span = (VIEW.bottom - VIEW.top) * vh / Math.sin(p); const cz = -((VIEW.top + VIEW.bottom) / 2 - .5) * vh / Math.sin(p);          // 물길의 가운데가 화면 가운데보다 조금 아래에 오게
  stage.camera.fov = VIEW.fov; stage.camera.position.set(.3, d * Math.sin(p), d * Math.cos(p) + cz); stage.camera.lookAt(.3, 0, cz); stage.sun.position.set(-9, 16, 9); stage.sun.target.position.set(0, 0, 0);
  if (B.laneN) relane(); }
function relane() { const n = B.laneN, dz = n > 1 ? laneZ(1, n) - laneZ(0, n) : 3; B.boats.forEach((b, i) => { b.root.position.z = laneZ(i, n); }); B.poles.forEach((q, i) => { q.root.position.z = laneZ(0, n) - dz / 2 + i * dz; }); document.documentElement.style.setProperty('--bs', Math.min(10.6, 77.5 / n - .4).toFixed(2) + 'vh'); }
stage.onResize = place; stage.resize();
let boatG = null, poleG = null, boatFit = null, poleFit = null;
function fitOf(gltf, want, axis) { const box = new THREE.Box3().setFromObject(gltf.scene), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()); return { box, size, c, long: size.x >= size.z ? 'x' : 'z', k: want / (axis === 'y' ? size.y : Math.max(size.x, size.z)) }; }
function clear() { for (const b of B.boats) { stage.scene.remove(b.root); b.badge.remove(); } for (const p of B.poles) stage.scene.remove(p.root); B.boats = []; B.poles = []; $('#lanes').textContent = ''; }
/** 모둠 n 개의 배와 결승 말뚝을 놓는다 */
function layout(n) {
  clear(); if (!boatG) return;
  const mastM = new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: .8 });
  for (let i = 0; i < n; i++) {
    const root = new THREE.Group(), m = boatG.scene.clone(), col = new THREE.Color(COLORS[i % COLORS.length]);
    m.scale.setScalar(boatFit.k); if (boatFit.long === 'z') m.rotation.y = Math.PI / 2; m.position.set(0, -boatFit.box.min.y * boatFit.k + .1, 0); root.add(stage.shadows(m));
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(.045, .055, 1.9, 8), mastM); mast.position.set(-.15, .95, 0); mast.castShadow = true; root.add(mast);
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.05, .68, 6, 1), new THREE.MeshStandardMaterial({ color: col, roughness: .7, side: THREE.DoubleSide })); cloth.position.set(-.15 - .56, 1.52, 0); cloth.castShadow = true; root.add(cloth);
    root.position.set(X0, 0, laneZ(i, n)); stage.scene.add(root);
    const badge = el('div', 'b-badge none', String(i + 1)); badge.style.setProperty('--c', COLORS[i % COLORS.length]); badge.dataset.grp = i + 1; $('#lanes').appendChild(badge);
    B.boats.push({ g: i + 1, root, cloth, base: cloth.geometry.attributes.position.array.slice(), badge, x: X0, to: X0, ph: i * 1.7, in: false });
  }
  const dz = n > 1 ? laneZ(1, n) - laneZ(0, n) : 3;
  for (let i = 0; i <= n; i++) {                              // 결승 말뚝: 물길 사이마다 하나(물길 n 개 → 말뚝 n+1 개). 넘은 모둠의 깃발이 그 물길 말뚝에 선다
    const root = new THREE.Group(), m = poleG.scene.clone(); m.scale.setScalar(poleFit.k); m.position.set(-poleFit.c.x * poleFit.k, -poleFit.box.min.y * poleFit.k - .55, -poleFit.c.z * poleFit.k); root.add(stage.shadows(m));
    let flag = null; if (i < n) { flag = new THREE.Mesh(new THREE.PlaneGeometry(.95, .6), new THREE.MeshStandardMaterial({ color: COLORS[i % COLORS.length], roughness: .7, side: THREE.DoubleSide })); flag.position.set(.5, 0, 0); flag.visible = false; flag.castShadow = true; root.add(flag); }
    root.position.set(X1, 0, laneZ(0, n) - dz / 2 + i * dz); stage.scene.add(root); B.poles.push({ root, flag, top: poleFit.size.y * poleFit.k - .55 });
  }
  const goal = el('div', 'b-goal', '결승'); $('#lanes').appendChild(goal); B.goalEl = goal; B.laneN = n; relane();
}
const v3 = new THREE.Vector3();
stage.frame((dt, t) => {
  const run = B.live && (B.live.S.ph === 'run' || B.live.S.ph === 'end'), G = run ? groupsNow() : null;
  for (const b of B.boats) {
    const info = G && G[b.g - 1]; b.to = info && info.count ? X0 + (X1 - X0) * Math.min(T.OVER, info.frac) : X0;
    b.x += (b.to - b.x) * Math.min(1, dt * 2.4); const sp = Math.abs(b.to - b.x);
    b.root.position.x = b.x; b.root.position.y = Math.sin(t * 1.5 + b.ph) * .045; b.root.rotation.z = Math.sin(t * 1.2 + b.ph) * .03 + Math.min(.05, sp * .03); b.root.rotation.x = Math.cos(t * 1.1 + b.ph) * .035;
    const pos = b.cloth.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const x = b.base[i * 3]; pos.array[i * 3 + 2] = Math.sin(x * 5 + t * (5 + sp * 3) + b.ph) * .07 * (.5 - x); } pos.needsUpdate = true;   // 깃발 천이 펄럭인다(깃대 쪽은 덜)
    const crossed = !!(info && info.crossed >= 0); if (crossed !== b.in) { b.in = crossed; b.badge.classList.toggle('in', crossed); const f = B.poles[b.g - 1] && B.poles[b.g - 1].flag; if (f) { f.visible = crossed; if (crossed) { f.position.y = .2; stage.tween(f, { 'position.y': B.poles[b.g - 1].top + .1 }, 700); } } }
    const s = stage.screenOf(v3.set(b.x - BOAT_LEN * .5 - 1.0, .3, b.root.position.z)); b.badge.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`;
  }
  if (B.goalEl && B.poles.length) { const s = stage.screenOf(v3.set(X1, B.poles[0].top + .5, B.poles[0].root.position.z)); B.goalEl.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px) translate(-50%,-100%)`; }
  tick();
});
let gCache = null, gAt = 0; function groupsNow() { const now = performance.now(); if (!gCache || now - gAt > 120) { gCache = B.live.groups(); gAt = now; } return gCache; }

/* ── 2D: 나무 판 넷(고르기 · 기다림 · 셋 둘 하나 · 끝) ────────────────── */
function screen(name) { B.screen = name; document.body.dataset.screen = name; for (const id of ['pick', 'wait', 'end']) $('#' + id).hidden = id !== name; $('#count').hidden = name !== 'count'; $('#top').hidden = name !== 'run'; $('#stop').hidden = name !== 'run'; $('#lanes').hidden = !(name === 'run' || name === 'count'); B.dirty = true; if (B.live) { if (name === 'wait') waitPaint(); else if (name === 'end') endPaint(); } }
function doors() { const box = $('#doors'); box.textContent = '';
  for (const t of TARGETS) { const b = el('button', 'b-door'); b.dataset.game = t.key; const img = el('img'); img.src = t.door; img.alt = ''; b.appendChild(img); b.appendChild(el('span', 'nm', t.name));
    if (t.cam) { const c = el('span', 'cam'); c.innerHTML = CAM; c.appendChild(el('span', '', '카메라')); b.appendChild(c); }
    b.addEventListener('click', () => { B.game = t.key; pickPaint(); }); box.appendChild(b); } }
function pickPaint() { for (const b of document.querySelectorAll('.b-door')) b.classList.toggle('on', b.dataset.game === B.game); for (const b of $('#len').children) b.classList.toggle('on', +b.dataset.v === B.len); $('#nNow').textContent = B.n;
  const t = targetOf(B.game); $('#open').disabled = !t; $('#open').textContent = B.live ? '이 놀이로' : '방 열기'; $('#pickMsg').textContent = t && t.cam ? '카메라를 쓰는 놀이예요. 태블릿을 세워 두고 한 걸음 물러나요.' : ''; if (B.laneN !== B.n && !B.live) layout(B.n); }
function qr(url) { const q = window.qrcode(0, 'M'); q.addData(url); q.make(); $('#qr').innerHTML = q.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); }
function waitPaint() { const S = B.live.S, t = targetOf(S.game), G = B.live.groups(), box = $('#groups'); let here = 0;
  $('#waitGame').textContent = (t ? t.name : '') + ' · ' + S.len + '초'; box.textContent = '';
  for (const g of G) { const row = el('div', 'b-grp'); row.style.setProperty('--c', COLORS[(g.g - 1) % COLORS.length]); row.dataset.grp = g.g; row.appendChild(el('span', 'no', String(g.g))); const dots = el('span', 'dots'), now = Date.now();
    for (const m of g.list) { const d = el('i'); if (m.gone || now - m.seen >= T.STALE) d.className = 'dim'; else here++; dots.appendChild(d); } row.appendChild(dots); box.appendChild(row); }
  $('#here').textContent = here ? '모두 ' + here + '명이 들어왔어요' : '아직 아무도 없어요'; }
function endPaint() { const S = B.live.S, order = B.live.order(), box = $('#order'), rest = $('#rest'); box.textContent = ''; rest.textContent = '';
  order.slice(0, 3).forEach((g, i) => { const row = el('div', 'b-place'); row.style.setProperty('--c', COLORS[(g.g - 1) % COLORS.length]); row.appendChild(el('span', 'rk', String(i + 1))); row.appendChild(el('span', 'no', String(g.g))); row.appendChild(el('span', 'nm', g.g + '모둠')); box.appendChild(row); });
  if (order.length > 3) { rest.appendChild(el('span', '', '함께 달린 모둠')); order.slice(3).map(g => g.g).sort((a, b) => a - b).forEach(k => { const n = el('span', 'no', String(k)); n.style.setProperty('--c', COLORS[(k - 1) % COLORS.length]); rest.appendChild(n); }); }   // 넷째부터는 차례를 적지 않는다
  $('#sum').textContent = Math.round(B.live.total()); const list = $('#fiveList'); list.textContent = '';
  for (const p of B.live.top(5)) { const li = el('li'); li.style.setProperty('--c', COLORS[(p.g - 1) % COLORS.length]); li.appendChild(el('i')); li.appendChild(el('span', '', p.name)); li.appendChild(el('b', '', String(Math.round(p.score)))); list.appendChild(li); }
  $('#five').style.visibility = B.five ? 'visible' : 'hidden'; $('#fiveOff').textContent = B.five ? '오늘의 다섯 끄기' : '오늘의 다섯 켜기'; }
let lastPaint = 0, totalShown = 0, endT = null;
/** 장면마다 불린다 — 바뀐 것이 있을 때(그리고 0.5초마다) 2D 를 다시 그린다 */
function tick() { if (!B.live) return; B.live.pump(); const S = B.live.S, now = performance.now();
  if (S.ph === 'count') { const s = Math.ceil(B.live.left()); $('#count').textContent = s > 0 ? String(s) : ''; }
  if (S.ph === 'run') { const left = B.live.left(); $('#time i').style.transform = `scaleX(${Math.max(0, Math.min(1, left / S.len))})`; $('#time').classList.toggle('last', left <= 10); }
  if (S.ph === 'run' || S.ph === 'end') { const tot = B.live.total(); totalShown += (tot - totalShown) * .2; if (Math.abs(tot - totalShown) < .6) totalShown = tot; $('#total').textContent = Math.round(totalShown); }
  if (!B.dirty && now - lastPaint < 500) return; B.dirty = false; lastPaint = now;
  for (const b of B.boats) { const g = gOf(b.g); b.badge.classList.toggle('none', !(g && g.count)); }
  if (B.screen === 'wait') waitPaint(); else if (B.screen === 'end') endPaint(); }
function gOf(k) { const G = B.live ? groupsNow() : null; return G ? G[k - 1] : null; }
function onPhase(S) { clearTimeout(endT); B.dirty = true;
  if (S.ph === 'wait') { if (B.laneN !== S.n) layout(S.n); for (const b of B.boats) { b.in = false; b.badge.classList.remove('in'); } for (const p of B.poles) if (p.flag) p.flag.visible = false; totalShown = 0; $('#total').textContent = '0'; $('#time i').style.transform = 'scaleX(1)'; $('#time').classList.remove('last'); roomPaint(); screen('wait'); }
  else if (S.ph === 'count') screen('count');
  else if (S.ph === 'run') screen('run');
  else if (S.ph === 'end') { $('#stop').hidden = true; clearTimeout(endT); $('#time i').style.transform = 'scaleX(0)'; endT = setTimeout(() => screen('end'), 1600); } }     // 마지막 점수가 들어오고 배가 자리를 잡은 뒤에 끝 화면
function roomPaint() { const S = B.live.S, url = location.origin + '/kple/pad/live/?code=' + B.ctx.roomCode + '&game=' + encodeURIComponent(S.game) + '&n=' + S.n; B.joinUrl = url; qr(url); $('#code').textContent = B.ctx.roomCode; $('#addr').textContent = location.host + '/kple/pad/live'; }
function link(ok) { let n = $('.b-link'); if (ok) { if (n) n.remove(); return; } if (!n) { n = el('div', 'b-link', '연결이 끊겼어요. 다시 붙는 중이에요'); document.body.appendChild(n); } }

/** 「방 열기」 / 방이 이미 있으면 「이 놀이로」 */
function openRoom() { const t = targetOf(B.game); if (!t) return; const cfg = { game: t.key, goal: Math.round(t.goal * (B.lenTest || t.fixed ? 1 : B.len / 60)), len: B.lenTest || t.fixed || B.len, n: B.n };   // 결승 점수는 60초 판의 값 — 90초 판이면 1.5배
  if (B.live) { B.live.again(cfg); return; }
  try {
    const make = () => PL.host({ ...cfg, view: { ready: () => { B.ready = true; B.dirty = true; }, phase: onPhase, change: () => { B.dirty = true; }, link } });
    B.ctx = B.bus ? B.bus.shadow(make) : make(); B.live = B.ctx.live; onPhase(B.live.S);
    if (B.bus) B.fake = window.PadFake.fill(B.bus, B.ctx.roomCode, { count: FAKE, n: B.n, seed: +Q.get('seed') || 7 });
  } catch (e) { console.warn('[반 전체 한 판] 방을 못 엶: ' + e.message); B.ctx = B.live = null; $('#pickMsg').textContent = '방을 열지 못했어요. 인터넷 연결을 살펴 주세요.'; }
}
$('#len').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { B.len = +b.dataset.v; pickPaint(); } });
$('#nDown').addEventListener('click', () => { B.n = Math.max(2, B.n - 1); pickPaint(); }); $('#nUp').addEventListener('click', () => { B.n = Math.min(T.MAXN, B.n + 1); pickPaint(); });
$('#open').addEventListener('click', openRoom);
$('#start').addEventListener('click', () => B.live && B.live.start()); $('#stop').addEventListener('click', () => B.live && B.live.stop());
$('#again').addEventListener('click', () => B.live && B.live.again());
for (const id of ['other', 'other2']) $('#' + id).addEventListener('click', () => { B.n = B.live.S.n; B.game = B.live.S.game; screen('pick'); pickPaint(); });
$('#fiveOff').addEventListener('click', () => { B.five = !B.five; B.dirty = true; });
addEventListener('pagehide', () => { try { if (B.live) B.live.close(); } catch (e) {} });

/* ── 열기 */
const load = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error(src)); document.head.appendChild(s); });
if (FAKE) { await load('./fakebus.js?v=1'); await load('./fake.js?v=1'); B.bus = window.PadFakeBus.create({ latency: 30 }); }
doors(); pickPaint();
[boatG, poleG] = await Promise.all([stage.load('Prop_Rowboat'), stage.load('Environment_Dock_Pole')]);
boatFit = fitOf(boatG, BOAT_LEN); poleFit = fitOf(poleG, 2.6, 'y'); layout(B.n);
{ const ex = document.querySelector('#exit #kedu-back'); if (ex) ex.textContent = ex.textContent.replace(/^[^0-9A-Za-z가-힣]+/, ''); }   // 공용 단추의 글 앞 그림 글자는 떼고 글만(칠판에는 그림 글자를 쓰지 않는다)
B.loaded = true;
