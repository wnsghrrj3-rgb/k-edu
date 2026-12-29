// 22 그림책 읽기 — 화면 가득 그림 한 쪽, 아래 글 띠에 한 문장. 읽히는 낱말이 차례로 빛난다.
//   listen  쪽마다 문장 → 손가락으로 넘긴다(넘길 곳을 누르거나 옆으로 민다. 여섯 초 기다리면 넘길 곳이 뛴다). 그림이나 글 띠를 누르면 다시 읽어 준다
//   echo    쪽마다 문장 → 「Read with me!」 → 아이가 말할 틈 → 저절로 다음 쪽. 마이크를 켠 집은 끝에 「내 목소리로 듣기」 단추 하나. 소리는 이 함수 안에만 있다가 끝나면 사라진다
// 쪽의 그림: 그 쪽의 낱말 그림을 그 책의 배경(art/draw.js 의 PAGE) 위에 크게
import { F, J, V, kit, sfx, spec, pic, sentence, preload, opened } from '../en.js';
import { page } from '../art/draw.js';
import { listenChild, nod, playBack, MIC } from '../mic.js';
const CSS = `.epage{position:absolute;inset:0;overflow:hidden;z-index:5}.epage>svg,.epage>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.epage.in{animation:epin .5s ease-out}@keyframes epin{from{transform:translateX(100%);box-shadow:-2cqw 0 3cqw rgba(0,0,0,.3)}}
.estrip{border-radius:2.6cqw;background:rgba(255,253,246,.97);box-shadow:0 .5cqw 0 rgba(90,60,20,.22);display:grid;place-items:center;z-index:812;font:700 4.6cqw/1.2 "Andika","Jua",sans-serif;color:#2c5a94;border:0;white-space:nowrap}.estrip .esent i{padding:.02em .1em}
.eturn{border-radius:50%;background:#ffd34d;box-shadow:0 .6cqw 0 #d79a1e;display:grid;place-items:center;z-index:830}.eturn svg{width:56%}.emine{border-radius:50%;background:#ef6f5a;color:#fff;box-shadow:0 .6cqw 0 #b94a38;display:grid;place-items:center;z-index:830}.emine svg{width:58%}
.epic{pointer-events:auto;background:none;z-index:806}.epic .fj{max-width:none;max-height:none;width:100%}.epic .art{width:100%}.epic.pho{padding:.8cqw;background:#fff;border-radius:2cqw;box-shadow:0 .6cqw 0 rgba(60,40,10,.2)}`;
let css = false; const NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l9 8-9 8z" fill="#fff" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/></svg>', MINE = MIC;
const round = (cls, html, label, x, y, w) => { const e = F.mk('button', cls, x, y, html); Object.assign(e.style, { width: F.pc(w), height: F.pc(w) }); e.setAttribute('aria-label', label); e._x = x; e._y = y; e._f = cls; return e; };
export async function book(t, b, mode, dots) {
  if (!css) { css = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
  const title = `b.${b.n}.title`, n = b.pages.length, clips = []; preload([title, ...b.pages, 'p.read']); await J.want(['sit0', 'sit2', 'laugh'], t); await J.place(...kit.DOG.left, t); await opened(t); let bg = null;
  const CX = 790, CY = 352, STRIP = [806, 640, 808, 104];
  const draw = (id, words, w = 380) => {
    F.ui.innerHTML = ''; const p = document.createElement('div'); p.className = 'epage' + (bg ? ' in' : ''); p.innerHTML = page(b.id); document.querySelector('#place > *').append(p); const old = bg; bg = p; if (old) setTimeout(() => old.remove(), 520 / J.speed);
    const P = words.length > 1 ? kit.lay([350, 1130, 150, 560], words.length, { w: 176, per: 4, gap: 26, gy: 20 }) : [{ x: CX, y: CY, w, h: w }], C = words.map((x, i) => { const e = kit.card(pic(x, 0), P[i].x, P[i].y, { w: P[i].w, h: P[i].h, tag: 'div', cls: 'thing epic' }); if (x === 'farm') e.classList.add('pho'); e._f = 'page'; e.style.setProperty('--w', F.pc(P[i].w)); return e; });
    const s = F.mk('button', 'estrip', STRIP[0], STRIP[1], sentence(id)); Object.assign(s.style, { width: F.pc(STRIP[2]), height: F.pc(STRIP[3]) }); s._x = STRIP[0]; s._y = STRIP[1]; s._f = 'strip'; F.guide(''); return { C, s };
  };
  const read = async (id) => { await V.say(spec(id)); F.chk(t); };
  // 넘기기: 누르거나 왼쪽으로 민다
  const turn = async (id, { C, s }, extra) => {
    const e = round('eturn', NEXT, '다음 쪽', 1212, 372, 116); kit.pop(e); let x0 = null; const down = (ev) => { x0 = ev.clientX; }, up = (ev) => { if (x0 != null && x0 - ev.clientX > F.stage.clientWidth * .08) e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); x0 = null; }; F.stage.addEventListener('pointerdown', down, true); window.addEventListener('pointerup', up);
    try { for (;;) { F.expect(e); const g = await F.tapIdle([e, s, ...C, ...(extra ? [extra] : [])], t, 6, () => kit.hopEl(e)); if (g === e) break; if (g === extra) return extra; kit.hopEl(C[0]); await read(id); } } finally { F.stage.removeEventListener('pointerdown', down, true); window.removeEventListener('pointerup', up); }
    sfx('paper'); return e;
  };
  try {
    let v = draw(title, b.words.slice(0, 1)); F.turn('jo', 'bright'); await read(title); F.chk(t); await turn(title, v);      // 표지
    for (const [i, id] of b.pages.entries()) {
      const w = b.words[i]; v = draw(id, w ? [w] : b.words); F.turn('jo', 'bright'); await J.wait(.55, t); await read(id);
      if (mode === 'echo') { await J.wait(.2, t); await V.say(spec('p.read')); F.chk(t); clips[i] = await listenChild(t, 1212, 372); if (!clips[i]) await nod(t); else kit.hopEl(v.C[0]); J.setSprite('sit0', .16); sfx('paper'); }
      else { F.turn('me'); await turn(id, v); }
      dots(i + 1);
    }
    if (clips.some(Boolean)) {      // 내 목소리로 듣기: 누르면 처음부터 끝까지 한 번. 안 들어도 된다
      const last = b.pages.at(-1); for (;;) { const m = round('emine', MINE, '내 목소리로 듣기', 1212, 236, 116); F.expect(m); const g = await turn(last, v, m); if (g !== m) break; for (const [i, id] of b.pages.entries()) { v = draw(id, b.words[i] ? [b.words[i]] : b.words); sfx('paper'); await J.wait(.55, t); if (clips[i]) await playBack(clips[i], t); else await read(id); await J.wait(.2, t); } }
    }
  } finally { document.querySelectorAll('.epage').forEach((e) => e.remove()); F.ui.innerHTML = ''; }
}
