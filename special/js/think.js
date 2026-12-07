// 생각(같은 그림 찾기 · 나누기)이 같이 쓰는 작은 도구
(function () {
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  // 진행 점: 몇 번째 문제인지만 보인다(맞힌 수 · 틀린 수가 아님)
  function dots(box, n, now) {
    box.innerHTML = '';
    for (var i = 0; i < n; i++) {
      var d = document.createElement('span');
      if (i === now) d.className = 'now';
      box.appendChild(d);
    }
  }
  window.THINK = { shuffle: shuffle, dots: dots };
})();
