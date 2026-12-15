#!/usr/bin/env node
/* 도우미 결과 가운데 아직 판정(decisions.jsonl)이 없는 줄 — 조사 자동 검사기가 맡는 줄은 뺌 */
const fs=require('fs'),path=require('path'),N=require('./numjosa');
const dec=new Set(fs.readFileSync(path.join(__dirname,'out','decisions.jsonl'),'utf8').split(/\r?\n/).filter(Boolean).map(l=>JSON.parse(l).key.replace(/^0(\d)/,"$1")));
let tot=0,left=[];
for(const f of fs.readdirSync(path.join(__dirname,'out','sem')).filter(f=>/^job_\d+\.jsonl$/.test(f)).sort()){
  const j=+f.match(/\d+/)[0];
  fs.readFileSync(path.join(__dirname,'out','sem',f),'utf8').split(/\r?\n/).filter(Boolean).forEach((ln,i)=>{let o;try{o=JSON.parse(ln)}catch(e){return}tot++;
    const auto=o.fix&&o.fix.from&&(N.check(String(o.fix.from)).length||/(예린|도윤|하람|하린|나윤|민준|서준)는|합는|관는|물는|밤는|공책는|간식는|수을|열매은/.test(o.fix.from));
    if(!dec.has(j+'.'+i))left.push((auto?'auto ':'')+j+'.'+i+' '+o.type+' '+o.id);});
}
console.log('전체',tot,'판정 없음',left.length,'(auto',left.filter(x=>x.startsWith('auto')).length+')');
if(process.argv.includes('-v'))console.log(left.filter(x=>!x.startsWith('auto')).join('\n'));
