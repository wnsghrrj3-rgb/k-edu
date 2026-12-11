// 조작 부품: 담으며 세기(50번 문서 M-2). 물건 n개를 하나씩 문제용 바구니로 끌어 담는다(끌기의 약속 — drag.js).
// 담길 때마다 「통」 하고 목소리가 센다. 다 담기면 「모두 n!」. show_numeral 이면 바구니 위에 숫자가 크게 뜬다(보기만).
// 판정은 rules.js 의 dragCount 하나(틀릴 길이 없다 — 담을 것이 n개뿐이다). 바깥에 놓는 것은 미끄러짐이고 헛누름이 아니다.
import { dragCount } from '../rules.js';
import { COUNT, fill } from '../voice.js';
import { dragger, thingBtn, binBox, PILE, leftSpots } from './drag.js';

export const AREA = { kids: [13, 52, 16, 74], special: [18, 50, 24, 70] };      // 왼쪽 아래 구석은 단짝 자리라 비운다      // 끌 것이 놓이는 곳(field %) — special 은 끄는 길이 짧다
export const BIN = { kids: [60, 6, 32, 88], special: [54, 2, 38, 94] };        // 바구니 상자(left · top · width · height, field %) — special 은 더 크다

export function mount(ctx, problem, o = {}) {
  const { field, T } = ctx, n = problem.n, mode = ctx.mode === 'special' ? 'special' : 'kids';
  let inBin = 0, over = false, finish; const done = new Promise((res) => { finish = res; });
  field.className = 'kl-field kl-dragf'; field.dataset.n = n; if (!o.keepField) field.replaceChildren();
  const bin = binBox(); const [bl, bt, bw, bh] = BIN[mode]; Object.assign(bin.style, { left: bl + '%', top: bt + '%', width: bw + '%', height: bh + '%' }); field.append(bin);
  const D = dragger(ctx, { field, accept: (el, z) => (z === bin && !el.classList.contains('kl-in') ? 'in' : 'out'), onDrop: (el) => drop(el) });
  D.zone(bin);
  const pos = leftSpots(n, problem.layout, problem.spots, AREA[mode]);
  const items = pos.map(([cx, cy], i) => { const b = thingBtn(ctx, problem.material, i); field.append(b); const w = 12, h = w * (field.clientWidth / Math.max(1, field.clientHeight)) || 36; return D.item(b, cx - w / 2, cy - h / 2); });
  const pile = bin.querySelector('.kl-pile');
  async function drop(el) {
    if (el.classList.contains('kl-in')) return; el.classList.add('kl-in', 'kl-hop'); inBin++;
    const k = (inBin - 1) % PILE.length, [px, py] = PILE[k], r = bin.getBoundingClientRect(), f = field.getBoundingClientRect();
    const l = ((r.left - f.left) + (px / 100) * r.width) / f.width * 100, t = ((r.top - f.top) + (py / 100) * r.height) / f.height * 100;
    el.classList.add('kl-inbin'); D.setPos(el, l - el.offsetWidth / f.width * 50, t - el.offsetHeight / f.height * 50); el.style.zIndex = 2 + inBin;
    ctx.fx('tap'); const wait = ctx.say(COUNT[inBin]);
    const r2 = dragCount(n, inBin); if (!r2.done) return;
    over = true; D.enabled = false; ctx.busy(true);
    await ctx.sleep(Math.max(T.afterCount, wait));
    await ctx.sleep(ctx.say(fill(ctx.lines.all || '모두 {n}!', { n })) + T.afterAll);
    if (problem.show_numeral) {      // 다 담긴 뒤 바구니 위에 숫자가 크게 뜬다(보기만). 단짝이 가리키며 읽는다
      const big = document.createElement('div'); big.className = 'kl-numeral kl-pop'; big.dataset.n = n; const s = document.createElement('span'); s.textContent = n; big.append(s);
      Object.assign(big.style, { left: (bl + bw / 2 - 7) + '%', top: (bt - 30) + '%' }); field.append(big); ctx.fx('star');
      await ctx.sleep(ctx.say(COUNT[n] + '!') + T.afterAll);
    }
    if (o.after) { await o.after({ items, bin }); }
    else { for (const it of items) { ctx.keep(it, problem.material); await ctx.sleep(T.carry); } await ctx.sleep(T.settle); }      // 담은 것은 단짝의 바구니로 들어가 남는다
    finish();
  }
  const left = () => items.filter((it) => !it.classList.contains('kl-in'));
  const next = () => (over ? null : left().sort((a, b) => parseFloat(a.style.left) - parseFloat(b.style.left))[0] || null);
  return {
    done, bin, items,
    intro: () => ctx.lines.intro || '',
    replay: () => ctx.lines.intro || '',
    hint(on) { items.forEach((it) => it.classList.toggle('kl-bright', !!on && !it.classList.contains('kl-in'))); },
    next,
    assist() { const el = next(); if (el) return D.carry(el, bin, 'help'); },
    // 보기: 손 그림이 하나씩 집어 바구니에 담는다. 목소리가 센다
    async demo() { for (let i = 0; i < n; i++) { const el = next(); if (!el) break; await ctx.hand.tap(el); await D.carry(el, bin, 'show'); if (i < n - 1) await ctx.sleep(T.demoGap); } ctx.hand.hide(); await done; },
    destroy() { D.destroy(); },
  };
}
