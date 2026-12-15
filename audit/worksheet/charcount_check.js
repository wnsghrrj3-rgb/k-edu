#!/usr/bin/env node
/* 「N 글자로 쓰세요」 · 「□□□」 칸 수와 정답 글자 수 대조 */
const L=require('./lib');const NUM={'한':1,'두':2,'세':3,'네':4,'다섯':5,'여섯':6,'일곱':7,'여덟':8,'아홉':9,'열':10};let n=0;const out=[];
for(const d of L.loadSets())for(const q of d.questions)for(const {tag,q:v} of L.views(q)){
  if(!Array.isArray(v.answer)||!v.stem)continue;
  const m=v.stem.match(/(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열) 글자(?!에)/);
  const lens=v.answer.map(a=>String(a).replace(/[\s·]/g,'').length);
  if(m){n++;const want=NUM[m[1]];if(!lens.includes(want))out.push(d.set+'#'+q.seq+(tag||'')+' | 「'+m[0]+'」 정답 '+JSON.stringify(v.answer));}
  const b0=v.stem.match(/□[□ ]*□/);const b=b0&&!/[가-힣]□|□[가-힣]/.test(v.stem)?[b0[0].replace(/ /g,'')]:null;
  if(b&&!/\d/.test(String(v.answer[0]))){n++;if(!lens.includes(b[0].length))out.push(d.set+'#'+q.seq+(tag||'')+' | 칸 '+b[0].length+' 정답 '+JSON.stringify(v.answer)+' | '+v.stem.slice(0,60));}
}
console.log(out.join('\n'));console.log('대조',n,'어긋남',out.length);
