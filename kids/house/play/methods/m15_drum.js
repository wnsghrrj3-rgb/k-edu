// 15 박자 두드리기 — 마디 수만큼 북을 친다. 손을 멈추면 센다.
// 판: { n, parts: ['바','나','나'](들려줄 마디), f: 얼굴, say, done } · 박자 무늬: { pat: ['쿵','짝',…] }(큰북 · 작은북)
import { J, F, card, mk, glow, guide, leave, sfx, lay, put, at, Z, DOG, UI } from './kit.js?v=74';
export async function run(c, r) {
  const { t } = c; await J.place(...DOG.left, t); const pat = r.pat, n = pat ? pat.length : r.n, top = r.f ? card(r.f, ...at('cue'), { w: 176, tag: 'div' }) : null;
  const A = [Z.side[0], Z.side[1], 250, 708], D = lay(A, pat ? 2 : 1, { w: pat ? 270 : 330, gap: 110 }).map((p, i) => put(i ? 'gift.bell' : 'prop.drum', p, { cls: 'thing drum' })); const bar = mk('div', 'beats', ...at('play', .5, .17), ''), KEY = ['쿵', '짝'];
  const draw = (k, ghost) => { bar.innerHTML = Array.from({ length: Math.max(k, ghost || 0) }, (_, i) => `<i class="${i < k ? 'on' : ''}${pat && pat[i] === '짝' ? ' sm' : ''}">${(pat || r.parts || [])[i] ? F.V.plain((pat || r.parts)[i]) : ''}</i>`).join(''); };
  const beat = async (d, s) => { d.classList.remove('hitd'); void d.offsetWidth; d.classList.add('hitd'); sfx(d === D[1] ? 'tak' : 'drum'); J.dog.s = -.08; if (s) c.say(s); };
  const play = async () => { for (let i = 0; i < n; i++) { draw(i + 1, n); beat(pat ? D[KEY.indexOf(pat[i])] : D[0]); if (r.parts && !r.whole) await c.talk(r.parts[i], .55); else await J.wait(.6, t); } };
  await c.ask(); if (r.parts || pat) { await c.heard(); await play(); } if (c.demo) { if (!(r.parts || pat)) await play(); } else {
    for (;;) {
      draw(0, c.mode === 'together' || c.misses ? n : 0); await c.heard(); guide(UI.drumTry); c.say(UI.drumTry); let k = 0, bad = false; const slow = c.mode === 'together' || c.misses > 0;      // 동그라미로 몇 번인지 보일 때는 천천히 쳐도 끝까지 기다린다(혼자 처음 칠 때는 손을 2.6초 멈추면 센다)
      F.expect(pat ? D[KEY.indexOf(pat[0])] : D[0]); if (c.help) glow(pat ? D[KEY.indexOf(pat[0])] : D[0], true);
      for (;;) {
        const e = await tapOr(D, !k || (slow && k < n) ? 0 : slow ? .7 : 2.6, t, c); D.forEach((d) => glow(d, false)); if (!e) break; k++; draw(k, c.mode === 'together' || c.misses ? n : 0); beat(e); if (pat && e !== D[KEY.indexOf(pat[k - 1])]) { bad = true; break; } if (pat && k === n) break; if (k > n + 3) break;
        delete D[0].dataset.want; if (D[1]) delete D[1].dataset.want; if (k < n) { const w = pat ? D[KEY.indexOf(pat[k])] : D[0]; F.expect(w); if (c.help) glow(w, true); }
      }
      if (!bad && k === n) break; await c.wrong({ say: UI.drumNo }); await J.wait(.2, t); await play(); await J.wait(.4, t);
    }
  }
  draw(n); bar.classList.add('beatok'); const s = r.done || (r.parts ? r.parts.map(F.V.plain).join('') : null); if (s) { guide(F.V.plain(s)); await c.talk(s, .5); } await c.right(); leave(top, D, bar);
}
// 누르거나, 정한 시간이 지나면 null(손을 멈추면 센다)
function tapOr(D, sec, t, c) { return new Promise((res, rej) => { let done = false; const fin = (v) => { if (done) return; done = true; clearInterval(id); clearTimeout(to); D.forEach((d, i) => d.removeEventListener('pointerdown', hs[i])); offI(); F.turn('jo', true); if (v === false || t !== J.seq) rej(new J.Stop()); else { if (v) { F.V.stop(); } res(v); } }; const hs = D.map((d) => { d.dataset.tap = '1'; const h = (ev) => { ev.stopPropagation(); fin(d); }; d.addEventListener('pointerdown', h); return h; }); const to = sec ? setTimeout(() => fin(null), sec * 1000 / Math.min(4, J.speed)) : 0; const offI = sec ? () => {} : F.idler(t, 6, () => { guide(UI.drumTry); c.say(UI.drumTry); }), id = setInterval(() => { if (t !== J.seq) fin(false); }, 300); F.turn('me'); if (window.__auto) { F.snap(); const w = D.find((d) => d.dataset.want); if (w) F.autoWant(D); fin(w || null); } }); }
export const lines = (r) => [r.say, UI.drumTry, UI.drumNo, r.done || (r.parts ? r.parts.join('') : null), ...(r.parts && !r.whole ? r.parts : [])];
