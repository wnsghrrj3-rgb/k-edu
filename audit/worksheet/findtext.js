/* node findtext.js 정규식 — 보이는 문항에서 글을 찾아 위치를 보임 */
const L=require('./lib');const re=new RegExp(process.argv[2]);const lim=+process.argv[3]||40;let n=0;
for(const d of L.loadSets())for(const q of d.questions)for(const {tag,q:v} of L.views(q))for(const [p,t] of L.texts(v)){const m=t.match(re);if(m&&n++<lim){const i=m.index;console.log(d.set+'#'+q.seq+(tag||'')+' @'+p+' | '+t.slice(Math.max(0,i-40),i+50).replace(/\n/g,' / '));}}
console.log('합계',n);
