// 조림이 움직임 견본(태블릿에서 움직임을 확인하는 곳). 견본(handoff kedu/kids/jorim/sample/움직임견본_틀.html)의 동작을 그대로 옮겼다.
// 움직임은 부품(jorim.js)이 한다. 여기에는 단추 · 풀밭 누르기 · 동작 차례만 있다.
import { Jorim as J } from './jorim.js?v=74';
const stage=document.getElementById('stage'),bun=document.getElementById('bun'),card=document.getElementById('card'),cap=document.getElementById('cap'),hint=document.getElementById('hint');
const {dog,setSprite,step,wait,tween,frame,calm,fx,puffs,sparks,depth,pc,front,lieDown,sitDown,go,hopUp,bark,want}=J;
const pt=J.point;
let U=1;const fit=()=>{U=stage.clientWidth/1280};new ResizeObserver(fit).observe(stage);fit();
function say(t){cap.innerHTML=t}

async function actTilt(t){await front(t);say('<b>갸웃</b> — 웃는 그림에서 갸웃 그림으로 겹쳐 넘어가');setSprite('sit1',.2);dog.gain.head=2;dog.rate=1.4;const [x,y]=pt(.85,.02);fx('word q',x,y+20,'?');await wait(2.2,t);setSprite('sit0',.2);calm()}
async function actSurprise(t){await front(t);say('<b>깜짝</b> — 바뀌는 순간 튀어 오르고 귀가 파르르');setSprite('sit2',.06,.2);dog.hop=26;dog.gain.ear=1.6;const [x,y]=pt(.9,.05);sparks(x+dog.flip*30,y);fx('word x',x-dog.flip*170,y-10,'!');
  await wait(.5,t);dog.gain.ear=.25;await wait(1.3,t);setSprite('sit0',.2);calm()}
async function actSad(t){await front(t);say('<b>시무룩</b> — 고개 숙인 그림으로 천천히 넘어가');setSprite('sit3',.4,-.05);dog.breath=2.2;dog.rate=.7;dog.nextBlink=.9;await wait(2.6,t);setSprite('sit0',.35);calm()}
async function actLie(t){await front(t);say('<b>엎드려</b> — 앉기 → 엎드리기 그림을 차례로');await lieDown(t);dog.breath=2;dog.rate=.8;await wait(2.6,t);await sitDown(t)}
async function actSniff(t){await want(['sniff'],t);await front(t);say('<b>킁킁</b> — 머리를 들썩이고 꼬리를 살랑');dog.flip=1;setSprite('sniff',.14);dog.gain.head=1.6;
  for(let i=0;i<4;i++){const [x,y]=pt(.03,.1);fx('sniffl',x-10,y-8);await wait(.45,t)}await sitDown(t)}
async function actWave(t){await want(['wave'],t);await front(t);say('<b>안녕</b> — 앞발만 따로 흔들어');setSprite('wave',.16);const [x,y]=pt(.95,.2);fx('word',x+30,y,'안녕!');await wait(2.2,t);setSprite('sit0',.18);calm()}
async function actWink(t){await want(['wink'],t);await front(t);say('<b>윙크</b> — 잘했다는 신호. 반짝임은 코드로');setSprite('wink',.12,.08);const [x,y]=pt(.95,.15);sparks(x+20,y);await wait(.4,t);sparks(x+30,y+30);await wait(1.4,t);setSprite('sit0',.18);calm()}
async function actLaugh(t){await want(['laugh'],t);await front(t);say('<b>깔깔</b> — 몸을 들썩이며 웃기');setSprite('laugh',.12);dog.rate=1.2;await tween(2,p=>{dog.hop=Math.abs(Math.sin(J.T*11))*7},t);setSprite('sit0',.18);calm()}
async function actBow(t){await want(['bow'],t);await front(t);say('<b>놀자</b> — 엉덩이를 들고 꼬리를 빠르게');await step('side2',.2,t);await step('side1',.2,t);await step('bow',.26,t);await tween(1.8,p=>{dog.lean=Math.sin(J.T*9)*.02},t);const [x,y]=pt(.5,0);fx('word',x,y+20,'멍!');await wait(.5,t);await sitDown(t)}
async function actSleep(t){await want(['sleep'],t);await front(t);say('<b>잘 자</b> — 숨만 크게 쉬고, 쿨쿨 글자는 코드로');await lieDown(t);await wait(.4,t);setSprite('sleep',.6);dog.breath=3.2;
  for(let i=0;i<4;i++){const [x,y]=pt(.8,.1);fx('word q',x+20,y,'z');await wait(.9,t)}await step('side3',.4,t);calm();await sitDown(t)}
async function actHop(t){await want(['jump'],t);await front(t);say('<b>폴짝</b> — 눌렀다가 뛰는 그림으로 바꿔 띄우기');await hopUp(t);await wait(.15,t);await hopUp(t,100)}
async function actBubi(t){await want(['bubi0','bubi1','bubi2','bubi3'],t);await front(t);say('<b>부비부비</b> — 그림 넷을 번갈아 넘기며 좌우로 흔들흔들');
  await lieDown(t);await step('bubi0',.3,t);puffs(2);await wait(.15,t);dog.rock=true;
  const order=[1,0,2,0,1,0,2,0,1,2,3];let k=0;
  for(const i of order){setSprite('bubi'+i,.13);const dur=i===3?.9:.26;const [hx,hy]=pt(.3+Math.random()*.4,0);if(k++%3===0)fx('heart',hx,hy+10,'♥');
    await tween(dur,p=>{dog.lean=Math.sin(J.T*(i===3?20:15))*(i===3?.035:.05);dog.hop=i===3?Math.abs(Math.sin(J.T*10))*5:0},t)}
  dog.rock=false;await step('bubi0',.2,t);await wait(.2,t);await step('side3',.32,t);await sitDown(t)}
async function actGo(x,y,t){const far=Math.hypot(x-dog.x,y-dog.y)>420;say(far?'<b>달리기</b> — 네 걸음 그림을 차례로, 사이는 겹쳐서 이어':'<b>걷기</b> — 네 걸음 그림을 차례로, 사이는 겹쳐서 이어');
  await go(x,y,far?'run':'walk',t);await sitDown(t)}
async function actBag(t){await want(['bag0','bag1','bag2','bag3','run0','run1','run2','run3'],t);say('<b>가방 물고 오기</b> — 네 걸음 그림에 가방과 꼬리는 따로 흔들려');hideBun();card.style.display='none';
  if(dog.x>-200){await go(-300,dog.y,'run',t)}
  dog.y=600;dog.x=-300;await go(560,600,'bag',t);setSprite('bag1',.12,-.06);dog.gain.bag=.6;dog.gain.tail=1.3;await wait(.5,t);
  const [bx,by]=pt(.88,.5);card.style.display='flex';card.style.zIndex=950;
  const a=card.animate([{transform:`translate(${bx*U}px,${by*U}px) scale(.1) rotate(-30deg)`,opacity:0},{transform:`translate(${(bx+60)*U}px,${(by-240)*U}px) scale(.9) rotate(12deg)`,opacity:1,offset:.55},{transform:`translate(${880*U}px,${250*U}px) scale(1) rotate(-4deg)`,opacity:1}],{duration:900,easing:'cubic-bezier(.3,1.3,.5,1)',fill:'forwards'});
  sparks(bx+40,by-40);say('<b>오늘 배울 것</b> — 글자 카드는 또렷하게 코드로 그려');await wait(2.6,t);
  card.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'});await wait(.3,t);card.style.display='none';a.cancel();
  fx('puff',bx,by+20,null,{'--dx':'3cqw'});await sitDown(t)}
let bunX=0,bunY=0,bunOn=false,bunTap=null;
function placeBun(x,y){bunX=x;bunY=y;bun.style.display='';bun.style.left=pc(x-76);bun.style.top=((y-82+6)/7.2)+'%';bun.style.zIndex=Math.round(y)+5;bun.style.transform='';bun.classList.remove('in');void bun.offsetWidth;bun.classList.add('in');bunOn=true}
function hideBun(){bunOn=false;bun.classList.remove('in');bun.style.display='';hint.style.display='none'}
function atBun(u){const s=J.SP[dog.sprite];dog.x=bunX-(u-s.ua)*s.w*s.ds*depth();dog.y=bunY+4}
async function actBread(t,auto){await want(['br0','br1','br2','br3','run0','run1','run2','run3','jump','bubi0','bubi1','bubi2','bubi3'],t);await front(t);say('<b>빵이다!</b> — 빵 접시는 따로 떼어 낸 그림이야');card.style.display='none';
  const bx=dog.x<700?Math.max(dog.x+360,560):Math.max(dog.x-40,560),by=Math.max(570,Math.min(650,dog.y+10));
  placeBun(Math.min(1080,bx),by);await wait(.35,t);
  setSprite('sit2',.06,.2);dog.hop=24;dog.gain.ear=1.6;const [x,y]=pt(.9,.05);fx('word x',x,y,'!');await wait(.7,t);calm();
  await go(bunX-250,bunY+4,'run',t);dog.flip=1;calm();
  setSprite('br0',.16,-.08);atBun(.8);bun.classList.remove('in');bun.style.display='none';hint.style.zIndex=960;
  say('<b>참는 중</b> — 냄새 맡기와 입맛 다시기 그림을 번갈아');hint.style.display=auto?'none':'block';
  let tapped=false;bunTap=()=>{tapped=true};let e=0,k=0,nx=1.3;
  while(!tapped&&e<(auto?4.4:60)){const dt=await frame(t);e+=dt;nx-=dt;if(nx<0){k^=1;setSprite(k?'br1':'br0',.2);atBun(k?.86:.8);nx=k?1.1:1.3}}
  bunTap=null;hint.style.display='none';say('<b>톡!</b> — 앞발만 따로 까딱');
  setSprite('br2',.14);atBun(.87);await wait(.8,t);
  say('<b>냠냠</b> — 머리를 들썩이고 부스러기는 코드로');setSprite('br3',.16,-.06);dog.x=bunX-95;
  for(let i=0;i<5;i++){const [cx,cy]=pt(.72,.5);for(let c=0;c<3;c++)fx('crumb',cx+Math.random()*40,cy,null,{'--dx':((Math.random()-.3)*8)+'cqw','--dy':(2+Math.random()*5)+'cqw'});await wait(.34,t)}
  const [hx,hy]=pt(.6,0);fx('heart',hx,hy+20,'♥');await wait(.3,t);
  await sitDown(t);await hopUp(t,110);await wait(.2,t);await actBubi(t)}
async function actAuto(t){
  for(;;){await actBag(t);await wait(.6,t);await actTilt(t);await wait(.3,t);await actGo(930,640,t);await wait(.5,t);await actSniff(t);await wait(.3,t);
    await actGo(330,560,t);await wait(.4,t);await actBread(t,true);await wait(.6,t);await actWave(t);await wait(.3,t);await actWink(t);await wait(.3,t);await actSurprise(t);await wait(.3,t);await actSad(t);await wait(.3,t);await actLaugh(t);await wait(.3,t);await actBow(t);await wait(.3,t);await actSleep(t);await wait(.4,t);
    await actHop(t);await wait(.8,t);await actGo(1500,620,t)}}
function run(fn){bunTap=null;hint.style.display='none';return J.run(fn)}

// ---------- 누르기 ----------
const btns=document.getElementById('btns');
btns.addEventListener('click',e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;
  btns.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===e.target&&a==='auto'));
  const offstage=dog.x<60||dog.x>1220;
  const pre=async t=>{if(offstage){dog.x=dog.x<60?-200:1480;await go(640,610,'run',t);await sitDown(t)}};
  const m={tilt:actTilt,surprise:actSurprise,sad:actSad,lie:actLie,sniff:actSniff,hop:actHop,bubi:actBubi,wave:actWave,wink:actWink,laugh:actLaugh,bow:actBow,sleep:actSleep};
  if(a==='auto')run(actAuto);else if(a==='bag')run(actBag);else if(a==='bread')run(async t=>{await pre(t);await actBread(t,false)});
  else run(async t=>{await pre(t);await m[a](t)})});
stage.addEventListener('pointerdown',e=>{
  if(bunTap){const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*1280,y=(e.clientY-r.top)/r.height*720;if(Math.abs(x-bunX)<130&&Math.abs(y-(bunY-50))<110){bunTap();return}}
  const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*1280,y=(e.clientY-r.top)/r.height*720,d=depth();
  btns.querySelectorAll('button').forEach(b=>b.classList.remove('on'));
  if(Math.abs(x-dog.x)<120*d&&y<dog.y+10&&y>dog.y-290*d){hideBun();run(async t=>{say('<b>멍!</b> — 글자는 코드, 몸은 폴짝');await front(t);await bark(t)});return}
  if(y>430){hideBun();const ty=Math.max(490,Math.min(672,y+40)),tx=Math.max(120,Math.min(1160,x));
    if(dog.x<0)dog.x=-200;if(dog.x>1280)dog.x=1480;run(t=>actGo(tx,ty,t))}});


bun.src=J.img('bun');
cap.textContent='불러오는 중…';
await J.mount(stage);
btns.querySelector('[data-a=auto]').classList.add('on');run(actAuto);
window.__demo={get busy(){return J.seq}};
