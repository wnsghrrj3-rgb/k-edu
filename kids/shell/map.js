// /kids/map/ — 놀이 지도(어른용 · 글이 있다). 세 과목의 모든 차시(수 80 · 한글 100 · 영어 180)를 단계별로 줄지어 놓는다.
// 차시 목록은 kids/data/plan.json(과목 설계 v2 의 표에서 scripts/make_kids_plan.py 로 만든 것). 「만든 것」은 math · korean · english.json 에 그 id 가 있는지로 안다(손으로 표시하지 않는다).
// 만든 칸은 색이 차고 누르면 「구경하기」(?guide=1) · 「해 보기」(?try=1) — 둘 다 아이의 기록을 건드리지 않는다. 안 만든 칸은 빈 테두리, 누르면 이름만.
import { loadData, DATA_V } from './kit.js';

const D = await loadData();
const plan = await fetch('../data/plan.json?v=' + DATA_V).then((r) => r.json());
const root = document.getElementById('app');
const h = (tag, props = {}, kids = []) => { const n = document.createElement(tag); Object.assign(n, props); for (const k of [].concat(kids)) if (k != null) n.append(k); return n; };
const NAME = { math: '수', korean: '한글', english: '영어' }, ISLE = { math: '수 섬', korean: '한글 섬', english: '영어 섬' };
const built = (id) => !!D.lesson(id) && !D.lesson(id).merged && !D.lesson(id).parked;
const counts = Object.fromEntries(Object.entries(plan.subjects).map(([k, v]) => [k, v.stages.reduce((n, s) => n + s.lessons.filter((l) => built(l.id)).length, 0)]));
const back = h('a', { className: 'back', href: '../about/', textContent: '← 이곳 소개' });
root.append(h('header', {}, [back, h('h1', { textContent: '놀이 지도' }),
  h('p', { className: 'count', id: 'count' }, ['지금 할 수 있는 놀이: ', ...['math', 'korean', 'english'].flatMap((k, i) => [i ? ' · ' : '', `${NAME[k]} `, h('b', { textContent: String(counts[k]) }), ` / ${plan.subjects[k].total}`])]),
  h('div', { className: 'legend' }, [h('span', {}, [h('i', { style: 'background:linear-gradient(160deg,#FFD978,#F4A93A)' }), '만든 놀이(누르면 바로 감)']), h('span', {}, [h('i', { style: 'border:2px dashed #CFC8E2' }), '아직 안 만든 놀이']), h('span', {}, '칸에 손을 대거나 누르면 이름이 떠요')])]));
let pop = null, sel = null;
const close = () => { if (pop) pop.remove(); pop = null; if (sel) sel.classList.remove('sel'); sel = null; };
function show(cell, l, subject) {
  close(); sel = cell; cell.classList.add('sel');
  const kids = [h('b', { textContent: `${l.id} · ${l.name}` }), h('span', { textContent: built(l.id) ? (D.lesson(l.id).can_do || '') : '아직 만들지 않았어요' })];
  if (built(l.id)) kids.push(h('div', { className: 'row2' }, [h('a', { className: 'g', href: `../play/?id=${l.id}&guide=1&back=map`, textContent: '▶ 구경하기' }), h('a', { className: 't', href: `../play/?id=${l.id}&try=1`, textContent: '해 보기' })]));
  pop = h('div', { className: 'pop', role: 'dialog' }, kids); document.body.append(pop);
  const r = cell.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
  pop.style.left = (scrollX + Math.max(8, Math.min(innerWidth - pw - 8, r.left + r.width / 2 - pw / 2))) + 'px';
  pop.style.top = (scrollY + (r.bottom + 8 + ph > innerHeight ? r.top - ph - 8 : r.bottom + 8)) + 'px';
}
document.addEventListener('pointerdown', (e) => { if (pop && !e.target.closest('.pop, .cell')) close(); });

for (const [key, subj] of Object.entries(plan.subjects)) {
  const sec = h('section', { className: 'subj' }, [h('h2', {}, [ISLE[key], h('small', { textContent: `${counts[key]} / ${subj.total}` })])]);
  for (const st of subj.stages) {
    const cells = h('div', { className: 'cells' });
    for (const l of st.lessons) {
      if (l.merged) continue;      // 앞 차시에 녹인 차시(plan.json 의 merged)는 지도에서 빠진다
      const on = built(l.id), boss = /고비|졸업/.test(l.new) || /^고비/.test(l.name);
      const c = h('button', { type: 'button', className: `cell ${key}${on ? ' on' : ''}${boss ? ' boss' : ''}`, title: `${l.id} · ${l.name}${on ? '' : ' (아직)'}`, textContent: l.id.replace(/^[A-Z]0*/, '') });
      c.dataset.id = l.id; c.setAttribute('aria-label', `${l.id} ${l.name}${on ? ', 만든 놀이' : ', 아직 안 만든 놀이'}`);
      c.addEventListener('click', () => (sel === c ? close() : show(c, l, key)));
      cells.append(c);
    }
    sec.append(h('div', { className: 'stg' }, [h('p', {}, [h('b', { textContent: `${st.n}${key === 'english' ? '구간' : '단계'} 「${st.name}」` }), h('span', { textContent: `할 수 있게 되는 것: ${st.can_do}` })]), cells]));
  }
  root.append(sec);
}
root.append(h('footer', { textContent: '구경하기 · 해 보기는 아이의 기록에 남지 않아요.' }));
window.__m = { counts };
