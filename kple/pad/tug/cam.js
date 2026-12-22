/* 셈 줄다리기 카메라판(?input=cam) — 전자칠판 앞에 둘이 서서 손목으로 꼬리표를 짚고 아래로 끌어내린다(설계 14장).
 * 띠는 화면 위에 붙는다(손을 들어야 닿는다). 손목이 꼬리표 아래 0.2초 머물면 쥐고(T.CAM_HOLD), 화면 높이의 18% 를 내리면 낸다(T.CAM_PULL).
 * 왼쪽에 선 사람의 손목은 왼편 줄만 쥔다(남의 줄은 아예 견주지 않는다). 주먹 인식에 기대지 않는다. 영상은 기기 밖으로 나가지 않는다.
 * 케이모션 엔진(/kmotion/kmotion.js)은 고치지 않고 불러다 쓴다. ?mouse=1 = 가짜 몸 둘(Q · E 로 손을 든다 — 도구 cam.mjs). */
import { createCamSeat, CAM } from '../core/camseat.js';
const DUO = .22;   // 엔진의 가짜 몸 둘이 벌어지는 몫(도구가 짚을 자리를 셈할 때만 쓴다)
export async function createTugCam({ H, G, T, feel, sound, submit, canGrab, wet, right }){
  if (!window.KMotion) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = '/kmotion/kmotion.js'; s.onload = res; s.onerror = () => rej(new Error('kmotion.js 를 못 불러옴')); document.head.appendChild(s); });
  const cam = await createCamSeat({});
  const fx = document.createElement('canvas'); fx.id = 'pad-wrists'; fx.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:18;pointer-events:none'; document.body.appendChild(fx); const g = fx.getContext('2d');
  const fit = () => { fx.width = innerWidth; fx.height = innerHeight; }; fit(); addEventListener('resize', fit);
  const col = i => getComputedStyle(document.documentElement).getPropertyValue(i ? '--right' : '--left').trim() || '#fff';
  const held = [null, null], hover = [null, null], cool = [0, 0]; let pulls = 0, turn = 0; G.camPulls = 0;
  const zoneY = () => innerHeight * (T.BAND + .08);   // 띠(34%) 조금 아래까지 — 손을 든 것으로 본다
  /** 손목 아래의 꼬리표(자기 편 것만). 가로로 가장 가까운 것, 꼬리표 너비의 3/4 안 */
  function tagAt(side, x, y){ if (y > zoneY()) return null; let best = null, bd = 1e9; for (const U of H[side]) { if (U.box.classList.contains('empty')) continue; for (const P of U.pulls) { const r = P.tag.getBoundingClientRect(); if (!r.width) continue; const d = Math.abs(x - (r.left + r.width / 2)); if (d < r.width * .75 && d < bd) { bd = d; best = P; } } } return best; }
  function show(P, dy, k){ P.tag.style.transform = `translateY(${dy}px) scale(${feel.FEEL.TOUCH_SCALE})`; P.rope.style.height = `calc(3.4vmin + ${dy}px)`; P.el.classList.toggle('taut', k > .5); P.el.classList.toggle('ready', k >= 1); }
  function drop(i, back){ const h = held[i]; if (!h) return; held[i] = null; const P = h.P; P.el.classList.remove('drag', 'taut', 'ready'); P.tag.style.transform = ''; P.rope.style.height = ''; sound.tension('c' + i, null); if (back) sound.play('tick'); }
  function unaim(i){ if (hover[i]) hover[i].P.el.classList.remove('aim'); hover[i] = null; }
  function tick(dt){ const W = innerWidth, Hh = innerHeight, thr = T.CAM_PULL * Hh;
    for (let i = 0; i < 2; i++) { const p = cam.people[i]; if (!G.playing || G.auto[i] || !p) { drop(i, false); unaim(i); continue; }
      const h = held[i];
      if (h) { const w = p.wrists[h.wi]; if (!w.ok) { h.lost += dt; if (h.lost > .3) drop(i, true); continue; } h.lost = 0; h.dy = Math.max(0, w.y * Hh - h.y0); const k = Math.min(1, h.dy / thr); show(h.P, Math.min(h.dy, thr * 1.25), k); sound.tension('c' + i, k);
        if (h.dy >= thr) { const P = h.P; drop(i, false); cool[i] = .25; pulls++; G.camPulls = pulls; submit(P); }
        else if (Math.abs(w.x * W - h.x0) > W * .12 && h.dy < thr * .3) drop(i, true);   // 옆으로 빠져나가면 놓는다
        continue; }
      cool[i] -= dt; if (cool[i] > 0) { unaim(i); continue; }
      let f = null; for (let wi = 0; wi < 2 && !f; wi++) { const w = p.wrists[wi]; if (!w.ok) continue; const P = tagAt(i, w.x * W, w.y * Hh); if (P) f = { P, wi, w }; }
      if (!f) { unaim(i); continue; }
      if (!hover[i] || hover[i].P !== f.P) { unaim(i); hover[i] = { P: f.P, t: 0 }; f.P.el.classList.add('aim'); }
      hover[i].t += dt;
      if (hover[i].t >= T.CAM_HOLD) { unaim(i); if (!canGrab(f.P)) { wet(f.P); cool[i] = .5; continue; } held[i] = { P: f.P, wi: f.wi, y0: f.w.y * Hh, x0: f.w.x * W, dy: 0, lost: 0 }; f.P.el.classList.add('drag'); show(f.P, 0, 0); sound.play('tick'); } }
    // 손목 표시(효과) — 편 빛깔 동그라미. 쥐고 있으면 고리가 하나 더
    g.clearRect(0, 0, fx.width, fx.height); if (!G.playing) return; const u = Math.min(W, Hh) / 100;
    for (let i = 0; i < 2; i++) { const p = cam.people[i]; if (!p || G.auto[i]) continue; for (let wi = 0; wi < 2; wi++) { const w = p.wrists[wi]; if (!w.ok) continue; const x = w.x * W, y = w.y * Hh, on = held[i] && held[i].wi === wi; g.globalAlpha = .9; g.fillStyle = col(i); g.strokeStyle = '#fff'; g.lineWidth = u * .7; g.beginPath(); g.arc(x, y, u * (on ? 3.2 : 2.4), 0, 6.3); g.fill(); g.stroke(); if (on) { g.globalAlpha = .7; g.lineWidth = u * .5; g.beginPath(); g.arc(x, y, u * 4.6, 0, 6.3); g.stroke(); } } } g.globalAlpha = 1; }
  // ── 도구(cam.mjs)가 읽는 것: 가짜 몸(마우스)을 어디에 두고 어느 손을 들면 맞는 꼬리표 아래인가
  const rect = () => cam.wrap.querySelector('canvas').getBoundingClientRect();
  const mouseFor = (i, tx, off) => { const cx = tx * CAM.W - off - (i ? 1 : -1) * CAM.W * DUO; return CAM.W / 2 + (cx - CAM.W / 2) / .35; };
  function plan(){ if (!G.playing) return null; const r = rect(); for (let n = 0; n < 2; n++) { const i = (turn + n) % 2; if (held[i] || G.auto[i]) continue; const tag = right(i); if (!tag) continue; const b = tag.getBoundingClientRect(), tx = (b.left + b.width / 2) / innerWidth;
      for (const [key, off] of [['q', -70], ['e', 70]]) { const mx = mouseFor(i, tx, off); if (mx >= 4 && mx <= CAM.W - 4) { turn = i + 1; return { x: r.left + mx / CAM.W * r.width, y: r.top + r.height / 2, key, side: i }; } } } return null; }
  /** 왼쪽 사람의 오른손을 오른편 꼬리표 쪽으로 가장 멀리 뻗게 하는 자리 — 남의 줄을 쥐는지 본다 */
  function cross(){ const U = H[1][0]; if (!U || !U.pulls[0]) return null; const r = rect(), b = U.pulls[0].tag.getBoundingClientRect(), mx = Math.max(4, Math.min(CAM.W - 4, mouseFor(0, (b.left + b.width / 2) / innerWidth, 70))); return { x: r.left + mx / CAM.W * r.width, y: r.top + r.height / 2, key: 'e' }; }
  const heldNow = () => [0, 1].flatMap(i => [held[i], hover[i]].filter(Boolean).map(h => ({ person: i, side: h.P.side, wrong: h.P.side !== i })));
  return { cam, seat: cam.seat, tick, plan, cross, held: heldNow, pulls: () => pulls };
}
