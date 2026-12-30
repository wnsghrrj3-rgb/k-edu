/* 케이에듀 자기주도 — 걸음 층(stage2-walk)
   차시에 「걸음 대본」(../walk/<slug>_u<n>.js)이 있을 때만 켜진다. 없으면 이 파일은 아무 일도 하지 않는다.
   · 설명 장: 한 문장씩 말풍선에 써 주고(앞 줄은 사라진다), 가리킬 곳에 테를 두르고, 중간 물음을 받는다.
   · 문제 장: 틀린 답마다 다른 말, 「조금만 도와줘」 사다리(작은 물음 → 보여 주기 → 풀이), 같이 세기.
   · 지킬 것: 말풍선에 마지막으로 남는 줄은 언제나 「지금 누를 수 있는 답 칸이 받는 물음」이다.
   차시 자료와 채점·점수·기록은 stage2-learn 것을 그대로 쓴다. 표준: handoff kedu/스스로배움_걸음대본_표준_v1.md */
(function (global) {
  'use strict';
  const doc = global.document; if (!doc || !global.KT2_LEARN) return;
  const Learn = global.KT2_LEARN.Learn, LP = Learn.prototype, lvCur = global.KT2_LEARN.lvCur;
  const mix = (s) => String(s == null ? '' : s).replace(/(\d)[ \u00a0](?=[\d□]+\/[\d□])/g, '$1\u00a0\u00a0'); // 대분수 「1 1/5」 — 자연수와 분수 사이를 넉넉히 띄우고 줄이 갈라지지 않게(「11/5」로 읽히지 않게)
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mixH = (h) => h.replace(/(\d) ([\d□]+\/[\d□]+)/g, '<span class="wk-mx">$1 <span>$2</span></span>'); // 보기 단추의 대분수 — 글자는 그대로 두고 사이만 벌린다
  const CNT = ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열하나', '열둘', '열셋', '열넷', '열다섯', '열여섯', '열일곱', '열여덟', '열아홉', '스물'];
  const STALL_MS = 14000;
  const BASE = { keep: '화면을 보고 「다음」을 눌러요.', start: '「다음」을 누르면 시작해요.', askFirst: '물음에 먼저 답해 봐요', together: '같이 풀어 볼게요.', again: '처음부터', back: '앞의 말', recall: '아까 알아본 것을 떠올려요.', think: '생각하는 법 보기', solve: '풀이 같이 볼래요', stallSolve: '한 번 더 해 봐요. 어려우면 「풀이 같이 볼래요」를 눌러요.', open: '내 생각을 정했으면 「정답 보기」를 눌러요.', notyet: '아직 아니에요.', did: '다 했어요, 정답 볼래요', left: '누르지 않은 보기가 하나 남았어요. 왜 맞는지 생각하며 눌러요.', judge: '하나씩 읽고, 스스로 할 수 있는 만큼 별을 눌러요.' };
  // 학년대마다 다른 것 — 글이 써지는 모양(step: 한 번에 쓰는 글자 수, 0 = 낱말씩) · 도움 단추 말 · 말하는 이 · 한 문장 길이 · 목소리 기본값
  const TIER = {
    low: { ms: 42, step: 1, chip: 520, help: '조금만 도와줘', who: 'chr', len: 34, voice: true, grade: 1 },
    mid: { ms: 34, step: 2, chip: 400, help: '힌트 볼래요', who: 'chr', len: 44, voice: true, grade: 3 },
    high: { ms: 55, step: 0, chip: 280, help: '실마리 보기', who: '', len: 54, voice: false, grade: 5 }
  };
  Object.keys(TIER).forEach(k => { TIER[k].txt = Object.assign({}, BASE, { help: TIER[k].help, stall: '천천히 해도 돼요. 어려우면 「' + TIER[k].help + '」를 눌러요.', stallSelf: '천천히 해도 돼요. 어려우면 「' + BASE.think + '」를 눌러요.', stallHow: '답을 말하거나 공책에 써 봐요. 어려우면 「' + BASE.think + '」를 눌러요.' }); });
  TIER.high.txt.stall = '천천히 생각해도 돼요. 막히면 「' + TIER.high.help + '」를 눌러요.';

  // ── 대본 찾기 ─────────────────────────────────────────────
  function query() { const q = {}; (global.location.search || '').replace(/^\?/, '').split('&').forEach(kv => { if (!kv) return; const p = kv.split('='); q[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || '').replace(/\+/g, ' ')); }); return global.KT2_WALK_Q || q; }
  function load(src, ok, no) { const s = doc.createElement('script'); s.src = src; s.onload = ok; s.onerror = no || function () { }; doc.head.appendChild(s); }
  function find() {
    const q = query(); if (!q.g || !q.s || !q.u || !q.l || !global.KT2 || !global.KT2.slugOf) return;
    const slug = global.KT2.slugOf(q), unit = slug + '_u' + q.u, key = slug + ':' + q.l;
    const attach = () => { const w = global.KT2_WALK && global.KT2_WALK[key]; if (!w) return; let n = 0; const t = setInterval(() => { if (global.KT2L) { clearInterval(t); global.KT2L.walkOn(w); if ((global.KT2_WALK_VOICE || {})[unit]) global.KT2L.wkVoiceOn(unit); } else if (++n > 80) clearInterval(t); }, 100); };
    if (global.KT2_WALK && global.KT2_WALK[key]) return attach();
    load('../walk/index.js', () => { const has = (ix) => ((ix || {})[unit] || []).indexOf(q.l) >= 0; if (!has(global.KT2_WALK_INDEX) && !(q.walk === '1' && has(global.KT2_WALK_READY))) return; load('../walk/' + unit + '.js', attach); }); // 켬 목록이면 늘 · 대기 목록이면 주소에 walk=1 이 있을 때만
  }

  // 학년대 — 바닥 무대가 붙인 body.tier-* 를 그대로 받는다. 로컬 주소에서만 wktier=mid|high 로 옷을 바꿔 입혀 볼 수 있다.
  function tierOf(L) {
    const want = query().wktier; if (TIER[want] && /^(localhost|127\.0\.0\.1)$/.test(global.location.hostname || '')) { const b = doc.body.classList; ['low', 'mid', 'high'].forEach(t => b.toggle('tier-' + t, t === want)); L.g = TIER[want].grade; if (L.meta) L.meta.grade = L.g; return want; }
    return L.g <= 2 ? 'low' : L.g <= 4 ? 'mid' : 'high';
  }

  // ── 말풍선 ─────────────────────────────────────────────
  function Box(L) {
    this.L = L; this.el = doc.createElement('div'); this.el.id = 'wk'; this.el.className = 'wk';
    this.el.innerHTML = '<div class="wk-prev" id="wk-prev"></div><div class="wk-who" aria-hidden="true"></div><div class="wk-next" id="wk-next"><div class="wk-meta"><span id="wk-pg"></span><span id="wk-sc"></span></div></div><div class="wk-main"><div class="wk-say" id="wk-say" aria-live="polite"></div><div class="wk-cnt" id="wk-cnt"></div><div class="wk-ctl" id="wk-ctl"></div></div>';
    doc.body.appendChild(this.el);
    this.say = this.el.querySelector('#wk-say'); this.cnt = this.el.querySelector('#wk-cnt'); this.ctl = this.el.querySelector('#wk-ctl');
    this.T = L.wkT; this.q = []; this.busy = false; this.tm = null; this.last = '';
    { const A = global.KT2_ART, g = L.guide || [], w = this.el.querySelector('.wk-who'); w.innerHTML = this.T.who && A && A.character ? A.character(g[0] || '🐻') || '' : ''; } // 말하는 이 = 그 차시에 나오는 인물. 고학년은 없음
    this.say.addEventListener('click', () => this.skip());
  }
  // lines: [문장 | {t, count:{words} | hi:{words} | seq:{steps}}] — 한 줄씩 쓰고 지우고, 마지막 줄만 남긴다. 끝나면 then()
  // more: then 이 곧바로 다른 말을 시작한다 — 마지막 줄도 읽을 틈을 둔다(안 두면 다 써지자마자 지워진다)
  Box.prototype.play = function (lines, then, more) {
    this.stop(); this.more = !!more; this.q = lines.filter(Boolean).map(x => typeof x === 'string' ? { t: x } : x); this.then = then || null; this.busy = true; this.ctl.innerHTML = ''; this.el.classList.add('talk'); this.step();
  };
  // 같이 하기의 조각: count 같이 세기(숫자) · hi 밝히기(화면의 그 낱말도 밝아진다) · seq 차례 따라가기
  function chips(ln) {
    if (ln.count && ln.count.words) return ln.count.words.map(w => { const n = CNT.indexOf(w) + 1; return { c: 'num', h: n ? String(n) : esc(w) }; });
    if (ln.hi && ln.hi.words) return ln.hi.words.map(w => ({ c: 'hi', h: mixH(esc(w)), w })); if (ln.seq && ln.seq.steps) return ln.seq.steps.map(w => ({ c: 'seq', h: mixH(esc(w)) })); return null;
  }
  const chipHtml = (c) => '<b class="' + c.c + '">' + c.h + '</b>';
  Box.prototype.step = function () {
    const ln = this.q.shift(); if (!ln) { this.busy = false; this.el.classList.remove('talk'); const f = this.then; this.then = null; if (f) f(); return; }
    this.cur = ln; this.pos = 0; this.last = ln.t; this.say.textContent = ''; this.cnt.innerHTML = ''; this.L.wkLight(null);
    const vo = this.L.wkVoice ? this.L.wkVoice(ln.t) : null; // 목소리 파일이 있는 문장이면 같이 튼다
    const cs = chips(ln), T = this.T, end = () => { if (vo && (this.q.length || this.more) && !vo.ended && !vo.error && !vo.paused) { let once = false; const go = () => { if (once || this.cur !== ln) return; once = true; clearTimeout(this.tm); this.step(); }; vo.addEventListener('ended', go); this.tm = setTimeout(go, 12000); return; } this.tm = setTimeout(() => this.step(), this.q.length || this.more ? (cs ? 1100 : ln.keep ? 900 + ln.t.length * 75 : 650 + ln.t.length * 55) : 0); };
    const tick = () => {
      if (T.step) this.pos += T.step; else { const m = /^\s*\S+/.exec(ln.t.slice(this.pos)); this.pos += m ? m[0].length : ln.t.length; } // 고학년은 낱말씩
      this.say.textContent = glue(ln.t).slice(0, this.pos);
      if (this.pos < ln.t.length) { this.tm = setTimeout(tick, T.ms); return; }
      if (cs) { let i = 0; const one = () => { if (i < cs.length) { this.cnt.insertAdjacentHTML('beforeend', chipHtml(cs[i])); if (cs[i].w) this.L.wkLight(ln.hi.words.slice(0, i + 1)); i++; this.tm = setTimeout(one, T.chip); } else end(); }; this.tm = setTimeout(one, 300); return; }
      end();
    };
    tick();
  };
  // 누르면: 쓰는 중인 줄을 바로 다 보여 주고, 이미 다 쓴 줄이면 다음 줄로
  Box.prototype.skip = function () {
    if (!this.busy) return false; clearTimeout(this.tm); const ln = this.cur;
    if (this.pos < ln.t.length) { this.pos = ln.t.length; this.L.wkFinishLine(ln); if (this.q.length || this.more) { this.tm = setTimeout(() => this.step(), 1400); return true; } }
    this.step(); return true;
  };
  Box.prototype.stop = function () { clearTimeout(this.tm); if (this.L.wkHush) this.L.wkHush(); this.busy = false; this.q = []; this.then = null; this.el.classList.remove('talk'); };
  const glue = (t) => mix(t).replace(/([×÷+−=-]) (?=[\d□])/g, '$1\u00a0').replace(/(^|[^×÷+−=\d□-][^\d□]?)([\d□]+) ([×÷+−-])\u00a0/g, (m, a, n, o) => /\u00a0$/.test(a) ? m : a + n + '\u00a0' + o + '\u00a0'); // 식이 줄 끝에서 「24 × / 13」으로 갈라지지 않게. 셋 넘게 이은 식은 기호 앞에서만 갈라진다(글자 수는 그대로)
  Box.prototype.show = function (t) { this.stop(); this.L.wkLight(null); this.last = t; this.say.textContent = glue(t); this.cnt.innerHTML = ''; };
  LP.wkFinishLine = function (ln) { this.box.say.textContent = glue(ln.t); const cs = chips(ln); this.box.cnt.innerHTML = cs ? cs.map(chipHtml).join('') : ''; this.wkLight(ln.hi ? ln.hi.words : null); };
  Box.prototype.buttons = function (html) { this.ctl.innerHTML = html; };

  // ── 켜기 ─────────────────────────────────────────────
  LP.walkOn = function (w) {
    if (this.walk) return; this.walk = w; this.slides = this.slides.filter(s => !(w.slides && w.slides[s.id] && w.slides[s.id].pass)); if (this.idx >= this.slides.length) this.idx = this.slides.length - 1; this.W = {}; this.wkLog = {}; const tier = tierOf(this); this.wkT = TIER[tier]; this.wkTxt = this.wkT.txt; this.box = new Box(this); doc.body.classList.add('walk-on', 'wkt-' + tier);
    { const mv = (id, to) => { const e = doc.getElementById(id), t = doc.getElementById(to); if (e && t) t.appendChild(e); }; mv('lb-prev', 'wk-prev'); mv('lb-next', 'wk-next'); mv('lb-score', 'wk-sc'); } // 아래 줄(#lbar)은 숨기고 단추만 말풍선 곁으로
    const self = this;
    this.box.ctl.addEventListener('click', e => { const b = e.target.closest('[data-wk]'); if (b) self.wkAct(b); });
    ['input', 'pointerdown', 'keydown'].forEach(ev => doc.addEventListener(ev, () => self.wkTouch(), true));
    // 긴 수(여덟 자리부터)를 쓰면 글자를 줄여 0이 하나도 가려지지 않게 한다. 칸 크기는 그대로
    const fitIn = e => { if (!e || !e.classList || !e.classList.contains('lw-in')) return; e.style.fontSize = ''; if (e.value && e.scrollWidth > e.clientWidth + 1) { const z = parseFloat(getComputedStyle(e).fontSize), pd = 34; e.style.fontSize = Math.max(18, Math.floor(z * (e.clientWidth - pd) / (e.scrollWidth - pd) * .98)) + 'px'; } e._wkv = e.value; };
    // 수 칸의 자판: 정수 자판(numeric)은 아이폰에서 소수점이 없어 3.6 을 못 쓴다 → 소수점 있는 자판으로. 모든 수 칸이 같아 답이 소수인지는 새지 않는다
    const pad = e => { if (e && e.classList && e.classList.contains('lw-in') && e.getAttribute('inputmode') === 'numeric') e.setAttribute('inputmode', 'decimal'); };
    doc.addEventListener('pointerdown', e => pad(e.target), true);
    doc.addEventListener('input', e => fitIn(e.target), true); setInterval(() => doc.querySelectorAll('.lw-in').forEach(e => { pad(e); if (e.value !== (e._wkv || '')) fitIn(e); }), 350);
    { const t = doc.createElement('div'); t.id = 'wk-top'; t.className = 'wk-top'; doc.body.appendChild(t); const st = doc.getElementById('kt2-stage'); if (st) st.style.bottom = '0'; }
    if (global.ResizeObserver) new global.ResizeObserver(() => self.wkFrame()).observe(this.box.el);
    global.addEventListener('resize', () => self.wkFrame());
    this._wkTm = setInterval(() => self.wkTick(), 350); // 글꼴·그림이 늦게 와도 스스로 다시 잰다
    this._wkKey = null; this.paint(0, true);
  };
  LP.wkKey = function (s) { return s.lv ? s.id + '|' + lvCur(s, this.state(s.id)) : s.id; };
  LP.wkS = function (k) { return this.W[k] || (this.W[k] = { bi: -1, done: false, asked: false, rung: 0, wrongs: 0, sub: null, stalled: false, helpUsed: 0, shownSol: false }); };
  // 생각하고 정답을 보는 문제의 끝말은 한 일에 맞춘다 — 읽었으면 「읽었으면」, 썼으면 「썼으면」
  // 스스로 견주는 문제의 사다리가 끝나면: 마지막 단이 좁혀 준 물음(newQ)이 있으면 그 물음을 다시 묻고 「정답 보기」로 이어 준다
  LP.wkOpenQ = function (p, R) { const o = p.open || this.wkOpen(p); return R && R.newQ ? R.newQ + ' ' + o : o; };
  LP.wkOpen = function (p) { const q = p.q || '', w = /읽어 (볼까요|봐요|보세요)/.test(q) ? '소리 내어 읽었으면' : /(써|적어) (볼까요|봐요|보세요)|쓸까요/.test(q) ? '공책에 다 썼으면' : /말해 (볼까요|봐요|보세요)/.test(q) ? '소리 내어 말했으면' : ''; return w ? w + ' 「정답 보기」를 눌러요.' : this.wkTxt.open; };
  LP.wkProb = function (s) { const k = this.wkKey(s); return this.walk.problems && this.walk.problems[k] ? k : null; };

  // ── 화면 맞춤: 수업 화면 전체를 줄여 넣지 않는다. 지금 「보이는 내용」만큼만 잡아 남는 자리에 가장 크게 당겨 보여 준다. ─────────────────────────────────────────────
  // 그림이 새로 나타나면 그 그림까지 들어오게 다시 맞춘다. 보일 것이 없으면 대사가 화면 가운데로 온다.
  const fit0 = LP.fit;
  LP.fit = function () { if (!this.walk) return fit0.call(this); this.wkFrame(); };
  function seen(el) { return !(el.classList.contains('wk-hide') || el.classList.contains('wk-hidep')) && global.getComputedStyle(el).display !== 'none'; }
  LP.wkBox = function (paper) { // 보이는 내용의 테두리(수업 화면 좌표) — 빈 틀은 빼고 글·카드·그림이 실제로 차지한 곳만
    const cw = paper.offsetWidth, pr = paper.getBoundingClientRect(), k0 = pr.width / cw || 1; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const put = (r) => { if (r.width < 2 || r.height < 2) return; x0 = Math.min(x0, (r.left - pr.left) / k0); y0 = Math.min(y0, (r.top - pr.top) / k0); x1 = Math.max(x1, (r.right - pr.left) / k0); y1 = Math.max(y1, (r.bottom - pr.top) / k0); };
    const solid = (el, cs) => /^(svg|img|canvas|input|button|table)$/i.test(el.tagName) || (cs.backgroundColor && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)) || cs.backgroundImage !== 'none' || parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderBottomWidth) > 0;
    const go = (el, d) => { if (el.nodeType !== 1 || !seen(el)) return; const cs = global.getComputedStyle(el); if (cs.visibility === 'hidden') return;
      if (solid(el, cs) || d >= 8) return put(el.getBoundingClientRect());
      if (el.classList.contains('mv2-w') || el.classList.contains('mv2-r')) put(el.getBoundingClientRect()); // 오개념 장의 두 칸은 짚으면 틀에 테두리가 둘러진다 — 글만 재면 테두리 오른쪽이 화면 밖으로 나간다
      if (d && el.parentNode.classList.contains('points')) { const rg = doc.createRange(); rg.selectNodeContents(el); const t = [].map.call(rg.getClientRects(), r => (r.top + r.bottom) / 2), lh = parseFloat(cs.fontSize) * k0 * 0.8; if (t.length && Math.max.apply(0, t) - Math.min.apply(0, t) > lh) put(el.getBoundingClientRect()); } // 정리 장의 두 줄짜리 항목도 틀 끝까지 테두리가 둘러진다
      [].forEach.call(el.childNodes, n => { if (n.nodeType === 1) go(n, d + 1); else if (n.nodeType === 3 && n.nodeValue.trim()) { const rg = doc.createRange(); rg.selectNodeContents(n); [].forEach.call(rg.getClientRects(), put); } }); };
    paper.querySelectorAll('.kt2-sub,.kt2-body > *,.co2').forEach(el => go(el, 0));
    return x1 < x0 ? null : { x0, y0, x1, y1 };
  };
  // 수업 화면의 모양을 남는 자리의 모양에 맞춘다: 세로로 긴 자리면 좁고 긴 화면(내용이 세로로 쌓인다), 가로로 긴 자리면 넓은 화면.
  // 바닥 맞춤(fitBody) 뒤에도 본문이 넘치면 넘친 만큼 수업 화면 크기를 키운다 → 잘리지 않고 통째로 줄어들어 들어간다.
  // 바닥 맞춤은 무겁다(여러 배치를 다 대 본다) — 걸음 층이 켜져 있으면 화면이 정말 바뀐 때(새로 그림 · 크기 바뀜 · 넘침)에만 한 번 돌린다.
  const fitBody0 = LP.fitBody; LP.fitBody = function () { if (!this.walk || !this.box) return fitBody0.call(this); this._wkDirty = true; };
  const over = (paper) => { const b = paper.querySelector('.kt2-body'); return b ? [b.scrollWidth - b.clientWidth, b.scrollHeight - b.clientHeight] : [0, 0]; };
  LP.wkSize = function (c, paper, Wc, Hc) {
    const set = (w, h) => { c.style.width = w + 'px'; c.style.height = h + 'px'; }; let w = Wc, h = Hc; const M = this._wkFit; if (M && M.key === this._wkKey && M.W === Wc && M.H === Hc) { w = M.w; h = M.h; } // 같은 장에서는 찾아 둔 크기부터 — 누를 때마다 처음부터 다시 찾으면 휴대폰에서 느리다
    set(w, h); try { fitBody0.call(this); } catch (e) { }
    for (let i = 0; i < 6; i++) { const o = over(paper); if (o[0] <= 2 && o[1] <= 2) break; if (o[0] > 2) w += Math.ceil(o[0] * 1.15) + 8; if (o[1] > 2) h += Math.ceil(o[1] * 1.15) + 8; set(w, h); if (i < 3) { try { fitBody0.call(this); } catch (e) { } } } // 세 번 넘게 키우면 바닥 맞춤이 그림을 다시 키우지 못하게 크기만 늘린다
    this._wkFit = { key: this._wkKey, W: Wc, H: Hc, w: w, h: h };
    this._wkWH = [w, h];
  };
  const inset = () => { const cs = global.getComputedStyle(doc.body), g = (n) => parseFloat(cs.getPropertyValue(n)) || 0; return { t: g('padding-top'), r: g('padding-right'), b: g('padding-bottom'), l: g('padding-left') }; }; // body.walk-on 의 안쪽 여백 = 기기의 안전 영역
  LP.wkFrame = function () {
    const c = doc.getElementById('kt2-canvas'), paper = doc.getElementById('kt2-paper'); if (!c || !paper || !this.box) return;
    const I = inset(), high = this.wkT === TIER.high, vw = global.innerWidth, vh = global.innerHeight, G = 6, TOP = 48 + I.t, L0 = I.l + G, R0 = vw - I.r - G, B0 = vh - I.b, el = this.box.el, es = el.style; // TOP: 「나가기」와 제목이 놓이는 맨 위 띠
    const side = vw / vh > 1.6 && vh < 560, sw = Math.round(Math.max(220, Math.min(340, vw * 0.3)));
    el.classList.toggle('side', side);
    const band = high && !side; // 고학년: 화면 폭을 다 쓰는 얇은 띠
    const place = (solo) => { el.classList.toggle('solo', solo);
      if (side) { es.left = 'auto'; es.right = (vw - R0) + 'px'; es.top = (I.t + G) + 'px'; es.bottom = (vh - B0 + G) + 'px'; es.width = sw + 'px'; es.transform = ''; return; }
      es.top = ''; es.bottom = (vh - B0 + (band && !solo ? 0 : G)) + 'px'; if (solo) { const w = Math.min(R0 - L0, 720); es.left = (L0 + (R0 - L0 - w) / 2) + 'px'; es.right = 'auto'; es.width = w + 'px'; } else { const g = band ? 0 : G; es.left = (I.l + g) + 'px'; es.right = (I.r + g) + 'px'; es.width = ''; } };
    // 말풍선 글이 넘치면(옆 말풍선) 또는 화면을 너무 많이 차지하면(아래 말풍선) 글자를 조금씩 줄인다 — 안에서 스크롤하지 않는다
    const main = el.querySelector('.wk-main'), shrink = (max) => { let f = 1; es.setProperty('--wk-fs', 1); const big = () => main.scrollHeight > main.clientHeight + 1 || main.scrollWidth > main.clientWidth + 1 || el.offsetHeight > max; while (f > 0.56 && big()) { f -= 0.06; es.setProperty('--wk-fs', f.toFixed(2)); } };
    el.classList.remove('noface'); place(false); shrink(side ? 1e9 : Math.max(150, vh * 0.44)); if (side && main.scrollHeight > main.clientHeight + 1) { el.classList.add('noface'); shrink(1e9); } // 작은 가로 화면에서 다 줄여도 넘치면 얼굴을 접어 자리를 낸다
    const bh = el.offsetHeight, R = side ? { x: L0, y: TOP, w: R0 - sw - G - L0, h: B0 - TOP - G } : { x: L0, y: TOP, w: R0 - L0, h: Math.max(80, B0 - TOP - bh - 2 * G) };
    const a = R.w / R.h, Wc = a >= 1.45 ? 1600 : a >= 0.95 ? 1200 : 800; let Hc = Math.max(520, Math.min(1800, Math.round(Wc / a / 20) * 20));
    { const F = this._wkF; if (F && F.key === this._wkKey && F.W === Wc && Math.abs(F.H - Hc) / Hc < 0.18) Hc = F.H; } // 말풍선 높이가 조금 달라졌다고 수업 화면의 모양까지 바꾸지 않는다(그림이 출렁이지 않게)
    doc.body.classList.toggle('walk-narrow', Wc === 800); doc.body.classList.toggle('walk-mid', Wc === 1200);
    { const o = over(paper), F = this._wkF; if (!F || F.W !== Wc || F.H !== Hc || this._wkDirty || o[0] > 2 || o[1] > 2) { this._wkDirty = false; this.wkSize(c, paper, Wc, Hc); } }
    c.style.visibility = ''; // 가려 둔 채로 재면 아무것도 안 보이는 것으로 나온다
    const B = this.wkBox(paper), solo = !B && !side;
    if (solo) { place(true); shrink(vh - TOP - 2 * G); const h = el.offsetHeight; es.transform = 'translateY(' + (-Math.round(Math.max(0, Math.min((B0 - h) / 2 - G, B0 - h - G - TOP)))) + 'px)'; } else if (!side) es.transform = '';
    const b = B || { x0: 0, y0: 0, x1: Wc, y1: Hc }, pad = 22, bw = b.x1 - b.x0 + 2 * pad, bhh = b.y1 - b.y0 + 2 * pad;
    const kBase = Math.min(R.w / Wc, R.h / Hc), k = Math.max(0.05, Math.min(R.w / bw, R.h / bhh, kBase * 1.6, Math.max(kBase, 1.3)));
    const tx = R.x + (R.w - k * bw) / 2 - k * (b.x0 - pad), ty = R.y + (R.h - k * bhh) / 2 - k * (b.y0 - pad);
    const jump = this._wkJump; this._wkJump = false; if (jump) c.style.transition = 'none';
    c.style.left = '0'; c.style.top = '0'; c.style.transformOrigin = '0 0'; c.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
    c.style.visibility = B ? '' : 'hidden'; this.scale = k;
    if (jump) { void c.offsetWidth; c.style.transition = ''; }
    if (global.__keduBackMO) { global.__keduBackMO.disconnect(); global.__keduBackMO = null; } // 공용 「나가기」가 장마다 제 자리를 다시 고르지 않게 한다
    { const kb = doc.getElementById('kedu-back'); if (kb && kb.classList.contains('kb-fixed') && (kb.style.top || kb.style.left || kb.style.right)) { kb.style.top = ''; kb.style.left = ''; kb.style.right = ''; } } // 맨 위 띠는 늘 비워 두므로 「나가기」는 제자리(왼쪽 위)에 둔다
    this.wkTop(side ? sw + 2 * G : 0);
    this._wkF = { k: k, side: side, solo: !B, x0: tx + k * b.x0, y0: ty + k * b.y0, x1: tx + k * b.x1, y1: ty + k * b.y1, R: R, W: Wc, H: Hc, key: this._wkKey };
    this._wkSig = this.wkSig(B, el);
  };
  // 맨 위 제목: 넘치면 11px 까지 줄이고, 그래도 넘치면 두 줄로
  LP.wkTop = function (right) {
    const t = doc.getElementById('wk-top'); if (!t) return; t.style.right = right ? (right + 4) + 'px' : ''; t.style.fontSize = ''; t.classList.remove('two'); if (!t.offsetWidth) return;
    let f = parseFloat(global.getComputedStyle(t).fontSize); while (t.scrollWidth > t.clientWidth && f > 11) { f = Math.max(11, f - 1); t.style.fontSize = f + 'px'; } if (t.scrollWidth > t.clientWidth) { t.classList.add('two'); f = 14; do { t.style.fontSize = f + 'px'; f--; } while (t.scrollHeight > t.clientHeight + 1 && f >= 10); }
  };
  // 스스로 다시 재기 — 보이는 내용 테두리·말풍선 높이·창 크기가 바뀌었거나 본문이 넘치면 다시 맞춘다
  LP.wkSig = function (B, el) { return [B ? [B.x0, B.y0, B.x1, B.y1].map(v => Math.round(v / 3)).join() : '-', el.offsetHeight, global.innerWidth, global.innerHeight].join('|'); };
  LP.wkTick = function (force) {
    const paper = doc.getElementById('kt2-paper'); if (!this.walk || !paper || !this.box) return; if (global.KT2_LEARN_ACT && global.KT2_LEARN_ACT.isOpen && global.KT2_LEARN_ACT.isOpen()) return;
    const o = over(paper), same = !this._wkDirty && this.wkSig(this.wkBox(paper), this.box.el) === this._wkSig && o[0] <= 2 && o[1] <= 2;
    if (same) this._wkSpin = 0; else if (force || (this._wkSpin = (this._wkSpin || 0) + 1) < 8) return this.wkFrame(); // 어떤 까닭으로 재는 값이 계속 흔들려도 화면이 끝없이 떨리지 않게 여덟 번에서 멈춘다
    if (force) this.wkFrame();
  };
  LP.wkReframe = function () { const self = this; this.wkFrame(); clearTimeout(this._rf1); clearTimeout(this._rf2); this._rf1 = setTimeout(() => self.wkFrame(), 480); this._rf2 = setTimeout(() => self.wkFrame(), 1000); }; // 등장 움직임이 끝난 뒤 한 번 더

  // ── 그릴 때마다: 장이 바뀌었으면 걸음을 시작하고, 테·바꾼 물음·잠금은 다시 입힌다 ─────────────────────────────────────────────
  const paint0 = LP.paint;
  LP.paint = function (dir, quiet) {
    paint0.call(this, dir, quiet); if (!this.walk) return;
    const s = this.cur(); if (!s) return; const k = this.wkKey(s);
    { const pg = doc.getElementById('wk-pg'); if (pg) pg.textContent = (this.idx + 1) + ' / ' + this.slides.length; }
    if (k !== this._wkKey) { this._wkKey = k; this._wkJump = true; this.wkEnter(s, k); }
    this.wkDecor(s, k);
    { const top = doc.getElementById('wk-top'), paper = doc.getElementById('kt2-paper'), tt = paper && paper.querySelector('.kt2-title'); if (top) top.innerHTML = tt ? '<b>' + esc(s.stage || '') + '</b>' + esc(tt.textContent) : ''; }
  };
  LP.wkEnter = function (s, k) {
    clearTimeout(this._stallT); this._wkLock = false; this._wkSpin = 0; this._hint = null; const w = this.walk, S = this.wkS(k), box = this.box;
    const pk = this.wkProb(s); box.buttons(''); S.asked = false; // 앞 장에서 띄운 보기가 따라오지 않게
    if (pk) { const p = w.problems[pk], st = this.ls(pk); S.sub = null;
      if (st.done) return box.show(p.done); if (st.gaveUp) return box.show(solParts(p.solution).pop());
      if (p.kind === 'self') { if (st.shown) return box.show(p.done), box.buttons(''); if (S.rung < p.ladder.length) this.wkLock(true); }
      this._wkSpin = 0; return box.play(this.wkHold([p.intro]).concat(S.q || p.q), () => this.wkMain(p, S)); }
    const sl = w.slides && w.slides[s.id];
    if (!sl || sl.keep || !sl.beats) return box.show(this.idx === 0 ? this.wkTxt.start : s.block === 'self_assessment' ? this.wkTxt.judge : this.wkTxt.keep), box.buttons('');
    if (S.done) { const b = sl.beats[sl.beats.length - 1]; box.show(b.ask ? b.ask.right : b.say); box.buttons(''); return this.wkAgain(s); }
    S.bi = s.block === 'offline_activity' ? Math.max(-1, S.bi - 1) : -1; this.wkBeat(s, sl, S); // 활동 장은 앞 장을 보고 와도 하던 말부터 이어진다
  };
  // 설명 장의 다음 걸음
  LP.wkBeat = function (s, sl, S) {
    S.bi++; const b = sl.beats[S.bi]; if (!b) { S.done = true; return false; }
    S.asked = !!b.ask; this.wkDecor(s, this.wkKey(s));
    this.box.play([{ t: b.say, count: b.count, hi: b.hi, seq: b.seq }], () => { if (b.ask) { this.wkChoices(b.ask.choices); this.wkArm(); } else { if (S.bi === sl.beats.length - 1) { S.done = true; this.wkDecor(s, this.wkKey(s)); } this.wkAgain(s); } this.paintBar(); });
    this.paintBar(); return true;
  };
  // 활동 장: 할 일이 한마디씩 지나가 버리므로, 언제든 앞의 말로 한 걸음 되돌아가고 다 듣고 나면 처음부터 다시 들을 수 있다(공책에 하면서 되돌아보는 길)
  LP.wkAgain = function (s) { if (s.block !== 'offline_activity') return; const S = this.wkS(this.wkKey(s)), b = (a, t) => '<button class="wk-help" data-wk="' + a + '">' + esc(t) + '</button>'; this.box.buttons((S.bi > 0 ? b('back', this.wkTxt.back) : '') + (S.done && S.bi > 1 ? b('again', this.wkTxt.again) : '')); };
  // 짚는 테두리 — 화면 끝에서 잘리지 않게. 장이 들어오는 움직임이 끝난 뒤에도 한 번 더 잰다
  LP.wkRing = function (paper, el) {
    paper.querySelectorAll('.wk-pt').forEach(e => e.classList.remove('wk-pt', 'wk-in', 'wk-cut', 'wk-wide'));
    const z = (this.scale || 1) * (el.currentCSSZoom || 1), pic = el.matches('.fig-card') && el.querySelector('.fig-emo,.fig-ico'), out = r => Math.max(-r.left, r.right - innerWidth);
    if (pic && el.offsetWidth && out(el.getBoundingClientRect()) + 4 * z > 0) { pic.classList.add('wk-pt', 'wk-in'); return; } // 카드 상자가 화면보다 넓으면 그림에 두른다
    el.classList.add('wk-pt'); // 글줄은 테두리를 두르면 글 길이로 좁아진다 — 두른 다음에 잰다
    const bd = paper.querySelector('.kt2-body'), R = bd && bd.getBoundingClientRect(), r = el.getBoundingClientRect(), g = 14 * z, cut = out(r) + 6 * z; if (!R || el === bd) return;
    if (cut > 14 * z) { el.classList.add('wk-wide'); return; } // 그림이 화면보다 넓으면 테두리를 감춘다(안쪽으로 들이면 글자를 가로지른다)
    el.classList.toggle('wk-in', r.left - Math.max(R.left, 0) < g || Math.min(R.right, innerWidth) - r.right < g);
    if (cut > 0) { el.classList.add('wk-cut'); el.style.setProperty('--wk-o', -(cut / z).toFixed(1) + 'px'); }
  };
  LP.wkHint = (h, ch, no) => no.length > 1 && ch.length - no.length === 1 ? { t: BASE.left } : Object.assign({}, h, { t: h.say }); // 두 번째부터는 같은 도움말을 되풀이하지 않는다
  // 물음이 도움말 · 앞말 자리를 덮으므로, 셈하다가 고개를 들어도 다시 들을 수 있게 붙잡아 둔다(「앞의 말」)
  LP.wkHold = function (lines) { this._hint = (lines || []).filter(Boolean).map(x => Object.assign({ keep: 1 }, typeof x === 'string' ? { t: x } : x)); if (!this._hint.length) this._hint = null; return this._hint || []; };
  LP.wkHintBtn = function () { return this._hint ? '<button class="wk-help wk-hint" data-wk="hint">' + esc(this.wkTxt.back) + '</button>' : ''; };
  LP.wkChoices = function (ch, no) { this.box.buttons(ch.map((c, i) => '<button class="wk-ch' + (no && no.indexOf(i) >= 0 ? ' off" disabled' : '"') + ' data-wk="ch" data-i="' + i + '">' + mixH(esc(c)) + '</button>').join('') + this.wkHintBtn()); };
  LP.wkMain = function (p, S) { // 본 물음을 받는 상태 — 도움 단추와 멈춤 지켜보기
    S.sub = null; const st = this.ls(this._wkKey), T = this.wkTxt; if (st.done || st.gaveUp || st.shown) { this.wkLock(false); return this.box.buttons(''); }
    if (p.kind === 'self' && S.rung >= p.ladder.length) { this.wkLock(false); return this.box.buttons(''); } // 생각하는 물음을 다 거쳤다 — 「정답 보기」가 열린다
    this.wkLock(p.kind === 'self');
    this.box.buttons('<button class="wk-help' + (p.kind === 'self' || this.wkLeft(p, S) ? '' : ' wk-solve') + '" data-wk="help">' + esc(p.kind === 'self' ? T.think : this.wkLeft(p, S) ? T.help : T.solve) + '</button>' + (p.kind === 'self' ? '<button class="wk-help" data-wk="did">' + esc(T.did) + '</button>' : '') + this.wkHintBtn()); this.wkArm();
  };
  LP.wkLeft = function (p, S) { return !!this.wkRung(p, Object.assign({}, S, { ord: S.ord && S.ord.slice() })); }; // 아직 물어볼 단이 남았나 — 다 물었으면 단추 말이 「힌트」가 아니라 「풀이」다(누르면 답이 나오므로)
  LP.wkArm = function () { clearTimeout(this._stallT); const self = this, k = this._wkKey; this._stallT = setTimeout(() => { const s = self.cur(); if (s && self.wkKey(s) === k) self.wkStall(); }, STALL_MS); };
  // 멈춤: 처음에는 먼저 말을 건다, 계속 멈추면 사다리의 다음 단
  LP.wkStall = function () {
    const s = this.cur(), pk = s && this.wkProb(s); if (!pk) { // 설명 장의 되묻기에서 멈추면 도움말을 한 번 먼저 들려준다
      const sl = s && this.walk.slides && this.walk.slides[s.id], S = s && this.wkS(this.wkKey(s)), b = sl && sl.beats && S.asked && sl.beats[S.bi]; if (!b || !b.ask || S.told === b || this.box.busy) return; S.told = b; const no = S.no && S.no.of === b ? S.no.i : null; return this.box.play(this.wkHold([Object.assign({}, b.ask.help, { t: b.ask.help.say })]).concat(b.say), () => this.wkChoices(b.ask.choices, no)); }
    const S = this.wkS(pk), st = this.ls(pk), p = this.walk.problems[pk]; if (S.sub || st.done || st.gaveUp || st.shown || this.box.busy) return;
    if (S.stalled && p.kind === 'self') return; // 공책에 쓰거나 소리 내어 말하는 중 — 할 일이 화면에서 사라지지 않게 그대로 둔다(도움은 단추로)
    if (S.stalled) { if (S.rung < p.ladder.length) this.wkHelp('stall'); return; } // 풀이까지 저절로 열지는 않는다
    S.stalled = true; if (p.kind === 'self' && S.rung >= p.ladder.length) return; this.box.play([p.kind !== 'self' ? (this.wkLeft(p, S) ? this.wkTxt.stall : this.wkTxt.stallSolve) : /(읽어|써|적어|말해) (볼까요|봐요|보세요)|쓸까요/.test(p.q || '') ? this.wkTxt.stallSelf : this.wkTxt.stallHow, S.q || p.q], () => this.wkMain(p, S));
  };
  LP.wkTouch = function () { if (this.walk && this._stallT) { const s = this.cur(); if (s && this.wkProb(s) && !this.wkS(this._wkKey).sub) this.wkArm(); } };
  LP.wkLock = function (on) { this._wkLock = !!on; const lw = doc.querySelector('#kt2-paper .lw'); if (lw) lw.classList.toggle('wk-wait', !!on); this.wkSubPoint(); };
  // 작은 물음이 보기·카드 하나를 짚을 때 — 쉬는 답 칸 가운데 그것만 또렷하게
  LP.wkSubPoint = function () { const paper = doc.getElementById('kt2-paper'); if (!paper) return; const s = this.cur(), S = s && this.wkS(this.wkKey(s)), pt = S && S.sub && S.sub.point; paper.querySelectorAll('.lw .wk-sp').forEach(e => e.classList.remove('wk-sp')); const lw = paper.querySelector('.lw'); let on = false;
    if (S && S.sub !== undefined && this.wkProb(s)) paper.querySelectorAll('.wk-pt').forEach(e => e.classList.remove('wk-pt', 'wk-in'));
    if (pt) { const el = target(paper, pt.at); if (el) { el.classList.add('wk-pt'); if (lw && lw.contains(el)) { el.classList.add('wk-sp'); on = true; } } } if (lw) lw.classList.toggle('wk-one', on); };

  const HOLD_TEXT = '.kt2-body .cv2-lead,.kt2-body .center-text,.kt2-body .context-text,.kt2-body .rw2-sc,.kt2-body .rw2-ct';
  const SOFT = '.qv2-its,.points,.cq-grid,.ob2-list,.sym-cards,.fig-cards'; // 짚기 전에도 가리지 않는 것(가리면 화면이 비거나 한 장만 덩그러니 남는다)
  // 짚을 수 있는 곳 — 어느 그림이든 되는 셋(그림 전체 · row · panel)과 장 종류마다 늘 있는 틀. 대본은 여기 있는 이름만 쓴다(게이트가 막는다)
  const AT = { row: '.kt2-body .eqt-row,.kt2-body .so-lrow:not(.head)', panel: '.kt2-body .fig-panel', flow: '.kt2-body > .arrow-flow .af', item: '.kt2-body > .points > *,.kt2-body .rv2-it,.kt2-body .rw2-row > *,.kt2-body .sym-cards > *,.kt2-body .offline .steps li,.kt2-body .fig-cards > :not(.fig-chain-ar),.kt2-body .cq-grid > *,.kt2-body .ob2-list > li,.kt2-body .qv2-its > li',
    opt: '.lw .lopt', left: '.lw .lm-it.l', rightcard: '.lw .lm-it.r', card: '.lw .ls-chip,.lw .ca-tray .ca-chip', bin: '.lw .ls-bin', slot: '.lw .lo-slot', box: '.lw .lw-in' };
  const AT1 = { right: '.kt2-body .mv2-r', wrong: '.kt2-body .mv2-w', lead: '.kt2-body .cv2-lead', q: '.kt2-body .big-q', ctx: '.kt2-body .context-text,.kt2-body .rw2-ct,.kt2-body .scenario', scene: '.kt2-body .mo2-talk,.kt2-body .rw2-row' };
  function target(paper, at) { if (!at) return paper.querySelector('.kt2-body .fig'); const m = /^([a-z]+):(\d+)$/.exec(at); if (m) { if (!AT[m[1]]) return null; const all = [].slice.call(paper.querySelectorAll(AT[m[1]])); if (m[1] === 'card') return all.find(e => e.getAttribute('data-i') === m[2]) || null; return all[+m[2]] || null; } return AT1[at] ? paper.querySelector(AT1[at]) : null; }
  // 밝히기 — 화면 글에서 그 낱말을 찾아 하나씩 밝힌다(글은 그대로, 바탕만)
  LP.wkLight = function (words) {
    const paper = doc.getElementById('kt2-paper'); if (!paper) return; this._wkHi = words && words.length ? words : null;
    paper.querySelectorAll('.wk-w').forEach(e => { const p = e.parentNode; while (e.firstChild) p.insertBefore(e.firstChild, e); p.removeChild(e); p.normalize(); });
    if (!this._wkHi) return; // 같은 낱말을 또 적으면 다음 자리를 밝힌다
    this._wkHi.forEach(w => { const key = String(w); const tw = doc.createTreeWalker(paper.querySelector('.kt2-body') || paper, 4); let t;
      while ((t = tw.nextNode())) { const pe = t.parentElement; if (!pe || pe.closest('svg') || pe.closest('.wk-hide,.wk-hidep')) continue; const i = t.nodeValue.indexOf(key); if (i < 0) continue; if (pe.closest('.wk-w')) continue; const r = t.splitText(i); r.splitText(key.length); const m = doc.createElement('span'); m.className = 'wk-w'; r.parentNode.insertBefore(m, r); m.appendChild(r); return; } });
  };
  // 가리키기 · 어긋난 큰 물음 바꾸기 · 작은 물음 동안 답 칸 잠그기
  LP.wkDecor = function (s, k) {
    const paper = doc.getElementById('kt2-paper'); if (!paper) return; const w = this.walk;
    paper.querySelectorAll('.wk-pt').forEach(e => e.classList.remove('wk-pt', 'wk-in'));
    const sl = w.slides && w.slides[s.id], S = this.wkS(k);
    if (sl && sl.beats) {
      // 아직 말하지 않은 것은 가려 둔다 — 가리킬 줄·칸은 그 걸음에서, 답을 알려 주는 글은 걸음이 끝난 뒤에 나타난다
      const hasAsk = sl.beats.some(b => b.ask);
      if (hasAsk) paper.querySelectorAll(HOLD_TEXT).forEach(e => { e.classList.add('wk-tg'); const lit = sl.beats.some((b, i) => i <= S.bi && b.hi && b.hi.words.some(q => e.textContent.indexOf(q) >= 0)); e.classList.toggle('wk-hide', !S.done && !lit); }); // 밝힐 말이 든 글은 그 걸음부터 보인다
      sl.beats.forEach((b, i) => { const el = b.point && target(paper, b.point.at); if (!el || !b.point.at) return;
        el.classList.add('wk-tg'); if (el.closest(SOFT)) return; if (b.point.at === 'panel:0' && paper.querySelectorAll(AT.panel).length > 1) return; if (!sl.beats.slice(0, i).some(x => x.point && x.point.at === b.point.at)) el.classList.toggle('wk-hide', !S.done && S.bi < i); // 두 번 짚는 곳은 처음 짚을 때 나타난다
        if (b.ask) el.querySelectorAll('.hi,strong').forEach(h => h.classList.toggle('wk-mask', !S.done && (S.bi < i || (S.bi === i && S.asked)))); });
      // 정리 장은 줄을 다 보여 주되, 굵은 말은 그 줄을 짚거나 밝힌 뒤(되묻기면 맞힌 뒤)에 드러난다. 위의 흐름 띠는 끝에
      const its = [].slice.call(paper.querySelectorAll('.kt2-body > .points > *')); if (its.length && hasAsk) {
        its.forEach((el, n) => { const open = S.done || sl.beats.some((b, i) => (b.point && b.point.at === 'item:' + n && (S.bi > i || (S.bi === i && !(b.ask && S.asked)))) || (S.bi >= i && b.hi && b.hi.words.some(q => el.textContent.indexOf(q) >= 0))); el.querySelectorAll('.hi,strong').forEach(h => h.classList.toggle('wk-mask', !open)); });
        if (!sl.beats.some(b => b.point && /^flow/.test(b.point.at || ''))) paper.querySelectorAll('.kt2-body > .arrow-flow').forEach(e => { e.classList.add('wk-tg'); e.classList.toggle('wk-hide', !S.done); }); }
      paper.querySelectorAll('.kt2-body .fig-panel').forEach(pn => { const rows = pn.querySelectorAll('.eqt-row'); if (!rows.length) return; pn.classList.add('wk-tg'); pn.classList.toggle('wk-hidep', [].every.call(rows, r => r.classList.contains('wk-hide'))); }); // 줄이 다 가려진 빈 판은 같이 숨긴다
      const cur = sl.beats[S.bi]; if (cur && cur.point) { let el = target(paper, cur.point.at); if (el && el.matches('.rw2-row') && el.querySelector('.rw2-sc.wk-hide')) el = el.querySelector('.rw2-ic') || el; /* 옆 글이 아직 숨어 있으면 보이는 그림만 — 빈 자리까지 두른 테두리가 화면 밖으로 나갔다 */ if (el) { const ring = () => this.wkRing(paper, el), bi = S.bi, id = s.id; ring(); setTimeout(() => { const c = this.cur(); if (c && c.id === id && S.bi === bi && doc.contains(el)) ring(); }, 700); } } // 본문 끝에 붙은 것은 테두리가 잘리지 않게 안쪽으로
    }
    paper.querySelectorAll('.lw-note').forEach(e => { const tw = doc.createTreeWalker(e, 4); let t; while ((t = tw.nextNode())) if (/힌트:\s*/.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/힌트:\s*/, ''); }); // 「풀이: 힌트: …」
    paper.classList.toggle('wk-prob', !!this.wkProb(s));
    const pk = this.wkProb(s); if (pk) { const p = w.problems[pk]; if (p.srcIssue) { const bq = paper.querySelector(pk.indexOf('|') > 0 ? '.lv2-q,.big-q' : '.big-q'); if (bq) bq.textContent = p.q; }
      const st = this.ls(pk), lw = paper.querySelector('.lw'); if (lw) { lw.classList.toggle('wk-wait', !!this._wkLock && !st.done && !st.gaveUp && !st.shown); const m = lw.querySelector('.lw-msg'); if (m) m.parentNode.style.display = 'none'; }
      // 「여러 답이 가능해요 — 여러 답 (예: …)」 겹말은 한 번만, 읽기 · 쓰기 · 말하기의 알림은 단추 이름 그대로
      const la = paper.querySelector('.lv-a.open'); if (la && /여러 답이 가능해요 — 여러 답 \(예: [\s\S]*\)$/.test(la.textContent)) la.textContent = la.textContent.replace(/여러 답 \(예: ([\s\S]*)\)$/, '예: $1');
      const KO = ['읽기', '쓰기', '말하기'], kp = pk.split('|'), tip = paper.querySelector('.lw-tip.sm'); if (tip && KO.indexOf(kp[1]) >= 0) { const r = KO.filter(k => k !== kp[1] && w.problems[kp[0] + '|' + k] && !(this.wkLog[kp[0] + '|' + k] || {}).shown); tip.textContent = r.length ? '「' + r.join('」, 「') + '」도 눌러서 해 봐요!' : '읽기, 쓰기, 말하기를 다 해 봤어요!'; } }
    if (pk) this.wkSubPoint(); if (this._wkHi) this.wkLight(this._wkHi);
    this.wkReframe();
  };

  // ── 넘기기: 걸음이 남았으면 장을 넘기지 않고 다음 걸음으로 ─────────────────────────────────────────────
  const next0 = LP.next, locked0 = LP.locked;
  LP.next = function () {
    if (!this.walk) return next0.call(this);
    const s = this.cur(), k = this.wkKey(s), S = this.wkS(k), sl = this.walk.slides && this.walk.slides[s.id];
    if (this.box.busy) { this.box.skip(); return; }
    if (sl && sl.beats && !S.done) { if (S.asked) { this.toast(this.wkTxt.askFirst); const c = this.box.ctl; c.classList.remove('nudge'); void c.offsetWidth; c.classList.add('nudge'); return; } if (this.wkBeat(s, sl, S)) return; }
    return next0.call(this);
  };
  LP.locked = function () { const r = locked0.call(this); if (!this.walk || r) return r; const s = this.cur(); if (!s) return r; const S = this.wkS(this.wkKey(s)); return !!S.asked; };

  // ── 말풍선 단추 ─────────────────────────────────────────────
  LP.wkAct = function (b) {
    const a = b.getAttribute('data-wk'), s = this.cur(), k = this.wkKey(s), S = this.wkS(k), box = this.box;
    if (a === 'help') return this.wkHelp('button');
    if (a === 'did') { S.rung = this.walk.problems[k].ladder.length; this.wkLock(false); const sb = doc.querySelector('#kt2-paper [data-lact="show"]'); return sb ? this.lact(sb) : this.wkMain(this.walk.problems[k], S); } // 이미 해 본 아이는 곧바로 정답과 견준다
    if (a === 'again' || a === 'back') { const sl = this.walk.slides[s.id]; S.done = false; S.bi = a === 'back' ? Math.max(-1, S.bi - 2) : -1; box.buttons(''); return this.wkBeat(s, sl, S); }
    if (a === 'hint') { const h = this._hint || [], pp = this.wkProb(s), sub = pp && S.sub, bk = !pp && ((this.walk.slides[s.id] || {}).beats || [])[S.bi], ask = sub || (bk && bk.ask), no = S.no && S.no.of === (sub || bk) ? S.no.i : null; return box.play(h.concat(sub ? sub.q : bk ? bk.say : this.wkQ(this.walk.problems[pp], S)), () => ask ? this.wkChoices(ask.choices, no) : this.wkMain(this.walk.problems[pp], S)); }
    if (a !== 'ch') return; const i = +b.getAttribute('data-i');
    const pk = this.wkProb(s);
    if (pk && S.sub) { // 사다리의 작은 물음
      const p = this.walk.problems[pk], r = S.sub; const ok = String(r.choices[i]) === String(r.answer); if (ok) this.wkHold([S.why, r.right.say]);
      if (ok && p.kind === 'self') { this.pop && this.pop(); S.rung++; S.sub = null; const nx = p.ladder[S.rung]; this.wkSubPoint(); if (nx) return box.play([r.right.say], () => this.wkHelp('chain'), true); S.q = this.wkOpenQ(p, r.right); return box.play([r.right.say, S.q], () => this.wkMain(p, S)); }
      if (ok) { this.pop && this.pop(); S.rung++; const R = r.right; if (R.newQ) S.q = R.newQ; const back = (R.lead ? R.lead + ' ' : '') + this.wkQ(p, S, !!R.lead);
        return box.play([R.say, back], () => this.wkMain(p, S)); }
      b.classList.add('no'); this.tone && this.tone(200, 0.18, 0.05, 'square'); r.miss = (r.miss || 0) + 1; this.wkNote(k).subMiss++;
      const no = (S.no = S.no && S.no.of === r ? S.no : { of: r, i: [] }).i; no.push(i); // 이미 눌러 본 보기는 흐려진다
      { this.wkHold([S.why, r.pre, Object.assign({}, r.help, { t: r.help.say })]); return box.play([Object.assign({ keep: 1 }, this.wkHint(r.help, r.choices, no)), r.q], () => this.wkChoices(r.choices, no)); }
    }
    const sl = this.walk.slides[s.id], bt = sl && sl.beats && sl.beats[S.bi]; if (!bt || !bt.ask) return;
    if (String(bt.ask.choices[i]) === String(bt.ask.answer)) { this._hint = null; this.pop && this.pop(); S.asked = false; if (S.bi === sl.beats.length - 1) S.done = true; this.wkDecor(s, k); box.play([bt.ask.right], () => { this.wkAgain(s); this.paintBar(); }); this.paintBar(); }
    else { b.classList.add('no'); this.tone && this.tone(200, 0.18, 0.05, 'square'); const no = (S.no = S.no && S.no.of === bt ? S.no : { of: bt, i: [] }).i; no.push(i); this.wkHold([Object.assign({}, bt.ask.help, { t: bt.ask.help.say })]); box.play([Object.assign({ keep: 1 }, this.wkHint(bt.ask.help, bt.ask.choices, no)), bt.say], () => { this.wkChoices(bt.ask.choices, no); this.wkArm(); }); }
  };
  LP.wkQ = function (p, S, low) { const q = S.q || p.q; return low ? q.replace(/^(그러면|그럼|이제|이번에는|자,?)\s+/, '') : q; }; // low = 앞에 「그럼」 같은 잇는 말이 붙음 → 겹치지 않게 뗀다
  LP.wkNote = function (k) { return this.wkLog[k] || (this.wkLog[k] = { tries: 0, rungs: 0, subMiss: 0, sol: false, ok: false, wrong: [] }); };

  // 이번에 틀린 곳을 묻는 단을 먼저 꺼낸다. 이미 맞게 한 것만 묻는 단은 건너뛴다(고르기 여럿 · 짝 · 나눠 담기 · 차례 · 수 여럿)
  LP.wkRung = function (p, S) {
    const O = S.ord || (S.ord = p.ladder.map((_, i) => i)), D = S.last;
    if (S.frac) { const j = O.findIndex((x, i) => i >= S.rung && !S.frac.test(p.ladder[x].label)); if (j > S.rung && S.frac.test(p.ladder[O[S.rung]].label)) S.rung = j; } // 분수 — 맞게 쓴 쪽(분모 · 분자)을 묻는 단은 건너뛴다
    if (!D || p.kind === 'self') return p.ladder[O[S.rung]];
    const hit = (r) => { const m = /^(?:opt|left|card|slot|box):(\d+)$/.exec((r.type === 'ask' && r.point && r.point.at) || ''); return !m ? null : D.indexOf(+m[1]) >= 0; };
    for (let i = S.rung; i < O.length; i++) if (hit(p.ladder[O[i]])) { O.splice(S.rung, 0, O.splice(i, 1)[0]); return p.ladder[O[S.rung]]; }
    if (S.asks || O.slice(S.rung).some(x => hit(p.ladder[x]) === null)) while (S.rung < O.length && hit(p.ladder[O[S.rung]]) === false) S.rung++; // 남은 것이 다 상관없고 아직 하나도 안 물었으면 그냥 차례대로
    return p.ladder[O[S.rung]];
  };
  // 사다리 한 단 — 단추를 눌렀거나 두 번 틀렸을 때
  LP.wkHelp = function (by) {
    const s = this.cur(), pk = this.wkProb(s); if (!pk) return; const p = this.walk.problems[pk], S = this.wkS(pk), st = this.ls(pk), box = this.box;
    if (st.done || st.gaveUp || st.shown || S.sub) return; clearTimeout(this._stallT);
    const r = this.wkRung(p, S); const N = this.wkNote(pk);
    if (!r) return p.kind === 'self' ? undefined : this.wkSolve(p, pk);
    N.rungs = Math.max(N.rungs, p.ladder.indexOf(r) + 1);
    S.asks = (S.asks || 0) + 1; if (r.type === 'ask') { S.sub = r; this.wkLock(true); this.wkHold([S.why, r.pre]); return box.play([r.pre && Object.assign({ keep: 1 }, typeof r.pre === 'string' ? { t: r.pre } : r.pre), r.q], () => this.wkChoices(r.choices)); } // 틀린 까닭을 짚어 준 말은 작은 물음이 열린 뒤에도 「앞의 말」로 다시 듣는다
    this._hint = null;
    S.rung++; if (r.point) { S.sub = r; this.wkSubPoint(); S.sub = null; }
    if (p.kind === 'self') { if (p.ladder[S.rung]) return box.play([Object.assign({}, r, { t: r.say })], () => this.wkHelp('chain'), true); S.q = p.open || this.wkOpen(p); return box.play([Object.assign({}, r, { t: r.say }), S.q], () => this.wkMain(p, S)); }
    return box.play([Object.assign({}, r, { t: r.say }), (r.lead ? r.lead + ' ' : '') + this.wkQ(p, S, !!r.lead)], () => this.wkMain(p, S));
  };
  // 풀이를 한 문장씩 — 「」 안에 문장이 둘이면 끊긴 자리에 따옴표를 채워 줄마다 온전하게 보인다(소리 목록 voice_list.js 도 이것을 그대로 쓴다)
  const solParts = (t) => { let open = false; return String(t).split(/(?<=[.?!])\s+/).map(x => { const y = (open ? '「' : '') + x; open = y.lastIndexOf('「') > y.lastIndexOf('」'); return open ? y + '」' : y; }); };
  // 읽기 · 쓰기 · 말하기 가운데 아직 안 한 것이 있으면 그리로 이끈다(기본 · 도전 · 심화는 골라 하는 것이라 이끌지 않는다)
  LP.wkNextTab = function (pk) { const KO = ['읽기', '쓰기', '말하기'], q = pk.split('|'); if (KO.indexOf(q[1]) < 0) return []; const n = KO.find(k => k !== q[1] && this.walk.problems[q[0] + '|' + k] && !(this.wkLog[q[0] + '|' + k] || {}).shown); return n ? ['이제 「' + n + '」를 눌러서 해 봐요.'] : []; };
  // 풀이까지 — 답을 알려 주고 원래 화면의 「정답」 자리를 연다(점수는 원래 규칙대로 0)
  LP.wkSolve = function (p, pk) {
    const st = this.ls(pk), N = this.wkNote(pk), self = this; if (st.done || st.gaveUp) return; N.sol = true; this.wkLock(true); clearTimeout(this._stallT);
    const parts = solParts(p.solution);
    this.box.play([this.wkTxt.together].concat(parts), () => { self.wkLock(false); const b = doc.createElement('button'); b.setAttribute('data-lact', 'giveup'); self._wkSolving = true; lact0.call(self, b); self._wkSolving = false; self.box.buttons(''); self.wkSave(); });
  };

  // ── 답을 냈을 때: 맞으면 마무리 말, 틀리면 그 답에 맞는 말 → 물음을 다시 ─────────────────────────────────────────────
  // 답과 정답을 견주어 어디가 어긋났는지 — 꼴마다 규칙이 보는 것
  function diff(L, ans) {
    const a = Array.isArray(ans) ? ans : [ans], num = (x) => Number(String(x == null ? '' : x).replace(/[\s,]/g, '')), D = { n: 0, bad: [] };
    if (L.kind === 'multi') { const want = L.options.map((o, i) => o.correct ? i : -1).filter(i => i >= 0); D.miss = want.filter(i => a.indexOf(i) < 0); D.extra = a.filter(i => want.indexOf(i) < 0); D.n = D.miss.length + D.extra.length; }
    else if (L.kind === 'match' || L.kind === 'sort' || L.kind === 'order') { D.bad = L.key.map((v, i) => a[i] !== v ? i : -1).filter(i => i >= 0); D.n = D.bad.length; D.ans = a; }
    else if (L.kind === 'nums') { D.bad = L.parts.map((p, i) => num(a[i]) !== p.v ? i : -1).filter(i => i >= 0); D.n = D.bad.length; const i = D.bad[0] || 0; D.v = num(a[i]); D.tgt = L.parts[i] && L.parts[i].v; }
    else if (L.kind === 'frac') { const f = (x) => { const m = String(x).replace(/\s/g, '').match(/^(\d+)\/(\d+)$/); return m ? [+m[1], +m[2]] : [NaN, NaN]; }, g = f(a[0]), w = f(L.answer); D.top = g[0] !== w[0] && g[1] === w[1]; D.bottom = g[0] === w[0] && g[1] !== w[1]; D.swap = g[0] === w[1] && g[1] === w[0]; D.form = isNaN(g[0]); D.v = String(a[0]).replace(/\s/g, ''); D.n = 1; }
    else if (L.kind === 'num') { D.v = num(a[0]); D.tgt = Number(L.answer); D.n = 1; } return D;
  }
  function ruleHit(when, L, ans, rung) {
    if (when.afterStep !== undefined && rung < when.afterStep) return false; if (when.any) return true;
    const D = diff(L, ans), a = Array.isArray(ans) ? ans : [ans];
    if (when.opt !== undefined) return L.kind === 'multi' ? D.extra.indexOf(when.opt) >= 0 : a[0] === when.opt; // 고른 보기
    if (when.missing) return !!D.miss && D.miss.length > 0 && !D.extra.length; if (when.extra) return !!D.extra && D.extra.length > 0 && !D.miss.length; if (when.both) return !!D.extra && D.extra.length > 0 && D.miss.length > 0; // 모두 고르기
    if (when.pair !== undefined) return D.bad.indexOf(when.pair) >= 0 && (when.to === undefined || D.ans[when.pair] === when.to); // 짝 잇기 — 왼쪽 몇째
    if (when.item !== undefined) return D.bad.indexOf(when.item) >= 0; if (when.at !== undefined) return D.bad[0] === when.at; // 나눠 담기 카드 · 차례의 처음 어긋난 자리
    if (when.top) return !!D.top; if (when.bottom) return !!D.bottom; if (when.swap) return !!D.swap; if (when.form) return !!D.form; // 분수
    if (when.part !== undefined && D.bad[0] !== when.part) return false; // 수 여러 개 — 처음 어긋난 칸
    if (when.near !== undefined) return isFinite(D.v) && D.v !== D.tgt && Math.abs(D.v - D.tgt) <= when.near;
    if (when.in) return when.in.map(String).indexOf(String(D.v)) >= 0; return when.part !== undefined;
  }
  // 방금 낸 수가 바로 열릴 단의 답이면 그 단은 이미 아는 것 — 다음 단부터 묻는다(「1은 아니에요」 해 놓고 답이 1인 것을 묻지 않게)
  function knew(p, r, v) {
    const n = (i) => { const x = p.ladder[i], m = x && x.type === 'ask' && /^(\d+(?:\.\d+)?)\s*[^\d\s]{0,4}$/.exec(String(x.answer)); return m ? +m[1] : NaN; };
    return isFinite(v) && n(r) === v && r + 1 < p.ladder.length && n(r + 1) !== v ? r + 1 : r;
  }
  // 선생님 기록에 남길 「낸 답」
  function said(L, ans) { const a = Array.isArray(ans) ? ans : [ans], D = diff(L, ans); if (L.kind === 'pick' || L.kind === 'multi') return '보기 ' + a.map(i => i + 1).join('·'); if (L.kind === 'match' || L.kind === 'sort' || L.kind === 'order') return D.n + '곳 다름'; return a.join(' · '); }
  // 답 칸에 「100만 명」 「7cm」처럼 단위까지 썼거나, 단위가 「만 명」인데 0까지 다 쓴 맞은 답인가 — 칸마다 본다
  // 쉼표를 소수점처럼 찍은 답(3,14 · 62,8) — 바닥은 쉼표를 지우고 읽어 62,8 을 628 로 본다. 세 자리씩 끊은 쉼표(2,826)는 그대로 둔다
  function commaOdd(L, ans) {
    if (!L || L.kind !== 'num' && L.kind !== 'nums') return ''; const a = Array.isArray(ans) ? ans : [ans], ps = L.kind === 'nums' ? L.parts : [{ v: Number(L.answer) }];
    for (let i = 0; i < ps.length; i++) {
      const t = String(a[i] == null ? '' : a[i]).replace(/\s/g, ''), w = Number(ps[i].v); if (!/^\d+,\d+$/.test(t) || !isFinite(w)) continue;
      if (Number(t.replace(',', '.')) === w) return '수는 맞게 구했어요. 쉼표를 소수점 「.」으로 바꾸어 써요.';
      if (!/^\d{1,3},\d{3}$/.test(t) && Number(t.replace(',', '')) === w) return '쉼표가 소수점인지 봐요. 소수점이면 「.」으로 바꾸고, 아니면 쉼표를 빼고 써요.';
    }
    return '';
  }
  function unitOnly(L, ans) {
    if (!L || L.kind !== 'num' && L.kind !== 'nums') return ''; const a = Array.isArray(ans) ? ans : [ans], ps = L.kind === 'nums' ? L.parts : [{ v: Number(L.answer) }]; let odd = 0, man = false;
    for (let i = 0; i < ps.length; i++) {
      const t = String(a[i] == null ? '' : a[i]).replace(/[\s,]/g, ''), m = /^(\d+(?:\.\d+)?)([가-힣a-zA-Z℃°㎝㎞㎏%㎠㎡㎢㎤㎥]{1,6}[²³23]?)?$/.exec(t), w = Number(ps[i].v), M = /^\s*만/.test(String(ps[i].unit || '')); if (!m || !isFinite(w)) return '';
      if (Number(m[1]) === w) { if (m[2]) { odd++; man = man || M || m[2][0] === '만'; } } else if (M && !m[2] && Number(m[1]) === w * 10000) { odd++; man = true; } else return '';
    }
    return !odd ? '' : man ? '수는 맞게 구했어요. 답 칸에는 「만」 앞의 수만 써요.' : '수는 맞게 구했어요. 답 칸에는 수만 써요.';
  }
  function after(self, s, ans, run) {
    const pk = self.wkProb(s); if (!pk || self._wkLock) { if (pk && self._wkLock) return; return run(); }
    const p = self.walk.problems[pk], st = self.ls(pk), S = self.wkS(pk), t0 = st.tries, N = self.wkNote(pk);
    { const UL = s.lv ? s.lv.levels[lvCur(s, self.state(s.id))] : s.learn, u = unitOnly(UL, ans) || commaOdd(UL, ans); if (u && !st.done) { self.box.play([u, self.wkQ(p, S)], () => self.wkMain(p, S)); return; } } // 수는 맞는데 단위까지 쓴 답 — 틀린 것으로 세지 않고 쓰는 꼴만 알려 준다
    run(); if (st.tries === t0) return; N.tries = st.tries;
    if (st.done) { N.ok = true; self._hint = null; clearTimeout(self._stallT); self.box.play([p.done], () => self.box.buttons('')); self.wkSave(); return; }
    const L = s.lv ? s.lv.levels[lvCur(s, self.state(s.id))] : s.learn;
    if (L.kind === 'multi') { const D = diff(L, ans); st.wrong = D.extra.slice(); st.sel = [].concat(ans).filter(i => D.extra.indexOf(i) < 0); self.paint(0, true); } // 바닥 화면은 무엇을 골랐든 둘째 보기를 빨갛게 칠한다 — 정말 아닌 것만 칠하고 맞게 고른 것은 남겨 둔다
    const rule = (p.wrong || []).find(r => ruleHit(r.when, L, ans, S.rung)); S.wrongs++; { const D = diff(L, ans); S.last = ['multi', 'match', 'sort', 'order', 'nums'].indexOf(L.kind) >= 0 ? (D.miss ? D.miss.concat(D.extra) : D.bad) : null; S.frac = L.kind === 'frac' ? (D.top ? /분모/ : D.bottom ? /분자/ : null) : null; } N.wrong.push(said(L, ans));
    if (rule && rule.when.from > S.rung) S.rung = Math.min(rule.when.from, p.ladder.length); // 앞 단은 이미 맞게 한 답이면 틀린 곳을 묻는 단부터 돕는다
    if (L.kind === 'num') S.rung = knew(p, S.rung, Number(ans));
    let say = rule ? rule.say.replace('{n}', diff(L, ans).n) : self.wkTxt.notyet;
    if (L.kind === 'multi' && S.asks && say === S.saidLast) { const x = p.ladder.find(r => { const m = /^opt:(\d+)$/.exec((r.point || {}).at || ''); return m && r.right && S.last.indexOf(+m[1]) >= 0; }); if (x) say = self.wkTxt.recall + ' ' + x.right.say.replace(/^맞아요[,.!]?\s*/, ''); } else S.saidLast = say; S.why = say; // 도움을 본 뒤에도 똑같이 틀리면 같은 말 대신 그 칸을 풀며 알아낸 것을 다시 들려준다
    if (S.wrongs >= 2 && S.wrongs % 2 === 0 && S.asks && !S.lastTry && !self.wkRung(p, S)) S.lastTry = true; // 도움을 다 본 뒤에는 방금 들은 말대로 한 번 더 해 볼 틈을 주고, 또 틀리면 같이 푼다
    else if (S.lastTry) return self.box.play([say], () => self.wkHelp('wrong'), true);
    else if (S.wrongs >= 2 && S.wrongs % 2 === 0) return self.box.play([say], () => self.wkHelp('wrong'), true); // 두 번 틀리면 바로 사다리
    self.box.play(self.wkHold([say]).concat(self.wkQ(p, S)), () => self.wkMain(p, S));
  }
  const answer0 = LP.answer, answerLv0 = LP.answerLv, lact0 = LP.lact;
  LP.answer = function (s, ans) { if (!this.walk || s.lv) return answer0.call(this, s, ans); const self = this; return after(this, s, ans, () => answer0.call(self, s, ans)); };
  LP.answerLv = function (s, ans) { if (!this.walk) return answerLv0.call(this, s, ans); const self = this; return after(this, s, ans, () => answerLv0.call(self, s, ans)); };
  LP.lact = function (b) {
    if (this.walk && b) { const a = b.getAttribute('data-lact'), s = this.cur(), pk = s && this.wkProb(s);
      if (pk && this._wkLock && a !== 'again') return; // 작은 물음에 답하는 동안 본 답 칸은 쉰다
      if (pk && a === 'giveup' && !this._wkSolving) return this.wkSolve(this.walk.problems[pk], pk);
      if (pk && a === 'show' && this.walk.problems[pk].kind === 'self') { const p = this.walk.problems[pk], N = this.wkNote(pk); clearTimeout(this._stallT); lact0.call(this, b); N.shown = true; this.box.play((p.solution ? solParts(p.solution) : []).concat(p.done, this.wkNextTab(pk)), () => this.box.buttons('')); return this.wkSave(); }
      if (a === 'again') { this.W = {}; this.wkLog = {}; this._wkKey = null; } }
    return lact0.call(this, b);
  };

  // ── 기록(선생님이 보는 것) · 끝 카드 ─────────────────────────────────────────────
  LP.wkAdvice = function (pk) { const p = this.walk.problems[pk], N = this.wkLog[pk]; if (!N || !p.advice) return ''; if (p.kind === 'self' && !N.rungs && !N.sol) return '생각하는 물음을 열지 않고 정답을 봄'; const i = N.sol ? p.advice.length - 1 : Math.min(N.rungs, p.advice.length - 2); return p.advice[i]; };
  // ── 목소리 — 파일이 있는 문장만 튼다(walk/voice/<단원>/<해시>.mp3). 기기의 읽어 주기 목소리는 쓰지 않는다. 파일이 없으면 글만 나온다
  const vhash = (t) => { let a = 0x811c9dc5, b = 0x1000193; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193) >>> 0; b = Math.imul(b ^ (c + i), 0x85ebca6b) >>> 0; } return ('0000000' + a.toString(16)).slice(-8) + ('0000000' + b.toString(16)).slice(-8); };
  const muted = () => { try { return global.localStorage.getItem('kt2walk:mute') === '1'; } catch (e) { return false; } };
  LP.wkHush = function () { if (this._vo) { try { this._vo.pause(); } catch (e) { } this._vo = null; } };
  LP.wkVoice = function (t) { this.wkHush(); const V = global.KT2_WALK_VO; if (!V || !V.has || muted()) return null; const h = vhash(t); if (!V.has[h]) return null; try { const a = this._vo = new global.Audio('../walk/voice/' + V.unit + '/' + h + '.mp3'); const p = a.play(); if (p && p.catch) p.catch(() => { }); return a; } catch (e) { return null; } };
  LP.wkVoiceOn = function (unit) { // 목소리 목록이 있는 단원에서만 부른다 — 「소리 끔」 단추도 그때만 생긴다
    const self = this; load('../walk/voice/' + unit + '/list.js', () => { if (!global.KT2_WALK_VO || doc.getElementById('wk-mute')) return; const b = doc.createElement('button'); b.id = 'wk-mute'; b.className = 'wk-mute'; b.type = 'button'; const show = () => { b.textContent = muted() ? '🔇 소리 켜기' : '🔊 소리 끄기'; }; show();
      b.addEventListener('click', () => { try { global.localStorage.setItem('kt2walk:mute', muted() ? '0' : '1'); } catch (e) { } if (muted()) self.wkHush(); show(); }); doc.body.appendChild(b); }); };

  // ── 서버 기록 — 꺼 둠. sql/setup_walk_trace.sql 을 실행한 뒤 TRACE 를 true 로 바꾸면 학부모 동의가 있는 정식 자리만 남긴다.
  const TRACE = false;
  LP.wkSend = function () { clearTimeout(this._trT); this._trT = setTimeout(() => this.wkSendNow().catch(() => { }), 3000); };
  LP.wkSendNow = async function () {
    if (!global.KeduTier) await new Promise(r => load('/kedu_tier.js', r)); if (typeof global.getKeduDb !== 'function' || !global.KeduTier || !global.KeduTier.resolve) return; const db = global.getKeduDb(), t = await global.KeduTier.resolve(db); if (!global.KeduTier.canSave(t) || !(t.profile && t.profile.profile_id)) return;
    const w = this.walk, rows = Object.keys(this.wkLog).filter(k => w.problems[k]).map(k => { const N = this.wkLog[k], ad = (w.problems[k].advice || [])[N.rungs] || ''; return { student_id: t.profile.profile_id, lesson: w.lesson, problem: k, tries: N.tries, rungs: N.rungs, solved: !!N.ok, saw_sol: !!N.sol, stuck: N.rungs ? ad.replace(/^한 번 더: /, '').slice(0, 120) : null, updated_at: new Date().toISOString() }; });
    if (rows.length) await db.from('walk_trace').upsert(rows, { onConflict: 'student_id,lesson,problem' });
  };
  LP.wkSave = function () { if (TRACE) this.wkSend(); try { const o = {}; for (const k in this.wkLog) o[k] = Object.assign({ advice: this.wkAdvice(k) }, this.wkLog[k]); global.localStorage.setItem('kt2walk:' + this.walk.lesson, JSON.stringify({ at: new Date().toISOString(), problems: o })); } catch (e) { } };
  const done0 = LP.doneCard;
  LP.doneCard = function () {
    let h = done0.call(this); if (!this.walk) return h; const w = this.walk; h = h.replace(/<div class="sc">.*?<\/div>/, '').replace(/<div class="sub">문제 .*?<\/div>/, ''); // 집에서 혼자 배우는 길에는 점수를 매기지 않는다
    const rows = Object.keys(w.problems).filter(k => this.wkLog[k]).map(k => { const N = this.wkLog[k]; return '<li><b>' + esc(w.problems[k].q) + '</b> ' + (N.ok ? '맞힘' : N.sol ? '풀이를 봄' : N.shown ? '생각하고 정답을 봄' : '푸는 중') + ' · 낸 답 ' + N.tries + '번' + (N.wrong.length ? '(틀린 답 ' + esc(N.wrong.join(', ')) + ')' : '') + ' · 도움 ' + N.rungs + '단<br><span>' + esc(this.wkAdvice(k)) + '</span></li>'; }).join('');
    let x = '';
    if (w.more && w.more.set) { const set = w.more.set.replace(/^.*\//, '').replace(/\.json$/, ''); x += '<a class="btn main wk-more" href="/kedu/worksheet/play.html?set=' + encodeURIComponent(set) + '&back=' + encodeURIComponent(global.location.pathname + global.location.search) + '">' + esc(w.more.label || '심화 문제 더 풀기') + '</a>'; }
    if (rows) x += '<details class="wk-rec"><summary>선생님이 보는 기록</summary><ul>' + rows + '</ul></details>';
    return x ? h.replace(/<\/div>\s*$/, x + '</div>') : h;
  };

  global.KT2_WALK_ENGINE = { find, ruleHit, diff, CNT, TIER, AT, AT1, target };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', find); else find();
})(typeof window !== 'undefined' ? window : globalThis);
