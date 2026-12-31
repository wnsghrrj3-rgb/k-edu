// 장면 위에 얹는 한 층: 할 일 카드 · 지금 할 일 줄 · 말소리 · 물어보기 단추와 말풍선 · 「보이는 것」 판.
// 장면은 표 하나(goal · steps)만 내놓고, 띄우고 읽어 주고 묻는 일은 이 층이 한다.
//   글이 놓이는 자리는 둘뿐이다: 할 일 카드 아래, 화면 아래 한 줄(말풍선은 따로).
//   글씨는 연출 설정의 「표현」, 말소리는 「소리」(말 안내까지 이상)와 같은 값이다. 할 일 카드와 물어보기만 새 값이다.
//   주소: ?card=on|first|off · ?text=0|word|sentence · ?voice=0|1 · ?ask=always|stuck|off
import { sense } from './sense.js';
import { sound } from './sound.js?v=3';

const CSS = `
.g-any { font-family: system-ui, 'Malgun Gothic', sans-serif; color: #1f2a30; -webkit-tap-highlight-color: transparent; }
#g-now { position: fixed; z-index: 4; left: 50%; bottom: max(16px, env(safe-area-inset-bottom)); transform: translateX(-50%); display: flex; align-items: center; gap: 1.6vh; padding: 1vh 3vh 1vh 1vh; border-radius: 999px; background: rgba(255, 255, 255, 0.94); box-shadow: 0 6px 20px rgba(31, 42, 48, 0.2); max-width: calc(100vw - 2 * (max(11vh, 56px) * 4 / 3 + 30px)); box-sizing: border-box; pointer-events: none; opacity: 0; transition: opacity 0.7s ease, bottom 0.4s ease; }
#g-now.on { opacity: 1; } #g-now.on.rest { opacity: 0.78; }
#g-now img { height: 8vh; min-height: 40px; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 999px; display: block; flex: 0 0 auto; }
#g-now b { font-weight: 800; font-size: max(6.6vh, 30px); line-height: 1.15; white-space: nowrap; letter-spacing: -0.01em; }
#g-now.sent b { font-size: max(4.8vh, 24px); white-space: normal; word-break: keep-all; }
#g-now.long b { font-size: max(4.2vh, 22px); white-space: normal; word-break: keep-all; }
#g-mini { position: fixed; z-index: 5; left: max(10px, env(safe-area-inset-left)); top: max(8px, env(safe-area-inset-top)); width: max(10vh, 60px); padding: 0.7vh; border: 0; border-radius: 1.6vh; background: #fdfcf8; box-shadow: 0 2px 0 #e9e3d6, 0 8px 20px rgba(60, 50, 30, 0.25); cursor: pointer; opacity: 0; transform: scale(0.7); transform-origin: 0 0; transition: opacity 0.6s ease, transform 0.6s ease; pointer-events: none; }
#g-mini.on { opacity: 1; transform: none; pointer-events: auto; }
#g-mini img { display: block; width: 100%; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 1vh; pointer-events: none; }
#g-card { position: fixed; z-index: 6; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(31, 42, 48, 0.16); opacity: 0; pointer-events: none; transition: opacity 0.6s ease; }
#g-card.on { opacity: 1; pointer-events: auto; }
/* 목록 카드(살 것이 둘 · 셋): 그림이 세로로 한 줄. 지금 찾을 것만 또렷하고 나머지는 옅다. 담은 것은 바구니 그림으로 들어가고 자리에 옅은 그림이 남는다 */
#g-mini.list { width: max(8.6vh, 56px); display: flex; flex-direction: column; gap: 0.6vh; }
#g-mini.list > img:first-child { display: none; }
#g-mini .it, #g-card .it img { transition: opacity 0.6s ease, filter 0.6s ease, box-shadow 0.4s ease; }
#g-mini .it { opacity: 0.4; filter: saturate(0.55); }
#g-mini .it.cur { opacity: 1; filter: none; box-shadow: 0 0 0 0.45vh #f08a1c, 0 0 0 0.75vh #3a2606; }
#g-mini .it.got { opacity: 0.16; filter: grayscale(1); box-shadow: none; }
#g-mini .it.going, #g-mini .pr.going, #g-card .lrow .it.going { opacity: 0 !important; transform: scale(0.5); box-shadow: none !important; transition: opacity 0.6s ease, transform 0.6s ease; }
#g-card .lrow .it.going img { box-shadow: none; }
#g-mini .bk { aspect-ratio: 4 / 3; margin-top: 0.5vh; background: #efe9db; }
#g-mini.flash { animation: g-flash 0.9s ease; }
@keyframes g-flash { 0%, 100% { box-shadow: 0 2px 0 #e9e3d6, 0 8px 20px rgba(60, 50, 30, 0.25); } 35% { box-shadow: 0 0 0 0.7vh #ffd24d, 0 0 4vh 1.4vh rgba(255, 200, 80, 0.9); } }
.g-fly { position: fixed; z-index: 9; left: 0; top: 0; border-radius: 1vh; object-fit: cover; pointer-events: none; transition: transform 0.9s ease, opacity 0.35s ease 0.6s; }
#g-card .lrow { display: flex; align-items: flex-end; gap: clamp(8px, 1.6vw, 22px); }
#g-card .lrow .it { display: flex; flex-direction: column; align-items: center; gap: 1vh; }
#g-card .lrow img { height: min(38vh, calc((100vw - 96px) / var(--n, 4) * 1.1)); max-width: none; }
#g-card .lrow .it img { opacity: 0.45; filter: saturate(0.6); }
#g-card .lrow .it.cur img { opacity: 1; filter: none; box-shadow: 0 0 0 0.7vh #f08a1c, 0 0 0 1.1vh #3a2606; }
#g-card .lrow .it.got img { opacity: 0.18; filter: grayscale(1); }
#g-card .lrow .bk img { aspect-ratio: 4 / 3; height: min(30vh, calc((100vw - 96px) / var(--n, 4) * 0.85)); background: #efe9db; }
#g-card .lrow b { font-size: max(3.6vh, 19px); white-space: nowrap; }
#g-card.list > button > img, #g-card.list > button > b { display: none; }
#g-card button { display: flex; flex-direction: column; align-items: center; gap: 1.6vh; padding: 2vh 2vh 2.4vh; border: 0; border-radius: 3vh; background: #fdfcf8; box-shadow: 0 2px 0 #e9e3d6, 0 5px 0 #ddd6c7, 0 26px 60px rgba(60, 50, 30, 0.3); cursor: pointer; transform: scale(0.9); transition: transform 0.6s ease; }
#g-card.on button { transform: none; }
#g-card img { display: block; height: 52vh; max-width: 70vw; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 2vh; pointer-events: none; }
#g-card img.wide { aspect-ratio: 4 / 3; }
#g-card b { font-weight: 800; font-size: max(8vh, 34px); line-height: 1.1; }
#g-card b:empty { display: none; }
/* 값(값 보이기를 켰을 때만): 할 일 카드의 그림 아래. 글씨 설정과 따로다 */
#g-mini .pr, #g-card .pr { display: block; font-style: normal; font-weight: 800; text-align: center; white-space: nowrap; pointer-events: none; }
#g-mini .pr { font-size: max(1.75vh, 11px); line-height: 1.1; margin-top: 0.3vh; } #g-mini .pr:empty, #g-card .pr:empty { display: none; }
#g-card .pr { font-size: max(5vh, 24px); color: #2f5f66; } #g-card .lrow .pr { font-size: max(3vh, 17px); }
#g-ask { position: fixed; z-index: 5; right: max(16px, env(safe-area-inset-right)); bottom: max(16px, env(safe-area-inset-bottom)); display: flex; align-items: center; gap: 1.4vh; min-height: max(11vh, 56px); padding: 1vh 2.4vh 1vh 1vh; border: 0; border-radius: 4vh 4vh 0.8vh 4vh; background: rgba(255, 255, 255, 0.96); box-shadow: 0 8px 24px rgba(31, 42, 48, 0.25); cursor: pointer; opacity: 0; transform: translateY(1.5vh); pointer-events: none; transition: opacity 0.9s ease, transform 0.9s ease, bottom 0.3s ease; max-width: 46vw; }
#g-ask.on { opacity: 1; transform: none; pointer-events: auto; }
#g-ask.up { bottom: calc(max(16px, env(safe-area-inset-bottom)) + max(11vh, 56px) + 12px); }
/* 좁은 화면(4:3)에서는 아래 한 줄과 나란히 놓을 자리가 없다: 단추가 한 칸 위로 */
@media (max-aspect-ratio: 3/2) { #g-ask { bottom: calc(max(16px, env(safe-area-inset-bottom)) + max(11vh, 56px) + 12px); } }
#g-ask .face { flex: 0 0 auto; width: max(9vh, 46px); aspect-ratio: 1; border-radius: 50%; background: #dfe9ec center / cover no-repeat; display: block; }
#g-ask b { font-weight: 800; font-size: max(3.6vh, 18px); line-height: 1.2; word-break: keep-all; text-align: left; }
#g-ask b:empty { display: none; }
#g-ask.pic { padding-right: 1vh; }
#g-ask i { font-style: normal; font-weight: 800; font-size: max(5vh, 24px); padding-right: 1vh; }
.g-bub { position: fixed; z-index: 5; left: 0; top: 0; max-width: min(44vw, 520px); padding: 1.4vh 2.4vh; border-radius: 3vh; background: rgba(255, 255, 255, 0.97); box-shadow: 0 8px 24px rgba(31, 42, 48, 0.25); font-weight: 800; font-size: max(4.2vh, 20px); line-height: 1.25; word-break: keep-all; text-align: center; pointer-events: none; opacity: 0; transition: opacity 0.4s ease; display: flex; align-items: center; gap: 1vh; }
.g-bub.on { opacity: 1; }
.g-bub::after { content: ''; position: absolute; left: var(--tail, 50%); bottom: -1.5vh; width: 3vh; height: 3vh; margin-left: -1.5vh; background: inherit; transform: rotate(45deg); border-radius: 0.4vh; z-index: -1; }
.g-bub.edge::after { display: none; }
.g-bub.side::after { left: auto; right: -1.5vh; bottom: auto; top: var(--tailY, 50%); margin: -1.5vh 0 0 0; }
.g-bub.side.sl::after { right: auto; left: -1.5vh; }
.g-bub.adult { background: rgba(255, 249, 228, 0.98); }
.g-bub img { height: 9vh; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 1.4vh; }
#g-peg { position: fixed; z-index: 7; right: max(10px, env(safe-area-inset-right)); top: max(8px, env(safe-area-inset-top)); width: 44px; height: 44px; border-radius: 50%; border: 0; padding: 0; cursor: pointer; background: conic-gradient(rgba(255, 233, 176, 0.95) calc(var(--p, 0) * 360deg), rgba(255, 255, 255, 0.42) 0); box-shadow: 0 4px 12px rgba(31, 42, 48, 0.18); touch-action: none; opacity: 0.85; }
#g-peg::after { content: ''; position: absolute; inset: 15px; border-radius: 50%; background: rgba(31, 42, 48, 0.42); }
#g-peg.glow { opacity: 1; transform: scale(1.7); transform-origin: 100% 0; box-shadow: 0 0 0 5px #f08a1c, 0 0 0 8px #3a2606, 0 0 30px 14px rgba(255, 190, 80, 0.9); }      /* 어른 손잡이가 밝아질 때는 크게, 누를 곳의 주황 테로(앞 칸의 도움과 한눈에 다르게) */
#g-peg { transition: box-shadow 1.6s ease, opacity 1.6s ease, transform 1.2s ease; }
#g-tip { position: fixed; z-index: 7; right: max(10px, env(safe-area-inset-right)); top: calc(max(8px, env(safe-area-inset-top)) + 52px); padding: 8px 12px; border-radius: 12px; background: rgba(255, 255, 255, 0.92); font-size: 14px; opacity: 0; pointer-events: none; transition: opacity 0.3s ease; }
#g-tip.on { opacity: 1; }
#g-panel { position: fixed; z-index: 8; right: max(10px, env(safe-area-inset-right)); top: calc(max(8px, env(safe-area-inset-top)) + 52px); width: min(380px, calc(100vw - 20px)); max-height: calc(100vh - 80px); overflow: auto; padding: 14px 16px 16px; box-sizing: border-box; border-radius: 18px; background: rgba(255, 255, 255, 0.96); box-shadow: 0 12px 40px rgba(31, 42, 48, 0.3); opacity: 0; pointer-events: none; transform: translateY(-8px); transition: opacity 0.3s ease, transform 0.3s ease; user-select: none; }
#g-panel.on { opacity: 1; pointer-events: auto; transform: none; }
#g-panel .g-close { float: right; min-height: 40px; margin: 0 0 6px 10px; padding: 4px 16px; border-radius: 999px; border: 1px solid rgba(31, 42, 48, 0.3); background: #fff; color: #1f2a30; font: inherit; font-weight: 700; font-size: 15px; cursor: pointer; }
#g-panel.side { right: calc(max(12px, env(safe-area-inset-right)) + 232px); top: calc(max(10px, env(safe-area-inset-top)) + max(7vh, 44px) + 10px); width: min(380px, calc(100vw - 256px)); }
.g-sw h3 { margin: 0 0 8px; font-size: 16px; }
.g-sw .row { display: grid; grid-template-columns: 5.2em 1fr; gap: 8px; align-items: center; margin-top: 8px; font-size: 14px; }
.g-sw .seg { display: flex; border-radius: 10px; overflow: hidden; border: 1px solid rgba(31, 42, 48, 0.22); }
.g-sw .seg button { flex: 1 1 0; min-height: 40px; padding: 4px 2px; border: 0; border-left: 1px solid rgba(31, 42, 48, 0.14); background: #fff; color: #1f2a30; font: 600 13.5px system-ui, 'Malgun Gothic', sans-serif; cursor: pointer; word-break: keep-all; }
.g-sw .seg button:first-child { border-left: 0; }
.g-sw .g-top { display: block; width: 100%; min-height: 46px; margin: 0 0 12px; padding: 8px 12px; border-radius: 12px; border: 1px solid #2f7f86; background: #2f7f86; color: #fff; font: 700 15.5px system-ui, 'Malgun Gothic', sans-serif; cursor: pointer; }
.g-sw .g-top:focus-visible { outline: 3px solid #f2c14e; outline-offset: 2px; }
.g-sw.small { margin: 12px 0 2px; text-align: left; }
.g-sw.small h3 { font-size: 13px; margin-bottom: 2px; opacity: 0.75; }
.g-sw.small .row { margin-top: 5px; font-size: 13px; }
.g-sw.small .seg button { min-height: 34px; font-size: 12.5px; }
.g-sw .seg button[aria-pressed="true"] { background: #1f2a30; color: #fff; }
.g-sw .seg button:focus-visible { outline: 3px solid #f2c14e; outline-offset: -3px; }
.resting #g-now, .resting #g-ask, .resting #g-mini, .resting .g-bub { opacity: 0 !important; pointer-events: none; }
`;
const FACE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='15' r='8' fill='%237f949c'/%3E%3Cpath d='M5 40c0-10 7-15 15-15s15 5 15 15z' fill='%237f949c'/%3E%3C/svg%3E\")";
const SWITCHES = [
  { k: 'card', name: '할 일 카드', v: [['on', '보이기'], ['first', '처음에만'], ['off', '안 보이기']] },
  { k: 'text', name: '글씨', v: [['0', '없음'], ['word', '낱말'], ['sentence', '문장']] },
  { k: 'voice', name: '말소리', v: [['0', '끔'], ['1', '켬']] },
  { k: 'ask', name: '물어보기', v: [['always', '늘 보이기'], ['stuck', '막힐 때만'], ['off', '없음']] },
];
const pickOf = (sw, v) => (sw.v.some((x) => x[0] === v) ? v : null);

// 처음 값을 정한다: 주소 → 창이 기억한 것 → 처음 값. demo 는 시연 기억(없어도 된다)
export function guideState(q, demo, first = {}) {
  const mem = (demo && demo.get().guide) || {}, out = {};
  const base = { card: 'on', text: 'word', voice: '1', ask: 'stuck', ...first };
  for (const sw of SWITCHES) out[sw.k] = pickOf(sw, q.get(sw.k)) || pickOf(sw, mem[sw.k] != null ? String(mem[sw.k]) : null) || base[sw.k];
  return out;
}

export function createGuide(o) {
  // o: { q, demo, data, muted(), first, stepImg(key), under(): [el…], onAsk(ask, n, key), onChange(st, k), extra: [{ k, name, v, get, set }], hasPeg }
  const mute = () => !!(o.muted && o.muted());
  const st = guideState(o.q, o.demo, o.first);
  let data = o.data, key = null, goalOn = false, goalImg = '', askOn = false, stuck = false, busy = false, hidden = false;
  const asked = {}, askN = {};
  if (!document.getElementById('g-css')) { const s = document.createElement('style'); s.id = 'g-css'; s.textContent = CSS; document.head.append(s); }
  const el = (tag, id, cls = '') => { const e = document.createElement(tag); if (id) e.id = id; e.className = ('g-any ' + cls).trim(); document.body.append(e); return e; };
  const now = el('div', 'g-now'); now.setAttribute('aria-live', 'polite'); const nowImg = new Image(); nowImg.alt = ''; const nowT = document.createElement('b'); now.append(nowImg, nowT);
  const mini = el('button', 'g-mini'); mini.type = 'button'; mini.setAttribute('aria-label', '할 일 다시 보기'); const miniImg = new Image(); miniImg.alt = ''; const miniP = document.createElement('i'); miniP.className = 'pr one'; mini.append(miniImg, miniP);
  const card = el('div', 'g-card'); const cardB = document.createElement('button'); cardB.type = 'button'; const cardImg = new Image(); cardImg.alt = ''; const cardT = document.createElement('b'); const cardP = document.createElement('i'); cardP.className = 'pr'; cardB.append(cardImg, cardT, cardP); card.append(cardB);
  const ask = el('button', 'g-ask'); ask.type = 'button'; const face = document.createElement('span'); face.className = 'face'; const askT = document.createElement('b'); const askQ = document.createElement('i'); ask.append(face, askT, askQ);

  // ── 글씨 · 말소리는 연출 설정의 값이다
  const TEXT = { 0: 0, word: 1, sentence: 2 };
  function applySense() { const cur = sense.get(); sense.set({ express: TEXT[st.text], sound: st.voice === '1' ? Math.max(cur.sound, 2) : Math.min(cur.sound, 1) }); }
  applySense();
  const words = (x) => (!x || st.text === '0' ? '' : st.text === 'sentence' ? (x.s || x.w || '') : (x.w || x.s || ''));
  const talk = (t, who) => (mute() || st.voice !== '1' || !t ? Promise.resolve(false) : sound.talk(t, who));
  let lastSaid = '', lastAt = -1e9;
  const sayOnce = (t) => { const n = performance.now(); if (!t || (t === lastSaid && n - lastAt < 6000)) return; lastSaid = t; lastAt = n; talk(t, 'guide'); };

  // ── 지금 할 일 줄
  let restT = 0;
  function drawNow(fresh) {
    const e = data && data.steps && data.steps[key], t = words(e);
    if (!e || !t || hidden) { now.classList.remove('on'); return; }
    const src = e.img || (o.stepImg && o.stepImg(key)) || ''; if (src) { nowImg.src = src; nowImg.hidden = false; } else nowImg.hidden = true;
    nowT.textContent = t; now.classList.toggle('sent', st.text === 'sentence'); now.classList.add('on'); now.classList.remove('long'); if (now.scrollWidth > now.clientWidth + 1) now.classList.add('long');      // 이름 셋처럼 긴 것은 작게 두 줄로(옆 단추를 덮지 않게)
    if (fresh) { now.classList.remove('rest'); clearTimeout(restT); restT = setTimeout(() => now.classList.add('rest'), 2600); }
  }
  // ── 할 일 카드
  let cardT0 = 0;
  const dock = () => { card.classList.remove('on'); clearTimeout(cardT0); mini.classList.toggle('on', goalOn && st.card === 'on' && !!goalImg && !hidden); };
  function showBig(speak) {
    const g = data && data.goal; if (!g) return;
    if (L.items) drawList();
    cardImg.src = goalImg || g.img || ''; cardImg.classList.toggle('wide', !!g.wide); cardT.textContent = words({ w: g.w, s: g.w }); cardP.textContent = L.items ? '' : g.price || ''; miniP.textContent = L.items ? '' : g.price || ''; cardB.setAttribute('aria-label', g.s || g.w || '할 일');
    card.classList.add('on'); mini.classList.remove('on'); if (speak) sayOnce(g.s); clearTimeout(cardT0); cardT0 = setTimeout(dock, 3000);
  }
  // ── 목록 카드: 살 것이 둘 · 셋일 때 할 일 카드 대신 뜬다(같은 자리 · 같은 몸짓). items: [{ img, w, wide }] · 바구니 그림(담긴 것이 보이는 그림)은 장면이 찍어 건넨다
  const L = { items: null, at: 0, got: [], bk: '' }, lrow = document.createElement('div'); lrow.className = 'lrow'; cardB.append(lrow);
  function drawList() {
    const on = !!L.items; mini.classList.toggle('list', on); card.classList.toggle('list', on); mini.querySelectorAll('.it, .bk, .pr:not(.one)').forEach((e) => e.remove()); miniP.textContent = on ? '' : (data && data.goal && data.goal.price) || ''; lrow.replaceChildren(); if (!on) return;
    lrow.style.setProperty('--n', L.items.length + 1);
    L.items.forEach((it, i) => { if (it.gone) return;      /* 오늘 사지 않게 된 칸은 목록에서 빠진다(자리도 남지 않는다) */
      const cls = 'it' + (L.got[i] ? ' got' : i === L.at ? ' cur' : '');
      const m = new Image(); m.alt = ''; m.src = it.img; m.className = cls; mini.append(m); if (it.price) { const pr = document.createElement('i'); pr.className = 'pr'; pr.textContent = it.price; mini.append(pr); }
      const f = document.createElement('span'); f.className = cls; const im = new Image(); im.alt = ''; im.src = it.img; const t = document.createElement('b'); t.textContent = words({ w: it.w, s: it.w }); f.append(im, t); if (it.price) { const pr = document.createElement('i'); pr.className = 'pr'; pr.textContent = it.price; f.append(pr); } lrow.append(f); });
    const mb = new Image(); mb.alt = ''; mb.className = 'bk'; if (L.bk) mb.src = L.bk; mini.append(mb);
    const fb = document.createElement('span'); fb.className = 'bk'; const ib = new Image(); ib.alt = ''; if (L.bk) ib.src = L.bk; fb.append(ib); lrow.append(fb);
    mini.setAttribute('aria-label', `살 것 목록 다시 보기. ${L.items.map((it, i) => (it.gone ? '' : it.w + (L.got[i] ? '(담음)' : i === L.at ? '(지금 찾을 것)' : ''))).filter(Boolean).join(', ')}`);
  }
  cardB.addEventListener('click', dock); card.addEventListener('click', (e) => { if (e.target === card) dock(); });
  mini.addEventListener('click', () => { lastSaid = ''; showBig(true); });

  // ── 물어보기 단추
  function drawAsk() {
    const e = data && data.steps && data.steps[key], a = e && e.ask, on = !!a && !busy && !hidden && (a.must || (st.ask !== 'off' && (st.ask === 'always' || stuck || a.always)));      // a.must: 물어봐야만 나아가는 걸음(편의점의 「다 팔렸어요」). 물어보기를 꺼 두었어도 단추가 스스로 나온다
    askOn = on; ask.classList.toggle('on', on); if (!a) return;
    const t = st.text === '0' ? '' : a.q; askT.textContent = t; askQ.textContent = t ? '' : '?'; ask.classList.toggle('pic', !t); ask.setAttribute('aria-label', a.q);
    const f = (o.face && o.face(a.who)) || ''; face.style.backgroundImage = f ? `url("${f}")` : FACE;
  }
  ask.addEventListener('click', () => {
    const e = data && data.steps && data.steps[key], a = e && e.ask; if (!a || busy) return;
    askN[key] = (askN[key] || 0) + 1; asked[key] = true; o.onAsk && o.onAsk(a, askN[key], key);
  });

  // ── 말풍선: 장면 속 한 점(at 이 화면 자리를 돌려준다)이나 화면 가장자리(edge)에 뜬다. 말이 끝나고 2초 뒤 사라진다
  const bubs = [];
  function bubble(b) {
    // b: { text, who: 'kid'|'adult'|'guide', at(): [x, y]|null, edge: 'right'|'left', img }
    const e = el('div', '', 'g-bub ' + (b.who === 'adult' || b.who === 'slow' ? 'adult' : '') + (b.edge ? ' edge' : ''));
    if (st.text === '0') { if (b.img) { const im = new Image(); im.src = b.img; im.alt = ''; e.append(im); } e.append(b.mark || (b.who === 'kid' ? '?' : '!')); e.setAttribute('aria-label', b.text); } else e.textContent = b.text;
    const it = { e, b, t: 0, life: sound.span(b.text) + 2, live: true }; bubs.push(it); place(it); requestAnimationFrame(() => e.classList.add('on'));
    talk(b.text, b.who || 'guide').then((ok) => { if (ok) it.life = Math.min(it.life, it.t + 2); });
    return sound.span(b.text);
  }
  // 앞의 말이 지금 화면과 맞지 않게 되었을 때(장면이 부른다): 떠 있는 말풍선을 곧 거둔다
  function bubbleOff(who) { for (const it of bubs) if (it.live && (!who || (typeof who === 'function' ? who(it.b) : it.b.who === who))) it.life = Math.min(it.life, it.t + 0.2); }
  function place(it) {
    const { e, b } = it, w = e.offsetWidth, h = e.offsetHeight, W = window.innerWidth, H = window.innerHeight;
    if (b.edge) { e.style.transform = `translate(${b.edge === 'left' ? 16 : W - w - 16}px, ${Math.round(H * 0.3)}px)`; return; }
    const p = b.at && b.at(); if (!p) return; const top = H * 0.13;
    // 머리 위에 자리가 없으면(머리가 화면 위쪽에 닿아 있으면) 얼굴을 덮지 않게 머리 옆에 뜬다. 장면이 머리의 크기(p[2], 화면 픽셀)를 알려 줄 때만
    if (p[2] > 0 && p[1] - h - H * 0.03 < top) { const r = p[2], left = p[0] - r * 0.75 - H * 0.03 - w >= 12, sx = left ? p[0] - r * 0.75 - H * 0.03 - w : Math.min(W - w - 12, p[0] + r * 0.75 + H * 0.03), sy = Math.max(top, Math.min(H - h - 12, p[1] + r * 0.55 - h / 2));
      e.classList.add('side'); e.classList.toggle('sl', !left); e.style.transform = `translate(${Math.round(sx)}px, ${Math.round(sy)}px)`; e.style.setProperty('--tailY', Math.max(18, Math.min(82, ((p[1] + r * 0.55 - sy) / h) * 100)) + '%'); return; }
    e.classList.remove('side', 'sl');
    const x = Math.max(12, Math.min(W - w - 12, p[0] - w / 2)), y = Math.max(top, Math.min(H - h - 12, p[1] - h - H * 0.03));
    e.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; e.style.setProperty('--tail', Math.max(14, Math.min(86, ((p[0] - x) / w) * 100)) + '%');
  }

  // ── 「보이는 것」 판: 스위치 넷(+ 장면이 더하는 것). 누르면 그 자리에서 바뀐다
  const extra = o.extra || [];
  function set(k, v, keep = true) {
    const sw = SWITCHES.find((x) => x.k === k); if (!sw || !pickOf(sw, v) || st[k] === v) return;
    st[k] = v; if (keep && o.demo) o.demo.setGuide({ [k]: v });
    if (k === 'text' || k === 'voice') applySense(); if (k === 'voice' && v === '0') sound.hush();
    drawNow(false); dock(); drawAsk(); paint(); o.onChange && o.onChange({ ...st }, k);
  }
  const boxes = [];
  function switches(host, small) {
    const box = document.createElement('div'); box.className = 'g-any g-sw' + (small ? ' small' : '');
    // 장면이 판 맨 위에 두는 단추(예: 편의점의 「살 것 정하기」). 소개 판의 작은 스위치에는 넣지 않는다
    if (!small) for (const t of o.top || []) { const b = document.createElement('button'); b.type = 'button'; b.className = 'g-top'; b.textContent = t.name; b.onclick = () => t.go(); box.append(b); }
    const h = document.createElement('h3'); h.textContent = '보이는 것'; box.append(h);
    for (const sw of [...SWITCHES, ...extra]) {
      const row = document.createElement('div'); row.className = 'row'; const lab = document.createElement('span'); lab.textContent = sw.name; const seg = document.createElement('div'); seg.className = 'seg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', sw.name);
      for (const [v, name] of sw.v) { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.dataset.k = sw.k; b.dataset.v = v; b.onclick = () => { if (sw.set) { sw.set(v); paint(); } else set(sw.k, v); }; seg.append(b); }
      row.append(lab, seg); box.append(row);
    }
    host.append(box); boxes.push(box); paint(); return box;
  }
  function paint() { for (const box of boxes) box.querySelectorAll('button[data-k]').forEach((b) => { const sw = extra.find((x) => x.k === b.dataset.k); b.setAttribute('aria-pressed', String((sw ? sw.get() : st[b.dataset.k]) === b.dataset.v)); }); }
  // 어른 손잡이(오른쪽 위, 꾹 0.6초). 장면에 이미 손잡이가 있으면(hasPeg) 그 선반에 판을 넣는다
  let panelOpen = false, closedAt = -1e9, openPanel = () => {};
  if (o.hasPeg) {       // 장면의 손잡이가 선반을 열 때 이 판도 같이 연다
    const panel = el('div', 'g-panel', 'side'); switches(panel);
    openPanel = (on) => { panelOpen = on; if (!on) closedAt = performance.now(); panel.classList.toggle('on', on); };
  } else {
    const peg = el('button', 'g-peg'); peg.type = 'button'; peg.setAttribute('aria-label', '어른 손잡이. 꾹 누르면 보이는 것을 고릅니다');
    const tip = el('div', 'g-tip'); tip.textContent = '어른이 꾹 눌러요'; const panel = el('div', 'g-panel'); switches(panel);
    { const x = document.createElement('button'); x.type = 'button'; x.className = 'g-close'; x.textContent = '닫기'; x.onclick = () => open(false); panel.prepend(x); }      // 판을 닫는 단추(바깥을 눌러도 닫히지만, 닫는 곳이 보여야 한다)
    let t0 = 0, raf = 0, tipT = 0;
    const open = (on) => { panelOpen = on; if (!on) closedAt = performance.now(); panel.classList.toggle('on', on); peg.style.setProperty('--p', 0); };
    const step = () => { const p = Math.min(1, (performance.now() - t0) / 620); peg.style.setProperty('--p', p); if (p >= 1) { t0 = 0; open(true); return; } raf = requestAnimationFrame(step); };
    peg.addEventListener('pointerdown', (e) => { e.preventDefault(); if (panelOpen) { open(false); return; } t0 = performance.now(); raf = requestAnimationFrame(step); });
    const up = () => { if (!t0) return; cancelAnimationFrame(raf); t0 = 0; peg.style.setProperty('--p', 0); tip.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => tip.classList.remove('on'), 2000); };
    peg.addEventListener('pointerup', up); peg.addEventListener('pointerleave', up); peg.addEventListener('pointercancel', up);
    peg.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(!panelOpen); } });
    document.addEventListener('pointerdown', (e) => { if (panelOpen && !panel.contains(e.target) && e.target !== peg) open(false); }, true);
  }

  return {
    state: st, set, switches, paint, openPanel: (on) => openPanel(on),
    get panelOpen() { return panelOpen; }, blocking: () => panelOpen || card.classList.contains('on') || performance.now() - closedAt < 450, get askOn() { return askOn; }, get cardOpen() { return card.classList.contains('on'); },
    words, sentence: (x) => (x ? x.s || x.w || '' : ''), span: (t) => sound.span(t), talk,
    setData(d) { data = d; drawNow(false); drawAsk(); if (!L.items) miniP.textContent = (d.goal && d.goal.price) || ''; if (goalOn) { goalImg = (d.goal && d.goal.img) || goalImg; miniImg.src = goalImg; } },
    // 할 일 카드. big 이면 이 층이 가운데에 크게 띄운다(장면이 스스로 크게 보여 주면 big 없이 부르고, 끝나면 dock 을 부른다)
    goal({ big = true, img = '' } = {}) {
      if (st.card === 'off' || !data || !data.goal) return false;
      goalOn = true; goalImg = img || data.goal.img || ''; miniImg.src = goalImg; if (!L.items) miniP.textContent = data.goal.price || '';
      if (big) showBig(true); else sayOnce(data.goal.s); return true;
    },
    dock, closeCard: dock,
    // 목록 카드. list(items, 바구니 그림) 로 켜고(null 이면 끈다), listAt(i) 지금 찾을 것, listGot(i, 바구니 그림) 담았다(그 그림이 바구니 그림 쪽으로 미끄러져 들어간다), listSet(i, { img, w }) 그 칸의 그림을 바꾼다, flash() 한 번 밝아진다
    list(items, bk = '') { L.items = items && items.length > 1 ? items.map((x) => ({ ...x })) : null; L.at = 0; L.got = []; L.bk = bk; drawList(); },
    listAt(i) { if (!L.items) return; L.at = i; drawList(); },
    // 그 칸은 오늘 사지 않는다(다 팔려서 다음에): 테가 걷히고 옅어지며 줄어든 뒤 목록에서 빠진다
    listDrop(i) { if (!L.items || !L.items[i] || L.items[i].gone) return; L.got[i] = true; const k = L.items.slice(0, i).filter((x) => !x.gone).length; for (const box of [mini, lrow]) { const e = box.querySelectorAll('.it')[k]; if (e) { e.classList.remove('cur'); e.classList.add('going'); const pr = e.nextElementSibling; if (pr && pr.classList.contains('pr')) pr.classList.add('going'); } } L.items[i].gone = true; setTimeout(drawList, 750); },
    listSet(i, it) { if (!L.items || !L.items[i]) return; Object.assign(L.items[i], it); drawList(); },
    listGot(i, bk = '') {
      if (!L.items || L.got[i]) return; const from = mini.querySelectorAll('.it')[L.items.slice(0, i).filter((x) => !x.gone).length], to = mini.querySelector('.bk');
      if (from && to && mini.classList.contains('on')) { const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), f = new Image(); f.alt = ''; f.src = from.src; f.className = 'g-fly'; f.style.width = a.width + 'px'; f.style.height = a.height + 'px'; f.style.transform = `translate(${a.left}px, ${a.top}px)`; document.body.append(f);
        requestAnimationFrame(() => requestAnimationFrame(() => { f.style.transform = `translate(${b.left + b.width / 2 - a.width / 2}px, ${b.top + b.height / 2 - a.height / 2}px) scale(0.45)`; f.style.opacity = '0'; })); setTimeout(() => f.remove(), 1100); }
      L.got[i] = true; if (bk) L.bk = bk; setTimeout(drawList, from && to ? 650 : 0);
    },
    flash() { mini.classList.remove('flash'); void mini.offsetWidth; mini.classList.add('flash'); },
    get listState() { return L; },
    // 단계가 바뀜
    step(k) { if (k === key) return; key = k; stuck = false; const e = data && data.steps && data.steps[k]; drawNow(true); drawAsk(); if (e) sayOnce(e.s); },
    // 틀마다: 막혔는지(도움 1단계의 기다림이 끝났는지)를 듣고 단추를 띄운다. 단추가 떠 있는 동안 자동 도움이 늦춰질 초를 돌려준다
    tick(dt, s = {}) {
      if (!stuck && s.stuck) { stuck = true; drawAsk(); }
      if (busy !== !!s.busy) { busy = !!s.busy; drawAsk(); }
      for (const it of bubs) { it.t += dt; place(it); if (it.live && it.t > it.life) { it.live = false; it.e.classList.remove('on'); setTimeout(() => it.e.remove(), 500); } }
      for (let i = bubs.length - 1; i >= 0; i--) if (!bubs[i].live) bubs.splice(i, 1);
      const u = o.under ? o.under() : 0; now.style.bottom = u > 0 ? `${Math.round(u)}px` : ''; ask.classList.toggle('up', !!(o.askUp && o.askUp()));
      const e = data && data.steps && data.steps[key]; return askOn || (st.ask !== 'off' && e && e.ask) ? 3 : 0;      // 물어볼 것이 있는 단계에서는 처음부터 한 박자 늦춘다(단추가 뜨는 틀에 도움이 깜빡 올랐다 내리지 않게)
    },
    bubble, bubbleOff,
    // 어른 손잡이를 은은히 밝힌다(고르기에서 오래 기다릴 때: 어른이 볼 차례라는 것. 대신 골라 주지는 않는다)
    peg(on) { const p = document.getElementById('g-peg'); if (p) p.classList.toggle('glow', !!on); },
    asked: (k) => !!asked[k], askCount: (k) => askN[k] || 0,
    // 끝 화면 · 쉬기처럼 얹은 것을 치울 때
    hide(on) { hidden = on; drawNow(false); dock(); drawAsk(); if (on) card.classList.remove('on'); },
    label: () => `${{ 0: '글씨 없음', word: '낱말', sentence: '문장' }[st.text]} · 말소리 ${st.voice === '1' ? '켬' : '끔'}`,
  };
}
