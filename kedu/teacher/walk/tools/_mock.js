/* 시험 대본 — 어떤 차시에든 자리만 채운 대본을 물려 엔진과 배치를 본다(아이에게 나가지 않는다 · 파일로 남기지 않는다). */
'use strict';
const L = require('./_lib');
const ONE = { g12: '이 그림에서 먼저 볼 곳은 어디일까요?', g34: '이 그림을 보고 가장 먼저 살펴볼 것은 무엇일까요?', g56: '이 자료에서 시대의 모습을 알려 주는 부분은 어디일지 골라 볼까요?' };
function mock(K) {
  const pj = L.expand(K), w = { schema: 'walk/1', lesson: K.key, data: 'kedu/teacher/data/' + K.unit + '.js', title: pj.meta.title, band: K.band, tone: '해요', slides: {}, problems: {}, more: { label: '심화 문제 더 풀기', set: 'x.json' } };
  const ask = (q) => ({ choices: ['첫째 것이에요', '둘째 것이에요', '셋째 것이에요'], answer: '둘째 것이에요', help: { say: '차례로 하나씩 짚어 봐요.', count: { words: ['하나', '둘', '셋'] } }, right: '맞아요, 둘째 것이에요.' });
  const prob = (k, Q, s) => {
    const A = (n, pt, ex) => Object.assign({ type: 'ask', label: '칸 ' + n, name: '칸', q: n + '째 칸은 어느 쪽에 어울릴까요?', choices: ['이쪽이에요', '저쪽이에요'], answer: '저쪽이에요', help: Object.assign({ say: '글을 다시 읽어 봐요.' }, ex), right: { say: '맞아요, 저쪽이에요.', lead: '그럼' } }, pt ? { point: { at: pt } } : {});
    const p = { kind: Q.kind === 'nums' && Q.parts.length === 1 ? 'num' : Q.kind, q: '알맞은 답은 무엇일까요?', ladder: [A('첫', null, { hi: { words: ['그'] } })], solution: '차례로 살펴보면 답이 나와요. 그래서 이것이 답이에요.', done: '맞아요! 잘 찾았어요.', advice: [] };
    const pt = { pick: 'opt:0', multi: 'opt:1', match: 'left:0', sort: 'card:0', order: 'slot:0', nums: 'box:0' }[Q.kind]; if (pt) p.ladder.push(A('둘', pt)); p.ladder.push({ type: 'show', label: '보여 주기', say: '앞에서 찾은 것을 이어 봐요.', seq: { steps: ['먼저', '그다음', '마지막'] }, lead: '이제' });
    const W = (when, eg, say) => ({ when, eg, say }), key = Q.key || []; const sw = (a, i, j) => { const x = a.slice(); [x[i], x[j]] = [x[j], x[i]]; return x; };
    if (Q.kind === 'pick') p.wrong = Q.options.map((o, i) => o.correct ? null : W({ opt: i }, i, (i + 1) + '번은 다른 뜻이에요.')).filter(Boolean);
    else if (Q.kind === 'multi') { const ok = Q.options.map((o, i) => o.correct ? i : -1).filter(i => i >= 0), no = Q.options.map((o, i) => o.correct ? -1 : i).filter(i => i >= 0); p.wrong = []; if (ok.length > 1) p.wrong.push(W({ missing: true }, ok.slice(1), '빠진 것이 있어요.')); if (no.length) p.wrong.push(W({ opt: no[0] }, [ok[0], no[0]], '하나는 어울리지 않아요.')); p.wrong.push(W({ extra: true }, ok.concat(no.slice(-1)), '아닌 것이 섞였어요.')); if (no.length < 2) p.wrong.pop(); p.wrong.push(W({ any: true }, no.slice(-1), '다시 하나씩 살펴봐요.')); }
    else if (Q.kind === 'match') p.wrong = [W({ pair: 0 }, sw(key, 0, 1), '첫째 짝을 다시 봐요.'), W({ any: true }, key.length > 2 ? sw(key, 1, 2) : sw(key, 0, 1), '{n}개의 짝이 달라요.')].slice(0, key.length > 2 ? 2 : 1);
    else if (Q.kind === 'sort') { const m = (i) => key.map((v, j) => j === i ? (v + 1) % Q.bins.length : v); p.wrong = [W({ item: 0 }, m(0), '첫째 카드를 다시 봐요.'), W({ any: true }, m(1), '{n}장이 다른 통에 있어요.')]; }
    else if (Q.kind === 'order') p.wrong = [W({ at: 0 }, sw(key, 0, 1), '맨 처음을 다시 봐요.'), W({ any: true }, sw(key, 1, 2), '가운데 차례를 다시 봐요.')];
    else if (Q.kind === 'nums' || Q.kind === 'num') { const v = Q.kind === 'num' ? [Q.answer] : Q.parts.map(x => x.v), g = (i, d) => v.length === 1 ? v[0] + d : v.map((x, j) => j === i ? x + d : x); p.wrong = [W(v.length > 1 ? { part: 0, near: 1 } : { near: 1 }, g(0, 1), '거의 다 왔어요.')]; if (v.length > 1) p.wrong.push(W({ part: 1 }, g(1, 5), '뒤의 칸을 다시 봐요.')); p.wrong.push(W({ any: true }, g(0, 7), '다시 살펴봐요.')); }
    else if (Q.kind === 'frac') { const [a, b] = Q.answer.split('/').map(Number); p.wrong = [W({ swap: true }, [b + '/' + a], '위와 아래가 바뀌었어요.'), W({ top: true }, [(a + 1) + '/' + b], '분자를 다시 세어 봐요.'), W({ bottom: true }, [a + '/' + (b + 1)], '분모를 다시 봐요.'), W({ any: true }, [(a + 1) + '/' + (b + 2)], '다시 살펴봐요.')]; if (a === b) p.wrong.shift(); }
    else { p.wrong = []; p.done = '잘 생각했어요.'; } w.problems[k] = p;
  };
  pj.slides.forEach((s, i) => {
    if (s.lv) return Object.keys(s.lv.levels).forEach(v => prob(s.id + '|' + v, s.lv.levels[v], s)); if (s.learn) return prob(s.id, s.learn, s); if (s.block === 'cover' || s.block === 'self_assessment') return void (w.slides[s.id] = { keep: true });
    const b = [{ say: '이 장면을 같이 살펴봐요.' }, { say: ONE[K.band], ask: ask() }, { say: '차례로 따라가 봐요.', seq: { steps: ['먼저', '그다음', '마지막'] } }]; if (/\bfig\b/.test(JSON.stringify(s.data).slice(0, 4000)) && s.block === 'concept') b[2].point = {}; if (s.block === 'misconception') b[2].point = { at: 'right' }; if (s.block === 'summary') b[2].point = { at: 'item:0' }; w.slides[s.id] = { beats: b };
  }); return w;
}
const over = (K, w) => ({ '/kedu/teacher/walk/index.js': 'window.KT2_WALK_INDEX={};window.KT2_WALK_READY=' + JSON.stringify({ [K.unit]: [K.l] }) + ';', ['/kedu/teacher/walk/' + K.unit + '.js']: 'window.KT2_WALK=window.KT2_WALK||{};window.KT2_WALK[' + JSON.stringify(K.key) + ']=' + JSON.stringify(w) + ';' });
module.exports = { mock, over };
