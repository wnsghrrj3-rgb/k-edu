// 찾아요(설계 9장, 써 보는 조각). 곳을 고르면 찾을 것이 한 장씩 뜨고 말소리로 알려 준다(「우유 찾아요.」).
// 아이는 화면이 아니라 둘레를 본다. 찾으면 아이나 어른이 카드를 누른다 → 짧은 소리 + 다음 카드. 점수 · 시간 재기 · 틀림 없음. 못 찾으면 「다음」.
// 낮은 단계: 돌보는 사람이 눈앞의 것을 사진으로 찍어 「이거 찾아요」 한 장으로.
import { FIND, findSay, FIND_THIS, FIND_DONE } from './data.js';
import { h, esc, cardEl } from './ui.js';
import { voice } from './voice.js';
import { store } from './store.js';
import { shrink } from './look.js';

const CSS = `
.fd { padding: 0 14px; }
.fd .top { flex: 0 0 auto; padding: 14px 2px 6px; display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.fd .top h1 { margin: 0; font-size: 15px; font-weight: 800; color: var(--soft); }
.fd .top small { font-size: 12px; color: var(--soft); background: #fff; border: 1px solid var(--line); border-radius: 8px; padding: 2px 8px; white-space: nowrap; }
.fd .choose { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: flex-end; gap: 10px; padding-bottom: 12px; }
.fd .choose p { margin: 0 2px auto; padding-top: 18%; font-size: 18px; line-height: 1.5; color: var(--soft); word-break: keep-all; }
.fd .places { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.fd .places button { min-height: 96px; border-radius: 18px; background: #fff; border: 2px solid var(--line); font-size: 24px; font-weight: 800; }
.fd label.photo { display: flex; align-items: center; justify-content: center; min-height: 64px; border-radius: 16px; border: 2px dashed rgba(30,42,49,0.25); font-weight: 800; font-size: 17px; cursor: pointer; text-align: center; padding: 0 12px; }
.fd label.photo input { position: absolute; width: 1px; height: 1px; opacity: 0; }
.fd .play { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: 10px; padding-bottom: 12px; }
.fd .play .card { flex: 1 1 auto; width: 100%; }
.fd .play .card .w { --max: 80px; }
.fd .play .card.found { animation: found 0.5s ease-out; }
.fd .play .card.art .pic { object-fit: cover; padding: 0; }
@keyframes found { 40% { transform: scale(1.04); background: #E5F4EA; } }
.fd .play .acts { flex: 0 0 auto; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.fd .play .say { flex: 0 0 auto; text-align: center; font-size: 15px; color: var(--soft); }
.fd .end { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: flex-end; gap: 10px; padding-bottom: 12px; }
.fd .end .big { margin: auto 0; text-align: center; font-size: 40px; font-weight: 800; }
@media (orientation: landscape) and (max-height: 560px) { .fd .places { grid-template-columns: repeat(4, 1fr); } .fd .choose p { padding-top: 0; } .fd .play { flex-direction: row; } .fd .play .acts { grid-template-columns: 1fr; width: 200px; align-content: end; } .fd .play .say { display: none; } }`;
let styled = false;
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function screen() {
  if (!styled) { document.head.append(h(`<style>${CSS}</style>`)); styled = true; }
  let el, list = [], i = 0, place = null, found = 0, skipped = 0, t = 0;
  const top = () => h('<div class="top"><h1>찾아요</h1><small>써 보는 조각이에요</small></div>');
  function choose() {
    clearTimeout(t); place = null; el.className = 'screen fd'; el.innerHTML = ''; el.append(top());
    const c = h(`<div class="choose"><p>어디에 가요? 고르면 찾을 것을 말소리로 하나씩 알려 줘요. 화면 말고 둘레를 같이 봐요.</p>
      <div class="places">${FIND.map((f) => `<button data-place="${f.key}">${esc(f.w)}</button>`).join('')}</div>
      <label class="photo">눈앞의 것을 찍어서 「이거 찾아요」<input type="file" accept="image/*" capture="environment" data-file></label></div>`);
    c.querySelectorAll('[data-place]').forEach((b) => (b.onclick = () => start(FIND.find((f) => f.key === b.dataset.place))));
    c.querySelector('[data-file]').addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; const src = await shrink(f); if (src) { store.set({ findPhoto: src }, true); startPhoto(src); } });
    el.append(c);
  }
  function start(f) { place = f.key; list = shuffle(f.items).slice(0, 5).map((w) => ({ w })); i = 0; found = 0; skipped = 0; show(); }
  function startPhoto(src) { place = 'photo'; list = [{ w: '이거', src }]; i = 0; found = 0; skipped = 0; show(); }
  function show() {
    clearTimeout(t);
    if (i >= list.length) return end();
    const it = list[i]; el.className = 'screen fd'; el.innerHTML = ''; el.append(top());
    const p = h(`<div class="play"><div class="say">찾으면 카드를 눌러요</div><div class="acts"><button class="btn ghost" data-skip>다음</button><button class="btn ghost" data-stop>그만</button></div></div>`);
    const card = cardEl({ key: 'f_' + i, w: it.w, g: 'next', img: it.src }, `aria-label="${esc(it.w)} 찾았어요"`);
    card.onclick = (e) => { voice.mark(e.timeStamp); hit(card); };
    p.prepend(card); el.append(p);
    p.querySelector('[data-skip]').onclick = () => { skipped++; i++; show(); };
    p.querySelector('[data-stop]').onclick = () => choose();
    voice.say(it.src ? FIND_THIS : findSay(it.w), 'guide');
  }
  function hit(card) { if (card.classList.contains('found')) return; card.classList.add('found'); voice.chime('found'); found++; t = setTimeout(() => { i++; show(); }, 900); }
  function end() {
    el.className = 'screen fd'; el.innerHTML = ''; el.append(top());
    const e = h(`<div class="end"><div class="big">다 찾았어요</div><button class="btn wide" data-again>한 판 더</button><button class="btn ghost wide" data-back>곳 고르기</button></div>`);
    e.querySelector('[data-again]').onclick = () => (place === 'photo' ? startPhoto(list[0].src) : start(FIND.find((f) => f.key === place)));
    e.querySelector('[data-back]').onclick = choose; el.append(e);
    voice.say(FIND_DONE, 'guide');
  }
  return {
    mount(e) { el = e; choose(); voice.preload('find'); },
    unmount() { clearTimeout(t); },
    state: () => ({ place, i, n: list.length, found, skipped, word: list[i]?.w || null, end: !!el.querySelector('.end') }),
  };
}
