// 고르기 판: 큰 그림 둘 · 셋 · 넷 가운데 아이가 하나를 고른다(골라 사기 설계 5장). 고르는 자리에는 틀린 것이 없다. 기다려도 대신 골라 주지 않는다.
//   createCycle  차례로 밝혀 주기와 고르기의 도움(시간의 흐름만. 그리는 일은 부른 쪽이 한다). 장면 안에서 고를 때(가게의 선반)도 같은 것을 쓴다
//   createChooser  화면 가운데에 뜨는 판. 그림 · 글씨 · 말소리는 「보이는 것」 설정을 따른다(부른 쪽이 words · say 를 준다)
// 쉬운 누르기: 그림이 하나씩 밝아지며 이름을 읽어 준다. 밝아져 있을 때 화면 어디든 누르면 그 그림이 골라진다(그림을 곧바로 눌러도 된다).
// 도움: 8초 누르지 않으면 그림이 하나씩 살짝 커지며 이름을 읽어 준다(한 바퀴) → 또 8초면 차례로 밝혀 주기(세 바퀴) → 그래도 누르지 않으면 어른 손잡이가 은은히 밝아지고 그림은 천천히 계속 돈다.

export function createCycle({ n, easy = false, per = 2.5, wait = 8, lead = 1.4, onLit = () => {}, onPeg = () => {} }) {
  // phase: rest 기다림 · peek 살짝 커지며 한 바퀴 · scan 차례로 밝혀 주기 · slow 천천히 계속
  const C = { phase: easy ? 'scan' : 'rest', t: easy ? -lead : 0, i: -1, kind: '', stage: easy ? 2 : 0, peg: false, done: false, rung: easy ? 'scan' : '' };
  const set = (i, kind) => { if (i === C.i && kind === C.kind) return; C.i = i; C.kind = kind; onLit(i, kind); };
  function tick(dt) {
    if (C.done) return; C.t += dt;
    if (C.phase === 'rest') { if (C.t < wait) return; C.stage++; C.phase = C.stage === 1 ? 'peek' : 'scan'; C.rung = C.phase; C.t = 0; }
    if (C.t < 0) return;
    const dwell = C.phase === 'slow' ? per * 1.6 : per, k = Math.floor(C.t / dwell), round = Math.floor(k / n);
    if (C.phase === 'peek' && round >= 1) { C.phase = 'rest'; C.t = 0; set(-1, ''); return; }
    if (C.phase === 'scan' && round >= 3) { C.phase = 'slow'; C.rung = 'slow'; C.t = 0; C.peg = true; onPeg(true); set(0, 'scan'); return; }
    set(k % n, C.phase === 'peek' ? 'peek' : 'scan');
  }
  return {
    state: C, tick,
    // 화면 아무 곳이나 눌렀다: 밝혀 주는 중이면 밝은 그것, 아니면 −1(아무 일도 없다)
    press: () => (!C.done && C.kind === 'scan' && C.i >= 0 ? C.i : -1),
    stop() { C.done = true; if (C.peg) onPeg(false); C.peg = false; },
  };
}

const CSS = `
#g-pick { position: fixed; z-index: 6; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(31, 42, 48, 0.62); opacity: 0; pointer-events: none; transition: opacity 0.6s ease; font-family: system-ui, 'Malgun Gothic', sans-serif; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
#g-pick.on { opacity: 1; pointer-events: auto; }
#g-pick .row { --n: 3; --gap: clamp(10px, 1.6vw, 22px); --pad: clamp(6px, 1vh, 10px); --ph: min(50vh, calc((100vw - 2 * max(5.5vw, 48px) - (var(--n) - 1) * var(--gap) - var(--n) * 2 * var(--pad)) / var(--n) * 1.25)); display: grid; grid-template-columns: repeat(var(--n), auto); gap: var(--gap); align-items: start; }
#g-pick .row.two { --ph: 32vh; --gap: clamp(8px, 1.4vh, 14px); grid-template-columns: repeat(2, auto); }
#g-pick button { display: flex; flex-direction: column; align-items: center; gap: 0.8vh; padding: var(--pad); border: 0; border-radius: 2.6vh; background: #fdfcf8; color: #1f2a30; box-shadow: 0 2px 0 #e9e3d6, 0 5px 0 #ddd6c7, 0 18px 44px rgba(60, 50, 30, 0.28); cursor: pointer; transition: transform 0.45s ease, opacity 0.45s ease, box-shadow 0.45s ease, filter 0.45s ease; }
#g-pick img { display: block; height: var(--ph); aspect-ratio: 4 / 5; object-fit: cover; border-radius: 1.8vh; pointer-events: none; background: #e9eef0; }
#g-pick b { font-weight: 800; font-size: max(3.6vh, 19px); line-height: 1.15; white-space: nowrap; pointer-events: none; }
#g-pick b:empty { display: none; }
#g-pick i { font-style: normal; font-weight: 800; font-size: max(3vh, 17px); line-height: 1.1; color: #2f5f66; pointer-events: none; } #g-pick i:empty { display: none; }
#g-pick.scan button { filter: brightness(0.8) saturate(0.85); }
#g-pick button.peek { transform: scale(1.07); filter: none; box-shadow: 0 0 0 0.7vh #ffd24d, 0 18px 44px rgba(60, 50, 30, 0.28); z-index: 1; }
#g-pick.peeking button:not(.peek) { filter: brightness(0.9); }
#g-pick.slow button { filter: brightness(0.55) saturate(0.6); transform: scale(0.94); }
#g-pick.slow button.lit { transform: scale(1.1); filter: brightness(1.08); }
#g-pick button.lit { transform: scale(1.06); filter: brightness(1.05); box-shadow: 0 0 0 0.9vh #f08a1c, 0 0 0 1.3vh #3a2606, 0 0 5vh 1.6vh rgba(255, 190, 80, 0.85); z-index: 1; }
#g-pick.got button { opacity: 0; pointer-events: none; }
#g-pick.got button.got { opacity: 1; filter: none; box-shadow: 0 2px 0 #e9e3d6, 0 5px 0 #ddd6c7, 0 26px 60px rgba(60, 50, 30, 0.3); z-index: 2; }
#g-pick.fly { background: rgba(31, 42, 48, 0); transition: opacity 0.6s ease, background 0.7s ease; }
#g-pick.fly button.got { transition: transform 0.75s ease, opacity 0.5s ease 0.45s; opacity: 0; }
.resting #g-pick { opacity: 0 !important; pointer-events: none; }
`;

// o: { words(x) → 보일 글(글씨 없음이면 ''), say(text) 말소리, span(text) 그 말의 길이(초), slow() 빠르기가 느림인가, peg(on) 어른 손잡이 밝히기, dock() → 고른 그림이 날아갈 자리 [x, y, w] }
export function createChooser(o) {
  if (!document.getElementById('g-pick-css')) { const s = document.createElement('style'); s.id = 'g-pick-css'; s.textContent = CSS; document.head.append(s); }
  const box = document.createElement('div'); box.id = 'g-pick'; box.setAttribute('role', 'group'); const row = document.createElement('div'); row.className = 'row'; box.append(row); document.body.append(box);
  let cur = null;
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  function layout() { if (!cur) return; const n = cur.items.length; row.style.setProperty('--n', n); row.classList.toggle('two', n === 4 && window.innerWidth / window.innerHeight < 1.5); }
  window.addEventListener('resize', layout);
  // 판을 띄운다. items: [{ id, w, img }] · ask: 묻는 말 · easy: 쉬운 누르기 · mix: 자리를 섞는다(처음 값) · onPick({ id, how: 'tap' | 'scan', ms, from }) 고른 순간 · onDone() 고른 그림이 할 일 카드 자리로 간 뒤
  function open({ items, ask = '', easy = false, mix = true, onPick, onDone }) {
    close(true);
    const list = mix && items.length > 1 ? shuffle(items) : items.slice(), t0 = performance.now(), from = list.map((x) => x.id);
    row.replaceChildren(); box.setAttribute('aria-label', ask || '고르기');
    const btns = list.map((it) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = it.id; b.setAttribute('aria-label', it.w); const im = new Image(); im.alt = ''; im.src = it.img; const t = document.createElement('b'); t.textContent = o.words ? o.words({ w: it.w }) : it.w; const sub = document.createElement('i'); sub.textContent = it.sub || ''; b.append(im, t, sub); row.append(b); return b; });      // it.sub: 그림 아래 한 줄 더(값 보이기를 켰을 때의 값)
    const cyc = createCycle({ n: list.length, easy, per: o.slow && o.slow() ? 3.5 : 2.5, lead: ask && o.span ? o.span(ask) + 0.5 : 1.4,
      onLit(i, kind) { btns.forEach((b, j) => { b.classList.toggle('lit', kind === 'scan' && j === i); b.classList.toggle('peek', kind === 'peek' && j === i); if (j === i && kind === 'scan') b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
        box.classList.toggle('scan', kind === 'scan'); box.classList.toggle('peeking', kind === 'peek'); box.classList.toggle('slow', cyc.state.rung === 'slow'); if (i >= 0 && o.say) o.say(list[i].w); },
      onPeg(on) { o.peg && o.peg(on); } });
    cur = { items: list, cyc, done: false, btns };
    function pick(i, how) {
      if (cur.done || i < 0) return; cur.done = true; cyc.stop(); const it = list[i], b = btns[i];
      btns.forEach((x) => { x.classList.remove('lit', 'peek'); x.removeAttribute('aria-current'); }); box.classList.remove('scan', 'peeking', 'slow'); box.classList.add('got'); b.classList.add('got');
      // 고른 그림이 가운데로 와 커지고 이름을 읽어 준다. 그 뒤 할 일 카드가 되어 왼쪽 위로 간다
      const r = b.getBoundingClientRect(), cx = window.innerWidth / 2 - (r.left + r.width / 2), cy = window.innerHeight / 2 - (r.top + r.height / 2), k = Math.min(1.18, (window.innerHeight * 0.86) / r.height, (window.innerWidth * 0.8) / r.width);
      b.style.transform = `translate(${cx}px, ${cy}px) scale(${k})`;
      if (o.say) o.say(it.w);
      onPick && onPick({ id: it.id, how, ms: Math.round(performance.now() - t0), from });
      const hold = Math.max(1.1, (o.span ? o.span(it.w) : 1) + 0.5) * 1000;
      cur.t1 = setTimeout(() => { const d = (o.dock && o.dock()) || [10, 8, 76], s = d[2] / r.width; box.classList.add('fly');
        b.style.transform = `translate(${d[0] + d[2] / 2 - (r.left + r.width / 2)}px, ${d[1] + (r.height * s) / 2 - (r.top + r.height / 2)}px) scale(${s})`;
        cur.t2 = setTimeout(() => { close(); onDone && onDone(it.id); }, 800); }, hold);
    }
    btns.forEach((b, i) => b.addEventListener('click', (e) => { e.stopPropagation(); pick(i, 'tap'); }));
    cur.pick = pick; layout();
    requestAnimationFrame(() => box.classList.add('on'));
    if (ask && o.say) o.say(ask);
    return cur;
  }
  box.addEventListener('click', () => { if (cur && !cur.done) cur.pick(cur.cyc.press(), 'scan'); });      // 그림 밖을 눌렀다: 밝혀 주는 중이면 밝은 그림이 골라진다
  function close(now) { if (!cur) return; clearTimeout(cur.t1); clearTimeout(cur.t2); cur.cyc.stop(); cur = null; box.classList.remove('on', 'got', 'fly', 'scan', 'peeking', 'slow'); if (now) row.replaceChildren(); }
  return {
    open, close,
    get on() { return !!cur; }, get picking() { return !!cur && !cur.done; },
    tick(dt) { if (cur && !cur.done) cur.cyc.tick(dt); },
    // 확인용: 지금 밝은 그림 · 도움의 칸
    lit: () => (cur && !cur.done && cur.cyc.state.kind === 'scan' ? cur.items[cur.cyc.state.i].id : ''),
    rung: () => (cur ? cur.cyc.state.rung : ''),
  };
}
