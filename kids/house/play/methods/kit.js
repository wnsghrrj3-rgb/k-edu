// 놀이 방법의 공통 도구 — 얼굴(카드에 무엇이 보이나) · 카드 놓기 · 고르기 · 끌기 · 틀림 두 단계.
// 얼굴 글: 'card.apple' 'prop.sock.red'(그림) · 'num:3' · 'dots:3' · 'txt:사과' · 'txt:사과/사'(그 글자만 산호색) · 'en:Apple' · 'grp:3:card.bread'(셋)
//   'jo:sit0'(조림이) · 'spk'(소리) · 'tag:card.apple|사과'(그림 + 낱말, 낱말에 / 가능) · 'shade:shape.star.blue'(그림자) · 'x0.6:얼굴'(크기) · 'many:a+b+c'(나란히)
import * as F from '../frame.js?v=70';
import { UI } from '../../voice/ui.js?v=70';
import { KNUM, ENUM } from '../../course/words.js?v=70';
export { F, UI, KNUM, ENUM };
export const { J, V, Place, Art, mk, mv, guide, glow, wobble, sfx } = F;
// ── 무대 구역(1280×720). 스무 방법은 모두 여기서 자리를 받는다. 방법 파일에는 자리 숫자를 적지 않는다.
//   y 0~128 안내 띠(판 동그라미 · 안내 줄 · 집 · 소리만) / 놀 것 play · 바닥 hold(담는 것 · 고를 것) / 왼쪽 아래 조림이, 그 위 cue(숫자 · 쪽지 · 다시 듣기)
//   side = play + hold 를 하나로 쓸 때 · top = 조림이가 가운데 설 때 위 한 줄 · left/right = 둘을 견줄 때 양옆
const X0 = 352, X1 = 1240;
export const Z = { cue: [36, 320, 138, 314], play: [X0, X1, 138, 446], hold: [X0, X1, 462, 708], side: [X0, X1, 138, 708], top: [48, 1232, 138, 330], left: [60, 480, 138, 520], right: [800, 1220, 138, 520], low: [48, 480, 462, 708] };
export const DOG = { left: [178, 652], mid: [640, 668] };
const zone = (z) => (typeof z === 'string' ? Z[z] : z);
// 구역을 가로줄 n 개로 나눈 i 번째
export const band = (z, i, n) => { const [a, b, c, d] = zone(z), h = (d - c) / n; return [a, b, c + h * i, c + h * (i + 1)]; };
// 구역 안의 한 점(0~1)
export const at = (z, fx = .5, fy = .5) => { const [a, b, c, d] = zone(z); return [a + (b - a) * fx, c + (d - c) * fy]; };
// 구역 안에 n 개를 줄과 칸을 맞추어 가운데로. { w, h, gap, gy, per(한 줄에 몇), v(0 위 ~ 1 아래) } → [{ x, y, w, h }…]. 넘치면 줄인다
export function lay(z, n, o = {}) {
  const [a, b, c, d] = zone(z), per = Math.min(n, o.per || n), R = Math.ceil(n / per), g = o.gap == null ? 24 : o.gap, gy = o.gy == null ? 18 : o.gy, w = Math.min(o.w || 150, (b - a - g * (per - 1)) / per), h = Math.min(o.h || w, (d - c - gy * (R - 1)) / R), top = c + (d - c - R * h - gy * (R - 1)) * (o.v == null ? .5 : o.v);
  return seq(n).map((i) => { const r = Math.floor(i / per), k = Math.min(per, n - r * per); return { x: (a + b) / 2 + (i % per - (k - 1) / 2) * (w + g), y: top + h / 2 + r * (h + gy), w: o.h ? w : Math.min(w, h), h }; });
}
// 자리 하나에 카드 하나
export const put = (f, p, o = {}) => card(f, p.x, p.y, { w: p.w, h: p.h, ...o });
// 조림이를 누르는 자리(왼쪽 조림이)
export const dogHit = () => { const [x, y] = [DOG.left[0], DOG.left[1] - 152], e = mk('div', 'doghit', x, y); e._x = x; e._y = y; e.setAttribute('aria-label', '조림이'); return e; };
export const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const seq = (n, a = 0) => Array.from({ length: n }, (_, i) => i + a);
const SPK = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z" fill="#ef6f5a"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#ef6f5a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const hl = (s) => { const [w, h] = s.split('/'); return h ? w.split(h).join('<b>' + h + '</b>') : w; };
const fs = (w, en) => { const n = w.length; const k = en ? [0, .62, .46, .36, .3, .27, .235, .2, .18, .16][Math.min(9, n)] : [0, .62, .4, .29, .225, .185, .155][Math.min(6, n)]; return n > 9 ? .13 : k; };
export function face(f) {
  let m; if ((m = /^x([\d.]+):(.*)$/.exec(f))) return `<span class="fz" style="--k:${m[1]}">${face(m[2])}</span>`;
  if (f.startsWith('num:')) return `<span class="ft fn" style="--f:.66">${f.slice(4)}</span>`;
  if (f.startsWith('dots:')) { const n = +f.slice(5); return `<span class="fdots n${n > 5 ? 10 : n}">${'<i></i>'.repeat(n)}</span>`; }
  if (f.startsWith('txt:')) { const w = f.slice(4); return `<span class="ft" style="--f:${fs(w.split('/')[0])}">${hl(w)}</span>`; }
  if (f.startsWith('en:')) { const w = f.slice(3); return `<span class="ft fe" style="--f:${fs(w, 1)}">${w}</span>`; }
  if ((m = /^grp:(\d+):(.*)$/.exec(f))) { const n = +m[1], c = n <= 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : 5; return `<span class="fgrp" style="--c:${c}">${face(m[2]).repeat ? Array.from({ length: n }, () => face(m[2])).join('') : ''}</span>`; }
  if (f.startsWith('jo:')) return `<img class="fj" src="${J.img(f.slice(3))}" alt="" draggable="false">`;
  if (f === 'spk') return `<span class="fs">${SPK}</span>`;
  if ((m = /^tag:([^|]*)\|(.*)$/.exec(f))) return `<span class="ftag">${face(m[1])}<em class="${/^[A-Za-z ,.!?']+$/.test(m[2]) ? 'fe' : ''}">${hl(m[2])}</em></span>`;
  if (f.startsWith('shade:')) return `<span class="fshade">${face(f.slice(6))}</span>`;
  if (f.startsWith('many:')) return `<span class="fmany">${f.slice(5).split('+').map(face).join('')}</span>`;
  return Art.html(f);
}
// 카드: 가운데 (x, y), 너비 w, 높이 h(무대 1280 기준)
export function card(f, x, y, o = {}) {
  const w = o.w || 150, h = o.h || w; const e = mk(o.tag || 'button', 'fc ' + (o.cls || ''), x, y, face(f)); e.style.width = F.pc(w); e.style.height = F.pc(h); e.style.setProperty('--w', F.pc(Math.min(w, h * 1.25)));
  e.dataset.f = f; e._x = x; e._y = y; e._f = f; if (o.z != null) e.style.zIndex = o.z; if (o.tag === 'div') e.style.pointerEvents = 'none'; return e;
}
export const setFace = (e, f) => { e.innerHTML = face(f); e._f = f; e.dataset.f = f; };
export const move = (e, x, y) => { e._x = x; e._y = y; mv(e, x, y); };
export const rowX = (n, gap = 180, cx = 640) => seq(n).map((i) => cx + (i - (n - 1) / 2) * gap);
export const pop = (e) => { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); };
export const gone = (...l) => l.flat().forEach((e) => e && e.remove());
// 판이 끝나 나가기: 0.5초 동안 떠나고 없어진다(다음 판은 그 뒤에 들어온다)
export const leave = (...l) => l.flat().forEach((e) => { if (!e || !e.isConnected) return; e.classList.add('bye'); setTimeout(() => e.remove(), 480 / J.speed); });

// 한 판의 살림. mode: demo(조림이가 보여 준다) · together(빛나는 곳을 같이) · alone(혼자)
export function makeCtx(t, r, mode, first) {
  const c = {
    t, r, mode, first, misses: 0, demo: mode === 'demo',
    get help() { return c.misses >= 2 || mode === 'together'; },
    say: (s) => F.say(s), talk: (s, min = 0) => F.talk(s, min, t), wait: (s) => J.wait(s, t),
    line: '', html: '',
    // 물음: 안내 줄에 보이고 들려준다. 보여 주기에서는 끝까지 듣고, 그 뒤에는 말하는 동안에도 누를 수 있다
    async ask(s = r.say, html = r.g) {
      c.line = s; c.html = html || V.plain(s); await c.enter(); const pre = mode === 'demo' ? (first ? UI.demo : '') : c.mine ? UI.myTurn : first && mode === 'together' ? UI.together : ''; c.mine = false;
      if (mode === 'demo') { if (pre) { guide(pre); await F.talk(pre, .5, t); } guide('<span class="n">1</span>' + c.html); await F.talk(s, .8, t); return; }
      if (!pre) { guide(c.html); F.say(s); return; }
      guide(pre); F.say(pre); c.asked = c.later(s, c.html);      // 「이제 네 차례야」가 끝나면 물음. 그 사이에도 누를 수 있다
    },
    again() { guide(c.html); F.say(c.line); },
    // 물음을 끝까지 듣기(들려주고 나서 하는 놀이) · 조림이 차례면 끝까지, 내 차례면 말만 걸어 두기 · 말이 끝나면 안내 줄을 물음으로
    async heard() { await c.asked; await V.idle(); F.chk(t); },
    tell: (s, min) => (c.demo ? F.talk(s, min || 0, t) : void F.say(s)),
    back() { const k = V.mark(); V.idle().then(() => { if (k === V.mark() && t === J.seq) guide(c.html); }); },
    // 새 판의 것이 들어온다(0.5초). 물음 앞에 한 번
    async enter() { if (c.inn) return; c.inn = 1; F.turn('jo'); [...F.ui.children].filter((e) => !e._in).forEach((e) => { e._in = 1; e.classList.add('inn'); setTimeout(() => e.classList.remove('inn'), 520 / J.speed); }); await J.wait(.5, t); },
    // 앞말이 끝나면 이어서 들려준다. 그 사이 아이가 누르면 하지 않는다
    async later(s, html) { const k = V.mark(); await V.idle(); if (k !== V.mark() || t !== J.seq) return; guide(html || V.plain(s)); F.say(s); },
    // 고르기: 목록 가운데 하나. wants = 지금 누를 것(들)
    async pick(list, wants, o = {}) {
      wants = [wants].flat().filter(Boolean); list = list.filter((e) => !e.classList.contains('dim'));
      if (c.demo) { const e = wants[0]; await J.wait(o.pause == null ? .35 : o.pause, t); await F.showTap(e._x, e._y, t); e.classList.add('press'); setTimeout(() => e.classList.remove('press'), 170); return e; }
      const lit = c.help && !o.quiet; if (lit) wants.forEach((e) => glow(e, true)); if (mode === 'together' && !o.quiet) F.nudge(wants[0]._x, wants[0]._y);
      F.expect(wants);
      try { return await F.tapIdle(list, t, o.sec || 6, (one) => { (o.again || c.again)(); if (one) { wants.forEach(hopEl); if (wants[0] && c.mode !== 'alone') F.nudge(wants[0]._x, wants[0]._y); } }); } finally { F.stopNudge(); if (lit && !o.keep) wants.forEach((e) => glow(e, false)); }
    },
    // 옮기기: 끌어서 놓거나, 물건을 누른 뒤 자리를 누른다. 돌려주는 것 { item, to }
    async carryTo(items, spots, want, o = {}) {      // want(item) → 맞는 자리, items 가운데 wantItems 가 지금 옮길 것
      const wi = o.items || items;
      if (c.demo) { const it = wi[0], to = want(it); await J.wait(.3, t); await F.showTap(it._x, it._y, t); lift(it, true); await J.wait(.2, t); await F.showTap(to._x, to._y, t); lift(it, false); return { item: it, to }; }
      let sel = null;
      for (;;) {
        const list = sel ? [...items, ...spots] : items, wants = sel ? [want(sel)].flat() : wi; const lit = c.help; if (lit) wants.forEach((e) => glow(e, true)); if (mode === 'together') F.nudge(wants[0]._x, wants[0]._y);
        F.expect(wants); let g; try { g = await F.grab(list, items, spots, t, (one) => { (o.again || c.again)(); if (one) wants.forEach(hopEl); }); } finally { F.stopNudge(); if (lit) wants.forEach((e) => glow(e, false)); }
        if (sel) lift(sel, false);
        if (g.to) return { item: g.item, to: g.to };      // 끌어서 놓음
        if (spots.includes(g.item)) return { item: sel, to: g.item };
        if (g.item === sel) { sel = null; continue; } sel = g.item; lift(sel, true); sfx('pop');
      }
    },
    // 틀림: 까닭 한 줄. 두 번째부터는 다음 고르기에서 답이 빛난다
    async wrong(o = {}) { c.misses++; F.turn('jo'); F.miss(); if (o.html || o.say) guide(o.html || V.plain(o.say)); const T = o.say ? F.talk(o.say, .6, t) : o.html ? J.wait(1.4, t) : null; await Promise.all([o.still ? null : J.hmm(t), T]); if (!o.keep) guide(c.html); },
    async right(big) { await V.idle(); F.turn('jo', 'bright'); sfx('spark'); await J.good(t, big); },
  };
  return c;
}
export const lift = (e, on) => e.classList.toggle('lift', on);
export function hopEl(e) { e.classList.remove('hopel'); void e.offsetWidth; e.classList.add('hopel'); setTimeout(() => e.classList.remove('hopel'), 700); }
// 틀렸을 때 그 말의 꼬리: 이름이 있으면 「그건 ○○야」
export const flat = (l) => l.flat(9).filter(Boolean);
