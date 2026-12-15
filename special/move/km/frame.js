/* 몸과 조절의 네 놀이(멈춰요 · 따라 해요 · 가리켜요 · 천천히)가 함께 쓰는 틀. 설계 v3 3장.
 * 한 판의 순서가 넷이 똑같다: 시작 화면 → 몸 맞추기 → 보여 주기 → 놀이 → 끝. 생김새도 같다(밝은 바탕, 둥근 모서리, 굵은 한글).
 *
 *   SPFrame.opt                         { level 1|2|3, mouse, text, voice, sense 'low'|'mid'|'high', senseN 0|1|2, far, vol 0…1, name, explain, fake }
 *   SPFrame.init({
 *     key, name, line, pic,             놀이의 열쇠 · 큰 이름 · 한 줄 · 시작 화면 그림(그 놀이의 진짜 화면)
 *     explain,                          보는 사람용 설명 한 줄(?mode=explain 일 때만 보인다)
 *     lines: [[글, 역할]],              미리 받아 둘 말소리
 *     ready: Promise,                   놀이가 돌 준비가 끝남(시작을 눌렀을 때 아직이면 기다린다)
 *     camera: async () => bool,         카메라와 몸 인식을 연다. 거짓이면 누르기 방식으로 간다
 *     seen: () => bool,                 지금 몸(손)이 보이는가. 몸 맞추기에서 쓴다
 *     stopCamera(),                     누르기 방식으로 넘어갈 때 카메라를 끈다
 *     run: async ({ touch, again }) => {},   보여 주기 + 놀이. 끝나면 돌아온다
 *     ownRest: bool(제 쉬기 단추가 있는 놀이), back: 그만 · 나가기의 갈 곳,
 *     onRest(v), far: bool(손 가까이 / 몸 멀리 고르기가 있는 놀이), nameField: bool(부르는 이름 칸), endNote: html(끝 화면의 어른 줄)
 *   })
 *   SPFrame.say(글, 역할)               말소리 한 줄(파일이 있으면 파일, 없으면 기기의 읽어 주기). 글씨가 켜져 있으면 아래에 큰 한 줄
 *   SPFrame.cap(글)                     글씨 한 줄만(빈 글이면 지운다)
 *   SPFrame.wait(초)                    쉬는 동안에는 흐르지 않는 기다림
 *   SPFrame.each(fn(dt, t))             장마다 부른다(쉬는 동안에는 부르지 않는다). 돌려받은 함수를 부르면 그만둔다
 *   SPFrame.resting · SPFrame.log       쉬는 중인가 · 확인용 기록 [{ t, kind, text }]
 * 아이 화면의 단추는 시작 · 나가기(꾹) · 쉬기뿐이다. 어른 차림은 시작 화면 오른쪽 아래 작은 톱니를 꾹 1초.
 * 영어 · 이모지 · 점수가 없다. 고른 것을 기기에 적지 않는다(부르는 이름도 창을 닫으면 사라진다).
 */
(function () {
  var Q = new URLSearchParams(location.search), BACK = '/special/move/', VOICE = '/special/voice/';
  var lv = +Q.get('level'), sn = Q.get('sense');
  var small = Math.min(screen.width, screen.height) < 520;      // 폰: 「큰 화면에서 해요」 한 줄과 누르기 방식
  var opt = { level: lv === 1 || lv === 3 ? lv : 2, mouse: Q.get('mouse') === '1' || small, text: Q.get('text') !== '0', voice: Q.get('voice') !== '0', sense: sn === 'mid' || sn === 'high' ? sn : 'low', far: Q.get('far') === '1', vol: 0.6, name: '', explain: Q.get('mode') === 'explain', fake: Q.has('fake'), small: small };
  opt.senseN = opt.sense === 'high' ? 2 : opt.sense === 'mid' ? 1 : 0;
  var css = [
    '.kf{font-family:system-ui,"Malgun Gothic","Apple SD Gothic Neo",sans-serif;color:#1F2A30;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}',
    '.kf *{box-sizing:border-box}',
    '.kf button{font:inherit;color:inherit;-webkit-appearance:none;appearance:none;touch-action:manipulation;cursor:pointer}',
    '#kf-start,#kf-end,#kf-fit{position:fixed;inset:0;z-index:8000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(10px,2.2vh,22px);padding:clamp(14px,3vh,32px);text-align:center}',
    '#kf-start,#kf-end{background:#F7F5F0}',
    '#kf-start[hidden],#kf-end[hidden],#kf-fit[hidden],#kf-adult[hidden],#kf-cap[hidden],#kf-exp[hidden]{display:none}',
    '#kf-start .pic{width:min(62vw,84vh);aspect-ratio:16/9;border-radius:24px;overflow:hidden;background:#e9e5dc;box-shadow:0 10px 28px rgba(31,42,48,.14)}',
    '#kf-start .pic img{width:100%;height:100%;object-fit:cover;display:block}',
    '#kf-start h1,#kf-end h1{margin:0;font-size:clamp(38px,8vh,76px);font-weight:800;letter-spacing:-.03em;line-height:1.1}',
    '#kf-start p.line{margin:0;font-size:clamp(20px,3.6vh,32px);font-weight:700;color:rgba(31,42,48,.82);word-break:keep-all}',
    '#kf-go{border:0;border-radius:22px;background:#2F7F86;color:#fff;font-size:clamp(26px,4.6vh,40px);font-weight:800;padding:clamp(12px,2.2vh,20px) clamp(54px,9vw,110px);box-shadow:0 8px 22px rgba(47,127,134,.3)}',
    '#kf-go.busy{opacity:.6}',
    '#kf-go:focus-visible,#kf-end button:focus-visible,#kf-adult button:focus-visible{outline:4px solid #1F2A30;outline-offset:3px}',
    '#kf-start p.small{margin:0;font-size:clamp(14px,2vh,17px);color:rgba(31,42,48,.7);word-break:keep-all;max-width:40em}',
    '#kf-gear{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));width:44px;height:44px;border-radius:50%;border:1px solid rgba(31,42,48,.18);background:#fff;padding:9px;overflow:hidden}',
    '#kf-gear svg{width:100%;height:100%;display:block;opacity:.55}',
    '#kf-gear i{position:absolute;left:0;bottom:0;height:5px;width:0;background:#2F7F86}#kf-gear.hold i{width:100%;transition:width 1s linear}',
    '#kf-adult{position:fixed;inset:0;z-index:9800;background:rgba(31,42,48,.35);display:flex;align-items:center;justify-content:center;padding:16px}',
    '#kf-adult .box{background:#fff;border-radius:22px;padding:22px 24px;width:min(560px,100%);max-height:100%;overflow:auto;box-shadow:0 20px 50px rgba(31,42,48,.25);text-align:left}',
    '#kf-adult h2{margin:0 0 4px;font-size:22px}#kf-adult .note{margin:0 0 12px;font-size:14px;color:rgba(31,42,48,.7)}',
    '#kf-adult .row{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid rgba(31,42,48,.1);flex-wrap:wrap}',
    '#kf-adult .row b{flex:0 0 7.2em;font-size:16px}',
    '#kf-adult .seg{display:flex;gap:6px;flex-wrap:wrap}',
    '#kf-adult .seg button{border:1px solid rgba(31,42,48,.2);background:#fff;border-radius:999px;padding:9px 16px;font-size:16px;font-weight:700;min-height:44px}',
    '#kf-adult .seg button[aria-pressed="true"]{background:#2F7F86;border-color:#2F7F86;color:#fff}',
    '#kf-adult input[type=range]{flex:1 1 160px;min-width:140px;accent-color:#2F7F86}',
    '#kf-adult input[type=text]{flex:1 1 160px;min-width:120px;font:inherit;font-size:17px;padding:9px 12px;border-radius:12px;border:1px solid rgba(31,42,48,.25)}',
    '#kf-adult .row small{flex:1 1 100%;font-size:13px;color:rgba(31,42,48,.66)}',
    '#kf-adult .close{margin-top:14px;width:100%;border:0;border-radius:14px;background:#2F7F86;color:#fff;font-size:18px;font-weight:800;padding:13px}',
    '#kf-fit{background:rgba(247,245,240,.9);pointer-events:none}',
    '#kf-fit svg{height:min(62vh,70vw);width:auto;color:#9aa5a8;transition:color .4s}#kf-fit.ok svg{color:#3FA66B}',
    '#kf-fit p{margin:0;font-size:clamp(22px,4vh,36px);font-weight:800}',
    '#kf-cap{position:fixed;z-index:7000;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);max-width:calc(100vw - 2*clamp(72px,10vh,104px) - 24px);padding:clamp(8px,1.4vh,14px) clamp(20px,3vw,40px);border-radius:999px;background:rgba(255,255,255,.92);box-shadow:0 6px 18px rgba(31,42,48,.14);font-size:clamp(24px,5vh,46px);font-weight:800;letter-spacing:-.02em;white-space:nowrap;pointer-events:none}',
    '#kf-exp{position:fixed;z-index:7000;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);max-width:calc(100vw - 2*clamp(72px,10vh,104px) - 24px);padding:8px 18px;border-radius:14px;background:rgba(31,42,48,.82);color:#fff;font-size:clamp(14px,2.1vh,17px);font-weight:600;word-break:keep-all;text-align:center;pointer-events:none}',
    '#kf-end .cards{display:flex;gap:clamp(14px,3vw,36px)}',
    '#kf-end .cards button{width:min(34vw,300px);border:0;background:#fff;border-radius:22px;padding:0 0 clamp(10px,1.8vh,16px);overflow:hidden;box-shadow:0 8px 22px rgba(31,42,48,.12);font-size:clamp(22px,3.8vh,32px);font-weight:800}',
    '#kf-end .cards img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;margin-bottom:clamp(8px,1.4vh,14px);pointer-events:none}',
    '#kf-end .note{margin:0;font-size:clamp(14px,2vh,17px);color:rgba(31,42,48,.74);word-break:keep-all;max-width:44em}',
    '#kf-end .note a{color:#2F7F86;font-weight:700;text-decoration:underline;text-underline-offset:3px}',
    '#kf-exit,#kf-rest{position:fixed;z-index:9000;width:clamp(56px,8vh,80px);aspect-ratio:1;padding:0;border:2px solid #fff;border-radius:18px;overflow:hidden;background:#fff;box-shadow:0 6px 16px rgba(31,42,48,.2)}',
    '#kf-exit img,#kf-rest img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}',
    '#kf-exit{right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top))}#kf-rest{left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom))}',
    '#kf-exit i{position:absolute;left:0;bottom:0;height:6px;width:0;background:#2F7F86}#kf-exit.hold i{width:100%;transition:width .6s linear}',
    '#kf-tip{position:fixed;z-index:9000;right:max(12px,env(safe-area-inset-right));top:calc(max(12px,env(safe-area-inset-top)) + clamp(56px,8vh,80px) + 8px);padding:8px 14px;border-radius:999px;background:rgba(31,42,48,.82);color:#fff;font-size:14px;font-weight:700;opacity:0;transition:opacity .3s;pointer-events:none}#kf-tip.on{opacity:1}',
    '#kf-resting{position:fixed;inset:0;z-index:9500;display:none;align-items:center;justify-content:center;background:rgba(247,245,240,.94)}#kf-resting.on{display:flex}#kf-resting img{width:min(46vw,60vh);border-radius:24px;box-shadow:0 14px 36px rgba(31,42,48,.18);pointer-events:none}',
    'body.kf-front #kf-rest{display:none}',
  ].join('');
  var el = function (tag, id, html) { var e = document.createElement(tag); if (id) e.id = id; e.className = 'kf'; if (html) e.innerHTML = html; return e; };
  var GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8"/></svg>';
  var BODY = '<svg viewBox="0 0 200 300" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 13" aria-hidden="true"><circle cx="100" cy="46" r="30"/><path d="M62 96h76c16 0 26 10 28 26l8 70M62 96c-16 0-26 10-28 26l-8 70M66 110v176M134 110v176M100 190v96"/></svg>';
  var HANDS = '<svg viewBox="0 0 200 300" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 13" aria-hidden="true"><path d="M60 250V150c0-12 16-12 16 0v-60c0-12 16-12 16 0v-14c0-12 16-12 16 0v14c0-12 16-12 16 0v70l14-22c8-10 22-2 16 10l-30 62c-6 14-16 22-32 22h-16c-18 0-32-12-32-32z"/></svg>';

  var F = window.SPFrame = { opt: opt, resting: false, log: [], state: 'start', touch: opt.mouse };
  var cfg = null, ui = {}, t0 = performance.now();
  var note = function (kind, text) { F.log.push({ t: Math.round(performance.now() - t0), kind: kind, text: text || '' }); };
  F.note = note;

  // ── 흐르는 시간(쉬는 동안에는 멈춘다)
  var subs = [], waits = [], clock = 0, last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
    if (F.resting || !(dt > 0)) return;
    clock += dt;
    for (var i = subs.length - 1; i >= 0; i--) { try { subs[i](dt, clock); } catch (e) { console.error(e); } }
    for (var k = waits.length - 1; k >= 0; k--) if (clock >= waits[k].at) { var w = waits[k]; waits.splice(k, 1); w.ok(); }
  }
  requestAnimationFrame(frame);
  F.each = function (fn) { subs.unshift(fn); return function () { var i = subs.indexOf(fn); if (i >= 0) subs.splice(i, 1); }; };
  F.wait = function (sec) { return new Promise(function (ok) { waits.push({ at: clock + Math.max(0, sec), ok: ok }); }); };
  F.until = function (test, max) { return new Promise(function (ok) { var t = 0, off = F.each(function (dt) { t += dt; var v = test(dt, t); if (v || (max && t >= max)) { off(); ok(v || false); } }); }); };
  Object.defineProperty(F, 'time', { get: function () { return clock; } });

  // ── 말소리: 파일이 있으면 파일로, 없으면 기기의 읽어 주기로. 크기는 어른 차림의 「소리 크기」
  var MAN = null, manP = null, AUD = {}, cur = null;
  function manifest() { if (!manP) manP = fetch(VOICE + 'manifest.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (m) { MAN = m; return m; }).catch(function () { return null; }); return manP; }
  function fileOf(text, role) { if (!MAN) return ''; var f = MAN.files, t = String(text).trim(); return f[(role || 'guide') + '|' + t] || f['guide|' + t] || f['adult|' + t] || f['child|' + t] || ''; }
  function preload(lines) { manifest().then(function () { (lines || []).forEach(function (l) { var rel = fileOf(l[0], l[1]); if (rel && !AUD[rel]) { var a = new Audio(); a.preload = 'auto'; a.src = VOICE + rel; AUD[rel] = a; } }); }); }
  F.hush = function () { try { if (cur) { cur.pause(); cur = null; } if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {} };
  F.speak = function (text, role, o) {
    o = o || {}; note('say', text);
    if (!opt.voice || !text || opt.vol <= 0) return 0;
    F.hush();
    var rel = o.tts ? '' : fileOf(text, role);
    if (rel) { var a = AUD[rel] || (AUD[rel] = new Audio(VOICE + rel)); try { a.currentTime = 0; } catch (e) {} a.volume = Math.min(1, opt.vol * (o.gain || 1)); cur = a; var p = a.play(); if (p && p.catch) p.catch(function () {}); return isFinite(a.duration) ? a.duration : 1.2; }
    try { if (!window.speechSynthesis) return 0; var u = new SpeechSynthesisUtterance(String(text)); u.lang = 'ko-KR'; u.rate = 0.9; u.volume = Math.min(1, opt.vol * (o.gain || 1)); if (role === 'adult') u.pitch = 0.85; window.speechSynthesis.speak(u); } catch (e) {}
    return 1.2;
  };
  var capT = 0;
  F.cap = function (text, keep) { if (!ui.cap) return; clearTimeout(capT); ui.cap.textContent = text || ''; ui.cap.hidden = !text || !opt.text; if (text) note('cap', text); if (text && keep) capT = setTimeout(function () { ui.cap.hidden = true; }, keep * 1000); };
  F.say = function (text, role, o) { F.cap((o && o.cap) || text, o && o.keep); return F.speak(text, role, o); };

  // ── 쉬기 · 나가기
  function setRest(v) { if (F.resting === v) return; if (v && F.state !== 'play') return; F.resting = v; ui.resting.classList.toggle('on', v); if (v) F.hush(); note(v ? 'rest' : 'back'); if (cfg && cfg.onRest) cfg.onRest(v); }
  F.rest = setRest;
  var leave = function (to) { try { if (cfg && cfg.stopCamera) cfg.stopCamera(); } catch (e) {} F.hush(); location.href = to || (cfg && cfg.back) || BACK; };
  function holdable(b, ms, fn, tip) {
    var t = 0, tt = 0;
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); b.classList.add('hold'); clearTimeout(t); t = setTimeout(function () { b.classList.remove('hold'); t = 0; fn(); }, ms); });
    var up = function () { if (!b.classList.contains('hold')) return; clearTimeout(t); b.classList.remove('hold'); if (tip) { tip.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { tip.classList.remove('on'); }, 2200); } };
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { b.addEventListener(n, up); });
    b.addEventListener('click', function (e) { e.stopPropagation(); }); b.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.stopPropagation(); fn(); } });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  // ── 어른 차림
  function seg(key, items) { return '<div class="seg" data-k="' + key + '">' + items.map(function (it) { return '<button type="button" data-v="' + it[0] + '">' + it[1] + '</button>'; }).join('') + '</div>'; }
  function adult() {
    var rows = '<div class="row"><b>단계</b>' + seg('level', [[1, '1 쉽게'], [2, '2'], [3, '3 조금 더']]) + '</div>' +
      '<div class="row"><b>하는 방식</b>' + seg('mouse', [[0, '카메라'], [1, '누르기']]) + '</div>' +
      (cfg.far ? '<div class="row"><b>카메라 자리</b>' + seg('far', [[0, '손 가까이'], [1, '몸 멀리']]) + '</div>' : '') +
      '<div class="row"><b>글씨</b>' + seg('text', [[1, '켜기'], [0, '끄기']]) + '</div>' +
      '<div class="row"><b>말소리</b>' + seg('voice', [[1, '켜기'], [0, '끄기']]) + '</div>' +
      '<div class="row"><b>소리 크기</b><input type="range" min="0" max="100" step="5" data-k="vol" aria-label="소리 크기"></div>' +
      (cfg.nameField ? '<div class="row"><b>부르는 이름</b><input type="text" data-k="name" maxlength="8" autocomplete="off" placeholder="비워 두면 「얘들아」" aria-label="아이를 부르는 이름"><small>적으면 「이름 + 멈춰!」로 불러요. 이 기기가 읽어 주고, 어디에도 남기지 않아요. 창을 닫으면 사라져요.</small></div>' : '');
    var box = el('div', 'kf-adult', '<div class="box" role="dialog" aria-label="어른 차림"><h2>어른 차림</h2><p class="note">여기서 고른 것은 이 창에서만 써요.</p>' + rows + '<button type="button" class="close">닫기</button></div>');
    box.hidden = true; document.body.append(box); ui.adult = box;
    var val = function (k) { return k === 'mouse' || k === 'far' || k === 'text' || k === 'voice' ? (opt[k] ? 1 : 0) : opt[k]; };
    var paint = function () { box.querySelectorAll('.seg').forEach(function (s) { var k = s.dataset.k; s.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.v === +val(k))); }); }); var r = box.querySelector('[data-k=vol]'); if (r) r.value = Math.round(opt.vol * 100); var n = box.querySelector('[data-k=name]'); if (n) n.value = opt.name; };
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.seg button'); if (b) { var k = b.parentNode.dataset.k, v = +b.dataset.v; opt[k] = k === 'level' ? v : !!v; if (k === 'mouse') F.touch = opt.mouse; paint(); note('set', k + '=' + v); if (cfg.onOpt) cfg.onOpt(k); return; }
      if (e.target.classList.contains('close') || e.target === box) { box.hidden = true; }
    });
    box.addEventListener('input', function (e) { var k = e.target.dataset && e.target.dataset.k; if (k === 'vol') opt.vol = +e.target.value / 100; if (k === 'name') opt.name = e.target.value.trim(); });
    return { open: function () { paint(); box.hidden = false; note('adult'); } };
  }

  // ── 차례
  var busy = false;
  async function go() {
    if (busy) return; busy = true; ui.go.classList.add('busy'); note('go');
    try { if (cfg.ready) await cfg.ready; } catch (e) { console.error(e); }
    ui.start.hidden = true; document.body.classList.remove('kf-front'); F.state = 'fit'; F.touch = opt.mouse;
    if (!F.touch) {
      var ok = false; try { ok = await cfg.camera(); } catch (e) { ok = false; }
      if (!ok) { F.touch = true; note('nocam'); }
      else {      // 몸 맞추기: 사람 꼴 테두리 안에 몸이 들어오면 초록이 되고 저절로 넘어간다. 8초 안에 못 맞추면 누르기로 조용히
        ui.fit.hidden = false; ui.fit.classList.remove('ok'); ui.fit.querySelector('p').textContent = opt.text ? (cfg.far && !opt.far ? '손을 보여 주세요' : '테두리 안에 서요') : ''; note('fit');
        var held = 0, fit = await F.until(function (dt) { held = cfg.seen() ? held + dt : 0; return held > 0.6; }, 8);
        if (fit) { ui.fit.classList.add('ok'); note('fit-ok'); await F.wait(0.9); }
        else { note('fit-miss'); ui.fit.querySelector('p').textContent = '손으로 할까요?'; F.speak('손으로 할까요?'); await F.wait(2.4); F.touch = true; try { if (cfg.stopCamera) cfg.stopCamera(); } catch (e) {} }
        ui.fit.hidden = true;
      }
    }
    await play(false);
  }
  async function play(again) {
    F.state = 'play'; ui.end.hidden = true; document.body.classList.remove('kf-front'); ui.exp.hidden = !opt.explain; note('play', F.touch ? 'touch' : 'body');
    try { await cfg.run({ touch: F.touch, again: again }); } catch (e) { console.error(e); note('error', String(e && e.message)); }
    F.cap(''); F.state = 'end'; document.body.classList.add('kf-front'); ui.exp.hidden = true; ui.end.hidden = false; note('end'); F.speak('다 했어요.');
    busy = false;
    try { if (!again) import('/special/js/demo.js?v=2').then(function (m) { m.demo.addRun({ scene: 'move', game: cfg.key, name: cfg.name, done: 1 }); }).catch(function () {}); } catch (e) {}
  }

  F.init = function (c) {
    cfg = c; document.title = c.name + ' · 특별한 수업';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    document.body.classList.add('kf-front');
    var start = el('div', 'kf-start', '<div class="pic"><img src="' + c.pic + '" alt=""></div><h1>' + c.name + '</h1><p class="line">' + c.line + '</p><button type="button" id="kf-go">시작</button>' +
      (small ? '<p class="small">큰 화면에서 해요. 여기서는 손으로 눌러요.</p>' : '') + (opt.explain && c.explain ? '<p class="small">' + c.explain + '</p>' : '') +
      '<button type="button" id="kf-gear" aria-label="어른 차림. 꾹 누릅니다">' + GEAR + '<i></i></button>');
    var fit = el('div', 'kf-fit', (c.far && !opt.far ? HANDS : BODY) + '<p></p>'); fit.hidden = true;
    var cap = el('div', 'kf-cap'); cap.hidden = true; cap.setAttribute('aria-live', 'polite');
    var exp = el('div', 'kf-exp'); exp.hidden = true; exp.textContent = c.explain || '';
    var end = el('div', 'kf-end', '<h1>다 했어요.</h1><div class="cards"><button type="button" data-a="again"><img src="' + c.pic + '" alt="">한 번 더</button><button type="button" data-a="stop"><img src="/special/img/door_move.jpg" alt="">그만</button></div>' + (c.endNote ? '<p class="note">' + c.endNote + '</p>' : '')); end.hidden = true;
    var exit = el('button', 'kf-exit', '<img src="/special/img/door_move.jpg" alt=""><i></i>'), tip = el('div', 'kf-tip'), rest = el('button', 'kf-rest', '<img src="/special/cards/img/rest.jpg" alt="">'), resting = el('div', 'kf-resting', '<img src="/special/cards/img/rest.jpg" alt="">');
    exit.type = rest.type = 'button'; exit.setAttribute('aria-label', '나가기. 꾹 누릅니다'); rest.setAttribute('aria-label', '쉬기'); resting.setAttribute('role', 'button'); resting.setAttribute('aria-label', '쉬는 중. 화면을 누르면 돌아갑니다'); tip.textContent = '꾹 눌러요';
    if (c.ownRest) { rest.hidden = true; rest.style.display = 'none'; }      // 제 쉬기가 있는 놀이(따라 해요)
    document.body.append(cap, exp, fit, start, end, resting, rest, exit, tip);
    ui = { start: start, fit: fit, cap: cap, exp: exp, end: end, resting: resting, go: start.querySelector('#kf-go') };
    var ad = adult();
    ui.go.addEventListener('click', go);
    holdable(start.querySelector('#kf-gear'), 1000, function () { ad.open(); });
    holdable(exit, 620, function () { leave(); }, tip);
    rest.addEventListener('click', function (e) { e.stopPropagation(); setRest(true); });
    resting.addEventListener('click', function (e) { e.stopPropagation(); setRest(false); });
    end.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'again') { note('again'); play(true); } else leave(); });
    preload((c.lines || []).concat([['다 했어요.', 'guide'], ['손으로 할까요?', 'guide']]));
    note('start');
    if (Q.has('go')) go();
  };
})();
