/* 독립군의 1920년 · 채우기 3 「긴장 손질」(2026-12-09, 설계 ①-5 「마감이 있고, 놓치면 잃는다」)
   판 엔진에 붙는 다섯 가지 — 장은 값만 돌려주고, 보이는 것 · 들리는 것은 여기서 한 번에 그린다.
   1 조여 오는 마감: 장의 clock() → 길잡이 카드 아래 남은 초 · 「놓치면 — ○○」. 마지막 3분의 1 은 칩이 뛰고 · 화면 가장자리가 어스름해지고 · 똑딱이가 빨라지고 · 그 사람이 한 번 재촉한다.
   2 다가오는 것이 보인다: 장의 threats() → 「○○까지 N걸음」 칩 + 작은 지도 표시. 등불 · 횃불 · 먼지는 lamp() · dust() 로(멀리 · 작게).
   3 아슬아슬: clockEnd(id, ok) — 남은 때가 15% 아래로 해내면 「간신히!」(가까이 당기기 + 밝은 소리 + 그 사람의 말), 놓치면 잃은 것을 그대로 보여 주고 더 어려운 길로 이어진다.
   4 숨죽이는 장면: hush() — 보는 눈(등불 · 망원경 · 문간)의 부채꼴이 땅에 보이고, 들키면 👁 이 찬다. 가만히(엎드림) · 가림 뒤면 줄어든다. 다 차면 「들켰다」는 말로만.
     아무것도 안 하면 곁의 사람이 천천히 이끈다(가운데 끝).
   5 모른 채 고르기 → 드러남: reveal(물음, 결과) — 1.5초 북소리 뒤에 카드가 뒤집힌다. 장 끝 카드에는 다음 장의 한 줄(「다음 — …」).
   시간은 모두 판 시간(dt)으로 센다(setTimeout 을 쓰지 않는다 — 자동 판이 실제 시간을 멈춘다). 소리는 끄기 · 숨은 쪽 · 시험에서는 안 난다.
   다친 모습 · 번쩍임 · 갑자기 놀래기는 없다. 움직임 줄이기(prefers-reduced-motion)면 가까이 당기기도 없다.
   한 줄 가운데 슬래시 두 개 주석 금지(블록 주석만). */
import { clamp, lerp, dist } from '../scene/kit.js';

/* 장 끝 카드의 「다음 — …」: 다음에 정말 오는 장에서 한 줄 */
export const CLIFF = {
  b11: '강 건너 마을 — 낯선 봇짐장수가 무엇을 물어 올까',
  b12: '한 달 뒤, 밤 고갯길로 짐을 지고 넘는다',
  b13: '여름 — 나루의 적을 골짜기 안까지 꾀어 와야 한다',
  b21: '그날 밤 — 새벽까지 여덟 집을 다 깨울 수 있을까',
  b22: '한낮 — 꼬리가 장승을 다 지날 때까지 숨죽인다',
  b23: '가을 — 큰 군대가 간도로 들어온다는 소식이 온다',
  b31: '북쪽 숲으로 긴 행군 — 뒤에서 무엇이 따라올까',
  b32: '청산리 — 엿새 동안의 싸움이 기다린다',
  b51: '며칠 뒤 눈보라 — 누구와 마지막 인사를 할까',
  v1: '여름밤 — 아궁이 불을 끄고 이웃을 깨워 산으로',
  v2: '가을 아침 — 부대는 떠나고, 나는 남는 쪽이다',
  v3: '어랑촌의 한낮 — 주먹밥이 늦으면 능선이 물러난다',
  v4: '첫눈 내린 새벽 — 강 포수네 아이가 달려온다',
  r1: '봉오동 날 — 봉우리 사이를 쪽지 들고 달린다',
  r2: '가을 숲 — 검문 너머 다른 부대를 찾아야 한다',
  r3: '어랑촌 — «왼쪽 능선이 비었다»를 홍범도 부대에',
  r4: '첫눈 내린 새벽 — 강가에 횃불이 보였다' };

const CSS = `
#vig3{position:fixed;inset:0;pointer-events:none;z-index:1;opacity:0;transition:opacity .6s;box-shadow:inset 0 0 160px 70px rgba(74,44,18,.75)}
body.titling #vig3,body.cine #vig3{opacity:0!important}
#mis .mclk{display:none;margin-top:7px;padding:5px 9px 6px;border-radius:9px;background:rgba(31,59,45,.1);border:1px solid rgba(31,59,45,.25);font-size:13px;font-weight:800;color:#2a2410;line-height:1.35}
#mis .mclk b{font-family:var(--serif,serif);font-size:18px;font-weight:900;margin-right:5px;font-variant-numeric:tabular-nums}
#mis .mclk i{display:block;font-style:normal;font-size:12px;color:#8a3a20;font-weight:900}
#mis .mclk u{display:block;height:5px;border-radius:3px;background:rgba(0,0,0,.12);margin-top:4px;overflow:hidden;text-decoration:none}
#mis .mclk u s{display:block;height:100%;background:linear-gradient(90deg,#b84a2a,#d8a94a);text-decoration:none;transition:width .25s}
#mis .mclk.hot{background:rgba(160,70,30,.14);border-color:rgba(160,70,30,.55)}
#mis .mclk.hot b{color:#9a3418}
@media (prefers-reduced-motion:no-preference){#mis .mclk.hot{animation:clkp .9s ease-in-out infinite}}
@keyframes clkp{50%{transform:scale(1.035);box-shadow:0 0 0 3px rgba(200,110,40,.25)}}
#mis .mthr{display:none;margin-top:6px;padding:4px 9px 5px;border-radius:9px;background:rgba(120,40,24,.1);border:1px dashed rgba(120,40,24,.45);font-size:13px;font-weight:900;color:#6a2414}
#mis .mthr.near{background:rgba(150,50,24,.16);border-style:solid}
#clkIn{position:fixed;left:50%;top:112px;transform:translateX(-50%);z-index:6;pointer-events:none;background:rgba(18,26,20,.92);color:#f6ecd0;border:1px solid rgba(216,169,74,.6);border-radius:10px;padding:7px 16px 8px;font-size:14px;font-weight:800;text-align:center;opacity:0;transition:opacity .35s;max-width:min(520px,calc(100vw - 24px));line-height:1.45}
#clkIn b{color:#ffd780;font-family:var(--serif,serif);font-size:16px}#clkIn i{display:block;font-style:normal;color:#ffb08a;font-size:13.5px}
#clkIn.on{opacity:1}
#beat{position:fixed;left:50%;top:24%;transform:translateX(-50%);z-index:7;pointer-events:none;text-align:center;opacity:0;transition:opacity .3s;max-width:min(620px,calc(100vw - 24px))}
#beat.on{opacity:1}
#beat b{display:block;font-family:var(--serif,serif);font-size:46px;font-weight:900;color:#fff6c8;text-shadow:0 3px 18px rgba(255,190,80,.55),0 2px 6px rgba(0,0,0,.7);letter-spacing:.06em}
#beat span{display:inline-block;margin-top:6px;background:rgba(14,20,16,.86);color:#f6ecd0;border-radius:10px;padding:6px 14px 7px;font-size:16px;font-weight:800;border:1px solid rgba(216,169,74,.45)}
#beat.miss b{font-size:30px;color:#ffd7c0;text-shadow:0 2px 10px rgba(0,0,0,.7)}
#beat.miss span{border-color:rgba(255,154,122,.5)}
#beat small{display:block;margin-top:5px;font-size:13.5px;font-weight:800;color:#e6dcc0;text-shadow:0 1px 3px #000}
#reveal{position:fixed;left:50%;top:30%;transform:translateX(-50%);z-index:8;pointer-events:none;opacity:0;transition:opacity .3s;width:min(460px,calc(100vw - 30px));perspective:600px}
#reveal.on{opacity:1}
#reveal .rc{background:linear-gradient(180deg,#f6efda,#e8dbb8);color:#1d1a14;border-radius:8px;border-top:5px solid #1f3b2d;box-shadow:0 12px 34px rgba(0,0,0,.45);padding:14px 18px 15px;text-align:center}
#reveal .rq{font-family:var(--serif,serif);font-size:19px;font-weight:900}
#reveal .rd{font-size:26px;letter-spacing:.3em;color:#7a6a4a;font-weight:900}
#reveal .rr b{display:block;font-family:var(--serif,serif);font-size:21px;font-weight:900;margin-bottom:3px}
#reveal .rr span{display:block;font-size:14.5px;font-weight:700;color:#4a4232;line-height:1.5}
#reveal.bad .rc{border-top-color:#b03a26}#reveal.good .rc{border-top-color:#2f8a52}
@media (prefers-reduced-motion:no-preference){#reveal.flip .rc{animation:rflip .45s ease-out}}
@keyframes rflip{0%{transform:rotateX(80deg);opacity:.2}100%{transform:none;opacity:1}}
#ov .cliff{font-family:var(--serif,serif);font-size:15.5px;font-weight:900;color:#6a2a18;margin:12px 0 2px;padding:8px 12px;border-left:4px solid #b84a2a;background:rgba(184,74,42,.07);border-radius:0 6px 6px 0}
@media (max-width:640px){#beat{top:30%}#beat b{font-size:34px}#beat span{font-size:14px}#clkIn{top:62px;bottom:auto;font-size:12px;padding:5px 10px 6px;max-width:72vw}#clkIn b{font-size:13.5px}#clkIn i{font-size:11.5px}#reveal{top:34%}#reveal .rq{font-size:16px}#mis .mclk{font-size:12px;margin-top:5px;padding:4px 8px}#mis .mclk b{font-size:16px}}
`;

export function makeTense({ S, $, T, N, say, scene, groundFan, Hq, THREE, MUTE, mis }) {
  if (!document.getElementById('tenseCss')) { const st = document.createElement('style'); st.id = 'tenseCss'; st.textContent = CSS; document.head.appendChild(st); }
  const mk = (tag, id, parent = document.body) => { const e = document.createElement(tag); if (id) e.id = id; parent.appendChild(e); return e; };
  const vig = mk('div', 'vig3'), clkIn = mk('div', 'clkIn'), beatEl = mk('div', 'beat'), rev = mk('div', 'reveal');
  const chip = mk('div', null, mis.card); chip.className = 'mclk'; const thr = mk('div', null, mis.card); thr.className = 'mthr';
  const REDUCE = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const quiet = () => MUTE || document.hidden;
  const snd = { tick: (k) => { if (!quiet()) { T(1180 + k * 260, 1080 + k * 200, 0.035, 'square', 0.035 + k * 0.03); T(70, 46, 0.12, 'sine', 0.05 + k * 0.08); } },
    sting: () => { if (!quiet()) { [784, 988, 1175, 1568].forEach((f, i) => T(f, f, 0.16, 'triangle', 0.13, i * 0.07)); } },
    miss: () => { if (!quiet()) { T(330, 247, 0.5, 'sine', 0.11); T(247, 196, 0.6, 'sine', 0.08, 0.28); } },
    roll: () => { if (!quiet()) { T(92, 58, 0.16, 'sine', 0.22); N(0.06, 0.06, 240); } } };
  const st = { clk: null, seen: {}, last: {}, hot: {}, tickT: 0, vig: 0, inT: 0, beatT: 0, warm: null, push: 0, rv: null, beats: [], reveals: [], hush: null, hs: [], threat: null };

  /* ───── 1 조여 오는 마감 ───── */
  function clockTick(dt, CH, play) {
    const c = play && CH && CH.clock ? CH.clock() : null;
    st.clk = c;
    if (c && c.total > 0) {
      const left = Math.max(0, c.left), k = clamp(left / c.total, 0, 1);
      st.last[c.id] = { left, total: c.total, k };
      if (!st.seen[c.id]) { st.seen[c.id] = 1; if (!c.noIntro) { clkIn.innerHTML = `<b>⏳ ${c.what}</b> — ${Math.ceil(left)}초${c.loss ? `<i>놓치면 — ${c.loss}</i>` : ''}`; clkIn.classList.add('on'); st.inT = 3.2; } }
      const hot = k < 1 / 3 && left > 0, html = `<b>⏳ ${Math.ceil(left)}</b>초 · ${c.what}${c.loss ? `<i>놓치면 — ${c.loss}</i>` : ''}<u><s style="width:${(k * 100).toFixed(1)}%"></s></u>`;
      if (chip._h !== html) { chip.innerHTML = html; chip._h = html; } chip.style.display = 'block'; chip.classList.toggle('hot', hot);
      const v = hot ? clamp(1 - k * 3, 0, 1) : 0; st.vig = v;
      if (hot) { if (!st.hot[c.id]) { st.hot[c.id] = 1; if (c.hurry) say(`${c.who ? c.who + ' — ' : ''}「${c.hurry}」`, 'hurry_' + c.id, 3); }
        st.tickT -= dt; if (st.tickT <= 0) { st.tickT = lerp(1.0, 0.36, v); snd.tick(v); } }
    } else { chip.style.display = 'none'; st.vig = 0; }
    vig.style.opacity = (st.vig * 0.55).toFixed(3);
    if (st.inT > 0) { st.inT -= dt; if (st.inT <= 0) clkIn.classList.remove('on'); }
  }
  /* ───── 3 아슬아슬 ───── */
  function clockEnd(id, ok, o = {}) {
    st.ended = st.ended || {}; if (st.ended[id]) return st.ended[id];   /* 한 마감에 한 번만 */
    const L = st.last[id] || { k: 1 }, k = o.k != null ? o.k : L.k;
    const kind = ok ? (k < 0.15 ? 'close' : 'ok') : 'miss';
    st.beats.push({ id, kind, k: Math.round(k * 100) / 100, lost: o.lost || '' });
    if (kind === 'close') { beatEl.className = ''; beatEl.innerHTML = `<b>간신히!</b>${o.line ? `<span>${o.who ? o.who + ' — ' : ''}「${o.line}」</span>` : ''}`; beatEl.classList.add('on'); st.beatT = 2.6; snd.sting(); if (!REDUCE) st.push = 1; }
    else if (kind === 'miss') { beatEl.className = 'miss'; beatEl.innerHTML = `<b>놓쳤다 — ${o.lost || '때를 놓쳤다'}</b>${o.road ? `<span>그래도 — ${o.road}</span>` : ''}${o.sub ? `<small>${o.sub}</small>` : ''}`; beatEl.classList.add('on'); st.beatT = 3.4; snd.miss(); }
    else if (o.okLine) { st.warm = { t: 0.2, text: `${o.who ? o.who + ' — ' : ''}「${o.okLine}」` }; }
    if (kind !== 'ok' && o.warm) st.warm = { t: st.beatT + 0.2, text: o.warm };
    st.ended[id] = kind; return kind;
  }
  /* ───── 5 모른 채 고르기 → 드러남 ───── */
  function reveal(q, res, o = {}) {
    st.rv = { q, res, t: 0, roll: o.roll || 1.5, show: o.show || 2.8, ph: 'roll', rt: 0, cls: o.cls || '' };
    rev.className = 'on'; rev.innerHTML = `<div class="rc"><div class="rq">${q}</div><div class="rd">· · ·</div></div>`; st.reveals.push({ q, at: Math.round(S.cht) });
  }
  function revealTick(dt) { const r = st.rv; if (!r) return; r.t += dt;
    if (r.ph === 'roll') { r.rt -= dt; if (r.rt <= 0) { r.rt = 0.3; snd.roll(); } const n = 1 + (Math.floor(r.t * 4) % 3), d = rev.querySelector('.rd'); if (d) d.textContent = '· '.repeat(n).trim();
      if (r.t >= r.roll) { const x = typeof r.res === 'function' ? r.res() : r.res; const lg = st.reveals[st.reveals.length - 1]; if (lg && lg.q === r.q) lg.head = x.head; r.ph = 'show'; r.t = 0; rev.className = 'on flip ' + (x.cls || r.cls); rev.innerHTML = `<div class="rc"><div class="rq" style="font-size:13px;color:#7a6a4a">${r.q}</div><div class="rr"><b>${x.head}</b>${x.sub ? `<span>${x.sub}</span>` : ''}</div></div>`; st.reveals[st.reveals.length - 1].head = x.head; if (x.fn) x.fn(); } }
    else if (r.t >= r.show) { rev.className = ''; st.rv = null; } }
  /* ───── 2 다가오는 것 ───── */
  function threatTick(CH, play) { const L = play && CH && CH.threats ? CH.threats() : null; st.threat = L && L.length ? L : null;
    const t = st.threat && st.threat.find((q) => q.d != null);
    if (t) { const n = Math.max(0, Math.round(t.d / 0.7)), html = `${t.ic || '⚠'} ${t.name}까지 ${n}걸음${t.sub ? ` <small>· ${t.sub}</small>` : ''}`; if (thr._h !== html) { thr.innerHTML = html; thr._h = html; } thr.style.display = 'block'; thr.classList.toggle('near', t.near != null ? !!t.near : n < 30); }
    else thr.style.display = 'none'; }
  function threatMini(mg, X, Z, t) { if (!st.threat) return; const W = mg.canvas.width, Hh = mg.canvas.height; for (const q of st.threat) { if (q.x == null) continue; const x = clamp(X(q.x), 10, W - 10), z = clamp(Z(q.z), 16, Hh - 10), p = 0.5 + 0.5 * Math.sin(t * 5);   /* 지도 밖이면 가장자리에 */
    mg.strokeStyle = `rgba(255,${q.col || 150},70,${0.5 + p * 0.5})`; mg.lineWidth = 2.5; mg.beginPath(); mg.arc(x, z, 7 + p * 4, 0, 6.28); mg.stroke(); mg.fillStyle = '#ff8a3a'; mg.beginPath(); mg.arc(x, z, 3.2, 0, 6.28); mg.fill();
    if (q.mini) { mg.font = 'bold 12px sans-serif'; mg.textAlign = 'center'; mg.lineWidth = 3; mg.strokeStyle = 'rgba(0,0,0,.75)'; mg.strokeText(q.mini, x, z - 11); mg.fillStyle = '#ffd7a8'; mg.fillText(q.mini, x, z - 11); } } }
  /* 등불 · 횃불(멀리서 보이는 작은 빛 — 더하기 섞기) */
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,250,220,1)'); r.addColorStop(0.3, 'rgba(255,200,110,.75)'); r.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
  function lamp(col = 0xffc070, size = 2.4) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.set(size, size, 1); s.visible = false; scene.add(s);
    return { s, set(x, y, z, on = true) { s.position.set(x, y, z); s.visible = on; }, off() { s.visible = false; } }; }

  /* ───── 4 숨죽이는 장면 ─────
     hush({ name, eye:()=>[x,z], yaw:()=>방향(atan2(dx,dz)), half, range, covers:[[x,z,r]], onSeen(n), lead:{ path, after, who, line, m }, active:()=>bool, crouch:(v)=>… })
     visual:true 면 부채꼴만 그린다(들킴은 장이 스스로 센다 — hot:()=>bool 이면 붉게) */
  function hush(o) { const h = { o, meter: 0, seen: 0, led: false, idleT: 0, pi: 0, on: true, looking: false, hidden: false, cone: null, coneT: 0, inCone: (x, z) => coneHas(o, x, z), stop() { h.on = false; dropCone(h); if (!o.visual) { S.detOn = false; S.det = 0; S.detLabel = ''; } } };
    st.hs.push(h); if (!o.visual) st.hush = h; return h; }
  const angOf = (o) => { const e = o.eye(); return [e, o.yaw()]; };
  function coneHas(o, x, z) { const [e, a] = angOf(o), d = dist(e[0], e[1], x, z); if (d > (o.range || 24) || d < 0.3) return d < 0.3; const b = Math.atan2(x - e[0], z - e[1]), df = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return Math.abs(df) < (o.half || 0.42); }
  function dropCone(h) { if (h.cone) { scene.remove(h.cone); h.cone.geometry.dispose(); h.cone.material.dispose(); h.cone = null; } }
  function drawCone(h, hot) { const o = h.o, [e, a] = angOf(o), r = o.range || 24, half = o.half || 0.42, b = Math.PI / 2 - a; dropCone(h); h.cone = groundFan(scene, e[0], e[1], r, b - half, b + half, hot ? 0xffa060 : (o.col || 0xffe6a0), hot ? 0.3 : (o.op || 0.18)); }
  function hushOne(h, dt, play, moveTo) { const o = h.o;
    if (!play || (o.active && !o.active())) { if (!o.visual && h.meter > 0) { h.meter = 0; S.detOn = false; } dropCone(h); return; }
    const inC = coneHas(o, S.px, S.pz);
    if (o.visual) { h.looking = inC; h.coneT -= dt; if (h.coneT <= 0) { h.coneT = 0.1; drawCone(h, o.hot ? o.hot() : false); } return; }
    const cover = (o.covers || []).some((c) => dist(S.px, S.pz, c[0], c[1]) < c[2]), still = !S.moving || S.frozen, hid = cover || (S.crouch && still) || (o.stillOk && still);
    h.looking = inC; h.hidden = hid;
    if (inC && !hid) h.meter = Math.min(100, h.meter + (o.fill || 55) * dt * (S.running ? 1.5 : 1) * (S.crouch ? 0.5 : 1)); else h.meter = Math.max(0, h.meter - (o.drain || 30) * dt);
    S.detOn = true; S.det = h.meter; S.detLabel = `👁 ${o.name} — ${inC ? (hid ? (o.hideWord || '숨죽여 — 그대로!') : (o.seeWord || '이쪽을 본다! 멈춰!')) : (o.awayWord || '딴 데를 본다 — 지금 가자')}`;
    if (h.meter >= 100) { h.seen++; h.meter = 35; if (o.onSeen) o.onSeen(h.seen); }
    h.coneT -= dt; if (h.coneT <= 0) { h.coneT = 0.1; if (!o.noCone) drawCone(h, inC && !hid); }
    /* 가만히 있으면 곁의 사람이 천천히 이끈다 */
    const L = o.lead; if (L && L.path) { if ((S.moving || cover) && !h.leading) h.idleT = 0; else if (!h.leading) h.idleT += dt;
      if (!h.leading && h.idleT > (L.after || 12)) { h.leading = true; h.led = true; if (L.who && L.line) say(`${L.who} — 「${L.line}」`, null, 3.4); if (L.onLead) L.onLead(); }
      if (h.leading && h.pi < L.path.length) { const p = L.path[h.pi], danger = coneHas(o, p[0], p[1]) || inC;
        if (danger) { if (!S.crouch && o.crouch) o.crouch(true); }
        else { if (S.crouch && o.crouch) o.crouch(false); const d = dist(S.px, S.pz, p[0], p[1]), sp = (L.speed || 1.8) * dt; if (d < 0.6) h.pi++; else moveTo(S.px + (p[0] - S.px) / d * Math.min(sp, d), S.pz + (p[1] - S.pz) / d * Math.min(sp, d)); }
        if (L.m) { const q = L.path[Math.min(h.pi + 1, L.path.length - 1)]; L.m.tx = q[0]; L.m.tz = q[1]; L.m.speed = 2.2; } } } }
  function hushTick(dt, play, moveTo) { for (const h of st.hs) if (h.on) hushOne(h, dt, play, moveTo); else dropCone(h); st.hs = st.hs.filter((h) => h.on || h.cone); }

  function update(dt, CH, play, moveTo) {
    clockTick(dt, CH, play); threatTick(CH, play); revealTick(dt); hushTick(dt, play, moveTo);
    if (st.beatT > 0) { st.beatT -= dt; if (st.beatT <= 0) beatEl.classList.remove('on'); }
    if (st.warm) { st.warm.t -= dt; if (st.warm.t <= 0) { say(st.warm.text, null, 3.4); st.warm = null; } }
    st.push = Math.max(0, st.push - dt / 1.4);
  }
  function reset() { st.ended = {}; st.clk = null; st.seen = {}; st.last = {}; st.hot = {}; st.vig = 0; vig.style.opacity = 0; chip.style.display = 'none'; thr.style.display = 'none'; clkIn.classList.remove('on'); st.inT = 0; beatEl.classList.remove('on'); st.beatT = 0; st.warm = null; st.push = 0; rev.className = ''; st.rv = null; for (const h of st.hs) { h.on = false; dropCone(h); } st.hs = []; st.hush = null; st.threat = null; }
  /* 장 끝(결과 화면): 칩 · 어스름 · 부채꼴은 거두고, 「간신히!」 · 드러남 카드는 제 시간까지 둔다 */
  function pause() { chip.style.display = 'none'; thr.style.display = 'none'; st.vig = 0; vig.style.opacity = 0; clkIn.classList.remove('on'); for (const h of st.hs) { h.on = false; dropCone(h); } }
  const push = () => (st.push > 0 ? Math.sin(Math.min(1, st.push) * Math.PI * 0.5) : 0);
  const cliff = (id) => (CLIFF[id] ? `<p class="cliff">다음 — ${CLIFF[id]}</p>` : '');
  return { update, reset, pause, clockEnd, reveal, hush, lamp, threatMini, push, cliff, REDUCE,
    state: () => ({ clock: st.clk ? { id: st.clk.id, left: Math.round(st.clk.left * 10) / 10, total: st.clk.total, hot: st.clk.left / st.clk.total < 1 / 3 } : null, beats: st.beats, reveals: st.reveals, revealing: !!st.rv, threat: st.threat ? st.threat.map((q) => ({ name: q.name, d: q.d == null ? null : Math.round(q.d) })) : null,
      hush: st.hush && st.hush.on ? { looking: st.hush.looking, hidden: st.hush.hidden, meter: Math.round(st.hush.meter), seen: st.hush.seen, led: st.hush.led, leading: !!st.hush.leading } : null, vig: Math.round(st.vig * 100) / 100 }),
    coneAt: (x, z) => !!(st.hush && st.hush.on && coneHas(st.hush.o, x, z)) };
}
