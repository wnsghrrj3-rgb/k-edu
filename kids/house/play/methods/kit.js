// 놀이 방법의 공통 도구 — 얼굴(카드에 무엇이 보이나) · 카드 놓기 · 고르기 · 끌기 · 틀림 두 단계.
// 얼굴 글: 'card.apple' 'prop.sock.red'(그림) · 'num:3' · 'dots:3' · 'txt:사과' · 'txt:사과/사'(그 글자만 산호색) · 'en:Apple' · 'grp:3:card.bread'(셋)
//   'jo:sit0'(조림이) · 'spk'(소리) · 'tag:card.apple|사과'(그림 + 낱말, 낱말에 / 가능) · 'shade:shape.star.blue'(그림자) · 'x0.6:얼굴'(크기) · 'many:a+b+c'(나란히)
import * as F from '../frame.js?v=75';
import { UI } from '../../voice/ui.js?v=75';
import * as Word from '../word.js?v=75';
import { KNUM, ENUM } from '../../course/words.js?v=75';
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
// 'act:run:card.bear'(그 그림이 달린다 — 그림 둘레에 움직임 표시를 얹는다) · 'with:card.cup~word.hot'(그림 + 구석의 작은 그림)
const ln = (d, c, w = 5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, dr = (x, y) => `<path d="M${x} ${y - 9} q8 10 8 15 a8 8 0 0 1 -16 0 q0 -5 8 -15z" fill="#5fb4ec"/>`, nt = (x, y, c) => `<path d="M${x} ${y} v-20 l12 -4 v20" fill="none" stroke="${c}" stroke-width="4"/><ellipse cx="${x - 4}" cy="${y}" rx="6" ry="4.6" fill="${c}"/><ellipse cx="${x + 8}" cy="${y - 4}" rx="6" ry="4.6" fill="${c}"/>`;
const ACT = {
  run: ln('M-8 44 h22 M-14 62 h24 M-8 80 h22', '#5aa7e6', 6), fast: ln('M-10 40 h26 M-16 58 h30 M-10 76 h26 M-14 94 h20', '#ef6f5a', 6), slow: ln('M2 108 h8 M24 108 h8 M46 108 h8 M68 108 h8 M90 108 h8', '#9aa8b8', 6), walk: ln('M8 112 h14 M42 112 h14 M76 112 h14', '#b98a4a', 6), sleep: ln('M84 6 h14 l-14 16 h14 M104 -12 h18 l-18 20 h18', '#7a55bd', 5), jump: ln('M34 118 q26 8 52 0', '#b9a67a', 6) + ln('M12 84 v18 M108 84 v18', '#5fb86a', 6),
  laugh: ln('M8 26 l-10 -8 M22 10 l-6 -12 M112 26 l10 -8 M98 10 l6 -12', '#ffb02e', 6), cry: dr(22, 76) + dr(98, 76) + dr(16, 100) + dr(104, 100), sing: nt(6, 34, '#a07be0') + nt(104, 22, '#ef6f5a'), eat: '<g transform="translate(74 70) scale(.44)"><path d="M10 60 q0 -40 50 -40 q50 0 50 40 v30 q0 10 -10 10 h-80 q-10 0 -10 -10z" fill="#e8a95a" stroke="#b9742e" stroke-width="5"/></g>' + ln('M72 66 l-8 -4 M74 78 l-8 2', '#b9742e', 4), drink: '<g transform="translate(76 66)"><path d="M0 6 h34 l-4 38 h-26z" fill="#bfe6fb" stroke="#4f98cc" stroke-width="4"/></g>' + ln('M96 74 L104 50 h10', '#ef6f5a', 5),
  wash: [[10, 30, 9], [104, 24, 11], [112, 62, 8], [6, 74, 11], [96, 100, 9], [24, 104, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#eafaff" stroke="#7cc6ee" stroke-width="3"/>`).join(''), hear: ln('M104 34 q14 18 0 36 M116 24 q22 28 0 56', '#ef6f5a', 6), look: '<circle cx="98" cy="42" r="17" fill="#dff3fc" fill-opacity=".8" stroke="#5b6470" stroke-width="5"/>' + ln('M110 55 l13 14', '#5b6470', 7), give: '<rect x="84" y="62" width="36" height="32" rx="4" fill="#ffd34d" stroke="#dba51c" stroke-width="3"/>' + ln('M102 62 v32 M84 76 h36 M102 62 q-14 -14 -4 -14 q6 2 4 14 q14 -14 4 -14 q-6 2 -4 14', '#ef4a3e', 4), toss: '<circle cx="106" cy="14" r="14" fill="#ef4a3e" stroke="#c93529" stroke-width="3"/>' + ln('M84 56 q4 -22 12 -30', '#ffb02e', 5),
};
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
  if ((m = /^act:([a-z]+):(.*)$/.exec(f))) return `<span class="fact a-${m[1]}"><span class="fin">${face(m[2])}</span>${ACT[m[1]] ? `<svg viewBox="0 0 120 120" overflow="visible" aria-hidden="true">${ACT[m[1]]}</svg>` : ''}</span>`;
  if (f.startsWith('with:')) { const [a, b] = f.slice(5).split('~'); return `<span class="fwith">${face(a)}<i>${face(b)}</i></span>`; }
  if (f.startsWith('shade:')) return `<span class="fshade">${face(f.slice(6))}</span>`;
  if (f.startsWith('many:')) return `<span class="fmany">${f.slice(5).split('+').map(face).join('')}</span>`;
  return Art.html(f);
}
// 카드: 가운데 (x, y), 너비 w, 높이 h(무대 1280 기준)
export function card(f, x, y, o = {}) {
  const w = o.w || 150, h = o.h || w; const e = mk(o.tag || 'button', 'fc ' + (o.cls || ''), x, y, face(f)); e.style.width = F.pc(w); e.style.height = F.pc(h); e.style.setProperty('--w', F.pc(Math.min(w, h * 1.25)));
  e.dataset.f = f; e._x = x; e._y = y; e._f = f; if (o.z != null) e.style.zIndex = o.z; if (o.tag === 'div') e.style.pointerEvents = 'none'; return e;
}
// 낱말 글자(play/word.js): 말이 낱말 하나인 카드에는 그림 아래에 그 글자를 얹는다. 영역 화면에서만 켠다(areas/api.js 의 start). 앞서 만든 「말과 글」 과정의 화면은 그대로다
//   얹지 않는 카드: 이미 글자나 숫자가 보이는 얼굴 · 소리 · 그림자. 얹지 않는 판: 글을 읽고 그림을 고르는 판(글자가 답을 알려 준다) · words: false 라고 적은 판
export const words = { on: false };
const READ = /(^|[|:+~])(txt|en):/, SEEN = /(^|[|:+~])(txt|en|num|tag|shade|dots):|^spk$/, reads = (r) => r.words === false || !!(r.read || r.label) || [r.top, r.show, r.ref, r.q, r.note, ...(r.pairs || []).flatMap((p) => p.slice(0, 2))].some((f) => typeof f === 'string' && READ.test(f));
export const named = (e, say, r = {}) => { if (words.on && e && say && !SEEN.test(e._f || '') && !reads(r)) { const w = Word.asWord(say); if (w) Word.attach(e, { ...w, lead: true }); } return e; };
export const setFace = (e, f) => { e.classList.remove('haswd', 'wlit'); e.innerHTML = face(f); e._f = f; e.dataset.f = f; };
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
