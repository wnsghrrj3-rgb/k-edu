// 14 글자 조립 — 조각을 자음 · 모음 · 받침 칸에 끼운다. (넷째 묶음 「글자 만들기」의 흐름과 말)
// 판: { s: '가', blank: 'c'|'v'|'cv'|'f'|'cvf', tiles: [조각…], w: '가방', pic: 얼굴, say, blend: 다 되면 들리는 말, no: { 조각: 말 } } · 낱말 잇기: { word: '나무', tiles: ['나', '무', '다'], pic, say }
import { J, F, card, mk, move, glow, wobble, guide, leave, lay, at, DOG, sfx, UI } from './kit.js?v=72';
import { split, join, isDown } from './strokes.js?v=72';
export async function run(c, r) {
  const { t } = c; await J.want(['wink', 'laugh'], t); await J.place(...DOG.left, t); const word = !!r.word, S = word ? null : split(r.s); const blank = word ? r.word.split('').map((_, i) => i) : [...r.blank], want = word ? r.word.split('') : blank.map((k) => S[k]); const [px, py] = at('play', r.pic ? .3 : .5), TP = lay('hold', r.tiles.length, { w: 164, gap: 40 });
  const cell = (k) => `<span class="slot" data-k="${k}"></span>`, part = (k) => (blank.includes(k) ? cell(k) : S[k] ? `<span class="${k === 'v' ? 'vow' : ''} pt">${S[k]}</span>` : '');
  const blk = mk('div', 'block jb ' + (word ? 'wd' : (isDown(S.v) ? 'down' : 'side') + (S.f ? ' fin' : '')), px, py, word ? r.word.split('').map((_, i) => cell(i)).join('') : S.f ? `<span class="up">${part('c')}${part('v')}</span>${part('f')}` : part('c') + part('v'));
  const pic = r.pic ? card(`tag:${r.pic}|${r.w || ''}${r.w && !word && r.w.includes(r.s) ? '/' + r.s : ''}`, at('play', .74)[0], py, { w: 230, h: 240, tag: 'div', cls: 'thing' }) : null; if (pic && !r.w) pic.querySelector('em').remove();
  const T = r.tiles.map((x, i) => { const e = card('txt:' + x, TP[i].x, TP[i].y, { w: TP[i].w }); e._g = x; return e; }); await c.ask();
  for (let q = 0; q < blank.length; q++) {
    const slot = blk.querySelector(`[data-k="${blank[q]}"]`), b = slot.getBoundingClientRect(), s = F.stage.getBoundingClientRect(), sx = (b.left + b.width / 2 - s.left) / s.width * 1280, sy = (b.top + b.height / 2 - s.top) / s.height * 720; slot.classList.add('now'); const right = T.find((e) => e._g === want[q] && !e._used);
    if (c.help && c.mode === 'alone') glow(right, true);
    for (;;) { const e = await c.pick(T.filter((x) => !x._used), right, { pause: .3 }); if (e === right) break; move(e, sx, sy); await J.wait(.22, t); { const p = TP[T.indexOf(e)]; move(e, p.x, p.y); } wobble(e); await c.wrong({ say: (r.no && r.no[e._g]) || r.why || UI.again }); c.again(); }
    right._used = true; sfx('pop'); move(right, sx, sy); right.classList.add('fly'); await J.wait(.4, t); slot.className = 'pt' + (blank[q] === 'v' ? ' vow' : ''); slot.textContent = want[q]; right.remove();
  }
  await J.wait(.2, t); blk.innerHTML = '<span class="whole' + (word && r.word.length > 2 ? ' sm' : '') + '">' + (word ? r.word : join(S.c, S.v, S.f)) + '</span>'; blk.classList.add('made'); guide(word ? '<b>' + r.word + '</b>' : [S.c, S.v, S.f].filter(Boolean).map((x) => '<b>' + x + '</b>').join(' + ') + ' = <b>' + r.s + '</b>'); if (r.blend) await c.talk(r.blend, .9); if (r.after) { guide(F.V.plain(r.after)); await c.talk(r.after); } await c.right(); leave(blk, pic, T);
}
export const lines = (r) => [r.say, r.blend, r.after, r.why || UI.again, ...Object.values(r.no || {})];
