/* 결재 띠 — 문서 화면(주간 학습 계획, 수학박사 …) 위에 붙어서 결재 칸과 올리기·승인·반려 단추를 보여 준다.
   SchoolSign.mount({el, db, guest, kind, key, title, grade, getBody, show}) → {refresh}
   key/title/grade/getBody 는 함수. show(body, readOnly) 는 서버에 올라간 내용을 화면에 그리라는 뜻, show(null,false) 는 내 컴퓨터 내용으로 돌아가라는 뜻. */
(function(){
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var WHY={no_line:'결재선이 아직 다 정해지지 않았습니다',state:'이미 결재 중이거나 끝난 문서입니다.',not_author:'올린 사람만 할 수 있습니다.',turn:'지금은 내 차례가 아닙니다.',too_big:'문서가 너무 큽니다.',not_writer:'이 문서를 올릴 수 있는 분이 아닙니다.',doc:'문서를 찾지 못했습니다.'};
  var css='.sgn{border:2px solid #101936;border-radius:4px;margin:0 0 18px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0;background:#fff}'+
    '.sgn .say{padding:14px 18px;display:grid;gap:8px;align-content:center}.sgn .say b{font-family:Hahmlet,serif;font-size:19px}.sgn .say p{margin:0;font-size:14.5px;color:#5d6686}'+
    '.sgn .say .note{color:#8c2415;background:#fdecea;border-radius:8px;padding:8px 10px}.sgn .acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center}'+
    '.sgn .acts input{flex:1;min-width:10em;min-height:40px;border:1.5px solid #d9deec;border-radius:10px;padding:0 10px;font-size:15px}'+
    '.sgn .box{display:grid;grid-template-columns:repeat(4,5.6em);border-left:2px solid #101936}.sgn .box>div{display:grid;grid-template-rows:auto 1fr;border-left:1px solid #101936;text-align:center}'+
    '.sgn .box>div:first-child{border-left:0}.sgn .box i{font-style:normal;font-size:13px;border-bottom:1px solid #101936;padding:3px 0;background:#f3f5fb}'+
    '.sgn .box span{display:grid;place-items:center;align-content:center;min-height:62px;font-size:12.5px;line-height:1.3;padding:4px 2px;color:#5d6686}'+
    '.sgn .box .ok span{color:#1d2b5c}.sgn .box .ok em{font-style:normal;font-family:Hahmlet,serif;font-weight:800;font-size:15px;border:2px solid #d93a24;color:#d93a24;border-radius:50%;width:38px;height:38px;display:grid;place-items:center;margin-bottom:2px}'+
    '.sgn .box img{max-width:5em;max-height:40px;display:block;margin:0 auto 2px}'+
    '.sgn .box .now{box-shadow:inset 0 0 0 3px #f2b600}.sgn .box .no span{color:#d93a24;font-weight:700}'+
    '.sgn .who{font-size:13.5px;color:#5d6686}.sgn .who select{min-height:36px;border:1.5px solid #d9deec;border-radius:8px;background:#fff}'+
    '@media(max-width:720px){.sgn{grid-template-columns:minmax(0,1fr)}.sgn .box{border-left:0;border-top:2px solid #101936;grid-template-columns:repeat(4,1fr)}}'+
    '@media print{.sgn .say{display:none}.sgn{border:0;display:block;margin:0}.sgn .box{border:1px solid #000;width:max-content;margin:0 9mm 2mm auto;position:absolute;right:0;top:2mm;background:#fff}.sgn .box .now{box-shadow:none}.sgn .box span{min-height:13mm}}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  function mount(o){
    var el=o.el,doc=null,busy=false,shown=null,seals={},sealFor='',mySeal;
    // 문서에 찍힌 서명 그림을 받아 온다. 서명 기능이 없는 서버면 조용히 이름만 쓴다.
    function loadSeals(){var k=doc?doc.id+doc.updated_at:'';if(k===sealFor)return;sealFor=k;seals={};if(o.guest||!doc)return;o.db.rpc('sch_sign_seals_get',{p_doc:doc.id}).then(function(r){if(k!==sealFor||r.error||!r.data)return;seals=r.data;paint();if(o.onSeals)o.onSeals(seals)},function(){})}
    if(!o.guest)o.db.rpc('sch_seal_get').then(function(r){if(r.error)return;mySeal=!!r.data;paint()},function(){});
    function rpc(fn,a){return o.db.rpc(fn,a||{}).then(function(r){if(r.error)throw new Error(/not allowed/.test(r.error.message)?'교사 확인이 끝난 계정만 결재를 쓸 수 있습니다.':/does not exist|schema cache|PGRST202/.test(r.error.message+(r.error.code||''))?'서버에 결재 표가 아직 없습니다. sql/setup_school_sign.sql 을 먼저 실행해야 합니다.':r.error.message);return r.data})}
    function day(t){var d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()}
    function paint(msg){
      var live=doc&&doc.status!=='withdrawn',line=live?doc.line:[{label:'작성'},{label:o.headLabel||'학년부장'},{label:'교감'},{label:'교장'}];
      var head=!live?'아직 결재를 올리지 않았습니다':doc.status==='done'?'결재가 끝났습니다':doc.status==='returned'?'반려되었습니다':'결재 중입니다. 지금은 '+doc.line[doc.step].label+' 차례입니다';
      var ret=live&&doc.status==='returned'?doc.line.filter(function(x){return x.act==='return'})[0]:null;
      var sub=!live&&o.canSubmit&&!o.canSubmit()?esc(o.notWriter||''):!live?'내용을 고친 뒤 올리면 '+(o.headName||'학년부장')+', 교감, 교장 차례로 넘어갑니다. 올린 뒤에는 고칠 수 없고, 반려되면 고쳐서 다시 올립니다.':
        doc.mine?(doc.status==='going'?'결재 중에는 고칠 수 없습니다. 고치려면 거둔 뒤 다시 올려 주세요.':doc.status==='returned'?'고친 뒤 다시 올리면 '+(o.headName||'학년부장')+'부터 다시 봅니다.':''):esc(doc.author_name)+' 선생님이 올린 문서입니다.';
      var acts='';
      if(!live)acts=o.canSubmit&&!o.canSubmit()?'':'<button class="btn pri" data-a="submit">결재 올리기</button>';
      else if(doc.my_turn)acts='<input data-note placeholder="의견 (반려할 때 적어 주세요)" maxlength="300" aria-label="의견"><button class="btn pri" data-a="ok">승인</button><button class="btn" data-a="return">반려</button>';
      else if(doc.mine&&doc.status==='returned')acts='<button class="btn pri" data-a="submit">고쳐서 다시 올리기</button><button class="btn" data-a="withdraw">거두기</button>';
      else if(doc.mine&&doc.status==='going')acts='<button class="btn" data-a="withdraw">거두기</button>';
      el.innerHTML='<div class="sgn"><div class="say"><b>'+esc(head)+'</b>'+(sub?'<p>'+sub+'</p>':'')+(ret?'<p class="note">'+esc(ret.label)+' 의견: '+esc(ret.note||'의견 없이 반려했습니다.')+'</p>':'')+(msg?'<p class="note">'+esc(msg)+'</p>':'')+
        '<div class="acts">'+acts+'</div>'+(mySeal===false&&(live?doc.my_turn||doc.mine:!o.canSubmit||o.canSubmit())?'<div class="who noprint">내 서명이 아직 없어 「인」 표시로 남습니다. <a href="/school/seal/">서명 등록하기</a></div>':'')+(o.guest?'<div class="who noprint">둘러보기에서 지금 보는 사람 <select data-who aria-label="지금 보는 사람"></select></div>':'')+'</div>'+
        '<div class="box">'+line.map(function(x,i){var c=x.act==='ok'?'ok':x.act==='return'?'no':live&&doc.status==='going'&&i===doc.step?'now':'';
          return '<div class="'+c+'"><i>'+esc(x.label)+'</i><span>'+(x.act==='ok'?(seals[i]?'<img src="'+esc(seals[i])+'" alt="서명">':'<em>인</em>'):'')+esc(x.name||'')+(x.act==='ok'?'<br>'+day(x.at):x.act==='return'?'<br>반려':c==='now'?'<br>차례':'')+'</span></div>'}).join('')+'</div></div>';
      if(o.guest)rpc('demo_who').then(function(w){var s=el.querySelector('[data-who]');if(!s)return;s.innerHTML=Object.keys(w.all).map(function(k){return '<option value="'+k+'"'+(k===w.who?' selected':'')+'>'+esc(w.all[k])+'</option>'}).join('')});
    }
    function apply(){loadSeals();   // 서버 내용을 화면에 그릴지, 내 컴퓨터 내용으로 둘지
      var live=doc&&doc.status!=='withdrawn',mode=!live?'local':(doc.mine&&doc.status==='returned')?'edit:'+doc.id+doc.updated_at:'ro:'+doc.id+doc.updated_at;
      if(mode===shown)return;shown=mode;
      if(!live)o.show(null,false);else o.show(doc.body,!(doc.mine&&doc.status==='returned'));
    }
    function refresh(){return rpc('sch_sign_get',{p_kind:o.kind,p_key:o.key()}).then(function(d){doc=d;apply();paint()}).catch(function(e){doc=null;shown=null;paint(e.message)})}
    el.addEventListener('change',function(e){if(e.target.matches('[data-who]'))rpc('demo_who',{who:e.target.value}).then(function(){shown=null;refresh()})});
    el.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b||busy)return;var a=b.dataset.a,p;
      if((a==='withdraw'||a==='return')&&b.dataset.sure!=='1'){if(a==='return'&&!el.querySelector('[data-note]').value.trim()){paint('반려할 때는 의견을 적어 주세요.');return}b.dataset.sure='1';b.textContent=a==='return'?'한 번 더 누르면 반려됩니다':'한 번 더 누르면 거둡니다';return}
      var note=(el.querySelector('[data-note]')||{}).value||'';busy=true;
      if(a==='submit')p=rpc('sch_sign_submit',{p_kind:o.kind,p_key:o.key(),p_title:o.title(),p_grade:o.grade(),p_body:o.getBody()});
      else if(a==='withdraw')p=rpc('sch_sign_withdraw',{p_id:doc.id});
      else p=rpc('sch_sign_act',{p_id:doc.id,p_action:a,p_note:note});
      p.then(function(r){busy=false;if(r&&r.ok===false){paint(((r.reason==='not_writer'&&o.notWriter)||WHY[r.reason]||'처리하지 못했습니다.')+(r.missing?': '+r.missing+'. 구성원 설정에서 관리자가 정해 주세요.':''));return}if(r&&r.doc)doc=r.doc;apply();paint()}).catch(function(e){busy=false;paint(e.message)})});
    paint();return {refresh:refresh,doc:function(){return doc},seals:function(){return seals}};
  }
  window.SchoolSign={mount:mount};
})();
