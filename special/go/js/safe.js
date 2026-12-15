// 안전(설계 8장): 세 장(멈춰 · 기다려 · 손 잡아요) — 큰 카드 + 짧고 또렷한 말소리.
// 연락 카드: 차림에서 별명 · 돌보는 사람 전화 · 한마디를 적으면 큰 글씨 한 화면. 「그림으로 저장」(잠금 화면 그림) · 「인쇄」(목걸이 크기 한 장). 진단 이름을 적는 칸은 없다.
import { SAFE, CONTACT_MSG0 } from './data.js';
import { $, h, esc, cardEl } from './ui.js';
import { voice } from './voice.js';
import { store } from './store.js';
import { go } from './app.js';

const CSS = `
.sf { padding: 0 14px; }
.sf .top { flex: 0 0 auto; padding: 14px 2px 6px; }
.sf .top h1 { margin: 0; font-size: 15px; font-weight: 800; color: var(--soft); }
.sf .top p { margin: 4px 0 0; font-size: 14px; color: rgba(30,42,49,0.55); word-break: keep-all; }
.sf .three { flex: 1 1 auto; min-height: 0; display: grid; grid-template-rows: repeat(3, 1fr); gap: 10px; padding-bottom: 10px; }
.sf .three .card .w { --max: 64px; }
.sf .extra { flex: 0 0 auto; padding-bottom: 10px; display: grid; gap: 8px; }
.ct { padding: 0 16px 24px; }
.ct .cardbox { margin-top: 14px; background: #fff; border-radius: 22px; border: 3px solid #2F7F86; padding: 22px 20px; }
.ct .cardbox .nick { font-size: clamp(30px, 9vw, 52px); font-weight: 800; letter-spacing: -0.03em; }
.ct .cardbox .msg { font-size: clamp(22px, 6.4vw, 36px); font-weight: 700; line-height: 1.4; margin-top: 10px; word-break: keep-all; }
.ct .cardbox .ph { margin-top: 16px; font-size: 15px; color: var(--soft); font-weight: 700; }
.ct .cardbox .ph a { display: block; font-size: clamp(26px, 7.6vw, 42px); color: var(--ink); text-decoration: none; font-weight: 800; letter-spacing: 0.01em; margin-top: 2px; }
.ct .empty { margin-top: 18px; font-size: 18px; color: var(--soft); line-height: 1.5; word-break: keep-all; }
.ct .acts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 14px; }
#printcard { display: none; }
@media print {
  @page { size: auto; margin: 10mm; }
  body { overflow: visible; background: #fff; }
  #app, #zoom, #sheet { display: none !important; }
  #printcard { display: block; width: 54mm; height: 86mm; border: 0.6mm solid #2F7F86; border-radius: 4mm; padding: 5mm 4mm; font-family: inherit; color: #000; box-sizing: border-box; }
  #printcard .hole { width: 8mm; height: 2.4mm; border: 0.4mm solid #999; border-radius: 1.2mm; margin: 0 auto 4mm; }
  #printcard .nick { font-size: 15pt; font-weight: 800; }
  #printcard .msg { font-size: 11pt; font-weight: 700; line-height: 1.35; margin-top: 3mm; word-break: keep-all; }
  #printcard .ph { font-size: 8pt; margin-top: 4mm; color: #333; }
  #printcard .ph b { display: block; font-size: 13pt; color: #000; margin-top: 1mm; }
}
@media (orientation: landscape) and (max-height: 560px) { .sf .three { grid-template-rows: 1fr; grid-template-columns: repeat(3, 1fr); } .sf .top p { display: none; } }`;
let styled = false;
export const safeCard = (s) => cardEl({ key: s.key, w: s.w, g: 'safe' }, `aria-label="${esc(s.w)}"`);
export function sayBig(s) {
  voice.say(s.say, 'guide');
  const z = $('#zoom'); z.innerHTML = ''; const big = safeCard(s); z.append(big); z.classList.add('on');
  big.onclick = (e) => { e.stopPropagation(); voice.mark(e.timeStamp); voice.say(s.say, 'guide'); };
  z.onclick = () => { z.classList.remove('on'); z.innerHTML = ''; };
}
export function screen(name) {
  if (!styled) { document.head.append(h(`<style>${CSS}</style>`)); styled = true; }
  if (name === 'contact') return contact();
  let el;
  return {
    mount(e, arg) {
      el = e; el.classList.add('sf');
      el.append(h('<div class="top"><h1>안전</h1><p>길에 나서기 전에 세 장을 같이 눌러 보세요</p></div>'));
      const box = h('<div class="three"></div>');
      for (const s of SAFE) { const c = safeCard(s); c.onclick = (ev) => { voice.mark(ev.timeStamp); sayBig(s); }; box.append(c); }
      el.append(box);
      const ex = h('<div class="extra"><button class="btn ghost wide" data-contact>연락 카드</button><button class="btn ghost wide" data-stop>멈춰요 놀이 하기 <small style="font-weight:600;opacity:.7">· 태블릿 · 컴퓨터에서 열려요</small></button></div>'); ex.querySelector('[data-contact]').onclick = () => go('contact'); ex.querySelector('[data-stop]').onclick = () => { location.href = '/special/move/stop/'; }; el.append(ex);
      voice.preload('safe');
      const s = SAFE.find((x) => x.key === arg); if (s) sayBig(s);
    },
    unmount() { const z = $('#zoom'); z.classList.remove('on'); z.innerHTML = ''; },
    state: () => ({ zoom: $('#zoom').classList.contains('on'), big: $('#zoom .card')?.dataset.key || null }),
  };
}

// 연락 카드 한 화면
const ctOf = () => { const c = store.get().contact || {}; return { nick: (c.nick || '').trim(), phone: (c.phone || '').trim(), msg: (c.msg || '').trim() || CONTACT_MSG0 }; };
function contact() {
  let el;
  return {
    mount(e) {
      el = e; el.classList.add('scroll', 'ct');
      const c = ctOf(), filled = c.nick || c.phone;
      const w = h('<div class="wrap"><div class="head"><h1>연락 카드</h1><p>아이와 떨어졌을 때 둘레 어른에게 보여 줄 한 화면이에요.</p></div></div>'); el.append(w);
      if (!filled) { w.append(h('<p class="empty">아직 적은 것이 없어요. 「더 → 차림」(꾹 누르기)에서 별명과 전화를 적으면 여기에 큰 글씨로 떠요.</p>')); }
      else {
        w.append(h(`<div class="cardbox" data-card>${c.nick ? `<div class="nick">${esc(c.nick)}</div>` : ''}<div class="msg">${esc(c.msg)}</div>${c.phone ? `<div class="ph">돌보는 사람 전화<a href="tel:${esc(c.phone.replace(/[^0-9+]/g, ''))}">${esc(c.phone)}</a></div>` : ''}</div>`));
        const a = h('<div class="acts"><button class="btn" data-png>그림으로 저장</button><button class="btn ghost" data-print>인쇄</button></div>'); w.append(a);
        a.querySelector('[data-png]').onclick = () => savePng(c);
        a.querySelector('[data-print]').onclick = () => { printCard(c); window.print(); };
        w.append(h('<p class="note">「그림으로 저장」한 그림은 폰 잠금 화면 그림으로 쓸 수 있어요. 「인쇄」는 목걸이 크기(5.4 × 8.6 cm) 한 장이에요.</p>'));
        printCard(c);
      }
      w.append(h('<p class="small-note" style="margin-top:14px">여기 적은 것은 이 폰 안에만 있어요.</p>'));
    },
    unmount() { document.getElementById('printcard')?.remove(); },
    state: () => ({ card: el.querySelector('[data-card]')?.innerText || '' }),
  };
}
function printCard(c) {
  document.getElementById('printcard')?.remove();
  document.body.append(h(`<div id="printcard"><div class="hole"></div>${c.nick ? `<div class="nick">${esc(c.nick)}</div>` : ''}<div class="msg">${esc(c.msg)}</div>${c.phone ? `<div class="ph">돌보는 사람 전화<b>${esc(c.phone)}</b></div>` : ''}</div>`));
}
// 잠금 화면 그림(1080 × 1920). 시계가 덮는 위쪽은 비우고 가운데부터 적는다
export function contactPng(c) {
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const g = cv.getContext('2d');
  g.fillStyle = '#F4F1EA'; g.fillRect(0, 0, 1080, 1920);
  g.fillStyle = '#fff'; g.strokeStyle = '#2F7F86'; g.lineWidth = 10; round(g, 90, 760, 900, 900, 56); g.fill(); g.stroke();
  const F = "system-ui, 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif";
  g.fillStyle = '#1E2A31'; g.textBaseline = 'top'; let y = 850;
  if (c.nick) { g.font = `800 96px ${F}`; g.fillText(c.nick, 160, y, 760); y += 150; }
  g.font = `700 64px ${F}`; for (const ln of wrap(g, c.msg, 760)) { g.fillText(ln, 160, y); y += 88; }
  if (c.phone) { y += 40; g.font = `700 40px ${F}`; g.fillStyle = '#5A666C'; g.fillText('돌보는 사람 전화', 160, y); y += 64; g.font = `800 84px ${F}`; g.fillStyle = '#1E2A31'; g.fillText(c.phone, 160, y, 760); }
  return cv;
}
async function savePng(c) {
  const cv = contactPng(c), blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
  const file = new File([blob], '연락카드.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) { try { await navigator.share({ files: [file], title: '연락 카드' }); return; } catch {} }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '연락카드.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function round(g, x, y, w, hh, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function wrap(g, t, max) { const out = []; let line = ''; for (const word of t.split(' ')) { const tryL = line ? line + ' ' + word : word; if (g.measureText(tryL).width > max && line) { out.push(line); line = word; } else line = tryL; } if (line) out.push(line); return out; }
