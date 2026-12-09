/* 풍선 터뜨리기 · 「특별한 수업」 차림 — 케이모션 풍선 터뜨리기(kmotion/balloon/balloon.js)를 복사해 규칙만 고친 것.
 * 화면 · 풍선 그림 · 터지는 모습 · 카메라 창은 원본 그대로다. 고친 규칙:
 *   셈을 뺐다(묶음 · 매듭 · 문제 · 답 고르기 없음). 낱개 풍선 셋이 크게 뜨고, 손끝이 닿으면 원본 그대로 터진다.
 *   시간 제한 · 점수 · 틀림이 없다. 셋을 다 터뜨리면 새 셋, 세 판이면 끝. 가만히 있으면 그대로 기다린다.
 *   풍선과 닿는 범위는 원본의 「몸 모드 크게」 값보다 크게. 터지는 소리는 작게.
 * 마우스 모드 ?mouse=1: 큰 화면 위의 마우스 = 손가락. 카메라를 못 열면 저절로 이 방식으로 넘어간다.
 */
const $ = id => document.getElementById(id);
const stage = $('stage'), ctx = stage.getContext('2d'); const W = stage.width, H = stage.height;
const Q = new URLSearchParams(location.search);
let MODE = 'hand';   // 고른 것을 기기에 적어 두지 않는다
const km = KMotion.create({ video: $('v'), canvas: $('c'), modes: ['hands', 'pose'], active: ['hands'], numHands: 2, numPoses: 3, ownerLock: true, activity: 'balloon', inferEvery: 1, modelBase: '/kmotion/vendor/models/' });
function setMode(m){ MODE = m; km.setActive('hands', m === 'hand'); km.setActive('pose', m === 'body'); [...$('optM').children].forEach(x => x.classList.toggle('on', x.dataset.m === m)); }
const BIG = 1.45 * 1.3;   // 원본의 「몸 모드 크게」(1.45)보다 조금 더: 풍선 · 과녁을 키운다
const CW = $('c').width, CH = $('c').height;
const ROUNDS = 3, EACH = 3, VOL = .4, DRIFT = 15;   // DRIFT: 이만큼(초) 아무것도 못 터뜨리면 풍선 하나가 조용히 날아가고 다음으로 간다   // 세 판 · 한 번에 셋 · 소리 크기(원본의 0.4배)

// ── 소리(합성) — 원본 그대로, 크기만 낮춤
let ac = null; function audio(){ try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (_) {} }
function pop(){ if (!ac) return; const t = ac.currentTime; const n = ac.createBufferSource(); const b = ac.createBuffer(1, 2200, ac.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); n.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 600; f.Q.value = .7; const g = ac.createGain(); g.gain.setValueAtTime(.5 * VOL, t); g.gain.exponentialRampToValueAtTime(.001, t + .12); n.connect(f); f.connect(g); g.connect(ac.destination); n.start(t); }
function tone(freq, dur = .25, type = 'triangle', vol = .2, at = 0){ if (!ac) return; const t = ac.currentTime + at; const o = ac.createOscillator(); o.type = type; o.frequency.value = freq; const g = ac.createGain(); g.gain.setValueAtTime(vol * VOL, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dur + .05); }
function fanfare(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, .5, 'triangle', .2, i * .11)); }

// ── 상태
const COLORS = ['#ff5c7a', '#ffd35c', '#5cf2a4', '#4de1ff', '#c58bff', '#ff9d5c'];
const R = 36;
const S = { on: false, paused: false, phase: 'idle', round: 0, idle: 0, balloons: [], popped: 0, hands: [], bits: [], nextT: 0, mouse: { x: -999, y: -999 } };
function newBalloon(x, y, i){ return { x, y, tx: x, ty: y, col: COLORS[(S.round * 2 + i) % COLORS.length], alive: true, phase: Math.random() * 6.28, r: R * BIG, idx: i }; }
function setRound(){ S.balloons = []; S.bits = []; S.phase = 'play'; S.idle = 0;
  for (let i = 0; i < EACH; i++) S.balloons.push(newBalloon(W / 2 + (i - 1) * 270, 340 + (i % 2) * 24, i)); }
function left(t){ if (!S.balloons.some(x => x.alive)) { S.phase = 'done'; S.nextT = t + 1100; if (S.round + 1 >= ROUNDS) fanfare(); else tone(880, .2, 'sine', .2); } }
function popBalloon(b, t){ b.alive = false; pop(); S.popped++; S.idle = 0;
  for (let i = 0; i < 14; i++) { const an = Math.random() * 6.28, sp = 200 + Math.random() * 400; S.bits.push({ kind: 'dot', x: b.x, y: b.y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, a: 1, c: b.col }); }
  left(t); }

// ── 손 → 손가락 끝(원본 그대로)
function readHands(f){ S.hands = [];
  if (MODE === 'body') { if (f.pose) { const ls = f.pose[11], rs = f.pose[12]; if (ls.v > .4 && rs.v > .4) { const mx = (ls.x + rs.x) / 2, my = (ls.y + rs.y) / 2, sw = Math.max(8, Math.hypot(ls.x - rs.x, ls.y - rs.y)), reach = sw * 2.4;
    [15, 16].forEach((k, i) => { const p = f.pose[k]; if (!p || p.v < .4) return; const rx = Math.max(-1, Math.min(1, (p.x - mx) / reach)), ry = Math.max(-1, Math.min(1, (p.y - my) / reach));
      S.hands.push({ x: W / 2 + rx * W * .5, y: H * .55 + ry * H * .55, i }); }); } } }
  else f.hands.forEach((h, i) => { const a = f.actions.hands[i]; if (!a) return; S.hands.push({ x: a.pointer.x / CW * W, y: a.pointer.y / CH * H, i }); });
  if (km.mouse) S.hands = [{ x: S.mouse.x, y: S.mouse.y, i: 0 }]; }
stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); S.mouse.x = (e.clientX - r.left) / r.width * W; S.mouse.y = (e.clientY - r.top) / r.height * H; });
stage.addEventListener('pointerdown', e => { audio(); const r = stage.getBoundingClientRect(); S.mouse.x = (e.clientX - r.left) / r.width * W; S.mouse.y = (e.clientY - r.top) / r.height * H; });

// ── 진행
function update(dt, t){
  for (const b of S.balloons) { if (!b.alive) continue; b.x += (b.tx - b.x) * 6 * dt; b.y += (b.ty - b.y) * (b.away ? .9 : 6) * dt; b.phase += dt * 1.1; }   // 제자리에서 아주 천천히 흔들릴 뿐
  if (S.phase === 'play') {
    // 못 터뜨려도 틀림이 없다: 한참 그대로면 풍선 하나가 소리 없이 위로 날아간다
    S.idle += dt; if (S.idle >= DRIFT) { S.idle = 0; const b = S.balloons.find(x => x.alive && !x.away); if (b) { b.away = true; b.ty = -200; } }
    for (const b of S.balloons) if (b.alive && b.away && b.y < -120) { b.alive = false; left(t); }
    if (S.phase === 'play') for (const h of S.hands) for (const b of S.balloons) { if (!b.alive) continue; const bob = Math.sin(b.phase) * 6; if (Math.hypot(h.x - b.x, h.y - (b.y + bob)) < b.r + 22) popBalloon(b, t); }
  } else if (S.phase === 'done') { if (t >= S.nextT) { S.round++; if (S.round >= ROUNDS) end(true); else setRound(); } }
  for (const p of S.bits) { if (p.kind === 'dot') { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.a -= dt * 1.4; } else { p.y -= 40 * dt; p.a -= dt; } } S.bits = S.bits.filter(p => p.a > 0);
}

// ── 그리기(원본 그대로)
function drawBalloon(b){ const bob = Math.sin(b.phase) * 6; const x = b.x, y = b.y + bob; ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y + b.r); ctx.quadraticCurveTo(x + 6, y + b.r + 30, x - 4, y + b.r + 60); ctx.stroke();
  ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6;
  const g = ctx.createRadialGradient(x - b.r * .35, y - b.r * .4, 4, x, y, b.r * 1.1); g.addColorStop(0, '#fff'); g.addColorStop(.25, b.col); g.addColorStop(1, shade(b.col)); ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, y, b.r * .9, b.r, 0, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = b.col; ctx.beginPath(); ctx.moveTo(x - 6, y + b.r - 2); ctx.lineTo(x + 6, y + b.r - 2); ctx.lineTo(x, y + b.r + 8); ctx.closePath(); ctx.fill();
  ctx.restore(); }
function shade(hex){ const n = parseInt(hex.slice(1), 16); const r = (n >> 16) * .55 | 0, g = ((n >> 8) & 255) * .55 | 0, b = (n & 255) * .55 | 0; return `rgb(${r},${g},${b})`; }
function draw(t){
  const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#1b3a7a'); sky.addColorStop(1, '#0a1430'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 30; i++) { const x = (i * 173) % W, y = (i * 97 + t / 60) % H; ctx.fillStyle = `rgba(255,255,255,${.15 + (i % 3) * .1})`; ctx.fillRect(x, y, 2, 2); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 30px sans-serif'; ctx.fillStyle = '#ffd35c'; ctx.fillText('풍선을 터뜨려요', W / 2, 120);
  for (const b of S.balloons) if (b.alive) drawBalloon(b);
  for (const p of S.bits) { ctx.globalAlpha = Math.min(1, p.a); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
  // 손가락 = 바늘
  for (const h of S.hands) { ctx.save(); ctx.translate(h.x, h.y); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(18, 34); ctx.stroke(); ctx.fillStyle = '#4de1ff'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(77,225,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  if (!S.hands.length && !km.mouse) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = '900 30px sans-serif'; ctx.fillText(MODE === 'body' ? '몸 전체가 카메라에 보이게 서 주세요' : '손을 카메라에 보여 주세요', W / 2, H - 60); }
}

// ── 루프
let last = 0;
km.onFrame = f => { km.drawCamera(); f.hands.forEach(h => km.drawSkeleton(h, km.HAND_BONES, 'rgba(77,225,255,.8)', 3)); if (f.pose) km.drawSkeleton(f.pose, km.POSE_BONES, 'rgba(255,211,92,.8)', 4); if (S.on) readHands(f); };
km.onStatus = s => { $('camSt').textContent = s || (km.mouse ? '마우스 모드' : '카메라 연결됨'); };
function loop(t){ requestAnimationFrame(loop); const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t; if (!S.on) return; if (S.paused) { S.nextT += dt * 1000; return; } update(dt, t); draw(t); }
$('optM').onclick = e => { const b = e.target.closest('button'); if (b) setMode(b.dataset.m); }; setMode(MODE);
async function start(){ audio(); $('msg').textContent = '카메라 여는 중…';
  try { if (!km.running) await km.start(); } catch (e) { if (window.SPKit && SPKit.noCamera()) return; $('msg').textContent = '카메라를 열 수 없어요: ' + e.message; return; }
  S.round = 0; S.popped = 0; setRound(); S.on = true; $('msg').textContent = ''; $('ov').classList.add('hidden'); }
function end(done){ S.on = false; $('ov').classList.remove('hidden'); $('ov').querySelector('h1').textContent = '🎈 다 했어요'; $('ovText').hidden = true; $('optM').hidden = true; $('msg').textContent = ''; $('btnStart').textContent = '다시';
  if (done && window.SPKit) SPKit.done('balloon', S.round); }
$('btnStart').onclick = start;
if (window.SPKit) SPKit.mount({ onRest: v => { S.paused = v; } });
window.__sp = S;
requestAnimationFrame(loop);
if (Q.has('go')) start();   // 카메라를 못 열어 마우스 방식으로 다시 열린 때
