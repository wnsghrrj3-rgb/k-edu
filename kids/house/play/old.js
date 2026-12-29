// 넷째 묶음의 놀이 셋 — 흐름과 말은 그대로 두고 방법 1 · 14 · 13 · 4 · 7 부품으로 다시 묶었다. 주소는 /kids/house/play/count/ · hangul-build/ · eng-act/ 그대로.
const T3 = ['ㄱ', 'ㄴ', 'ㄷ'], SYL = { 가: ['ㄱ', '가방', 'card.bag', '그, 아, 가!'], 나: ['ㄴ', '나비', 'card.butterfly', '느, 아, 나!'], 다: ['ㄷ', '다람쥐', 'word.squirrel', '드, 아, 다!'] };
const no = (s) => Object.fromEntries(Object.keys(SYL).filter((x) => x !== s).map((x) => [SYL[x][0], `${x}? ${SYL[s][1]}의 ${s}!`]));
const build = (s, mode) => ({ m: 14, mode, s, blank: 'c', tiles: T3, w: SYL[s][1], pic: SYL[s][2], say: `${SYL[s][1]}. ${SYL[s][1]}의 ${s}.`, blend: 'letter:' + SYL[s][3], after: SYL[s][1], no: no(s) });
const fetch1 = (s, order) => ({ m: 4, mode: 'alone', opts: order.map((x) => 'txt:' + x), ans: order.indexOf(s), names: order.map((x) => `letter:${x}!`), say: `${s}! ${s}를 물어 와!` });
const K = ['', '하나', '둘', '셋', '넷', '다섯'];
export const OLD = {
  count: { id: 'count', title: '수 세기', m: 1, place: 'kitchen', rounds: [2, 3, 1, 4, 5].map((n) => ({ n, item: 'prop.bread.loaf', eat: 1, say: `빵 ${K[n]} 줘!` })) },
  'hangul-build': { id: 'hangul-build', title: '글자 만들기', m: 14, place: 'room', intro: 'bag', introSay: '조림이가 글자를 물고 왔어.', rounds: [build('가', 'demo'), build('나', 'alone'), build('다', 'alone'), { m: 13, mode: 'alone', top: 'txt:나', opts: ['card.bag', 'card.butterfly', 'word.squirrel'], ans: 1, names: ['가방', '나비', '다람쥐'], say: '나. 나로 시작하는 것은?' }, fetch1('가', ['나', '가', '다']), fetch1('다', ['가', '다', '나'])] },
  'eng-act': { id: 'eng-act', title: '조림이, 해 봐!', m: 7, place: 'yard', rounds: [['learn', 'sit', 1], ['learn', 'run', 2], ['quiz', 'run', 2], ['quiz', 'sit', 2], ['learn', 'jump', 3], ['quiz', 'jump', 3], ['quiz', 'sit', 3], ['quiz', 'run', 3]].map(([k, a, n]) => ({ k, a, known: ['sit', 'run', 'jump'].slice(0, n) })) },
};
