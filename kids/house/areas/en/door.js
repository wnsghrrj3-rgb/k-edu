// 영어의 문 안: 1단계의 칸 길. 묶음 열넷이 차례로 놓인 길 하나 — 묶음마다 그림 하나와 칸의 동그라미. 한 화면에 세 묶음.
// 한 칸은 찬 동그라미(또 누를 수 있다), 다음 칸은 통통 뛰고, 아직 못 가는 칸은 흐리다. 길의 끝은 깃발(졸업선). 글자는 없다.
// 옆으로 넓힌 칸은 졸업선을 못 넘었을 때(en-1-more)만 깃발 앞에 나타나고, 다 하면 깃발이 다시 열린다
import { area, start, go, HERE, N, DOOR, F, J, Place, kit, pic, WORDS, say, preload, sfx, doneOf, passed, spec } from './en.js';
const CSS = `.eroad{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.ecell{border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 .55cqw 0 rgba(120,90,40,.24),inset 0 0 0 .45cqw #cfe3f6}.ecell>*{pointer-events:none}
.ecell.did{background:#ffd34d;box-shadow:0 .55cqw 0 #d79a1e,inset 0 0 0 .45cqw #fff}.ecell.did .art{width:62%}.ecell.far{opacity:.38;pointer-events:none;box-shadow:inset 0 0 0 .45cqw #cfe3f6}
.ecell.next{box-shadow:0 0 0 .7cqw #ffc62e,0 0 2.4cqw .9cqw rgba(255,206,60,.8);animation:enext .9s ease-in-out infinite;z-index:830}@keyframes enext{35%{translate:0 -1.5cqw;scale:1.04}60%{translate:0 0;scale:1 .97}}
.ecell .art{width:calc(var(--w)*.62)}.ecell .fj{max-width:70%;max-height:74%}.ecell .fact,.ecell .fwith{scale:.8}
.eunit{pointer-events:none;display:grid;place-items:center;--w:9.6cqw;width:10.4cqw;height:10.4cqw;border-radius:2.2cqw;background:#3f8fd6;box-shadow:0 .5cqw 0 rgba(30,70,120,.4)}.eunit .art{width:7.6cqw}.eunit .fj{max-height:8.4cqw}.eunit.far{opacity:.5}
.eflag{background:none}.eflag svg{width:100%;height:100%;overflow:visible}.eflag.far{opacity:.45;pointer-events:none}.eflag.next{animation:enext .9s ease-in-out infinite}.eflag.glow{box-shadow:none!important}
.earrow{border-radius:50%;background:rgba(255,255,255,.94);box-shadow:0 .5cqw 0 rgba(0,0,0,.12);display:grid;place-items:center}.earrow svg{width:56%}.earrow.next{animation:enext .9s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.ecell.next,.eflag.next,.earrow.next{animation:none}}`;
const FLAG = (on) => `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M34 112V12" stroke="#9a6238" stroke-width="9" stroke-linecap="round"/><path d="M36 14q22-12 40 0t38 0v46q-20 12-38 0t-40 0z" fill="${on ? '#ef6f5a' : '#f0a99c'}" stroke="#c9523f" stroke-width="4" stroke-linejoin="round"/><path d="M75 22l5 10 11 1.600-8 7.800 1.900 11L75 47.200l-9.900 5.200 1.900-11-8-7.800 11-1.600z" fill="#ffd84d"/></svg>`;
const ARROW = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M16 4L7 12l9 8z' : 'M8 4l9 8-9 8z'}" fill="#3f8fd6" stroke="#3f8fd6" stroke-width="2" stroke-linejoin="round"/></svg>`;
const Y = [226, 416, 606], X0 = 424, X1 = 556, GAP = 124, W = 116, wait = (s) => new Promise((r) => setTimeout(r, s * 1000 / J.speed));
const firstOf = (c) => (c.items.song ? 'card.star' : pic(c.items.rounds[0].target)), unitFace = (u) => ({ hello: 'card.dog', move1: 'jo:jump', move2: 'jo:br2', color: 'many:card.red+card.blue', feel: 'jo:laugh' })[u] || WORDS.find((w) => w.unit === u).f;

// 길을 화면들로 나눈다: 묶음(노래 칸은 바로 앞 묶음 줄의 끝에) 셋씩, 맨 끝 줄은 깃발
function pages(cells, more) {
  const R = []; for (const c of cells) { if (c.side) continue; if (c.unit !== 'abc' && (!R.length || R.at(-1).unit !== c.unit)) R.push({ unit: c.unit, cells: [] }); R.at(-1).cells.push(c); }
  if (more) { const s = cells.filter((c) => c.side); R.push({ side: s.slice(0, 7), cells: s.slice(0, 7) }, { side: 1, cells: s.slice(7) }); }
  const P = []; if (!more) { for (let i = 0; i < R.length; i += 3) P.push(R.slice(i, i + 3)); } else { const m = R.slice(0, -2); for (let i = 0; i < m.length; i += 3) P.push(m.slice(i, i + 3)); P.push(R.slice(-2)); }
  const last = P.at(-1); if (last.length < 3) last.push({ flag: true, cells: [] }); else P.push([{ flag: true, cells: [] }]); return P;
}
export const door = () => { const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); return start(main, { onHome: () => go('/kids/') }); };
async function main(t) {
  const L = await area.cells(HERE, N), D = doneOf(), won = passed(), more = !!D[`${HERE}-${N}-more`] && !won, path = L.filter((c) => !c.side || more), next = path.find((c) => !D[c.id]), flagOn = !next, P = pages(L, more);
  let page = Math.max(0, P.findIndex((p) => p.some((r) => (next ? r.cells.includes(next) : r.flag)))); const home = page; if (won) page = P.length - 1;
  Place.show('walk', { weather: 'sunny' }); Place.sleepToys(); preload(['door']); area.header({ area: HERE, head: '', adult: `영어 — 씨앗 단계의 놀이 ${L.filter((c) => !c.side).length}가지. 통통 뛰는 동그라미가 오늘 할 것입니다. 한 것은 또 눌러도 됩니다` });
  const jo = J.place(...kit.DOG.left, t); let first = true; void spec;
  for (;;) {
    F.ui.innerHTML = ''; const B = []; let hot = null; const pane = document.querySelector('#place > *'); pane.querySelectorAll('.eroad').forEach((e) => e.remove());
    const rows = P[page], xy = (r) => (r.side ? (i) => X0 + i * 126 : (i) => X1 + i * GAP);
    pane.insertAdjacentHTML('beforeend', `<svg class="eroad" viewBox="0 0 1280 720" preserveAspectRatio="none" aria-hidden="true">${['#c99a5b', '#f7e3bb'].map((c, k) => `<path d="${rows.map((r, i) => `${i ? 'L' : 'M'}${i ? 400 : page ? 330 : 400} ${Y[i]}H1200${i + 1 < rows.length ? `q50 0 50 48t-50 47H400q-50 0-50 47t50 48` : page + 1 < P.length ? 'H1290' : ''}`).join('')}" fill="none" stroke="${c}" stroke-width="${k ? 34 : 46}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`);
    rows.forEach((r, i) => {
      if (r.flag) { const e = F.mk('button', 'eflag' + (flagOn ? (won ? '' : ' next') : ' far'), 796, Y[i] - 6, FLAG(flagOn)); e.style.width = e.style.height = F.pc(172); e.setAttribute('aria-label', '깃발'); e._x = 796; e._y = Y[i]; e._go = `${HERE}-${N}-grad`; if (flagOn) { B.push(e); if (!won) hot = e; } return; }
      const x = xy(r), open = r.cells.some((c) => D[c.id] || c === next); if (!r.side) { const u = F.mk('div', 'eunit' + (open ? '' : ' far'), X0, Y[i], kit.face(unitFace(r.unit))); u.dataset.unit = r.unit; }
      r.cells.forEach((c, k) => { const did = !!D[c.id], nx = c === next, e = F.mk('button', 'ecell ' + (nx ? 'next' : did ? 'did' : 'far'), x(k), Y[i], kit.face(did && !nx ? 'paw.white' : firstOf(c))); e.style.width = e.style.height = F.pc(W); e.style.setProperty('--w', F.pc(W)); e.dataset.c = c.id; e.setAttribute('aria-label', c.learn); e._x = x(k); e._y = Y[i]; e._go = c.id; if (did || nx) B.push(e); if (nx) hot = e; });
    });
    const arrow = (d, x) => { const e = F.mk('button', 'earrow' + (!hot && Math.sign(home - page) === d ? ' next' : ''), x, 226, ARROW(d)); e.style.width = e.style.height = F.pc(W); e.setAttribute('aria-label', d < 0 ? '앞으로' : '뒤로'); e._pg = d; e._x = x; e._y = 226; B.push(e); if (!hot && Math.sign(home - page) === d) hot = e; };
    if (page) arrow(-1, 98); if (page + 1 < P.length) arrow(1, 236);
    if (first) { first = false; say('door'); await jo; } if (hot) F.expect(hot); F.snap(); window.__path = { page, next: next ? next.id : null, more, won };
    const e = await F.tapIdle(B, t, 6, () => { if (hot) kit.hopEl(hot); }); sfx('pop'); if (e._pg) { page += e._pg; continue; } await wait(.25); return go(DOOR + 'play/', 'c=' + e._go);
  }
}
