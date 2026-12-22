/* 둘러보기 — 로그인하지 않은 사람에게 보여 주는 보기 자료. 서버를 전혀 쓰지 않고 이 브라우저 안에서만 돈다.
   진짜 명단·신청·할 일은 여기 없다. 화면이 부르는 서버 함수와 같은 이름·같은 모양으로 답한다. */
(function(){
  var KEY='school:demo:v1',NAMES=['김하늘','박바다','이구름','최노을','정이슬','한별','오솔','강산'];
  function uid(){return 'd'+Math.random().toString(36).slice(2,10)}
  function day(n){var d=new Date();d.setDate(d.getDate()+n);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)}
  function load(){try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}}
  function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  async function state(){var s=load();if(s)return s;var cs=[];
    try{var r=await (await fetch('/school/after/preset_term.json')).json();cs=r.courses.map(function(c,i){return Object.assign({},c,{id:'c'+i,cap:c.select_only?0:(i%4===0?2:6),taken:0,waiting:0})})}catch(e){}
    s={seq:0,program:{id:'demo',name:'둘러보기용 1학기 방과후',year:new Date().getFullYear()+1,kind:'term',status:'open',open_at:new Date(Date.now()-864e5).toISOString(),close_at:null,refund_from:day(30),grade_open:{},managers:['me'],is_test:false},
      courses:cs,students:NAMES.map(function(n,i){return {id:'s'+i,grade:1,klass:'바름',num:i+1,name:'보기 '+n,code:'BOGI0'+(i+1)}}),apps:[],
      teachers:[{id:'t1',name:'보기 교사 가'},{id:'t2',name:'보기 교사 나'},{id:'t3',name:'보기 교사 다'}],
      tasks:[{id:uid(),title:'방과후 정원표 확인',detail:'강좌별 정원을 확인해 주세요.',due_date:day(2),by:'보기 교사 가',to:null,done:{},mine:false},
             {id:uid(),title:'주간 학습 계획 올리기',detail:'',due_date:day(0),by:'나',to:null,done:{t1:1},mine:true},
             {id:uid(),title:'과학의 날 행사 물품 신청',detail:'학년별 필요한 수량을 적어 주세요.',due_date:day(-1),by:'보기 교사 나',to:['me','t1'],done:{},mine:false}]};
    save(s);return s}
  var LIVE=['pending','ok','cancel_req'];
  function count(s){s.courses.forEach(function(c){c.taken=s.apps.filter(function(a){return a.course===c.id&&LIVE.indexOf(a.status)>=0}).length;c.waiting=s.apps.filter(function(a){return a.course===c.id&&a.status==='wait'}).length})}
  function cj(c){return {id:c.id,slot:c.slot,slot_name:c.slot_name,time:c.time,days:c.days,row:c.row,grp:c.grp,name:c.name,grades:c.grades,cap:c.cap,left:Math.max(0,c.cap-c.taken),waiting:c.waiting,select_only:!!c.select_only}}
  function q(s,a){return s.apps.filter(function(x){return x.course===a.course&&x.status==='wait'&&x.seq<=a.seq}).length}
  var F={
    my_school:function(){return [{school_name:'둘러보기: 로그인하지 않아 보기 자료로 보여 줍니다. 여기서 한 일은 이 컴퓨터에만 남습니다.'}]},
    list_school_teachers:function(s){return s.teachers},
    list_school_tasks:function(s){return s.tasks.filter(function(t){return !t.closed}).map(function(t){var n=t.to?t.to.length:s.teachers.length+1,due=t.due_date?Math.round((new Date(t.due_date)-new Date(day(0)))/864e5):null;
      return {id:t.id,title:t.title,detail:t.detail,due_date:t.due_date,days_left:due,done:!!t.done.me,recipient:!t.to||t.to.indexOf('me')>=0,created_by_name:t.by,targeted:!!t.to,to_names:(t.to||[]).map(function(i){return i==='me'?'나':(s.teachers.find(function(x){return x.id===i})||{}).name}).join(', '),done_count:Object.keys(t.done).length,teacher_count:n,kind:'check',mine:t.mine}})},
    add_school_task:function(s,a){var t={id:uid(),title:a.p_title,detail:a.p_detail||'',due_date:a.p_due,by:'나',to:a.p_to,done:{},mine:true};s.tasks.unshift(t);return t.id},
    mark_school_task:function(s,a){var t=s.tasks.find(function(x){return x.id===a.p_task_id});if(a.p_done)t.done.me=1;else delete t.done.me;return a.p_done},
    close_school_task:function(s,a){s.tasks.find(function(x){return x.id===a.p_task_id}).closed=1;return 1},
    school_task_status:function(s,a){var t=s.tasks.find(function(x){return x.id===a.p_task_id});return (t.to||s.teachers.map(function(x){return x.id})).filter(function(i){return i!=='me'}).map(function(i){return {name:(s.teachers.find(function(x){return x.id===i})||{}).name,done:!!t.done[i]}})},
    sch_after_programs_list:function(s){return {school:'demo',me:'me',can_setup:true,programs:[Object.assign({can_manage:true},s.program)]}},
    sch_after_save_program:function(s,a){var p=a.p;['name','year','kind','status','grade_open','managers'].forEach(function(k){if(p[k]!==undefined)s.program[k]=p[k]});s.program.open_at=p.open_at||null;s.program.close_at=p.close_at||null;s.program.refund_from=p.refund_from||null;return 'demo'},
    sch_after_save_courses:function(s,a){var old=s.courses;s.courses=a.p_courses.map(function(c){var o=old.find(function(x){return x.slot===c.slot&&x.name===c.name});return Object.assign({id:o?o.id:uid(),taken:0,waiting:0},c)});
      old.forEach(function(o){if(!s.courses.some(function(c){return c.id===o.id})&&s.apps.some(function(a){return a.course===o.id}))s.courses.push(o)});return a.p_courses.length},
    sch_after_import_students:function(s,a){a.p_rows.forEach(function(r){var o=s.students.find(function(x){return x.grade===r.grade&&x.klass===r.klass&&x.num===r.num});if(o)o.name=r.name;else s.students.push({id:uid(),grade:r.grade,klass:r.klass,num:r.num,name:r.name,code:Math.random().toString(36).slice(2,8).toUpperCase()})});return a.p_rows.length},
    sch_after_classes:function(s){var m={};s.students.forEach(function(x){var k=x.grade+'|'+x.klass;m[k]=(m[k]||0)+1});return Object.keys(m).sort().map(function(k){return {grade:+k.split('|')[0],klass:k.split('|')[1],n:m[k]}})},
    sch_after_codes:function(s,a){return s.students.filter(function(x){return x.grade===a.p_grade&&x.klass===a.p_klass}).sort(function(x,y){return x.num-y.num}).map(function(x){return {num:x.num,name:x.name,code:x.code}})},
    sch_after_admin:function(s){return {courses:s.courses.map(cj),apps:s.apps.slice().sort(function(x,y){return x.seq-y.seq}).map(function(a){var st=s.students.find(function(x){return x.id===a.student});return {id:a.id,seq:a.seq,course:a.course,status:a.status,refund:a.refund,name:st.name,grade:st.grade,klass:st.klass,num:st.num}})}},
    sch_after_roster:function(s,a){return {courses:s.courses.map(cj),students:s.students.filter(function(x){return x.grade===a.p_grade&&x.klass===a.p_klass}).sort(function(x,y){return x.num-y.num}).map(function(st){return {num:st.num,name:st.name,apps:s.apps.filter(function(x){return x.student===st.id&&['pending','ok','wait','cancel_req'].indexOf(x.status)>=0}).map(function(x){return {course:x.course,status:x.status}})}})}},
    sch_after_decide:function(s,a){var x=s.apps.find(function(y){return y.id===a.p_app}),c=s.courses.find(function(y){return y.id===x.course}),act=a.p_action,ok={ok:true};
      if(act==='approve'&&x.status==='pending')x.status='ok';
      else if(act==='reject'&&x.status==='pending')x.status='rejected';
      else if(act==='cancel_done'&&x.status==='cancel_req')x.status='cancelled';
      else if(act==='revert'&&x.status==='cancel_req')x.status='ok';
      else if(act==='revert'&&(x.status==='ok'||x.status==='rejected'))x.status='pending';
      else if(act==='give'&&x.status==='wait'){if(c.cap-c.taken<=0)return {ok:false,reason:'full'};
        var o=s.apps.find(function(y){return y.student===x.student&&y.slot===x.slot&&y.id!==x.id&&LIVE.indexOf(y.status)>=0});
        if(o&&!a.p_swap)return {ok:false,reason:'has_other',other_course:o.course};if(o)o.status='cancelled';x.status='pending'}
      else return {ok:false,reason:'state'};return ok},
    sch_after_approve_all:function(s){var n=0;s.apps.forEach(function(x){if(x.status==='pending'){x.status='ok';n++}});return n},
    sch_after_enter:function(s,a){var st=s.students.find(function(x){return x.code===String(a.p_code).toUpperCase()});if(!st)return {ok:false,reason:'code'};var p=s.program;
      return {ok:true,now:new Date().toISOString(),student:{grade:st.grade,klass:st.klass,num:st.num,name:st.name},
        programs:p.status==='draft'?[]:[{id:p.id,name:p.name,status:p.status,open_at:(p.grade_open||{})[st.grade]||p.open_at,close_at:p.close_at,courses:s.courses.filter(function(c){return c.grades.indexOf(st.grade)>=0}).map(cj)}],
        apps:s.apps.filter(function(x){return x.student===st.id&&x.status!=='cancelled'}).map(function(x){return {id:x.id,program:'demo',course:x.course,slot:x.slot,status:x.status,q:q(s,x),refund:x.refund}})}},
    sch_after_seats:function(s){return s.courses.map(function(c){return [c.id,Math.max(0,c.cap-c.taken),c.waiting]})},
    sch_after_apply:function(s,a){var st=s.students.find(function(x){return x.code===a.p_code}),c=s.courses.find(function(x){return x.id===a.p_course}),p=s.program;
      if(!st)return {ok:false,reason:'code'};if(!c)return {ok:false,reason:'course'};
      if(p.status!=='open'||!p.open_at||Date.now()<Date.parse((p.grade_open||{})[st.grade]||p.open_at))return {ok:false,reason:'not_open'};
      if(c.select_only||c.grades.indexOf(st.grade)<0)return {ok:false,reason:'grade'};
      var mine=s.apps.filter(function(x){return x.student===st.id}),same=mine.find(function(x){return x.course===c.id&&LIVE.concat('wait').indexOf(x.status)>=0});
      if(same)return {ok:true,again:true,status:same.status,q:q(s,same)};
      var full=c.cap-c.taken<=0;
      if(!full&&mine.some(function(x){return x.slot===c.slot&&LIVE.indexOf(x.status)>=0}))return {ok:false,reason:'slot_seat'};
      if(full&&mine.some(function(x){return x.slot===c.slot&&x.status==='wait'}))return {ok:false,reason:'slot_wait'};
      var x={id:uid(),seq:++s.seq,course:c.id,student:st.id,slot:c.slot,status:full?'wait':'pending',refund:null};s.apps.push(x);count(s);return {ok:true,status:x.status,seq:x.seq,q:q(s,x)}},
    sch_after_cancel:function(s,a){var st=s.students.find(function(x){return x.code===a.p_code}),x=s.apps.find(function(y){return y.id===a.p_app&&st&&y.student===st.id});if(!x)return {ok:false,reason:'app'};
      if(x.status==='pending'||x.status==='wait'){x.status='cancelled';return {ok:true,status:'cancelled'}}
      if(x.status==='ok'){x.status='cancel_req';x.refund=!s.program.refund_from||day(0)<s.program.refund_from;return {ok:true,status:'cancel_req',refund:x.refund}}
      return {ok:false,reason:'state'}}
  };
  async function rpc(fn,args){if(!F[fn])return {data:null,error:{message:'둘러보기에서는 이 기능을 쓸 수 없습니다. 로그인하면 쓸 수 있습니다.'}};
    var s=await state();count(s);var r=F[fn](s,args||{});count(s);save(s);return {data:JSON.parse(JSON.stringify(r)),error:null}}
  window.schoolDemo={db:{rpc:rpc},reset:function(){localStorage.removeItem(KEY)},
    banner:function(){var d=document.createElement('div');d.className='noprint';d.setAttribute('style','background:#fff4d6;color:#5a4300;font-size:14px;padding:8px 20px;text-align:center');
      d.innerHTML='둘러보기입니다. 보기 자료로만 돌아가고, 여기서 한 일은 이 컴퓨터에만 남습니다. <a href="/school/login/" style="color:inherit;font-weight:700">로그인</a> · <a href="#" id="demoReset" style="color:inherit">보기 자료 처음으로</a>';
      document.body.insertBefore(d,document.body.firstChild);document.getElementById('demoReset').onclick=function(e){e.preventDefault();localStorage.removeItem(KEY);location.reload()}}};
})();
