// 알파벳 노래 — 옛 가락을 코드로 낸 맑은 소리로 치고, 글자 이름 줄을 박자에 맞춰 들려준다. 밤하늘의 별마다 글자가 하나씩 있고, 이름이 들릴 때 별과 글자가 같이 빛난다.
// 첫 판은 듣기만, 둘째 판은 켜지는 별을 누르면 반짝. 글자 하나에 한 박(0.75초), 줄의 끝 글자는 두 박. 소리 파일 안의 글자 자리는 scripts/kids_areas/en/align.py 가 이 박자에 맞춰 둔다.
// 2단계부터의 둘째 노래 칸(abc.2)은 둘째 판이 짚으며 부르기: 다음 별이 은은히 빛나고, 누르면 그 글자의 이름이 들린다. 누를 때까지 기다린다(틀림이 없다)
import { F, J, V, N, kit, sfx, spec, preload, opened, clock, glyph } from '../en.js';
export const BEAT = .75;
const HZ = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99, A: 880 };
// 줄 → 글자마다의 음. 도도 솔솔 라라 솔 / 파파 미미 레레 도. W 는 길어서 두 박
export const TUNE = { 'A B C D E F G': 'C C G G A A G2', 'H I J K': 'F F E E', 'L M N O P': 'D D D D C2', 'Q R S': 'G G F2', 'T U V': 'E E D2', 'W X': 'G2 F2', 'Y and Z': 'E E D2' };
export const notes = (text) => TUNE[text].split(' ').map((n) => [n[0], +n[1] || 1]);
function ring(f, d, g = .11) { const a = V.isMuted() ? null : V.ctx(); if (!a) return; try { const t = a.currentTime + .005; [[1, g], [2, g * .34], [4, g * .1]].forEach(([k, v]) => { const o = a.createOscillator(), e = a.createGain(); o.frequency.value = f * k; e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(v, t + .012); e.gain.exponentialRampToValueAtTime(.0001, t + d * (k > 1 ? .6 : 1)); o.connect(e); e.connect(V.out()); o.start(t); o.stop(t + d + .05); }); } catch (e) { /* 소리 없이 */ } }
const STAR = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="' + Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90) / 57.2958, r = i % 2 ? 31 : 47; return (i ? 'L' : 'M') + (50 + r * Math.cos(a)).toFixed(1) + ' ' + (52 + r * Math.sin(a)).toFixed(1); }).join('') + 'z"/></svg>';
export const lettersOf = (text) => text.flatMap((s) => s.split(' ').filter((x) => x !== 'and'));
export async function song(t, cell, dots) {
  const { lines, text, song: id } = cell.items, mode = cell.items.case || 'upper', S = lines.map((id, i) => ({ id, n: notes(text[i]), and: text[i].includes('and') })), ABC = lettersOf(text), n = ABC.length, few = n < 8, rows = few ? [n] : n < 12 ? [5, n - 5] : [7, 7, 7, n - 21], cx = few ? 640 : (kit.Z.side[0] + kit.Z.side[1]) / 2, [w, gx, gy, y0] = few ? [158, 14, 0, 226] : n < 12 ? [164, 6, 196, 290] : [123, 2, 129, 212], box = few ? [1224, 256, 232] : n < 12 ? [900, 440, 386] : [900, 546, 406], tapped = N > 1 && id === 'abc.2'; preload([...lines, ...(tapped ? ABC.map((x) => 'ln.' + x) : [])]);
  const face = (x) => { const L = mode === 'both' ? [x, x.toLowerCase()] : [mode === 'lower' ? x.toLowerCase() : x], b = mode === 'upper' ? '-6 -6 112 112' : null; return STAR + `<span class="elt${L.length > 1 ? ' two' : ''}">${L.map((c) => glyph(c, b)).join('')}</span>`; };
  for (const round of [0, 1]) {
    F.clearUI(); dots(round, 2); const sky = document.createElement('div'); sky.className = 'esky'; document.querySelector('#place > *').append(sky); sky.style.width = F.pc(box[0]); sky.style.height = F.pc(box[1]); F.mv(sky, cx, box[2]); await J.place(...(few ? kit.DOG.mid : kit.DOG.left), t);
    let k = 0; const B = rows.flatMap((m, r) => Array.from({ length: m }, (_, i) => { const e = F.mk('button', 'estar', cx + (i - (m - 1) / 2) * (w + gx), y0 + r * gy + (few ? (i % 2 ? 16 : -14) : 0), face(ABC[k])); e._x = cx + (i - (m - 1) / 2) * (w + gx); e._y = y0 + r * gy; e._f = 'star'; e.style.width = e.style.height = F.pc(w); e.dataset.word = ABC[k]; e.setAttribute('aria-label', ABC[k++]); return e; }));
    await J.wait(.5, t); const taps = round === 1; let off = null; k = 0; const step = (e, on) => { const a = B[k - 1]; if (a) { a.classList.remove('now'); delete a.dataset.want; } if (on) e.classList.add('on', 'now'); };
    const HZS = S.flatMap((s) => (s.and ? [s.n[0], s.n[2]] : s.n));      // 「Y and Z」: and 에는 별이 없다
    try {
      if (taps && tapped) {
        await opened(t); F.turn('me');
        for (; k < n; k++) { const e = B[k]; step(e); e.classList.add('call'); await F.tapIdle((F.expect(e), [e]), t, 6, () => kit.hopEl(e)); e.classList.remove('call'); step(e, true); ring(HZ[HZS[k][0]], 1); J.dog.s = -.05; await V.say(spec('ln.' + ABC[k])); F.chk(t); await J.wait(.1, t); }
      } else {
        if (taps) { const h = (ev) => { ev.stopPropagation(); const e = ev.currentTarget; if (!e.classList.contains('on')) return; e.classList.remove('tw'); void e.offsetWidth; e.classList.add('tw'); ring(1568, .5, .05); }; B.forEach((e) => { e.dataset.tap = '1'; e.addEventListener('pointerdown', h); }); F.turn('me'); off = () => B.forEach((e) => { e.removeEventListener('pointerdown', h); delete e.dataset.tap; delete e.dataset.want; }); F.snap(); } else F.turn('jo', 'bright');
        await opened(t); for (const f of ['C', 'E', 'G']) { ring(HZ[f] / 2, .9, .07); await J.wait(BEAT, t); }
        for (const s of S) {
          const from = V.log.played.length, said = V.say(spec(s.id)); for (let w0 = 0; w0 < .6 && V.log.played.length === from; w0 += .03) await J.wait(.02, t);      // 소리가 나기 시작한 때부터 박자를 센다
          const at = clock(t); let b = 0; for (const [i, [f, d]] of s.n.entries()) { if (!(s.and && i === 1)) { const e = B[k]; step(e, true); k++; if (taps) F.expect(e); } ring(HZ[f], d * BEAT + .35); J.dog.s = -.05; if (k % 4 === 1) J.setSprite(k % 8 === 1 ? 'sit2' : 'sit0', .14); b += d; await at(b * BEAT); }
          await said; F.chk(t);
        }
      }
      B.at(-1).classList.remove('now'); for (const f of ['E', 'D', 'C']) { ring(HZ[f], .9, .08); await J.wait(.3, t); } B.forEach((e) => e.classList.add('tw')); sfx('spark'); await J.good(t, round === 1);
    } finally { if (off) off(); }
    dots(round + 1, 2); await J.wait(.6, t); sky.remove();
  }
}
