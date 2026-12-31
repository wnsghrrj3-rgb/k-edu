/* 작은 문 — 홈에 입구가 없는 것들을 준호가 수시로 확인하려고 둔 오른쪽 가장자리 문 (2026-12-30 준호)
   보이는 때: 주인 계정으로 로그인했을 때만. 그 밖의 방문자·학생·학부모에게는 아무것도 그리지 않는다.
   (2026-12-31 준호 「로그인을 하고 들어갈 수 있어야지」 — 주소 뒤에 ?doors=1 을 붙여 여는 길은 없앴다)
   이름은 한 번씩만 둔다. 안쪽 화면 목록은 두지 않는다(2026-12-31 준호 「밑에 것들은 없애도 될거 같은데」). 나중에 통째로 지울 임시 문. */
(function(){
  'use strict';
  var OWNER = 'wnsghrrj@sen.go.kr';
  var GROUPS = [
    { name: '놀이', items: [
      ['케이모션', '/kmotion/'],
      ['수학 놀이터', '/math/play/'],
      ['영어 원더랜드', '/english/play/'],
      ['시간 탐험대', '/kworld/scenes.html'],
      ['케이히스토리', '/kworld/'],
      ['케이스튜디오', '/kstudio/'],
      ['케이원더', '/wonder/']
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
      '';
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
        panel.appendChild(link(it));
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
