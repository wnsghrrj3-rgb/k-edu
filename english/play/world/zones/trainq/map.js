/* 기차 배달부 v2 · 노선도(집 화면)와 낱말 수첩 — 설계 v2 4장 · 묶음 Q2-0.
 * 3D 없이 DOM · SVG · CSS 로 가볍게. 노선 · 역 · 낱말은 자료(data/trainq.js)에서만, 열림 · 도장 · 낱말 기록은 engine/lesson.js 의 것만 쓴다.
 * 아이 화면의 글자는 수첩의 영어 낱말뿐(역 이름 · 수 · 한글 없음). 저장은 createLessonStore 만 — 이 파일은 읽기만 한다(쓰는 것은 확인용 volatile 저장소뿐).
 * 확인용: ?fake=R1:gold,R2:silver · ?words=house:independent,farm:assisted,red: · ?open · ?book · ?tap=R2 · ?say=house · ?mute
 *   제목에 READY {stamps · now · open · building · flags · book · tap · said · stored · errors}. ?tap 이 있으면 넘어가지 않고 적기만 한다. */
import { TRAINQ as D } from '../../data/trainq.js';
import { findLesson, lessonIds, isOpen, createLessonStore, wordsOf } from '../../engine/lesson.js';

// 자료에 없는 수(화면 · 연출) — 보고에 적는다
const T = {
  BUILT: ['R'],                       // 이번 묶음에 지어진 노선(play.html 이 여는 역)
  PIC: '../../assets/trainq/w_',      // 낱말 그림(models 도우미가 굽는다 — 없으면 색 동그라미)
  PLAY: 'play.html?lesson=',
  V3: { R1: 'r1.html', R2: 'r2.html', R3: 'r3-1.html' },             // V3 로 다시 지은 역(준호 2026-12-03) — 나머지는 옛 판 그대로
  BACK: '../intro/index.html?village=1',
  SLIDE: 0.75,                        // 기차가 역으로 미끄러지는 초
  PITCH: 1.15, RATE: 0.95,            // 기기 음성(engine/voice.js 의 VOICE 와 같은 값)
  R: 0.34, RMAX: 72,                  // 역 반지름 = 칸 간격의 몫 · 가장 큰 값(px)
  WAVE: 0.13,                         // 노선이 위아래로 굽는 정도(줄 간격의 몫)
};
const Q = new URLSearchParams(location.search);
const VOL = ['fake', 'words', 'open', 'tap', 'say', 'auto'].some(k => Q.has(k));
const errors = [], said = [];
addEventListener('error', e => errors.push(String(e.message || e.type)));
addEventListener('unhandledrejection', e => errors.push('rej ' + String(e.reason && e.reason.message || e.reason)));

const store = createLessonStore({ volatile: VOL, fake: Q.get('fake') || '' });
for (const part of (Q.get('words') || '').split(',')) { const [w, o] = part.split(':'); if (w) store.note(w, o || ''); }

// ── 역 목록(노선 차례대로 · 급행까지)
const ST = [];
D.lines.forEach((line, li) => lessonIds(line).forEach((id, k) => {
  const F = findLesson(D, id), L = F.L;
  const pic = F.express ? '' : (wordsOf(D, L.frame || '', new Set(L.new)).find(w => L.new.includes(w)) || L.new[0] || '');   // 그 역의 말 틀에 든 새 낱말(없으면 첫 낱말)
  ST.push({ id, line, li, k, express: F.express, built: T.BUILT.includes(line.id), pic });
}));
const BOOK = D.lines.filter(l => T.BUILT.includes(l.id)).flatMap(l => l.lessons.map(L => ({ line: l, id: L.id, words: [...L.new] })));
const flagged = line => store.flag(line.id) || !!store.stamp(lessonIds(line).at(-1));
function refresh() {
  for (const s of ST) { s.stamp = store.stamp(s.id); s.open = Q.has('open') || isOpen(D, s.id, store); }
  NOW = (ST.find(s => s.open && !s.stamp && s.built) || {}).id || null;
}
let NOW = null; refresh();

// ── 낱말 그림: 하나를 먼저 불러 보고 있으면 나머지를 부른다(없을 때 404 가 줄줄이 나지 않게)
const PICS = {}, picWords = [...new Set([...BOOK.flatMap(b => b.words), ...ST.filter(s => s.built && s.pic).map(s => s.pic)])];
let redrawAsk = false; const askRedraw = () => { if (redrawAsk) return; redrawAsk = true; requestAnimationFrame(() => { redrawAsk = false; draw(); if (bookOn) drawBook(); ready(); }); };
function loadPic(w, then) { const im = new Image(); im.onload = () => { PICS[w] = im.src; askRedraw(); if (then) then(); }; im.onerror = () => {}; im.src = T.PIC + encodeURIComponent(w) + '.png'; }
if (picWords.length) loadPic(picWords[0], () => picWords.slice(1).forEach(w => loadPic(w)));

// ── 소리(합성 · 파일 없음)와 기기 음성
let muted = Q.has('mute'), AC = null, armed = false;      // 소리 장치는 손길 뒤에만 만든다(브라우저 규칙 · 콘솔 경고 0)
addEventListener('pointerdown', () => { armed = true; }, { capture: true });
const audio = () => { if (muted || !armed) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { AC = null; } return AC; };
function tone(f, f2, t, { type = 'triangle', g = 0.12, at = 0 } = {}) {
  const a = audio(); if (!a) return; const o = a.createOscillator(), v = a.createGain(), n = a.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f2, n + t);
  v.gain.setValueAtTime(0.0001, n); v.gain.exponentialRampToValueAtTime(g, n + 0.012); v.gain.exponentialRampToValueAtTime(0.0001, n + t); o.connect(v).connect(a.destination); o.start(n); o.stop(n + t + 0.03);
}
const sfx = {
  go: () => { tone(520, 700, 0.1); tone(700, 1040, 0.16, { at: 0.1 }); tone(330, 330, 0.5, { type: 'square', g: 0.03, at: 0.25 }); },
  boing: () => { tone(260, 520, 0.14); tone(520, 300, 0.18, { at: 0.13 }); },
  thunk: () => tone(180, 110, 0.16, { type: 'sine', g: 0.16 }),
  page: () => { tone(900, 1500, 0.08, { g: 0.05 }); tone(1500, 1100, 0.08, { g: 0.04, at: 0.06 }); },
};
function speak(w) {
  said.push(w); ready();
  if (muted || !('speechSynthesis' in window)) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(w); u.lang = 'en-US'; u.pitch = T.PITCH; u.rate = T.RATE; speechSynthesis.speak(u); } catch (e) { errors.push('voice ' + e.message); }
}

// ── 그리기 도우미
const $ = s => document.querySelector(s);
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = c => Math.max(0, Math.min(255, Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k))); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(c => f(c).toString(16).padStart(2, '0')).join(''); };
const f1 = v => Math.round(v * 10) / 10;
function smooth(P) {                 // 점들을 지나는 부드러운 곡선(캣멀-롬 → 베지어)
  let d = `M${f1(P[0].x)},${f1(P[0].y)}`;
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || c;
    d += ` C${f1(b.x + (c.x - a.x) / 6)},${f1(b.y + (c.y - a.y) / 6)} ${f1(c.x - (e.x - b.x) / 6)},${f1(c.y - (e.y - b.y) / 6)} ${f1(c.x)},${f1(c.y)}`;
  }
  return d;
}
function rnd(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// 그림 조각(r = 역 반지름 기준)
const ICON = {
  lock: r => `<g class="ic"><path d="M${-r * .26},${-r * .02} v${-r * .2} a${r * .26},${r * .26} 0 0 1 ${r * .52},0 v${r * .2}" fill="none" stroke="#c3bccb" stroke-width="${r * .12}" stroke-linecap="round"/><rect x="${-r * .4}" y="${-r * .04}" width="${r * .8}" height="${r * .58}" rx="${r * .12}" fill="#cfc8d6"/><circle cy="${r * .22}" r="${r * .09}" fill="#e9e4ef"/></g>`,
  build: r => `<g class="ic build"><path d="M${-r * .5},${r * .44} L${-r * .2},${-r * .46} L${r * .1},${r * .44} Z" fill="#ff8a2a" stroke="#c45a10" stroke-width="${r * .05}" stroke-linejoin="round"/><path d="M${-r * .36},${r * .04} h${r * .32} l${r * .06},${r * .16} h${-r * .44} Z" fill="#fff"/><rect x="${-r * .62}" y="${r * .4}" width="${r * .84}" height="${r * .12}" rx="${r * .05}" fill="#c45a10"/>`
    + `<g transform="translate(${r * .32},${-r * .06}) rotate(18)"><rect x="${-r * .04}" y="${-r * .5}" width="${r * .08}" height="${r * .62}" rx="${r * .03}" fill="#a0703e"/><path d="M${-r * .16},${r * .1} h${r * .32} v${r * .2} q0,${r * .2} ${-r * .16},${r * .26} q${-r * .16},${-r * .06} ${-r * .16},${-r * .26} Z" fill="#8f9aa6" stroke="#5d6772" stroke-width="${r * .04}"/></g></g>`,
  pennant: (r, c) => `<g class="ic"><rect x="${-r * .3}" y="${-r * .5}" width="${r * .09}" height="${r * 1.0}" rx="${r * .04}" fill="#6b4a2c"/><path d="M${-r * .22},${-r * .5} L${r * .48},${-r * .28} L${-r * .22},${-r * .04} Z" fill="${c}" stroke="${shade(c, -.3)}" stroke-width="${r * .05}" stroke-linejoin="round"/><circle cx="${-r * .26}" cy="${-r * .52}" r="${r * .08}" fill="#ffd24a"/></g>`,
  house: (s, c) => `<path d="M${-s},${s * .1} L0,${-s * .8} L${s},${s * .1} Z" fill="${c}"/><rect x="${-s * .7}" y="${s * .05}" width="${s * 1.4}" height="${s * .85}" fill="${c}"/><rect x="${-s * .18}" y="${s * .4}" width="${s * .36}" height="${s * .5}" fill="${shade(c, -.25)}"/>`,
};
function seal(kind, s) {             // 도장: 금 = 톱니 꽃 테 · 은 = 둥근 두 겹 테 — 꼴이 다르다
  const glyph = `<g fill="#fff" opacity=".92"><rect x="${-s * .42}" y="${-s * .12}" width="${s * .6}" height="${s * .34}" rx="${s * .08}"/><rect x="${s * .08}" y="${-s * .36}" width="${s * .28}" height="${s * .58}" rx="${s * .06}"/><circle cx="${-s * .24}" cy="${s * .3}" r="${s * .12}"/><circle cx="${s * .18}" cy="${s * .3}" r="${s * .12}"/></g>`;
  if (kind === 'gold') {
    let d = ''; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, rr = i % 2 ? s * .86 : s; d += (i ? 'L' : 'M') + f1(Math.cos(a) * rr) + ',' + f1(Math.sin(a) * rr); }
    return `<g class="seal gold"><path d="${d}Z" fill="url(#gGold)" stroke="#b47d00" stroke-width="${s * .07}" stroke-linejoin="round"/><circle r="${s * .64}" fill="none" stroke="#fff3b0" stroke-width="${s * .07}"/>${glyph}</g>`;
  }
  return `<g class="seal silver"><circle r="${s * .9}" fill="url(#gSilver)" stroke="#7f8a99" stroke-width="${s * .08}"/><circle r="${s * .66}" fill="none" stroke="#fff" stroke-width="${s * .06}" stroke-dasharray="${s * .12} ${s * .08}"/>${glyph}</g>`;
}
function trainSvg(s, c) {            // 작은 기관차(오른쪽을 본다)
  return `<g class="train"><ellipse cy="${s * .62}" rx="${s * 1.05}" ry="${s * .12}" fill="#5a4030" opacity=".18"/>`
    + `<rect x="${-s * 1.0}" y="${-s * .35}" width="${s * 1.25}" height="${s * .78}" rx="${s * .22}" fill="${c}" stroke="${shade(c, -.35)}" stroke-width="${s * .07}"/>`
    + `<rect x="${-s * 1.08}" y="${-s * .78}" width="${s * .7}" height="${s * .5}" rx="${s * .14}" fill="${shade(c, -.12)}" stroke="${shade(c, -.35)}" stroke-width="${s * .07}"/>`
    + `<rect x="${-s * .96}" y="${-s * .66}" width="${s * .44}" height="${s * .28}" rx="${s * .08}" fill="#fff6dc"/>`
    + `<rect x="${s * .18}" y="${-s * .7}" width="${s * .22}" height="${s * .4}" rx="${s * .06}" fill="#4a3a5a"/><rect x="${s * .12}" y="${-s * .78}" width="${s * .34}" height="${s * .12}" rx="${s * .05}" fill="#4a3a5a"/>`
    + `<path d="M${s * .25},${-s * .35} h${s * .5} q${s * .2},0 ${s * .2},${s * .3} v${s * .48} h${-s * .7} Z" fill="${shade(c, .15)}" stroke="${shade(c, -.35)}" stroke-width="${s * .07}"/>`
    + `<circle cx="${s * .98}" cy="${s * .1}" r="${s * .1}" fill="#ffe27a"/>`
    + [-.62, -.05, .55].map(x => `<circle cx="${s * x}" cy="${s * .48}" r="${s * .2}" fill="#4a3a5a"/><circle cx="${s * x}" cy="${s * .48}" r="${s * .07}" fill="#d9cfe6"/>`).join('') + `</g>`;
}

// ── 노선도 그리기(화면 크기에 맞춰 자리를 다시 잡는다)
const svg = $('#map'); let G = null, going = null, bookOn = false, tapResult = null;
function layout() {
  const W = Math.max(320, innerWidth), H = Math.max(320, innerHeight),      // 창이 아직 0 일 때(숨은 창)도 음수 크기가 안 나게
    por = H > W * 1.05, rows = D.lines.length, cols = 5;
  const top = por ? 96 : 74, bot = por ? 40 : 26, side = por ? Math.max(72, W * .1) : Math.max(84, W * .075);
  const rowSp = (H - top - bot) / rows, colSp = (W - 2 * side) / (cols - 1), r = Math.min(T.RMAX, side - 14, Math.min(rowSp, colSp) * T.R), amp = rowSp * T.WAVE;
  const pos = s => { const col = s.li % 2 === 0 ? s.k : cols - 1 - s.k, x = side + colSp * col, y = top + rowSp * (s.li + .5) + amp * Math.sin(col * 1.7 + s.li * 1.1); return { x, y, col }; };
  for (const s of ST) Object.assign(s, pos(s));
  return { W, H, por, rowSp, colSp, r, side, top, bot, book: { x: side, y: top + rowSp * (rows - .5) } };
}
function draw() {
  G = layout(); const { W, H, r, rowSp, side } = G, R = rnd(11);
  let h = `<defs>
    <radialGradient id="gGold" cx="40%" cy="35%"><stop offset="0" stop-color="#fff2a8"/><stop offset=".6" stop-color="#f7c331"/><stop offset="1" stop-color="#d99a00"/></radialGradient>
    <radialGradient id="gSilver" cx="40%" cy="35%"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#d4dbe4"/><stop offset="1" stop-color="#9ea9b8"/></radialGradient>
    <filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="${f1(r * .1)}" stdDeviation="${f1(r * .08)}" flood-color="#5a3a1a" flood-opacity=".28"/></filter>
    <filter id="gray"><feColorMatrix type="saturate" values=".15"/></filter>
    <pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="#c9a978" stroke-width=".6" opacity=".35"/></pattern>
  </defs>`;
  // 종이: 바탕 · 모눈 · 접힌 자국 · 테
  h += `<rect width="${W}" height="${H}" fill="url(#grid)"/>`;
  h += `<path d="M${W / 3},0V${H}M${W * 2 / 3},0V${H}M0,${H / 2}H${W}" stroke="#fff8ea" stroke-width="3" opacity=".7"/><path d="M${W / 3 + 3},0V${H}M${W * 2 / 3 + 3},0V${H}M0,${H / 2 + 3}H${W}" stroke="#b8935e" stroke-width="1" opacity=".18"/>`;
  h += `<rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="22" fill="none" stroke="#b8935e" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round" opacity=".55"/>`;
  // 노선마다 옅은 땅
  for (const line of D.lines) { const S = ST.filter(s => s.line === line), y0 = Math.min(...S.map(s => s.y)) - rowSp * .42, y1 = Math.max(...S.map(s => s.y)) + rowSp * .42; h += `<rect x="${side * .45}" y="${f1(y0)}" width="${f1(W - side * .9)}" height="${f1(y1 - y0)}" rx="${f1(rowSp * .4)}" fill="${line.color}" opacity=".1"/>`; }
  // 꾸밈(작은 나무 · 덤불 · 풀 — 줄 사이에)
  for (let li = 0; li < D.lines.length - 1; li++) for (let c = 0; c < 4; c++) {
    if (R() < .3) continue; const x = side + G.colSp * (c + .2 + R() * .6), y = G.top + rowSp * (li + 1) + (R() - .5) * rowSp * .12, s = r * (.22 + R() * .14), k = R();
    h += k < .5 ? `<g opacity=".55"><rect x="${f1(x - s * .12)}" y="${f1(y)}" width="${f1(s * .24)}" height="${f1(s * .7)}" fill="#8a6440"/><circle cx="${f1(x)}" cy="${f1(y - s * .1)}" r="${f1(s * .62)}" fill="#7cbf6a"/></g>`
      : k < .8 ? `<g opacity=".5" fill="#8fcf7c"><circle cx="${f1(x - s * .4)}" cy="${f1(y + s * .3)}" r="${f1(s * .4)}"/><circle cx="${f1(x)}" cy="${f1(y + s * .15)}" r="${f1(s * .5)}"/><circle cx="${f1(x + s * .45)}" cy="${f1(y + s * .3)}" r="${f1(s * .38)}"/></g>`
      : `<path d="M${f1(x - s * .5)},${f1(y + s * .5)} q${f1(s * .2)},${f1(-s * .7)} ${f1(s * .3)},0 q${f1(s * .1)},${f1(-s * .9)} ${f1(s * .3)},0 q${f1(s * .15)},${f1(-s * .6)} ${f1(s * .3)},0" fill="none" stroke="#6aa85a" stroke-width="${f1(s * .12)}" stroke-linecap="round" opacity=".5"/>`;
  }
  // 노선 사이를 잇는 길(갈아타기 — 점선)
  for (let li = 0; li < D.lines.length - 1; li++) {
    const a = ST.filter(s => s.li === li).at(-1), b = ST.find(s => s.li === li + 1), dir = a.col === 0 ? -1 : 1, bulge = Math.min(side - 14, rowSp * .62);
    h += `<path d="M${f1(a.x)},${f1(a.y)} C${f1(a.x + dir * bulge)},${f1(a.y)} ${f1(b.x + dir * bulge)},${f1(b.y)} ${f1(b.x)},${f1(b.y)}" fill="none" stroke="#a08462" stroke-width="${f1(r * .16)}" stroke-dasharray="${f1(r * .05)} ${f1(r * .22)}" stroke-linecap="round" opacity=".7"/>`;
  }
  // 노선(굵은 색 띠 + 가운데 흰 실)
  for (const line of D.lines) {
    const P = ST.filter(s => s.line === line), d = smooth(P), c = line.color, built = T.BUILT.includes(line.id);
    h += `<path d="${d}" fill="none" stroke="${shade(c, -.28)}" stroke-width="${f1(r * .62)}" stroke-linecap="round" opacity="${built ? 1 : .55}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(r * .46)}" stroke-linecap="round" opacity="${built ? 1 : .6}"/>`
      + `<path d="${d}" fill="none" stroke="#fff" stroke-width="${f1(r * .07)}" stroke-dasharray="${f1(r * .3)} ${f1(r * .26)}" stroke-linecap="round" opacity=".55"/>`;
  }
  // 역
  for (const s of ST) h += station(s);
  // 다 돈 노선의 깃발
  for (const line of D.lines) if (flagged(line)) { const e = ST.filter(x => x.line === line).at(-1); h += plantedFlag(e, line); }
  // 기차
  const at = going ? null : (ST.find(s => s.id === NOW) || [...ST].reverse().find(s => s.stamp && s.built) || ST[0]);
  const tr = going ? going.cur : { x: at.x, y: at.y - r * 1.42 }, face = going ? going.face : ((at.li % 2 === 0) ? 1 : -1);
  h += `<g id="train" transform="translate(${f1(tr.x)},${f1(tr.y)}) scale(${face},1)"><g class="bob">${trainSvg(r * .62, ST[0].line.color)}</g></g>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H); svg.innerHTML = h;
  const b = $('#bookbtn'), bs = Math.max(64, Math.min(r * 2.3, 124)); b.style.width = b.style.height = bs + 'px'; b.style.left = f1(G.book.x - bs / 2) + 'px'; b.style.top = f1(G.book.y - bs / 2) + 'px';
}
function station(s) {
  const r = G.r, c = s.line.color, cls = ['st'];
  if (!s.open) cls.push('locked'); else if (!s.built) cls.push('soon'); if (s.id === NOW) cls.push('now'); if (s.express) cls.push('ex');
  let inner = '';
  const lk = !s.open, fill = lk ? '#f2ece2' : '#fffdf6', edge = lk ? shade(c, .5) : shade(c, -.2), sh = lk ? '' : ' filter="url(#sh)"';      // 안 열린 역은 흐린 색(속이 비치지 않게 — 투명도는 쓰지 않는다)
  const base = s.express
    ? `<rect x="${-r * .86}" y="${-r * .86}" width="${r * 1.72}" height="${r * 1.72}" rx="${r * .34}" fill="${fill}" stroke="${edge}" stroke-width="${r * .16}"${sh}/>`
    : `<circle r="${r}" fill="${fill}" stroke="${edge}" stroke-width="${r * .17}"${sh}/>`;
  if (!s.open) inner = ICON.lock(r);
  else if (!s.built) inner = ICON.build(r);
  else if (s.express) inner = ICON.pennant(r * 1.15, c);
  else if (PICS[s.pic]) inner = `<image href="${PICS[s.pic]}" x="${-r * .8}" y="${-r * .8}" width="${r * 1.6}" height="${r * 1.6}"/>`;
  else inner = `<circle r="${r * .5}" fill="${shade(c, .25)}" stroke="${c}" stroke-width="${r * .1}"/><circle r="${r * .2}" fill="#fff" opacity=".8"/>`;      // 그림이 아직 없을 때
  const halo = s.id === NOW ? `<circle class="halo" r="${r * 1.22}" fill="none" stroke="#ffcf3a" stroke-width="${r * .14}"/><circle class="halo2" r="${r * 1.22}" fill="#fff3b0" opacity=".45"/>` : '';
  const stamp = s.stamp ? `<g transform="translate(${f1(r * .74)},${f1(-r * .7)}) rotate(-14)">${seal(s.stamp === 'gold' ? 'gold' : 'silver', r * .58)}</g>` : '';
  return `<g transform="translate(${f1(s.x)},${f1(s.y)})" data-id="${s.id}"><circle r="${r * 1.3}" fill="transparent"/><g class="${cls.join(' ')}">${halo}${base}<g>${inner}</g>${stamp}</g></g>`;
}
function plantedFlag(e, line) {
  const r = G.r, c = line.color, dir = e.col === 0 ? 1 : -1, px = dir * r * 1.08, top = -r * 1.45, fw = r * .9;      // 역 옆(노선 안쪽)에 꽂는다 — 위는 기차 자리
  const glyph = line.id === 'R' ? `<g transform="translate(${f1(px + dir * fw * .5)},${f1(top + r * .42)})">${ICON.house(r * .22, '#fff')}</g>` : `<circle cx="${f1(px + dir * fw * .5)}" cy="${f1(top + r * .42)}" r="${f1(r * .16)}" fill="#fff"/>`;
  return `<g class="planted" transform="translate(${f1(e.x)},${f1(e.y)})"><rect x="${f1(px - r * .05)}" y="${f1(top)}" width="${f1(r * .1)}" height="${f1(-top + r * .35)}" rx="${f1(r * .04)}" fill="#6b4a2c"/><circle cx="${f1(px)}" cy="${f1(top)}" r="${f1(r * .1)}" fill="#ffd24a"/>`
    + `<g class="wave" style="transform-origin:${f1(px)}px ${f1(top)}px"><path d="M${f1(px)},${f1(top + r * .02)} q${f1(dir * fw * .5)},${f1(-r * .16)} ${f1(dir * fw)},0 v${f1(r * .72)} q${f1(-dir * fw * .5)},${f1(r * .16)} ${f1(-dir * fw)},0 Z" fill="${c}" stroke="${shade(c, -.3)}" stroke-width="${f1(r * .06)}"/>${glyph}</g></g>`;
}

// ── 역을 누르면
function bump(g, cls) { g.classList.remove('bounce', 'shake'); void g.getBBox(); g.classList.add(cls); }
function press(id) {
  const s = ST.find(x => x.id === id); if (!s || going) return;
  const g = svg.querySelector(`[data-id="${id}"] .st`); audio();
  if (!s.open) { if (g) bump(g, 'shake'); sfx.thunk(); tapResult = { id, did: 'shake' }; return ready(); }
  if (!s.built) { if (g) bump(g, 'bounce'); sfx.boing(); tapResult = { id, did: 'soon' }; return ready(); }
  if (g) bump(g, 'bounce'); sfx.go();
  const tr = svg.querySelector('#train'), m = /translate\(([-\d.]+),([-\d.]+)\)/.exec(tr.getAttribute('transform')), from = { x: +m[1], y: +m[2] }, to = { x: s.x, y: s.y - G.r * 1.42 };
  going = { s, from, to, cur: { ...from }, t: 0, face: to.x >= from.x ? 1 : -1 }; tapResult = { id, did: 'go', href: (T.V3[id] || T.PLAY + id) }; ready();
  let last = performance.now();
  const step = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; going.t += dt / T.SLIDE;
    const k = Math.min(1, going.t), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, hop = Math.sin(k * Math.PI) * G.r * .7;
    going.cur = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e - hop };
    tr.setAttribute('transform', `translate(${f1(going.cur.x)},${f1(going.cur.y)}) scale(${going.face},1)`);
    if (k < 1) return requestAnimationFrame(step);
    arrive();
  };
  let done = false; const arrive = () => { if (done) return; done = true; if (Q.has('tap')) { going = null; return; } location.href = (T.V3[id] || T.PLAY + id); };   // 확인 중(?tap)에는 넘어가지 않는다
  setTimeout(arrive, (T.SLIDE + 0.4) * 1000);       // 창이 숨어 그림 장면이 멈춰도 넘어가게
  requestAnimationFrame(step);
}
svg.addEventListener('pointerdown', e => { const g = e.target.closest('[data-id]'); if (g) press(g.dataset.id); });

// ── 낱말 수첩
function drawBook() {
  const box = $('#pages'); let h = '';
  for (const row of BOOK) {
    h += `<div class="row" style="--c:${row.line.color}"><i class="dot"></i>`;
    for (const w of row.words) {
      const e = store.word(w);
      if (!e) { h += `<div class="cell off"></div>`; continue; }
      const pic = PICS[w] ? `<img src="${PICS[w]}" alt="">` : `<i class="fall"></i>`;
      h += `<button class="cell on${e.best === 'independent' ? ' gold' : ''}" data-w="${w}">${pic}<b>${w}</b></button>`;
    }
    h += `</div>`;
  }
  box.innerHTML = h;
}
function openBook(on) { bookOn = on; $('#bookov').classList.toggle('on', on); if (on) { drawBook(); sfx.page(); } ready(); }
function sayWord(w) { const e = store.word(w); if (!e) return false; const b = document.querySelector(`.cell[data-w="${CSS.escape(w)}"]`); if (b) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } speak(w); return true; }
$('#bookbtn').addEventListener('click', () => { audio(); openBook(true); });
$('#bookov').addEventListener('click', e => { const c = e.target.closest('.cell.on'); if (c) return sayWord(c.dataset.w); if (e.target.closest('.book') && !e.target.closest('.x')) return; openBook(false); });
$('#snd').addEventListener('click', () => { muted = !muted; $('#snd').classList.toggle('off', muted); if (muted && 'speechSynthesis' in window) speechSynthesis.cancel(); });
$('#snd').classList.toggle('off', muted); $('#back').href = T.BACK;

// ── 확인용 제목
function ready() {
  const on = [], gold = []; for (const b of BOOK) for (const w of b.words) { const e = store.word(w); if (e) { on.push(w); if (e.best === 'independent') gold.push(w); } }
  document.title = 'READY ' + JSON.stringify({ stamps: store.stamps(), now: NOW, open: ST.filter(s => s.open).map(s => s.id), building: ST.filter(s => s.open && !s.built).map(s => s.id),
    flags: D.lines.filter(flagged).map(l => l.id), book: { open: bookOn, on, gold }, pics: Object.keys(PICS).length, tap: tapResult, said, stored: store.stored(), errors });
}

draw();
addEventListener('resize', () => { if (!going) draw(); });
if (Q.has('book')) openBook(true);
if (Q.get('say')) { if (!bookOn) openBook(true); for (const w of Q.get('say').split(',')) sayWord(w); }
if (Q.get('tap')) press(Q.get('tap'));
ready();
