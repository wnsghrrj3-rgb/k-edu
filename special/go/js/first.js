// 처음 쓸 때(돌보는 사람에게 세 장, 30초) · 이럴 땐 이렇게 · 더 많은 말이 필요하면(설계 10장 · 15장).
// 처음 안내 맨 끝에 한 번 묻는다: 「이 폰에 차림을 남길까요?」 남겨요 / 남기지 않아요(11장).
import { FIRST, TIPS, CARD, sayOf } from './data.js';
import { h, esc, cardEl } from './ui.js';
import { voice } from './voice.js';
import { store } from './store.js';
import { go } from './app.js';

const CSS = `
.fs { padding: 0 16px; }
.fs .dots { display: flex; gap: 6px; padding: 18px 2px 0; }
.fs .dots i { width: 28px; height: 6px; border-radius: 3px; background: rgba(30,42,49,0.15); }
.fs .dots i.on { background: var(--key); }
.fs .say { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: center; gap: 18px; }
.fs .say p { margin: 0; font-size: clamp(24px, 7vw, 36px); font-weight: 800; line-height: 1.4; letter-spacing: -0.03em; word-break: keep-all; }
.fs .say .try { align-self: center; width: min(56vw, 220px); height: min(56vw, 220px); }
.fs .say small { font-size: 16px; color: var(--soft); line-height: 1.5; word-break: keep-all; }
.fs .acts { flex: 0 0 auto; display: grid; grid-template-columns: 1fr 2fr; gap: 8px; padding-bottom: 12px; }
.fs .acts.one { grid-template-columns: 1fr; }
.fs .keep { display: grid; gap: 8px; }
.fs .keep button { text-align: left; min-height: 84px; padding: 12px 16px; border-radius: 16px; background: #fff; border: 2px solid var(--line); }
.fs .keep button b { display: block; font-size: 19px; }
.fs .keep button span { display: block; font-size: 14px; color: var(--soft); margin-top: 3px; line-height: 1.45; word-break: keep-all; }
.tp .tip { background: #fff; border-radius: 16px; padding: 14px 16px; border: 1px solid var(--line); margin-top: 10px; }
.tp .tip b { display: block; font-size: 18px; }
.tp .tip p { margin: 6px 0 0; font-size: 16px; line-height: 1.55; color: rgba(30,42,49,0.85); word-break: keep-all; }
@media (orientation: landscape) and (max-height: 560px) { .fs .say { flex-direction: row; align-items: center; } .fs .say .try { width: 150px; height: 150px; flex: 0 0 auto; } .fs .say p { font-size: 24px; } }`;
let styled = false;
const ask = () => store.get().seen;      // 처음 안내를 마쳤는지(남겨요일 때만 폰에 남는다)

export function screen(name) {
  if (!styled) { document.head.append(h(`<style>${CSS}</style>`)); styled = true; }
  if (name === 'tips') return tips();
  if (name === 'apps') return apps();
  return first();
}

function first() {
  let el, i = 0;
  function render() {
    el.className = 'screen fs'; el.innerHTML = '';
    el.append(h(`<div class="dots" aria-label="${i + 1} / 4">${[0, 1, 2, 3].map((k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>`));
    const say = h('<div class="say"></div>'); el.append(say);
    if (i < 3) {
      say.append(h(`<p>${esc(FIRST[i])}</p>`));
      if (i === 0) { const c = cardEl(CARD.help, 'aria-label="도와주세요" data-try'); c.classList.add('try'); c.onclick = (e) => { voice.mark(e.timeStamp); voice.say(sayOf(CARD.help), 'child'); c.animate([{ transform: 'scale(1.06)' }, { transform: 'none' }], 250); }; say.append(c); say.append(h('<small>누르면 아이 목소리로 말해요.</small>')); }
      if (i === 1) say.append(h('<small>「배고파?」 하고 물으면서 「배고파요」를 같이 눌러요. 누가 누르든 괜찮아요.</small>'));
      if (i === 2) say.append(h('<small>누르면 화면 위에 「이렇게 해 주세요」 한 줄이 떠요. 익숙해지면 차림에서 끌 수 있어요.</small>'));
      const a = h(`<div class="acts"><button class="btn ghost" data-skip>${i ? '앞' : '건너뛰기'}</button><button class="btn" data-next>다음</button></div>`);
      a.querySelector('[data-skip]').onclick = () => { if (i) { i--; render(); } else finish(); };
      a.querySelector('[data-next]').onclick = () => { i++; render(); };
      el.append(a);
    } else {
      say.append(h('<p>이 폰에 차림을 남길까요?</p>'));
      const k = h(`<div class="keep"><button data-keep="1"><b>남겨요</b><span>고른 판 · 단계 · 연락 카드가 이 폰에 남아요. 다시 열어도 그대로예요.</span></button>
        <button data-keep="0"><b>남기지 않아요</b><span>창을 닫으면 처음 값으로 돌아가요. 여러 사람이 같이 쓰는 폰이면 이쪽이 좋아요.</span></button></div>`);
      k.querySelectorAll('[data-keep]').forEach((b) => (b.onclick = () => { store.setKeep(b.dataset.keep === '1'); finish(); }));
      say.append(k); say.append(h('<small>어느 쪽이든 무엇을 몇 번 눌렀는지는 적지 않고, 이 폰 밖으로 아무것도 보내지 않아요. 차림에서 언제든 바꿀 수 있어요.</small>'));
    }
  }
  const finish = () => { store.set({ seen: true }); go('talk'); };
  return { mount(e) { el = e; render(); }, state: () => ({ page: i }) };
}

function tips() {
  return {
    mount(el) {
      el.classList.add('scroll', 'tp');
      const w = h('<div class="wrap"><div class="head"><h1>이럴 땐 이렇게</h1></div></div>');
      for (const [q, a] of TIPS) w.append(h(`<div class="tip"><b>${esc(q)}</b><p>${esc(a)}</p></div>`));
      el.append(w);
    },
  };
}

function apps() {
  return {
    mount(el) {
      el.classList.add('scroll', 'tp');
      el.append(h(`<div class="wrap"><div class="head"><h1>더 많은 말이 필요하면</h1><p>길잡이는 급할 때 쓰는 스무 장이에요. 낱말을 이어 문장을 만드는 큰 말판이 필요하면 따로 나온 앱을 쓰세요.</p></div>
        <div class="tip"><b>앱 가게에서 찾는 말</b><p>「AAC」 또는 「보완대체의사소통」</p></div>
        <div class="tip"><b>무료로 쓸 수 있는 것</b><p>나의 AAC (한국어 앱) · Cboard (웹, 여러 나라 말)</p></div>
        <p class="note" style="margin-top:12px">길잡이에서 쓰던 카드와 같은 낱말로 시작하면 아이가 덜 헷갈려요.</p></div>`));
    },
  };
}
export { ask as seen };
