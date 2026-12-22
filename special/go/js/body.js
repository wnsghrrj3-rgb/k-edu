// 아파요 → 몸 그림(설계 4.3) · 병원에 보여 주기(4.5).
// 몸 일곱 곳을 그림에서 짚거나 곁의 이름 단추를 누르면 아이 목소리로 「배가 아파요.」. 짚은 곳은 그날 것만(남겨요일 때만 폰에).
import { BODY, CARD } from './data.js';
import { h, esc, artOf } from './ui.js';
import { voice } from './voice.js';
import { store } from './store.js';
import { careEl } from './talk.js';
import { go } from './app.js';

const T = (window.__go = window.__go || {});
// 그림이 아직 없을 때의 몸(단순한 선 그림). 곳마다 짚는 자리를 넉넉히 둔다
const FIG = `<svg class="fig" viewBox="0 0 200 360" role="img" aria-label="몸 그림">
  <g data-part="arm"><path class="sk" d="M60 112 L30 210 Q28 222 40 222 L50 220 L74 128 Z M140 112 L170 210 Q172 222 160 222 L150 220 L126 128 Z"/><rect class="hit" x="18" y="108" width="48" height="122"/><rect class="hit" x="134" y="108" width="48" height="122"/></g>
  <g data-part="leg"><path class="sk" d="M70 206 h28 v128 q0 10 -10 10 h-12 q-8 0 -8 -10 Z M102 206 h28 v128 q0 10 -8 10 h-12 q-10 0 -10 -10 Z"/><rect class="hit" x="62" y="214" width="76" height="140"/></g>
  <g data-part="tummy"><path class="sk" d="M66 104 h68 q8 0 8 10 v92 q0 8 -8 8 h-68 q-8 0 -8 -8 v-92 q0 -10 8 -10 Z"/><rect class="hit" x="58" y="132" width="84" height="84"/></g>
  <g data-part="neck"><rect class="sk" x="88" y="82" width="24" height="26" rx="6"/><rect class="hit" x="70" y="84" width="60" height="28"/></g>
  <g data-part="head"><circle class="sk" cx="100" cy="50" r="34"/><rect class="hit" x="70" y="10" width="60" height="38"/></g>
  <g data-part="ear"><ellipse class="sk" cx="64" cy="54" rx="7" ry="11"/><ellipse class="sk" cx="136" cy="54" rx="7" ry="11"/><rect class="hit" x="44" y="34" width="28" height="40"/><rect class="hit" x="128" y="34" width="28" height="40"/></g>
  <g data-part="mouth"><path class="sk mouth" d="M88 62 q12 12 24 0"/><circle class="eye" cx="88" cy="44" r="3.4"/><circle class="eye" cx="112" cy="44" r="3.4"/><rect class="hit" x="78" y="52" width="44" height="28"/></g>
</svg>`;
// 몸 그림(cards 의 body)이 있을 때: 그 그림 위에 짚는 자리 일곱을 얹는다. 자리는 그림(512×512)에서 실제로 잰 값이다(PIC).
// 그림을 다시 찍으면 tools/p3.mjs 가 자리마다 가운데와 가장자리 두 점을 눌러 맞는지 본다. 뒤에 그린 것이 위에 온다(머리 < 귀 < 입)
export const PIC_BOX = [128, 0, 256, 512];
export const PIC = [
  ['arm', [[0, 0, 1, 1], [0, 0, 1, 1]]],
  ['leg', [[0, 0, 1, 1]]],
  ['tummy', [[0, 0, 1, 1]]],
  ['neck', [[0, 0, 1, 1]]],
  ['head', [[0, 0, 1, 1]]],
  ['ear', [[0, 0, 1, 1], [0, 0, 1, 1]]],
  ['mouth', [[0, 0, 1, 1]]],
];
const picFig = (src) => `<svg class="fig pic" viewBox="${PIC_BOX.join(' ')}" role="img" aria-label="몸 그림"><image href="${src}" x="0" y="0" width="512" height="512"/>${PIC.map(([k, rs]) => `<g data-part="${k}">${rs.map(([x, y, w, hh]) => `<rect class="hit" x="${x}" y="${y}" width="${w}" height="${hh}" rx="12"/>`).join('')}</g>`).join('')}</svg>`;
const CSS = `
.fig.pic g.on .hit { fill: rgba(46,148,87,0.30); stroke: #2E9457; stroke-width: 4; }
.body-scr .care-zone { flex: 0 0 auto; height: calc(100dvh / 3 + 2px - var(--safe-t)); padding: 12px 16px 8px; display: flex; flex-direction: column; justify-content: flex-end; gap: 8px; }
.body-scr .pane { flex: 1 1 auto; min-height: 0; display: grid; grid-template-columns: minmax(84px, 1fr) minmax(120px, 1.5fr) minmax(84px, 1fr); gap: 8px; padding: 0 10px; align-items: stretch; }
.body-scr .col { display: flex; flex-direction: column; gap: 8px; justify-content: center; }
.body-scr .col button { min-height: 64px; flex: 0 1 76px; border-radius: 16px; background: var(--paper); border: 1px solid var(--line); font-weight: 800; font-size: 19px; box-shadow: 0 2px 6px rgba(30,42,49,0.06); }
.body-scr .col button[aria-pressed="true"] { background: #2E9457; color: #fff; border-color: #2E9457; }
.body-scr .mid { display: flex; align-items: center; justify-content: center; min-height: 0; }
.body-scr .fig { width: 100%; height: 100%; max-height: 100%; }
.fig .sk { fill: #FFF6EA; stroke: #1E2A31; stroke-width: 3; stroke-linejoin: round; }
.fig .mouth { fill: none; }
.fig .eye { fill: #1E2A31; }
.fig .hit { fill: transparent; cursor: pointer; }
.fig g.on .sk:not(.mouth) { fill: #7CC79A; }
.fig g.on .mouth { stroke: #2E9457; stroke-width: 5; }
.body-scr .foot { flex: 0 0 auto; padding: 10px 12px 10px; }
.doc { padding: 20px 18px 28px; }
.doc .big { font-size: clamp(30px, 8.6vw, 54px); font-weight: 800; line-height: 1.3; letter-spacing: -0.03em; word-break: keep-all; margin: 10px 0 0; }
.doc .more { font-size: clamp(22px, 6vw, 34px); font-weight: 700; line-height: 1.4; margin: 14px 0 0; color: var(--soft); word-break: keep-all; }
.doc .none { font-size: 26px; font-weight: 700; margin-top: 24px; }
@media (orientation: landscape) and (max-height: 560px) {
  .body-scr { flex-direction: row; }
  .body-scr .care-zone { height: auto; width: 38%; padding: 50px 12px 12px; justify-content: flex-start; }
  .body-scr .pane { padding: 8px 6px; }
  .body-scr .foot { position: absolute; left: 12px; bottom: 8px; width: calc(38% - 24px); padding: 0; }
}`;
let styled = false;
const ampm = (t) => { const d = new Date(t); let hh = d.getHours(), m = d.getMinutes(); if (m >= 45) { hh = (hh + 1) % 24; m = 0; } const half = m >= 15 ? ' 반' : ''; return `${hh < 12 ? '오전' : '오후'} ${hh % 12 || 12}시${half}쯤`; };
export const painLine = (p) => `오늘 ${ampm(p.t)}, ${BODY.find((b) => b.key === p.key)?.mark} 짚었어요.`;

export function screen(name) {
  if (!styled) { document.head.append(h(`<style>${CSS}</style>`)); styled = true; }
  return name === 'doctor' ? doctor() : body();
}

function body() {
  let el, chosen = null;
  const hurt = CARD.hurt;
  function render() {
    el.classList.add('body-scr'); el.innerHTML = '';
    const zone = h('<div class="care-zone"><div class="name" style="font-size:15px;font-weight:800;color:var(--soft);margin-bottom:auto">어디가 아파요?</div></div>'); el.append(zone);
    if (store.get().care) zone.append(careEl(hurt, { line: chosen ? `${BODY.find((b) => b.key === chosen).mark} 짚었어요. 병원에서는 아래 「병원에 보여 주기」를 눌러 보여 주세요.` : hurt.care, doors: false }));
    const pane = h('<div class="pane"><div class="col l"></div><div class="mid"></div><div class="col r"></div></div>'); el.append(pane);
    BODY.forEach((b, i) => { const bt = h(`<button data-part="${b.key}" aria-pressed="${chosen === b.key}">${esc(b.w)}</button>`); bt.onclick = (e) => { voice.mark(e.timeStamp); pick(b.key); }; pane.querySelector(i < 4 ? '.l' : '.r').append(bt); });
    const art = artOf('body');
    const fig = h(art ? picFig(art) : FIG); pane.querySelector('.mid').append(fig);
    fig.querySelectorAll('g[data-part]').forEach((g) => { g.classList.toggle('on', g.dataset.part === chosen); g.addEventListener('click', (e) => { voice.mark(e.timeStamp); pick(g.dataset.part); }); });
    const foot = h('<div class="foot"><button class="btn wide" data-doc>병원에 보여 주기</button></div>'); el.append(foot);
    foot.querySelector('[data-doc]').onclick = () => go('doctor');
  }
  function pick(key) { const b = BODY.find((x) => x.key === key); voice.say(b.say, 'child'); chosen = key; store.addPain(key); T.pain = key; render(); }
  return { mount(e) { el = e; render(); }, state: () => ({ part: chosen, careText: el.querySelector('.care p')?.textContent || '' }) };
}

function doctor() {
  let el;
  return {
    mount(e) {
      el = e; el.classList.add('scroll');
      const ps = [...new Map(store.pains().slice().reverse().map((p) => [painLine(p), p])).values()];
      const w = h('<div class="wrap doc"></div>'); el.append(w);
      w.append(h('<button class="btn ghost" data-back>‹ 몸 그림으로</button>'));
      if (ps.length) { w.append(h(`<p class="big">${esc(painLine(ps[0]))}</p>`)); for (const p of ps.slice(1, 6)) w.append(h(`<p class="more">${esc(painLine(p))}</p>`)); }
      else w.append(h('<p class="none">오늘 짚은 곳이 없어요.</p>'));
      w.append(h(`<p class="small-note" style="margin-top:22px">진료실에서 이 화면을 보여 주세요. ${store.keep() ? '오늘 것만 이 폰에 있고, 내일은 사라져요.' : '「남기지 않아요」라서 창을 닫으면 사라져요.'}</p>`));
      w.querySelector('[data-back]').onclick = () => go('body');
    },
    state: () => ({ lines: [...el.querySelectorAll('.big, .more')].map((p) => p.textContent) }),
  };
}
