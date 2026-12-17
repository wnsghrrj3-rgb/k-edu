// 교실 놀이 3종 — 보물섬 탐험 · 교실 탈출 · 모둠 캐릭터 레이스
import { TREASURE, ESCAPE, RACE, EVENTS, shuffle, rnd, pick } from './data.js';
import { mountWidget } from './widgets.js';
import { Referee, INFO } from './referee.js';

const $ = (s, r = document) => r.querySelector(s);
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const FAST = () => !!window.__CP_FAST;
const wait = (ms) => new Promise(r => setTimeout(r, FAST() ? Math.min(ms, 15) : ms));
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };

const EMO = ['🐯', '🐰', '🐻', '🦊', '🐼', '🐸', '🐵', '🦁'], COL = ['#f97316', '#ec4899', '#a16207', '#ef4444', '#64748b', '#22c55e', '#8b5cf6', '#eab308'];
const GAMES = {
  treasure: { name: '보물섬 탐험', icon: '🏴‍☠️', list: TREASURE, goal: [8, 10, 14], ok: 2, unit: '칸', events: true, tag: '운 · 몸으로 표현 · 협동' },
  escape: { name: '교실 탈출', icon: '🔐', list: ESCAPE, goal: [6, 8, 12], ok: 1, unit: '열쇠', events: false, tag: '관찰 · 기억 · 추리 · 암호' },
  race: { name: '모둠 캐릭터 레이스', icon: '🏁', list: RACE, goal: [6, 8, 12], ok: 1, unit: '칸', events: true, tag: '모든 모둠이 동시에!' }
};
const S = Object.assign({ n: 7, cam: true, snd: true, len: 1 }, lsGet('classplay.set', {}));
let G = null;

// ── 소리 ──
let AC = null;
function sfx(name) { if (!S.snd) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const tone = (f, t0, d, type = 'sine', v = .16) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, AC.currentTime + t0); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + t0 + d); o.connect(g).connect(AC.destination); o.start(AC.currentTime + t0); o.stop(AC.currentTime + t0 + d + .02); };
    ({ ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .22, 'triangle')), fail: () => { tone(220, 0, .25, 'sawtooth', .1); tone(165, .18, .35, 'sawtooth', .1); }, tick: () => tone(880, 0, .07, 'square', .06), go: () => { tone(988, 0, .12, 'triangle'); tone(1319, .1, .25, 'triangle'); },
      end: () => { tone(660, 0, .15); tone(440, .14, .3); }, pop: () => tone(700, 0, .08, 'triangle', .1), clap: () => tone(1500, 0, .05, 'square', .09), dice: () => [0, .1, .2, .3, .45, .6].forEach(t => tone(300 + rnd(400), t, .05, 'square', .06)), ddang: () => { tone(140, 0, .45, 'sawtooth', .2); tone(147, 0, .45, 'square', .1); }, move: () => tone(520, 0, .1, 'triangle', .1) }[name] || (() => {}))(); } catch (_) {} }

// ── 화면 전환 ──
function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('hidden', s.id !== id)); }
const ovl = () => $('#ovl');
function openOvl(node, cls = '') { const o = ovl(); o.className = 'ovl ' + cls; o.innerHTML = ''; o.append(node); }
function closeOvl() { const o = ovl(); o.className = 'ovl hidden'; o.innerHTML = ''; }

// ── 메뉴 ──
function renderMenu() { $('#games').innerHTML = Object.entries(GAMES).map(([k, g]) => `<button class="gcard g-${k}" data-g="${k}"><span class="gi">${g.icon}</span><b>${g.name}</b><small>${g.tag}</small><em>미션 ${g.list.length}개</em></button>`).join('');
  $('#games').querySelectorAll('.gcard').forEach(b => b.onclick = () => startGame(b.dataset.g));
  $('#nTeams').textContent = S.n + '모둠'; document.querySelectorAll('#segLen button').forEach((b, i) => b.classList.toggle('on', i === S.len)); $('#camSet').classList.toggle('on', S.cam); $('#camSet').textContent = S.cam ? '📷 카메라 심판 켬' : '📷 카메라 심판 끔'; $('#sndSet').textContent = S.snd ? '🔊 소리 켬' : '🔇 소리 끔'; }
function bindMenu() { $('#btnMinus').onclick = () => { S.n = Math.max(2, S.n - 1); save(); }; $('#btnPlus').onclick = () => { S.n = Math.min(8, S.n + 1); save(); };
  document.querySelectorAll('#segLen button').forEach((b, i) => b.onclick = () => { S.len = i; save(); }); $('#camSet').onclick = () => { S.cam = !S.cam; save(); }; $('#sndSet').onclick = () => { S.snd = !S.snd; save(); };
  document.querySelectorAll('.fullbtn').forEach(b => b.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); });
  $('#btnHome').onclick = () => { if (!G || G.done || confirm('놀이를 그만하고 처음 화면으로 갈까요?')) { G = null; closeOvl(); show('scr-menu'); } }; $('#btnEnd').onclick = () => { if (G && !G.busy) finish(); }; $('#btnGo').onclick = () => turn(); }
function save() { lsSet('classplay.set', S); renderMenu(); }

// ── 놀이 시작 ──
function startGame(type) { const g = GAMES[type];
  G = { type, def: g, goal: type === 'escape' ? S.n * (S.len + 1) : g.goal[S.len], teams: Array.from({ length: S.n }, (_, i) => ({ idx: i, name: (i + 1) + '모둠', emoji: EMO[i], color: COL[i], pos: 0 })), deck: shuffle(g.list), evDeck: shuffle(EVENTS), turn: 0, round: 1, dbl: {}, dblAll: false, lastEv: true, keys: 0, busy: false, done: false, t0: Date.now() };
  document.body.dataset.game = type; $('#gTitle').textContent = `${g.icon} ${g.name}`; show('scr-game'); buildBoard(); render(); sfx('go'); intro(); }
function intro() { const how = { treasure: ['모둠 차례대로 미션 카드를 뽑아요', '성공하면 보물 쪽으로 2칸!', '가끔 특별한 일이 생겨요 🍀', '먼저 보물 상자에 닿으면 승리!'], escape: ['모둠 차례대로 문제를 풀어요', '맞히면 열쇠 1개 🔑', `열쇠 ${G.goal}개를 모으면 모두 함께 탈출!`, '다 같이 힘을 모아요'], race: ['모든 모둠이 동시에 같은 미션!', '성공한 모둠은 1칸 앞으로', '가끔 특별한 일이 생겨요 🍀', '먼저 결승선에 닿으면 승리!'] }[G.type];
  const c = el(`<div class="card intro"><div class="bigicon">${G.def.icon}</div><h2>${G.def.name}</h2><ol>${how.map(h => `<li>${h}</li>`).join('')}</ol><p class="sit">🪑 몸을 쓰기 어려운 친구는 앉아서 해도 돼요 · 뛰지 않아요</p><button class="wbtn">시작! ▶</button></div>`); c.querySelector('button').onclick = closeOvl; openOvl(c); }
function draw() { if (!G.deck.length) G.deck = shuffle(G.def.list); return G.deck.pop(); }

// ── 판 그리기 ──
function buildBoard() { const b = $('#board'); b.innerHTML = '';
  if (G.type === 'treasure') { const per = 6, n = G.goal + 1, rows = Math.ceil(n / per); const pts = Array.from({ length: n }, (_, i) => { const r = Math.floor(i / per), c = i % per, cc = r % 2 ? per - 1 - c : c; return { x: 9 + cc * (82 / (per - 1)), y: 86 - r * (70 / Math.max(1, rows - 1)) + (c % 2 ? 3 : -3) }; }); G.pts = pts;
    b.append(el(`<div class="island">${['🌴', '🌴', '🦜', '🐚', '⛵', '🦀', '🌋', '🐬'].map((e, i) => `<span class="deco d${i}">${e}</span>`).join('')}<svg class="path" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pts.map(p => `${p.x},${p.y}`).join(' ')}"/></svg>${pts.map((p, i) => `<div class="node${i === 0 ? ' start' : i === n - 1 ? ' goal' : ''}" style="left:${p.x}%;top:${p.y}%">${i === 0 ? '🚩' : i === n - 1 ? '💰' : i}</div>`).join('')}${G.teams.map(t => `<div class="tok" id="tok${t.idx}" style="--c:${t.color}">${t.emoji}</div>`).join('')}</div>`)); }
  else if (G.type === 'race') b.append(el(`<div class="track">${G.teams.map(t => `<div class="lane" id="lane${t.idx}"><span class="lname">${t.name}</span><div class="lroad">${Array.from({ length: G.goal }, () => '<i></i>').join('')}<div class="tok" id="tok${t.idx}" style="--c:${t.color}">${t.emoji}</div></div><span class="flag">🏁</span></div>`).join('')}</div>`));
  else b.append(el(`<div class="room"><div class="door"><div class="doorin">🚪</div><div class="locks">${Array.from({ length: G.goal }, (_, i) => `<span class="lock" id="lock${i}">🔒</span>`).join('')}</div><p class="doormsg"></p></div></div>`));
  $('#score').innerHTML = G.teams.map(t => `<div class="srow" id="srow${t.idx}"><span class="se">${t.emoji}</span><b>${t.name}</b><em></em><span class="adj"><button data-d="-1">－</button><button data-d="1">＋</button></span></div>`).join('');
  $('#score').querySelectorAll('.srow').forEach((r, i) => r.querySelectorAll('.adj button').forEach(bn => bn.onclick = () => { add(i, +bn.dataset.d, true); })); }
function render() { const g = G; if (!g) return; const lead = Math.max(...g.teams.map(t => t.pos));
  g.teams.forEach(t => { const row = $('#srow' + t.idx); row.querySelector('em').textContent = g.type === 'escape' ? '⭐'.repeat(Math.min(t.pos, 8)) || '–' : `${t.pos} / ${g.goal}`; row.classList.toggle('cur', g.type !== 'race' && g.turn === t.idx && !g.done); row.classList.toggle('lead', g.type !== 'escape' && lead > 0 && t.pos === lead); row.classList.toggle('dbl', !!g.dbl[t.idx] || g.dblAll);
    const tok = $('#tok' + t.idx); if (!tok) return;
    if (g.type === 'treasure') { const p = g.pts[Math.min(t.pos, g.goal)], a = t.idx / g.teams.length * Math.PI * 2; tok.style.left = `calc(${p.x}% + ${Math.cos(a) * 2.6}vw)`; tok.style.top = `calc(${p.y}% + ${Math.sin(a) * 2.6}vw - 3.4vw)`; }
    else tok.style.left = (Math.min(t.pos, g.goal) / g.goal * 100) + '%'; });
  if (g.type === 'escape') { for (let i = 0; i < g.goal; i++) { const l = $('#lock' + i); l.textContent = i < g.keys ? '🔓' : '🔒'; l.classList.toggle('open', i < g.keys); } $('.doormsg').textContent = `열쇠 ${g.keys} / ${g.goal}`; }
  const cur = g.teams[g.turn]; $('#turnInfo').innerHTML = g.type === 'race' ? `<b>${g.round}번째 미션</b> · 모든 모둠 준비!` : `<b style="color:${cur.color}">${cur.emoji} ${cur.name}</b> 차례`;
  $('#btnGo').textContent = g.type === 'escape' ? '🔐 문제 열기' : '🎴 미션 뽑기'; $('#btnGo').disabled = g.busy || g.done; }
function add(i, n, manual) { const t = G.teams[i]; const before = t.pos; t.pos = Math.max(0, G.type === 'escape' ? t.pos + n : Math.min(G.goal, t.pos + n)); if (G.type === 'escape' && manual) { G.keys = Math.max(0, Math.min(G.goal, G.keys + n)); }
  render(); if (t.pos !== before || G.type === 'escape') { sfx('move'); const anchor = $('#tok' + i) || $('#srow' + i); const f = el(`<span class="float">${n > 0 ? '+' : ''}${n}</span>`); const r = anchor.getBoundingClientRect(); f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = r.top + 'px'; document.body.append(f); setTimeout(() => f.remove(), 1100); }
  if (manual && G.type === 'escape' && G.keys >= G.goal) finish(); }

// ── 미션 화면 ──
function camModeFor(m, multi) { if (!S.cam || !m.cam) return null; if (multi) return (m.cam === 'zones' || m.cam === 'freeze') ? 'zones' : null; return m.cam === 'zones' ? 'freeze' : m.cam; }
function playMission(m, o = {}) { return new Promise(resolve => { const multi = !!o.multi, lucky = m.kind === 'lucky'; const who = o.who; const cam = camModeFor(m, multi);
    const teams = multi ? G.teams : (who ? [who] : []); const picks = G.teams.map(() => false);
    const card = el(`<div class="card mission k-${m.kind}"><div class="mhead"><span class="scope s-${m.scope}">${m.scope}</span><h2>${m.title}</h2>${o.tag ? `<span class="tag">${o.tag}</span>` : ''}${o.dbl ? '<span class="tag dbl">보상 2배!</span>' : ''}<span class="who">${multi ? '🌍 모든 모둠' : who ? `${who.emoji} ${who.name}` : ''}</span></div>
      <p class="mdesc">${m.desc}</p>${m.sit ? `<p class="sit">🪑 ${m.sit}</p>` : ''}<div class="mbody"><div class="wh"></div><div class="refhost"></div></div><div class="autonote"></div>
      <div class="mfoot"><div class="fl">${o.noSwap ? '' : '<button class="tbtn" data-a="swap">🔀 다른 미션</button>'}<button class="tbtn" data-a="skip">⏭ 건너뛰기</button>${cam ? `<button class="tbtn cam" data-a="cam">📷 카메라 심판</button>` : ''}</div>
      <div class="fr">${lucky ? '' : multi ? `<div class="chips">${G.teams.map(t => `<button class="chip" data-i="${t.idx}" style="--c:${t.color}">${t.emoji}<small>${t.idx + 1}</small></button>`).join('')}</div><button class="tbtn" data-a="all">모두 ✅</button><button class="vbtn ok" data-a="confirm">확정 ▶</button>` : '<button class="vbtn fail" data-a="fail">❌ 실패</button><button class="vbtn ok" data-a="ok">✅ 성공</button>'}</div></div></div>`);
    let ref = null, session = false, widget = null; const note = t => { card.querySelector('.autonote').textContent = t || ''; };
    const done = r => { if (widget) widget.destroy(); if (ref) ref.destroy(); closeOvl(); resolve(r); };
    const chips = [...card.querySelectorAll('.chip')]; const paint = () => chips.forEach((c, i) => c.classList.toggle('on', picks[i])); chips.forEach((c, i) => c.onclick = () => { picks[i] = !picks[i]; paint(); sfx('pop'); });
    const suggest = (res, t) => { note('💡 ' + t); card.querySelectorAll('.vbtn').forEach(b => b.classList.toggle('suggest', b.dataset.a === res)); };
    const openRef = () => { if (ref) { ref.destroy(); ref = null; card.classList.remove('withref'); return; } card.classList.add('withref');
      ref = new Referee(card.querySelector('.refhost'), cam, { teams: G.teams, target: m.target, loose: m.loose, need: 4, sfx, onClose: openRef, onVerdict: v => { if (v.zones) { G.teams.forEach((t, i) => picks[i] = !v.zones.includes(i)); paint(); note('💡 ' + v.note + ' — 선생님이 확인하고 「확정」을 눌러요'); } else suggest(v.res, v.note + ' — 선생님이 확인해요'); } }); };
    const api = { sfx, teams, suggest, arm(on, hold) { if (!ref) return; if (on && !session) { ref.reset(); session = true; } ref.arm(on); if (!on && !hold) { ref.report(); session = false; } }, armDone() { if (ref && session) { ref.arm(false); ref.report(); session = false; } },
      custom(out) { const b = el('<button class="vbtn ok">확인 ▶</button>'); b.onclick = () => done({ res: 'custom', custom: out }); card.querySelector('.fr').append(b); card._custom = out; } };
    card.querySelector('.mfoot').addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (!a) return; const k = a.dataset.a;
      if (k === 'cam') return openRef(); if (k === 'all') { const allOn = picks.every(Boolean); picks.fill(!allOn); paint(); return; }
      if (k === 'confirm') return done({ res: 'multi', teams: picks.slice() }); done({ res: k }); });
    openOvl(card, 'm-open'); widget = mountWidget(card.querySelector('.wh'), m, api); card._widget = widget; card._m = m; sfx('pop'); if (cam && o.autoCam) openRef(); }); }
async function soloMission(c, m, extra = {}) { for (;;) { m = m || draw(); const dbl = !!G.dbl[c]; const r = await playMission(m, Object.assign({ who: G.teams[c], dbl }, extra));
    if (r.res === 'swap') { m = null; continue; } if (r.res === 'custom') { Object.entries(r.custom).forEach(([i, n]) => add(+i, n)); return r; }
    if (r.res === 'ok') { delete G.dbl[c]; if (G.type === 'escape') { G.keys++; add(c, 1); } else add(c, G.def.ok * (dbl ? 2 : 1)); await cheer(G.teams[c], true, G.type === 'escape' ? '열쇠 획득! 🔑' : `+${G.def.ok * (dbl ? 2 : 1)}칸!`); }
    else if (r.res === 'fail') { delete G.dbl[c]; await cheer(G.teams[c], false, '괜찮아, 다음에 또 도전!'); } return r; } }
async function multiMission(o = {}, per = 1) { for (;;) { const m = o.m || draw(); o.m = null; const r = await playMission(m, { multi: true, tag: o.tag, dbl: o.dbl, noSwap: o.noSwap });
    if (r.res === 'swap') continue; if (r.res === 'custom') { Object.entries(r.custom).forEach(([i, n]) => add(+i, n)); return null; } if (r.res !== 'multi') return null; return r.teams; } }
function cheer(t, ok, msg) { return new Promise(res => { sfx(ok ? 'ok' : 'fail'); const c = el(`<div class="cheer ${ok ? 'ok' : 'no'}"><span>${ok ? '🎉' : '💪'}</span><b>${t ? t.emoji + ' ' + t.name : ''}</b><em>${msg}</em></div>`); document.body.append(c); setTimeout(() => { c.remove(); res(); }, FAST() ? 10 : 1300); }); }

// ── 특별 이벤트 ──
function evCard(ev, inner = '', btns = '') { const c = el(`<div class="card event"><div class="evicon">${ev.icon}</div><small class="evtag">✨ 특별 이벤트 ✨</small><h2>${ev.title}</h2><p class="mdesc">${ev.desc}</p><div class="evbody">${inner}</div><div class="wrow evbtns">${btns}</div></div>`); openOvl(c, 'ev-open'); return c; }
const okBtn = (c, label = '좋아요 ▶') => new Promise(r => { const b = el(`<button class="wbtn">${label}</button>`); b.onclick = () => r(); c.querySelector('.evbtns').append(b); });
function chooseTeam(c, prompt, list) { return new Promise(r => { const body = c.querySelector('.evbody'); body.innerHTML = `<p class="note">${prompt}</p><div class="tpick">${list.map(t => `<button data-i="${t.idx}" style="--c:${t.color}">${t.emoji}<b>${t.name}</b></button>`).join('')}</div>`; body.querySelectorAll('button').forEach(b => b.onclick = () => { sfx('pop'); r(+b.dataset.i); }); }); }
async function roulette(c, prompt) { const body = c.querySelector('.evbody'); body.innerHTML = `<p class="note">${prompt}</p><div class="tpick roul">${G.teams.map(t => `<button data-i="${t.idx}" style="--c:${t.color}" disabled>${t.emoji}<b>${t.name}</b></button>`).join('')}</div>`; const bs = [...body.querySelectorAll('button')]; const target = rnd(bs.length); const steps = bs.length * 2 + target;
  for (let i = 0; i <= steps; i++) { bs.forEach((b, k) => b.classList.toggle('on', k === i % bs.length)); sfx('tick'); await wait(70 + i * 9); } await wait(500); return target; }
async function runEvent(ev, cur) { const race = G.type === 'race'; const T = G.teams; sfx('go'); const c = evCard(ev); const name = i => `${T[i].emoji} ${T[i].name}`; const body = c.querySelector('.evbody');
  const actor = async () => race ? await roulette(c, '주인공 모둠은 누구?') : cur; const say = async (html) => { body.innerHTML = `<p class="evres">${html}</p>`; await okBtn(c, '확인 ▶'); };
  const id = ev.id;
  if (id === 'v1') { const a = await actor(); add(a, 2); sfx('ok'); await say(`${name(a)} <b>+2칸!</b>`); }
  else if (id === 'v2') { if (race) { G.dblAll = true; await say('다음 미션은 성공하면 <b>2칸</b>!'); } else { G.dbl[cur] = true; await say(`${name(cur)} — 지금 미션을 성공하면 <b>2배</b>!`); closeOvl(); await soloMission(cur); return; } }
  else if (id === 'v3') { const a = await actor(); const b = await chooseTeam(c, `${name(a)}! 대결할 모둠을 골라요`, T.filter(t => t.idx !== a)); const w = await chooseTeam(c, '가위바위보! 이긴 모둠을 눌러요 (비기면 다시)', [T[a], T[b]]); add(w, 1); sfx('ok'); await say(`${name(w)} 승리! <b>+1칸</b>`); }
  else if (id === 'v4') { const a = await actor(); for (;;) { body.innerHTML = `<p class="note">${name(a)} 대표 나오세요! 화면이 선생님 손이에요</p><div class="rps"><span class="hand">✊</span></div>`; const go = el('<button class="wbtn">가위바위보! ▶</button>'); c.querySelector('.evbtns').innerHTML = ''; c.querySelector('.evbtns').append(go); await new Promise(r => go.onclick = r); go.remove(); const hand = body.querySelector('.hand'); hand.classList.add('shake3');
      for (const t of ['가위', '바위', '보!']) { body.querySelector('.note').textContent = t; sfx('tick'); await wait(600); } hand.classList.remove('shake3'); const h = pick([['✌️', '가위'], ['✊', '바위'], ['🖐️', '보']]); hand.textContent = h[0]; body.querySelector('.note').textContent = `선생님은 ${h[1]}!`; sfx('go');
      const r = await new Promise(r2 => { const row = c.querySelector('.evbtns'); row.innerHTML = '<button class="vbtn ok" data-r="win">이겼다! ✅</button><button class="tbtn" data-r="draw">비겼다 🔁</button><button class="vbtn fail" data-r="lose">졌다 ❌</button>'; row.querySelectorAll('button').forEach(b => b.onclick = () => r2(b.dataset.r)); }); c.querySelector('.evbtns').innerHTML = '';
      if (r === 'draw') continue; if (r === 'win') { add(a, 2); sfx('ok'); await say(`${name(a)} 승리! <b>+2칸</b>`); } else await say('아쉬워요! 다음 기회에 💪'); break; } }
  else if (id === 'v5' || id === 'v10') { await okBtn(c, '미션 받기 ▶'); closeOvl(); const res = await multiMission({ tag: ev.title }); if (!res) return; const n = race ? 2 : 1;
    if (id === 'v5') { res.forEach((ok, i) => ok && add(i, n)); await cheer(null, res.some(Boolean), res.some(Boolean) ? `성공한 모둠 +${n}칸!` : '아쉬워요!'); }
    else if (res.every(Boolean)) { T.forEach(t => add(t.idx, n)); await cheer(null, true, `전원 성공! 모두 +${n}칸!`); } else await cheer(null, false, '모두 성공해야 보상이 나와요. 다음에 또!'); return; }
  else if (id === 'v6') { const mn = Math.min(...T.map(t => t.pos)); const last = T.filter(t => t.pos === mn); if (last.length === T.length) { T.forEach(t => add(t.idx, 1)); await say('모두 같은 자리! 다 같이 <b>+1칸</b>'); } else { last.forEach(t => add(t.idx, 2)); sfx('ok'); await say(`${last.map(t => name(t.idx)).join(' · ')} <b>+2칸!</b> 힘내요 🚀`); } }
  else if (id === 'v7') { const a = await actor(); const b = await chooseTeam(c, `${name(a)}! 함께 보상받을 모둠을 골라요`, T.filter(t => t.idx !== a)); add(a, 1); add(b, 1); sfx('ok'); await say(`${name(a)} 🤝 ${name(b)} 함께 <b>+1칸!</b>`); }
  else if (id === 'v8') { const a = await actor(); const three = [draw(), draw(), draw()]; const p = await new Promise(r => { body.innerHTML = `<p class="note">${name(a)}! 하고 싶은 미션을 골라요</p><div class="m3">${three.map((m, i) => `<button data-i="${i}"><b>${m.title}</b><small>${m.desc}</small></button>`).join('')}</div>`; body.querySelectorAll('button').forEach(b => b.onclick = () => r(+b.dataset.i)); });
    three.forEach((m, i) => { if (i !== p) G.deck.unshift(m); }); closeOvl(); if (race) { const res = await multiMission({ m: three[p], tag: ev.title, noSwap: true }); if (res) { res.forEach((ok, i) => ok && add(i, 1)); await cheer(null, res.some(Boolean), res.some(Boolean) ? '성공한 모둠 +1칸!' : '아쉬워요!'); } } else await soloMission(a, three[p], { noSwap: true, tag: ev.title }); return; }
  else if (id === 'v9') { const a = await actor(); const prize = shuffle([1, 2, 3]); const p = await new Promise(r => { body.innerHTML = `<p class="note">${name(a)}! 상자 하나를 골라요</p><div class="chests">${prize.map((_, i) => `<button data-i="${i}">🎁</button>`).join('')}</div>`; body.querySelectorAll('button').forEach(b => b.onclick = () => r(+b.dataset.i)); });
    body.querySelectorAll('.chests button').forEach((b, i) => { b.disabled = true; b.innerHTML = `<small>+${prize[i]}칸</small>`; b.classList.toggle('pick', i === p); }); add(a, prize[p]); sfx('ok'); await okBtn(c, '확인 ▶'); }
  closeOvl(); }

// ── 차례 진행 ──
function canEvent() { return G.def.events && !G.lastEv && G.evDeck.length && (window.__CP_EV != null ? window.__CP_EV : Math.random() < .25); }
async function turn() { if (!G || G.busy || G.done) return; G.busy = true; render(); const c = G.turn;
  try { if (canEvent()) { G.lastEv = true; await runEvent(G.evDeck.pop(), G.type === 'race' ? null : c); }
    else { G.lastEv = false; if (G.type === 'race') { const dbl = G.dblAll; const res = await multiMission({ dbl }); if (res) { G.dblAll = false; res.forEach((ok, i) => ok && add(i, dbl ? 2 : 1)); await cheer(null, res.some(Boolean), res.some(Boolean) ? `성공한 모둠 +${dbl ? 2 : 1}칸!` : '괜찮아, 다음 미션!'); } } else await soloMission(c); } }
  catch (e) { console.error(e); closeOvl(); }
  G.busy = false; if (G.type === 'race') { G.round++; if (G.teams.some(t => t.pos >= G.goal)) return finish(); }
  else { G.turn = (G.turn + 1) % G.teams.length; if (G.turn === 0) G.round++; if (G.type === 'escape') { if (G.keys >= G.goal) return finish(); } else if (G.turn === 0 && G.teams.some(t => t.pos >= G.goal)) return finish(); }
  render(); }
function finish() { G.done = true; render(); closeOvl(); sfx('ok'); const esc = G.type === 'escape'; const rank = G.teams.slice().sort((a, b) => b.pos - a.pos); const top = rank[0].pos; const sec = Math.round((Date.now() - G.t0) / 1000);
  $('#endBox').innerHTML = esc ? `<div class="bigicon bounce">${G.keys >= G.goal ? '🎉' : '🔐'}</div><h2>${G.keys >= G.goal ? '탈출 성공!' : '여기까지!'}</h2><p class="mdesc">열쇠 ${G.keys}개 · ${Math.floor(sec / 60)}분 ${sec % 60}초</p><div class="rank">${rank.map(t => `<div class="rrow"><span>${t.emoji}</span><b>${t.name}</b><em>${'⭐'.repeat(Math.min(8, t.pos)) || '–'}</em></div>`).join('')}</div><p class="sit">모두가 힘을 모아서 해냈어요 👏</p>`
    : `<div class="bigicon bounce">🏆</div><h2>${rank.filter(t => t.pos === top).map(t => t.emoji + ' ' + t.name).join(' · ')} ${top > 0 ? '우승!' : ''}</h2><div class="rank">${rank.map(t => { const r = rank.findIndex(x => x.pos === t.pos); return `<div class="rrow r${r}"><span>${['🥇', '🥈', '🥉'][r] || t.emoji}</span><b>${t.emoji} ${t.name}</b><em>${t.pos}칸</em></div>`; }).join('')}</div><p class="sit">끝까지 함께한 모든 모둠에게 박수 👏</p>`;
  show('scr-end'); }

bindMenu(); renderMenu(); $('#btnAgain').onclick = () => startGame(G.type); $('#btnMenu').onclick = () => { G = null; show('scr-menu'); };
window.__CP = { get G() { return G; }, S, startGame, turn, finish, playMission, GAMES, EVENTS, runEvent, INFO, card: () => $('#ovl .card') };
