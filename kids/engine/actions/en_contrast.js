// 조작 부품: 영어 가려듣기(50번 E-4). 빛깔만 다른 단추 둘(그림 없음) — 어느 빛깔이 어느 낱말인지는 누르면 들린다.
// 먼저 두 단추를 눌러 들어 본다(헛누름이 아니다). 둘 다 들었거나 잠시 지나면 가운데 귀 공이 문제의 낱말을 들려준다 → 같은 낱말의 단추를 누른다.
// 귀 공을 누르면 문제의 낱말을 다시. 틀리면 까딱 · 헛누름 · 두 번째에 맞는 단추가 밝아짐. 판정은 rules.js 의 enContrast(= listenPick).
import { enContrast } from '../rules.js';
import { enUrl } from '../../art/things.js';

export function mount(ctx, problem) {
  const { field, T } = ctx; let over = false, asked = false, wrong = 0, finish, heardAll;
  const done = new Promise((res) => { finish = res; }), allHeard = new Promise((res) => { heardAll = res; }), heard = new Set();
  field.className = 'kl-field kl-contrast'; field.replaceChildren();
  const mk = (cls, src, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute('aria-label', label); const i = new Image(); i.src = src; i.alt = ''; i.draggable = false; b.append(i); return b; };
  const btns = problem.choices.map((w, i) => { const b = mk('kl-cbtn', enUrl('plain', problem.tones[i]), '단추'); b.dataset.word = w; b.style.animationDelay = (i * T.appear) + 'ms'; return b; });
  const ear = mk('kl-ear', enUrl('ear'), '다시 듣기');
  field.append(btns[0], ear, btns[1]);
  const target = btns.find((b) => b.dataset.word === problem.target);
  ctx.busy(true);      // 먼저 들어 보는 동안에는 도움 시계를 멈춘다(들어 보기는 헛누름도 머뭇거림도 아니다) — 귀 공이 물을 때부터 잰다
  const ask = () => { if (!asked && !over) ctx.busy(false); asked = true; ear.classList.remove('kl-pulse'); void ear.offsetWidth; ear.classList.add('kl-pulse', 'kl-on'); return ctx.say({ en: problem.target }); };
  (async () => { await Promise.race([allHeard, ctx.sleep(6000)]); if (!over && !asked) { await ctx.sleep(500); if (!over && !asked) ask(); } })();
  async function press(el, by) {
    if (over) return; const w = el.dataset.word; el.classList.remove('kl-hop'); void el.offsetWidth; el.classList.add('kl-hop');
    if (!asked) { ctx.say({ en: w }); heard.add(w); if (heard.size >= btns.length) heardAll(); return; }      // 아직 문제의 낱말 전: 들어 보기
    if (!enContrast(problem, w).ok) {
      ctx.say({ en: w }); el.classList.remove('kl-wiggle'); void el.offsetWidth; el.classList.add('kl-wiggle');
      if (by === 'child') { ctx.slip('other'); wrong++; } if (wrong >= 2) target.classList.add('kl-bright');
      await ctx.sleep(1100); if (!over) ask(); return;
    }
    over = true; if (by === 'child') ctx.progress(); ctx.busy(true); target.classList.add('kl-counted'); ctx.fx('right'); btns.forEach((b) => { if (b !== target) b.classList.add('kl-away'); });
    await ctx.sleep(ctx.say({ en: w }) + T.afterAll); finish();
  }
  const onDown = (e) => {
    if (e.target.closest('.kl-ear') && field.contains(e.target)) { e.preventDefault(); if (!over) ask(); return; }
    const b = e.target.closest('.kl-cbtn'); if (b && field.contains(b)) { e.preventDefault(); press(b, 'child'); }
  };
  field.addEventListener('pointerdown', onDown);
  const next = () => (over ? null : asked ? target : btns.find((b) => !heard.has(b.dataset.word)) || target);
  return {
    done,
    intro: () => ctx.lines.intro || '',
    replay: () => { if (!asked) return ctx.lines.intro || ''; ask(); return null; },
    hint(on) { const n = next(); btns.forEach((b) => b.classList.toggle('kl-bright', (!!on && b === n) || (wrong >= 2 && b === target && !over))); },
    next,
    async assist() { if (!asked) { for (const b of btns) if (!heard.has(b.dataset.word)) { await press(b, 'help'); await ctx.sleep(900); } await ctx.sleep(400); if (!asked) await ctx.sleep(ask()); else await ctx.sleep(1200); } return press(target, 'help'); },
    async demo() { for (const b of btns) { await ctx.hand.tap(b); await press(b, 'show'); await ctx.sleep(900); } await ctx.sleep(400); if (!asked) await ctx.sleep(ask() + T.demoGap); else await ctx.sleep(1500); await ctx.hand.tap(target); await press(target, 'show'); ctx.hand.hide(); await done; },
    destroy() { field.removeEventListener('pointerdown', onDown); },
  };
}
