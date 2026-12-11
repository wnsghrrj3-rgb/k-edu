// 조작 부품: 따라 말하기(50번 K-3). 글자가 크게 뜨고 목소리가 읽는다. 따라 말한 뒤 큰 입 단추를 누른다(「말했어」).
// 판정은 없다 — 누르면 글자가 환해지고 넘어간다. 마이크는 쓰지 않는다. 늘 깨끗하다(alwaysClean).
// 도움: 가만히 있으면 한 번 더 읽어 주고 입 단추가 커졌다 작아진다.
export function mount(ctx, problem) {
  const { field, T } = ctx; let over = false, finish;
  const done = new Promise((res) => { finish = res; });
  field.className = 'kl-field kl-say'; field.replaceChildren();
  const card = document.createElement('div'); card.className = 'kl-card kl-big-letter'; card.dataset.ch = problem.target; const s = document.createElement('span'); s.textContent = problem.target; card.append(s);
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'kl-speak'; btn.setAttribute('aria-label', '말했어');
  field.append(card, btn);
  let lastSay = 0;
  async function press(by) {
    if (over) return; over = true; if (by === 'child') ctx.progress(); ctx.busy(true);
    btn.classList.add('kl-pressed'); card.classList.add('kl-counted', 'kl-hop'); ctx.fx('right');
    await ctx.sleep(T.afterAll + 200);
    ctx.keep(card, 'letter'); await ctx.sleep(T.carry + T.settle); finish();
  }
  const onDown = (e) => { if (e.target.closest('.kl-speak') && field.contains(e.target)) { e.preventDefault(); press('child'); } };
  field.addEventListener('pointerdown', onDown);
  return {
    done, alwaysClean: true,
    intro: () => ctx.lines.intro || '',
    ask: () => problem.sound, replay: () => problem.sound,
    hint(on) { btn.classList.toggle('kl-pulse', !!on && !over); if (on && !over && Date.now() - lastSay > 2500) { lastSay = Date.now(); ctx.say(problem.sound); } },      // 한 번 더 읽어 준다
    next: () => (over ? null : btn),
    assist() { return press('help'); },
    async demo() { await ctx.sleep(ctx.say(problem.sound) + T.demoGap); await ctx.hand.tap(btn); await press('show'); ctx.hand.hide(); await done; },
    destroy() { field.removeEventListener('pointerdown', onDown); },
  };
}
