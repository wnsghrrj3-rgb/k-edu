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

  // 프로필을 바꾸면 열려 있는 아이 화면은 새 프로필로 다시 연다
  Store.onProfile(function () { if (document.body.classList.contains('child')) location.reload(); });

  window.UI = {
    KIND_LABEL: { steps: '단계 안내', schedule: '일과표', story: '상황 이야기' },
    CHILD_PAGE: { steps: 'steps.html', schedule: 'schedule.html', story: 'story.html' },
    applySettings: applySettings,
    cardMedia: cardMedia,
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
