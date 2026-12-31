/* 메신저 새 메시지 살피기와 알림 설정 — 문지기(gate.js)가 교사 화면마다 부른다.
   안 읽은 것이 있으면: [data-msgn] 자리의 빨간 수와 그 단추(.msgbtn)가 깜박이고, 그런 자리가 없는 화면에는 오른쪽 아래에 「안 읽은 메시지」 단추가 남는다. 다른 창을 보고 있으면 탭 이름도 깜박인다.
   새로 오면: 한 줄 띄움 · 소리 · 컴퓨터(휴대폰) 알림. 저마다 알림 설정(schoolBell.settings())에서 켜고 끈다 — 기기마다 따로 저장한다(교실 컴퓨터는 조용히, 내 휴대폰은 소리 나게).
   교실 전자칠판에 화면이 떠 있을 수 있어 누가 보냈는지만 알리고 내용은 보이지 않는다. 앱을 닫은 동안에는 울리지 않는다(웹 푸시가 아님). */
(function(){
  if(window.schoolBell)return;
  var KEY='school:bell',S={blink:true,pop:true,sound:false,os:false,again:0};
  try{var sv=JSON.parse(localStorage.getItem(KEY));if(sv)for(var q in S)if(typeof sv[q]===typeof S[q])S[q]=sv[q]}catch(e){}
  var after=null,t=null,stop=false,title=document.title,box=null,chip=null,N=0,told=Date.now(),flip=false,ac=null,dlg=null,MSG=location.pathname.indexOf('/school/msg')===0;
  var css=document.createElement('style');css.textContent=
    '.msgpop,.msgchip{position:fixed;right:16px;bottom:16px;z-index:9000;display:flex;align-items:center;gap:4px;background:#1d2b5c;color:#fff;border-radius:12px;box-shadow:0 6px 24px #10193655;font:500 15px/1.4 "IBM Plex Sans KR","Malgun Gothic",sans-serif;max-width:calc(100vw - 32px)}.msgpop a{color:#fff;text-decoration:none;padding:14px 4px 14px 16px}.msgpop button{background:none;border:0;color:#fff;min-width:44px;min-height:44px;font-size:18px}'+
    '.msgchip{z-index:8999;background:#d93a24;border-radius:999px;color:#fff;text-decoration:none;font-weight:700;padding:10px 16px}'+
    '@keyframes msgblink{0%,55%{opacity:1}75%{opacity:.25}100%{opacity:1}}@keyframes msgring{0%,55%{background:transparent}75%{background:#d93a24}100%{background:transparent}}'+
    '.msgon .msgchip,.msgon [data-msgn],.msgon .rooms .u{animation:msgblink 1.4s infinite}.msgon .msgbtn{animation:msgring 1.4s infinite}'+
    'dialog.msgset{border:0;border-radius:14px;padding:20px;width:min(440px,calc(100vw - 24px));color:#101936;font:400 16px/1.5 "IBM Plex Sans KR","Malgun Gothic",sans-serif}dialog.msgset::backdrop{background:#101936a6}.msgset h2{margin:0 0 4px;font:800 22px Hahmlet,serif}.msgset p{margin:0 0 10px;color:#5d6686;font-size:14px}.msgset label{display:flex;gap:12px;align-items:center;min-height:54px;border-top:1px solid #d9deec;padding:6px 0}.msgset label span{flex:1}.msgset small{display:block;color:#5d6686;font-size:13px}.msgset small.no{color:#d93a24}.msgset input{width:22px;height:22px;accent-color:#1d2b5c;flex:none}.msgset select{min-height:42px;border:1.5px solid #d9deec;border-radius:8px;background:#fff;font:inherit}.msgset .f{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}.msgset .f button{min-height:44px;padding:0 16px;border-radius:10px;border:1.5px solid #d9deec;background:#fff;font:inherit}.msgset .f .ok{background:#1d2b5c;border-color:#1d2b5c;color:#fff;font-weight:700}'+
    '@media print{.msgpop,.msgchip{display:none}}';document.head.appendChild(css);
  var osOk=function(){return !!(window.Notification&&Notification.permission==='granted')};
  function paint(){var n=N,E=document.querySelectorAll('[data-msgn]');
    [].forEach.call(E,function(e){e.hidden=!n;e.textContent=n>99?'99+':n;e.setAttribute('aria-label','안 읽은 메시지 '+n+'개')});
    document.documentElement.classList.toggle('msgon',!!n&&S.blink);
    // 메신저 단추가 없는 화면에는 작은 단추를 남겨 둔다
    if(n&&S.blink&&!E.length&&!MSG){if(!chip){chip=document.createElement('a');chip.className='msgchip';chip.href='/school/msg/';document.body.appendChild(chip)}chip.textContent='💬 안 읽은 메시지 '+n;chip.style.display=box?'none':''}else if(chip){chip.remove();chip=null}
    name();try{if(navigator.setAppBadge)n?navigator.setAppBadge(n):navigator.clearAppBadge()}catch(e){}}
  function name(){document.title=N?(S.blink&&document.hidden&&flip?'🔴 안 읽은 메시지 '+N:'('+N+') '+title):title}
  setInterval(function(){if(N&&S.blink&&document.hidden){flip=!flip;name()}},1000);
  // 소리: 브라우저는 한 번이라도 화면을 누른 뒤에만 소리를 허락한다
  function ring(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();[[880,0],[1175,.16]].forEach(function(x){var o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+x[1];o.frequency.value=x[0];g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.25,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+.35);o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+.4)})}catch(e){}}
  ['pointerdown','keydown'].forEach(function(k){addEventListener(k,function(){if(!S.sound)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}},{passive:true})});
  function shut(){if(box){box.remove();box=null;paint()}}
  function os(text,url,tag){if(!(S.os&&osOk()&&navigator.serviceWorker))return;navigator.serviceWorker.getRegistration('/school/').then(function(r){if(r)return r.showNotification('학교 업무',{body:text,icon:'/school/icon-192.png',tag:tag,renotify:true,silent:!S.sound,data:{url:url}})}).catch(function(){})}
  function tell(text,url,tag){told=Date.now();if(S.sound)ring();
    if(S.pop&&!MSG){if(box)box.remove();box=document.createElement('div');box.className='msgpop';box.setAttribute('role','status');var a=document.createElement('a');a.href=url;a.textContent='💬 '+text;var x=document.createElement('button');x.type='button';x.textContent='×';x.setAttribute('aria-label','닫기');x.onclick=shut;box.appendChild(a);box.appendChild(x);document.body.appendChild(box);var b=box;setTimeout(function(){if(box===b)shut()},12000)}
    if(document.hidden)os(text,url,tag)}
  function tick(){clearTimeout(t);if(stop)return Promise.resolve();
    return window.getKeduDb().rpc('sch_msg_poll',{p_after:after}).then(function(r){
      if(r.error){if(/does not exist|schema cache|PGRST202/.test((r.error.message||'')+(r.error.code||'')))stop=true;return}
      var d=r.data;if(!d)return;N=d.n;var L=(d['new']||[]).filter(function(m){return !(window.schoolRoom&&window.schoolRoom===m.room&&!document.hidden)}),m=L[L.length-1];
      if(m)tell((m.from||'선생님')+' 선생님이 메시지를 보냈습니다'+(L.length>1?' 외 '+(L.length-1)+'건':''),'/school/msg/?r='+m.room,'msg-'+m.id);
      else if(!N)told=Date.now();
      else if(S.again&&Date.now()-told>=S.again*60000)tell('안 읽은 메시지가 '+N+'개 있습니다','/school/msg/','msg-again');
      if(!N&&box)shut();after=Math.max(after||0,d.max||0);paint()})
      .catch(function(){}).then(function(){clearTimeout(t);if(!stop)t=setTimeout(tick,document.hidden?60000:15000)})}
  // ── 알림 설정 ──
  function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}told=Date.now();if(!S.pop)shut();paint()}
  function settings(){if(dlg)dlg.remove();dlg=document.createElement('dialog');dlg.className='msgset';dlg.setAttribute('aria-labelledby','msgsetT');
    var P=window.Notification?Notification.permission:'none',c=function(k,a,b,no){return '<label><span>'+a+'<small'+(no?' class="no"':'')+'>'+b+'</small></span><input type="checkbox" data-k="'+k+'" '+(S[k]&&!(k==='os'&&P!=='granted')?'checked':'')+(k==='os'&&(P==='denied'||P==='none')?' disabled':'')+'></label>'};
    dlg.innerHTML='<h2 id="msgsetT">메신저 알림 설정</h2><p>이 기기에만 적용됩니다. 교실 컴퓨터와 휴대폰을 다르게 둘 수 있습니다.</p>'+
      c('blink','안 읽은 메시지 깜박이기','읽을 때까지 빨간 수와 단추가 깜박입니다')+c('pop','새 메시지 한 줄 띄우기','화면 오른쪽 아래에 보낸 사람만 보입니다')+c('sound','소리 내기','수업 중에 울릴 수 있어 처음에는 꺼져 있습니다')+
      c('os','다른 창을 볼 때도 알리기',P==='denied'?'브라우저에서 알림이 막혀 있습니다. 주소창 왼쪽 단추에서 알림을 허용해 주세요':P==='none'?'이 기기에서는 쓸 수 없습니다. 아이폰은 홈 화면에 추가한 앱에서만 됩니다':'앱이 열려 있는 동안 컴퓨터 알림으로 뜹니다',P==='denied'||P==='none')+
      '<label><span>안 읽으면 다시 알리기<small>위에서 켠 방법으로 다시 알립니다</small></span><select data-k="again">'+[[0,'안 함'],[5,'5분마다'],[10,'10분마다'],[30,'30분마다']].map(function(x){return '<option value="'+x[0]+'"'+(S.again===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('')+'</select></label><div class="f"><button type="button" class="tr">소리 들어 보기</button><button type="button" class="ok">닫기</button></div>';
    dlg.onchange=function(e){var k=e.target.dataset.k;if(!k)return;if(k==='again')S.again=+e.target.value;
      else if(k==='os'&&e.target.checked&&Notification.permission!=='granted'){Notification.requestPermission().then(function(){S.os=osOk();save();settings()});return}else S[k]=e.target.checked;
      if(k==='sound'&&S.sound)ring();save()};
    dlg.querySelector('.tr').onclick=ring;dlg.querySelector('.ok').onclick=function(){dlg.close()};dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
    document.body.appendChild(dlg);dlg.showModal()}
  document.addEventListener('visibilitychange',function(){if(!document.hidden){flip=false;tick()}name()});
  window.schoolBell={tick:tick,settings:settings};
  window.schoolReady.then(function(s){if(s)tick()});
})();
