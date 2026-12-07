// 한 화면에 카드 한 장씩: 단계 안내(steps.html)와 상황 이야기(story.html)가 같이 쓴다.
// 배치와 버튼 자리는 두 화면이 똑같다. 자동으로 넘어가지 않는다.
(function () {
  var set = null, settings = null, idx = 0, voiceOK = false;
  var $ = function (id) { return document.getElementById(id); };
  var stepView = $('stepView'), endView = $('endView');

  document.querySelectorAll('.home-btn').forEach(function (b) {
    UI.longPress(b, function () { Speak.stop(); location.href = UI.homeURL(); });
  });
  UI.fullscreenOnFirstTouch();
  UI.addRestButton(function () { return { idx: idx, end: !endView.hidden }; });

  function speakVisible() { return voiceOK && settings.speak !== 'off'; }
  function textOnly(card) { return !card.symbol && !card.photo; }

  function render(autoSpeak) {
    var card = set.cards[idx];
    var dots = $('dots');
    dots.innerHTML = '';
    set.cards.forEach(function (_, i) {
      var d = document.createElement('span');
      if (i === idx) d.className = 'now';
      dots.appendChild(d);
    });
    // 글자 카드는 카드 안에 글자가 있으므로 아래 문구는 비운다(읽기 버튼은 그대로)
    $('text').textContent = textOnly(card) ? '' : (card.text || '');
    $('text').hidden = textOnly(card);
    $('prevBtn').classList.toggle('gone', idx === 0);
    $('prevBtn').disabled = idx === 0;
    $('speakBtn').hidden = !speakVisible() || !card.text;
    var holder = $('card');
    return UI.cardMedia(card, settings).then(function (m) {
      if (set.cards[idx] !== card) return;
      holder.innerHTML = '';
      holder.appendChild(m);
      UI.swap(holder);
      if (autoSpeak && speakVisible() && settings.speak === 'auto') Speak.say(card.text);
    });
  }

  function showEnd() {
    Speak.stop();
    stepView.hidden = true;
    endView.hidden = false;
    UI.swap(endView.querySelector('.end-body'));
  }

  $('nextBtn').addEventListener('click', function () {
    if (idx < set.cards.length - 1) { idx++; render(true); }
    else showEnd();
  });
  $('prevBtn').addEventListener('click', function () {
    if (idx > 0) { idx--; render(true); }
  });
  $('speakBtn').addEventListener('click', function () { Speak.say(set.cards[idx].text); });
  $('againBtn').addEventListener('click', function () {
    idx = 0;
    endView.hidden = true;
    stepView.hidden = false;
    render(true);
  });

  Store.onSettings(function (s) { settings = s; UI.applySettings(s); if (!stepView.hidden) render(false); });

  Promise.all([UI.loadCurrentSet(), Store.getSettings()]).then(function (r) {
    set = r[0]; settings = r[1];
    UI.applySettings(settings);
    if (!set || !set.cards || !set.cards.length) { location.replace('index.html'); return; }
    document.title = set.title;
    // '쉬고 싶어요'에서 돌아왔으면 보던 카드(또는 끝 화면)로
    var back = UI.takeRestore();
    if (back && typeof back.idx === 'number' && back.idx < set.cards.length) idx = back.idx;
    if (back && back.end) { showEnd(); return; }
    stepView.hidden = false;
    render(false);
    // 한국어 음성이 있을 때만 읽기 버튼을 보인다
    Speak.available.then(function (ok) {
      voiceOK = ok;
      var card = set.cards[idx];
      $('speakBtn').hidden = !speakVisible() || !card.text;
      if (ok && settings.speak === 'auto' && !stepView.hidden) Speak.say(card.text);
    });
  });
})();
