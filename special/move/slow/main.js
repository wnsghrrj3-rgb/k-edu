// 천천히: 느린 박에 몸을 맞추기. 설계 v3 6장.
// 뼈대는 케이모션 리듬 체육의 복사본(../rhythm/): 카드가 흘러와 동그라미에 닿을 때 그 동작을 한다. 받아 주는 폭은 그대로 넉넉하게(600ms).
// 겉을 바꿨다: 밝은 바닷가(움직이는 풍경 바다를 찍은 그림 한 장), 흘러오는 것은 카드 한 줄뿐, 카메라 영상 없음, 주인공 아이가 한쪽에서 같은 동작을 같이 한다(따라 하기 놀이의 주인공을 찍은 그림).
// 규칙을 바꿨다: 단계 1 = 60박 · 네 박에 한 번 · 두 팔 올려 여섯 번 / 2 = 60박 · 두 박에 한 번 · 여덟 번 / 3 = 72박 · 두 박에 한 번 · 올려와 벌려를 번갈아 여덟 번.
// 못 맞춰도 아무 표시가 없다. 박 소리는 낮고 부드러운 북 하나, 음악은 없다.
// 끝이 다르다: 마지막 카드 뒤에 박이 차츰 느려지고 숨 쉬기 30초로 이어진다(둥근 빛이 커지면 들이쉬고 작아지면 내쉰다. 길잡이의 「숨 쉬어요」와 같은 그림). 그다음에 끝 화면.
// 누르기 방식: 카드가 닿을 때 화면을 누른다.   ?fake 확인용: 카메라 없이 지어낸 관절(window.__slow.child(fn))
import { createBody, puppet } from '../copy/body.js?v=1';

const F = window.SPFrame, opt = F.opt;
const stage = document.getElementById('stage'), ctx = stage.getContext('2d'); let W = 1280, H = 720;
function fit() { H = Math.max(560, Math.min(1100, Math.round(W * window.innerHeight / Math.max(1, window.innerWidth)))); stage.width = W; stage.height = H; }
fit(); window.addEventListener('resize', fit);
const load = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
const [bg, ...kid] = await Promise.all(['sea', 'kid_up0', 'kid_up3', 'kid_up6', 'kid_up10', 'kid_open3', 'kid_open6', 'kid_open10'].map((n) => load(`img/${n}.jpg`)));
const FR = { up: [kid[0], kid[1], kid[2], kid[3]], open: [kid[0], kid[4], kid[5], kid[6]] };
const LEVELS = { 1: { bpm: 60, per: 4, acts: ['up'], n: 6, lead: 4.0 }, 2: { bpm: 60, per: 2, acts: ['up'], n: 8, lead: 4.0 }, 3: { bpm: 72, per: 2, acts: ['up', 'open'], n: 8, lead: 3.4 } };
const WIN = 0.6, SAY = { up: '두 팔을 올려요.', open: '두 팔을 벌려요.' };
const S = { phase: 'idle', touch: false, cards: [], t: 0, beat: -1, sp: 1, lead: 4, hits: 0, passed: 0, pulse: 0, kidAct: 'up', kidA: 0, kidTo: 0, breath: 0, breathT: 0, breathPh: '', nextBeat: 0, beats: 0 };
const body = createBody();

// ── 소리: 낮고 부드러운 북 하나
let ac = null;
const wake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (_) { ac = null; } };
function drum(v = 1) { S.beats++; if (!ac || opt.vol <= 0) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(96, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.22); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.42 * opt.vol * v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.45); }

// ── 아이의 동작: 몸 인식(두 팔 올리기 · 벌리기가 시작되는 때) 또는 누르기
let act = null; const edge = { up: false, open: false }, hitsIn = [];
window.addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('.kf')) return; wake(); if (S.touch && S.phase === 'play') hitsIn.push({ a: 'any', t: S.t }); });
function readBody() {
  if (S.touch || !body.seen) { edge.up = edge.open = false; return; }
  for (const a of ['up', 'open']) { const on = body.level[a] > 0.5; if (on && !edge[a]) hitsIn.push({ a, t: S.t }); edge[a] = on; }
}
function judge() {
  while (hitsIn.length && S.t - hitsIn[0].t > 2) hitsIn.shift();
  for (const c of S.cards) {
    if (c.state !== 'wait') continue; const d = S.t - c.t;
    if (d > WIN) { c.state = 'passed'; S.passed++; F.note('passed', c.a); continue; }      // 못 맞춰도 아무 표시가 없다. 카드는 그대로 지나간다
    if (d < -WIN) break;
    const h = hitsIn.find((x) => !x.used && (x.a === c.a || x.a === 'any') && Math.abs(x.t - c.t) <= WIN);
    if (h) { h.used = true; c.state = 'hit'; c.hitAt = S.t; S.hits++; S.pulse = 1; F.note('hit', c.a + ' ' + Math.round((h.t - c.t) * 1000)); }
  }
}

// ── 그리기
const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
function pic(im, x, y, w, h, r) { ctx.save(); rr(x, y, w, h, r); ctx.clip(); if (im) { const s = Math.max(w / im.width, h / im.height), iw = im.width * s, ih = im.height * s; ctx.drawImage(im, x + (w - iw) / 2, y + (h - ih) * 0.3, iw, ih); } else { ctx.fillStyle = '#cfd8d6'; ctx.fillRect(x, y, w, h); } ctx.restore(); }
function draw() {
  if (bg) { const s = Math.max(W / bg.width, H / bg.height), w = bg.width * s, h = bg.height * s; ctx.drawImage(bg, (W - w) / 2, (H - h) / 2, w, h); } else { ctx.fillStyle = '#D9D3DA'; ctx.fillRect(0, 0, W, H); }
  if (S.phase === 'breath') {      // 숨 쉬기: 둥근 빛이 커지면 들이쉬고 작아지면 내쉰다
    ctx.fillStyle = 'rgba(247,245,240,.55)'; ctx.fillRect(0, 0, W, H);
    const R = Math.min(W, H) * 0.34 * (0.45 + 0.55 * S.breath), cx = W / 2, cy = H * 0.46, g = ctx.createRadialGradient(cx - R * 0.2, cy - R * 0.3, R * 0.05, cx, cy, R);
    g.addColorStop(0, '#BFE3E0'); g.addColorStop(0.6, '#5BAEB0'); g.addColorStop(1, '#2F7F86');
    ctx.save(); ctx.shadowColor = 'rgba(91,174,176,.4)'; ctx.shadowBlur = 60; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.3); ctx.fill(); ctx.restore();
    return;
  }
  if (S.phase !== 'play' && S.phase !== 'demo' && S.phase !== 'slowing') return;
  // 카드가 흘러오는 한 줄
  const y = H * 0.27, hx = W * 0.17, cs = 150, r = cs / 2 + 14;
  ctx.fillStyle = 'rgba(255,255,255,.5)'; rr(40, y - cs / 2 - 22, W - 80, cs + 44, 40); ctx.fill();
  const bp = S.sp > 0 ? Math.max(0, 1 - ((S.t - S.lastBeatT) / 0.5)) : 0;
  ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(47,127,134,' + (0.55 + 0.3 * S.pulse) + ')'; ctx.fillStyle = 'rgba(255,255,255,' + (0.6 + 0.3 * S.pulse) + ')';
  ctx.beginPath(); ctx.arc(hx, y, r + 4 * bp + 10 * S.pulse, 0, 6.3); ctx.fill(); ctx.stroke();
  for (const c of S.cards) {
    const dt = c.t - S.t; if (dt > S.lead || dt < -1.2) continue;
    const x = hx + (W - 60 - hx) * (dt / S.lead), a = c.state === 'hit' ? Math.max(0, 1 - (S.t - c.hitAt) / 0.7) : dt < 0 ? Math.max(0, 1 + dt / 1.2) : Math.min(1, (S.lead - dt) / 0.5);
    ctx.globalAlpha = a; ctx.save(); ctx.shadowColor = 'rgba(31,42,48,.22)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5; ctx.fillStyle = '#fff'; rr(x - cs / 2 - 6, y - cs / 2 - 6, cs + 12, cs + 12, 30); ctx.fill(); ctx.restore();
    pic(FR[c.a][3], x - cs / 2, y - cs / 2, cs, cs, 26); ctx.globalAlpha = 1;
  }
  // 같이 하는 아이
  const kw = Math.min(330, H * 0.44), kh = kw * 1.25, kx = W - kw - 56, ky = H - kh - 26, fr = FR[S.kidAct], f = Math.min(3, Math.max(0, S.kidA * 3)), i0 = Math.floor(f), i1 = Math.min(3, i0 + 1), k = f - i0;
  ctx.save(); ctx.shadowColor = 'rgba(31,42,48,.22)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; ctx.fillStyle = '#fff'; rr(kx - 8, ky - 8, kw + 16, kh + 16, 34); ctx.fill(); ctx.restore();
  pic(fr[k > 0.5 ? i1 : i0], kx, ky, kw, kh, 28);      // 그림을 섞지 않고 가까운 한 장만(팔이 겹쳐 보이지 않게)
}

// ── 장마다
S.lastBeatT = -9;
function tick(dt) {
  S.t += dt; S.pulse = Math.max(0, S.pulse - dt * 2.2);
  readBody();
  if (S.phase === 'play' || S.phase === 'demo') {
    if (S.t >= S.nextBeat) { drum(); S.lastBeatT = S.t; S.nextBeat += S.sp; }
    if (S.phase === 'play') judge();
    // 아이 그림: 카드가 닿기 조금 앞서 팔을 올리기 시작해, 닿을 때 다 올리고, 조금 있다 내린다
    const c = S.cards.find((x) => x.t - S.t > -0.9); S.kidTo = 0;
    if (c) { const d = c.t - S.t; if (d < 0.7 && d > -0.9) { S.kidTo = 1; S.kidAct = c.a; } else if (S.kidA < 0.05) S.kidAct = c.a; }
  } else S.kidTo = 0;
  S.kidA += (S.kidTo - S.kidA) * Math.min(1, dt * 4.2);
}
const chart = (L, start, n = L.n) => Array.from({ length: n }, (_, i) => ({ a: L.acts[i % L.acts.length], t: start + i * L.per * (60 / L.bpm), state: 'wait' }));
async function demo(L) {      // 보여 주기: 카드 하나가 흘러와 닿고, 아이가 두 팔을 올린다
  S.phase = 'demo'; S.sp = 60 / L.bpm; S.lead = L.lead; S.nextBeat = S.t + 0.4; S.cards = chart(L, S.nextBeat + Math.ceil(L.lead / S.sp) * S.sp, 1); const c = S.cards[0];
  F.say('동그라미에 닿으면 두 팔을 올려요.'); await F.until(() => S.t >= c.t); c.state = 'hit'; c.hitAt = S.t; S.pulse = 1; await F.wait(1.8); F.cap('');
}
async function run({ touch, again }) {
  wake(); const L = LEVELS[opt.level]; S.touch = touch; S.hits = S.passed = S.beats = 0; hitsIn.length = 0;
  const off = F.each(tick);
  try {
    if (!again) await demo(L);
    S.sp = 60 / L.bpm; S.lead = L.lead; S.nextBeat = Math.max(S.nextBeat, S.t + 0.2); S.cards = chart(L, S.nextBeat + 4 * S.sp + (L.lead > 4 * S.sp ? S.sp : 0)); S.phase = 'play';
    // 처음 한 번(단계 3은 동작이 바뀔 때마다) 무엇을 할지 말해 준다
    const told = new Set();
    for (const c of S.cards) { await F.until(() => S.t >= c.t - Math.min(L.lead, 2.6)); if (L.acts.length > 1 || !told.has(c.a)) { told.add(c.a); F.say(SAY[c.a], 'guide', { keep: L.acts.length > 1 ? 2.2 : 4 }); } }
    await F.until(() => S.t >= S.cards[S.cards.length - 1].t + S.sp);
    // 박이 차츰 느려진다
    S.phase = 'slowing'; F.cap('');
    for (const m of [1.3, 1.7, 2.2, 2.8]) { drum(0.9 - m * 0.12); S.lastBeatT = S.t; await F.wait(S.sp * m); }
    // 숨 쉬기 30초: 들이쉬기 4초 · 내쉬기 6초를 세 번
    S.phase = 'breath'; S.breath = 0; F.note('breath'); F.say('이제 숨을 쉬어요.'); await F.wait(2.2);
    const t0 = S.t; S.breathT = 0;
    await F.until(() => { const x = S.t - t0, n = Math.floor(x / 10), u = x % 10, inh = u < 4, p = inh ? u / 4 : 1 - (u - 4) / 6; S.breathT = x; S.breath = 0.5 - Math.cos(Math.PI * p) / 2;
      const ph = n + (inh ? 'in' : 'out'); if (ph !== S.breathPh && x < 30) { S.breathPh = ph; if (n === 0) F.say(inh ? '들이쉬어요.' : '내쉬어요.'); else F.cap(inh ? '들이쉬어요.' : '내쉬어요.'); }
      return x >= 30; });
    F.note('breath-end', String(Math.round(S.breathT)));
  } finally { off(); S.phase = 'end'; S.cards = []; S.breathPh = ''; }
}
(function loop() { requestAnimationFrame(loop); if (F.resting) return; if (opt.fake && act) body.feed(act(F.time), performance.now()); body.tick(); draw(); })();

window.__slow = {
  S, run, body, puppet, camera: async () => (opt.fake ? true : body.start()), seen: () => body.seen, stopCamera: () => body.stop(), child(fn) { act = fn; },
  state: () => ({ front: F.state, phase: S.phase, t: +S.t.toFixed(2), hits: S.hits, passed: S.passed, beats: S.beats, touch: S.touch, breathT: +S.breathT.toFixed(1), breath: +S.breath.toFixed(2), next: (S.cards.find((c) => c.state === 'wait') || {}).t ?? null, left: S.cards.filter((c) => c.state === 'wait').length, n: S.cards.length, kid: +S.kidA.toFixed(2), kidAct: S.kidAct }),
};
window.__slowGo();
