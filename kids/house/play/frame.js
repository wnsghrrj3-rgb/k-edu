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
import { Jorim as J } from '../jorim/jorim.js?v=1';
import * as V from '../voice/voice.js?v=2';
import { sfx } from '../voice/sfx.js?v=1';
import { Place } from '../place/place.js?v=1';
import { Art } from '../art/art.js?v=1';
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
  homeB.addEventListener('click', () => onHome && onHome());
  voiceB.addEventListener('click', () => { const off = !V.isMuted(); V.setMuted(off); voiceB.classList.toggle('off', off); });
  Place.mount(stage);
  return Promise.all([J.mount(stage), Art.ready, V.ready]).then(() => Place.show('door'));
}

// ── 놓기 · 옮기기
export function mk(tag, cls, x, y, html) { const e = document.createElement(tag); e.className = 'ui ' + cls; if (html != null) e.innerHTML = html; e.style.left = pc(x); e.style.top = (y / 7.2) + '%'; ui.appendChild(e); return e; }
export function mv(e, x, y) { e.style.left = pc(x); e.style.top = (y / 7.2) + '%'; }
export function dots(n, done) { dotsEl.innerHTML = ''; for (let i = 0; i < n; i++) { const d = document.createElement('i'); if (i < done) d.className = 'on'; dotsEl.appendChild(d); } }
export function guide(h) {
  guideEl.innerHTML = h ? '<i class="spk"></i>' + h : '';
  guideEl.classList.remove('bump'); void guideEl.offsetWidth; if (h) guideEl.classList.add('bump');
}
export function bump() { guideEl.classList.remove('bump'); void guideEl.offsetWidth; guideEl.classList.add('bump'); }
export function clearUI() { ui.innerHTML = ''; dotsEl.innerHTML = ''; guide(''); stopNudge(); }

// ── 손가락 대신 쓰는 동그라미 · 빛 · 흔들림
export async function showTap(x, y, t) { const r = mk('div', 'ring', x, y); await J.wait(.75, t); r.remove(); }
let nudgeT = 0;
export function stopNudge() { clearInterval(nudgeT); nudgeT = 0; }
export function nudge(x, y) { stopNudge(); const f = () => { const r = mk('div', 'ring', x, y); setTimeout(() => r.remove(), 760); }; f(); nudgeT = setInterval(f, 1900); }
export function glow(e, on) { e.classList.toggle('glow', !!on); }
export function wobble(e) { e.classList.remove('wob'); void e.offsetWidth; e.classList.add('wob'); }

// ── 누르기 기다리기. 확인 도구가 읽을 수 있게 누를 수 있는 것에 data-tap, 맞는 것에 data-want 를 단다(화면에는 보이지 않음)
export function expect(...els) { for (const e of els.flat()) if (e) e.dataset.want = '1'; }
function unmark() { ui.querySelectorAll('[data-tap],[data-want]').forEach((e) => { delete e.dataset.tap; delete e.dataset.want; }); }
export function tapOf(list, t) {
  return new Promise((res) => {
    const hs = []; const off = () => { hs.forEach(([e, h]) => e.removeEventListener('pointerdown', h)); unmark(); };
    list.forEach((e) => { e.dataset.tap = '1'; const h = (ev) => { ev.stopPropagation(); off(); res(e); }; hs.push([e, h]); e.addEventListener('pointerdown', h); });
  }).then((e) => { chk(t); return e; });
}
// 한동안(기본 여섯 초) 안 누르면 다시 들려준다
export function tapIdle(list, t, sec = 6, onIdle) {
  const id = setInterval(() => { if (t !== J.seq) { clearInterval(id); return; } onIdle && onIdle(); bump(); }, sec * 1000 / J.speed);
  return tapOf(list, t).finally(() => clearInterval(id));
}
// 끌거나 누르기: list 가운데 하나를 누르면 { item }, items 를 spots 위로 끌어다 놓으면 { item, to }. 자리 밖에 놓으면 제자리로 돌아간다
export function grab(list, items, spots, t, onIdle, sec = 6) {
  const id = setInterval(() => { if (t !== J.seq) { clearInterval(id); return; } onIdle && onIdle(); bump(); }, sec * 1000 / J.speed);
  return new Promise((res) => {
    const hs = []; let d = null; const off = () => { hs.forEach(([e, k, h]) => e.removeEventListener(k, h)); unmark(); }; const on = (e, k, h) => { hs.push([e, k, h]); e.addEventListener(k, h); };
    const xy = (ev) => { const b = stage.getBoundingClientRect(); return [(ev.clientX - b.left) / b.width * 1280, (ev.clientY - b.top) / b.height * 720]; };
    list.forEach((e) => { e.dataset.tap = '1'; on(e, 'pointerdown', (ev) => { ev.stopPropagation(); ev.preventDefault(); if (d) return; const [x, y] = xy(ev); d = { e, x, y, moved: false }; if (!items.includes(e)) { off(); res({ item: e }); } }); });
    on(window, 'pointermove', (ev) => { if (!d) return; if (t !== J.seq) { off(); return; } const [x, y] = xy(ev); if (!d.moved && Math.hypot(x - d.x, y - d.y) < 14) return; d.moved = true; d.e.classList.add('drag'); d.e.style.left = pc(x); d.e.style.top = (y / 7.2) + '%'; });
    const up = (ev) => { if (!d) return; const { e, moved } = d; d = null; if (!moved) { off(); return res({ item: e }); } e.classList.remove('drag'); const [x, y] = xy(ev), to = spots.find((s) => { const b = s.getBoundingClientRect(), S = stage.getBoundingClientRect(), k = 1280 / S.width; return s !== e && Math.abs(x - s._x) < b.width * k / 2 + 24 && Math.abs(y - s._y) < b.height * k / 2 + 24; }); if (to) { off(); return res({ item: e, to }); } mv(e, e._x, e._y); };
    on(window, 'pointerup', up); on(window, 'pointercancel', (ev) => { if (d) { d.e.classList.remove('drag'); mv(d.e, d.e._x, d.e._y); d = null; } });
  }).then((r) => { chk(t); return r; }).finally(() => clearInterval(id));
}
export const chk = (t) => { if (t !== J.seq) throw new J.Stop(); };

// ── 목소리
export const say = (id) => V.say(id);
// 파일이 없는 말은 읽을 시간(글자 수만큼)을 기다린다 — 소리가 없어도 안내 줄로 따라올 수 있게
export const readSec = (w) => (V.isMuted() || !V.hasFile(w) ? Math.min(3.4, .55 + V.plain(w).length * .085) : 0);
export async function talk(id, min, t) { await V.ready; await Promise.all([V.say(id), J.wait(Math.max(min || 0, readSec(id)), t)]); chk(t); }

// ── 기록(틀린 횟수는 아이에게 보이지 않는다). 동의 전이라 창이 열려 있는 동안만(sessionStorage) — 하루 흐름(관문 4)에서 저장 동의를 붙인다
export const KEY = 'kedu.kids.house.v1';
const ss = () => { try { return window.sessionStorage; } catch (e) { return null; } };
export function load() { try { const s = JSON.parse((ss() && ss().getItem(KEY)) || 'null'); return s && s.v === 1 ? s : { v: 1, done: {}, log: [] }; } catch (e) { return { v: 1, done: {}, log: [] }; } }
export function save(s) { try { ss() && ss().setItem(KEY, JSON.stringify(s)); } catch (e) { /* 막힘 */ } }
const H = { game: '', round: 0, missN: 0 };
export function round(game, n) { H.game = game; H.round = n; H.missN = 0; }
export function miss(help) {
  H.missN++; const s = load(); s.log.push({ game: H.game, round: H.round, miss: H.missN, help: help || (H.missN >= 2 ? 'glow' : 'hmm'), at: new Date().toISOString() }); s.log = s.log.slice(-200); save(s);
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
export async function end(t) {
  clearUI(); await J.hopUp(t); guide('다음 놀이 할래? 그만할래?'); say('common.more');
  const stop = mk('button', 'endbtn stop', 440, 270, '<span class="ic">' + ICON.home + '</span>그만할래');
  const next = mk('button', 'endbtn next', 840, 270, '<span class="ic">' + ICON.play + '</span>다음 놀이');
  expect(next);
  const e = await tapOf([next, stop], t); e.classList.add('pressed');
  return e === next ? 'next' : 'stop';
}

// 새 차례: 앞 차례의 움직임 · 말 · 되풀이 동그라미를 멈춘다
export function run(fn) { V.stop(); stopNudge(); return J.run(fn); }

// 확인 도구가 읽는 것
if (typeof window !== 'undefined') window.__house = { get round() { return { ...H }; }, voice: V.log, load, get seq() { return J.seq; } };
