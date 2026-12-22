/* 반 전체 한 판 — 놀이 쪽 층. 놀이는 세 줄만 안다:
 *     KpleLive.ready(start);        // 선생님 「시작」 때 불릴 함수. 안 주면 아이가 놀이의 시작 단추를 직접 누른다
 *     KpleLive.report({ score });   // 점수가 바뀔 때
 *     KpleLive.done({ score });     // 한 판이 끝났을 때
 * 놀이의 index.html 에는 <script src="/kple/pad/live/kple-live.js" defer></script> 한 줄(놀이 스크립트보다 앞. 놀이 스크립트가 defer · module 이 아니면 defer 를 뺀다).
 *
 * 주소에 ?room= 이 없으면 아무 일도 하지 않는다 — 아래 첫 줄에서 돌아간다. 케이플 코어도 Supabase 도 싣지 않고, 화면에 아무것도 더하지 않고, 콘솔에 아무것도 쓰지 않는다.
 * ?room=방코드&grp=모둠&num=번호 가 있으면(태블릿 들어오기 화면 /kple/pad/live/ 가 그렇게 넘겨준다) 그때 코어를 싣고 방에 붙는다(PadLive.tablet → Kple.join).
 * 겹침 화면(기다림 · 셋 둘 하나 · 끝 「칠판을 봐요」)과 맨 위 얇은 띠(우리 모둠 빛깔 · 지금 등수 · 남은 시간)는 이 파일이 그린다. 놀이는 모른다.
 * 오가는 것 · 1초에 한 번 · 살아 있음 10초 · 「몇 초 남음」 세기는 pad-live.js(화면 없는 층)에 있다. */
(function () {
  var q = null; try { q = new URLSearchParams(location.search); } catch (e) {}
  var ROOM = q && (q.get('room') || '').toUpperCase().trim();
  if (!ROOM) { if (!window.KpleLive) window.KpleLive = { on: false, ready: function () {}, report: function () {}, done: function () {} }; return; }

  var GRP = Math.round(+q.get('grp')) || 0, ME = Math.round(+q.get('num')) || 0, MOUSE = q.has('mouse');
  var LOBBY = '/kple/pad/live/?code=' + encodeURIComponent(ROOM);
  var startFn = null, tab = null, target = null, T0 = { endAt: 0, len: 60, countAt: 0 }, ui = {}, timeT = null, countT = null, phase = 'load';
  window.KpleLive = {
    on: true,
    ready: function (fn) { if (typeof fn === 'function') startFn = fn; },
    report: function (o) { if (tab && o) { tab.report(o.score); keep(); } },
    done: function (o) { if (tab) { tab.done(o ? o.score : null); keep(); } }
  };
  /* 한 판 도중에 화면을 새로 열면 놀이는 0점부터 다시 하지만 칠판은 받은 점수를 지키고 있다. 끝 화면의 「내 점수」도 그와 같게, 이 판의 가장 높았던 점수를 이 창이 열려 있는 동안만 기억한다(기기에 남기지 않는다) */
  var KEEP = 'kple_live_best';
  function best() { try { var b = JSON.parse(sessionStorage.getItem(KEEP) || 'null'); if (b && b.room === ROOM && b.who === GRP + '-' + ME && tab && b.r === tab.L.r) return +b.score || 0; } catch (e) {} return 0; }
  function keep() { try { var s = Math.max(best(), tab.L.score || 0); sessionStorage.setItem(KEEP, JSON.stringify({ room: ROOM, who: GRP + '-' + ME, r: tab.L.r, score: s })); } catch (e) {} }
  if (!(GRP >= 1 && ME >= 1)) { location.replace(LOBBY); return; }     // 모둠 · 번호 없이 놀이 주소로 곧장 온 경우 → 들어오기 화면으로

  /* ── 그리기(놀이 화면 위에 얹는다. 놀이의 글꼴 · 빛깔에 기대지 않는다) */
  var CSS = '#kl-band,#kl-ov,#kl-ov *{box-sizing:border-box;margin:0;padding:0;font-family:"Pretendard","Noto Sans KR","Apple SD Gothic Neo",system-ui,sans-serif}' +
    '#kl-band{position:fixed;left:0;right:0;top:env(safe-area-inset-top,0px);height:var(--klb);z-index:2147482000;display:flex;align-items:center;gap:1.4vmin;padding:0 1.6vmin;background:linear-gradient(180deg,#e2b77c,#c08a4a);border-bottom:.5vmin solid #8a5a2b;color:#3a2108;font-weight:900;font-size:calc(var(--klb)*.56);line-height:1;pointer-events:none;white-space:nowrap}' +
    '#kl-band .chip{flex:0 0 auto;height:76%;aspect-ratio:1;border-radius:50%;border:.35vmin solid #fff;background:var(--klc,#8a5a2b);box-shadow:0 .2vmin 0 rgba(60,30,5,.4)}' +
    '#kl-band .bar{flex:1 1 auto;height:34%;border-radius:99px;background:rgba(60,30,5,.28);overflow:hidden;min-width:8vmin}#kl-band .bar i{display:block;height:100%;width:100%;transform-origin:left center;transform:scaleX(0);border-radius:99px;background:repeating-linear-gradient(115deg,#fff3c9 0 1.1vmin,#f0d08a 1.1vmin 1.9vmin)}' +
    '#kl-band .rk{flex:0 0 auto;min-width:9em;text-align:right}' +
    '#kl-ov{position:fixed;inset:0;z-index:2147482500;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3vmin;padding:6vmin;text-align:center;background:rgba(18,74,112,.9);color:#fff;touch-action:none;-webkit-user-select:none;user-select:none}' +
    '#kl-ov[hidden]{display:none}' +
    '#kl-ov .card{max-width:92vw;border-radius:5vmin;border:1vmin solid #8a5a2b;background:linear-gradient(180deg,#f0cf94,#cf9a55);color:#3a2108;padding:5vmin 7vmin;box-shadow:0 1.4vmin 0 rgba(40,20,5,.45);display:flex;flex-direction:column;align-items:center;gap:3vmin}' +
    '#kl-ov .tag{display:inline-flex;align-items:center;gap:1.6vmin;font-size:6vmin;font-weight:900;background:#fff7e2;border:.7vmin solid var(--klc,#8a5a2b);border-radius:99px;padding:1.4vmin 4vmin}#kl-ov .tag i{width:6vmin;height:6vmin;border-radius:50%;background:var(--klc,#8a5a2b)}' +
    '#kl-ov .big{font-size:7.4vmin;font-weight:900;line-height:1.25;word-break:keep-all}#kl-ov .mid{font-size:4.4vmin;font-weight:800;line-height:1.35;word-break:keep-all}' +
    '#kl-ov .num{font-size:44vmin;font-weight:900;line-height:1;color:#fff;text-shadow:0 1.6vmin 0 rgba(20,40,70,.55)}#kl-ov .score{font-size:24vmin;font-weight:900;line-height:1;color:#3a2108;font-variant-numeric:tabular-nums}' +
    '#kl-ov .go{font-size:5.4vmin;font-weight:900;border:0;border-radius:99px;padding:2.6vmin 8vmin;background:#3a2108;color:#fff7e2;cursor:pointer;min-height:16vmin;min-width:34vmin;font-family:inherit}' +
    '#kl-ov .out{position:absolute;left:calc(2vmin + env(safe-area-inset-left,0px));top:calc(2vmin + env(safe-area-inset-top,0px));width:11vmin;height:11vmin;min-width:48px;min-height:48px;border-radius:50%;border:.7vmin solid #8a5a2b;background:radial-gradient(circle at 35% 30%,#f3d6a4,#c08a4a);display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 .8vmin 0 rgba(40,20,5,.4)}#kl-ov .out svg{width:58%;height:58%}';
  var BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4.5 7 12l7.5 7.5" fill="none" stroke="#3a2108" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var el = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  function build() {
    var st = el('style'); st.id = 'kl-style'; st.textContent = CSS; document.head.appendChild(st);
    var root = document.documentElement, bh = Math.max(30, Math.round(Math.min(innerWidth, innerHeight) * .045));
    root.style.setProperty('--klb', bh + 'px'); root.style.boxSizing = 'border-box'; root.style.paddingTop = 'calc(env(safe-area-inset-top, 0px) + ' + bh + 'px)';   // 띠만큼 놀이 화면을 아래로 내린다(놀이의 위쪽 글을 가리지 않게)
    ui.band = el('div'); ui.band.id = 'kl-band';
    ui.chip = el('i', 'chip'); ui.who = el('span', 'who', GRP + '모둠 ' + ME + '번'); ui.bar = el('span', 'bar'); ui.fill = el('i'); ui.bar.appendChild(ui.fill); ui.rk = el('span', 'rk', '');
    ui.band.appendChild(ui.chip); ui.band.appendChild(ui.who); ui.band.appendChild(ui.bar); ui.band.appendChild(ui.rk);
    ui.ov = el('div'); ui.ov.id = 'kl-ov';
    document.body.appendChild(ui.band); document.body.appendChild(ui.ov);
    show('load');
  }
  function outBtn() { var b = el('a', 'out'); b.href = LOBBY; b.setAttribute('aria-label', '나가기'); b.innerHTML = BACK; b.addEventListener('click', function () { try { if (tab) tab.leave(); } catch (e) {} }); return b; }
  function tag() { var t = el('div', 'tag'); t.appendChild(el('i')); t.appendChild(el('span', '', ui.who.textContent)); return t; }
  /** 겹침 화면을 바꾼다. kind = load · wait · count · run(겹침 없음) · end · lost */
  function show(kind, a) {
    phase = kind; a = a || {}; var ov = ui.ov; ov.textContent = ''; ov.dataset.kind = kind;
    clearInterval(countT); countT = null;
    if (kind === 'run') { ov.hidden = true; return; }
    ov.hidden = false; var card;
    if (kind === 'count') { ui.num = el('div', 'num', ''); ov.appendChild(ui.num); var tk = function () { var s = Math.ceil((T0.countAt - Date.now()) / 1000); ui.num.textContent = s > 0 ? String(s) : ''; }; tk(); countT = setInterval(tk, 80); return; }
    ov.appendChild(outBtn()); card = el('div', 'card'); ov.appendChild(card);
    if (kind === 'load') { card.appendChild(tag()); card.appendChild(el('div', 'mid', '방에 들어가는 중이에요')); }
    else if (kind === 'wait') { card.appendChild(tag()); card.appendChild(el('div', 'big', '선생님이 시작하면 같이 시작해요')); ui.note = el('div', 'mid', ''); card.appendChild(ui.note); note(); }
    else if (kind === 'end') { if (a.played) { card.appendChild(el('div', 'mid', '내 점수')); card.appendChild(el('div', 'score', String(Math.round(a.score || 0)))); } else card.appendChild(tag()); card.appendChild(el('div', 'big', '칠판을 봐요')); }
    else if (kind === 'lost') { card.appendChild(el('div', 'big', a.msg || '방에 못 들어갔어요')); var b = el('button', 'go', '다시'); b.addEventListener('click', function () { location.reload(); }); card.appendChild(b); }
  }
  var camNote = '';
  function note() { if (ui.note && phase === 'wait') ui.note.textContent = camNote || (startFn ? '' : '시작하면 놀이의 시작 단추를 눌러요'); }
  function color() { var c = (window.PadLive && window.PadLive.COLORS[(GRP - 1) % window.PadLive.COLORS.length]) || '#8a5a2b'; document.documentElement.style.setProperty('--klc', c); }
  function clockOn() { clearInterval(timeT); var f = function () { var left = Math.max(0, (T0.endAt - Date.now()) / 1000); ui.fill.style.transform = 'scaleX(' + Math.max(0, Math.min(1, left / T0.len)) + ')'; }; f(); timeT = setInterval(f, 250); }
  function clockOff() { clearInterval(timeT); timeT = null; ui.fill.style.transform = 'scaleX(0)'; }

  /* ── 싣기(방이 있을 때만): Supabase 라이브러리 → kedu_config.js → 케이플 코어 → 놀이 목록 → 현황판 층 */
  function load(src, have) { return new Promise(function (res, rej) { if (have && have()) return res(); var s = document.createElement('script'); s.src = src; s.async = false; s.onload = function () { res(); }; s.onerror = function () { rej(new Error(src)); }; document.head.appendChild(s); }); }
  function boot() {
    return load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2', function () { return !!window.supabase; })
      .then(function () { return load('/kedu_config.js', function () { return typeof window.getKeduDb === 'function'; }); })
      .then(function () { return load('/kple/kple-core.js', function () { return !!window.Kple; }); })
      .then(function () { return load('/kple/pad/live/targets.js', function () { return !!window.PAD_LIVE_TARGETS; }); })
      .then(function () { return load('/kple/pad/live/pad-live.js', function () { return !!window.PadLive; }); });
  }
  function urlOf(t) { var u = t.url + '?room=' + encodeURIComponent(ROOM) + '&grp=' + GRP + '&num=' + ME; ['mouse', 'lite'].forEach(function (k) { if (q.has(k)) u += '&' + k + '=' + encodeURIComponent(q.get(k) || '1'); }); return u; }
  function findTarget(key) { var L = window.PAD_LIVE_TARGETS || [], i; for (i = 0; i < L.length; i++) if (key ? L[i].key === key : location.pathname.indexOf(L[i].url) === 0) return L[i]; return null; }
  /** 카메라를 쓰는 놀이: 기다리는 동안 허락을 미리 받아 둔다(영상은 곧바로 닫는다 — 놀이가 시작할 때 스스로 다시 연다) */
  function camReady() {
    if (!target || !target.cam || MOUSE || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    camNote = '카메라를 허용해 주세요'; note();
    navigator.mediaDevices.getUserMedia({ video: true }).then(function (s) { s.getTracks().forEach(function (t) { t.stop(); }); camNote = '카메라가 준비됐어요. 태블릿을 세워 두세요'; note(); }).catch(function () { camNote = '카메라를 허용해야 할 수 있어요'; note(); });
  }
  function begin(a) {
    T0.len = a.len || 60; T0.endAt = Date.now() + a.left * 1000; show('run'); clockOn();
    if (target && target.before) target.before.forEach(function (sel) { try { var b = document.querySelector(String(sel).replace('{len}', String(T0.len))); if (b) b.click(); } catch (e) {} });
    if (startFn) { try { var p = startFn(); if (p && typeof p.catch === 'function') p.catch(function () {}); } catch (e) { console.error('[KpleLive] 시작', e); } }
  }
  function connect() {
    target = findTarget(); color(); camReady();
    tab = window.PadLive.tablet(ROOM, GRP, ME, {
      state: function (s) { if (s.n && GRP > s.n) { try { tab.leave(); } catch (e) {} location.replace(LOBBY); return; }   /* 모둠 수가 줄어 내 모둠이 없어졌다 → 들어오는 곳에서 다시 고른다 */
        var t = s.game && findTarget(s.game); if (t && target && t.key !== target.key) location.replace(urlOf(t)); },   // 선생님이 다른 놀이로 바꿨다 → 그 놀이로 넘어간다
      wait: function () { clockOff(); show('wait'); },
      count: function (a) { T0.countAt = Date.now() + a.left * 1000; show('count'); },
      start: begin,
      time: function (a) { T0.len = a.len || T0.len; T0.endAt = Date.now() + a.left * 1000; },
      end: function (a) { clockOff(); a.score = Math.max(a.score || 0, best()); if (a.score > 0) a.played = true; show('end', a); },
      rank: function (k) { ui.rk.textContent = k.ph === 'wait' || !k.place ? '' : k.place <= 3 ? '지금 ' + k.place + '등' : '앞 배까지 ' + (Math.round(k.gap * 10) / 10) + '점'; },
      link: function (ok) { ui.band.style.opacity = ok ? '1' : '.55'; if (!ok) ui.rk.textContent = '다시 붙는 중'; },
      name: function (n) { ui.who.textContent = n; }
    });
    window.__kpleLive = { tab: tab, phase: function () { return phase; }, target: target };
    setTimeout(function () { if (phase === 'load') show('lost', { msg: '방을 못 찾았어요. 방코드를 다시 봐요' }); }, 12000);
  }
  function go() { build(); boot().then(connect).catch(function () { show('lost', { msg: '연결이 안 돼요' }); }); }
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
