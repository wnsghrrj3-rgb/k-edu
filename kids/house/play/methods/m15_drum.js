// 15 박자 두드리기 — 마디 수만큼 북을 친다. 손을 멈추면 센다.
// 판: { n, parts: ['바','나','나'](들려줄 마디), f: 얼굴, say, done } · 박자 무늬: { pat: ['쿵','짝',…] }(큰북 · 작은북)
import { J, F, card, mk, glow, wobble, guide, gone, sfx, UI } from './kit.js?v=1';
export async function run(c, r) {
  const { t } = c; await J.place(180, 640, t); const pat = r.pat, n = pat ? pat.length : r.n, top = r.f ? card(r.f, 330, 262, { w: 190, tag: 'div' }) : null;
  const D = pat ? [card('prop.drum', 560, 452, { w: 250, cls: 'thing drum' }), card('gift.bell', 900, 452, { w: 210, cls: 'thing drum' })] : [card('prop.drum', 720, 440, { w: 290, cls: 'thing drum' })]; const bar = mk('div', 'beats', 720, 226, ''), KEY = ['쿵', '짝'];
  const draw = (k, ghost) => { bar.innerHTML = Array.from({ length: Math.max(k, ghost || 0) }, (_, i) => `<i class="${i < k ? 'on' : ''}${pat && pat[i] === '짝' ? ' sm' : ''}">${(pat || r.parts || [])[i] || ''}</i>`).join(''); };
  const beat = async (d, s) => { d.classList.remove('hitd'); void d.offsetWidth; d.classList.add('hitd'); sfx(d === D[1] ? 'tak' : 'drum'); J.dog.s = -.08; if (s) c.say(s); };
  const play = async () => { for (let i = 0; i < n; i++) { draw(i + 1, n); beat(pat ? D[KEY.indexOf(pat[i])] : D[0], r.parts && !r.whole ? r.parts[i] : null); await J.wait(.55, t); } };
  await c.ask(); if (r.parts || pat) { if (!c.demo) await J.wait(F.readSec(r.say) || .8, t); await play(); } if (c.demo) { if (!(r.parts || pat)) await play(); } else {
    for (;;) {
      draw(0, c.mode === 'together' || c.misses ? n : 0); guide(UI.drumTry); let k = 0, bad = false; F.expect(pat ? D[KEY.indexOf(pat[0])] : D[0]); if (c.help) glow(pat ? D[KEY.indexOf(pat[0])] : D[0], true);
      for (;;) {
        const e = await tapOr(D, k ? 1.5 : 0, t, c); D.forEach((d) => glow(d, false)); if (!e) break; k++; draw(k, c.mode === 'together' || c.misses ? n : 0); beat(e); if (pat && e !== D[KEY.indexOf(pat[k - 1])]) { bad = true; break; } if (pat && k === n) break; if (k > n + 3) break;
        delete D[0].dataset.want; if (D[1]) delete D[1].dataset.want; if (k < n) { const w = pat ? D[KEY.indexOf(pat[k])] : D[0]; F.expect(w); if (c.help) glow(w, true); }
      }
      if (!bad && k === n) break; await c.wrong({ say: UI.drumNo }); await J.wait(.2, t); await play(); await J.wait(.4, t);
    }
  }
  draw(n); bar.classList.add('okb'); const s = r.done || (r.parts ? r.parts.join('') : null); if (s) { guide(F.V.plain(s)); await c.talk(s, .5); } await c.right(); gone(top, D, bar); void wobble;
}
// 누르거나, 정한 시간이 지나면 null(손을 멈추면 센다)
function tapOr(D, sec, t, c) { return new Promise((res, rej) => { let done = false; const fin = (v) => { if (done) return; done = true; clearInterval(id); clearTimeout(to); D.forEach((d, i) => d.removeEventListener('pointerdown', hs[i])); if (v === false || t !== J.seq) rej(new J.Stop()); else res(v); }; const hs = D.map((d) => { d.dataset.tap = '1'; const h = (ev) => { ev.stopPropagation(); fin(d); }; d.addEventListener('pointerdown', h); return h; }); const to = sec ? setTimeout(() => fin(null), sec * 1000 / Math.min(4, J.speed)) : 0; let z = 0; const id = setInterval(() => { if (t !== J.seq) return fin(false); if (!sec && ++z % 6 === 0) { c.again(); F.bump(); } }, 1000 / J.speed); }); }
export const lines = (r) => [r.say, UI.drumTry, UI.drumNo, r.done || (r.parts ? r.parts.join('') : null), ...(r.parts && !r.whole ? r.parts : [])];
