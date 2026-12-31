/* 학교 업무 앱 문지기 — 교사 화면은 로그인한 교사만 본다. 로그인하지 않았으면 내용을 그리기 전에 로그인 화면으로 보낸다.
   학부모가 보는 화면(/school/after/)에는 이 문지기를 넣지 않고, 그 화면에서는 교사 화면으로 가는 길을 두지 않는다.
    로그인 안 했으면 학교 업무 로그인 화면으로, 교사 확인이 안 됐으면 안내만 보여 준다.
   화면을 가리는 것일 뿐이고, 진짜 잠금은 서버(RLS·함수 안 권한 확인)가 한다. */
(function(){
  var veil=document.createElement('style');veil.textContent='body{visibility:hidden!important}';document.documentElement.appendChild(veil);
  function show(){if(veil.parentNode)veil.parentNode.removeChild(veil);var v=document.getElementById('veil');if(v&&v.parentNode)v.parentNode.removeChild(v)}
  function load(src){return new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
  function cover(title,body,label,href){
    function paint(){show();var d=document.createElement('div');d.setAttribute('style','position:fixed;inset:0;z-index:99999;background:#1d2b5c;color:#fff;display:grid;place-items:center;padding:24px;font-family:"IBM Plex Sans KR","Malgun Gothic",sans-serif');
      d.innerHTML='<div style="max-width:30em"><div style="font-family:Hahmlet,serif;font-size:30px;font-weight:800;margin-bottom:12px">'+title+'</div><p style="line-height:1.7;opacity:.85;margin:0 0 22px">'+body+'</p><a href="'+href+'" style="display:inline-block;background:#fff;color:#1d2b5c;font-weight:700;text-decoration:none;padding:12px 20px;border-radius:10px">'+label+'</a></div>';
      document.body.appendChild(d)}
    if(document.body)paint();else document.addEventListener('DOMContentLoaded',paint)}
  var p=Promise.resolve();
  if(!window.supabase)p=p.then(function(){return load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2')});
  if(typeof window.getKeduDb!=='function')p=p.then(function(){return load('/kedu_config.js')});
  window.schoolReady=p.then(function(){var db=window.getKeduDb();
    return db.auth.getSession().then(function(r){var s=r&&r.data&&r.data.session;
      if(!s){location.replace('/school/login/?next='+encodeURIComponent(location.pathname+location.search));return new Promise(function(){})}
      return db.from('teachers').select('approval').eq('user_id',s.user.id).maybeSingle().then(function(q){var row=q&&q.data;
        if(q&&q.error){cover('연결을 확인해 주세요','교사 확인 정보를 불러오지 못했습니다. 잠시 뒤 새로 고쳐 주세요.','새로 고침',location.pathname+location.search);return null}
        if(!row){cover('교사 계정이 아닙니다','이 앱은 학교에서 확인한 선생님만 쓸 수 있습니다. 다른 계정으로 들어와 주세요.','다른 계정으로 로그인','/school/login/?out=1');return null}
        if(row.approval==='pending'||row.approval==='rejected'){cover('교사 확인을 기다리는 중입니다','가입은 끝났고, 관리자가 확인하면 열립니다.','다시 확인',location.pathname+location.search);return null}
        try{var k='school:attend:'+s.user.id,d=new Date(),day=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),old=null;try{old=JSON.parse(localStorage.getItem(k))}catch(e){}
          window.schoolAttend=(old&&old.day===day)?Promise.resolve(old):db.rpc('sch_attend_touch').then(function(r){if(r.error||!r.data)return null;var v={day:day,at:r.data.at,fresh:r.data.new};try{localStorage.setItem(k,JSON.stringify({day:day,at:r.data.at}))}catch(e){}return v}).catch(function(){return null})}catch(e){}
        show();load('/school/bell.js').catch(function(){});return s})})}).catch(function(){cover('연결을 확인해 주세요','인터넷이 불안정합니다. 잠시 뒤 새로 고쳐 주세요.','새로 고침',location.pathname+location.search);return null});
})();
