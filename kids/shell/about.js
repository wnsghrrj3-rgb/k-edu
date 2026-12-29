// /kids/about/ — 어른용 소개 한 화면(40번 문서 20절). 내 마당 맨 아래 띠의 「자세히」 · 부모 기록 · 섬 지도 어른 단추에서 들어온다.
// ① 무엇인가 ② 어떻게 배우나 ③ 무엇을 배우나(섬 셋) ④ 놀이 하나 구경하기(설명과 함께 보기). 단짝이 없어도 볼 수 있다. 아무것도 저장하지 않는다.
import { installDefs, svg } from '../art/defs.js';
import { island } from '../art/ui.js';

installDefs();
const root = document.getElementById('app');
const h = (tag, props = {}, kids = []) => { const n = document.createElement(tag); Object.assign(n, props); for (const k of [].concat(kids)) if (k) n.append(k); return n; };
const back = h('a', { className: 'back', href: '../isle/', textContent: '← 아이 화면으로' });
back.addEventListener('click', (e) => { if (history.length > 1 && document.referrer && new URL(document.referrer).origin === location.origin) { e.preventDefault(); history.back(); } });
const isle = (s, name, line) => { const d = h('div'); d.innerHTML = svg(island(s), 360, 300); d.append(h('b', { textContent: name }), h('span', { textContent: line })); return d; };
root.append(
  h('header', {}, [back, h('h1', { textContent: '케이에듀 어린이' })]),
  h('section', {}, [h('h2', { textContent: '무엇인가요' }),
    h('p', { className: 'lead', textContent: '초등 입학 전 아이가 혼자 놀면서 한글 · 수 · 영어를 익히는 곳이에요.' }),
    h('p', { className: 'muted', textContent: '하루에 한두 놀이, 한 놀이는 몇 분이면 끝나요. 글을 몰라도 목소리와 그림으로 혼자 합니다.' })]),
  h('section', {}, [h('h2', { textContent: '어떻게 배우나요' }),
    h('p', { className: 'lead', textContent: '먼저 보고, 같이 하고, 혼자 해 봅니다. 놀이마다 새로 배우는 것은 하나뿐이에요.' }),
    h('ul', { className: 'steps' }, ['먼저 보기', '같이 하기', '혼자 하기'].map((t) => h('li', { textContent: t })))]),
  h('section', {}, [h('h2', { textContent: '무엇을 배우나요' }),
    h('div', { className: 'isles' }, [
      isle('korean', '한글', '모음부터 받침 낱말과 짧은 문장까지'),
      isle('math', '수', '세기부터 10까지 더하고 빼기까지'),
      isle('english', '영어', '낱말 듣기부터 짧은 이야기까지')])]),
  h('section', {}, [h('h2', { textContent: '놀이 하나 구경하기' }),
    h('p', { className: 'muted', textContent: '놀이 하나가 그대로 돌고, 화면 아래에 지금 하는 일과 그렇게 만든 이유가 두 줄로 나와요. 기록은 남지 않아요.' }),
    h('a', { className: 'go', href: '../play/?id=M01&guide=1', textContent: '▶ 놀이 하나 구경하기' })]),
  h('p', { className: 'muted', style: 'text-align:center' }, [h('a', { href: '../map/', textContent: '놀이 지도 — 무엇을 할 수 있는지 한눈에' })]),
  h('footer', { textContent: '소리를 켜고 아이에게 건네주세요. 기록은 이 기기(브라우저)에만 남고 서버로 가지 않아요.' }),
);
