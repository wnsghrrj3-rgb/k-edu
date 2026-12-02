/* 공통 엔진 · 역의 틀(차시 진행기) — 기차 배달부 설계 v2 · 2장(자료 data/trainq.js 의 phases · hints · rules).
 * 「듣고 해야 풀린다」 + 가르치는 걸음: 만나기 → 보고 듣기 → 듣기 → 가려듣기 → 섞기 → 따라 말하기 → 장부(도장).
 * 이 파일은 기차에 묶이지 않는다. 구역(놀이)은 「부탁하는 이 · 고를 것 · 아이가 고른 것」만 넘기고, 걸음 · 부탁의 차례 · 도움 · 다시 나오기 · 도장 · 기록은 여기가 맡는다.
 * 화면 · 소리 · three 를 쓰지 않는다(순수한 진행기 — node 로도 돈다). 낱말 · 부탁 문장 · 걸음마다의 부탁 수 · 도움 · 도장의 몫은 전부 자료에서 온다.
 *
 * 쓰는 법(구역 쪽):
 *   const L = createLesson({ data: TRAINQ, id: 'R1', zone, rnd, mic: false, store, onRecord });
 *   zone = {
 *     can(line) → 이 구역이 그 부탁을 화면에 낼 수 있나(없으면 다 된다고 본다),
 *     answerOf(line) → 그 부탁의 맞는 것(구역의 열쇠 글 — 예: 'house:red'),
 *     meet(words) · meetDone()               만나기: 새 낱말 넷을 내놓는다 → 아이가 하나 누를 때마다 L.met(낱말) → 넷이면 meetDone
 *     phase(id, 걸음)                         걸음이 바뀐다(id = guided · listen · contrast · mix · echo · express)
 *     ask(req)                                부탁 하나를 낸다: 고를 것을 차리고(자리는 섞는다 · req.versus 가 있으면 그 짝을 나란히) 손님이 req.line 을 말한다.
 *                                             차린 것을 L.shown(열쇠들) 로 알린다(나란히 놓였는지 적어 둔다)
 *     hint(req, 'slow' | 'picture' | 'point') 도움: 천천히 다시(req.rate) · 말풍선에 그림 · 고고가 가리키고 빛 고리
 *     right(req, 결과)                        맞았다(결과 = independent · assisted · shown) — 손님이 내리는 연출 뒤 L.next()
 *     wrong(req, n)                           틀렸다(n 번째) — 손님이 고개를 젓는다(잃는 것 없음 · 틀렸다는 글 없음)
 *     echo(낱말)                              따라 말하기: 손님이 그 낱말을 말하고 기다린다 → 소리가 났으면 L.echoed(true), 기다리다 말면 L.echoed(false)
 *     finish(결과)                            장부: 결과 = { stamp:'gold'|'silver', share, words:[{ w, best }], confused:[[a, b]…], express }
 *   }
 *   아이가 고르면 L.answer(열쇠) · 다시 듣기 단추는 L.replay() · 연출이 끝나면 L.next(). L.start() 로 시작한다.
 * 결과의 뜻: independent = 틀림 없이(다시 듣기는 T.replayFree 번까지) · assisted = 한두 번 틀려 도움을 받고 · shown = 세 번 틀려 고고가 가리킨 뒤.
 * 도장: 셈에 드는 걸음(자료 phases 의 counts — 듣기 · 가려듣기 · 섞기 열 부탁) 가운데 independent 의 몫이 rules.stamp.gold 이상이면 금, 아니면 은.
 * 다시 나오기: 틀린 적이 있는 부탁의 낱말은 다른 부탁 T.requeueAfter 개 뒤에 다시 나온다(셈에 들지 않는다 · 낱말마다 T.requeueMax 번 · 한 역에 T.requeueLesson 번까지 — 역이 끝없이 길어지지 않게). */

const toks = s => String(s).toLowerCase().replace(/[!?,.()]/g, ' ').split(/\s+/).filter(Boolean);
/** 자료에서 역을 찾는다 → { line(노선), L(역), before(앞 역들 — 차례대로), known(이 역까지 배운 낱말), express }. id 가 '<노선>5'(급행)이면 L 은 그 노선의 급행. */
export function findLesson(D, id) {
  const before = []; for (const line of D.lines) {
    for (const L of line.lessons) { if (L.id === id) return { line, L, before: [...before], express: false }; before.push(L); }
    if (id === line.id + (line.lessons.length + 1)) return { line, L: { id, title: '급행', new: [], lines: [], contrast: [], review: [], express: true }, before: [...before], express: true };
  }
  return null;
}
/** 노선의 역 이름들(급행까지) — 노선도가 쓴다. */
export const lessonIds = line => [...line.lessons.map(L => L.id), line.id + (line.lessons.length + 1)];
/** 그 문장의 낱말(이음말 빼고 · 복수 s 를 떼어 배운 낱말로). */
export function wordsOf(D, line, known) { const glue = new Set(D.glue), out = []; for (const t of toks(line)) { if (glue.has(t)) continue; const w = known.has(t) ? t : t.endsWith('s') && known.has(t.slice(0, -1)) ? t.slice(0, -1) : t; if (!out.includes(w)) out.push(w); } return out; }

/** 한 역의 부탁 차례를 짠다(자료의 문장만 쓴다). 돌려주는 것: [{ phase, line, focus(그 부탁이 듣게 하려는 낱말), versus(가려듣기의 짝 낱말 | null), pic:'always'|'none', counts }] */
export function planLesson(D, id, o = {}) {
  const F = findLesson(D, id); if (!F) throw new Error('없는 역: ' + id);
  const rnd = o.rnd || Math.random, can = o.can || (() => true), { L, before, line } = F, T = D.rules.T;
  const known = new Set(); for (const b of before) for (const w of b.new) known.add(w); for (const w of L.new) known.add(w);
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const W = s => wordsOf(D, s, known), has = (s, w) => W(s).includes(w);
  const mine = L.lines.filter(can), old = before.flatMap(b => b.lines).filter(can).reverse();        // 가까운 역의 문장부터
  const P = k => D.phases.find(p => p.id === k), out = [], push = (phase, ln, focus, versus) => out.push({ phase, line: ln, focus, versus: versus || null, pic: phase === 'express' ? 'none' : P(phase).pic, counts: phase === 'express' ? true : !!P(phase).counts });
  if (F.express) {                                                                                   // 급행: 새 낱말 없이 그 노선의 낱말을 그림 없이(rules.express · T.expressN)
    const pool = shuffle(line.lessons.flatMap(b => b.lines.filter(can).map(s => ({ s, b })))), seen = new Set(), pick = [];
    for (const b of line.lessons) { const c = pool.filter(x => x.b === b && !pick.includes(x)).sort((x, y) => W(y.s).filter(w => !seen.has(w)).length - W(x.s).filter(w => !seen.has(w)).length); for (const x of c.slice(0, 2)) { pick.push(x); W(x.s).forEach(w => seen.add(w)); } }
    for (const x of shuffle(pick).slice(0, T.expressN)) push('express', x.s, W(x.s).find(w => line.lessons.some(b => b.new.includes(w))) || W(x.s)[0], null);
    return out;
  }
  // 보고 듣기: 새 낱말의 문장 가운데서(그림이 계속 보인다)
  const fresh = mine.filter(s => L.new.some(w => has(s, w))).slice(0, L.new.length);            // 자료의 앞 네 문장 = 새 낱말을 내는 문장
  for (const s of shuffle(fresh).slice(0, P('guided').n)) push('guided', s, L.new.find(w => has(s, w)));
  // 듣기: 새 낱말 넷이 한 번씩(그림 없이)
  { let best = null; for (let t = 0; t < 24 && !(best && best.n === L.new.length); t++) {       // 낱말마다 다른 문장이 되게 짝을 맞춘다(몇 번 섞어 보고 가장 잘 맞은 것)
      const used = new Set(), pick = []; for (const w of shuffle(L.new)) { const s = shuffle(fresh).find(x => has(x, w) && !used.has(x)); if (s) { used.add(s); pick.push([s, w]); } else { const s2 = fresh.find(x => has(x, w)); if (s2) pick.push([s2, w]); } }
      if (!best || used.size > best.n) best = { n: used.size, pick }; }
    for (const [s, w] of best.pick.slice(0, P('listen').n)) push('listen', s, w); }
  // 가려듣기: 짝이 나란히 — 짝 ①의 앞 · 짝 ②의 앞 · 짝 ①의 뒤 …
  { const pairs = L.contrast, turn = [[0, 0], [1, 0], [0, 1], [1, 1]], all = [...mine, ...old], n = P('contrast').n; let k = 0;
    for (const [pi, wi] of turn) { if (k >= n) break; const p = pairs[pi]; if (!p) continue; const f = p[wi], v = p[1 - wi], ok = x => has(x, f) && !has(x, v), used = out.filter(r => r.phase === 'contrast').map(r => r.line), s = all.find(x => ok(x) && !used.includes(x)) || all.find(ok); if (s) { push('contrast', s, f, v); k++; } } }
  // 섞기: 앞 역의 낱말이 든 문장(이 역의 문장 먼저 · 모자라면 앞 역의 문장)
  { const rv = L.review === 'all' ? [...known].filter(w => !L.new.includes(w)) : L.review, n = P('mix').n, c = [], add = s => { if (c.length < n && !c.includes(s)) c.push(s); };
    for (const s of mine.slice(L.new.length)) if (rv.some(w => has(s, w))) add(s);                 // ① 이 역의 섞인 문장(자료의 다섯째 · 여섯째)
    for (const s of shuffle(old)) if (rv.some(w => has(s, w))) add(s);                             // ② 앞 역의 문장(되풀이 낱말이 든 것)
    for (const s of mine.slice().reverse()) add(s);                                                // ③ 그래도 모자라면(R1 — 되풀이할 것이 없다) 이 역의 긴 문장부터
    for (const s of shuffle(c)) push('mix', s, rv.find(w => has(s, w)) || L.new.find(w => has(s, w))); }
  return out;
}

/** 역의 도장 · 낱말 기록을 두는 곳. 기기의 저장소(/kedu_scope.js 가 계정별로 가르고 동의 전에는 기기에 쓰지 않는다 — 그때는 탭이 닫히면 사라지는 자리에만).
 *  volatile = 읽지도 쓰지도 않는다(자동 확인 · 가짜 기록). fake = 'R1:gold,R2:silver'(확인용). */
export function createLessonStore(o = {}) {
  const KEY = o.key || 'kedu-en-world-trainq', volatile = !!o.volatile, G = globalThis;
  const blank = () => ({ v: 1, stamps: {}, words: {}, confuse: {}, flags: {} }); let S = blank();
  const read = st => { try { const j = JSON.parse(st.getItem(KEY)); return j && j.v === 1 ? j : null; } catch (_) { return null; } };
  if (!volatile) { try { S = read(G.localStorage) || read(G.sessionStorage) || blank(); } catch (_) {} }
  const save = () => { if (volatile) return; const j = JSON.stringify(S); try { G.localStorage.setItem(KEY, j); } catch (_) {} try { G.sessionStorage.setItem(KEY, j); } catch (_) {} };
  const RANK = { shown: 1, assisted: 2, independent: 3 };
  for (const part of String(o.fake || '').split(',')) { const [k, v] = part.split(':'); if (k && v) S.stamps[k] = v; }
  return { volatile,
    stamp: id => S.stamps[id] || '', stamps: () => ({ ...S.stamps }),
    /** 금은 은으로 내려가지 않는다. */
    setStamp(id, s) { if (S.stamps[id] !== 'gold') S.stamps[id] = s; save(); },
    /** 낱말 하나의 기록(만났다 · 가장 좋았던 결과). */
    word: w => S.words[w] || null, words: () => ({ ...S.words }),
    note(w, outcome, day) { const e = S.words[w] || (S.words[w] = { n: 0, best: '', last: '' }); e.n++; if (outcome && (RANK[outcome] || 0) > (RANK[e.best] || 0)) e.best = outcome; if (day) e.last = day; save(); },
    confused(a, b) { const k = [a, b].sort().join('|'); S.confuse[k] = (S.confuse[k] || 0) + 1; save(); }, confusions: () => ({ ...S.confuse }),
    flag: id => !!S.flags[id], setFlag(id) { S.flags[id] = 1; save(); },
    /** 기기에 무엇이 남았나(확인용 — 동의 전 저장 0). */
    stored() { let n = 0; try { for (const k of Object.keys(G.localStorage)) if (k.indexOf(KEY) >= 0) n++; } catch (_) {} return n; },
  };
}
/** 그 역이 열렸나(자료 rules.open): 첫 노선의 첫 역은 처음부터 · 앞 역에 도장이 있으면 다음 역 · 노선은 앞 노선의 급행을 마치면. */
export function isOpen(D, id, store) {
  let prev = null; for (const line of D.lines) for (const k of lessonIds(line)) { if (k === id) return prev === null || !!store.stamp(prev); prev = k; } return false;
}

/** 역 하나를 돈다. o = { data, id, zone, rnd, mic(따라 말하기를 할 수 있나), store, onRecord(기록 한 줄) } */
export function createLesson(o) {
  const D = o.data, zone = o.zone, T = D.rules.T, F = findLesson(D, o.id), rnd = o.rnd || Math.random; if (!F) throw new Error('없는 역: ' + o.id);
  const known = new Set(); for (const b of F.before) for (const w of b.new) known.add(w); for (const w of F.L.new) known.add(w);
  const allowed = new Set([...known, ...D.glue]);
  const plan = planLesson(D, o.id, { rnd, can: zone.can && (s => zone.can(s)) }), queue = plan.map((r, i) => ({ ...r, i, again: 0 }));
  const HINT = ['slow', 'picture', 'point'];                                        // 자료 hints 의 wrong1 · wrong2 · wrong3
  const S = { state: 'idle', phase: '', met: new Set(), cur: null, k: -1, log: [], phases: [], requeued: {}, echo: [], echoI: 0, result: null, errors: [] };
  const words = s => wordsOf(D, s, known);
  function setPhase(id) { if (S.phase === id) return; S.phase = id; S.phases.push(id); if (zone.phase) zone.phase(id, D.phases.find(p => p.id === id) || { id }); }
  function start() {
    if (F.express || !F.L.new.length) { S.state = 'ask'; return nextReq(); }
    S.state = 'meet'; setPhase('meet'); zone.meet([...F.L.new]);
  }
  /** 만나기: 아이가 새 낱말 하나를 눌러 봤다. 넷을 다 눌러야 다음 걸음(틀릴 일이 없다). */
  function met(w) { if (S.state !== 'meet' || !F.L.new.includes(w)) return false; S.met.add(w); if (o.store) o.store.note(w, '', o.day); if (S.met.size >= F.L.new.length) { S.state = 'meetDone'; if (zone.meetDone) zone.meetDone(); else next(); } return true; }
  function nextReq() {
    S.k++; const r = queue[S.k];
    if (!r) return startEcho();
    S.cur = { ...r, wrongs: 0, replays: 0, hints: [], picks: [], shown: null, done: false }; S.state = 'ask'; if (!r.again && !r.filler) setPhase(r.phase);      // 다시 나온 부탁 · 사이에 낀 부탁은 지금 걸음 안에서
    r.answer = S.cur.answer = zone.answerOf(r.line); zone.ask(S.cur);
  }
  function startEcho() {
    if (F.express || !o.mic || !F.L.new.length) return finish();
    S.echo = [...F.L.new].sort(() => rnd() - 0.5).slice(0, (D.phases.find(p => p.id === 'echo') || { n: 2 }).n); S.echoI = 0; S.state = 'echo'; setPhase('echo'); zone.echo(S.echo[0]);
  }
  /** 따라 말하기 한 번이 끝났다(소리가 났든 기다리다 말았든 넘어간다 — 발음을 재지 않는다). */
  function echoed(heard) { if (S.state !== 'echo') return; S.log.push({ phase: 'echo', word: S.echo[S.echoI], heard: !!heard }); if (++S.echoI < S.echo.length) zone.echo(S.echo[S.echoI]); else finish(); }
  /** 구역이 차린 것(열쇠들 — 화면에 놓인 차례대로)을 알린다. */
  function shown(keys) { if (S.cur) S.cur.shown = [...keys]; }
  /** 아이가 고른 것. 돌려주는 것: 'right' | 'wrong' | ''(지금은 받지 않는다). */
  function answer(key) {
    const c = S.cur; if (S.state !== 'ask' || !c || c.done) return '';
    c.picks.push(key);
    if (key === c.answer) {
      c.done = true; S.state = 'right';
      c.outcome = c.wrongs === 0 && c.replays <= T.replayFree ? 'independent' : c.wrongs >= HINT.length ? 'shown' : 'assisted';
      record(c); zone.right(c, c.outcome); return 'right';
    }
    c.wrongs++; const h = HINT[Math.min(c.wrongs, HINT.length) - 1]; c.hints.push(h); if (h === 'slow') c.rate = T.slowRate;
    if (c.versus && c.focus) { if (o.store) o.store.confused(c.focus, c.versus); }
    zone.wrong(c, c.wrongs); zone.hint(c, h); return 'wrong';
  }
  /** 다시 듣기 단추(같은 빠르기로 한 번 더 — T.replayFree 번까지는 「혼자」로 친다). */
  function replay() { const c = S.cur; if (S.state !== 'ask' || !c) return false; c.replays++; return true; }
  function record(c) {
    const row = { phase: c.phase, line: c.line, focus: c.focus, versus: c.versus, words: words(c.line), outcome: c.outcome, wrongs: c.wrongs, replays: c.replays, hints: [...c.hints], picks: [...c.picks], shown: c.shown, counts: c.counts && !c.again && !c.filler, again: c.again, gap: c.src == null ? null : S.log.length - c.src - 1 };
    S.log.push(row); if (o.store) for (const w of row.words) o.store.note(w, c.outcome, o.day); if (o.onRecord) o.onRecord(row);
    // 못 알아들은 낱말은 다른 부탁 T.requeueAfter 개 뒤에 다시(다른 손님이 같은 낱말로)
    if (c.wrongs > 0 && c.focus && (S.requeued[c.focus] || 0) < T.requeueMax && Object.values(S.requeued).reduce((a, b) => a + b, 0) < T.requeueLesson) {
      S.requeued[c.focus] = (S.requeued[c.focus] || 0) + 1;
      const rest = queue.length - 1 - S.k; for (let i = rest; i < T.requeueAfter; i++) { const others = plan.filter(x => x.focus !== c.focus), f = (others.length ? others : plan)[Math.floor(rnd() * (others.length || plan.length))]; queue.push({ ...f, pic: 'none', counts: false, again: 0, filler: true }); }   // 끝에 가까우면 사이에 낄 부탁을 더 낸다
      queue.splice(S.k + 1 + T.requeueAfter, 0, { phase: c.phase, line: c.line, focus: c.focus, versus: c.versus, pic: 'none', counts: false, again: c.again + 1, src: S.log.length - 1 });
    }
  }
  /** 연출이 끝났다 — 다음으로. */
  function next() { if (S.state === 'meetDone' || S.state === 'right') nextReq(); }
  function finish() {
    const counted = S.log.filter(r => r.counts), solo = counted.filter(r => r.outcome === 'independent').length, share = counted.length ? solo / counted.length : 0;
    const stamp = share >= D.rules.stamp.gold ? 'gold' : 'silver', conf = [];
    for (const r of S.log) if (r.versus && r.wrongs > 0 && !conf.some(p => p[0] === r.focus && p[1] === r.versus)) conf.push([r.focus, r.versus]);
    const best = {}; const RANK = { shown: 1, assisted: 2, independent: 3 }; for (const r of S.log) for (const w of r.words || []) if ((RANK[r.outcome] || 0) > (RANK[best[w]] || 0)) best[w] = r.outcome;
    S.result = { id: o.id, stamp, share: +share.toFixed(2), counted: counted.length, solo, words: (F.express ? Object.keys(best) : F.L.new).map(w => ({ w, best: best[w] || '' })), confused: conf, express: F.express };
    S.state = 'done'; setPhase('book'); if (o.store) { o.store.setStamp(o.id, stamp); if (F.express) o.store.setFlag(F.line.id); }
    zone.finish(S.result);
  }
  return { start, met, shown, answer, replay, next, echoed, plan, F, known,
    /** 그 글이 자료 안의 말인가(이 역까지 배운 낱말과 이음말로만 된 글) — 화면 · 소리에 자료 밖 문장이 나오지 않게 확인한다. */
    allowed: text => toks(text).every(t => allowed.has(t) || (t.endsWith('s') && allowed.has(t.slice(0, -1)))),
    get state() { return S.state; }, get phase() { return S.phase; }, get cur() { return S.cur; }, get result() { return S.result; },
    summary: () => ({ id: o.id, state: S.state, phases: [...S.phases], met: [...S.met], n: S.log.length, queue: queue.length, log: S.log.map(r => r.phase === 'echo' ? `echo:${r.word}:${r.heard ? 1 : 0}` : `${r.phase}${r.again ? '+' : ''}|${r.line}|${r.outcome}|w${r.wrongs}|${r.hints.join('>')}`), requeued: { ...S.requeued }, result: S.result }),
    _S: S, _queue: queue,
  };
}
