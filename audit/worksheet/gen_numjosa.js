/* 수 뒤 조사 고침 목록 만들기 — node audit/worksheet/gen_numjosa.js */
const N=require("./numjosa"),L=require("./lib"),add=require("./fixes_add");const rows=[];const seen=new Set();
for(const d of L.loadSets())for(const q of d.questions)for(const {tag,q:v} of L.views(q)){const alt=tag?+tag.slice(3):0;const own=alt?q.variant_rule.alt[alt-1]:q;
 for(const [p,t] of L.texts(v)){const top=p.split(/[.[]/)[0];if(alt&&own[top]===undefined)continue;
  for(const r of N.check(t)){const k=d.set+q.seq+alt+p+r.frag;if(seen.has(k))continue;seen.add(k);rows.push({set:d.set,seq:q.seq,alt:alt||undefined,path:p,from:r.frag,to:r.fix,why:"수 뒤 조사 오류(「"+r.frag.trim()+"」 → 「"+r.fix+"」)",src:"검사기(수 뒤 조사)"})}}}
add(rows);console.log("수 뒤 조사 고침",rows.length);
