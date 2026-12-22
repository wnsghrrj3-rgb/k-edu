// 차림(돌보는 사람용). 「더」 안에서 꾹 눌러(1초) 들어온다. 아이 손에는 안 열린다.
import { CARDS, CARD, STAGES, TWO0, SIX0, CONTACT_MSG0 } from './data.js';
import { h, esc, cardEl, sheet, artSets, chooseArt } from './ui.js';
import { store } from './store.js';
import { go } from './app.js';

export function screen() {
  let el, off;
  function render() {
    const s = store.get(); el.classList.add('scroll'); el.innerHTML = '';
    const w = h('<div class="wrap"></div>'); el.append(w);
    w.append(h('<div class="head"><h1>차림</h1><p>돌보는 사람이 아이에게 맞춰 고르는 곳이에요.</p></div>'));
    // 단계
    const sec = h(`<div class="sec"><h2>말해요 판</h2><div class="seg" role="group" aria-label="단계">${STAGES.slice(1).map((t) => `<button data-stage="${t.n}" aria-pressed="${s.stage === t.n}">${t.name}<small>${esc(t.who)}</small></button>`).join('')}</div>
      <p class="note">한 단계 안에서는 카드 자리가 바뀌지 않아요. 단계를 바꾸면 자리가 한 번 달라져요.</p></div>`);
    sec.querySelectorAll('[data-stage]').forEach((b) => (b.onclick = () => store.set({ stage: +b.dataset.stage })));
    w.append(sec);
    if (s.stage === 1) w.append(slots('두 장 고르기', 'two', TWO0, '처음엔 「좋아요 · 싫어요」. 「더 · 그만」처럼 바꿀 수 있어요.'));
    if (s.stage === 2) w.append(slots('여섯 장 고르기', 'six', SIX0, '칸을 누르면 스무 장에서 바꿀 카드를 골라요. 판에서도 이 자리 그대로예요.'));
    // 한 줄
    const t = h(`<div class="sec"><h2>어른을 위한 한 줄</h2><button class="toggle" role="switch" aria-checked="${s.care}" data-t="care"><span>카드를 누르면 위에 한 줄 띄우기</span><i></i></button>
      <p class="note">처음 쓰는 어른을 돕는 귀띔이에요. 익숙해지면 꺼도 돼요.</p></div>`);
    t.querySelector('[data-t]').onclick = () => store.set({ care: !store.get().care });
    w.append(t);
    // 그림 벌: 두 벌이 모두 스무 장을 채웠을 때만 고를 수 있다(한 판에 두 그림체를 섞지 않는다)
    const A = artSets();
    if (A.both) {
      const ar = h(`<div class="sec"><h2>그림 벌</h2><div class="seg" style="grid-template-columns:1fr 1fr" role="group" aria-label="그림 벌"><button data-art="raw" aria-pressed="${A.shown === 'raw'}">넣은 그림<small>그림책 느낌</small></button><button data-art="made" aria-pressed="${A.shown === 'made'}">찍은 그림<small>장면의 그 아이</small></button></div></div>`);
      ar.querySelectorAll('[data-art]').forEach((b) => (b.onclick = () => { chooseArt(b.dataset.art); store.set({ artSet: b.dataset.art }); }));
      w.append(ar);
    }
    // 연락 카드(진단 이름을 적는 칸은 없다)
    const c = s.contact || {};
    const ct = h(`<div class="sec"><h2>연락 카드</h2>
      <label class="field"><span>아이를 부르는 이름(별명)</span><input data-c="nick" autocomplete="off" value="${esc(c.nick || '')}" placeholder="예: 하늘이"></label>
      <label class="field"><span>돌보는 사람 전화</span><input data-c="phone" type="tel" inputmode="tel" autocomplete="off" value="${esc(c.phone || '')}" placeholder="예: 010-0000-0000"></label>
      <label class="field"><span>한마디</span><textarea data-c="msg">${esc(c.msg ?? CONTACT_MSG0)}</textarea></label>
      <button class="btn ghost wide" data-see style="margin-top:10px">연락 카드 보기</button></div>`);
    ct.querySelectorAll('[data-c]').forEach((i) => i.addEventListener('change', () => store.set({ contact: { ...store.get().contact, [i.dataset.c]: i.value } }, true)));
    ct.querySelector('[data-see]').onclick = () => go('contact');
    w.append(ct);
    // 남기기
    const kp = store.keep();
    const keep = h(`<div class="sec"><h2>이 폰에 남기기</h2><div class="seg" style="grid-template-columns:1fr 1fr"><button data-keep="1" aria-pressed="${kp}">남겨요<small>다시 열어도 그대로</small></button><button data-keep="0" aria-pressed="${!kp}">남기지 않아요<small>창을 닫으면 처음 값으로</small></button></div>
      <p class="note">여기 적은 것은 이 폰 안에만 있어요. 서버로 가는 것은 없어요. 무엇을 몇 번 눌렀는지는 어느 쪽이든 적지 않아요.</p>
      <button class="btn ghost wide" data-wipe style="margin-top:10px;color:#B0362B">모두 지우기</button></div>`);
    keep.querySelectorAll('[data-keep]').forEach((b) => (b.onclick = () => store.setKeep(b.dataset.keep === '1')));
    const wipe = keep.querySelector('[data-wipe]');
    wipe.onclick = () => { if (wipe.dataset.sure) { store.wipe(); return; } wipe.dataset.sure = '1'; wipe.textContent = '한 번 더 누르면 다 지워요(판 · 연락 카드 · 사진)'; setTimeout(() => { if (wipe.isConnected) { delete wipe.dataset.sure; wipe.textContent = '모두 지우기'; } }, 5000); };
    w.append(keep);
    const back = h('<div class="sec"><button class="btn wide">말해요로 돌아가기</button></div>'); back.querySelector('button').onclick = () => go('talk'); w.append(back);
  }
  // 칸 고르기: 칸을 누르면 스무 장 가운데서 고른다. 이미 판에 있는 카드를 고르면 두 칸이 자리를 맞바꾼다
  function slots(title, field, dflt, note) {
    const keys = store.get()[field];
    const sec = h(`<div class="sec"><h2>${title}</h2><div class="slots n${keys.length}"></div><p class="note">${note}</p><button class="btn small ghost" data-reset style="margin-top:8px">처음 값으로</button></div>`);
    const box = sec.querySelector('.slots');
    keys.forEach((k, i) => {
      const c = CARD[k]; const b = h(`<button class="g-${c.g}" data-slot="${i}"><em>${i + 1}</em>${esc(c.w)}</button>`);
      b.onclick = () => pick(field, i); box.append(b);
    });
    sec.querySelector('[data-reset]').onclick = () => store.set({ [field]: [...dflt] });
    return sec;
  }
  function pick(field, i) {
    const keys = [...store.get()[field]];
    const grid = h('<div class="pick"></div>');
    for (const c of CARDS) {
      const b = cardEl(c, `aria-label="${esc(c.w)}"${keys[i] === c.key ? ' aria-disabled="true"' : ''}`);
      b.onclick = () => { const j = keys.indexOf(c.key); if (j >= 0) keys[j] = keys[i]; keys[i] = c.key; sheet.close(); store.set({ [field]: keys }); };
      grid.append(b);
    }
    sheet.open(`${i + 1}번 칸에 둘 카드`, grid);
  }
  return {
    mount(e) { el = e; render(); off = store.on(render); },
    unmount() { off?.(); sheet.close(); },
    state: () => ({ stage: store.get().stage }),
  };
}
