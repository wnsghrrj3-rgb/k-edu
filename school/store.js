/* 작업 내용 서버 저장 — 학교 일지, 주간 학습 계획에서 고친 칸, 수학박사, 한 해 행사에 단 할 일을 서버에 두어
   어느 컴퓨터에서 열어도 같은 내용이 보이게 한다. 로그인하지 않았거나(둘러보기) 서버가 안 되면 그 컴퓨터에만 남는다.
   get/many 가 돌려주는 값: undefined = 서버를 못 씀(내 컴퓨터 것을 쓴다) · null = 서버에 아직 없음 · 그 밖 = 서버 내용 */
window.SchoolStore=(function(){
  var db=null,on=false,timers={},pending={},el=null;
  function say(t,bad){if(!el)return;el.textContent=t;el.style.color=bad?'#d93a24':''}
  function hm(){var d=new Date();return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0')}
  function fail(e){var m=(e&&e.message)||'';if(/does not exist|schema cache|PGRST202/.test(m+((e&&e.code)||''))){on=false;say('서버 저장 표가 아직 없어 이 컴퓨터에만 남습니다.',true)}else say('서버에 저장하지 못했습니다. 이 컴퓨터에는 남아 있습니다.',true)}
  function send(kind,key){var body=pending[kind+'|'+key];delete pending[kind+'|'+key];delete timers[kind+'|'+key];
    return db.rpc('sch_store_set',{p_kind:kind,p_key:key,p_body:body}).then(function(r){if(r.error)throw r.error;say('서버에 저장됨 '+hm())}).catch(fail)}
  return {
    init:function(d,guest,statusEl){db=d;on=!guest&&!!d;el=statusEl||null;if(!on&&el)say('둘러보기에서는 이 컴퓨터에만 남습니다.')},
    on:function(){return on},
    get:function(kind,key){if(!on)return Promise.resolve(undefined);return db.rpc('sch_store_get',{p_kind:kind,p_key:key}).then(function(r){if(r.error)throw r.error;return r.data?r.data.body:null}).catch(function(e){fail(e);return undefined})},
    many:function(kind,prefix){if(!on)return Promise.resolve(undefined);return db.rpc('sch_store_many',{p_kind:kind,p_prefix:prefix}).then(function(r){if(r.error)throw r.error;return r.data||{}}).catch(function(e){fail(e);return undefined})},
    set:function(kind,key,body){if(!on)return;var k=kind+'|'+key;pending[k]=body===undefined?null:body;clearTimeout(timers[k]);say('저장하는 중');timers[k]=setTimeout(function(){send(kind,key)},700)},
    flush:function(){var ps=[];Object.keys(timers).forEach(function(k){clearTimeout(timers[k]);var i=k.indexOf('|');ps.push(send(k.slice(0,i),k.slice(i+1)))});return Promise.all(ps)}
  };
})();
addEventListener('pagehide',function(){try{SchoolStore.flush()}catch(e){}});
