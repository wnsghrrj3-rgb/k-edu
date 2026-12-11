// 조작 부품: 눌러 세기. 물건을 하나씩 누르면 세어 준다.
// 판정은 rules.js 의 tapCount 하나다(차림과 상관없다). 이 파일은 그것을 화면으로 옮길 뿐이다.
import { tapCount } from '../rules.js';
import { COUNT, fill } from '../voice.js';

export function mount(ctx, problem) {
  const { field, T } = ctx, n = problem.n; let counted = [], busy = false, over = false, finish;
  const done = new Promise((res) => { finish = res; });
  field.className = 'kl-field kl-count'; field.dataset.n = n; field.replaceChildren();
  const items = Array.from({ length: n }, (_, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'kl-item'; b.dataset.i = i; b.setAttribute('aria-label', '세는 물건');
    const im = new Image(); im.src = ctx.art(problem.material); im.alt = ''; im.draggable = false; const drop = document.createElement('i'); drop.className = 'kl-drop';
    b.append(im, drop); b.style.animationDelay = (i * T.appear) + 'ms'; field.append(b); return b;
  });
  if (problem.layout === 'scatter' && problem.spots) {      // 흩어져 있음(M05 · layout: scatter): 무대 가운데에 겹치지 않게. 씨앗이 같으면 자리도 같다
    field.classList.add('kl-scatter'); const W = 12, H = W * (field.clientWidth / Math.max(1, field.clientHeight)) || 30;
    items.forEach((b, i) => { const [u, v] = problem.spots[i]; b.style.left = (14 + u * 72 - W / 2) + '%'; b.style.top = (Math.max(0, Math.min(100 - H, v * 100 - H / 2))) + '%'; });
  }
  async function press(i, by) {
    if (over || busy) return;
    const r = tapCount(n, counted, i), el = items[i];
    if (r.again) { el.classList.remove('kl-wiggle'); void el.offsetWidth; el.classList.add('kl-wiggle'); if (by === 'child') { ctx.slip('again'); if (ctx.lines.again) ctx.say(ctx.lines.again); } return; }
    if (!r.ok) return;
    counted = r.counted; if (by === 'child') ctx.progress();
    el.classList.add('kl-counted', 'kl-hop'); ctx.fx('tap'); const wait = ctx.say(COUNT[r.count]);
    if (!r.done) return;
    over = true; busy = true; ctx.busy(true);
    await ctx.sleep(Math.max(T.afterCount, wait));
    await ctx.sleep(ctx.say(fill(ctx.lines.all || '모두 {n}', { n })) + T.afterAll);
    for (const it of items) { ctx.keep(it, problem.material); await ctx.sleep(T.carry); }      // 센 것은 바구니로 들어가 남는다
    await ctx.sleep(T.settle); finish();
  }
  const onDown = (e) => { const b = e.target.closest('.kl-item'); if (b && field.contains(b)) { e.preventDefault(); press(+b.dataset.i, 'child'); } };
  field.addEventListener('pointerdown', onDown);
  field.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.kl-item')) { e.preventDefault(); press(+e.target.closest('.kl-item').dataset.i, 'child'); } });
  const next = () => (over ? null : items.find((_, i) => !counted.includes(i)) || null);
  return {
    done,
    intro: () => ctx.lines.intro || '',
    replay: () => ctx.lines.intro || '',
    hint(on) { items.forEach((it, i) => it.classList.toggle('kl-bright', !!on && !counted.includes(i))); },
    next,
    assist() { const el = next(); if (el) return press(+el.dataset.i, 'help'); },
    // 보기: 손 그림이 하나씩 짚고 목소리가 센다. 아이는 본다
    async demo() { for (let i = 0; i < n; i++) { await ctx.hand.tap(items[i]); await press(i, 'show'); if (i < n - 1) await ctx.sleep(T.demoGap); } ctx.hand.hide(); await done; },
    destroy() { field.removeEventListener('pointerdown', onDown); },
  };
}
