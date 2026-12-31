// 노래가 나오는 방법들: 따라 부르기(18) · 박자 두드리기(15) · 조림이 가르치기(20). 노래 재생기가 알려 주는 줄과 박에 맞춘다
import { F, J, mk, COLORS, lay, at, put, card, plate, glow, leave, hopEl, DOG, art, Tone, motion, stopMotion, paw, mine, todo, toPage, LETS, AUTO } from './core.js';
import { sing, songOf } from '../sound/song.js';
import { rhythm, tempo, judge } from './rhythm.js';
export { sing, songOf };
const uniq = (a) => [...new Set(a)];

// 18 따라 부르기. mode listen: 조림이가 손 놀이를 하는 것을 보기만 · glow: 빛나는 그림을 누르면 조림이가 그 손 놀이를 한다(늦어도, 안 눌러도 된다)
export const chant = {
  async run(c, r) {
    const { t } = c, s = songOf(r.song), ks = uniq(r.buttons), P = lay([48, 1232, 136, 322], ks.length, { w: ks.length > 4 ? 182 : 186, gap: ks.length > 4 ? 34 : 56 }); await J.place(640, 634, t);
    const B = ks.map((k, i) => { const e = put(art(k), P[i], { cls: 'chb' }); e._k = k; return e; }), tap = r.mode === 'glow' && !c.demo; await c.tellAll(); let now = null, off = null, bt = 60 / s.bpm;
    const press = (e) => { if (!tap) return; e.classList.add('press'); setTimeout(() => e.classList.remove('press'), 170); Tone.tick(); F.stopNudge(); motion(e._k, t, bt * 2.6, bt).catch(() => {}); };
    B.forEach((e) => e.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); if (off) press(e); }));
    if (tap) { off = mine(B); todo({ kind: 'chant', pts: () => (now ? [toPage([now._x, now._y])] : []) }); }
    try {
      await sing(r.song, t, { lines: r.lines, on: {
        line: (n, L) => { B.forEach((e) => e.classList.toggle('off', e._k !== L.button)); },
        tune: (n, L, sec) => { bt = sec / 4; now = B.find((e) => e._k === L.button); glow(now, true); hopEl(now); if (!tap) motion(L.button, t, sec, bt).catch(() => {}); else { if (c.mode === 'together') F.nudge(now._x, now._y); if (AUTO()) press(now); } },
        end: () => { if (now) glow(now, false); now = null; F.stopNudge(); } } });
    } finally { if (off) off(); off = null; todo(null); F.stopNudge(); B.forEach((e) => { glow(e, false); e.classList.remove('off'); }); }
    stopMotion(); await c.right(true); leave(B);
  } };

// 15 박자 두드리기. 가락이 나는 동안 친 수만 센다(박에 맞았는지는 재지 않는다). need 를 못 채우면 「같이 해 보자」 하고 조림이가 같이 치며 한 번 더, 그다음은 그냥 넘어간다
//   stop: 노래가 멈춘 두 박 동안 치지 않으면 된 것. 쳤으면 「노래가 멈췄어」 하고 손을 들어 보이고 한 번 더
// 아이가 칠 때마다 음표 하나가 튀어 오른다(노래가 나는 동안만). 맞고 틀림을 알리는 것이 아니라 친 것이 보이게
const NOTE = '<svg viewBox="0 0 24 24"><path d="M9 18V5l9-2v12" fill="none" stroke="C" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="6.4" cy="18.2" rx="3.6" ry="2.8" fill="C"/><ellipse cx="15.4" cy="15.2" rx="3.6" ry="2.8" fill="C"/></svg>';
const fly = (x, y, n) => { const e = mk('div', 'anote', x, y, NOTE.replaceAll('C"', Object.values(COLORS)[n % 4] + '"')); e.style.setProperty('--nx', (n % 2 ? -4 : 4) + 'cqw'); setTimeout(() => e.remove(), 950); };
export const drum = {
  async run(c, r) {
    if (r.kind) return r.kind === 'tempo' ? tempo(c, r) : rhythm(c, r);
    const { t } = c, stop = r.mode === 'stop', need = r.need || 4; await J.place(...DOG.left, t);
    const [x] = at('side'), y = 398, I = card(art(r.inst), x, y, { w: 470, cls: 'ainst', big: true }); let sign = null; const say1 = (w) => { if (sign) sign.remove(); sign = w ? plate(x, 158, w, { cls: 'big', max: 58 }) : null; }; I.dataset.inst = r.inst; let open = false, tuning = false, still = false, hits = 0, bad = false;
    const strike = () => { Tone.inst(r.inst); I.classList.remove('hitt'); void I.offsetWidth; I.classList.add('hitt'); if (tuning) { hits++; if (!c.demo) fly(x + (hits % 2 ? -110 : 110), y - 170, hits); } if (still) bad = true; };
    I.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); ev.preventDefault(); if (open) strike(); });
    const lit = () => { I.classList.remove('beat'); void I.offsetWidth; I.classList.add('beat'); };
    const once = async (mode, helper) => {
      hits = 0; bad = false; const p = helper ? paw(x + 90, y - 10) : null, off = c.demo ? null : mine(I); open = !c.demo; if (off) todo({ kind: 'drum', mode, pts: () => [toPage([x, y])], get tuning() { return tuning; }, get still() { return still; } });
      try { await sing(r.song, t, { lines: r.lines, x, stop: stop ? 'go' : '', on: { tune: () => { tuning = true; },
        beat: (b) => { if (mode === 'glow') lit(); J.dog.s = .07; if (p) { p.hit(); if (c.demo) strike(); else { J.dog.s = .12; I.classList.add('hitt'); Tone.inst(r.inst); } } if (AUTO() && open) strike(); },
        stop: (on) => { still = on; tuning = !on; I.classList.toggle('dimm', on); say1(on ? 'w.stop' : 'w.go'); if (on) { J.setSprite('wave', .1); } else J.setSprite('sit0', .14); }, again: () => say1(''), end: () => { tuning = false; } } });
      } finally { say1(''); open = false; tuning = still = false; if (off) off(); if (p) p.remove(); todo(null); }
      return stop ? !bad : hits >= need;
    };
    await c.tellAll(); if (AUTO()) F.snap(); let ok = await once(r.mode, c.demo || (c.mode === 'together' && !stop)); c.ok = ok;
    if (!ok && !c.demo && !c.once) {
      c.misses++; F.miss('drum'); if (stop) { await J.show('wave', .12, 0, t); await c.talk('노래가 멈췄어', .8); J.setSprite('sit0', .16); } else await c.talk(LETS);
      ok = await once(stop ? 'stop' : 'glow', !stop); if (!ok) c.misses++;
    }
    await c.right(true); leave(I);
  } };

// 20 조림이 가르치기. 조림이가 치다가 노래가 멈춘다. right 면 조림이도 손을 들고 멈추고, 아니면 두 번 더 친다. 끄덕 · 도리도리로 고른다
export const teach = {
  async run(c, r) {
    if (r.kind) return judge(c, r);
    const { t } = c; await J.place(...DOG.left, t); const [x] = at('play'), y = 292, I = card(art(r.inst), x, y, { w: 290, tag: 'div', cls: 'ainst' }); I.dataset.inst = r.inst;
    const strike = (p) => { p.hit(); Tone.inst(r.inst); I.classList.remove('hitt'); void I.offsetWidth; I.classList.add('hitt'); J.dog.s = .1; };
    const act = async () => { const p = paw(x + 50, y - 10); try { await sing(r.song, t, { lines: r.lines || [1, 2], x, stop: 'end', on: { beat: () => strike(p), stop: (on) => { if (on && r.right) { J.setSprite('wave', .1); p.el.style.opacity = 0; } }, still: () => { if (!r.right) strike(p); } } }); } finally { p.remove(); } await J.wait(.5, t); J.setSprite('sit0', .16); };
    await c.enter(); await act();
    const P = lay([352, 1240, 452, 642], 2, { w: 188, gap: 170 }), B = ['yes', 'no'].map((k, i) => { const e = put(art(k), P[i], { cls: 'inn', word: false }); e._k = k; e.setAttribute('aria-label', k === 'yes' ? '끄덕' : '도리도리'); return e; }), R = B.find((e) => e._k === r.ans); await c.ask();
    for (;;) { const e = await c.pick(B, R); if (e === R) break; await c.wrong(); if (c.once) break; await act(); c.again(); }
    glow(R, true); await c.talk(r.right ? '응, 잘 멈췄어' : '아니, 더 쳤어', .4); await c.right(); leave(B, I);
  } };

