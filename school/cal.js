/* 처음 화면의 작은 달력과, 누르면 뜨는 큰 달력 — 한 해 행사(year/events.json)와 행사에 단 할 일(sch_store 의 year:branches)을 보여 준다(준호 2026-12-31).
   쓰는 법: SchoolCal({box, events:[{d,name,guess,off}], load:async()=>할 일 묶음, save:async(묶음)=>참/거짓, changed:(묶음)=>…}) → {tasks(묶음)}
   할 일은 모든 선생님이 함께 고치는 한 묶음이라, 고칠 때마다 서버 것을 새로 받아 그 위에 고친다(그 사이 다른 선생님이 단 것을 지우지 않게). */
(function(){
  var css=document.createElement('style');css.textContent=`
.mcal{display:block;width:100%;text-align:left;background:#fff;border:1.5px solid var(--line);border-radius:12px;padding:12px 12px 10px}
.mcal:hover{border-color:var(--navy)}
.mcal .h{display:flex;justify-content:space-between;align-items:baseline;margin:0 4px 6px}
.mcal .h b{font-family:Hahmlet,serif;font-size:17px}.mcal .h span{font-size:12.5px;color:var(--mute);text-decoration:underline;text-underline-offset:3px}
.mcal .g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));text-align:center;font-size:12.5px;line-height:1}
.mcal .g i{font-style:normal;color:var(--mute);font-size:11px;padding:4px 0}
.mcal .g span{height:30px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border-radius:8px}
.mcal .g span::after{content:"";width:4px;height:4px;border-radius:50%;background:transparent}
.mcal .g .ev::after{background:var(--navy)}.mcal .g .job::after{background:var(--red)}
.mcal .g .red,.bcal .red{color:var(--red)}
.mcal .g .now{background:var(--navy);color:#fff;font-weight:700}.mcal .g .now.ev::after{background:#fff}
dialog.bcal{border:0;padding:0;border-radius:14px;width:min(1120px,calc(100vw - 24px));max-width:none;height:min(840px,calc(100dvh - 24px));max-height:none;color:var(--ink);background:#fff}
dialog.bcal::backdrop{background:#101936a6}
.bcal .in{display:grid;grid-template-columns:minmax(0,1fr) 320px;grid-template-rows:auto minmax(0,1fr);height:100%}
.bcal header{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 16px;border-bottom:2px solid var(--ink)}
.bcal header h2{margin:0 6px;font-size:24px;min-width:7.2em;text-align:center}
.bcal header .sp{flex:1}
.bcal .m{overflow:auto;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));grid-template-rows:auto;grid-auto-rows:minmax(86px,1fr);align-content:stretch}
.bcal .m i{font-style:normal;text-align:center;font-size:13px;color:var(--mute);padding:6px 0}
.bcal .m button{border:0;border-top:1px solid var(--line);border-left:1px solid var(--line);background:#fff;text-align:left;padding:5px 6px;display:flex;flex-direction:column;gap:2px;overflow:hidden;font-size:12.5px;line-height:1.3}
.bcal .m button:nth-child(7n+1){border-left:0}
.bcal .m button:hover{background:var(--wash)}
.bcal .m button[aria-pressed=true]{background:var(--wash);box-shadow:inset 0 0 0 2px var(--navy)}
.bcal .m button.dim{opacity:.4}
.bcal .m .n{font-size:14px;font-weight:700;flex:none}
.bcal .m .now .n{background:var(--navy);color:#fff;border-radius:999px;padding:1px 8px;align-self:flex-start}
.bcal .m .e{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:none;max-width:100%}
.bcal .m .e.job::before{content:"● ";color:var(--red);font-size:9px;vertical-align:1px}
.bcal .m .more{color:var(--mute);flex:none}
.bcal aside{border-left:1px solid var(--line);overflow:auto;padding:14px 16px}
.bcal aside h3{margin:0 0 8px;font-size:19px;border:0;padding:0}
.bcal .one{border-top:1px solid var(--line);padding:10px 0}
.bcal .one>b{font-size:16px}.bcal .one>b small{font-weight:400;color:var(--mute);font-size:12.5px}
.bcal .one ul{list-style:none;margin:4px 0 0;padding:0}
.bcal .one li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;align-items:center;min-height:36px;font-size:15px}
.bcal .one li.done span{text-decoration:line-through;color:var(--mute)}.bcal .one li small{color:var(--mute)}
.bcal .one input[type=checkbox]{width:20px;height:20px;accent-color:var(--navy)}
.bcal form{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;margin-top:4px}
.bcal form input{grid-column:1/-1;min-height:40px;border:1.5px solid var(--line);border-radius:8px;padding:0 10px;font-size:16px}
.bcal form select{min-height:38px;border:1.5px solid var(--line);border-radius:8px;background:#fff;font-size:14px}
.bcal .hint{color:var(--mute);font-size:14px;margin:0}.bcal .hint.bad{color:var(--red)}
@media(max-width:760px){.bcal .in{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr)}.bcal header{padding:8px 10px;gap:6px}.bcal header h2{font-size:19px;min-width:0;margin:0 2px}.bcal header .list{display:none}
.bcal .m{grid-auto-rows:46px;overflow:visible}.bcal .m .e,.bcal .m .more{display:none}.bcal .m button{align-items:center;padding:4px 0}
.bcal .m .now .n{align-self:center}.bcal .m .ev::after{content:"";width:5px;height:5px;border-radius:50%;background:var(--navy)}.bcal .m .job::after{background:var(--red)}
.bcal aside{border-left:0;border-top:2px solid var(--ink)}}`;document.head.appendChild(css);
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var W='일월화수목금토',p2=function(n){return String(n).padStart(2,'0')},key=function(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
  window.SchoolCal=function(o){
    var by={},BR={},today=key(new Date()),sel=today,ym=today.slice(0,7),dlg=null,busy=false,D=window.SCHOOL_DEPTS||[];
    o.events.forEach(function(e){var L=by[e.d]=by[e.d]||[];if(!L.some(function(x){return x.name===e.name}))L.push(e)});
    var days=Object.keys(by).sort(),lo=days.length&&days[0].slice(0,7)<ym?days[0].slice(0,7):ym,hi=days.length&&days[days.length-1].slice(0,7)>ym?days[days.length-1].slice(0,7):ym;
    var left=function(n){return (BR[n]||[]).some(function(b){return !b.done})};
    // 그 달의 칸(일요일부터, 앞뒤 달 날짜로 채움)
    function cells(m){var y=+m.slice(0,4),k=+m.slice(5)-1,n=new Date(y,k+1,0).getDate(),s=new Date(y,k,1).getDay(),out=[];for(var i=0;i<Math.ceil((s+n)/7)*7;i++)out.push(new Date(y,k,1-s+i));return out}
    function cls(d,k){var L=by[k]||[];return [L.length?'ev':'',L.some(function(e){return left(e.name)})?'job':'',d.getDay()===0||L.some(function(e){return e.off})?'red':'',k===today?'now':''].join(' ')}
    var btn=document.createElement('button');btn.type='button';btn.className='mcal';o.box.appendChild(btn);
    function mini(){var m=today.slice(0,7);btn.setAttribute('aria-label','한 해 행사와 할 일 달력 크게 보기');
      btn.innerHTML='<div class="h"><b>'+(+m.slice(5))+'월</b><span>크게 보기</span></div><div class="g">'+W.split('').map(function(w){return '<i>'+w+'</i>'}).join('')+cells(m).map(function(d){var k=key(d);return k.slice(0,7)!==m?'<span></span>':'<span data-d="'+k+'" class="'+cls(d,k)+'">'+d.getDate()+'</span>'}).join('')+'</div>'}
    function big(){var L=dlg.querySelector('.m');dlg.querySelector('h2').textContent=ym.slice(0,4)+'년 '+(+ym.slice(5))+'월';
      dlg.querySelector('[data-go="-1"]').disabled=ym<=lo;dlg.querySelector('[data-go="1"]').disabled=ym>=hi;
      L.innerHTML=W.split('').map(function(w){return '<i>'+w+'</i>'}).join('')+cells(ym).map(function(d){var k=key(d),E=by[k]||[];
        return '<button type="button" data-d="'+k+'" aria-pressed="'+(k===sel)+'" aria-label="'+(d.getMonth()+1)+'월 '+d.getDate()+'일'+(E.length?', 행사 '+E.length+'가지':'')+'" class="'+cls(d,k)+(k.slice(0,7)!==ym?' dim':'')+'"><span class="n">'+d.getDate()+'</span>'+E.slice(0,3).map(function(e){return '<span class="e'+(left(e.name)?' job':'')+'">'+esc(e.name)+'</span>'}).join('')+(E.length>3?'<span class="more">+'+(E.length-3)+'</span>':'')+'</button>'}).join('');side()}
    function side(msg){var d=new Date(sel+'T00:00'),E=by[sel]||[];
      dlg.querySelector('aside').innerHTML='<h3>'+(d.getMonth()+1)+'월 '+d.getDate()+'일 '+W[d.getDay()]+'요일</h3>'+(msg?'<p class="hint bad">'+esc(msg)+'</p>':'')+(E.length?E.map(function(e){
        return '<div class="one" data-n="'+esc(e.name)+'"><b>'+esc(e.name)+(e.guess?' <small>짐작 날짜</small>':'')+'</b><ul>'+(BR[e.name]||[]).map(function(b,i){var q=D.filter(function(x){return x.key===b.dept})[0];
          return '<li class="'+(b.done?'done':'')+'"><input type="checkbox" data-i="'+i+'" '+(b.done?'checked':'')+' aria-label="했음"><span>'+esc(b.t)+(q?' <small>'+esc(q.name)+'</small>':'')+'</span><button type="button" class="link" data-del="'+i+'">빼기</button></li>'}).join('')+
          '</ul><form><input maxlength="80" placeholder="할 일 달기" aria-label="할 일 달기"><select aria-label="담당 부서"><option value="">모든 선생님</option>'+D.map(function(x){return '<option value="'+x.key+'">'+esc(x.name)+'</option>'}).join('')+'</select><button class="btn sm">달기</button></form></div>'}).join(''):'<p class="hint">이 날은 행사가 없습니다.</p>')}
    // 서버 것을 새로 받아 fn 으로 고친 뒤 저장
    async function edit(fn){if(busy)return;busy=true;var msg='';
      try{var cur=await o.load();if(!cur)throw 0;var ok=fn(cur);if(ok===false)msg='그 사이 다른 선생님이 고쳤습니다. 다시 확인해 주세요.';else if(!await o.save(cur))throw 0;BR=cur;o.changed(BR)}catch(e){msg='저장하지 못했습니다. 잠시 뒤 다시 해 주세요.'}
      busy=false;mini();big();if(msg)side(msg);return !msg}
    function build(){dlg=document.createElement('dialog');dlg.className='bcal';dlg.setAttribute('aria-label','한 해 행사와 할 일 달력');
      dlg.innerHTML='<div class="in"><header><button type="button" class="btn sm" data-go="-1" aria-label="지난달">◀</button><h2></h2><button type="button" class="btn sm" data-go="1" aria-label="다음 달">▶</button><button type="button" class="btn sm" data-go="0">오늘</button><span class="sp"></span><a class="btn sm list" href="/school/year/">행사 목록으로 보기</a><button type="button" class="btn sm pri" data-x>닫기</button></header><div class="m"></div><aside></aside></div>';
      document.body.appendChild(dlg);
      dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.closest('[data-x]')){dlg.close();return}
        var g=e.target.closest('[data-go]');if(g){var n=+g.dataset.go;if(!n){ym=today.slice(0,7);sel=today}else{var d=new Date(+ym.slice(0,4),+ym.slice(5)-1+n,1);ym=key(d).slice(0,7);sel=ym===today.slice(0,7)?today:key(d)}big();return}
        var c=e.target.closest('.m [data-d]');if(c){sel=c.dataset.d;var m=sel.slice(0,7);if(m>=lo&&m<=hi)ym=m;big();var f=dlg.querySelector('.m [data-d="'+sel+'"]');if(f)f.focus();return}
        var x=e.target.closest('[data-del]');if(x){var nm=x.closest('.one').dataset.n,i=+x.dataset.del,t=(BR[nm]||[])[i];edit(function(B){var L=B[nm]||[];if(!t||!L[i]||L[i].t!==t.t)return false;L.splice(i,1)})}});
      dlg.addEventListener('change',function(e){if(!e.target.matches('.one input[type=checkbox]'))return;var nm=e.target.closest('.one').dataset.n,i=+e.target.dataset.i,on=e.target.checked,t=(BR[nm]||[])[i];edit(function(B){var L=B[nm]||[];if(!t||!L[i]||L[i].t!==t.t)return false;L[i].done=on})});
      dlg.addEventListener('submit',async function(e){e.preventDefault();var b=e.target.closest('.one'),nm=b.dataset.n,inp=e.target.querySelector('input'),t=inp.value.trim(),q=e.target.querySelector('select').value;if(!t)return;
        var ok=await edit(function(B){(B[nm]=B[nm]||[]).push(q?{t:t,done:false,dept:q}:{t:t,done:false})});
        var again=[].filter.call(dlg.querySelectorAll('.one'),function(z){return z.dataset.n===nm})[0];if(again){var ni=again.querySelector('form input');if(!ok)ni.value=t;ni.focus()}});
      dlg.addEventListener('close',function(){document.documentElement.style.overflow='';btn.focus()})}
    btn.onclick=function(e){var c=e.target.closest('[data-d]');sel=c?c.dataset.d:today;ym=sel.slice(0,7);if(!dlg)build();big();document.documentElement.style.overflow='hidden';dlg.showModal()};
    mini();
    return {tasks:function(b){BR=b||{};mini();if(dlg&&dlg.open)big()}}
  };
})();
