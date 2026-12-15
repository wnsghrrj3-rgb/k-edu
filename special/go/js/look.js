// 미리 봐요(설계 7장). 가기 전에, 앉아서, 30초: 곳 넷(병원 · 미용실 · 가게 · 길 건너기)을 그림 여섯 장으로.
// 장마다 한 줄과 말소리, 손으로 넘기거나 저절로(한 장 5초). 마지막 장은 늘 「다 했어요. 집에 가요.」
// 곳마다 아래에: 집에서 미리 해 보기(그림 한 장과 한 줄씩) · 입체 장면 열기. 그리고 「우리 동네 사진으로」(여섯 장까지, 남겨요일 때만 폰에).
import { PLACES, END_LINE, LOOK_SEC, MY_MAX } from './data.js';
import { h, esc } from './ui.js';
import { voice } from './voice.js';
import { store } from './store.js';

const T = (window.__go = window.__go || {});
const SPEED = +(new URLSearchParams(location.search).get('speed') || 1);
const IMG = (id) => new URL(`../img/look/${id}.jpg`, import.meta.url).href;
const CSS = `
.lk { padding: 0 14px 24px; }
.lk .top { padding: 14px 2px 8px; }
.lk .top h1 { margin: 0; font-size: 26px; letter-spacing: -0.03em; }
.lk .top p { margin: 4px 0 0; font-size: 15px; color: var(--soft); word-break: keep-all; }
.lk .places { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.lk .place { display: block; text-align: left; border-radius: 18px; overflow: hidden; background: #fff; border: 1px solid var(--line); min-height: 64px; }
.lk .place img { display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; background: #e9e5dc; }
.lk .place b { display: block; padding: 10px 12px 12px; font-size: 19px; word-break: keep-all; }
.lk .place.mine .ph { aspect-ratio: 4 / 3; display: grid; place-items: center; background: #EDE8DD; color: var(--soft); font-size: 40px; }
.lk .hero { border-radius: 18px; overflow: hidden; background: #e9e5dc; }
.lk .hero img { display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
.lk .homes { display: grid; gap: 10px; }
.lk .home { display: grid; grid-template-columns: 112px 1fr; gap: 12px; align-items: center; background: #fff; border-radius: 16px; padding: 8px; border: 1px solid var(--line); }
.lk .home img { width: 112px; height: 84px; object-fit: cover; border-radius: 10px; display: block; }
.lk .home b { display: block; font-size: 16px; }
.lk .home span { display: block; font-size: 15px; line-height: 1.45; color: var(--soft); word-break: keep-all; margin-top: 2px; }
.lk .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.lk a.btn { text-decoration: none; }
.lk .mygrid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.lk .my { background: #fff; border-radius: 14px; border: 1px solid var(--line); overflow: hidden; }
.lk .my img { display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
.lk .my input { width: 100%; border: 0; border-top: 1px solid var(--line); min-height: 56px; padding: 0 10px; font-size: 16px; }
.lk .my button { width: 100%; min-height: 64px; font-size: 15px; color: #B0362B; font-weight: 700; border-top: 1px solid var(--line); }
.lk label.add { display: flex; align-items: center; justify-content: center; min-height: 64px; border-radius: 16px; border: 2px dashed rgba(30,42,49,0.25); font-weight: 800; font-size: 17px; cursor: pointer; }
.lk label.add input { position: absolute; width: 1px; height: 1px; opacity: 0; }
/* 넘겨 보기 */
.vw { position: absolute; inset: 0; z-index: 10; background: #1E2A31; color: #fff; display: flex; flex-direction: column; }
.vw .pic { flex: 1 1 auto; min-height: 0; display: flex; align-items: center; justify-content: center; touch-action: pan-y; }
.vw .pic img { max-width: 100%; max-height: 100%; object-fit: contain; display: block; }
.vw .pic .endcard { width: min(86%, 420px); aspect-ratio: 1; border-radius: 22px; background: var(--paper); color: var(--ink); display: grid; place-items: center; font-size: 40px; font-weight: 800; }
.vw .line { flex: 0 0 auto; padding: 14px 18px 4px; font-size: clamp(22px, 6.4vw, 34px); font-weight: 800; line-height: 1.3; text-align: center; word-break: keep-all; min-height: 3.2em; display: flex; align-items: center; justify-content: center; }
.vw .dots { display: flex; justify-content: center; gap: 6px; padding: 4px 0 8px; }
.vw .dots i { width: 9px; height: 9px; border-radius: 50%; background: rgba(255,255,255,0.3); }
.vw .dots i.on { background: #fff; }
.vw .ctl { flex: 0 0 auto; display: grid; grid-template-columns: 1fr 1.3fr 1fr; gap: 8px; padding: 0 12px 12px; }
.vw .ctl button { min-height: 64px; border-radius: 16px; background: rgba(255,255,255,0.12); color: #fff; font-weight: 800; font-size: 17px; }
.vw .ctl button:disabled { opacity: 0.3; }
.vw .endbar { flex: 0 0 auto; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 0 12px 12px; }
.vw .endbar button { min-height: 64px; border-radius: 16px; background: #fff; color: var(--ink); font-weight: 800; font-size: 17px; }
.vw .bar { height: 4px; background: rgba(255,255,255,0.15); }
.vw .bar i { display: block; height: 100%; width: 0; background: #7FC4C9; }
@media (orientation: landscape) and (max-height: 560px) {
  .lk .places { grid-template-columns: repeat(5, 1fr); }
  .vw { display: grid; grid-template-columns: 1fr 300px; grid-template-rows: auto 1fr auto auto auto; }
  .vw .bar { grid-column: 1 / -1; } .vw .pic { grid-row: 2 / 6; } .vw .line { grid-column: 2; grid-row: 2; }
  .vw .dots, .vw .ctl, .vw .endbar { grid-column: 2; }
  .vw .ctl { grid-template-columns: 1fr 1fr 1fr; }
}`;
let styled = false;

export function screen() {
  if (!styled) { document.head.append(h(`<style>${CSS}</style>`)); styled = true; }
  let el, vw = null, timer = 0, rafT = 0, view = null, page = 0, auto = true, ended = false, mode = 'list', place = null;
  function list() {
    stopView(); mode = 'list'; place = null; el.classList.add('scroll', 'lk'); el.innerHTML = '';
    const w = h('<div class="wrap"><div class="top"><h1>미리 봐요</h1><p>가기 전에, 앉아서, 30초. 무엇을 하는지 그림으로 먼저 봐요.</p></div><div class="places"></div></div>');
    for (const p of PLACES) { const b = h(`<button class="place" data-place="${p.key}"><img src="${IMG(p.key + '_1')}" alt=""><b>${esc(p.w)}</b></button>`); b.onclick = () => detail(p); w.querySelector('.places').append(b); }
    const mine = h(`<button class="place mine" data-place="mine">${store.get().photos?.[0] ? `<img src="${store.get().photos[0].src}" alt="">` : '<span class="ph">＋</span>'}<b>우리 동네 사진으로</b></button>`);
    mine.onclick = () => my(); w.querySelector('.places').append(mine);
    el.append(w); el.scrollTop = 0;
  }
  function detail(p) {
    stopView(); mode = 'place'; place = p.key; el.innerHTML = '';
    const w = h(`<div class="wrap"><div class="top"><h1>${esc(p.w)}</h1><p>그림 ${p.pages.length}장, 30초쯤 걸려요.</p></div>
      <div class="hero"><img src="${IMG(p.key + '_1')}" alt=""></div>
      <div class="sec"><button class="btn wide" data-play>30초 보기</button></div>
      <div class="sec"><h2>집에서 미리 해 보기</h2><div class="homes"></div><p class="note">그곳의 낯선 것을 집에서 먼저 한두 번 해 보면 덜 놀라요.</p></div>
      <div class="sec"><h2>입체 장면</h2><p class="note">태블릿이나 컴퓨터가 있으면 같은 곳을 직접 걸어 보며 해 볼 수 있어요.</p><div class="row2" style="margin-top:8px"><a class="btn ghost" href="${p.scene}">입체 장면 열기</a><button class="btn ghost" data-back>곳 고르기</button></div></div></div>`);
    for (const [id, t, line] of p.home) w.querySelector('.homes').append(h(`<div class="home"><img src="${IMG(id)}" alt=""><div><b>${esc(t)}</b><span>${esc(line)}</span></div></div>`));
    w.querySelector('[data-play]').onclick = () => play(p.pages.map(([id, line]) => ({ src: IMG(id), line, file: true })));
    w.querySelector('[data-back]').onclick = list;
    el.append(w); el.scrollTop = 0; voice.preload('look');
  }
  // 우리 동네 사진: 여섯 장까지. 사진마다 한 줄. 남겨요일 때만 폰에 남는다(아니면 이 창에만)
  function my() {
    stopView(); mode = 'mine'; place = 'mine'; el.innerHTML = '';
    const ps = store.get().photos || [];
    const w = h(`<div class="wrap"><div class="top"><h1>우리 동네 사진으로</h1><p>가는 곳의 사진을 차례대로 넣고 한 줄씩 적으면, 같은 틀로 넘겨 봐요.</p></div><div class="mygrid"></div>
      <div class="sec">${ps.length < MY_MAX ? `<label class="add">사진 넣기 (${ps.length} / ${MY_MAX})<input type="file" accept="image/*" multiple data-file></label>` : ''}</div>
      <div class="sec row2"><button class="btn" data-play ${ps.length ? '' : 'disabled'}>넘겨 보기</button><button class="btn ghost" data-back>곳 고르기</button></div>
      <p class="note">${store.keep() ? '여기 넣은 사진은 이 폰 안에만 있어요.' : '「남기지 않아요」라서 창을 닫으면 사진이 사라져요. 이 폰 밖으로는 가지 않아요.'}</p></div>`);
    ps.forEach((p, i) => {
      const c = h(`<div class="my"><img src="${p.src}" alt="${i + 1}번째 사진"><input data-i="${i}" value="${esc(p.line)}" placeholder="${i + 1}. 한 줄 적기 (예: 문을 열고 들어가요)" aria-label="${i + 1}번째 사진의 한 줄"><button data-del="${i}">빼기</button></div>`);
      c.querySelector('input').onchange = (e) => { const a = [...store.get().photos]; a[i] = { ...a[i], line: e.target.value.trim() }; store.set({ photos: a }); };
      c.querySelector('[data-del]').onclick = () => { const a = [...store.get().photos]; a.splice(i, 1); store.set({ photos: a }); my(); };
      w.querySelector('.mygrid').append(c);
    });
    w.querySelector('[data-file]')?.addEventListener('change', async (e) => {
      const a = [...(store.get().photos || [])];
      for (const f of [...e.target.files].slice(0, MY_MAX - a.length)) { const src = await shrink(f); if (src) a.push({ src, line: '' }); }
      store.set({ photos: a }); my();
    });
    w.querySelector('[data-play]').onclick = () => { const a = store.get().photos || []; if (a.length) play(a.map((p) => ({ src: p.src, line: p.line || '' }))); };
    w.querySelector('[data-back]').onclick = list;
    el.append(w); el.scrollTop = 0;
  }
  // 넘겨 보기. pages = [{ src, line }]. 끝에 늘 「다 했어요. 집에 가요.」
  function play(pages) {
    stopView(); view = [...pages]; if (view.at(-1).line !== END_LINE) view.push({ src: null, line: END_LINE, file: true });
    page = 0; auto = true; ended = false;
    vw = h(`<div class="vw" role="dialog" aria-label="미리 봐요"><div class="bar"><i></i></div><div class="pic"></div><div class="line" aria-live="polite"></div><div class="dots">${view.map(() => '<i></i>').join('')}</div>
      <div class="ctl"><button data-prev aria-label="앞 장">‹ 앞</button><button data-auto></button><button data-next aria-label="다음 장">다음 ›</button></div></div>`);
    vw.querySelector('[data-prev]').onclick = () => { auto = false; show(page - 1); };
    vw.querySelector('[data-next]').onclick = () => { auto = false; show(page + 1); };
    vw.querySelector('[data-auto]').onclick = () => { auto = !auto; show(page, true); };
    let x0 = null; const pic = vw.querySelector('.pic');
    pic.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    pic.addEventListener('pointerup', (e) => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) { auto = false; show(page + (dx < 0 ? 1 : -1)); } });
    document.getElementById('view').append(vw); show(0);
  }
  function show(i, keepVoice) {
    if (!vw) return; i = Math.max(0, Math.min(view.length - 1, i));
    const changed = i !== page || !vw.dataset.on; page = i; vw.dataset.on = '1';
    const p = view[i]; ended = i === view.length - 1;
    vw.querySelector('.pic').innerHTML = p.src ? `<img src="${p.src}" alt="">` : `<div class="endcard">다 했어요</div>`;
    vw.querySelector('.line').textContent = p.line;
    vw.querySelectorAll('.dots i').forEach((d, j) => d.classList.toggle('on', j === i));
    vw.querySelector('[data-prev]').disabled = i === 0; vw.querySelector('[data-next]').disabled = ended;
    vw.querySelector('[data-auto]').textContent = auto && !ended ? '멈추기' : '저절로';
    if (changed && !keepVoice && p.line) voice.say(p.line, 'guide');
    vw.querySelector('.endbar')?.remove();
    if (ended) {
      auto = false; vw.querySelector('[data-auto]').textContent = '처음부터';
      vw.querySelector('[data-auto]').onclick = () => { auto = true; vw.querySelector('[data-auto]').onclick = () => { auto = !auto; show(page, true); }; show(0); };
      const eb = h('<div class="endbar"><button data-again>다시 보기</button><button data-close>닫기</button></div>');
      eb.querySelector('[data-again]').onclick = () => { auto = true; show(0); }; eb.querySelector('[data-close]').onclick = () => stopView();
      vw.append(eb);
    }
    clearTimeout(timer); cancelAnimationFrame(rafT);
    const bar = vw.querySelector('.bar i'); bar.style.width = '0';
    if (auto && !ended) {
      const ms = (LOOK_SEC * 1000) / SPEED, t0 = performance.now();
      const step = () => { const k = Math.min(1, (performance.now() - t0) / ms); bar.style.width = k * 100 + '%'; if (k < 1) rafT = requestAnimationFrame(step); };
      rafT = requestAnimationFrame(step); timer = setTimeout(() => show(page + 1), ms);
    }
    T.lookShown = (T.lookShown || 0) + (changed ? 1 : 0);
  }
  function stopView() { clearTimeout(timer); cancelAnimationFrame(rafT); vw?.remove(); vw = null; view = null; voice.stop(); }
  return {
    mount(e) { el = e; list(); },
    unmount() { stopView(); },
    state: () => ({ mode, place, viewing: !!vw, page, pages: view?.length || 0, auto, ended, line: vw?.querySelector('.line')?.textContent || '', photos: (store.get().photos || []).length }),
  };
}
// 사진을 줄여 담는다(긴 쪽 960, jpg). 폰 밖으로 보내지 않는다
export async function shrink(file) {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const k = Math.min(1, 960 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.72);
  } catch { return null; }
}
