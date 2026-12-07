// 여러 화면이 같이 쓰는 것: 설정 적용, 카드 그림 그리기, 길게 누르는 버튼, 끝 화면.
(function () {
  var reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function applySettings(s) {
    var root = document.documentElement;
    root.dataset.theme = s.theme || 'default';
    root.dataset.view = s.view || 'both';
    var motion = !!s.motion && !(reduceMotion && reduceMotion.matches);
    root.classList.toggle('motion', motion);
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // 설정의 보는 방식에 따라 카드 그림을 만든다. 고른 쪽이 없으면 있는 쪽을 보여 준다.
  function cardMedia(card, settings) {
    var view = settings.view || 'both';
    var box = el('div', 'media');
    return Store.photoURL(card.photo).then(function (photoSrc) {
      var symSrc = card.symbol ? symbolURL(card.symbol) : null;
      var main = null, badge = null;
      if (view === 'photo') main = photoSrc || symSrc;
      else if (view === 'symbol') main = symSrc || photoSrc;
      else {
        main = photoSrc || symSrc;
        if (photoSrc && symSrc) badge = symSrc;
      }
      if (main) {
        var img = el('img', main === photoSrc ? 'main photo' : 'main symbol');
        img.src = main;
        img.alt = '';
        img.draggable = false;
        box.appendChild(img);
      } else {
        // 그림도 사진도 없는 카드(상황 이야기의 글자 카드): 카드 안에 글자를 크게
        box.classList.add('textonly-box');
        box.appendChild(el('div', 'main textonly', card.text || ''));
      }
      if (badge) {
        var b = el('img', 'badge');
        b.src = badge;
        b.alt = '';
        b.draggable = false;
        box.appendChild(b);
      }
      return box;
    });
  }

  // 사진 줄이기: 긴 변 1024px 이하 JPEG (만들기·프로필이 같이 씀)
  function shrinkPhoto(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight;
        var k = Math.min(1, 1024 / Math.max(w, h));
        w = Math.max(1, Math.round(w * k));
        h = Math.max(1, Math.round(h * k));
        var c = document.createElement('canvas');
        c.width = w; c.height = h;
        var ctx = c.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? resolve(b) : reject(new Error('jpeg')); }, 'image/jpeg', 0.85);
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('image')); };
      img.src = url;
    });
  }

  // 2초 동안 길게 눌러야 동작하는 버튼. 누르는 동안 테두리가 차오른다.
  function longPress(btn, onDone, ms) {
    ms = ms || 2000;
    var ring = btn.querySelector('.ring-fill');
    var len = ring ? ring.getTotalLength() : 0;
    var start = 0, raf = 0, timer = 0;
    if (ring) { ring.style.strokeDasharray = len; ring.style.strokeDashoffset = len; }

    // 테두리는 화면 갱신에 맞춰 그리고, 동작은 2초 타이머로 정한다
    function frame(now) {
      var p = Math.min(1, (now - start) / ms);
      if (ring) ring.style.strokeDashoffset = len * (1 - p);
      if (p < 1) raf = requestAnimationFrame(frame);
    }
    function begin() {
      btn.classList.add('holding');
      start = performance.now();
      raf = requestAnimationFrame(frame);
      timer = setTimeout(function () { reset(); onDone(); }, ms);
    }
    function reset() {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      raf = 0;
      timer = 0;
      start = 0;
      btn.classList.remove('holding');
      if (ring) ring.style.strokeDashoffset = len;
    }
    btn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (btn.setPointerCapture) { try { btn.setPointerCapture(e.pointerId); } catch (_) {} }
      if (!start) begin();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) {
      btn.addEventListener(t, function () { if (start) reset(); });
    });
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    // 키보드: Enter 를 2초 누르고 있기
    btn.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && !start) {
        e.preventDefault();
        begin();
      }
    });
    btn.addEventListener('keyup', function () { if (start) reset(); });
    btn.addEventListener('click', function (e) { e.preventDefault(); });
  }

  // 화면을 바꿀 때: 움직임이 켜져 있으면 0.15초 동안 부드럽게
  function swap(node) {
    if (!document.documentElement.classList.contains('motion')) return;
    node.classList.remove('fade');
    void node.offsetWidth;
    node.classList.add('fade');
  }

  // 처음 화면에서 타일로 열었으면 첫 손댐에 전체 화면으로
  function fullscreenOnFirstTouch() {
    if (new URLSearchParams(location.search).get('fs') !== '1') return;
    var root = document.documentElement;
    if (!root.requestFullscreen) return;
    window.addEventListener('pointerup', function () {
      if (!document.fullscreenElement) root.requestFullscreen().catch(function () {});
    }, { once: true, capture: true });
  }

  function registerOffline() {
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  }

  // 지금 열린 묶음: ?id=… 또는 ?draft=1(만들기의 미리 보기)
  function loadCurrentSet() {
    var q = new URLSearchParams(location.search);
    if (q.get('draft') === '1') {
      return Store.ready().then(function () { return Store.getKV('draft'); })
        .then(function (d) { if (d) d.id = 'draft'; return d; });
    }
    return Store.getSet(q.get('id') || '');
  }

  registerOffline();

  // ---- '쉬고 싶어요': 모든 아이 화면 오른쪽 위 ----
  // 누르면 감각 휴식으로 가고, 거기서 '돌아가기'를 누르면 하던 자리로 돌아온다.
  // 하던 자리는 이 탭의 sessionStorage 에만 잠깐 둔다. 쉬기를 눌렀다는 사실은 어디에도 남기지 않는다.
  var RETURN_KEY = 'kedu-special-rest-return';
  var RESTORE_KEY = 'kedu-special-restore';
  function ssGet(k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function ssSet(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function addRestButton(getState) {
    var bar = document.querySelector('.child-wrap .topbar') || document.querySelector('.topbar');
    var bars = document.querySelectorAll('.child-wrap .topbar');
    (bars.length ? bars : [bar]).forEach(function (tb) {
      if (!tb || tb.querySelector('.rest-btn')) return;
      var b = el('button', 'btn quiet rest-btn', '쉬고 싶어요');
      b.type = 'button';
      b.addEventListener('click', function () { goRest(getState ? getState() : null); });
      tb.appendChild(b);
    });
  }
  // 감각 휴식으로 가면서 돌아올 자리를 잠깐 적어 둔다
  function goRest(state) {
    if (window.Speak) Speak.stop();
    ssSet(RETURN_KEY, { url: location.href, state: state });
    location.href = 'rest.html?from=child';
  }
  // 감각 휴식의 '돌아가기'
  function restReturn() {
    var r = ssGet(RETURN_KEY);
    ssSet(RETURN_KEY, null);
    if (r && r.url) { ssSet(RESTORE_KEY, r); location.href = r.url; return true; }
    return false;
  }
  function hasRestReturn() { return !!ssGet(RETURN_KEY); }
  // 돌아온 화면이 하던 자리를 꺼낸다(같은 주소일 때만, 한 번만)
  function takeRestore() {
    var r = ssGet(RESTORE_KEY);
    if (!r || r.url !== location.href) return null;
    ssSet(RESTORE_KEY, null);
    return r.state;
  }

  // 프로필을 바꾸면 열려 있는 아이 화면은 새 프로필로 다시 연다
  Store.onProfile(function () { if (document.body.classList.contains('child')) location.reload(); });

  window.UI = {
    KIND_LABEL: { steps: '단계 안내', schedule: '일과표', story: '상황 이야기', choice: '선택판', social: '사회 상황 연습' },
    CHILD_PAGE: { steps: 'steps.html', schedule: 'schedule.html', story: 'story.html', choice: 'choice.html', social: 'social.html' },
    addRestButton: addRestButton,
    goRest: goRest,
    restReturn: restReturn,
    hasRestReturn: hasRestReturn,
    takeRestore: takeRestore,
    applySettings: applySettings,
    cardMedia: cardMedia,
    shrinkPhoto: shrinkPhoto,
    longPress: longPress,
    swap: swap,
    el: el,
    fullscreenOnFirstTouch: fullscreenOnFirstTouch,
    loadCurrentSet: loadCurrentSet,
    isPreview: function () { return new URLSearchParams(location.search).get('draft') === '1'; },
    homeURL: function () {
      return new URLSearchParams(location.search).get('draft') === '1' ? 'make.html?draft=1' : 'index.html';
    }
  };
})();
