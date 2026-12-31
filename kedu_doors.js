/* 작은 문 — 홈에 입구가 없는 것들을 준호가 수시로 확인하려고 둔 오른쪽 가장자리 문 (2026-12-30 준호)
   보이는 때: 주인 계정으로 로그인했을 때만. 그 밖의 방문자·학생·학부모에게는 아무것도 그리지 않는다.
   (2026-12-31 준호 「로그인을 하고 들어갈 수 있어야지」 — 주소 뒤에 ?doors=1 을 붙여 여는 길은 없앴다)
   모양: 이름은 한 번씩만. 안쪽 화면이 더 있는 것은 이름 옆 ＋ 를 눌러야 펼쳐진다(처음엔 다 접혀 있음).
   (2026-12-31 준호 「위에 놓았는데 또 밑에 주르륵 펼쳐놨어」) 새 문은 GROUPS 에 한 줄, 안쪽 화면은 그 줄의 셋째 칸에. */
(function(){
  'use strict';
  var OWNER = 'wnsghrrj@sen.go.kr';
  var GROUPS = [
    { name: '놀이', items: [
      ['케이모션', '/kmotion/'],
      ['수학 놀이터', '/math/play/', [
        ['물고기 세어 담기', '/math/play/count/'],
        ['낚시 섬', '/math/play/fish/'],
        ['번쩍 궤짝과 불꽃', '/math/play/flash/'],
        ['광장 섬', '/math/play/island/'],
        ['배 기차 떠나보내기', '/math/play/line/'],
        ['창고 문 열어 주기', '/math/play/match/'],
        ['열 개 한 판', '/math/play/pack/'],
        ['둘씩 한 접시', '/math/play/plates/'],
        ['들락날락 동물 집', '/math/play/ride/'],
        ['손님에게 담아 주기', '/math/play/serve/'],
        ['두 배에 나눠 싣기', '/math/play/split/'],
        ['저울에 올려 보기', '/math/play/weigh/'],
        ['다리 놓기 2D 견본', '/math/play/sample2d/']
      ]],
      ['영어 원더랜드', '/english/play/'],
      ['시간 탐험대', '/kworld/scenes.html', [
        ['청산리 — 엿새', '/kworld/cheongsan/'],
        ['성을 지켜라', '/kworld/fort/'],
        ['장날', '/kworld/market/']
      ]],
      ['케이히스토리', '/kworld/'],
      ['케이스튜디오', '/kstudio/'],
      ['케이원더', '/wonder/', [
        ['오로라', '/wonder/aurora/'],
        ['깊은 바다', '/wonder/deepsea/'],
        ['토성 고리 속', '/wonder/saturn/'],
        ['태양 가까이', '/wonder/sun/'],
        ['달 만들기', '/wonder/moon/'],
        ['폭풍 만들기', '/wonder/storm/'],
        ['자라는 결정', '/wonder/crystal/'],
        ['혈관 속', '/wonder/blood/'],
        ['점점 작아지기', '/wonder/shrink/']
      ]]
    ]},
    { name: '따로 가는 것', items: [
      ['케이키즈', '/kids/'],
      ['특별한 수업', '/special/'],
      ['금성프로젝트', '/school/'],
      ['기억의 자리', '/labs/memory/']
    ]}
  ];

  function isOwner(){
    try {
      if (typeof getKeduDb !== 'function') return Promise.resolve(false);
      return getKeduDb().auth.getSession().then(function(r){
        var u = r && r.data && r.data.session && r.data.session.user;
        return !!(u && u.email && u.email.toLowerCase() === OWNER);
      }).catch(function(){ return false; });
    } catch(e){ return Promise.resolve(false); }
  }

  function link(it){
    var a = document.createElement('a'); a.href = it[1]; a.textContent = it[0]; return a;
  }

  function draw(){
    if (document.getElementById('kd-doors')) return;
    var css = document.createElement('style');
    css.textContent =
      '#kd-doors{position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:900;font-family:inherit}' +
      '#kd-tab{display:block;border:0;cursor:pointer;background:#1f2a44;color:#fff;font-size:13px;font-weight:700;' +
        'padding:14px 7px;border-radius:10px 0 0 10px;writing-mode:vertical-rl;letter-spacing:2px;opacity:.55;transition:opacity .15s}' +
      '#kd-tab:hover,#kd-doors.open #kd-tab{opacity:1}' +
      '#kd-panel{display:none;position:absolute;right:100%;top:50%;transform:translateY(-50%);width:190px;max-height:78vh;overflow:auto;' +
        'background:#fff;color:#1f2a44;border:1px solid #d9deea;border-radius:12px 0 0 12px;box-shadow:0 8px 28px rgba(20,30,60,.18);padding:8px 10px}' +
      '#kd-doors.open #kd-panel{display:block}' +
      '#kd-panel h4{margin:10px 0 4px;font-size:12px;font-weight:700;color:#6b7690}' +
      '#kd-panel h4:first-child{margin-top:2px}' +
      '#kd-panel a{display:block;padding:6px 8px;border-radius:8px;font-size:14px;color:#1f2a44;text-decoration:none}' +
      '#kd-panel a:hover,#kd-panel a:focus{background:#eef2fb}' +
      '#kd-panel .kd-row{display:flex;align-items:center}#kd-panel .kd-row a{flex:1}' +
      '#kd-panel .kd-more{flex:none;width:32px;height:32px;border:0;border-radius:8px;background:none;color:#6b7690;font-size:15px;cursor:pointer}' +
      '#kd-panel .kd-more:hover{background:#eef2fb}' +
      '#kd-panel .kd-sub{margin:0 0 4px 10px;border-left:2px solid #e3e8f3;padding-left:4px}' +
      '#kd-panel .kd-sub a{font-size:13px;padding:5px 8px}';
    document.head.appendChild(css);

    var box = document.createElement('div');
    box.id = 'kd-doors';
    var tab = document.createElement('button');
    tab.id = 'kd-tab'; tab.type = 'button'; tab.textContent = '작은 문';
    tab.setAttribute('aria-expanded', 'false');
    var panel = document.createElement('div');
    panel.id = 'kd-panel';
    GROUPS.forEach(function(g){
      var h = document.createElement('h4'); h.textContent = g.name; panel.appendChild(h);
      g.items.forEach(function(it){
        var row = document.createElement('div'); row.className = 'kd-row';
        row.appendChild(link(it));
        panel.appendChild(row);
        if (!it[2]) return;
        var sub = document.createElement('div'); sub.className = 'kd-sub'; sub.hidden = true;
        it[2].forEach(function(s){ sub.appendChild(link(s)); });
        var more = document.createElement('button');
        more.type = 'button'; more.className = 'kd-more'; more.textContent = '＋';
        more.setAttribute('aria-expanded', 'false');
        more.setAttribute('aria-label', it[0] + ' 안쪽 화면 펼치기');
        more.addEventListener('click', function(){
          sub.hidden = !sub.hidden;
          more.textContent = sub.hidden ? '＋' : '－';
          more.setAttribute('aria-expanded', sub.hidden ? 'false' : 'true');
        });
        row.appendChild(more); panel.appendChild(sub);
      });
    });
    tab.addEventListener('click', function(){
      var on = box.classList.toggle('open');
      tab.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    document.addEventListener('click', function(e){
      if (!box.contains(e.target)) { box.classList.remove('open'); tab.setAttribute('aria-expanded', 'false'); }
    });
    box.appendChild(panel); box.appendChild(tab);
    document.body.appendChild(box);
  }

  function start(){
    isOwner().then(function(ok){ if (ok) draw(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
