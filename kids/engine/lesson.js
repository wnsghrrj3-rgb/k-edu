// 차시 진행기. 차시는 새로 짓는 화면이 아니라 이 틀에 끼우는 자료다(kids/data/*.json).
//   createLesson({ host, lesson, lessons, mode, skin, seed, visit, on, plan })
//   mode  'kids' | 'special'   문제 수와 통과 판정만 다르다(rules.js 의 PLAN · judge). 문제 내는 규칙 · 조작의 판정은 하나다
//   skin  차림이 주는 것: art(이름) → 그림 주소 · bg · basket · basketFront · hand · handTip · say(글) · hush() · fx(이름) · wait(초) · rate
//   on(type, data)  'phase' · 'problem' · 'help' · 'bead' · 'done'   → 겉(쉬기 · 나가기 · 자막 · 끝 단추)은 차림의 화면이 맡는다
// 주인공 · 길 · 스티커 · 기록 화면은 여기에 없다(/kids/ 의 몫).
import { build, judge } from './rules.js';
import { lines as linesOf, span, fill } from './voice.js';
import * as tap_count from './actions/tap_count.js';
import * as listen_tap from './actions/listen_tap.js';
import * as drag_count from './actions/drag_count.js';
import * as pick_numeral from './actions/pick_numeral.js';
import * as put_n from './actions/put_n.js';
import * as listen_pick from './actions/listen_pick.js';
import * as say_after from './actions/say_after.js';
import * as find_hidden from './actions/find_hidden.js';
import * as en_tap from './actions/en_tap.js';
import * as en_do from './actions/en_do.js';
import * as en_contrast from './actions/en_contrast.js';
import * as en_meet from './actions/en_meet.js';
import * as en_find from './actions/en_find.js';
const SHELF = ['listen_tap', 'listen_pick', 'say_after', 'find_hidden'];      // 글자가 선반(난간)에 남는 조작 — 바구니를 쓰지 않는다
const ACTIONS = { tap_count, listen_tap, drag_count, pick_numeral, put_n, listen_pick, say_after, find_hidden, en_tap, en_do, en_contrast, en_pick: listen_pick, en_meet, en_find };
export const ACTION_NAMES = Object.keys(ACTIONS);

// 내가 정한 수치는 여기 한 곳에(ms)
export const TIMES = {
  open: 700,          // 화면이 뜨고 첫 걸음까지
  appear: 140,        // 물건이 하나씩 나타나는 사이
  appearAll: 650,     // 다 나타날 때까지
  afterCount: 650,    // 마지막 것을 세고 「모두 …」까지
  afterAll: 520,      // 「모두 …」 뒤 옮기기까지
  carry: 400,         // 바구니로 하나씩 들어가는 사이
  settle: 620,        // 다 들어간 뒤
  demoGap: 480,       // 보기에서 손 그림이 짚는 사이
  between: 520,       // 문제와 문제 사이
  silent: 420,        // 소리가 꺼져 있을 때 말 한 마디의 길이로 치는 시간
  handMove: 560, handPress: 280,
  aloneLate: 1.6,     // 혼자 하기에서는 도움이 이만큼 늦게 나온다(배)
  kept: 7,            // 바구니에 보이는 물건의 수(넘으면 오래된 것부터 바뀐다)
};
const BASKET_X = 64, ITEM_W = 15.53, ITEM_H = 27.6;      // 무대의 %(가로 16 : 세로 9)
const SLOTS = [[-4.6, 0], [0.6, 0.6], [5.2, 0.2], [-2.2, 2.4], [3.0, 2.8], [-6.4, 2.2], [7.0, 2.6]];

export function createLesson(o) {
  const T = { ...TIMES }, { host, lesson, lessons, mode = 'kids', skin } = o, on = o.on || (() => {});      // T 는 이 판의 것(보기 동안 느리게 바꾼다)
  const plan = build(lesson, lessons, mode, o.seed || 1, o.visit || 0, o.plan || null);      // o.plan: 한 판만 문제 수를 바꾼다(없으면 PLAN 그대로)
  const el = (tag, cls, kids = []) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
  const pic = (src, cls) => { const im = new Image(); im.src = src; im.alt = ''; im.draggable = false; if (cls) im.className = cls; return im; };

  // ── 화면: 벽 · 선반 · 책상(그림 한 장) 위에 바구니, 가운데 할 일, 위에 구슬
  const field = el('div', 'kl-field'), kept = el('div', 'kl-kept'), shelf = el('div', 'kl-kept'), hand = pic(skin.hand, 'kl-hand');
  const stage = el('div', 'kl-stage', [pic(skin.bg, 'kl-bg'), shelf, pic(skin.basket, 'kl-basket'), kept, pic(skin.basketFront, 'kl-basket'), field, hand]);
  const total = plan.phases.filter((p) => p.name !== 'demo').reduce((n, p) => n + p.problems.filter((x) => !x.watch).length, 0);      // 짧은 보기(watch)는 문제 수에 들지 않는다
  const beads = el('ol', 'kl-beads', Array.from({ length: total }, () => el('li'))); beads.setAttribute('aria-label', '남은 문제');
  const root = el('div', 'kl', [stage, beads]); root.dataset.mode = mode; root.dataset.action = [].concat(lesson.action)[0]; if ([].concat(lesson.action).every((x) => SHELF.includes(x)) || (lesson.mix && lesson.subject === 'korean')) root.dataset.shelf = '1'; if (lesson.subject === 'english') root.dataset.bare = '1'; host.append(root);      // 영어: 바구니도 선반도 쓰지 않는다
  const fit = () => root.style.setProperty('--kl-u', (stage.getBoundingClientRect().height / 100 || 8) + 'px'); fit(); window.addEventListener('resize', fit);
  const pct = (r) => { const s = stage.getBoundingClientRect(); return { l: ((r.left - s.left) / s.width) * 100, t: ((r.top - s.top) / s.height) * 100, w: (r.width / s.width) * 100, h: (r.height / s.height) * 100 }; };
  const place = (e, b) => { e.style.left = b.l + '%'; e.style.top = b.t + '%'; e.style.width = b.w + '%'; e.style.height = b.h + '%'; };

  // ── 시간: 쉬는 동안에는 흐르지 않는다
  const timers = new Set(); let paused = false, dead = false, clock = 0, last = performance.now();
  const sleep = (ms) => new Promise((res, rej) => { if (dead) return rej(new Error('closed')); timers.add({ ms: Math.max(0, ms), res, rej }); });
  const iv = setInterval(() => {
    const now = performance.now(), dt = Math.min(250, now - last); last = now; if (paused || dead) return; clock += dt;
    for (const t of [...timers]) { t.ms -= dt; if (t.ms <= 0) { timers.delete(t); t.res(); } }
    ladder(dt);
  }, 40);

  // ── 말소리: 걸리는 시간을 돌려준다(말이 겹치지 않게 다음 일을 그만큼 늦춘다)
  const say = (text) => { const r = text && skin.say && skin.say(text); return typeof r === 'number' ? r : r ? span(text, skin.rate || 1) : T.silent; };      // 차림이 수를 돌려주면 그것이 말의 길이(소리 파일의 실제 길이)

  // ── 손 그림: 가리키고, 짚는다. 소리가 꺼져 있어도 할 일이 읽히게 하는 몫
  const tip = skin.handTip || [0.23, 0.16];
  const H = {
    at(target) { const b = pct(target.getBoundingClientRect()), w = 16.5, h = w * 16 / 9; hand.style.left = (b.l + b.w / 2 - tip[0] * w) + '%'; hand.style.top = (b.t + b.h * 0.42 - tip[1] * h) + '%'; },
    point(target) { if (!target) return H.hide(); H.at(target); hand.classList.add('on', 'bob'); hand.classList.remove('press'); },
    async tap(target) { H.at(target); hand.classList.add('on'); hand.classList.remove('bob', 'press'); await sleep(T.handMove); hand.classList.add('press'); await sleep(T.handPress); hand.classList.remove('press'); },
    hide() { hand.classList.remove('on', 'bob', 'press'); },
  };

  // ── 도움 네 단계(가만히 있을 때): 기다림(0) → 누를 것이 밝아짐(1) → 손 그림이 가리킴(2) → 손 그림이 같이 해 줌(3)
  let lad = null;
  function ladder(dt) {
    if (!lad || lad.off || lad.busy) return; lad.idle += dt; const lv = Math.min(3, Math.floor(lad.idle / lad.wait)); if (lv <= lad.level) return;
    lad.level = lv; lad.max = Math.max(lad.max, lv); on('help', { level: lv });
    if (lv >= 1) lad.act.hint(true);
    if (lv === 2) H.point(lad.act.next());
    if (lv === 3) { const t = lad.act.next(); if (!t) return; lad.busy = true; const me = lad;
      H.tap(t).then(() => me.act.assist()).then(() => { me.busy = false; me.idle = me.wait * 2; me.level = 2; if (!me.off) { me.act.hint(true); H.point(me.act.next()); } }).catch(() => {}); }
  }
  const calm = () => { if (!lad) return; lad.idle = 0; if (lad.level) { lad.level = 0; on('help', { level: 0 }); } lad.act.hint(false); H.hide(); };

  // ── 센 것은 남는다: 물건은 바구니로, 글자 카드는 선반 위로
  let nItem = 0, nCard = 0; const inSlot = [];
  function keep(node, kind) {
    const from = pct((node.querySelector('img') || node).getBoundingClientRect()); node.style.visibility = 'hidden';
    if (kind === 'letter') {
      const c = node.cloneNode(true); c.className = 'kl-card kl-flyer'; c.style.visibility = ''; c.removeAttribute('aria-label'); c.tabIndex = -1; place(c, from); shelf.append(c);
      const i = nCard++ % 8; requestAnimationFrame(() => requestAnimationFrame(() => place(c, { l: 19 + i * 5.9, t: 15.4, w: 5.06, h: 12.0 }))); return;
    }
    const i = nItem++ % T.kept, s = SLOTS[i], to = { l: BASKET_X + s[0] - ITEM_W / 2, t: -2 + s[1], w: ITEM_W, h: ITEM_H };
    const fly = pic(skin.art(kind), 'kl-flyer'); place(fly, from); stage.append(fly);
    requestAnimationFrame(() => requestAnimationFrame(() => place(fly, { ...to, t: to.t - 12 })));      // 바구니 위로 올라갔다가
    sleep(540).then(() => { if (inSlot[i]) inSlot[i].remove(); fly.remove(); const k = pic(skin.art(kind), 'kl-in-basket'); place(k, { ...to, t: to.t - 12 }); kept.append(k); inSlot[i] = k; requestAnimationFrame(() => requestAnimationFrame(() => place(k, to))); }).catch(() => {});   // 안으로 내려앉는다
  }

  // 끌어 담는 문제(어린이 차림): 바구니는 문제 바구니 하나만 보인다. 끝나면 문제 바구니가 담긴 것을 화면 밖으로 들고 나가고, 담긴 것은 (가려져 있는) 단짝의 바구니에 조용히 남는다
  const ONE_BASKET = ['drag_count', 'put_n', 'pick_numeral'];
  function keepQuiet(kind) { const i = nItem++ % T.kept, s = SLOTS[i], k = pic(skin.art(kind), 'kl-in-basket'); if (inSlot[i]) inSlot[i].remove(); place(k, { l: BASKET_X + s[0] - ITEM_W / 2, t: -2 + s[1], w: ITEM_W, h: ITEM_H }); kept.append(k); inSlot[i] = k; }
  async function carryOff(bin, items, kind, extra = []) { for (const e of [bin, ...items, ...extra]) if (e) e.classList.add('kl-carryoff'); await sleep(820); for (let i = 0; i < items.length; i++) keepQuiet(kind); }
  // 누를 것 · 끌 것이 처음 1초 동안 통통 튄다(한 번). 할 일을 목소리로만 알리지 않는다
  const CUE = '.kl-item:not(.kl-in):not(.kl-counted), .kl-card:not(.kl-flyer), .kl-shape, .kl-cbtn, .kl-ctl, .kl-speak, .kl-tapme, .kl-animal';
  function cue() {
    if (mode !== 'kids' || document.documentElement.classList.contains('k-calm')) return;
    const list = [...field.querySelectorAll(CUE)].filter((e) => e.getBoundingClientRect().width > 2); root.dataset.cued = String(list.length);
    list.forEach((e, i) => { if (e.classList.contains('kl-animal')) { sleep(Math.min(i, 5) * 60).then(() => { e.classList.add('hop'); sleep(660).then(() => e.classList.remove('hop')); }); return; }      // 동물은 제 몸짓으로 뛴다
      try { e.animate([{ translate: '0 0' }, { translate: '0 -16%', offset: 0.28 }, { translate: '0 0', offset: 0.55 }, { translate: '0 -7%', offset: 0.75 }, { translate: '0 0' }], { duration: 900, delay: Math.min(i, 5) * 40, easing: 'ease-out' }); } catch (_) { /* 없음 */ } });
  }

  // 문제마다 들어오는 모양이 하나씩 다르다(어린이 차림 · 그림과 움직임만, 할 일은 그대로): 물고기는 헤엄쳐 들어오고, 조개는 파도에 밀려오고, 글자 카드는 굴러온다
  const ENTER = {
    swimL: [{ translate: '-260% 0', rotate: '-8deg' }, { translate: '-120% -12%', rotate: '6deg', offset: 0.4 }, { translate: '-30% 8%', rotate: '-4deg', offset: 0.75 }, { translate: '0 0', rotate: '0deg' }],
    swimR: [{ translate: '260% 0', rotate: '8deg' }, { translate: '120% -12%', rotate: '-6deg', offset: 0.4 }, { translate: '30% 8%', rotate: '4deg', offset: 0.75 }, { translate: '0 0', rotate: '0deg' }],
    wave: [{ translate: '90% 60%', rotate: '25deg' }, { translate: '-12% -6%', rotate: '-6deg', offset: 0.6 }, { translate: '6% 2%', rotate: '2deg', offset: 0.8 }, { translate: '0 0', rotate: '0deg' }],
    rollL: [{ translate: '-300% 0', rotate: '-360deg' }, { translate: '0 0', rotate: '0deg' }],
    rollR: [{ translate: '300% 0', rotate: '360deg' }, { translate: '0 0', rotate: '0deg' }],
    drop: [{ translate: '0 -180%' }, { translate: '0 8%', offset: 0.7 }, { translate: '0 0' }],
  };
  let nEnter = 0;
  function enter(p) {
    if (mode !== 'kids' || document.documentElement.classList.contains('k-calm')) return;
    const items = [...field.querySelectorAll('.kl-item')], cards = [...field.querySelectorAll('.kl-card')], k = nEnter++ % 3;
    const way = items.length ? (['fish', 'duck'].includes(p.material) ? ['swimL', 'drop', 'swimR'] : ['wave', 'rollL', 'drop'])[k] : ['rollR', 'drop', 'rollL'][k];
    root.dataset.enter = way;
    (items.length ? items : cards).forEach((e, i) => { try { e.animate(ENTER[way], { duration: 560, delay: Math.min(i, 8) * 70, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)', fill: 'backwards' }); } catch (_) { /* 없음 */ } });
  }

  // 누를 수 없는 곳을 눌러도 작은 반응이 있다
  root.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.kl-item, .kl-card:not(.kl-flyer), .kl-zone, .kl-bell, .kl-speak, .kl-shape, .kl-ctl, .kl-cbtn, .kl-ear, .kl-animal')) return; const r = root.getBoundingClientRect(), d = el('i', 'kl-ripple'); d.style.left = (e.clientX - r.left) + 'px'; d.style.top = (e.clientY - r.top) + 'px'; root.append(d); setTimeout(() => d.remove(), 600);
  });

  // ── 한 문제
  let cur = null, slips = 0, floor = 0, count = 0, early = false;      // early: 도움 사다리가 서기 전에 이미 끝까지 누른 문제(빠른 아이) — 사다리를 꺼 둔 채로 연다
  const ctx = { field, stage, T, mode, lines: {}, art: skin.art, say, sleep, hand: H, keep, carryOff: null, fx: (n) => skin.fx && skin.fx(n), emit: (type, d) => on(type, d),
    progress: calm, slip(kind) { slips++; if (kind === 'other') floor = Math.max(floor, 1); if (lad) lad.idle = 0; }, busy(v) { early = !!v; if (lad) lad.off = !!v; if (v) { H.hide(); if (cur) cur.hint(false); } } };
  async function one(phase, p, k, lead) {
    const src = lessons.find((l) => l.id === (p.from || p.lesson)) || lesson; ctx.lines = linesOf(src, mode); slips = 0; floor = 0; lad = null; early = false;
    if (p.from) ctx.lines = { ...ctx.lines, intro: linesOf(lesson, mode).intro || ctx.lines.intro };      // 고비 판: 첫 말은 고비 판의 것, 나머지 말은 문제가 온 차시의 것
    const oneB = mode === 'kids' && ONE_BASKET.includes(p.action); root.toggleAttribute('data-onebasket', oneB); ctx.carryOff = oneB ? carryOff : null;
    root.dataset.action = p.action; const act = ACTIONS[p.action].mount(ctx, p); cur = act; enter(p); on('problem', { phase, index: k, problem: p, lesson: src });
    await sleep(T.appearAll + (p.n || 2) * T.appear);
    const t0 = clock;
    if (phase === 'demo' || p.watch) {      // 보기: 손 그림이 한 문제를 처음부터 끝까지 해 보인다. 어린이 차림의 첫 보기는 천천히
      if (p.watch) on('watch', { phase, index: k, problem: p });
      const slow = phase === 'demo' && mode === 'kids' ? (skin.demoSlow || 1.5) : 1, keepT = [T.demoGap, T.handMove, T.handPress];
      T.demoGap *= slow; T.handMove *= slow; T.handPress *= slow;
      try { await act.demo(); } finally { [T.demoGap, T.handMove, T.handPress] = keepT; }
    } else {
      cue();
      let w = 0; if ((phase === 'together' ? k === 0 : phase === 'review' && mode === 'kids' && lead) && act.intro()) w = say(act.intro());      // 첫 말은 같이 하기의 첫 문제에(어린이 차림은 끝의 되살리기 앞에도 — 그 문제가 온 차시의 말)
      if (p.tell) { await sleep(w ? w + 200 : 0); w = say(fill(p.tell, { n: p.n, ...(p.tellVars || {}) })); }      // 고비 판: 문제마다 이야기 한 줄
      if (act.ask) { await sleep(w ? w + 200 : 0); say(act.ask()); }
      lad = { act, idle: 0, level: 0, max: 0, busy: false, off: early, wait: (skin.wait || 6) * 1000 * (phase === 'alone' ? T.aloneLate : 1) };
      await act.done; const help = Math.max(lad.max, floor); lad = null; H.hide(); act.destroy(); cur = null;
      const clean = act.alwaysClean;      // 따라 말하기: 판정이 없어 늘 깨끗하다
      return { phase, action: p.action, n: p.n || null, target: p.target || null, help: clean ? 0 : help, slips: clean ? 0 : slips, ms: Math.round(clock - t0) };
    }
    act.destroy(); cur = null; return null;
  }
  const all = [];
  async function run() {
    await sleep(T.open);
    for (const ph of plan.phases) {
      if (!ph.problems.length) continue;      // 빈 걸음(고비 판의 보기)은 알리지 않고 건너뛴다
      on('phase', { name: ph.name });
      for (let k = 0; k < ph.problems.length; k++) {
        const r = await one(ph.name, ph.problems[k], k, k === ph.problems.findIndex((x) => !x.watch));
        if (r) { all.push(r); const b = beads.children[count++]; if (b) { b.classList.add('kl-full'); if (mode === 'kids' && (r.help || r.slips)) b.classList.add('kl-pale'); } on('bead', { done: count, total }); }
        field.replaceChildren(); await sleep(T.between);
      }
    }
    const alone = all.filter((r) => r.phase === 'alone');
    const result = { lesson: lesson.id, mode, material: plan.material, seed: plan.seed, visit: plan.visit, steps: alone.map((r, i) => ({ n: i + 1, help: r.help, ms: r.ms, slips: r.slips })), all, ...judge(mode, alone, lesson) };
    root.removeAttribute('data-onebasket'); root.classList.add('kl-end'); api.result = result; on('done', result); return result;      // 끝: 선반의 바구니가 가까이 보인다
  }
  const api = {
    plan, root, result: null, get help() { return lad ? lad.level : 0; }, get state() { return { done: count, total, phase: all.length ? all[all.length - 1].phase : '', help: lad ? lad.level : 0, paused, ended: !!api.result, clock: Math.round(clock) }; },
    peek() { return cur && cur.next ? cur.next() : null; },      // 지금 누를 것(확인 도구가 아이처럼 누를 때 쓴다)
    pause(v) { paused = !!v; last = performance.now(); if (v && skin.hush) skin.hush(); },
    replay() { if (cur && !paused) { const t = cur.replay(); if (t) say(t); if (lad) lad.idle = Math.min(lad.idle, lad.wait * lad.level); } },      // 다시 듣기
    destroy() { dead = true; clearInterval(iv); for (const t of timers) t.rej(new Error('closed')); timers.clear(); window.removeEventListener('resize', fit); if (skin.hush) skin.hush(); root.remove(); },
  };
  api.finished = run().catch((e) => { if (!dead) throw e; return null; });
  return api;
}
