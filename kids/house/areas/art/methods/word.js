// 낱말 글자와 노랫말 띠. 글자는 모든 단계에서 늘 보인다(약속 93번 6절). 글자를 얹고 빛내는 것은 틀의 area.word 가 하고, 여기서는 이 영역의 모양(그림 아래의 둥근 흰 딱지)과 노랫말을 더한다
//   tag(카드, 자리표나 글)   카드의 그림 아래에 딱지를 얹는다. 낱말이 없는 자리표면 아무 일도 하지 않는다      plate(x, y, 자리표나 글)   카드가 아닌 것(다 칠한 그림 · 멈춰)의 딱지
//   light(말) → 끄는 함수   그 말에 든 낱말의 딱지가 빛난다(「노랑으로 칠해 보자」 → 「노랑」)      lyric(줄) · sung(번째) · lyricOff()   화면 아래의 노랫말 띠. 한 번에 한 줄, 가락의 음마다 글자 하나
import { area, HERE, F } from '../../api.js';
const HOME = new URL('../', import.meta.url).href, N = area.stage(HERE);
export const WORDS = await fetch(HOME + `s${N}/words.json`).then((r) => r.json()).catch(() => ({}));
export const wordOf = (k) => WORDS['art.' + k] || WORDS[k] || '';
const em = (w) => [...w].reduce((a, c) => a + (c === ' ' ? .3 : .95), 0) + .9, MIN = 31;      // 화면 높이의 4% 는 28.8
const dress = (s, w, W, max) => { s.style.fontSize = F.pc(Math.max(MIN, Math.min(max, W / em(w)))); s.classList.add('tagw'); return s; };
export function tag(e, k, o = {}) {
  const w = o.text || wordOf(k); if (!w || !e) return e; const W = e._w0 || (e._w0 = parseFloat(e.style.width) * 12.8), H = e._h0 || (e._h0 = parseFloat(e.style.height) * 12.8), s = area.word(e, { text: w, lang: 'ko', lead: false });
  e.classList.add('tagged'); dress(s, w, W * 1.02, o.max || 38); e.querySelector(':scope > .wpic').style.setProperty('--w', F.pc(Math.min(W, H * .92))); return e;
}
export function plate(x, y, k, o = {}) {
  const w = o.text || wordOf(k); if (!w) return null; const e = F.mk('div', 'aplate' + (o.cls ? ' ' + o.cls : ''), x, y), s = document.createElement('span'); s.className = 'aword'; s.dataset.word = w; s.lang = 'ko'; s.textContent = w; e.append(s); dress(s, w, 460, o.max || 42); return e;
}
export function light(text) {
  const T = String(text).split(/[\s,.!?~]+/), L = [...document.querySelectorAll('.aword')].filter((s) => { const w = s.dataset.word; return text === w || (w.includes(' ') ? String(text).includes(w) : T.some((x) => x.startsWith(w) && x.length - w.length <= 2)); }); L.forEach((s) => s.classList.add('lit2')); return () => L.forEach((s) => s.classList.remove('lit2'));
}
// ── 노랫말 띠. 글자 하나 = 음 하나(띄어쓰기는 건너뛴다)
let bar = null, chars = [];
export const LIT = [];      // 검사가 읽는다: [줄의 열쇠, 몇째 글자]
let key = '';
export function lyric(L, x = 640) { lyricOff(); key = L.key; bar = F.mk('div', 'alyric', x, 684, [...L.text].map((c) => (c === ' ' ? '<i> </i>' : `<b>${c}</b>`)).join('')); bar.dataset.line = L.text; bar.setAttribute('aria-label', L.text); chars = [...bar.querySelectorAll('b')]; bar.classList.add('all'); return bar; }
export const read = (on) => { if (bar) bar.classList.toggle('all', on); };
export function sung(i) { if (!bar) return; bar.classList.remove('all'); chars.forEach((c, k) => { c.classList.toggle('on', k === i); c.classList.toggle('was', k < i); }); if (chars[i]) LIT.push([key, i]); }
export function lyricOff() { if (bar) bar.remove(); bar = null; chars = []; }
if (typeof window !== 'undefined') { window.__lit = LIT; window.__words = WORDS; }
const css = document.createElement('style'); css.textContent = `.stage .fc.tagged>.wpic{top:0;height:78%}.stage .fc.tagged .wpic .art{width:calc(var(--w)*.8)}.stage .fc.thing.tagged .wpic .art{width:calc(var(--w)*.94)}
.stage .aword.tagw{bottom:-4%;background:#fff;color:#3b2f25;border-radius:99px;padding:.06em .42em .1em;line-height:1.12;box-shadow:0 0 0 .16cqw rgba(120,90,40,.22),0 .25cqw 0 rgba(120,90,40,.16);z-index:3}
.ui.aplate{pointer-events:none;z-index:905;transition:none;animation:pop .3s}.aplate .aword.tagw{position:static;transform:none;display:block}
.stage .aword.lit2,.stage .aword.tagw.lit,.stage .fc.glow>.aword.tagw,.stage .fc.press>.aword.tagw{background:#ffe07a;box-shadow:0 0 0 .3cqw #ffc62e,0 0 1.4cqw .5cqw rgba(255,206,60,.75)}
.stage .fc.hitt>.aword.tagw{animation:ahitw .4s}@keyframes ahitw{0%,70%{background:#ffe07a;box-shadow:0 0 0 .3cqw #ffc62e,0 0 1.4cqw .5cqw rgba(255,206,60,.75)}}
.ui.alyric{pointer-events:none;z-index:940;transition:none;white-space:nowrap;background:rgba(255,255,255,.95);border-radius:99px;padding:.35cqw 2.2cqw .5cqw;font:900 3.3cqw/1.16 "Noto Sans KR",sans-serif;color:#5b4b3c;box-shadow:0 0 0 .2cqw rgba(120,90,40,.2),0 .4cqw 0 rgba(120,90,40,.16);animation:inlyr .25s}@keyframes inlyr{0%{opacity:0;translate:0 1cqw}}
.alyric b{display:inline-block;font-weight:900;border-radius:.24em;padding:0 .05em;transition:background .08s,scale .08s}.alyric i{display:inline-block;width:.42em}.alyric.all{background:#fff3c4;box-shadow:0 0 0 .3cqw #ffc62e,0 .4cqw 0 rgba(120,90,40,.16)}.alyric b.was{color:#8a5fd0}.alyric b.on{background:#ffd84d;color:#3b2f25;scale:1.18}`; document.head.append(css);
