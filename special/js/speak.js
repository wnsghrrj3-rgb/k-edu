// 읽어 주기: 브라우저 음성합성(ko-KR). 한국어 음성이 없으면 available 이 false 가 되고 버튼을 숨긴다.
(function () {
  var voice = null;
  var has = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

  function pick() {
    var vs = window.speechSynthesis.getVoices() || [];
    voice = vs.find(function (v) {
      return (v.lang || '').replace('_', '-').toLowerCase().indexOf('ko') === 0;
    }) || null;
    return !!voice;
  }

  var available = new Promise(function (resolve) {
    if (!has) return resolve(false);
    if (pick()) return resolve(true);
    var done = false;
    function finish() { if (!done) { done = true; resolve(pick()); } }
    window.speechSynthesis.addEventListener('voiceschanged', finish);
    setTimeout(finish, 1500);
  });

  function say(text) {
    if (!voice || !text) return;
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = 'ko-KR';
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  }

  function stop() { if (has) window.speechSynthesis.cancel(); }

  window.Speak = { available: available, say: say, stop: stop };
})();
