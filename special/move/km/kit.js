/* 「케이모션 그대로」 놀이 셋(풍선 터뜨리기 · 가라사대 · 리듬 체육)에 더하는 것 셋: 나가기 · 쉬기 · 기록 한 줄.
 * 케이모션 원본 화면을 가리지 않게 구석에 작게 놓는다. 원본(kmotion/)은 고치지 않고, 복사본(special/move/…)만 이 파일을 부른다.
 *   SPKit.mount({ onRest(v) })   v 가 참이면 놀이를 멈추고, 거짓이면 다시 간다
 *   SPKit.done(game, 횟수)       시연 기억(special/js/demo.js)에 { scene: 'move', game, done } 한 줄. 이 창 안에만 남는다
 *   SPKit.noCamera()             카메라가 없거나 거절됐을 때: 마우스 방식(?mouse=1)으로 다시 연다
 */
(function () {
  var BACK = '/special/move/', NAME = { balloon: '풍선 터뜨리기', simon: '가라사대', rhythm: '리듬 체육' };
  var css = '#sp-exit,#sp-rest{position:fixed;z-index:9000;width:clamp(52px,7vh,72px);aspect-ratio:1;padding:0;border:2px solid rgba(255,255,255,.5);border-radius:16px;overflow:hidden;background:#1b2236;cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,.35);touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
    '#sp-exit img,#sp-rest img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}' +
    '#sp-exit{right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top))}#sp-rest{left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom))}' +
    '#sp-exit i{position:absolute;left:0;bottom:0;height:6px;width:0;background:#ffd35c}#sp-exit.hold i{width:100%;transition:width .6s linear}' +
    '#sp-tip{position:fixed;z-index:9000;right:max(12px,env(safe-area-inset-right));top:calc(max(12px,env(safe-area-inset-top)) + clamp(52px,7vh,72px) + 8px);padding:8px 14px;border-radius:999px;background:rgba(5,8,16,.8);color:#fff;font:700 14px system-ui,"Malgun Gothic",sans-serif;opacity:0;transition:opacity .3s;pointer-events:none}#sp-tip.on{opacity:1}' +
    '#sp-resting{position:fixed;inset:0;z-index:9500;display:none;align-items:center;justify-content:center;background:rgba(5,8,16,.86);cursor:pointer}#sp-resting.on{display:flex}#sp-resting img{width:min(46vw,60vh);border-radius:22px;box-shadow:0 20px 50px rgba(0,0,0,.5)}';
  var el = function (tag, id, html) { var e = document.createElement(tag); e.id = id; if (html) e.innerHTML = html; return e; };
  var K = window.SPKit = {
    resting: false,
    mount: function (o) {
      o = o || {}; var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      var exit = el('button', 'sp-exit', '<img src="/special/img/door_move.jpg" alt=""><i></i>'), tip = el('div', 'sp-tip'), rest = el('button', 'sp-rest', '<img src="/special/cards/img/rest.jpg" alt="">'), resting = el('div', 'sp-resting', '<img src="/special/cards/img/rest.jpg" alt="">');
      exit.type = rest.type = 'button'; exit.setAttribute('aria-label', '나가기. 선생님용, 꾹 누릅니다'); rest.setAttribute('aria-label', '쉬기'); resting.setAttribute('role', 'button'); resting.setAttribute('aria-label', '쉬는 중. 화면 아무 곳이나 누르면 돌아갑니다'); tip.textContent = '선생님용 · 꾹 눌러요';
      document.body.append(resting, rest, exit, tip);
      var set = function (v) { if (K.resting === v) return; K.resting = v; resting.classList.toggle('on', v); try { if (window.speechSynthesis && v) window.speechSynthesis.cancel(); } catch (e) {} if (o.onRest) o.onRest(v); };
      rest.addEventListener('click', function (e) { e.stopPropagation(); set(true); }); resting.addEventListener('click', function (e) { e.stopPropagation(); set(false); });
      var t = 0, tt = 0, leave = function () { location.href = BACK; };
      exit.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); exit.classList.add('hold'); t = setTimeout(leave, 620); });
      var up = function () { if (!exit.classList.contains('hold')) return; clearTimeout(t); exit.classList.remove('hold'); tip.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { tip.classList.remove('on'); }, 2200); };
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { exit.addEventListener(n, up); });
      exit.addEventListener('click', function (e) { e.stopPropagation(); }); exit.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); leave(); } });
      K.rest = set;
    },
    done: function (game, n) { K.last = { game: game, done: n }; import('/special/js/demo.js?v=2').then(function (m) { m.demo.addRun({ scene: 'move', game: game, name: NAME[game] || game, done: n }); }).catch(function () {}); },
    noCamera: function () { var u = new URL(location.href); if (u.searchParams.has('mouse')) return false; u.searchParams.set('mouse', '1'); u.searchParams.set('go', '1'); location.replace(u); return true; },
  };
})();
