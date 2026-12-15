// 지금-다음(설계 5장). 큰 카드 둘(세 장까지)이 위아래로. 「다 했어요」를 누르면 「지금」이 접히고 「다음」이 올라와 커진다 + 「다음은 병원.」
// 카드는 하는 것 · 가는 곳 카드(NEXTS). 자주 쓰는 짝은 「남겨요」일 때 고르는 판 맨 위에.
import { NEXTS, NEXT, SAFE, nextSay } from './data.js';
import { h, esc, cardEl, sheet } from './ui.js';
import { voice } from './voice.js';
import { store } from './store.js';
import { go } from './app.js';

const T = (window.__go = window.__go || {});
let plan = [];                  // 지금 펼쳐 둔 차례(이 쪽의 메모리. 남겨요일 때는 차림에 함께)
const CSS = `
.nx { padding: 0 12px; }
.nx .top { flex: 0 0 auto; padding: 14px 4px 8px; }
.nx .top h1 { margin: 0; font-size: 15px; font-weight: 800; color: var(--soft); }
.nx .top p { margin: 4px 0 0; font-size: 14px; color: rgba(30,42,49,0.5); word-break: keep-all; }
.nx .stack { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: 10px; }
.nx .slot { position: relative; flex: 1 1 0; min-height: 0; display: flex; }
.nx .slot.now { flex-grow: 1.35; }
.nx .slot.then { flex-grow: 0.55; }
.nx .slot .card { flex: 1 1 auto; width: 100%; }
.nx .slot .card .w { --max: 60px; }
.nx .slot.then .card .w { --max: 30px; }
.nx .tag { position: absolute; z-index: 2; left: 10px; top: 8px; padding: 3px 10px; border-radius: 10px; background: rgba(30,42,49,0.75); color: #fff; font-size: 14px; font-weight: 800; pointer-events: none; }
.nx .slot.now .tag { background: #2F7F86; font-size: 16px; }
.nx .card.art .pic { object-fit: cover; padding: 0; }
.nx .acts { flex: 0 0 auto; display: grid; grid-template-columns: 1.6fr 1fr; gap: 8px; padding-top: 10px; }
.nx .safe-mini { flex: 0 0 auto; display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 8px 0 10px; }
.nx .safe-mini button { min-height: 64px; border-radius: 14px; background: #fff; border: 2px solid #E6B8B3; color: #B0362B; font-weight: 800; font-size: 16px; }
.nx .empty { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: flex-end; gap: 12px; padding-bottom: 8px; }
.nx .empty p { font-size: 18px; line-height: 1.5; color: var(--soft); word-break: keep-all; margin: 0 4px auto; padding-top: 30%; }
.nx .fold { animation: fold 0.45s ease-in forwards; }
.nx .lift { animation: lift 0.45s ease-out; }
@keyframes fold { to { transform: translateY(-30%) scale(0.85); opacity: 0; } }
@keyframes lift { from { transform: translateY(40%) scale(0.85); } to { transform: none; } }
.pickset h4 { margin: 14px 4px 8px; font-size: 15px; color: var(--soft); }
.pickset .recent { display: grid; gap: 8px; }
.pickset .recent button { min-height: 64px; border-radius: 14px; background: #fff; border: 1px solid var(--line); font-weight: 800; font-size: 17px; text-align: left; padding: 0 14px; }
.pickset .pick .card { height: 92px; }
@media (orientation: landscape) and (max-height: 560px) {
  .nx { display: grid !important; grid-template-columns: 1fr 230px; grid-template-rows: auto 1fr auto; column-gap: 10px; }
  .nx .top { grid-column: 1 / -1; padding: 6px 4px 4px; } .nx .top p { display: none; }
  .nx .stack { flex-direction: row; grid-row: 2 / 4; padding-bottom: 8px; }
  .nx .acts { grid-column: 2; grid-row: 2; grid-template-columns: 1fr; align-content: end; padding: 0; }
  .nx .safe-mini { grid-column: 2; grid-row: 3; }
  .nx .empty { grid-column: 1 / -1; } .nx .empty p { padding-top: 0; }
}`;
let styled = false;

export function screen() {
  if (!styled) { document.head.append(h(`<style>${CSS}</style>`)); styled = true; }
  let el;
  if (!plan.length && store.keep() && store.get().plan?.length) plan = [...store.get().plan];
  const keepPlan = () => { if (store.keep()) store.set({ plan }); };
  function render(anim) {
    el.classList.add('nx'); el.innerHTML = '';
    el.append(h(`<div class="top"><h1>지금-다음</h1><p>${plan.length ? '「다음」에 아이가 좋아하는 것이 오면 더 잘 넘어가요' : ''}</p></div>`));
    if (!plan.length) {
      const e = h(`<div class="empty"><p>지금 하는 것과 다음에 올 것을 골라 주세요. 세 장까지 돼요.</p><button class="btn wide" data-pick>지금 · 다음 고르기</button></div>`);
      e.querySelector('[data-pick]').onclick = () => pickFlow(); el.append(e);
    } else {
      const stack = h('<div class="stack"></div>');
      plan.slice(0, 3).forEach((k, i) => {
        const c = NEXT[k]; const cls = ['now', 'next', 'then'][i];
        const slot = h(`<div class="slot ${cls}"><span class="tag">${['지금', '다음', '그다음'][i]}</span></div>`);
        const card = cardEl({ ...c, g: 'next' }, `aria-label="${['지금', '다음', '그다음'][i]} ${esc(c.w)}"`);
        card.onclick = (ev) => { voice.mark(ev.timeStamp); voice.say(c.w + '.', 'guide'); };
        if (anim && i === 0) slot.classList.add('lift');
        slot.append(card); stack.append(slot);
      });
      el.append(stack);
      const acts = h('<div class="acts"><button class="btn" data-done>다 했어요</button><button class="btn ghost" data-pick>바꾸기</button></div>');
      acts.querySelector('[data-done]').onclick = done; acts.querySelector('[data-pick]').onclick = () => pickFlow();
      el.append(acts);
    }
    const sm = h(`<div class="safe-mini" aria-label="안전">${SAFE.map((s) => `<button data-safe="${s.key}">${esc(s.w)}</button>`).join('')}</div>`);
    sm.querySelectorAll('[data-safe]').forEach((b) => (b.onclick = (ev) => { voice.mark(ev.timeStamp); go('safe', b.dataset.safe); }));
    el.append(sm);
  }
  function done() {
    const now = el.querySelector('.slot.now');
    if (plan.length <= 1) { plan = []; keepPlan(); render(); voice.say('다 했어요.', 'guide'); return; }
    now?.classList.add('fold');
    const nx = NEXT[plan[1]];
    voice.say(nextSay(nx), 'guide');
    setTimeout(() => { plan = plan.slice(1); keepPlan(); render(true); }, 420);
  }
  // 고르기: 지금 → 다음 → (그다음은 골라도 되고 안 골라도 된다)
  function pickFlow() {
    const chosen = [];
    const step = () => {
      const i = chosen.length, box = h('<div class="pickset"></div>');
      const rec = store.keep() ? (store.get().recent || []).filter((r) => r.every((k) => NEXT[k])) : [];
      if (i === 0 && rec.length) {
        box.append(h('<h4>자주 쓰는 짝</h4>')); const r = h('<div class="recent"></div>');
        for (const p of rec) { const b = h(`<button>${p.map((k) => esc(NEXT[k].w)).join(' → ')}</button>`); b.onclick = () => finish(p); r.append(b); }
        box.append(r); box.append(h('<h4>새로 고르기</h4>'));
      }
      if (i === 2) { const b = h('<button class="btn ghost wide" style="margin-bottom:10px">두 장이면 돼요</button>'); b.onclick = () => finish(chosen); box.append(b); }
      const grid = h('<div class="pick"></div>');
      for (const c of NEXTS) { const b = cardEl({ ...c, g: 'next' }, `aria-label="${esc(c.w)}"`); b.onclick = () => { chosen.push(c.key); if (chosen.length === 3) finish(chosen); else { sheet.close(); step(); } }; grid.append(b); }
      box.append(grid);
      sheet.open(['「지금」 하는 것', '「다음」에 올 것', '「그다음」(골라도 되고 안 골라도 돼요)'][i], box);
    };
    const finish = (p) => {
      plan = [...p]; sheet.close();
      if (store.keep()) { const key = p.join('>'); const recent = [p, ...(store.get().recent || []).filter((r) => r.join('>') !== key)].slice(0, 3); store.set({ recent, plan }); }
      render(); voice.say(`지금은 ${NEXT[p[0]].w}.`, 'guide');
    };
    step();
  }
  return {
    mount(e, arg) { el = e; if (Array.isArray(arg)) plan = arg; render(); voice.preload('next'); voice.preload('safe'); },
    unmount() { sheet.close(); },
    state: () => ({ plan: [...plan] }),
  };
}
export const nextPlan = () => [...plan];
T.setPlan = (p) => { plan = [...p]; };
