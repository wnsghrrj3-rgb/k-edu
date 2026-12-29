// 맞추기 한 장의 공용 틀(골라 사기 설계 11장). 장면은 「맞출 수 있는 것」 표만 내놓고, 그리는 일은 여기서 한다.
//   어른이 한 장에서 오늘의 것을 차린다 → 「이대로 시작」. 맞춘 것은 모두 주소에 담긴다(주소가 곧 맞춘 값이다).
//   기기에 적는 것은 「이 기기에 간직하기」를 누를 때뿐이다. 주소도 그림도 밖으로 보내지 않는다(큐알은 js/qr.js 가 여기서 그린다).
// 쓰는 곳: scenes/bus/set/(표 하나로 화면 전체) · scenes/store/setup.js 와 set/(들고 가는 값 · 간직하기 · 주소 복사를 같이 쓴다. 물건 그림 격자는 그 장면의 것이다)
//
//   createSetup({ title, where, scene, q, S, params, read, hero, side, rows, folds, sum, keep })
//     S        맞춘 값(이 틀이 그 자리에서 고친다)            params(S) → URLSearchParams      read(URLSearchParams) → 맞춘 값(간직한 것을 다시 읽을 때)
//     hero     { title, draw(box, S), name(S), say(S) }      맨 위 왼쪽 카드: 지금 맞춘 것을 그림과 한 줄로
//     side     맨 위 오른쪽 카드에 놓는 줄들                rows  그 아래에 놓는 줄들             folds  접어 둔 판들 [{ id, title, lead, label(S), rows }]
//     줄 하나  { k, name, kind, … }
//        kind 'seg'   opts [[값, 이름]…] · what(S) 그 줄의 뜻 한 줄(접어 둔 판에서)
//        kind 'pick'  opts [{ v, name, img }…]  그림을 눌러 고른다
//        kind 'num'   min · max · unit         − / + 와 숫자 칸
//        kind 'text'  max · hint               이름 칸(열 글자 안팎)
//     값은 줄의 get(S) / set(S, v) 로 읽고 쓴다(없으면 S[k])
//     stairs   계단 셋의 표(js/stairs.js). 주면 맨 위에 한 줄 「계단 쉬움 / 보통 / 스스로」가 생긴다. 누르면 그 계단의 값이 아래 줄들에 같이 놓이고(그 뒤에 하나씩 고쳐도 된다), 주소에 ?step= 이 붙는다
import { qrDraw } from './qr.js?v=1';
import { stairOf, withStair, stairParams, stairSwap, stairMatch, stairRow, STAIR_NAME } from './stairs.js?v=1';

export const KEEP = ['from', 'with', 'sense', 'q', 'mute'];      // 온 곳(일과표 · 선생님 · 가정)과 확인할 때 붙이는 값은 맞춰도 그대로 들고 간다
export function carry(q, p = new URLSearchParams(), keep = KEEP) { for (const k of keep) if (q.has(k)) p.set(k, q.get(k)); return p; }
export const cleanText = (s, max = 10) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);

// 이 기기에 간직하기: 어른이 누를 때만, 이름을 붙여 기기에 적는다(여덟 벌까지). 아이의 이름 · 기록은 담지 않는다. 밖으로 보내지 않는다
export function keptStore(key, max = 8, fallback = '맞춘 것') {
  const load = () => { try { const a = JSON.parse(localStorage.getItem(key)); return Array.isArray(a) ? a.filter((x) => x && typeof x.name === 'string' && typeof x.q === 'string').slice(0, max) : []; } catch (_) { return []; } };
  const keep = (name, qs) => { const n = String(name || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16) || fallback, out = [{ name: n, q: String(qs) }, ...load().filter((x) => x.name !== n)].slice(0, max); try { localStorage.setItem(key, JSON.stringify(out)); return out; } catch (_) { return null; } };
  const drop = (name) => { const out = load().filter((x) => x.name !== name); try { if (out.length) localStorage.setItem(key, JSON.stringify(out)); else localStorage.removeItem(key); } catch (_) { /* 못 적는 기기 */ } return out; };
  return { load, keep, drop };
}
// 주소 복사: 막힌 곳에서는 옛 길로. 그것도 안 되면 false
export async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (_) { /* 아래 길로 */ }
  const ta = Object.assign(document.createElement('textarea'), { value: t }); ta.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0'; document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (_) { ok = false; } ta.remove(); return ok;
}

const CSS = `
:root { --bg: #F7F5F0; --ink: #1F2A30; --key: #2F7F86; --line: rgba(31, 42, 48, 0.16); }
* { box-sizing: border-box; }
html, body { margin: 0; min-height: 100%; background: var(--bg); color: var(--ink); font-family: system-ui, 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif; -webkit-tap-highlight-color: transparent; }
button, input { font: inherit; color: inherit; } button { cursor: pointer; }
button:focus-visible, input:focus-visible, a:focus-visible { outline: 3px solid #f2c14e; outline-offset: 2px; }
.su-page { min-height: 100vh; min-height: 100dvh; display: flex; flex-direction: column; gap: clamp(8px, 1.5vh, 16px); padding: max(8px, env(safe-area-inset-top)) 20px 0; }
.su-page header { display: flex; align-items: center; gap: 16px; min-height: 40px; }
.su-page header .up { padding: 8px 14px 8px 10px; border-radius: 999px; border: 1px solid var(--line); background: #fff; font-size: clamp(15px, 1.8vh, 19px); font-weight: 700; text-decoration: none; color: var(--ink); }
.su-page header h1 { margin: 0; font-size: clamp(20px, 2.9vh, 28px); letter-spacing: -0.02em; }
.su-page header .where { font-size: clamp(15px, 1.8vh, 19px); color: rgba(31, 42, 48, 0.7); font-weight: 600; }
.su-page header .st-row { margin-left: auto; flex-wrap: nowrap; } .su-page header .st-row .say { display: none; }
@media (max-width: 760px) { .su-page header { flex-wrap: wrap; } .su-page header .st-row { margin-left: 0; } }
.su-card { background: #fff; border-radius: 18px; border: 1px solid rgba(31, 42, 48, 0.1); padding: clamp(10px, 1.6vh, 16px) clamp(12px, 1.4vw, 18px); min-width: 0; }
.su-card h2, .su-rows h2 { margin: 0 0 8px; font-size: clamp(14.5px, 1.7vh, 18px); font-weight: 800; color: rgba(31, 42, 48, 0.72); }
.su-top { display: grid; grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr); gap: 12px; flex: 1 1 auto; min-height: 0; }
.su-hero { display: flex; flex-direction: column; min-height: 0; }
.su-hero .pic { flex: 1 1 auto; min-height: 0; display: flex; align-items: center; justify-content: center; }
.su-hero .name { margin-top: 8px; font-size: clamp(22px, 3.4vh, 32px); line-height: 1.2; font-weight: 800; letter-spacing: -0.02em; word-break: keep-all; }
.su-hero .say { margin-top: 4px; font-size: clamp(15px, 2.1vh, 19px); color: rgba(31, 42, 48, 0.78); word-break: keep-all; }
.su-side { display: flex; flex-direction: column; gap: clamp(8px, 1.6vh, 16px); justify-content: center; }
.su-rows { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; flex: 0 0 auto; }
.su-f { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.su-rows .su-f { padding: 4px 6px 4px 12px; border-radius: 14px; background: rgba(255, 255, 255, 0.55); border: 1px solid rgba(31, 42, 48, 0.12); flex-wrap: nowrap; }
.su-f > .lab { flex: 0 0 auto; min-width: 4.6em; font-size: clamp(15px, 1.9vh, 19px); font-weight: 700; }
.su-rows .su-f > .lab { min-width: 0; }
.su-f input[type="text"] { width: 8.4em; min-height: clamp(44px, 5.6vh, 58px); padding: 6px 12px; border-radius: 12px; border: 1px solid rgba(31, 42, 48, 0.3); background: #fff; font-size: clamp(16px, 2vh, 20px); font-weight: 700; }
.su-seg { display: flex; border-radius: 12px; overflow: hidden; border: 1px solid rgba(31, 42, 48, 0.24); background: #fff; }
.su-seg button { min-height: clamp(44px, 5.4vh, 58px); padding: 4px 14px; border: 0; border-left: 1px solid var(--line); background: #fff; font-size: clamp(15px, 1.8vh, 19px); font-weight: 600; word-break: keep-all; }
.su-seg button:first-child { border-left: 0; }
.su-seg button[aria-pressed="true"] { background: var(--ink); color: #fff; }
.su-num { display: flex; align-items: center; gap: 8px; }
.su-num button { width: clamp(48px, 6vh, 60px); min-height: clamp(48px, 6vh, 60px); border-radius: 14px; border: 1px solid rgba(31, 42, 48, 0.28); background: #fff; font-size: 26px; font-weight: 800; line-height: 1; }
.su-num input { width: 3.4em; min-height: clamp(48px, 6vh, 60px); padding: 4px 6px; border-radius: 14px; border: 1px solid rgba(31, 42, 48, 0.3); background: #fff; font-size: clamp(22px, 3vh, 28px); font-weight: 800; text-align: center; -moz-appearance: textfield; }
.su-num input::-webkit-outer-spin-button, .su-num input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.su-num .unit { font-size: clamp(16px, 2vh, 20px); font-weight: 700; }
.su-pick { display: flex; gap: 10px; flex-wrap: wrap; }
.su-pick button { width: clamp(84px, 8.6vw, 132px); padding: 5px 5px 6px; border-radius: 14px; border: 1px solid var(--line); background: #fff; display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: clamp(15px, 1.9vh, 18px); font-weight: 700; }
.su-pick img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 10px; display: block; background: #dfe5e8; }
.su-pick button[aria-pressed="true"] { border-color: var(--key); background: rgba(47, 127, 134, 0.08); color: var(--key); font-weight: 800; box-shadow: 0 0 0 3px var(--key); }
.su-folds { margin-left: auto; display: flex; gap: 10px; }
.su-fold { min-height: clamp(44px, 5.4vh, 58px); padding: 6px 16px; border-radius: 12px; border: 1px solid var(--line); background: #fff; font-size: clamp(15px, 1.8vh, 19px); font-weight: 700; white-space: nowrap; }
.su-bar { position: sticky; bottom: 0; z-index: 4; margin: 0 -20px; padding: 8px 20px max(8px, env(safe-area-inset-bottom)); background: var(--bg); border-top: 1px solid rgba(31, 42, 48, 0.1); display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.su-bar .go { min-height: clamp(52px, 7.4vh, 68px); padding: 8px clamp(28px, 4vw, 64px); border-radius: 18px; border: 0; background: var(--key); color: #fff; font-size: clamp(18px, 2.6vh, 23px); font-weight: 800; box-shadow: 0 6px 18px rgba(47, 127, 134, 0.35); }
.su-bar .soft { min-height: clamp(48px, 6vh, 62px); padding: 6px 16px; border-radius: 14px; border: 1px solid var(--line); background: #fff; font-size: clamp(15.5px, 1.9vh, 20px); font-weight: 700; }
.su-bar .kept { margin-left: auto; } .su-bar .kept[hidden] { display: none; }
#su-toast { position: fixed; z-index: 9; left: 50%; top: 10px; transform: translateX(-50%); padding: 9px 18px; border-radius: 10px; background: #FFF1C2; border: 1px solid #E5C766; color: var(--ink); font-size: 16px; font-weight: 700; box-shadow: 0 6px 18px rgba(31, 42, 48, 0.18); opacity: 0; pointer-events: none; transition: opacity 0.25s ease; }
#su-toast.on { opacity: 1; }
.su-veil { position: fixed; inset: 0; z-index: 8; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(31, 42, 48, 0.4); }
.su-veil[hidden] { display: none; }
.su-sheet { width: min(440px, 100%); max-height: 100%; overflow: auto; padding: 20px 22px; border-radius: 22px; background: #fff; box-shadow: 0 20px 60px rgba(31, 42, 48, 0.4); text-align: center; }
.su-sheet.wide { width: min(600px, 100%); }
.su-sheet h3 { margin: 0 0 4px; font-size: 20px; }
.su-sheet p { margin: 4px 0 10px; font-size: 15px; line-height: 1.5; color: rgba(31, 42, 48, 0.78); word-break: keep-all; }
.su-sheet canvas { width: min(264px, 70vw); height: auto; image-rendering: pixelated; border-radius: 8px; }
.su-sheet .sum { margin: 8px 0 12px; padding: 10px 12px; border-radius: 12px; background: #f1f3f2; font-size: 15.5px; line-height: 1.5; font-weight: 600; text-align: left; word-break: keep-all; }
.su-sheet textarea { width: 100%; height: 5.2em; margin-bottom: 8px; padding: 8px; border-radius: 10px; border: 1px solid rgba(31, 42, 48, 0.3); font-size: 13px; } .su-sheet textarea[hidden] { display: none; }
.su-sheet > input { width: 100%; min-height: 48px; padding: 6px 12px; border-radius: 12px; border: 1px solid rgba(31, 42, 48, 0.3); font-size: 17px; font-weight: 600; text-align: center; }
.su-sheet .btns { display: flex; gap: 10px; margin-top: 12px; }
.su-sheet .btns button { flex: 1 1 0; min-height: 50px; border-radius: 14px; border: 1px solid var(--line); background: #fff; font-size: 16px; font-weight: 700; }
.su-sheet .btns .main { background: var(--key); border-color: var(--key); color: #fff; }
.su-x { display: grid; gap: 12px; text-align: left; }
.su-x .rowx { display: grid; grid-template-columns: 6.6em 1fr; gap: 4px 10px; align-items: center; font-size: 16px; font-weight: 700; }
.su-x .su-seg button { flex: 1 1 0; padding: 4px 6px; font-size: 15px; min-height: 46px; }
.su-x .what { grid-column: 2; margin: 0; font-size: 14.5px; font-weight: 500; color: rgba(31, 42, 48, 0.78); line-height: 1.35; }
.su-kept { display: grid; gap: 8px; } .su-kept .one { display: flex; gap: 8px; }
.su-kept .use { flex: 1 1 auto; min-height: 48px; padding: 6px 14px; border-radius: 12px; border: 1px solid var(--line); background: #fff; font-size: 16px; font-weight: 700; text-align: left; }
.su-kept .del { flex: 0 0 auto; min-height: 48px; padding: 6px 12px; border-radius: 12px; border: 1px solid var(--line); background: #fff; font-size: 14px; font-weight: 600; color: rgba(31, 42, 48, 0.75); }
@media (min-width: 761px) and (min-height: 620px) { .su-page { height: 100vh; height: 100dvh; min-height: 0; } .su-bar { position: static; } }
@media (max-width: 1100px) { .su-pick button { width: clamp(72px, 9.6vw, 104px); } .su-f > .lab { min-width: 4.2em; } }
@media (max-width: 760px) { .su-top { grid-template-columns: 1fr; } .su-folds { margin-left: 0; } .su-bar .kept { margin-left: 0; } .su-rows .su-f { flex-wrap: wrap; } }
`;

export function createSetup(o) {
  const el = (tag, props = {}, kids = []) => { const e = Object.assign(document.createElement(tag), props); kids.forEach((k) => e.append(k)); return e; };
  const T = o.stairs || null; let stairN = 0;
  const S = o.S, q = o.q || new URLSearchParams(location.search), store = o.keep ? keptStore(o.keep.key, 8, o.keep.fallback || '맞춘 것') : null, paints = [];
  document.head.append(el('style', { textContent: CSS + (o.css || '') }));
  const get = (f) => (f.get ? f.get(S) : S[f.k]), set = (f, v) => { if (f.set) f.set(S, v); else S[f.k] = v; paint(); };
  const toast = (t) => { const b = document.getElementById('su-toast'); b.textContent = t; b.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => b.classList.remove('on'), 2200); };

  // ── 줄 하나를 그린다
  function field(f, inFold = false) {
    const lab = el('span', { className: 'lab', textContent: f.name, id: 'su-l-' + f.k }); let body;
    if (f.kind === 'seg') { body = el('div', { className: 'su-seg', id: f.k, role: 'group' }); body.setAttribute('aria-labelledby', lab.id);
      for (const [v, name] of f.opts) { const b = el('button', { type: 'button', textContent: name, onclick: () => set(f, v) }); b.dataset.v = String(v); body.append(b); }
      paints.push(() => [...body.children].forEach((b) => b.setAttribute('aria-pressed', String(String(get(f)) === b.dataset.v)))); }
    else if (f.kind === 'pick') { body = el('div', { className: 'su-pick', id: f.k, role: 'group' }); body.setAttribute('aria-labelledby', lab.id);
      for (const p of f.opts) { const b = el('button', { type: 'button', onclick: () => set(f, p.v) }, [el('img', { src: p.img, alt: '' }), el('span', { textContent: p.name })]); b.dataset.v = String(p.v); body.append(b); }
      paints.push(() => [...body.children].forEach((b) => b.setAttribute('aria-pressed', String(String(get(f)) === b.dataset.v)))); }
    else if (f.kind === 'num') { const inp = el('input', { type: 'number', id: f.k, min: f.min, max: f.max, inputMode: 'numeric', enterKeyHint: 'done' }); inp.setAttribute('aria-labelledby', lab.id);
      const fit = (v) => Math.max(f.min, Math.min(f.max, Math.round(+v) || f.min)), by = (d) => set(f, fit(get(f) + d));
      const less = el('button', { type: 'button', textContent: '−', ariaLabel: `${f.name} 하나 내리기`, onclick: () => by(-1) }), more = el('button', { type: 'button', textContent: '+', ariaLabel: `${f.name} 하나 올리기`, onclick: () => by(1) }); less.dataset.d = '-1'; more.dataset.d = '1';
      inp.oninput = () => { if (inp.value !== '' && +inp.value >= f.min && +inp.value <= f.max) { if (f.set) f.set(S, fit(inp.value)); else S[f.k] = fit(inp.value); paint(inp); } }; inp.onblur = () => { inp.value = String(get(f)); }; inp.onkeydown = (e) => { if (e.key === 'Enter') inp.blur(); }; inp.onfocus = () => inp.select();
      body = el('div', { className: 'su-num' }, [less, inp, ...(f.unit ? [el('span', { className: 'unit', textContent: f.unit })] : []), more]);
      paints.push((skip) => { if (skip !== inp) inp.value = String(get(f)); }); }
    else { const inp = el('input', { type: 'text', id: f.k, maxLength: f.max || 10, autocomplete: 'off', spellcheck: false, enterKeyHint: 'done', placeholder: f.hint || '' }); inp.setAttribute('aria-labelledby', lab.id);
      inp.oninput = () => { if (f.set) f.set(S, inp.value); else S[f.k] = inp.value; paint(inp); }; inp.onblur = () => { inp.value = String(get(f)); }; inp.onkeydown = (e) => { if (e.key === 'Enter') inp.blur(); };
      body = inp; paints.push((skip) => { if (skip !== inp) inp.value = String(get(f)); }); }
    if (inFold) { const w = el('p', { className: 'what' }); if (f.what) paints.push(() => { w.textContent = f.what(S) || ''; }); return el('div', { className: 'rowx' }, [lab, body, w]); }
    return el('div', { className: 'su-f' }, [lab, body]);
  }

  // ── 화면
  const heroPic = el('div', { className: 'pic' }), heroName = el('div', { className: 'name' }), heroSay = el('div', { className: 'say', ariaLive: 'polite' });
  const up = el('a', { className: 'up', href: o.scene + (carry(q).toString() ? '?' + carry(q).toString() : ''), textContent: '‹ 돌아가기' });
  up.onclick = (e) => { let same = false; try { same = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (_) { same = false; } if (same && history.length > 1) { e.preventDefault(); history.back(); } };
  const veils = [], veil = (id, title, lead, kids, wide = false) => { const v = el('div', { className: 'su-veil', id, hidden: true }, [el('div', { className: 'su-sheet' + (wide ? ' wide' : ''), role: 'dialog', ariaModal: 'true' }, [el('h3', { textContent: title }), el('p', { textContent: lead }), ...kids])]); veils.push(v);
    v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('[data-close]')) v.hidden = true; }); return v; };
  const closeBtn = (main = true) => { const b = el('button', { type: 'button', className: main ? 'main' : '', textContent: '닫기' }); b.dataset.close = '1'; return b; };
  const folds = (o.folds || []).map((fd) => { const btn = el('button', { type: 'button', className: 'su-fold', id: fd.id, ariaHasPopup: 'dialog' }), v = veil(fd.id + 'veil', fd.title, fd.lead, [el('div', { className: 'su-x' }, fd.rows.map((f) => field(f, true))), el('div', { className: 'btns' }, [closeBtn()])], true);
    btn.onclick = () => { v.hidden = false; }; paints.push(() => { btn.textContent = fd.label(S); }); return btn; });
  const go = el('button', { type: 'button', className: 'go', id: 'go', textContent: '이대로 시작' }), copyB = el('button', { type: 'button', className: 'soft', id: 'copy', textContent: '주소 복사' }), qrB = el('button', { type: 'button', className: 'soft', id: 'qr', textContent: '아이 태블릿에서 열기' }), keepB = el('button', { type: 'button', className: 'soft', id: 'keep', textContent: '이 기기에 간직하기' }), keptB = el('button', { type: 'button', className: 'soft', id: 'keptbtn', ariaHasPopup: 'dialog' }), keptBox = el('div', { className: 'kept', id: 'kept', hidden: true }, [keptB]);
  const more = (o.more || []).map((m) => el('button', { type: 'button', className: 'soft', id: m.id, textContent: m.name, onclick: () => m.go(address()) }));
  // 계단 셋: 누르면 그 계단의 값으로 맞춘 값을 다시 읽는다(계단이 정하는 열쇠만 바뀐다. 번호 · 이름 같은 것은 그대로)
  const paramsNow = () => stairParams(o.params(S), stairN, T);
  const useParams = (p) => { stairN = T ? stairOf(p) : 0; if (T) withStair(p, T); Object.assign(S, o.read(p)); };
  if (T) stairN = stairOf(q) || stairMatch(o.params(S), T);
  const stairs = T ? stairRow({ id: 'stairs', say: false, now: () => stairN, pick: (n) => { useParams(stairSwap(o.params(S), n, T)); paint(); } }) : null;
  const page = el('div', { className: 'su-page' }, [
    el('header', {}, [up, el('h1', { textContent: o.title }), el('span', { className: 'where', textContent: o.where }), ...(stairs ? [stairs] : [])]),
    el('section', { className: 'su-top' }, [el('div', { className: 'su-card su-hero' }, [el('h2', { textContent: o.hero.title }), heroPic, heroName, heroSay]), el('div', { className: 'su-card su-side' }, (o.side || []).map((f) => field(f)))]),
    el('section', { className: 'su-rows' }, [...(o.rows || []).map((f) => field(f)), el('div', { className: 'su-folds' }, folds)]),
    el('section', { className: 'su-bar' }, [go, copyB, qrB, ...more, ...(store ? [keepB, keptBox] : [])]),
  ]);
  const qrcv = el('canvas', { id: 'qrcv', width: 264, height: 264, ariaLabel: '큐알' }), qrsum = el('div', { className: 'sum', id: 'qrsum' }), qraddr = el('textarea', { id: 'qraddr', readOnly: true, hidden: true, ariaLabel: '주소' }), qrcopy = el('button', { type: 'button', id: 'qrcopy', textContent: '주소 복사' });
  const qrveil = veil('qrveil', '아이 태블릿에서 열기', '카메라로 비추면 같은 값으로 열립니다.', [qrcv, qrsum, qraddr, el('div', { className: 'btns' }, [qrcopy, closeBtn()])]);
  const keepname = el('input', { id: 'keepname', type: 'text', maxLength: 16, autocomplete: 'off', spellcheck: false, ariaLabel: '이름' }), keepok = el('button', { type: 'button', className: 'main', id: 'keepok', textContent: '간직하기' });
  const keepveil = veil('keepveil', '이 기기에 간직하기', '지금 맞춘 것에 이름을 붙여 이 기기에만 적어 둡니다. 여덟 벌까지 둘 수 있습니다.', [keepname, el('div', { className: 'btns' }, [closeBtn(false), keepok])]);
  const keptlist = el('div', { className: 'su-kept', id: 'keptlist' }), keptveil = veil('keptveil', '간직한 것', '이름을 누르면 그때 맞춘 값으로 바뀝니다.', [keptlist, el('div', { className: 'btns' }, [closeBtn()])]);
  (o.host || document.body).append(page, el('div', { id: 'su-toast', role: 'status' }), ...veils);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') veils.forEach((v) => { v.hidden = true; }); });

  // ── 그리기: 값이 바뀔 때마다 맨 위 카드와 모든 줄을 다시 맞춘다
  function paint(skip = null) { if (stairs) stairs.paint(); o.hero.draw(heroPic, S); heroName.textContent = o.hero.name(S); heroSay.textContent = o.hero.say(S); paints.forEach((fn) => fn(skip)); if (o.onPaint) o.onPaint(S); }

  // ── 시작 · 주소 · 큐알 · 간직하기
  const address = (from = false) => { const p = paramsNow(); p.set('mode', 'child'); carry(q, p); if (from) p.set('from', 'set'); else if (p.get('from') === 'set') p.delete('from'); const u = new URL(o.scene); u.search = p.toString(); return u.href; };
  go.onclick = () => { location.href = address(true); };      // 여기서 시작한 판은 끝 화면에 이 한 장으로 돌아오는 어른 문이 나온다(복사한 주소 · 큐알에는 넣지 않는다)
  function showQr(raw = false) { const t = address(); let ok = true; try { qrDraw(qrcv, t, { px: 528 }); qrcv.hidden = false; } catch (_) { qrcv.hidden = true; ok = false; }
    qrsum.replaceChildren(...[...(stairN ? [`계단: ${STAIR_NAME[stairN]}`] : []), ...(o.sum ? o.sum(S) : []), ...(ok ? [] : ['주소가 길어 큐알로 그릴 수 없어요. 「주소 복사」를 눌러 주세요.'])].map((x) => el('div', { textContent: x }))); qraddr.hidden = !raw; qraddr.value = raw ? t : ''; qrveil.hidden = false; }
  const copy = async () => { const ok = await copyText(address()); if (ok) toast('주소를 복사했어요'); else { showQr(true); toast('아래 칸의 주소를 길게 눌러 복사해 주세요'); } return ok; };
  copyB.onclick = copy; qrcopy.onclick = copy; qrB.onclick = () => showQr();
  function paintKept() { if (!store) return; const sets = store.load(); keptBox.hidden = !sets.length; keptB.textContent = `간직한 것 ${sets.length}`; keptlist.replaceChildren();
    for (const s of sets) { const use = el('button', { type: 'button', className: 'use', textContent: s.name, onclick: () => { useParams(new URLSearchParams(s.q)); paint(); keptveil.hidden = true; toast(`「${s.name}」로 맞췄어요`); } });
      const del = el('button', { type: 'button', className: 'del', textContent: '지우기', ariaLabel: `${s.name} 지우기`, onclick: () => { store.drop(s.name); paintKept(); if (!store.load().length) keptveil.hidden = true; } }); keptlist.append(el('div', { className: 'one' }, [use, del])); } }
  keptB.onclick = () => { keptveil.hidden = false; };
  keepB.onclick = () => { keepname.value = o.keep.name ? o.keep.name(S) : ''; keepveil.hidden = false; keepname.focus(); keepname.select(); };
  keepok.onclick = () => { const out = store.keep(keepname.value, paramsNow().toString()); keepveil.hidden = true; if (out) { paintKept(); toast('이 기기에 간직했어요'); } else toast('이 기기에는 적을 수 없어요'); };
  keepname.onkeydown = (e) => { if (e.key === 'Enter') keepok.click(); };
  paint(); paintKept();
  return { paint, toast, address, S, get stair() { return stairN; } };
}
