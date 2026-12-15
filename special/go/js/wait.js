// 기다려요(설계 6장). 둥근 그림이 조용히 줄어든다(1 · 3 · 5 · 10분, 숫자 없음). 그 아래에 「다음」 카드가 늘 같이 보인다.
// 다 줄면 부드러운 소리 한 번 + 「다음」 카드가 커지고 「다음은 ○○.」. 「조금 더」(1분)와 「끝내기」는 꾹 눌러서(돌보는 사람만). 화면이 꺼지지 않게 한다.
import { NEXTS, NEXT, WAIT_MIN, nextSay } from './data.js';
import { h, esc, cardEl, sheet, holdable, keepAwake } from './ui.js';
import { voice } from './voice.js';
import { nextPlan } from './next.js';

const T = (window.__go = window.__go || {});
const SPEED = +(new URLSearchParams(location.search).get('speed') || 1);      // 확인할 때만: ?speed=60 이면 1분이 1초
const CSS = `
.wt { padding: 0 14px; }
.wt .top { flex: 0 0 auto; padding: 14px 2px 6px; }
.wt .top h1 { margin: 0; font-size: 15px; font-weight: 800; color: var(--soft); }
.wt .setup { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: flex-end; gap: 10px; padding-bottom: 10px; }
.wt .setup h2 { margin: 0 2px; font-size: 17px; }
.wt .mins { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.wt .mins button { min-height: 72px; border-radius: 16px; background: #fff; border: 2px solid var(--line); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font-weight: 800; font-size: 17px; }
.wt .mins button[aria-pressed="true"] { border-color: var(--key); background: #EAF4F4; }
.wt .mins i { display: block; border-radius: 50%; background: conic-gradient(#2F7F86 var(--p), #DCE9EA 0); }
.wt .nextpick { display: flex; gap: 10px; align-items: stretch; }
.wt .nextpick .card { width: 110px; height: 96px; flex: 0 0 auto; }
.wt .nextpick .btn { flex: 1 1 auto; }
.wt .run { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; align-items: center; gap: 12px; padding-bottom: 8px; }
.wt .pie { flex: 1 1 auto; min-height: 0; aspect-ratio: 1; max-width: 100%; border-radius: 50%; background: conic-gradient(#2F7F86 calc(var(--p) * 1turn), #E3ECEC 0); box-shadow: inset 0 0 0 10px #fff, 0 4px 18px rgba(30,42,49,0.1); transition: background 0.3s linear; }
.wt .under { flex: 0 0 auto; width: 100%; display: flex; flex-direction: column; align-items: center; gap: 6px; }
.wt .under small { font-size: 15px; font-weight: 800; color: var(--soft); }
.wt .under .card { width: min(62vw, 230px); height: min(36vw, 150px); }
.wt .under .card.art .pic { object-fit: cover; padding: 0; }
.wt .ctl { width: 100%; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.wt .ctl .btn { font-size: 16px; }
.wt.end .under .card { width: min(80vw, 320px); height: min(56vw, 230px); animation: grow 0.35s ease-out; }
.wt.end .pie { opacity: 0.25; }
@media (orientation: landscape) and (max-height: 560px) {
  .wt .top { padding: 8px 2px 2px; }
  .wt .run { display: grid; grid-template-columns: auto 1fr; grid-template-rows: 1fr auto; align-items: center; column-gap: 16px; }
  .wt .pie { grid-row: 1 / 3; flex: none; height: calc(100dvh - 56px); width: auto; }
  .wt .under, .wt .ctl { grid-column: 2; }
  .wt .under .card, .wt.end .under .card { width: min(100%, 280px); height: 150px; }
  .wt .setup { justify-content: flex-start; overflow-y: auto; }
}}`;
let styled = false;

export function screen() {
  if (!styled) { document.head.append(h(`<style>${CSS}</style>`)); styled = true; }
  let el, min = 3, nx = null, end = 0, total = 0, raf = 0, iv = 0, over = false;
  const plan = nextPlan(); nx = plan[1] || plan[0] || null;
  function setup() {
    stop(); el.className = 'screen wt'; el.innerHTML = '';
    el.append(h('<div class="top"><h1>기다려요</h1></div>'));
    const s = h(`<div class="setup"><h2>얼마나 기다려요?</h2><div class="mins">${WAIT_MIN.map((m) => `<button data-min="${m}" aria-pressed="${m === min}"><i style="--p:${Math.round((m / 10) * 100)}%;width:${16 + m * 1.6}px;height:${16 + m * 1.6}px"></i><span>${m}분</span></button>`).join('')}</div>
      <h2>다 기다리면 무엇이 와요?</h2><div class="nextpick"></div><button class="btn wide" data-go>시작</button></div>`);
    s.querySelectorAll('[data-min]').forEach((b) => (b.onclick = () => { min = +b.dataset.min; s.querySelectorAll('[data-min]').forEach((x) => x.setAttribute('aria-pressed', x === b)); }));
    const np = s.querySelector('.nextpick');
    const showNext = () => { np.innerHTML = ''; if (nx) np.append(cardEl({ ...NEXT[nx], g: 'next' }, 'tabindex="-1"')); const b = h(`<button class="btn ghost">${nx ? '바꾸기' : '「다음」 카드 고르기'}</button>`); b.onclick = choose; np.append(b); };
    const choose = () => { const g = h('<div class="pick"></div>'); for (const c of NEXTS) { const b = cardEl({ ...c, g: 'next' }); b.onclick = () => { nx = c.key; sheet.close(); showNext(); }; g.append(b); } sheet.open('다 기다리면 올 것', g); };
    showNext();
    s.querySelector('[data-go]').onclick = () => { if (!nx) return choose(); start(); };
    el.append(s);
  }
  function start() {
    total = min * 60000; end = Date.now() + total / SPEED; over = false;
    el.className = 'screen wt'; el.innerHTML = '';
    el.append(h('<div class="top"><h1>기다려요</h1></div>'));
    const r = h(`<div class="run"><div class="pie" role="img" aria-label="기다리는 시간" style="--p:1"></div><div class="under"><small>다음</small></div>
      <div class="ctl"><button class="btn ghost" data-more>조금 더 (꾹)</button><button class="btn ghost" data-stop>끝내기 (꾹)</button></div></div>`);
    const nc = cardEl({ ...NEXT[nx], g: 'next' }, `aria-label="다음 ${esc(NEXT[nx].w)}"`); nc.onclick = (ev) => { voice.mark(ev.timeStamp); voice.say(NEXT[nx].w + '.', 'guide'); };
    r.querySelector('.under').append(nc);
    holdable(r.querySelector('[data-more]'), () => { const left = Math.max(0, end - Date.now()) * SPEED + 60000; total = Math.max(total, left); end = Date.now() + left / SPEED; if (over) { over = false; el.classList.remove('end'); } tick(); });
    holdable(r.querySelector('[data-stop]'), () => setup());
    el.append(r);
    keepAwake(true).then((ok) => (T.awakeOk = ok));
    const loop = () => { tick(); raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
    iv = setInterval(tick, 500);      // 화면이 가려져도 시간은 간다(돌아오면 바로 맞춘다)
  }
  function tick() {
    const left = Math.max(0, end - Date.now()) * SPEED, p = total ? left / total : 0;
    const pie = el.querySelector('.pie'); if (pie) pie.style.setProperty('--p', p.toFixed(4));
    if (left <= 0 && !over) { over = true; el.classList.add('end'); voice.chime('soft'); setTimeout(() => voice.say(nextSay(NEXT[nx]), 'guide'), 900); T.waitDone = (T.waitDone || 0) + 1; }
  }
  function stop() { cancelAnimationFrame(raf); clearInterval(iv); }
  return {
    mount(e, arg) { el = e; if (arg && NEXT[arg]) nx = arg; setup(); voice.preload('next'); },
    unmount() { stop(); sheet.close(); },
    state: () => ({ running: !!el.querySelector('.pie'), over, p: +(el.querySelector('.pie')?.style.getPropertyValue('--p') || 0), next: nx, nextShown: !!el.querySelector('.under .card'), awake: T.awakeOk }),
  };
}
