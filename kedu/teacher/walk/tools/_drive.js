/* 걸음 층 — 화면 안에서 차시를 끝까지 걷는 길잡이(t_walk · t_clip 이 함께 쓴다). 크롬·웹킷 둘 다 같은 글로 돈다.
   __drive({ clip, walk, paths, only }) → { bad:[[어디, 무엇, 본 것]], clip:{ 흠: [어디…] }, n, ks, … }
   · 네 길: 한 번에 맞힘 · 틀림(오답 규칙의 예를 하나씩 다) · 도움(사다리 첫 단부터 풀이까지) · 멈춤
   · 지켜야 할 한 가지: 상태마다 「말풍선의 마지막 줄 = 지금 누를 수 있는 답 칸이 받는 물음」을 본다(ask1) */
(function () {
  'use strict';
  const $ = (q) => document.querySelector(q), $$ = (q) => [].slice.call(document.querySelectorAll(q));
  const nap = (ms) => new Promise(r => setTimeout(r, ms));
  const LVCUR = (s) => KT2_LEARN.lvCur(s, KT2L.state(s.id));
  const learnOf = (s) => s.lv ? s.lv.levels[LVCUR(s)] : s.learn;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function correct(L) {
    switch (L.kind) {
      case 'pick': return L.options.findIndex(o => o.correct); case 'multi': return L.options.map((o, i) => o.correct ? i : -1).filter(i => i >= 0);
      case 'num': return L.answer; case 'nums': return L.parts.map(p => p.v); case 'frac': return [L.answer]; default: return (L.key || []).slice();
    }
  }
  function anyWrong(L) {
    switch (L.kind) {
      case 'pick': return L.options.findIndex(o => !o.correct); case 'multi': return [L.options.findIndex(o => !o.correct)];
      case 'num': return Number(L.answer) + 1; case 'nums': return L.parts.map(p => p.v + 1); case 'frac': return ['1/99'];
      case 'sort': return L.key.map((v, i) => i ? v : (v + 1) % L.bins.length); default: { const k = L.key.slice(); const t = k[0]; k[0] = k[1]; k[1] = t; return k; }
    }
  }
  // 아이가 하듯 화면의 칸을 눌러 답을 낸다
  function answer(k, L, v) {
    const st = KT2L.ls(k), hit = (q) => { const e = $('#kt2-paper ' + q); if (!e) throw new Error(k + ' 답 칸 없음 ' + q); e.click(); };
    if (L.kind === 'num' || L.kind === 'nums' || L.kind === 'frac') {
      const a = Array.isArray(v) ? v : [v], ins = $$('#kt2-paper .lw .lw-in'); if (ins.length !== a.length) throw new Error(k + ' 칸 수 ' + ins.length + ' ≠ ' + a.length);
      ins.forEach((e, i) => { e.value = String(a[i]); e.dispatchEvent(new Event('input', { bubbles: true })); }); return hit('[data-lact="check"]');
    }
    if (L.kind === 'pick') return hit('.lopt[data-i="' + v + '"]');
    st.wrong = []; st.sel = []; st.mp = {}; st.pl = {}; st.seq = []; st.pick = null; KT2L.paint(0, true);
    if (L.kind === 'multi') [...$$('#kt2-paper .lw .lopt')].map(e => [+e.dataset.i, e.classList.contains('on')]).forEach(([i, on]) => { if (on !== v.includes(i)) hit('.lopt[data-i="' + i + '"]'); });
    if (L.kind === 'match') v.forEach((j, i) => { hit('[data-lact="ml"][data-i="' + i + '"]'); hit('[data-lact="mr"][data-i="' + j + '"]'); });
    if (L.kind === 'sort') v.forEach((b, i) => { hit('[data-lact="si"][data-i="' + i + '"]'); hit('[data-lact="sb"][data-b="' + b + '"]'); });
    if (L.kind === 'order') v.forEach(i => hit('[data-lact="oi"][data-i="' + i + '"]'));
    hit('[data-lact="check"]');
  }
  window.__drive = async function (o) {
    const L = KT2L, W = L.walk, R = { bad: [], clip: {}, n: 0, ks: [], net: [], paths: {} }, N = L.slides.length;
    const bad = (w, m, x) => R.bad.push([w, m, x === undefined ? '' : typeof x === 'string' ? x : JSON.stringify(x)]);
    const settle = () => window.__SETTLE(), chs = () => $$('#wk-ctl .wk-ch').map(x => x.textContent);
    const pick = (t) => { const b = $$('#wk-ctl .wk-ch').find(x => x.textContent === String(t)); if (!b) throw new Error('보기 없음 ' + t + ' / ' + chs()); b.click(); };
    const half = () => { const b = L.box; clearTimeout(b.tm); b.pos = b.cur.t.length; b.say.textContent = b.cur.t; if (L.wkFinishLine) L.wkFinishLine(b.cur); else if (b.cur.count && b.cur.count.words) b.cnt.innerHTML = b.cur.count.words.map(w => '<b>' + (KT2_WALK_ENGINE.CNT.indexOf(w) + 1) + '</b>').join(''); };
    const said = () => L.box.last;
    // 지켜야 할 한 가지
    const ask1 = (w) => {
      if (!o.walk || L.box.busy) return; const s = L.cur(), k = L.wkKey(s), S = L.wkS(k), pk = L.wkProb(s), t = said();
      if ($('#wk-ctl .wk-ch')) { const sl = W.slides && W.slides[s.id], b = sl && sl.beats && sl.beats[S.bi], q = S.sub ? S.sub.q : b && b.ask ? b.say : null; if (!q || !t.endsWith(q)) bad(w, '마지막 줄이 보기가 받는 물음이 아님', t); return; }
      if (pk) { const st = L.ls(pk), lw = $('#kt2-paper .lw'); if (lw && !lw.classList.contains('wk-wait') && !st.done && !st.gaveUp && !st.shown) { const q = S.q || W.problems[pk].q; if (!t.endsWith(q)) bad(w, '마지막 줄이 본 물음이 아님', t); } }
    };
    const chk = async (w) => { R.n++; ask1(w); if (!o.clip) return; if (o.slow) await nap(o.slow); window.__AUDIT().concat(boxOut()).forEach(x => { (R.clip[x] = R.clip[x] || []).push(w); }); };
    // 답 상자처럼 테두리가 있는 칸에서 글이 칸 아래로 새어 나와 다음 글을 덮는지(틀에 잘리지는 않아 _audit 이 못 봄)
    const boxOut = () => { const out = []; document.querySelectorAll('#kt2-paper .answer .box').forEach(e => { const b = e.getBoundingClientRect(); if (!b.height) return; const g = document.createRange(); g.selectNodeContents(e); const t = g.getBoundingClientRect(); if (t.height && (t.bottom > b.bottom + 2 || t.top < b.top - 2 || t.right > b.right + 2 || t.left < b.left - 2)) out.push('답 상자 밖으로 글이 나옴'); }); return out; };
    const nope = (a) => a.choices.find(x => String(x) !== String(a.answer));
    // 정답을 본 뒤: 「끝」 말이 나오고, 읽기 · 쓰기 · 말하기가 남았으면 남은 첫 자리로 이끄는 말이 맨 끝에 온다
    const lines = []; { const p0 = L.box.play; L.box.play = function (ls, cb, more) { lines.length = 0; (ls || []).filter(Boolean).forEach(l => lines.push(typeof l === 'string' ? l : l.t)); return p0.call(this, ls, cb, more); }; }
    const endOk = (k, P, t) => { const q = k.split('|'), KO = ['읽기', '쓰기', '말하기'], left = KO.indexOf(q[1]) < 0 ? [] : KO.filter(x => x !== q[1] && W.problems[q[0] + '|' + x] && !(L.wkLog[q[0] + '|' + x] || {}).shown); return left.length ? t === '이제 「' + left[0] + '」를 눌러서 해 봐요.' && lines[lines.length - 2] === P.done : t === P.done; };
    const reset = (k) => { delete L.L[k]; delete L.W[k]; delete L.wkLog[k]; L.box.stop(); L._wkKey = null; L._wkLock = false; L.paint(0, true); settle(); };
    const lockd = () => { const e = $('#kt2-paper .lw'); return !!(e && e.classList.contains('wk-wait')); };

    async function beats(sid, sl, key) {
      for (let i = 0; i < sl.beats.length; i++) {
        const b = sl.beats[i], w = sid + ' 걸음' + (i + 1); const t = settle(); if (b.hi || b.seq) L.wkFinishLine(L.box.cur); await chk(w); if (o.walk && t !== b.say) bad(w, '줄 다름', t);
        if (o.walk && b.point) { const n = $$('#kt2-paper .wk-pt').length; if (n < 1) bad(w, '가리킨 곳이 없음', b.point); }
        if (o.walk && b.hi) { L.wkFinishLine(L.box.cur); const n = $$('#kt2-paper .wk-w').length; if (n !== b.hi.words.length) bad(w, '밝힌 낱말 수가 다름(화면 글에서 못 찾음)', b.hi.words.join(' / ') + ' → ' + n); }
        if (b.ask) {
          const a = b.ask; if (o.walk && L.cur().block === 'summary') { const T = $$('#kt2-paper .kt2-body > .points > *').map(e => { if (e.closest('.wk-hide')) return ''; const c = e.cloneNode(true); c.querySelectorAll('.wk-mask').forEach(m => m.textContent = '?'); return c.textContent; }).join('\n').replace(/\s+/g, ''), A1 = String(a.answer).replace(/\s+/g, ''); if (A1.length > 1 && T.includes(A1) && !a.choices.every(c => T.includes(String(c).replace(/\s+/g, '')))) bad(w, '정리 장에 되묻기 답이 보임', a.answer); } if (o.walk && !same(chs(), a.choices.map(String))) bad(w, '보기 다름', chs());
          L.next(); if (L.wkS(key).bi !== i) bad(w, '물음을 건너뜀'); settle();
          pick(nope(a)); half(); await chk(w + ' 도움말'); const t2 = settle(); if (o.walk && t2 !== b.say) bad(w, '틀린 뒤 물음이 안 남음', t2); await chk(w + ' 다시 물음');
          pick(a.answer); const t3 = settle(); if (o.walk && t3 !== a.right) bad(w, '맞은 뒤 말 다름', t3); await chk(w + ' 맞힘');
        }
        if (i < sl.beats.length - 1) L.next();
      }
    }
    async function problem(k) {
      const P = W.problems[k], s = L.cur(), Q = learnOf(s), hits = () => L.wkS(k).q || P.q; let t = settle(); await chk(k + ' 물음');
      if (o.walk && t !== P.q) bad(k, '처음 물음', t); const help = () => { const b = $('#wk-ctl .wk-help'); if (!b) throw new Error(k + ' 도움 단추 없음'); b.click(); };
      const rung = async (r, i, self) => {
        const w = k + ' 사다리' + (i + 1); if (!self || i === 0) help();
        if (r.type === 'ask') {
          t = settle(); if (o.walk && t !== r.q) bad(w, '작은 물음', t); if (o.walk && !same(chs(), r.choices.map(String))) bad(w, '보기 다름', chs()); if (o.walk && !lockd()) bad(w, '본 답 칸이 안 잠김'); await chk(w + ' 물음');
          const t0 = L.ls(k).tries, sc = L.score, b = $('#kt2-paper [data-lact=check]') || $('#kt2-paper .lopt'); if (b) L.lact(b); if (L.ls(k).tries !== t0) bad(w, '잠긴 동안 채점됨');
          pick(nope(r)); half(); await chk(w + ' 도움말'); t = settle(); if (o.walk && t !== r.q) bad(w, '작은 물음이 안 남음', t); await chk(w + ' 다시 물음'); pick(r.answer); half(); await chk(w + ' 맞힘 말'); t = settle(); if (L.score !== sc) bad(w, '도움만으로 점수가 바뀜');
        } else { half(); await chk(w + ' 보여 주기'); t = settle(); }
        await chk(w + ' 뒤');
      };
      if (P.kind === 'self' && o.walk) { const b = $('#wk-ctl [data-wk=did]'); if (!b) bad(k, '「다 했어요」 단추 없음'); else { b.click(); t = settle(); if (!endOk(k, P, t) || !L.ls(k).shown) bad(k, '「다 했어요」 뒤 정답이 안 열림', t); await chk(k + ' 바로 정답'); } reset(k); }
      if (P.kind === 'self') { // 생각하고 정답 보기 — 생각하는 물음을 거친 뒤 열린다
        if (o.walk && P.ladder.length && !lockd()) bad(k, '생각하기 전에 정답 단추가 열려 있음');
        for (let i = 0; i < P.ladder.length; i++) await rung(P.ladder[i], i, true); if (o.walk && lockd()) bad(k, '생각한 뒤에도 정답 단추가 잠김');
        const b = $('#kt2-paper [data-lact="show"]'); if (!b) return bad(k, '정답 보기 단추 없음'); b.click(); t = settle(); await chk(k + ' 정답 봄'); if (o.walk && !endOk(k, P, t)) bad(k, '정답 본 뒤 말', t); return;
      }
      // ① 틀림 — 규칙마다
      const rules = o.paths ? P.wrong : P.wrong.slice(0, 1);
      for (let i = 0; i < rules.length; i++) {
        const r = rules[i], eg = r.eg !== undefined ? r.eg : r.when.in ? r.when.in[0] : anyWrong(Q), w = k + ' 틀림' + (i + 1);
        if (i) reset(k); if (r.when.afterStep) L.wkS(k).rung = r.when.afterStep; answer(k, Q, eg); half(); const v = L.box.cur.t; const want = String(r.say).split('{n}');
        if (o.walk && !(want.length > 1 ? v.startsWith(want[0]) && v.endsWith(want[want.length - 1]) : v === r.say)) bad(w, '틀린 답 말', v + ' ← ' + r.say); await chk(w + ' 말'); t = settle(); if (o.walk && !t.endsWith(hits())) bad(w, '틀린 뒤 물음', t); await chk(w + ' 뒤');
        if (o.walk && L.ls(k).tries !== 1) bad(w, '낸 횟수', L.ls(k).tries);
        if (o.walk && Q.kind === 'multi') $$('#kt2-paper .lopt.no').forEach(e => { if (Q.options[+e.dataset.i].correct) bad(w, '맞는 보기가 빨갛게 됨', e.textContent); });
      }
      // ② 도움 — 첫 단부터 풀이까지
      reset(k);
      for (let i = 0; i < P.ladder.length; i++) { await rung(P.ladder[i], i); if (o.walk && lockd()) bad(k + ' 사다리' + (i + 1), '본 답 칸이 계속 잠김'); }
      if (o.paths) { if (L.ls(k).tries) bad(k, '도움만 눌렀는데 낸 횟수가 늘어남', L.ls(k).tries);
        help(); t = settle(); if (!L.ls(k).gaveUp) bad(k, '풀이 뒤 정답 자리가 안 열림'); if (o.walk && !P.solution.endsWith(t)) bad(k, '풀이 끝 줄', t); await chk(k + ' 풀이');
        // ③ 멈춤
        reset(k); if (L.wkStall) { L.wkStall(); t = settle(); if (o.walk && !t.endsWith(P.q)) bad(k, '멈춤 뒤 물음', t); await chk(k + ' 멈춤'); L.wkStall(); settle(); if (o.walk && P.ladder.length && !L.wkS(k).sub && !L.wkS(k).rung) bad(k, '계속 멈춰도 사다리가 안 나옴'); await chk(k + ' 계속 멈춤'); }
        // 도움을 받다가 앞 장으로 가면 그 보기가 따라오지 않아야 한다
        if (L.idx > 0) { reset(k); L.wkHelp('button'); settle(); L.prev(); settle(); const s0 = L.cur(), sl0 = W.slides && W.slides[s0.id]; if (o.walk && $('#wk-ctl .wk-ch') && !(sl0 && sl0.beats && L.wkS(L.wkKey(s0)).asked)) bad(k, '앞 장에 엉뚱한 보기가 남음', chs()); L.idx = L.slides.indexOf(s); L._wkKey = null; L.paint(0, true); settle(); }
        // 두 번 틀리면 사다리
        reset(k); const x = P.wrong[P.wrong.length - 1], eg = x.eg !== undefined ? x.eg : anyWrong(Q); if (Q.kind !== 'pick') { answer(k, Q, eg); settle(); answer(k, Q, eg); settle(); if (o.walk && !L.wkS(k).sub && !L.wkS(k).rung) bad(k, '두 번 틀려도 사다리가 안 나옴'); { const S2 = L.wkS(k), m = S2.sub && S2.sub.point && /^(?:opt|left|card|slot|box):(\d+)$/.exec(S2.sub.point.at || ''); if (m && S2.last && S2.last.indexOf(+m[1]) < 0) bad(k, '이미 맞힌 것을 다시 물음', S2.sub.q); } await chk(k + ' 두 번 틀림'); }
        reset(k); }
      // ④ 맞힘
      const sc = L.score; answer(k, Q, correct(Q)); t = settle(); if (!L.ls(k).done) bad(k, '정답을 냈는데 안 끝남', correct(Q)); if (o.walk && t !== P.done) bad(k, '맞은 뒤 말', t); if (o.paths && Q.pts && L.score - sc !== Q.pts) bad(k, '한 번에 맞힌 점수', L.score - sc); await chk(k + ' 맞힘');
    }
    for (let i = 0; i < N; i++) {
      const s = L.cur(), sl = W.slides && W.slides[s.id];
      try {
        settle(); await chk(s.id + ' 처음'); if (sl && sl.beats) await beats(s.id, sl, L.wkKey(s));
        const ks = Object.keys(W.problems || {}).filter(k => k === s.id || k.indexOf(s.id + '|') === 0);
        for (const k of ks) { if (k.indexOf('|') > 0) { const b = $('.lv-tabs button[data-k="' + k.split('|')[1] + '"]'); if (b) b.click(); else bad(k, '수준 단추 없음'); } await problem(k); }
        if (s.block === 'review') { $$('#kt2-paper [data-act=flip]').forEach(e => e.click()); await chk(s.id + ' 답 펼침'); }
        { const b = !ks.length && $('#kt2-paper [data-lact=show]'); if (b) { b.click(); await chk(s.id + ' 정답 봄'); } }
        const left = $$('#kt2-paper .wk-hide,#kt2-paper .wk-hidep,#kt2-paper .wk-mask').length; if (left) bad(s.id, '걸음이 끝났는데 가려진 것이 남음', left);
        R.ks.push(+(L._wkF ? L._wkF.k : 1).toFixed(2));
        if (s.lv && !ks.length || s.learn && !ks.length) { const st = L.ls(s.lv ? s.id + '|' + LVCUR(s) : s.id); if (s.lv) st.shown = true; else st.gaveUp = true; } // 비워 둔 문제는 지나간다
        if (L.locked()) bad(s.id, '못 넘어감');
      } catch (e) { bad(s.id, '걷다가 멈춤', String(e && e.message || e)); L.L[s.id] = Object.assign(L.ls(s.id), { gaveUp: true }); L.wkS(L.wkKey(s)).done = true; L.wkS(L.wkKey(s)).asked = false; L.box.stop(); }
      if (i < N - 1) { const at = L.idx; L.next(); if (L.idx === at) L.next(); if (L.idx === at) { bad(s.id, '다음으로 안 넘어가 억지로 넘김'); L.go(at + 1, 1); } }
      if (i % 4 === 3) await nap(0);
    }
    { const d = $('.wk-rec'); if (d) d.open = true; } await nap(500); await chk('끝 카드 · 기록 펼침');
    R.end = { idx: L.idx, n: N, score: L.score, more: !!$('.wk-more'), rec: $$('.wk-rec li').length };
    return R;
  };
})();
