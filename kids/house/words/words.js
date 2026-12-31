// 낱말 책(83번 8-1) · 눌러 보는 그림판(8-2) · 어른이 훑어 듣는 낱말 모두(lab/words/)
import * as F from '../play/frame.js?v=75';
import * as S from '../store.js?v=75';
import * as K from '../course/course.js?v=75';
import { face, pop } from '../play/methods/kit.js?v=75';
import { UI } from '../voice/ui.js?v=75';
import { weatherOf } from '../day/parts.js?v=75';
import { arrows, room, empty } from '../collect/collect.js?v=75';
import { back } from '../bookroom/bookroom.js?v=75';
import { BOARDS } from '../course/boards.js?v=75';
import { PLACES, ORDER } from '../place/place.js?v=75';
import { put } from './board.js?v=75';
const { J, V, Place, Art, mk, sfx, guide } = F;
const say = (s) => { guide(V.plain(s)); return F.say(s); }, abc = (x, y) => { const e = mk('button', 'enbtn', x, y, 'ABC'); e.setAttribute('aria-label', '영어로 듣기'); return e; };
export async function words(t, { go }) {
  room('bookroom'); back(go); const w = S.words(), P = K.WD.themes.map((h) => [h, K.WD.list.filter((x) => x.th === h.id && w.m[x.id])]).filter(([, l]) => l.length); J.dog.x = -300; mk('div', 'sheetbg wsheet', 640, 430, '');
  const bd = mk('button', 'toboard', 132, 590, `<span>${Art.html('bg.kitchen')}</span><em>그림판</em>`); bd.setAttribute('aria-label', '눌러 보는 그림판'); if (!P.length) { bd.addEventListener('pointerdown', () => go('words/board/')); return empty(t, UI.wordsEmpty); }
  let p = Math.max(0, P.findIndex(([h]) => h.id === K.WD.S.weeks[Math.min(59, w.wk - 1)].theme)), q = 0, en = false, cur = null; const [a, b] = arrows(410), eb = abc(1140, 590), N = 6, tw = Math.min(118, 1090 / P.length);
  const tabs = P.map(([h, l], i) => { const e = mk('button', 'tab thm', 640 + (i - (P.length - 1) / 2) * tw, 172, face(l[0].f)); e.style.width = F.pc(tw - 6); e.style.setProperty('--w', F.pc(76)); e.setAttribute('aria-label', h.name); return e; }); say(UI.wordsBook);
  const speak = () => { const W = cur._W; cur.querySelector('.wb').innerHTML = cur._n > 1 || en ? (en ? `<b class="en">${W.en}</b>` : `<b>${W.ko}</b>`) : ''; guide(''); F.say(en ? 'en:' + W.en : W.ko); };
  for (;;) {
    tabs.forEach((e, i) => e.classList.toggle('on', i === p)); const L = P[p][1], last = Math.ceil(L.length / N) - 1, C = L.slice(q * N, q * N + N).map((W, i) => { const e = mk('button', 'wcell pop', 370 + (i % 3) * 270, i < 3 ? 340 : 560, `<span class="wp">${face(W.f)}</span><span class="wb"></span>`); e._W = W; e._n = 0; e.dataset.w = W.id; e.setAttribute('aria-label', W.ko); return e; }); a.style.display = q ? '' : 'none'; b.style.display = q < last ? '' : 'none'; cur = null; eb.classList.remove('on'); en = false;
    for (;;) {
      const e = await F.tapIdle([...C, ...tabs, a, b, bd, eb].filter((x) => x.style.display !== 'none'), t, 14);
      if (C.includes(e)) { if (cur && cur !== e) { cur.querySelector('.wb').innerHTML = ''; cur._n = 0; cur.classList.remove('on'); } cur = e; e._n++; e.classList.add('on'); e.classList.remove('alive2'); void e.offsetWidth; e.classList.add('alive2'); sfx('pop'); speak(); continue; }
      if (e === eb) { en = !en; eb.classList.toggle('on', en); eb.textContent = en ? '한글' : 'ABC'; if (cur) { cur._n = 2; speak(); } continue; }
      if (e === bd) return go('words/board/'); if (e === a) q--; else if (e === b) q++; else { p = tabs.indexOf(e); q = 0; sfx('paper'); } break;
    } C.forEach((x) => x.remove()); eb.textContent = 'ABC';
  }
}
export async function board(t, { p, go }) {
  F.clearUI(); const w = weatherOf(S.get().n || 1); if (!BOARDS[p]) return pick(t, go); Place.show(p, { weather: 'sunny' }); void w; Place.sleepToys(); J.dog.x = -400; F.V.preload('common', 'words.board'); const bk = F.corner('<svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8" fill="none" stroke="#ef6f5a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>', '그림판 고르기', () => go('words/board/')); void bk;
  let en = false; const dog = mk('div', 'bdog', 104, 634, `<img src="${J.img('sit0')}" alt="">`), eb = abc(1196, 640), look = (x) => { dog.style.setProperty('--f', x < 104 ? -1 : 1); dog.firstChild.src = J.img('side0'); clearTimeout(dog._t); dog._t = setTimeout(() => { dog.firstChild.src = J.img('sit0'); }, 1800 / J.speed); };
  const B = put(BOARDS[p], { en: () => en, onTap: (e) => { guide(''); look(e._x); } }); say(UI.boardTap); eb.addEventListener('pointerdown', () => { V.tapped(); en = !en; eb.classList.toggle('on', en); eb.textContent = en ? '한글' : 'ABC'; F.sfx('click'); }); window.__board = B; for (;;) await J.wait(30, t);
}
async function pick(t, go) {
  room('bookroom'); back(() => go('words/')); J.dog.x = -300; say(UI.boardPick); const L = ORDER.filter((k) => BOARDS[k]), C = L.map((k, i) => { const e = mk('button', 'spot bpick', 200 + (i % 5) * 220, i < 5 ? 280 : 520, `<span class="th">${Art.html('bg.' + k)}</span>${PLACES[k].name}`); e.dataset.p = k; return e; }); const e = await F.tapIdle(C, t, 12, () => say(UI.boardPick)); pop(e); sfx('paper'); await J.wait(.2, t); go('words/board/', 'p=' + e.dataset.p);
}
// 어른용: 낱말 모두를 그림 · 한글 · 영어 · 소리 단추와 함께 한 쪽에
export async function labWords(t) {
  F.clearUI(); Place.show('living', { weather: 'sunny' }); Place.sleepToys(); J.dog.x = -300; guide(''); const cell = (W) => `<div class="lw"><span class="lwp">${face(W.f)}</span><b>${W.ko}</b><span class="en">${W.en}</span><button type="button" data-s="${W.ko}">우리말</button><button type="button" data-s="en:${W.en}">영어</button></div>`, X = [...K.WD.themes.map((h) => [h.name, K.WD.list.filter((x) => x.th === h.id)]), ['책에만 나오는 낱말', K.ONLY]];
  const P = mk('div', 'psheet', 640, 392, `<div class="pin"><h2>낱말 모두 듣기</h2><p>어른이 훑어 듣는 화면이에요. 우리말은 한 번, 영어는 천천히 한 번과 보통 빠르기로 한 번 들려요.</p>${X.map(([n, l]) => `<h3>${n} <span>${l.length}</span></h3><div class="lws">${l.map(cell).join('')}</div>`).join('')}</div>`);
  P.addEventListener('click', (e) => { const q = e.target.closest('[data-s]'); if (!q) return; V.tapped(); V.stop(); F.say(q.dataset.s); }); for (;;) await J.wait(30, t);
}
