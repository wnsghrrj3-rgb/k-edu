// 조림이네 집 — 놀이 하나의 공통 틀(넷째 묶음 관문 2).
// 배치(71_전체설계_덧붙임 4번): 맨 위 판 동그라미 → 그 아래 안내 줄 한 줄 → 위쪽 절반에 놀 것 → 아래쪽 절반에 조림이와 바닥.
// 왼쪽 위 집 단추 · 오른쪽 위 소리 단추. 좌표는 무대 1280×720 기준(견본과 같다).
//
// 놀이가 쓰는 것
//   mk(태그, 모양, x, y, html) · mv(요소, x, y) · clearUI() · dots(판 수, 끝낸 판) · guide(한 줄 html)
//   showTap(x,y,t) 시범 동그라미 · nudge(x,y) 누를 때까지 되풀이하는 동그라미(stopNudge) · glow(요소, 켜기) 금색 빛 · wobble(요소) 흔들림
//   tapOf(요소들, t) 누르기 기다리기 · tapIdle(요소들, t, 초, 다시 들려주기) 가만히 있으면 다시 들려주기(기본 여섯 초)
//   say(id) 목소리 · talk(id, 최소 초, t) 말이 끝날 때까지(그리고 최소 초만큼) 기다리기
//   round(놀이, 판) 새 판 · miss() 틀림 하나(아이에게는 보이지 않고 기록에만) · wrong(t, { answer, reason }) 틀렸을 때 두 단계 도움
//   bread(t) 빵 받아먹고 부비부비 · end(놀이, t) 폴짝 → 「다음 놀이 / 그만할래」
import { Jorim as J } from '../jorim/jorim.js?v=75';
import * as V from '../voice/voice.js?v=75';
import { sfx } from '../voice/sfx.js?v=75';
import { Place } from '../place/place.js?v=75';
import { Art } from '../art/art.js?v=75';
import * as Store from '../store.js?v=75';
export { J, V, sfx, Place, Art };

const ICON = {
  home: '<svg viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="#ef6f5a"/></svg>',
  voice: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z" fill="#ef6f5a"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#ef6f5a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#fff"/></svg>',
};
export { ICON };

// ── 무대 짓기
export let stage = null, ui = null;
let dotsEl = null, guideEl = null, homeB = null, voiceB = null;
export const pc = (n) => (n / 12.8) + 'cqw';
// 구석의 작은 단추 하나(집 단추 옆). 화면이 바뀌면(clearUI) 없어진다
export function corner(html, label, fn) { const b = mk('button', 'corner side', 0, 0, html); b.style.cssText = ''; b.setAttribute('aria-label', label); b.addEventListener('pointerdown', (e) => { e.stopPropagation(); fn(); }); return b; }
export function build({ onHome } = {}) {
  stage = document.createElement('div'); stage.className = 'stage'; stage.id = 'stage';
  stage.innerHTML = '<div id="place"></div><div id="ui"></div><div id="dots"></div><div id="guide"></div>'
    + '<button class="corner" id="home" aria-label="집으로">' + ICON.home + '</button>'
    + '<button class="corner" id="voice" aria-label="소리">' + ICON.voice + '</button>';
  document.body.append(stage);
  ui = stage.querySelector('#ui'); dotsEl = stage.querySelector('#dots'); guideEl = stage.querySelector('#guide');
  homeB = stage.querySelector('#home'); voiceB = stage.querySelector('#voice');
  homeB.addEventListener('pointerdown', () => onHome && onHome());
  voiceB.classList.toggle('off', V.isMuted()); voiceB.addEventListener('pointerdown', () => { const off = !V.isMuted(); V.setMuted(off); voiceB.classList.toggle('off', off); });
  new Image().src = J.img('sit0'); Place.mount(stage);
  return Promise.all([J.mount(stage), Art.ready, V.ready]).then(() => Place.show('door'));
}

// ── 놓기 · 옮기기
export function mk(tag, cls, x, y, html) { const e = document.createElement(tag); e.className = 'ui ' + cls; if (html != null) e.innerHTML = html; e.style.left = pc(x); e.style.top = (y / 7.2) + '%'; ui.appendChild(e); return e; }
export function mv(e, x, y) { e.style.left = pc(x); e.style.top = (y / 7.2) + '%'; }
export function dots(n, done) { dotsEl.innerHTML = ''; for (let i = 0; i < n; i++) { const d = document.createElement('i'); if (i < done) d.className = 'on'; dotsEl.appendChild(d); } }
let lastG = '', gAt = 0;
export function guide(h) {
  if (h && h !== lastG && V.busy() && !V.byTap() && Date.now() - gAt > 60) V.log.cut.push(['글', lastG, h]); gAt = Date.now(); lastG = h || '';
  if (h && !stage.dataset.turn) turn('jo', 'bright');      // 누가 하는 말인지 늘 보인다
  guideEl.innerHTML = h ? '<i class="turn"></i><span class="gt">' + h + '</span><i class="spk"></i>' : '';
  guideEl.classList.remove('bump'); void guideEl.offsetWidth; if (h) guideEl.classList.add('bump');
}
export function bump() { guideEl.classList.remove('bump'); void guideEl.offsetWidth; guideEl.classList.add('bump'); }
export function clearUI() { stage.classList.remove('telling'); ui.innerHTML = ''; dotsEl.innerHTML = ''; guide(''); turn(''); }

// ── 누구 차례인가: 'jo' 조림이 차례(놀 것이 가라앉은 빛) · 'me' 내 차례(제 빛으로 돌아오며 한 번 통통) · '' 없음. 안내 줄 왼쪽의 딱지가 이것을 보인다
let turnT = 0;
export function turn(who, soft) {
  clearTimeout(turnT); if (soft === true) { turnT = setTimeout(() => turn(who, 'bright'), 700 / J.speed); return; }
  stage.classList.toggle('rest', who === 'jo' && soft !== 'bright');      // 아이가 누른 뒤의 움직임과 기쁨은 밝은 채로, 조림이가 보여 줄 때와 새로 들어올 때만 가라앉은 빛
  const was = stage.dataset.turn || ''; if (was === who) return; stage.dataset.turn = who;
  if (who === 'me' && was === 'jo') ui.querySelectorAll('[data-tap]').forEach((e) => { e.classList.add('myturn'); setTimeout(() => e.classList.remove('myturn'), 600); });
}
// 겹침 검사(scripts/check_kids_layout.mjs)가 끼우는 자리. 평소에는 아무 일도 하지 않는다
export const snap = () => { if (window.__snap) window.__snap(); };

// ── 손 그림(누르는 시늉) · 빛 · 흔들림. 누름 하나는 1초보다 길다
const HAND = '<svg class="hnd" viewBox="0 0 60 76"><path d="M20 40 V11 a6.5 6.5 0 0 1 13 0 V32 l3 .4 a6 6 0 0 1 7 2 a6 6 0 0 1 7 3 a6 6 0 0 1 6 6 V54 q0 18 -18 18 H32 q-9 0 -14 -8 L6 48 q-3 -5 1 -8 q5 -3 9 1z" fill="#fff" stroke="#4a3a2a" stroke-width="3.4" stroke-linejoin="round"/></svg>';
const ring = (x, y) => mk('div', 'ring', x, y, HAND);
export async function showTap(x, y, t) { snap(); const r = ring(x, y); try { await J.wait(1.15, t); } finally { r.remove(); } }
export function stopNudge() { ui.querySelectorAll('.ring').forEach((e) => e.remove()); }
export function nudge(x, y) { stopNudge(); const r = ring(x, y); setTimeout(() => r.remove(), 1150 / J.speed); }
export function glow(e, on) { e.classList.toggle('glow', !!on); }
export function wobble(e) { e.classList.remove('wob'); void e.offsetWidth; e.classList.add('wob'); }

// ── 누르기 기다리기. 확인 도구가 읽을 수 있게 누를 수 있는 것에 data-tap, 맞는 것에 data-want 를 단다(화면에는 보이지 않음)
export function expect(...els) { for (const e of els.flat()) if (e) e.dataset.want = '1'; }
function unmark() { ui.querySelectorAll('[data-tap],[data-want]').forEach((e) => { delete e.dataset.tap; delete e.dataset.want; }); }
const press = (e) => { e.classList.add('press'); setTimeout(() => e.classList.remove('press'), 170); };
export const autoWant = (list) => { V.tapped(); V.stop(); return list.find((e) => e.dataset.want) || list[0]; };
export function tapOf(list, t) {
  return new Promise((res) => {
    const hs = []; const off = () => { hs.forEach(([e, h]) => e.removeEventListener('pointerdown', h)); unmark(); };
    list.forEach((e) => { e.dataset.tap = '1'; const h = (ev) => { ev.stopPropagation(); off(); press(e); V.stop(); res(e); }; hs.push([e, h]); e.addEventListener('pointerdown', h); });
    turn('me'); if (window.__auto) { snap(); const e = autoWant(list); off(); res(e); }
  }).then((e) => { chk(t); turn('jo', true); return e; });
}
// 말이 끝나고 한동안(기본 여섯 초) 가만히 있으면 다시 들려준다. 몸짓(통통)은 처음 한 번만, 그 뒤로는 열다섯 초마다 말만
export function idler(t, sec, fn) {
  let q = 0, n = 0, last = performance.now(); const id = setInterval(() => {
    if (t !== J.seq) return clearInterval(id); const w = performance.now(), d = (w - last) / 1000 * J.speed; last = w; if (V.busy()) { q = 0; return; }
    q += d; if (q < (n ? 15 : sec)) return; q = 0; n++; if (fn) fn(n === 1); if (n === 1) bump();
  }, 150); return () => clearInterval(id);
}
export function tapIdle(list, t, sec = 6, onIdle) { const off = idler(t, sec, onIdle); return tapOf(list, t).finally(off); }
// 끌거나 누르기: list 가운데 하나를 누르면 { item }, items 를 spots 위로 끌어다 놓으면 { item, to }. 자리 밖에 놓으면 제자리로 돌아간다
export function grab(list, items, spots, t, onIdle, sec = 6) {
  const offI = idler(t, sec, onIdle);
  return new Promise((res0) => {
    const res = (v) => { V.stop(); res0(v); };
    const hs = []; let d = null; const off = () => { hs.forEach(([e, k, h]) => e.removeEventListener(k, h)); unmark(); }; const on = (e, k, h) => { hs.push([e, k, h]); e.addEventListener(k, h); };
    const xy = (ev) => { const b = stage.getBoundingClientRect(); return [(ev.clientX - b.left) / b.width * 1280, (ev.clientY - b.top) / b.height * 720]; };
    list.forEach((e) => { e.dataset.tap = '1'; on(e, 'pointerdown', (ev) => { ev.stopPropagation(); ev.preventDefault(); if (d) return; press(e); const [x, y] = xy(ev); d = { e, x, y, moved: false }; if (!items.includes(e)) { off(); res({ item: e }); } }); });
    on(window, 'pointermove', (ev) => { if (!d) return; if (t !== J.seq) { off(); return; } const [x, y] = xy(ev); if (!d.moved && Math.hypot(x - d.x, y - d.y) < 14) return; d.moved = true; d.e.classList.add('drag'); d.e.style.left = pc(x); d.e.style.top = (y / 7.2) + '%'; });
    const up = (ev) => { if (!d) return; const { e, moved } = d; d = null; if (!moved) { off(); return res({ item: e }); } e.classList.remove('drag'); const [x, y] = xy(ev), to = spots.find((s) => { const b = s.getBoundingClientRect(), S = stage.getBoundingClientRect(), k = 1280 / S.width; return s !== e && Math.abs(x - s._x) < b.width * k / 2 + 24 && Math.abs(y - s._y) < b.height * k / 2 + 24; }); if (to) { off(); return res({ item: e, to }); } mv(e, e._x, e._y); };
    on(window, 'pointerup', up); on(window, 'pointercancel', (ev) => { if (d) { d.e.classList.remove('drag'); mv(d.e, d.e._x, d.e._y); d = null; } });
    turn('me'); if (window.__auto) { snap(); const e = autoWant(list); off(); res({ item: e }); }
  }).then((r) => { chk(t); turn('jo', true); return r; }).finally(offI);
}
export const chk = (t) => { if (t !== J.seq) throw new J.Stop(); };

// ── 목소리
export const say = (id) => V.say(id);
// 말이 끝날 때까지(그리고 최소 min 초). 소리가 없는 말이 머무는 시간은 voice.js 의 dwell 이 맡는다
export async function talk(id, min, t) { await Promise.all([V.say(id), J.wait(min || 0, t)]); chk(t); }

// ── 기록(틀린 횟수는 아이에게도 부모에게도 보이지 않는다). 저장은 store.js 가 맡는다(동의 전에는 창이 열려 있는 동안만)
export const load = () => Store.get(), save = () => Store.save();
const H = { game: '', round: 0, missN: 0 };
export function round(game, n) { H.game = game; H.round = n; H.missN = 0; }
export function miss(help) {
  H.missN++; const s = load(); s.log.push({ game: H.game, round: H.round, miss: H.missN, help: help || (H.missN >= 2 ? 'glow' : 'hmm'), at: new Date().toISOString() }); s.log = s.log.slice(-200); save();
  return H.missN;
}
// 틀렸을 때: 첫 번째는 갸웃과 이유 한 줄, 두 번째부터는 답이 빛난다
export async function wrong(t, { answer, reason, html } = {}) {
  const n = miss();
  if (html) guide(html);
  if (n >= 2 && answer) for (const a of [answer].flat()) { glow(a, true); expect(a); }
  await Promise.all([J.hmm(t), reason ? V.say(reason) : null]); chk(t);
  return n;
}

// ── 끝: 빵 하나 받고 부비부비(견본의 finish)
export async function bread(t) {
  clearUI(); guide('참 잘했어! 빵 먹자'); say('common.finish');
  await J.want(['sit2', 'run0', 'run1', 'run2', 'run3', 'br0', 'br2', 'br3', 'bubi0', 'bubi1', 'bubi2', 'bubi3'], t);
  const { dog } = J;
  await J.place(420, 620, t); const bx = 760, by = 624; const b = mk('img', 'bread drop', bx, by - 34); b.src = J.img('bun'); b.alt = ''; b.style.zIndex = 700; await J.wait(.5, t);
  J.setSprite('sit2', .06, .2); dog.hop = 22; await J.wait(.5, t); J.calm(); await J.go(bx - 250, by, 'run', t); dog.flip = 1; J.calm();
  J.setSprite('br0', .16); { const s = J.SP.br0; dog.x = bx - (.8 - s.ua) * s.w * s.ds * J.depth(); dog.y = by; } b.remove(); await J.wait(.9, t);
  J.setSprite('br2', .14); { const s = J.SP.br2; dog.x = bx - (.87 - s.ua) * s.w * s.ds * J.depth(); } await J.wait(.6, t);
  J.setSprite('br3', .16); dog.x = bx - 95; for (let i = 0; i < 4; i++) { const [cx, cy] = J.point(.72, .5); for (let c = 0; c < 3; c++)J.fx('crumb', cx + Math.random() * 40, cy, null, { '--dx': ((Math.random() - .3) * 8) + 'cqw', '--dy': (2 + Math.random() * 5) + 'cqw' }); await J.wait(.32, t); }
  await J.sitDown(t); await J.bubi(t);
}
// 놀이 끝: 폴짝 → 「다음 놀이 / 그만할래」. 돌려주는 것 'next' | 'stop'
export async function end(t, ask) {
  clearUI(); await J.place(640, 660, t); await J.hopUp(t); if (ask) { guide(ask); say(ask); } else { guide('다음 놀이 할래? 그만할래?'); say('common.more'); }
  const stop = mk('button', 'endbtn stop', 330, 290, '<span class="ic">' + ICON.home + '</span>그만할래');
  const next = mk('button', 'endbtn next', 950, 290, '<span class="ic">' + ICON.play + '</span>' + (ask ? '또 할래' : '다음 놀이'));
  expect(next);
  const e = await tapOf([next, stop], t); e.classList.add('pressed');
  return e === next ? 'next' : 'stop';
}

// 새 차례: 앞 차례의 움직임 · 말 · 되풀이 동그라미를 멈춘다
export function run(fn) { V.stop(); if (ui) stopNudge(); return J.run(fn); }

// 확인 도구가 읽는 것
if (typeof window !== 'undefined') window.__house = { get round() { return { ...H }; }, voice: V.log, load, get seq() { return J.seq; }, get dogBox() { const a = J.point(0, 0), b = J.point(1, 1); return [Math.min(a[0], b[0]), a[1], Math.max(a[0], b[0]), b[1], J.dog.sprite]; } };
