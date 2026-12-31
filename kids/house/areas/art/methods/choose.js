// 둘 가운데 고르는 방법들: 소리 듣고 고르기(13) · 시키기(7) · 숨바꼭질(5) · 그림책 장면(19) · 도장 찍기(17) · 정리하기(8).
// 모양과 흐름은 공통 방법과 같다. 공통 방법은 제 말(집의 말 줄)을 하고 노래와 악기 소리를 받지 못해서 여기에 다시 묶었다
import { F, J, V, mk, lay, at, put, card, glow, sfx, leave, shuffle, pop, hopEl, DOG, kit, art, Tone, motion } from './core.js';
import { sing } from '../sound/song.js';
import { heard, patCard } from './rhythm.js';

// 들려줄 것: song.<노래>.<줄> 은 그 줄(읊는 소리와 가락), inst.<악기> 는 그 소리 세 번. 누르면 거기서 그친다
export async function hear(snd, t) {
  const [k, a, b] = snd.split('.'); if (k === 'song') return sing(a, t, { lines: [+b || 1] });
  const x = V.ctx(), gap = a === 'tri' ? 1.05 : .75, hold = x ? V.playBuf(x.createBuffer(1, Math.ceil(x.sampleRate * gap * 3), x.sampleRate)) : J.wait(gap * 3, t); let over = false; hold.then(() => { over = true; });
  for (let i = 0; i < 3 && !over; i++) { Tone.inst(a); await J.wait(gap, t); }
}
const soundOf = (r, t) => (r.kind ? () => heard(r, t) : r.sound ? () => hear(r.sound, t) : null);
export const listen = {
  async run(c, r) {
    const { t } = c, snd = soundOf(r, t), O = r.kind === 'beat' ? r.pats : r.opts; await J.place(...DOG.mid, t); const L = shuffle(O), C = lay('top', L.length, r.kind === 'beat' ? { w: 400, h: 190, gap: 70 } : { w: 192, gap: L.length > 2 ? 90 : 150 }).map((p, i) => { const e = r.kind === 'beat' ? patCard(L[i], p) : put(art(L[i]), p); e._k = L[i]; return e; }), R = C.find((e) => e._k === r.ans);
    const ear = card('spk', ...at('low', .5, .45), { w: 124, cls: 'ear' }); ear.setAttribute('aria-label', '다시 듣기'); await (r.kind === 'tempo' || r.kind === 'loud' ? c.ask(r.say, null, () => { pop(ear); return snd(); }) : c.ask(r.say, snd && (() => { pop(ear); return snd(); })));
    for (;;) {
      const e = await c.pick([...C, ear], R); if (e === ear) { pop(ear); J.dog.s = .06; if (snd) snd().catch(() => {}); else c.again(); continue; }
      if (e === R) break; await c.wrong(); if (c.once) break; c.again();
    }
    glow(R, true); R.classList.add('alive'); if (/^inst\./.test(r.sound || '')) Tone.inst(r.ans); await J.wait(.6, t); await c.right(); leave(C, ear);
  } };

export const command = {
  async run(c, r) {
    const { t } = c; await J.place(...DOG.mid, t); const L = shuffle(r.cmds), C = lay('top', L.length, { w: 192, gap: L.length > 2 ? 90 : 150 }).map((p, i) => { const e = put(art(L[i]), p); e._k = L[i]; return e; }), R = C.find((e) => e._k === r.ans); await c.ask();
    for (;;) { const e = await c.pick(C, R); hopEl(e); await motion(e._k, t, 2.2, .55); if (e === R) break; await c.wrong(); if (c.once) break; c.again(); }
    glow(R, true); await c.right(true); leave(C);
  } };

// 「꼭꼭 숨어라」 첫 두 줄이 나는 동안 조림이가 숨는다. 꼬리가 보이는 곳을 누른다
export const hide = {
  async run(c, r) {
    const { t } = c, L = shuffle(r.opts), P = lay([120, 1160, 250, 690], 2, { w: 264, gap: 200 }); await J.place(...DOG.mid, t);
    const C = L.map((k, i) => { const e = card(art(k), P[i].x, P[i].y, { w: P[i].w, cls: 'thing', z: 810 }); e._k = k; return e; }), R = C.find((e) => e._k === r.ans); await c.enter();
    const song = sing(r.song, t, { lines: [1, 2] }); await J.show('sit3', .14, 0, t); await J.wait(1.6, t); J.setSprite('sit0', .12); await J.wait(.3, t); await J.go(-280, 620, 'run', t); await song;
    const tail = card(art('tail'), R._x + 138, R._y + 34, { w: 170, tag: 'div', z: 806, cls: 'thing peek tailw', word: false }); sfx('paper'); await c.ask();
    for (;;) { const e = await c.pick(C, R); sfx('paper'); if (e === R) break; e.classList.add('open'); await J.wait(.5, t); for (let k = 0; k < 4; k++) J.fx('puff', e._x + (k - 1.5) * 26, e._y - 20, null, { '--dx': (k - 1.5) * 2 + 'cqw' }); e.classList.remove('open'); await c.wrong(); if (c.once) break; c.again(); }
    R.classList.add('open'); tail.remove(); J.dog.x = R._x; J.dog.y = DOG.left[1]; J.dog.sprite = 'sit0'; J.dog.prev = null; J.dog.fade = 1; J.sparks(R._x, R._y - 130); leave(C); await J.hopUp(t, 110); await c.right(true);
  } };

// 노래 그림 넷을 하나씩 눌러 듣고(그 노래의 첫 줄), 그다음 한 줄을 들려주고 둘 가운데 고른다
export const picture = {
  async run(c, r) {
    const { t } = c; await J.place(...DOG.left, t); const C = lay([352, 1240, 138, 648], r.spots.length, { w: 262, h: 238, per: r.spots.length > 4 ? 3 : 2, gap: r.spots.length > 4 ? 24 : 60, gy: 26 }).map((p, i) => { const e = put(art(r.spots[i]), p); e._k = r.spots[i]; return e; }), left = new Set(C); await c.ask();
    while (left.size) { const e = await c.pick(C, [...left], { quiet: true }); C.forEach((x) => glow(x, x === e)); hopEl(e); left.delete(e); J.dog.s = .08; const p = sing(e._k.slice(5), t, { lines: [1], x: 796 }); if (c.demo || !left.size) await p; else p.then((ok) => { if (ok) { glow(e, false); [...left].forEach(hopEl); } }).catch(() => {}); }
    C.forEach((x) => glow(x, false)); await J.wait(.6, t);
    for (const q of r.asks) {
      const two = C.filter((e) => q.opts.includes(e._k)), R = C.find((e) => e._k === q.ans); C.forEach((e) => e.classList.toggle('dim', !two.includes(e)));
      two.forEach(hopEl); await c.ask(r.ask_say, null, () => sing(q.ans.slice(5), t, { lines: [1], x: 796 }));
      for (;;) { const e = await c.pick(two, R); if (e === R) break; await c.wrong(); if (c.once) break; c.again(); }
      glow(R, true); await J.wait(.4, t); await c.right(); glow(R, false); C.forEach((e) => e.classList.remove('dim'));
    }
    leave(C);
  } };

// 보기 크레파스와 같은 색을 모두 누르면 조림이 발 도장이 찍힌다
export const stamp = {
  async run(c, r) {
    const { t } = c, n = r.paper.length, L = shuffle(r.paper); await J.place(...DOG.left, t); const ref = card(art(r.sample), ...at('cue'), { w: 174, tag: 'div', cls: 'made' }), P = lay('side', n, { w: 210, h: 230, gap: 40 }), paper = mk('div', 'paper', ...at('side')); paper.style.zIndex = 780; paper.style.width = F.pc(n * 250 + 60); paper.style.height = F.pc(310);
    const C = L.map((k, i) => { const e = put(art(k), P[i]); e._k = k; return e; }), left = new Set(C.filter((e) => e._k === r.sample)), all = left.size, st = []; await c.ask();
    while (left.size) {
      const e = await c.pick(C.filter((x) => !x._ok), [...left], { quiet: c.mode === 'together' && left.size < all });
      if (!left.has(e)) { glow(ref, true); hopEl(ref); await c.wrong(); glow(ref, false); if (c.once) break; c.again(); continue; }
      left.delete(e); e._ok = 1; sfx('thud'); const s = mk('div', 'pawst', e._x + 44, e._y + 44, kit.Art.html('paw')); s.style.zIndex = 830; st.push(s); J.dog.s = -.1; await J.wait(.45, t);
    }
    await c.right(); leave(ref, C, st, paper);
  } };

// 크레파스 넷을 같은 색 딱지가 붙은 상자에 넣는다(끌어서, 또는 크레파스를 누르고 상자를 누른다)
export const sort = {
  async run(c, r) {
    const { t } = c; await J.place(...DOG.left, t);
    const B = lay('hold', 2, { w: 240, h: 214, gap: 150 }).map((p, i) => { const e = put('prop.box', p, { cls: 'bin thing' }), l = card(art(r.boxes[i]), p.x, p.y + 30, { w: 118, tag: 'div', z: 812, cls: 'lbl' }); l.classList.add('binl'); l.style.width = l.style.height = F.pc(118); e._l = l; e._k = r.boxes[i]; return e; }), IP = lay('play', r.things.length, { w: 176, gap: 40 });
    let items = shuffle(r.things).map((k, i) => { const e = card(art(k), IP[i].x, IP[i].y, { w: IP[i].w }); e._k = k; e._h = IP[i]; return e; }); const all = [...items]; await c.ask();
    while (items.length) {
      const { item, to } = await c.carryTo(items, B, (e) => B.find((b) => b._k === e._k));
      if (to._k === item._k) { sfx('pop'); item.style.zIndex = 805; kit.move(item, to._x, to._y - 40); item.style.transform = 'translate(-50%,-50%) scale(.35)'; await J.wait(.35, t); item.style.opacity = 0; F.wobble(to); J.sparks(to._x, to._y - 110); await J.wait(.25, t); items = items.filter((e) => e !== item); }
      else { kit.move(item, item._h.x, item._h.y); hopEl(to._l); await c.wrong(); if (c.once) break; c.again(); }
    }
    await c.right(true); leave(B.map((b) => b._l), B, all);
  } };
