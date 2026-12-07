// 프로필 화면의 '마음' 설정: 기분 고르기. (2단계 진정 방법도 이 파일에 붙는다)
(function () {
  var el = UI.el;

  function radioRow(legend, name, opts, value, note) {
    var fs = el('fieldset', 'set-row');
    fs.appendChild(el('legend', '', legend));
    var seg = el('div', 'seg');
    opts.forEach(function (o) {
      var lab = el('label');
      var r = document.createElement('input');
      r.type = 'radio';
      r.name = name;
      r.value = String(o[0]);
      r.checked = String(value) === String(o[0]);
      lab.append(r, document.createTextNode(o[1]));
      seg.appendChild(lab);
    });
    fs.appendChild(seg);
    if (note) fs.appendChild(el('p', 'set-note', note));
    return fs;
  }

  function photoRow(item, key, onSet, onClear) {
    var row = el('div', 'photo-row');
    var img = document.createElement('img');
    img.alt = '';
    img.src = symbolURL(item.symbol);
    if (key) Store.photoURL(key).then(function (u) { if (u) img.src = u; });
    var name = el('span', 'pr-name', item.text);
    var inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.hidden = true;
    var put = el('button', 'tbtn small', key ? '사진 바꾸기' : '사진 넣기');
    put.type = 'button';
    put.addEventListener('click', function () { inp.value = ''; inp.click(); });
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      UI.shrinkPhoto(f).then(Store.putPhoto).then(onSet, function () { alert('이 사진은 열 수 없습니다.'); });
    });
    row.append(img, name, put, inp);
    if (key) {
      var clr = el('button', 'tbtn small', '그림으로 되돌리기');
      clr.type = 'button';
      clr.addEventListener('click', onClear);
      row.appendChild(clr);
    }
    return row;
  }

  // ---- 기분 고르기 ----
  var feel = el('section', 'mk-section pf-card');
  feel.id = 'pfFeelings';
  document.getElementById('areaSections').appendChild(feel);

  function drawFeelings(s) {
    feel.innerHTML = '';
    feel.appendChild(el('h2', '', '마음 · 기분 고르기'));
    feel.appendChild(el('p', 'set-note', '고른 기분은 저장하지 않습니다. \'모르겠어요\' 카드는 항상 같이 나옵니다.'));
    feel.appendChild(radioRow('한 화면의 기분 카드 수', 'moodCount', [[2, '2장'], [4, '4장'], [6, '6장']], s.moodCount));

    if (s.moodCount < 6) {
      var fs = el('fieldset', 'set-row');
      var shown = CARDS.moodsFor(s).map(function (m) { return m.id; });
      fs.appendChild(el('legend', '', s.moodCount + '장일 때 보일 카드'));
      var seg = el('div', 'seg checks');
      CARDS.moods.forEach(function (m) {
        var lab = el('label');
        var c = document.createElement('input');
        c.type = 'checkbox';
        c.value = m.id;
        c.checked = shown.indexOf(m.id) >= 0;
        c.addEventListener('change', function () {
          var picked = Array.prototype.filter.call(seg.querySelectorAll('input'), function (x) { return x.checked; })
            .map(function (x) { return x.value; });
          // 정한 수보다 많이 고르면 가장 먼저 고른 것을 뺀다
          var before = (s.moodCards || []).filter(function (id) { return picked.indexOf(id) >= 0; });
          picked.forEach(function (id) { if (before.indexOf(id) < 0) before.push(id); });
          while (before.length > s.moodCount) before.shift();
          PF.save({ moodCards: before }).then(function () { drawFeelings(PF.get()); });
        });
        lab.append(c, document.createTextNode(m.text));
        seg.appendChild(lab);
      });
      fs.appendChild(seg);
      fs.appendChild(el('p', 'set-note', s.moodCount + '장을 고르세요. 모자라면 앞에서부터 채웁니다.'));
      feel.appendChild(fs);
    }

    var bfs = el('fieldset', 'set-row');
    bfs.appendChild(el('legend', '', '몸과 주변'));
    var blab = el('label', 'check-line');
    var bc = document.createElement('input');
    bc.type = 'checkbox';
    bc.dataset.key = 'bodyCards';
    bc.checked = !!s.bodyCards;
    blab.append(bc, document.createTextNode(' 첫 화면 아래에 \'몸이 불편해요\' 버튼 보이기'));
    bfs.appendChild(blab);
    bfs.appendChild(el('p', 'set-note', '시끄러워요 · 눈이 부셔요 · 아파요 · 배고파요 · 화장실 가고 싶어요 · 더워요'));
    feel.appendChild(bfs);

    var pfs = el('fieldset', 'set-row');
    pfs.appendChild(el('legend', '', '표정 사진'));
    pfs.appendChild(el('p', 'set-note', '아이 자신의 표정 사진으로 바꿀 수 있습니다. 사진은 이 기기 안에만 저장됩니다.'));
    var photos = s.moodPhotos || {};
    CARDS.moods.concat([CARDS.moodUnknown]).forEach(function (m) {
      pfs.appendChild(photoRow(m, photos[m.id], function (key) {
        var p = Object.assign({}, PF.get().moodPhotos || {});
        p[m.id] = key;
        PF.save({ moodPhotos: p }).then(function () { drawFeelings(PF.get()); });
      }, function () {
        var p = Object.assign({}, PF.get().moodPhotos || {});
        delete p[m.id];
        PF.save({ moodPhotos: p }).then(Store.gcPhotos).then(function () { drawFeelings(PF.get()); });
      }));
    });
    feel.appendChild(pfs);
  }

  PF.sections.push({ draw: drawFeelings });

  // ---- 나만의 진정 방법 (프로필마다 따로) ----
  var calm = el('section', 'mk-section pf-card');
  calm.id = 'pfCalm';
  document.getElementById('areaSections').appendChild(calm);
  var pendingPhoto = null;   // 새 카드에 넣을 사진(더하기 전)

  function drawCalm(s) {
    calm.innerHTML = '';
    calm.appendChild(el('h2', '', '마음 · 나만의 진정 방법'));
    calm.appendChild(el('p', 'set-note', '이 아이에게 보일 카드를 셋에서 여섯 장 고르세요. 하나도 고르지 않으면 기본 넷(물 마시기 · 조용한 곳에 가기 · 천천히 숨 쉬기 · 헤드폰 쓰기)이 나옵니다.'));
    var chosen = (s.calmCards || []).slice();
    var all = CARDS.calmAll(s);
    var count = el('p', 'hint');
    function setCount() {
      var n = chosen.length;
      count.className = 'hint' + (n > 0 && n < 3 ? ' warn' : '');
      count.textContent = n === 0 ? '고른 카드 없음 — 기본 넷이 나옵니다.'
        : (n < 3 ? '지금 ' + n + '장 — 셋 이상 고르세요.' : '지금 ' + n + '장');
    }
    var list = el('div', 'calm-list');
    all.forEach(function (c) {
      var row = photoRow(c, c.photo, function (key) {
        var st = PF.get();
        if (c.custom) {
          var cu = (st.calmCustom || []).map(function (x) { return x.id === c.id ? Object.assign({}, x, { photo: key }) : x; });
          PF.save({ calmCustom: cu }).then(function () { drawCalm(PF.get()); });
        } else {
          var p = Object.assign({}, st.calmPhotos || {});
          p[c.id] = key;
          PF.save({ calmPhotos: p }).then(function () { drawCalm(PF.get()); });
        }
      }, function () {
        var st = PF.get();
        if (c.custom) {
          var cu = (st.calmCustom || []).map(function (x) { return x.id === c.id ? Object.assign({}, x, { photo: null }) : x; });
          PF.save({ calmCustom: cu }).then(Store.gcPhotos).then(function () { drawCalm(PF.get()); });
        } else {
          var p = Object.assign({}, st.calmPhotos || {});
          delete p[c.id];
          PF.save({ calmPhotos: p }).then(Store.gcPhotos).then(function () { drawCalm(PF.get()); });
        }
      });
      if (c.custom && !c.symbol) {
        // 교사가 더한 카드는 그림 대신 글자. '그림으로 되돌리기' 대신 '사진 빼기'
        var clr = row.querySelectorAll('.tbtn')[1];
        if (clr) clr.textContent = '사진 빼기';
        if (!c.photo) { var im = row.querySelector('img'); im.replaceWith(el('span', 'pr-textthumb', '글자')); }
        var del = el('button', 'tbtn small danger', '카드 지우기');
        del.type = 'button';
        del.addEventListener('click', function () {
          if (!confirm('「' + c.text + '」 카드를 지울까요?')) return;
          var st = PF.get();
          PF.save({
            calmCustom: (st.calmCustom || []).filter(function (x) { return x.id !== c.id; }),
            calmCards: (st.calmCards || []).filter(function (id) { return id !== c.id; })
          }).then(Store.gcPhotos).then(function () { drawCalm(PF.get()); });
        });
        row.appendChild(del);
      }
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.className = 'calm-check';
      cb.value = c.id;
      cb.checked = chosen.indexOf(c.id) >= 0;
      cb.setAttribute('aria-label', c.text + ' 보이기');
      cb.addEventListener('change', function () {
        if (cb.checked && chosen.indexOf(c.id) < 0) chosen.push(c.id);
        if (!cb.checked) chosen = chosen.filter(function (id) { return id !== c.id; });
        PF.save({ calmCards: chosen.slice() });
        setCount();
        lockSix();
      });
      row.insertBefore(cb, row.firstChild);
      list.appendChild(row);
    });
    function lockSix() {
      list.querySelectorAll('.calm-check').forEach(function (x) { x.disabled = !x.checked && chosen.length >= 6; });
    }
    calm.appendChild(list);
    calm.appendChild(count);
    setCount();
    lockSix();

    // 새 카드 더하기: 글자(필수) + 사진(고르면)
    var add = el('div', 'calm-add');
    var label = el('label', 'field-label', '새 카드');
    var txt = document.createElement('input');
    txt.className = 'text-input';
    txt.type = 'text';
    txt.maxLength = 20;
    txt.placeholder = '예: 선생님 옆에 앉기';
    txt.id = 'calmNewText';
    label.htmlFor = 'calmNewText';
    var inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.hidden = true;
    var photoBtn = el('button', 'tbtn small', pendingPhoto ? '사진 골랐음 ✓' : '사진 고르기 (없어도 됨)');
    photoBtn.type = 'button';
    photoBtn.addEventListener('click', function () { inp.value = ''; inp.click(); });
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      UI.shrinkPhoto(f).then(Store.putPhoto).then(function (k) { pendingPhoto = k; photoBtn.textContent = '사진 골랐음 ✓'; });
    });
    var addBtn = el('button', 'tbtn primary small', '카드 더하기');
    addBtn.type = 'button';
    var msg = el('p', 'hint');
    addBtn.addEventListener('click', function () {
      var t = txt.value.trim();
      if (!t) { msg.className = 'hint warn'; msg.textContent = '카드 글자를 쓰세요.'; return; }
      var st = PF.get();
      var card = { id: Store.uid('c'), text: t, photo: pendingPhoto };
      var ids = (st.calmCards || []).slice();
      if (ids.length < 6) ids.push(card.id);
      pendingPhoto = null;
      PF.save({ calmCustom: (st.calmCustom || []).concat([card]), calmCards: ids }).then(function () { drawCalm(PF.get()); });
    });
    add.append(label, txt, photoBtn, inp, addBtn, msg);
    calm.appendChild(add);
  }
  PF.sections.push({ draw: drawCalm });
  window.PFMIND = { radioRow: radioRow, photoRow: photoRow };
})();
