/* 「한 집안 백 년」 채우기 3 — 긴장 손질(2026-12-09). 설계 ①-5 「마감이 있고, 놓치면 잃는다 … 못 하면 무엇을 잃는지 미리 보여 준다」.
   다섯 연장 가운데 판 전체에 쓰는 셋 + 둘의 화면 조각:
   ① 조여 오는 마감 clock(dt, spec) — 할 일 카드 아래 남은 시간 막대 + 「놓치면 — ○○」. 마지막 1/3 에 막대가 숨 쉬듯 커지고, 화면 가장자리가 은은한 주황,
      나무 두드리는 소리가 점점 빨라지고(소리 끔 · 숨은 창 · 시험 때는 소리 없음), 그 일에 걸린 사람이 「서둘러!」 한 마디(한 번).
   ③ 아슬아슬 — 마감 15% 안에 해내면 「간신히!」(카메라가 살짝 다가감 + 밝은 소리 + 안도의 한 마디), 놓치면 무엇을 잃었는지 한 줄 + 「그래도 길은 이어진다」.
   ⑤ 모른 채 고르기 → 드러남 reveal(o) — 북 소리 1.5초(게임 시간) 뒤 카드가 뒤집힌다. 판을 멈추지 않는 카드 — 「계속」을 누르거나 조금 뒤 저절로 닫힌다.
   ④ 숨죽이는 장면의 👁 막대 eye() · ② 다가오는 것의 거리 칩 chip().
   모두 게임 시간(dt)으로만 돈다(진짜 시간 setTimeout 없음 — 시험 몰이꾼이 update 를 직접 부른다). 놀이 규칙 · 난수(R)는 건드리지 않는다. */
const CSS = `
#mis .dl{margin-top:7px;font-size:13px;font-weight:800;color:#6a4310;line-height:1.35;display:none}
#mis .dl .dh{display:flex;justify-content:space-between;gap:6px;align-items:baseline}#mis .dl .dh b{font-size:15px;color:#a0400a;font-variant-numeric:tabular-nums;white-space:nowrap}
#mis .dl .db{height:8px;border-radius:5px;background:#eadfbf;overflow:hidden;margin:3px 0 2px;transform-origin:left center}#mis .dl .db i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#ffcf4d,#ff9a3a);border-radius:5px}
#mis .dl small{display:block;font-size:12px;font-weight:800;color:#a0402a}
#mis .dl.hot .db i{background:linear-gradient(90deg,#ff9a3a,#e8603a)}#mis .dl.hot .db{animation:tbreath .62s ease-in-out infinite}#mis .dl.hot .dh b{color:#c0300a}
@keyframes tbreath{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.6)}}
#tbeat{position:fixed;left:50%;top:31%;transform:translate(-50%,-50%) scale(.7);z-index:9;pointer-events:none;opacity:0;transition:opacity .22s,transform .3s cubic-bezier(.3,1.6,.5,1);text-align:center;font-weight:900;border-radius:20px;padding:12px 26px 13px;width:max-content;max-width:min(560px,90vw);box-sizing:border-box}
#tbeat.on{opacity:1;transform:translate(-50%,-50%) scale(1)}#tbeat b{display:block;font-size:30px;line-height:1.15}#tbeat small{display:block;font-size:15px;font-weight:800;margin-top:4px;line-height:1.4}
#tbeat.near{background:#fff4c8;color:#5a3a00;box-shadow:0 6px 0 #d8a420,0 0 0 4px rgba(255,207,77,.45)}#tbeat.miss b{font-size:22px}#tbeat.miss{background:rgba(30,34,48,.94);color:#ffe0d0;box-shadow:0 5px 0 rgba(0,0,0,.35);border:2px solid #ff9a7a}#tbeat.miss small{color:#ffe9b0}
#tbeat.step{background:rgba(255,248,226,.95);color:#3a2a00;box-shadow:0 5px 0 rgba(0,0,0,.28)}
#trv{position:fixed;inset:0;z-index:23;display:none;align-items:center;justify-content:center;background:rgba(20,24,34,.38);padding:14px;box-sizing:border-box;perspective:900px}
#trv .tcard{position:relative;width:min(440px,92vw);min-height:190px;transform-style:preserve-3d;transition:transform .55s cubic-bezier(.4,1.4,.5,1)}#trv .tcard.flip{transform:rotateY(180deg)}
#trv .tf{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:18px;padding:16px 18px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.45)}
#trv .tf1{background:#20283a;color:#fff;border:3px solid #ffcf4d}#trv .tf2{background:#fff8e2;color:#2a2410;border:3px solid #ffcf4d;transform:rotateY(180deg)}#trv .tf2.bad{border-color:#e8806a;background:#fdeee6}
#trv .tic{font-size:40px;line-height:1}#trv .tq{font-size:20px;font-weight:900;margin-top:8px;line-height:1.35}#trv .tdots{font-size:26px;letter-spacing:6px;color:#ffcf4d;margin-top:6px;min-height:30px}
#trv .tres{font-size:22px;font-weight:900;margin-top:6px;line-height:1.3}#trv .tsub{font-size:14.5px;font-weight:700;margin-top:6px;line-height:1.5;color:#5a4a20}#trv .tf2.bad .tsub{color:#7a3a2a}
#trv button{margin-top:10px;font:inherit;font-size:16px;font-weight:900;padding:8px 24px;border-radius:12px;border:0;background:#ffcf4d;color:#2a2008;cursor:pointer}
#teye{position:fixed;left:50%;top:104px;transform:translateX(-50%);z-index:6;pointer-events:none;display:none;background:rgba(14,22,44,.86);color:#fff;border-radius:14px;padding:6px 12px 8px;width:min(300px,80vw);box-sizing:border-box;text-align:center;font-weight:900;font-size:14px}
#teye .eb{height:10px;border-radius:6px;background:rgba(255,255,255,.16);overflow:hidden;margin:4px 0 3px}#teye .eb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffe08a,#ff7a4a);border-radius:6px}
#teye small{display:block;font-size:12.5px;font-weight:800;color:#ffe9a8}#teye.seen small{color:#ffb0a0}#teye.safe small{color:#b8f0a0}
#tchip{position:fixed;left:50%;top:60px;transform:translateX(-50%);z-index:5;pointer-events:none;display:none;background:rgba(40,26,14,.86);color:#ffe9b0;border:2px solid rgba(255,190,90,.7);border-radius:999px;padding:5px 14px;font-size:14.5px;font-weight:900;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis}
#tchip.hot{border-color:#ff8a5a;color:#fff0e0}
#chc .hbar.tight i{background:#ff8a4a}#chc .hbar.tight{animation:tbreath .62s ease-in-out infinite;transform-origin:left center}
#chc .htap{text-align:center;font-size:14px;font-weight:900;color:#ffc4a0;min-height:20px;margin:2px 0}#chc .htap i{display:inline-block;font-style:normal;transition:transform .08s}#chc .htap i.t{transform:translateY(3px) rotate(-12deg)}
body.dusk #c{filter:brightness(.62) saturate(.72) sepia(.18)}
body.tnight #c{filter:brightness(.46) saturate(.5) contrast(1.1)}
#ov .cliff{font-weight:900;color:#ffd08a;background:rgba(255,160,60,.14);border-left:4px solid #ff9a4a;border-radius:8px;padding:6px 12px;text-align:left;font-size:15px;line-height:1.5;margin:8px 0}
@media (max-width:640px){#tbeat b{font-size:24px}#tbeat.miss b{font-size:18px}#tbeat small{font-size:13.5px}#tbeat{top:44%}#teye{top:auto;bottom:146px;font-size:13px}#tchip{top:auto;bottom:162px;font-size:13px;padding:4px 11px}#trv .tq{font-size:17px}#trv .tres{font-size:19px}#trv .tsub{font-size:13px}#mis .dl{font-size:12px}#mis .dl small{font-size:11px}#ov .cliff{font-size:13.5px}}
@media (prefers-reduced-motion:reduce){#mis .dl.hot .db,#chc .hbar.tight{animation:none}#trv .tcard{transition:none}#tbeat{transition:opacity .2s}}
`;
export const REDUCED = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
export function tenseKit({ $, tone, noise, quiet, card, vig }) {
  if (!document.getElementById('tenseCss')) { const st = document.createElement('style'); st.id = 'tenseCss'; st.textContent = CSS; document.head.appendChild(st); }
  const mk = (tg, id, html, parent = document.body) => { const e = document.createElement(tg); if (id) e.id = id; if (html) e.innerHTML = html; parent.appendChild(e); return e; };
  const dl = mk('div', null, '<div class="dh"><span></span><b></b></div><div class="db"><i></i></div><small></small>', card); dl.className = 'dl';
  const [dh, db, dlost] = dl.children, dt1 = dh.children[0], dt2 = dh.children[1], dbar = db.firstElementChild;
  const bt = mk('div', 'tbeat'), rvE = mk('div', 'trv'), eyeE = mk('div', 'teye', '<span></span><div class="eb"><i></i></div><small></small>'), chipE = mk('div', 'tchip');
  const snd = (f) => { if (!quiet()) try { f(); } catch (e) { /* 소리 없이 */ } };
  const T = { prev: {}, tickT: 0, hurried: {}, beatT: 0, push: 0, rv: null, vk: 0, eyeV: 0, chipK: '', dlK: '', missed: {}, nearN: 0, missN: 0, log: [] };
  /* ── ① 조여 오는 마감 ── list = [{ id, t, left, total, lost, ok, hurry(), relief, after }] — 지금 걸린 마감 모두(해낸 것도 ok 로). 카드엔 가장 급한(못 한) 하나 */
  function clock(dt, list) {
    let k = 0; const live = (list || []).filter((s) => s && s.total > 0); for (const s of live) s.f = Math.max(0, Math.min(1, s.left / s.total));
    const spec = live.filter((s) => !s.ok).sort((a, b) => a.f - b.f)[0] || null;
    if (spec) { const f = spec.f; k = f < 1 / 3 ? (1 / 3 - f) * 3 : 0;
      const key = `${spec.id}|${spec.t}|${Math.ceil(spec.left)}|${spec.lost}|${k > 0}`; if (key !== T.dlK) { T.dlK = key; dt1.textContent = '⏳ ' + spec.t; dt2.textContent = `${Math.max(0, Math.ceil(spec.left))}초`; dlost.textContent = spec.lost ? `놓치면 — ${spec.lost}` : ''; dl.classList.toggle('hot', k > 0); }
      dbar.style.width = (f * 100).toFixed(1) + '%'; dl.style.display = 'block';
      if (k > 0 && !T.hurried[spec.hk || spec.id]) { T.hurried[spec.hk || spec.id] = 1; if (spec.hurry) spec.hurry(); }
      T.tickT -= dt; if (k > 0 && T.tickT <= 0) { T.tickT = 0.95 - 0.6 * k; snd(() => { tone(560, 420, 0.05, 'triangle', 0.035 + k * 0.04); if (k > 0.55) tone(90, 60, 0.12, 'sine', 0.05 + k * 0.08, 0.02); }); } }
    else { if (dl.style.display !== 'none') dl.style.display = 'none'; T.dlK = ''; }
    /* ③ 아슬아슬 — 마감마다 따로 본다: 못 했다가 해냈는데 남은 몫이 15% 아래 → 「간신히!」 · 사라질 때(철이 넘어감 · 시간이 다 됨) 거의 0 이었고 못 했으면 「놓쳤다」 */
    const now = {}; for (const s of live) now[s.id] = s;
    for (const id in T.prev) { const L = T.prev[id], c = now[id];
      if (c && !L.okv && c.ok && L.f < 0.15 && c.near !== false) near(c.nearT || '간신히!', c.relief || '');
      if (!c && !L.okv && L.f < 0.05 && L.lost && !T.missed[L.mk || id]) { T.missed[L.mk || id] = 1; miss(L.lost, L.after || '그래도 길은 이어진다'); } }
    T.prev = {}; for (const s of live) T.prev[s.id] = { f: s.f, okv: !!s.ok, lost: s.lost, after: s.after, mk: s.mk };
    T.vk = Math.max(T.vk - dt * 1.5, k);
    return k; }
  function near(title, sub) { T.nearN++; T.log.push('near:' + title + (sub ? ' — ' + String(sub).replace(/<[^>]+>/g, '').slice(0, 40) : '')); show('near', title, sub, 2.4); T.push = REDUCED() ? 0 : 1; snd(() => { [784, 988, 1319].forEach((f, i) => tone(f, f * 1.01, 0.28, 'triangle', 0.1, i * 0.07)); }); }
  function miss(lost, after) { T.missN++; T.log.push('miss:' + lost); show('miss', '놓쳤다 — ' + lost, after, 3.4); snd(() => { tone(330, 220, 0.4, 'sine', 0.08); tone(247, 165, 0.5, 'sine', 0.06, 0.18); }); }
  function step(title, sub, sec = 2.2, push = true) { show('step', title, sub, sec); if (push && !REDUCED()) T.push = Math.max(T.push, 0.7); snd(() => { tone(196, 150, 0.22, 'sine', 0.12); tone(392, 392, 0.2, 'triangle', 0.07, 0.12); }); }
  function show(cls, title, sub, sec) { bt.className = cls; bt.innerHTML = `<b>${title}</b>${sub ? `<small>${sub}</small>` : ''}`; void bt.offsetWidth; bt.classList.add('on'); T.beatT = sec; }
  /* ── ⑤ 모른 채 고르기 → 드러남 ── o = { ic, wait, res, sub, bad, then } — 1.5초 북(게임 시간) → 뒤집힘 → 「계속」 또는 3.2초 뒤 저절로 */
  function reveal(o) { T.rv = { ...o, t: 0, ph: 'roll', dot: 0, hold: 0 }; T.log.push('reveal:' + (o.id || o.wait));
    rvE.innerHTML = `<div class="tcard"><div class="tf tf1"><div class="tic">🥁</div><div class="tq">${o.wait}</div><div class="tdots"></div></div><div class="tf tf2${o.bad ? ' bad' : ''}"><div class="tic">${o.ic || '📜'}</div><div class="tres">${o.res}</div>${o.sub ? `<div class="tsub">${o.sub}</div>` : ''}<button>계속</button></div></div>`;
    rvE.querySelector('button').onclick = (e) => { e.stopPropagation(); close(); }; rvE.style.display = 'flex'; }
  function close() { const R = T.rv; if (!R) return; T.rv = null; rvE.style.display = 'none'; if (R.then) R.then(); }
  function revealTick(dt) { const R = T.rv; if (!R) return; R.t += dt;
    if (R.ph === 'roll') { const n = Math.floor(R.t / 0.12); if (n !== R.dot) { R.dot = n; snd(() => tone(110 + (n % 2) * 14, 80, 0.07, 'sine', 0.05 + Math.min(0.12, R.t * 0.06))); rvE.querySelector('.tdots').textContent = '·'.repeat(1 + (n % 4)); }
      if (R.t >= 1.5) { R.ph = 'shown'; rvE.querySelector('.tcard').classList.add('flip'); if (REDUCED()) { rvE.querySelector('.tf1').style.visibility = 'hidden'; rvE.querySelector('.tf2').style.transform = 'none'; rvE.querySelector('.tcard').style.transform = 'none'; } snd(() => (R.bad ? tone(260, 196, 0.35, 'sine', 0.09) : [523, 784].forEach((f, i) => tone(f, f, 0.25, 'triangle', 0.1, i * 0.08)))); } }
    else { R.hold += dt; if (R.hold >= (R.holdSec || 3.2)) close(); } }
  /* ── ④ 👁 막대 · ② 거리 칩 ── */
  function eye(v, label, state) { if (v == null) { if (eyeE.style.display !== 'none') eyeE.style.display = 'none'; return; } eyeE.style.display = 'block'; eyeE.className = state || ''; eyeE.children[0].textContent = label; eyeE.children[1].firstElementChild.style.width = (Math.max(0, Math.min(1, v)) * 100).toFixed(0) + '%'; eyeE.children[2].textContent = state === 'seen' ? '보일라 — 멈춰! (가만히 서거나 숨을 곳 뒤로)' : state === 'safe' ? '숨었다 — 지금은 안 보인다' : '등불이 비키는 사이에 움직이자'; T.vk = Math.max(T.vk, v * 0.7); }
  function chip(text, hot) { const k = text ? text + (hot ? '!' : '') : ''; if (k === T.chipK) return; T.chipK = k; chipE.style.display = text ? 'block' : 'none'; if (text) { chipE.textContent = text; chipE.classList.toggle('hot', !!hot); } }
  /* 띠(간신히 · 놓쳤다)는 놀이 중에만 줄어든다 — 카드(식구 · 해 끝 · 고르기)가 떠 있으면 숨었다가 놀이로 돌아오면 남은 만큼 보인다(카드를 덮지 않게) */
  function tick(dt, playing = true) { bt.style.visibility = playing ? '' : 'hidden'; if (playing && T.beatT > 0) { T.beatT -= dt; if (T.beatT <= 0) bt.classList.remove('on'); } if (T.push > 0) T.push = Math.max(0, T.push - dt * 0.8); if (!playing) T.vk = Math.max(0, T.vk - dt * 1.5);
    const k = T.vk; vig.style.boxShadow = k > 0.02 ? `inset 0 0 ${130 + k * 90}px ${24 + k * 46}px rgba(255,150,50,${(0.1 + k * 0.24).toFixed(3)})` : 'none'; }
  return { clock, near, miss, step, reveal, revealTick, close, eye, chip, tick, T, get revealing() { return !!T.rv; }, get push() { return T.push; } };
}
