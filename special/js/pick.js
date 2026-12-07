// 카드 여러 장 중 하나를 누르는 화면(기분 · 진정 방법 · 선택판 · 같은 그림 찾기)이 같이 쓰는 조각.
// 카드는 버튼 하나. 그림(또는 사진) 아래에 글자가 항상 같이 있다. 끌어다 놓기 없음.
(function () {
  var el = function (t, c, x) { return UI.el(t, c, x); };

  // n 장을 화면 방향에 맞게 줄·칸으로 나눈다
  function layout(box, n) {
    var land = innerWidth >= innerHeight;
    var cols;
    if (land) cols = n <= 4 ? n : Math.ceil(n / 2);
    else cols = n <= 2 ? n : (n <= 4 ? 2 : (n <= 6 ? 2 : 3));
    var rows = Math.ceil(n / cols);
    box.style.setProperty('--cols', cols);
    box.style.setProperty('--rows', rows);
  }

  // item: { id, text, symbol, photo, bg }
  function card(item, settings, onPick) {
    var b = el('button', 'pick-card');
    b.type = 'button';
    b.dataset.id = item.id;
    if (item.bg) b.style.background = item.bg;
    var art = el('span', 'pick-art');
    b.appendChild(art);
    b.appendChild(el('span', 'pick-text', item.text));
    // 그림도 사진도 없는 카드(교사가 글자만 넣은 카드)는 글자만 크게
    if (!item.symbol && !item.photo) b.classList.add('textonly');
    else UI.cardMedia({ symbol: item.symbol, photo: item.photo }, settings).then(function (m) { art.appendChild(m); });
    if (onPick) b.addEventListener('click', function () { onPick(item, b); });
    return b;
  }

  function grid(box, items, settings, onPick) {
    box.innerHTML = '';
    items.forEach(function (it) { box.appendChild(card(it, settings, onPick)); });
    layout(box, items.length);
    return box;
  }

  // 가운데 크게: holder(.card) 안에 그림, 글자는 caption 에
  function big(holder, textEl, item, settings) {
    if (item.bg) holder.style.background = item.bg; else holder.style.background = '';
    var textOnly = !item.symbol && !item.photo;
    textEl.textContent = textOnly ? '' : item.text;
    textEl.hidden = textOnly;
    return UI.cardMedia({ symbol: item.symbol, photo: item.photo, text: item.text }, settings).then(function (m) {
      holder.innerHTML = '';
      holder.appendChild(m);
      UI.swap(holder);
    });
  }

  addEventListener('resize', function () {
    document.querySelectorAll('.pick-grid').forEach(function (g) { layout(g, g.children.length); });
  });

  window.PICK = { grid: grid, card: card, big: big, layout: layout };
})();
