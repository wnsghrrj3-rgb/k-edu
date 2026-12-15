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
import * as V from '../voice/voice.js?v=1';
export { J, V };

const BG = `<svg class="bg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fdcff"/><stop offset="1" stop-color="#eaf8ff"/></linearGradient>
    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5e08f"/><stop offset="1" stop-color="#7fcf6f"/></linearGradient>
    <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93d97c"/><stop offset="1" stop-color="#5fb85a"/></linearGradient>
    <radialGradient id="sun"><stop offset="0" stop-color="#fff7c2"/><stop offset=".6" stop-color="#ffe680"/><stop offset="1" stop-color="#ffe680" stop-opacity="0"/></radialGradient>
    <filter id="far"><feGaussianBlur stdDeviation="2.2"/></filter>
    <filter id="mid"><feGaussianBlur stdDeviation="1"/></filter>
  </defs>
  <rect width="1280" height="720" fill="url(#sky)"/>
  <circle cx="1090" cy="120" r="150" fill="url(#sun)"/>
  <g fill="#fff" opacity=".95" filter="url(#mid)">
    <g class="cloud"><ellipse cx="0" cy="110" rx="90" ry="30"/><ellipse cx="-40" cy="92" rx="48" ry="30"/><ellipse cx="30" cy="84" rx="56" ry="36"/></g>
    <g class="cloud c2"><ellipse cx="0" cy="210" rx="70" ry="22"/><ellipse cx="20" cy="192" rx="44" ry="26"/></g>
    <g class="cloud c3"><ellipse cx="0" cy="60" rx="60" ry="18"/><ellipse cx="-16" cy="46" rx="36" ry="20"/></g>
  </g>
  <g filter="url(#far)">
    <path d="M0 400 Q200 300 420 380 T860 350 T1280 390 V720 H0Z" fill="#c4ecb4"/>
    <path d="M0 440 Q260 360 560 430 T1280 400 V720 H0Z" fill="#aee39b"/>
  </g>
  <g filter="url(#mid)">
    <!-- 빵집 -->
    <g transform="translate(930 300)">
      <rect x="0" y="60" width="210" height="130" rx="10" fill="#fff2dc"/>
      <path d="M-18 70 L105 -6 L228 70Z" fill="#ef7f66"/>
      <rect x="26" y="96" width="62" height="54" rx="8" fill="#bfe8ff"/>
      <rect x="128" y="100" width="52" height="90" rx="8" fill="#c98a52"/>
      <ellipse cx="105" cy="44" rx="30" ry="18" fill="#f5b83d"/>
      <path d="M88 40 q6 -8 12 0 M100 38 q6 -8 12 0 M112 40 q6 -8 12 0" stroke="#fff3c9" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M14 96 h86 v12 q-10 10 -21 0 q-11 10 -22 0 q-11 10 -22 0 q-11 10 -21 0z" fill="#ef7f66"/>
    </g>
    <!-- 나무 -->
    <g class="sway"><rect x="118" y="330" width="22" height="120" rx="8" fill="#b98558"/><circle cx="129" cy="300" r="78" fill="#6fc76b"/><circle cx="92" cy="330" r="46" fill="#7fd277"/><circle cx="170" cy="326" r="50" fill="#63bb62"/></g>
    <g class="sway s2"><rect x="318" y="372" width="16" height="80" rx="6" fill="#b98558"/><circle cx="326" cy="350" r="50" fill="#7fd277"/><circle cx="352" cy="372" r="30" fill="#6fc76b"/></g>
    <!-- 울타리 -->
    <g fill="#fff8ea" stroke="#ecd9bb" stroke-width="2">
      <rect x="430" y="424" width="470" height="10" rx="5"/><rect x="430" y="448" width="470" height="10" rx="5"/>
      <g id="post"><rect x="440" y="404" width="18" height="70" rx="8"/></g>
      <use href="#post" x="62"/><use href="#post" x="124"/><use href="#post" x="186"/><use href="#post" x="248"/><use href="#post" x="310"/><use href="#post" x="372"/><use href="#post" x="434"/>
    </g>
  </g>
  <path d="M0 470 Q320 440 640 462 T1280 452 V720 H0Z" fill="url(#g1)"/>
  <path d="M1040 470 Q960 520 760 560 T300 720 H620 Q820 620 1010 570 T1160 470Z" fill="#f6e3b8" opacity=".9"/>
  <path d="M0 610 Q360 570 700 620 T1280 600 V720 H0Z" fill="url(#g2)" opacity=".55"/>
  <g fill="#fff" opacity=".9"><circle cx="150" cy="560" r="6"/><circle cx="212" cy="640" r="7"/><circle cx="1120" cy="640" r="7"/><circle cx="1190" cy="540" r="6"/><circle cx="520" cy="500" r="5"/></g>
  <g fill="#ffd34d"><circle cx="150" cy="560" r="2.6"/><circle cx="212" cy="640" r="3"/><circle cx="1120" cy="640" r="3"/><circle cx="1190" cy="540" r="2.6"/><circle cx="520" cy="500" r="2.2"/></g>
  <g stroke="#58ad55" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8">
    <path d="M80 690 q4 -18 0 -30 M92 692 q8 -14 10 -26 M70 692 q-6 -12 -10 -22"/>
    <path d="M1000 700 q4 -18 0 -30 M1012 702 q8 -14 10 -26 M990 702 q-6 -12 -10 -22"/>
    <path d="M420 600 q3 -12 0 -20 M430 601 q6 -9 8 -18"/><path d="M860 520 q3 -10 0 -17 M869 521 q5 -8 7 -15"/>
  </g>
</svg>`;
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
export function build({ onHome } = {}) {
  stage = document.createElement('div'); stage.className = 'stage'; stage.id = 'stage';
  stage.innerHTML = BG + '<div id="ui"></div><div id="dots"></div><div id="guide"></div>'
    + '<button class="corner" id="home" aria-label="집으로">' + ICON.home + '</button>'
    + '<button class="corner" id="voice" aria-label="소리">' + ICON.voice + '</button>';
  document.body.append(stage);
  ui = stage.querySelector('#ui'); dotsEl = stage.querySelector('#dots'); guideEl = stage.querySelector('#guide');
  homeB = stage.querySelector('#home'); voiceB = stage.querySelector('#voice');
  homeB.addEventListener('click', () => onHome && onHome());
  voiceB.addEventListener('click', () => { const off = !V.isMuted(); V.setMuted(off); voiceB.classList.toggle('off', off); });
  return J.mount(stage);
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
export const chk = (t) => { if (t !== J.seq) throw new J.Stop(); };

// ── 목소리
export const say = (id) => V.say(id);
export async function talk(id, min, t) { await Promise.all([V.say(id), J.wait(min || 0, t)]); chk(t); }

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
export async function end(id, t) {
  const s = load(); s.done = { ...s.done, [id]: true }; save(s);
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
