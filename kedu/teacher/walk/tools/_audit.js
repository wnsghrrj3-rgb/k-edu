/* 걸음 층 — 잘림 검사 함수. handoff walk-engine/t_clip.py 의 SETTLE·AUDIT 를 글자 그대로 옮긴 것(절차서 단계 0-3).
   손으로 고치지 않는다. 검사를 더할 때는 _drive.js 쪽에 보탠다. */
window.__SETTLE=()=>{const b=KT2L.box;let n=0;while(b.busy&&n++<50){clearTimeout(b.tm);b.pos=b.cur.t.length;b.say.textContent=b.cur.t;if(b.cur.count&&b.cur.count.words)b.cnt.innerHTML=b.cur.count.words.map(w=>'<b>'+(KT2_WALK_ENGINE.CNT.indexOf(w)+1)+'</b>').join('');b.step()}return b.say.textContent};
window.__AUDIT=()=>{
  const L=KT2L; try{ if(L.wkTick) L.wkTick(true); else L.wkFrame(); }catch(e){ return ['wkFrame 오류 '+e.message]; }
  const vw=innerWidth,vh=innerHeight,out=[]; const box=document.getElementById('wk'),br=box.getBoundingClientRect(),side=box.classList.contains('side');
  const paper=document.getElementById('kt2-paper'),canvas=document.getElementById('kt2-canvas'),body=paper.querySelector('.kt2-body');
  const nm=(e)=>(e.tagName.toLowerCase()+'.'+String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).trim().split(/\s+/).slice(0,3).join('.'));
  // 말풍선
  if(br.left<-1||br.top<-1||br.right>vw+1||br.bottom>vh+1) out.push('말풍선이 화면 밖 '+JSON.stringify([Math.round(br.left),Math.round(br.top),Math.round(br.right),Math.round(br.bottom)]));
  const main=box.querySelector('.wk-main'); if(main.scrollHeight>main.clientHeight+2||main.scrollWidth>main.clientWidth+2) out.push('말풍선 안 글 넘침 '+(main.scrollHeight-main.clientHeight)+'/'+(main.scrollWidth-main.clientWidth));
  box.querySelectorAll('.wk-say,.wk-ch,.wk-help,.wk-cnt b,.lb-btn,.wk-meta').forEach(e=>{const r=e.getBoundingClientRect(); if(!r.width) return; if(r.left<br.left-1||r.right>br.right+1||r.top<br.top-1||r.bottom>br.bottom+1) out.push('말풍선 밖으로 '+nm(e));});
  const nx=document.getElementById('lb-next').getBoundingClientRect(); if(nx.width<40||nx.height<36) out.push('다음 단추가 너무 작음');
  const top=document.getElementById('wk-top'); if(top&&top.offsetWidth&&top.scrollWidth>top.clientWidth+1) out.push('제목 잘림 '+top.textContent);
  if(top&&top.offsetWidth){const tr=top.getBoundingClientRect(); if(tr.bottom>(side?vh:br.top)+1&&!box.classList.contains('solo')) out.push('제목이 말풍선과 겹침');}
  if(getComputedStyle(canvas).visibility==='hidden') return out;
  // 수업 화면
  if(body){const dv=body.scrollHeight-body.clientHeight,dh=body.scrollWidth-body.clientWidth; if(dv>3) out.push('본문 세로 넘침 '+dv); if(dh>3) out.push('본문 가로 넘침 '+dh);}
  const lim={l:0,t:44,r:side?br.left:vw,b:side?vh:(box.classList.contains('solo')?vh:br.top)};
  const clipAnc=(el)=>{const a=[];for(let p=el.parentElement;p&&p!==canvas.parentElement;p=p.parentElement){const cs=getComputedStyle(p);if(/hidden|clip|auto|scroll/.test(cs.overflowX+' '+cs.overflowY))a.push(p);}return a;};
  const solid=(el,cs)=>/^(svg|img|canvas|input|button|table)$/i.test(el.tagName)||(cs.backgroundColor&&!/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor))||cs.backgroundImage!=='none'||parseFloat(cs.borderTopWidth)>0||parseFloat(cs.borderBottomWidth)>0;
  paper.querySelectorAll('.kt2-sub,.kt2-body *,.co2 *').forEach(el=>{
    if(el.closest('.wk-hide,.wk-hidep')) return; const tag=el.tagName.toLowerCase(); if(el.closest('svg')&&tag!=='svg') return;
    const dt=el.closest('details'); if(dt&&!dt.open&&tag!=='summary'&&!el.closest('summary')) return;   // 접힌 기록은 안 보이는 것
    if(el.closest('.wk-rec ul')) return;                                                              // 기록 목록은 그 안에서 스크롤(뜻한 것)
    const cs=getComputedStyle(el); if(cs.display==='none'||cs.visibility==='hidden') return;
    const rects=[]; if(solid(el,cs)) rects.push(el.getBoundingClientRect());
    [].forEach.call(el.childNodes,n=>{ if(n.nodeType===3&&n.nodeValue.trim()){ const rg=document.createRange(); rg.selectNodeContents(n); [].forEach.call(rg.getClientRects(),r=>rects.push(r)); } });
    if(!rects.length) return; const anc=clipAnc(el); const isPic=(tag==='svg'||tag==='img');
    rects.forEach(r=>{ if(r.width<2||r.height<2) return; let x0=r.left,y0=r.top,x1=r.right,y1=r.bottom,cut=null;
      anc.forEach(a=>{const ar=a.getBoundingClientRect(); const o=(x0<ar.left-2||x1>ar.right+2||y0<ar.top-2||y1>ar.bottom+2); if(o&&(a===paper||a===body||!isPic)) cut=cut||a; x0=Math.max(x0,ar.left);y0=Math.max(y0,ar.top);x1=Math.min(x1,ar.right);y1=Math.min(y1,ar.bottom);});
      if(cut) out.push('틀에 잘림 '+nm(el)+' ← '+nm(cut));
      if(x1-x0<2||y1-y0<2) return;
      if(x0<lim.l-1||y0<lim.t-1||x1>lim.r+1||y1>lim.b+1) out.push('화면 밖 '+nm(el)+(x0<lim.l-1?' 왼':'')+(y0<lim.t-1?' 위':'')+(x1>lim.r+1?' 오른':'')+(y1>lim.b+1?' 아래':'')); });
  });
  return out;};
