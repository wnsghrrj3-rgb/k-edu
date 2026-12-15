#!/usr/bin/env node
/* 어림(올림·버림·반올림) 검산 — 「N을 올림하여 백의 자리까지 나타내면 M」 꼴을 다시 계산 */
const L=require('./lib');const P={'일':1,'십':10,'백':100,'천':1000,'만':10000,'십만':100000};let n=0,bad=0;
const R=(x,u,k)=>k==='올림'?Math.ceil(x/u)*u:k==='버림'?Math.floor(x/u)*u:Math.round(x/u)*u;
for(const d of L.loadSets())for(const q of d.questions)for(const {tag,q:v} of L.views(q))for(const [p,t] of L.texts(v)){
  /* 일부러 틀린 말: OX 의 X 발문, 「잘못 말한 것」 문항의 정답 보기와 말풍선 */
  if(v.kind==='ox'&&v.answer==='X'&&p==='stem')continue;
  if(v.kind==='error'&&(/^asset\./.test(p)||(/^options\[(\d+)\]/.test(p)&&(v.options[+p.match(/\d+/)[0]]||{}).correct)))continue;
  for(const m of t.matchAll(/(\d[\d,]*(?:\.\d+)?)[을를]\s?(올림|버림|반올림)하여\s?(십만|일|십|백|천|만)의 자리까지(?: 나타내면| —| 나타낸 수는)?\s*(\d[\d,]*)/g)){n++;
    if(t[m.index-1]==='□'||/^\s*상자/.test(t.slice(m.index+m[0].length)))continue;
    const x=+m[1].replace(/,/g,''),y=+m[4].replace(/,/g,''),want=R(x,P[m[3]],m[2]);
    if(want!==y){bad++;console.log(d.set+'#'+q.seq+(tag||'')+' @'+p+' | '+m[0]+' → 맞는 값 '+want);}}
}
console.log('검산',n,'틀림',bad);
