// 조작 부품: 수만큼 담기(50번 문서 M-4). 위에 큰 숫자 n, 물건은 n보다 많이(pool). 담고 나서 다 됐다 싶으면 종을 친다.
// 담길 때마다 「통」(세어 주지 않는다 — 세는 것이 아이의 일). 종을 치면 손 그림이 바구니 속을 하나씩 세어 확인한다.
// 모자라면 「더 담아 볼까?」, 넘치면 「너무 많아. 꺼내 볼까?」 하고 바구니가 열린다(담은 것을 끌어 꺼낼 수 있다). 둘 다 헛누름.
// 판정은 rules.js 의 putN 하나.
import { putN } from '../rules.js';
import { COUNT, fill } from '../voice.js';
import { dragger, thingBtn, binBox, pileAt, pileZ, leftSpots } from './drag.js';
import { BIN } from './drag_count.js';

const AREA = { kids: [12, 47, 38, 96], special: [16, 47, 42, 94] };       // 담을 것이 놓이는 곳(field %)
const NUM = { kids: [24, 0, 10], special: [24, 0, 12] };                  // 큰 숫자(left · top · 너비)
const BELL = { kids: [49, 62, 9], special: [48, 58, 11] };                // 종(left · top · 너비)

export function mount(ctx, problem) {
  const { field, T } = ctx, n = problem.n, pool = problem.pool, mode = ctx.mode === 'special' ? 'special' : 'kids';
  let over = false, open = false, checking = false, finish; const done = new Promise((res) => { finish = res; });
  field.replaceChildren(); field.className = 'kl-field kl-dragf kl-putf'; field.dataset.n = n;
  const num = document.createElement('div'); num.className = 'kl-numeral kl-big'; num.dataset.n = n; const sp = document.createElement('span'); sp.textContent = n; num.append(sp);
  const [nl, nt, nw] = NUM[mode]; Object.assign(num.style, { left: nl + '%', top: nt + '%', width: nw + '%' }); field.append(num);
  const mat = document.createElement('div'); mat.className = 'kl-mat kl-closed'; const A = AREA[mode]; Object.assign(mat.style, { left: (A[0] - 4) + '%', top: (A[2] - 6) + '%', width: (A[1] - A[0] + 8) + '%', height: (A[3] - A[2] + 10) + '%' }); field.append(mat);
  const bin = binBox(); const [bl, bt, bw, bh] = BIN[mode]; Object.assign(bin.style, { left: bl + '%', top: bt + '%', width: bw + '%', height: bh + '%' }); field.append(bin);
  const bell = document.createElement('button'); bell.type = 'button'; bell.className = 'kl-bell'; bell.setAttribute('aria-label', '종'); const [el0, et, ew] = BELL[mode]; Object.assign(bell.style, { left: el0 + '%', top: et + '%', width: ew + '%' }); field.append(bell);
  const inside = () => items.filter((it) => it.classList.contains('kl-in'));
  const D = dragger(ctx, {
    field,
    canPick: (el) => !checking && !over && (!el.classList.contains('kl-in') || open),      // 열렸을 때는 담은 것도 꺼낼 수 있다
    accept: (el, z) => { if (z === bin && !el.classList.contains('kl-in')) return 'in'; if (z === mat && open && el.classList.contains('kl-in')) return 'in'; return 'out'; },
    onDrop: (el, z) => (z === bin ? putIn(el) : takeOut(el)),
    back: (el) => { if (!el.classList.contains('kl-in')) return false; layPile(); return true; },      // 꺼내다 만 것은 바구니 속 제자리로
  });
  D.zone(bin); D.zone(mat);
  const items = leftSpots(pool, problem.layout || 'row', problem.spots || null, AREA[mode]).map(([cx, cy], i) => { const b = thingBtn(ctx, problem.material, i); field.append(b); const w = 10, h = w * (field.clientWidth / Math.max(1, field.clientHeight)) || 30; return D.item(b, cx - w / 2, cy - h / 2); });
  function layPile() { inside().forEach((it, k) => { const [l, t] = pileAt(field, bin, it, k); D.setPos(it, l, t); it.style.zIndex = pileZ(k); }); }
  async function putIn(el) { el.classList.add('kl-in', 'kl-inbin', 'kl-hop'); ctx.fx('tap'); layPile(); }      // 「통」 — 세어 주지 않는다
  async function takeOut(el) { el.classList.remove('kl-in', 'kl-inbin'); el.style.zIndex = ''; D.home(el); ctx.fx('tap'); layPile(); }
  async function ring(by) {
    if (over || checking) return; checking = true; D.enabled = false; ctx.busy(true); open = false; mat.classList.add('kl-closed'); bin.classList.remove('kl-open'); field.classList.remove('kl-opened');
    bell.classList.remove('kl-ding'); void bell.offsetWidth; bell.classList.add('kl-ding'); ctx.fx('bell');
    await ctx.sleep(420);
    const got = inside();      // 손 그림이 바구니 속을 하나씩 세어 확인한다
    for (let i = 0; i < got.length; i++) { await ctx.hand.tap(got[i]); got[i].classList.add('kl-twinkle'); ctx.say(COUNT[i + 1] || String(i + 1)); await ctx.sleep(300); got[i].classList.remove('kl-twinkle'); }
    ctx.hand.hide(); await ctx.sleep(260);
    const r = putN(n, got.length);
    if (r.ok) {
      over = true; if (by === 'child') ctx.progress(); ctx.fx('star'); num.classList.add('kl-pop');
      await ctx.sleep(ctx.say(fill(ctx.lines.all || '모두 {n}!', { n })) + T.afterAll);
      if (ctx.carryOff) { await ctx.carryOff(bin, got, problem.material); finish(); return; }      // 어린이 차림: 문제 바구니가 들고 나간다
      for (const it of got) { ctx.keep(it, problem.material); await ctx.sleep(T.carry); }
      await ctx.sleep(T.settle); finish(); return;
    }
    if (by === 'child') ctx.slip('other');
    if (!r.short) { open = true; mat.classList.remove('kl-closed'); bin.classList.add('kl-open'); field.classList.add('kl-opened'); }
    checking = false; D.enabled = true;      // 말하는 동안에도 바로 다시 할 수 있다(손이 멈추지 않게)
    await ctx.sleep(ctx.say(r.short ? ctx.lines.short || '더 담아 볼까?' : ctx.lines.over || '너무 많아. 꺼내 볼까?'));
    if (!over) ctx.busy(false);
  }
  const onBell = (e) => { if (e.target.closest('.kl-bell') && field.contains(e.target)) { e.preventDefault(); if (!checking && !over) ctx.progress(); ring('child'); } };
  field.addEventListener('pointerdown', onBell);
  const loose = () => items.filter((it) => !it.classList.contains('kl-in')).sort((a, b) => parseFloat(a.style.left) - parseFloat(b.style.left));
  function next() {
    if (over || checking) return null; const k = inside().length;
    if (k < n) return loose()[0] || null;            // 모자람: 담을 것
    if (k > n && open) return inside()[k - 1];       // 넘침(열림): 꺼낼 것
    return bell;                                     // 딱 맞음 · 넘쳤는데 아직 종을 안 침
  }
  return {
    done,
    intro: () => ctx.lines.intro || '',
    replay: () => ctx.lines.intro || '',
    hint(on) { num.classList.toggle('kl-pulse', !!on && !over); },      // 밝아짐 = 숫자가 커졌다 작아진다
    next,
    assist() { const t = next(); if (!t) return; if (t === bell) return ring('help'); if (t.classList.contains('kl-in')) { takeOut(t); return; } return D.carry(t, bin, 'help'); },
    async demo() { for (let i = 0; i < n; i++) { const t = loose()[0]; if (!t) break; await ctx.hand.tap(t); await D.carry(t, bin, 'show'); await ctx.sleep(T.demoGap); } await ctx.hand.tap(bell); await ring('show'); await done; },
    destroy() { D.destroy(); field.removeEventListener('pointerdown', onBell); },
  };
}
