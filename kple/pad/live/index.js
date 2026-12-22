/* 반 전체 한 판 — 아이 태블릿의 들어오기 화면. /kple/pad/live/?code=ABCD (칠판의 QR)
 * 모둠 → 내 번호를 큰 단추로 고르면(누르기 두 번) 바로 그 놀이 화면으로 넘어간다. 이름을 치지 않는다 — 방 안의 이름은 「3모둠 2번」이다.
 * QR 에는 방코드와 함께 고른 놀이(game) · 모둠 수(n)가 실려 온다. 그래서 여기서는 방에 붙지 않고 바로 넘어가고, 방에는 놀이 화면의 kple-live.js 가 붙는다.
 * QR 을 못 찍어 방코드 네 글자만 넣고 들어온 때에는(놀이를 모른다) 번호를 고른 뒤 방에 잠깐 붙어 놀이를 알아 온 다음 넘어간다 — 이때 연결이 한 번 끊겼다 다시 붙는다(같은 기기 · 같은 이름이라 같은 사람).
 * 남기는 것 없음(기기에도 서버에도). */
(function () {
  var q = new URLSearchParams(location.search), $ = function (s) { return document.querySelector(s); };
  var COLORS = ['#e8523f', '#f08a24', '#f2c21b', '#4fb848', '#17a79a', '#3f8fe0', '#8a5bd6', '#e668a6'];     // pad-live.js 의 모둠 빛깔과 같다
  var BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4.5 7 12l7.5 7.5" fill="none" stroke="#3a2108" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var TARGETS = window.PAD_LIVE_TARGETS || [], MAXN = 8, MAXNUM = 6;
  var S = { code: (q.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4), game: q.get('game') || '', n: Math.max(2, Math.min(MAXN, Math.round(+q.get('n')) || MAXN)), grp: 0, num: 0, step: 'code' };
  var lobby = $('#lobby'), out = $('#out'), tab = null; out.innerHTML = BACK;
  var el = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  var targetOf = function (key) { for (var i = 0; i < TARGETS.length; i++) if (TARGETS[i].key === key) return TARGETS[i]; return null; };
  function cols(n) { var wide = innerWidth >= innerHeight; return n <= 4 ? n : wide ? Math.ceil(n / 2) : 3; }
  function grid(n) { var g = el('div', 'picks'); g.style.gridTemplateColumns = 'repeat(' + cols(n) + ', 18.5vmin)'; return g; }
  function show(step) {
    S.step = step; lobby.textContent = '';
    if (step === 'code') {
      out.href = '/kple/pad/'; out.onclick = null;
      lobby.appendChild(el('h1', '', '칠판에 적힌 방코드를 넣어요'));
      var row = el('div', 'code'), inp = el('input'), go = el('button', 'go', '들어가기');
      inp.maxLength = 4; inp.setAttribute('autocapitalize', 'characters'); inp.setAttribute('autocomplete', 'off'); inp.setAttribute('autocorrect', 'off'); inp.setAttribute('spellcheck', 'false'); inp.setAttribute('aria-label', '방코드'); inp.id = 'code'; inp.value = S.code;
      var ok = function () { return inp.value.replace(/[^A-Za-z0-9]/g, '').length === 4; };
      go.disabled = !ok(); inp.addEventListener('input', function () { go.disabled = !ok(); });
      var enter = function () { if (!ok()) return; S.code = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); S.game = ''; S.n = MAXN; show('grp'); };
      go.addEventListener('click', enter); inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') enter(); });
      row.appendChild(inp); row.appendChild(go); lobby.appendChild(row);
    } else if (step === 'grp') {
      out.href = '/kple/pad/live/'; out.onclick = function (e) { e.preventDefault(); S.code = ''; show('code'); };
      lobby.appendChild(el('h1', '', '우리 모둠을 눌러요'));
      var g = grid(S.n);
      for (var i = 1; i <= S.n; i++) (function (k) { var b = el('button', 'pick', String(k)); b.style.setProperty('--c', COLORS[(k - 1) % COLORS.length]); b.setAttribute('aria-label', k + '모둠'); b.dataset.grp = k; b.addEventListener('click', function () { S.grp = k; show('num'); }); g.appendChild(b); })(i);
      lobby.appendChild(g);
    } else if (step === 'num') {
      out.href = '#'; out.onclick = function (e) { e.preventDefault(); show('grp'); };
      var c = COLORS[(S.grp - 1) % COLORS.length], m = el('div', 'mine'); m.style.setProperty('--c', c); m.appendChild(el('i')); m.appendChild(el('span', '', S.grp + '모둠'));
      lobby.appendChild(m); lobby.appendChild(el('h1', '', '내 번호를 눌러요'));
      var g2 = grid(MAXNUM);
      for (var j = 1; j <= MAXNUM; j++) (function (k) { var b = el('button', 'pick num', String(k)); b.style.setProperty('--c', c); b.setAttribute('aria-label', k + '번'); b.dataset.num = k; b.addEventListener('click', function () { S.num = k; enterRoom(); }); g2.appendChild(b); })(j);
      lobby.appendChild(g2);
    } else if (step === 'find') {
      out.href = '#'; out.onclick = function (e) { e.preventDefault(); stop(true); show('grp'); };
      var c2 = COLORS[(S.grp - 1) % COLORS.length], m2 = el('div', 'mine'); m2.style.setProperty('--c', c2); m2.appendChild(el('i')); m2.appendChild(el('span', '', S.grp + '모둠 ' + S.num + '번'));
      lobby.appendChild(m2); lobby.appendChild(el('h1', '', '방을 찾는 중이에요'));
    } else if (step === 'lost') {
      out.href = '#'; out.onclick = function (e) { e.preventDefault(); S.code = ''; show('code'); };
      lobby.appendChild(el('h1', '', '방을 못 찾았어요')); lobby.appendChild(el('div', 'sub', '방코드 ' + S.code + ' — 칠판을 다시 봐요'));
      var again = el('button', 'go', '다시'); again.addEventListener('click', function () { S.code = ''; show('code'); }); lobby.appendChild(again);
    }
  }
  function goGame(t) {
    var u = t.url + '?room=' + encodeURIComponent(S.code) + '&grp=' + S.grp + '&num=' + S.num;
    ['mouse', 'lite'].forEach(function (k) { if (q.has(k)) u += '&' + k + '=' + encodeURIComponent(q.get(k) || '1'); });
    location.href = u;
  }
  function stop(bye) { if (tab) { try { bye ? tab.leave() : tab.close(); } catch (e) {} tab = null; } clearTimeout(stop.t); }
  function load(src, have) { return new Promise(function (res, rej) { if (have && have()) return res(); var s = document.createElement('script'); s.src = src; s.async = false; s.onload = function () { res(); }; s.onerror = function () { rej(new Error(src)); }; document.head.appendChild(s); }); }
  function enterRoom() {
    var t = targetOf(S.game); if (t) return goGame(t);                 // QR 로 왔다 — 놀이를 이미 안다
    show('find');                                                       // 방코드만 넣고 왔다 — 방에 붙어 놀이를 알아 온다
    load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2', function () { return !!window.supabase; })
      .then(function () { return load('/kedu_config.js', function () { return typeof window.getKeduDb === 'function'; }); })
      .then(function () { return load('/kple/kple-core.js', function () { return !!window.Kple; }); })
      .then(function () { return load('/kple/pad/live/pad-live.js', function () { return !!window.PadLive; }); })
      .then(function () {
        if (S.step !== 'find') return;
        tab = window.PadLive.tablet(S.code, S.grp, S.num, { state: function (s) {
          var tt = targetOf(s.game); if (!tt || S.step !== 'find') return;
          if (s.n && S.grp > s.n) { S.n = s.n; S.game = s.game; stop(true); show('grp'); return; }    // 없는 모둠을 골랐다 → 모둠 수에 맞춰 다시 고른다
          stop(false); goGame(tt);
        } });
        stop.t = setTimeout(function () { if (S.step === 'find') { stop(true); show('lost'); } }, 9000);
      }).catch(function () { if (S.step === 'find') show('lost'); });
  }
  window.__padLobby = S;
  show(S.code.length === 4 ? 'grp' : 'code');
})();
