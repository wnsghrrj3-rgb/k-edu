// 종이 한 장 — 그날 만난 낱말 · 글자 · 숫자를 따라 쓰는 A4 한 쪽(점선 글자, 큰 칸, 조림이 하나). ?cert=단계 이면 칭찬장.
import * as S from '../store.js?v=70';
import * as K from '../course/course.js?v=70';
import { Art } from '../art/art.js?v=70';
import { strokesOf } from '../play/methods/strokes.js?v=70';
import { charmSvg } from '../day/parts.js?v=70';
await Promise.all([K.load(), Art.ready]); const st = S.get(), q = new URLSearchParams(location.search), m = document.getElementById('m'), J = (n) => new URL('../jorim/img/' + n + '.webp?v=1', import.meta.url).href, esc = (s) => String(s).replace(/[<>&"]/g, '');
document.getElementById('go').addEventListener('click', () => print()); const tail = location.search.split(/[?&]/).filter((x) => /^(day|speed|nogl)\b/.test(x)).join('&'); if (tail) document.getElementById('back').href += '?' + tail;
const glyph = (g, cls) => { const D = strokesOf(g); return `<div class="c ${cls}"><svg viewBox="-6 -4 112 108">${D.map((d) => `<path d="${d}"/>`).join('')}${cls === 'full' ? D.map((d, i) => { const [x, y] = d.match(/-?[\d.]+/g).map(Number); return `<circle cx="${x}" cy="${y}" r="4.6"/><text x="${x + 5}" y="${y - 4}">${i + 1}</text>`; }).join('') : ''}</svg></div>`; };
const cert = q.get('cert');
if (cert && K.STAGES[cert]) {
  document.title = '칭찬장 — 케이키즈'; m.classList.add('cert'); const can = K.C[cert[0]].filter((c) => c.stage === cert).slice(-4).map((c) => c.can);
  m.innerHTML = `<div class="ch">${charmSvg(cert)}</div><h1>칭찬장</h1><p><b>${esc(st.name || '우리 아이')}</b></p><p>${K.NAME[cert[0]]} ${cert.slice(1)}단계<br>「${esc(K.STAGES[cert])}」</p><p class="can">${can.map(esc).join('<br>')}</p><p>조림이와 함께 끝까지 해냈어요.<br>정말 멋져요!</p><img src="${J('laugh')}" alt="조림이">`;
} else {
  const d = st.today && st.today.plan.some((x) => x.done) ? st.today : st.last || st.today || { n: 1, plan: [], cards: [] }, P = d.plan.filter((x) => x.done), rows = [], used = new Set(), add = (h, l) => { l = [...new Set(l)].filter((g) => strokesOf(g).length && !used.has(g)).slice(0, 4); l.forEach((g) => used.add(g)); l.forEach((g, i) => rows.push([i ? '' : h, g])); };
  // 글자: 그날 한글 칸에서 다룬 글자, 없으면 오늘의 카드 낱말
  const H = P.find((x) => x.s === 'H'), N = P.find((x) => x.s === 'N'), E = P.find((x) => x.s === 'E'), cardW = (d.cards || []).filter((k) => K.WORDS[k]);
  if (H && !/^H[12]-/.test(H.id)) { const c = K.cell(H.id), L = new Set(); (c.name.match(/[ㄱ-ㅣ]/g) || []).forEach((x) => L.add(x)); (JSON.stringify(c.rounds).match(/"g":"([^"{]+)"/g) || []).forEach((x) => L.add(x.slice(5, -1))); (JSON.stringify(c.rounds).match(/txt:[가-힣]{1,3}/g) || []).forEach((x) => { if (x !== 'txt:조림이') [...x.slice(4)].forEach((y) => L.add(y)); }); add('오늘의 글자', [...L].filter((x) => x.length === 1).slice(0, 3)); }
  for (const k of cardW) add(`${Art.html('card.' + k)}${K.WORDS[k].ko}`, [...K.WORDS[k].ko].slice(0, 3));
  if (E && K.cell(E.id).stage === 'E15') add('알파벳', [...new Set((JSON.stringify(K.cell(E.id).rounds).match(/"g":"([A-Za-z])"/g) || []).map((x) => x.slice(5, 6)))].slice(0, 2));
  if (N) { const c = K.cell(N.id), s = [...new Set((JSON.stringify(c.rounds).match(/num:\d+|"n":\d+/g) || []).map((x) => +x.match(/\d+/)[0]).filter((x) => x > 0 && x < 11))].sort((a, b) => a - b); add('오늘의 숫자', (s.length ? s : [1, 2]).slice(0, 2).map(String)); } if (!rows.length) add('숫자', ['1', '2', '3']);
  m.innerHTML = `<header><h1>조림이랑 따라 쓰기</h1><p>${d.n}일째 &nbsp; 이름 ${esc(st.name) || '________'}</p></header>${rows.slice(0, 6).map(([h, g]) => `<div class="row"><h2>${h}</h2><div class="cells">${glyph(g, 'full')}${glyph(g, 'dot')}${glyph(g, 'dot')}<div class="c"></div></div></div>`).join('')}<p class="bye">금색 점에서 시작해 숫자 차례대로 그어요.</p><img class="jo" src="${J('sit0')}" alt="조림이">`;
}
