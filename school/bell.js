/* 메신저 새 메시지 살피기 — 문지기(gate.js)가 교사 화면마다 부른다. 안 읽은 수를 [data-msgn] 자리에 적고, 새로 오면 오른쪽 아래에 한 줄 띄운다.
   교실 전자칠판에 화면이 떠 있을 수 있어 누가 보냈는지만 알리고 내용은 보이지 않는다. 앱을 닫은 동안에는 울리지 않는다(웹 푸시가 아님). */
(function(){
  if(window.schoolBell)return;
  var after=null,t=null,stop=false,title=document.title,box=null;
  var css=document.createElement('style');css.textContent='.msgpop{position:fixed;right:16px;bottom:16px;z-index:9000;display:flex;align-items:center;gap:4px;background:#1d2b5c;color:#fff;border-radius:12px;box-shadow:0 6px 24px #10193655;font:500 15px/1.4 "IBM Plex Sans KR","Malgun Gothic",sans-serif;max-width:calc(100vw - 32px)}.msgpop a{color:#fff;text-decoration:none;padding:14px 4px 14px 16px}.msgpop button{background:none;border:0;color:#fff;min-width:44px;min-height:44px;font-size:18px}@media print{.msgpop{display:none}}';document.head.appendChild(css);
  function paint(n){[].forEach.call(document.querySelectorAll('[data-msgn]'),function(e){e.hidden=!n;e.textContent=n>99?'99+':n;e.setAttribute('aria-label','안 읽은 메시지 '+n+'개')});
    document.title=(n?'('+n+') ':'')+title;try{if(navigator.setAppBadge)n?navigator.setAppBadge(n):navigator.clearAppBadge()}catch(e){}}
  function pop(m,cnt){var text=(m.from||'선생님')+' 선생님이 메시지를 보냈습니다'+(cnt>1?' 외 '+(cnt-1)+'건':''),url='/school/msg/?r='+m.room;
    if(box)box.remove();box=document.createElement('div');box.className='msgpop';box.setAttribute('role','status');var a=document.createElement('a');a.href=url;a.textContent='💬 '+text;var x=document.createElement('button');x.type='button';x.textContent='×';x.setAttribute('aria-label','닫기');x.onclick=function(){box.remove();box=null};box.appendChild(a);box.appendChild(x);
    if(location.pathname.indexOf('/school/msg')===0)box=null;   // 메신저 화면에서는 목록의 빨간 수로 보인다(보내기 단추를 가리지 않게)
    else document.body.appendChild(box);var b=box;setTimeout(function(){if(b&&box===b){b.remove();box=null}},12000);
    if(document.hidden&&window.Notification&&Notification.permission==='granted'&&navigator.serviceWorker)navigator.serviceWorker.getRegistration('/school/').then(function(r){if(r)r.showNotification('학교 업무',{body:text,icon:'/school/icon-192.png',tag:'msg-'+m.id,data:{url:url}})}).catch(function(){})}
  function tick(){clearTimeout(t);if(stop)return Promise.resolve();
    return window.getKeduDb().rpc('sch_msg_poll',{p_after:after}).then(function(r){
      if(r.error){if(/does not exist|schema cache|PGRST202/.test((r.error.message||'')+(r.error.code||'')))stop=true;return}
      var d=r.data;if(!d)return;paint(d.n);var N=(d['new']||[]).filter(function(m){return !(window.schoolRoom&&window.schoolRoom===m.room&&!document.hidden)});
      if(N.length)pop(N[N.length-1],N.length);after=Math.max(after||0,d.max||0)})
      .catch(function(){}).then(function(){if(!stop)t=setTimeout(tick,document.hidden?60000:15000)})}
  document.addEventListener('visibilitychange',function(){if(!document.hidden)tick()});
  window.schoolBell={tick:tick};
  window.schoolReady.then(function(s){if(s)tick()});
})();
