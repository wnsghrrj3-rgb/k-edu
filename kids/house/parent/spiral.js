// 부모 화면의 나선 그림(86번 9절): 주제 열둘이 둥글게, 주제마다 고리 다섯. 한 겹을 마친 주제는 그 고리가 색으로 찬다. 숫자와 틀린 횟수는 없다.
import * as S from '../store.js?v=75';
import * as K from '../course/course.js?v=75';
import * as Q from '../course/spiral.js?v=75';
import { Art } from '../art/art.js?v=75';
import { Jorim as J } from '../jorim/jorim.js?v=75';
const COL = ['#ffd66b', '#ffb457', '#f58a5c', '#e0607a', '#a45fb5'], NAME = ['듣고 알아요', '글자로 알아봐요', '두 낱말을 붙여요', '문장을 만들어요', '읽고 써요'], DO = ['', '소리로 다시 듣기', '글자로 알아보기', '두 낱말 붙이기', '문장 만들기', '읽고 쓰기'], TURN = ['', '첫', '두', '세', '네', '다섯'], CNT = ['없음', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열하나', '열둘'], LET = ['', '새 글자', '또렷이 쓰기', '낱말에서 찾기', '낱말 속에서 쓰기'];
const FACE = { food: 'food.1.1', home: 'home.1.1', animal: 'animal.1.1', people: 'people.1.1', body: 'body.1.1', action: 'action.1.1', play: 'play.1.1', ride: 'ride.1.1', feel: 'feel.1.1', nature: 'nature.1.1', town: 'town.1.1', color: 'color.1.1' };
const pt = (r, a) => [200 + r * Math.sin(a), 200 - r * Math.cos(a)].map((x) => x.toFixed(1)).join(' '), arc = (r0, r1, a0, a1) => `M${pt(r1, a0)} A${r1} ${r1} 0 0 1 ${pt(r1, a1)} L${pt(r0, a1)} A${r0} ${r0} 0 0 0 ${pt(r0, a0)}z`;
export function spiralPic(w) {
  const R = Q.rings(w, K.WD), now = Q.themeOf(K.WD, w.wk), st = Math.PI / 6, r0 = 46, dr = 21; let s = '';
  R.forEach((v, i) => { const a = i * st - st / 2 + .025, b = a + st - .05; v.forEach((f, q) => { s += `<path d="${arc(r0 + q * dr, r0 + (q + 1) * dr - 2.5, a, b)}" fill="${f >= 1 ? COL[q] : '#f4ead6'}"/>${f > 0 && f < 1 ? `<path d="${arc(r0 + q * dr, r0 + (q + 1) * dr - 2.5, a, a + (b - a) * f)}" fill="${COL[q]}" opacity=".5"/>` : ''}`; }); if (K.WD.themes[i].id === now) s += `<path d="${arc(r0 - 3, r0 + 5 * dr, a - .02, b + .02)}" fill="none" stroke="#5a4636" stroke-width="3" stroke-linejoin="round"/>`; });
  const lab = K.WD.themes.map((t, i) => { const a = i * st, x = 50 + 43.5 * Math.sin(a), y = 50 - 43.5 * Math.cos(a), W = K.WD.W[FACE[t.id]]; return `<span class="spt${t.id === now ? ' now' : ''}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%">${/^(card|word|toy|gift|prop)\./.test(W.f) ? Art.html(W.f) : `<img class="art" src="${J.img('run1')}" alt="">`}<b>${t.name}</b></span>`; }).join('');
  return `<div class="spir" role="img" aria-label="주제 열둘과 다섯 겹. 지금은 ${K.WD.themes.find((t) => t.id === now).name}"><svg viewBox="0 0 400 400">${s}</svg>${lab}</div><ul class="spk5">${NAME.map((n, i) => `<li><i style="background:${COL[i]}"></i>${n}</li>`).join('')}</ul>`;
}
export function weekLines(w) {
  const wk = w.wk, last = wk > Q.WEEKS, X = last ? null : K.WD.S.weeks[wk - 1], th = K.WD.themes.find((t) => t.id === Q.themeOf(K.WD, wk)).name, L = [];
  if (last) L.push(`${th} · 돌아보는 주. 새 낱말 없이 지난 낱말을 한 겹씩 더 깊게 만나요.`);
  else { const deep = X.deep.map((d) => `${CNT[d.words.length] || '여럿'}은 ${DO[d.layer]}`); L.push(`${th} · ${TURN[X.round]} 번째 바퀴. 새 낱말 ${CNT[X.new.length]}${deep.length ? `, 지난 낱말 ${deep.join(' · ')}` : ''}.`); }
  const O = [['이번 주', L[0]]]; if (last) return O; const N = X.letters.filter((l) => l.layer === 1).map((l) => l.ch), B = X.letters.filter((l) => l.layer > 1).map((l) => `${l.ch}(${LET[l.layer]})`);
  if (S.READY.letters && (N.length || B.length)) O.push(['글자', [N.length ? '이번 주 글자 ' + N.join(' · ') : '', B.length ? '돌아온 글자 ' + B.join(' · ') : ''].filter(Boolean).join('. ') + '.']);
  if (S.READY.tales && X.books.length) { const t = X.books.map((b) => [K.WD.S.tales.find((y) => y.book === b.book), b.layer]).filter(([y]) => S.READY.tales >= y.book); if (t.length) O.push(['책', t.map(([y, l]) => `「${y.title}」 ${['', '우리말로 듣기', '영어로 듣기', '같이 읽기', '내가 들려주기'][l]}`).join(' · ')]); }
  return O;
}
export function wordsBlock() {
  const w = S.words(), { done, doing } = Q.tally(w), nm = (f) => Object.keys(w.m).filter((id) => K.WD.W[id] && f(w.m[id])).map((id) => K.WD.W[id].ko).join(' · '), a = nm((x) => x.b >= Q.DONE), b = nm((x) => x.b < Q.DONE);
  return `<section class="lv wl"><h4>낱말과 글자와 책</h4>${spiralPic(w)}<dl>${weekLines(w).map(([h, x]) => `<dt>${h}</dt><dd>${x}</dd>`).join('')}</dl><p><b>익힌 낱말</b> ${done}개 · <b>익히는 중</b> ${doing}개</p>${done + doing ? `<details><summary>낱말 이름 보기</summary>${a ? `<p><b>익힌 낱말</b> ${a}</p>` : ''}${b ? `<p><b>익히는 중</b> ${b}</p>` : ''}</details>` : ''}<div class="lvb"><button type="button" data-wl="-1"${w.easy ? ' disabled' : ''}>더 쉽게</button><button type="button" data-wl="1"${w.fast || (w.wk > Q.WEEKS && !w.easy) ? ' disabled' : ''}>더 어렵게</button></div></section>`;
}
