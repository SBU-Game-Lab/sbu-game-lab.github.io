import {round,W,H,Y,CHARGE,LIMIT} from './engine.js?v=2';
const $=s=>document.querySelector(s);
if(new URLSearchParams(location.search).has('en')){
  document.documentElement.lang='en';document.documentElement.dir='ltr';
  document.title='Sugar Rush • Yalda | SBU Game Lab';
  document.querySelectorAll('[data-en]').forEach(el=>el.textContent=el.dataset.en);
  $('#language').textContent='فارسی';$('#language').href='./';$('#home').href='../en/#games';
  $('#nick').placeholder='Nickname';$('#pause').ariaLabel='Pause';
}
const {api,refresh,t,num}=await import('./board.js');
const canvas=$('canvas'),ctx=canvas.getContext('2d');
ctx.scale(2,2);
const images={},sounds={},lastPlayed={};
let ac,muted=false;
const assets=Promise.all(['anar','1','2','3','Sugar1','Black1','Black2','Red1','Red2','Red3'].map(async name=>{
  const img=new Image();img.src=name+'.png'+(name==='anar'?'?v=2':'');images[name]=img;await img.decode();
}));
assets.catch(()=>{$('#start').textContent=t('بارگذاری دوباره','Reload');$('#start').onclick=()=>location.reload()});
function audio(){
  if(!window.AudioContext)return;
  if(!ac){
    ac=new AudioContext();
    for(const name of ['shoot','coin','hit','can_big','can_small','sugar','gas','lose','click'])
      fetch(name+'.wav').then(r=>r.arrayBuffer()).then(buf=>ac.decodeAudioData(buf)).then(buf=>sounds[name]=buf).catch(()=>{});
  }
  ac.resume().catch(()=>{});
}
function play(name){
  if(muted||!sounds[name]||ac.currentTime-(lastPlayed[name]??-1)<.09)return;
  lastPlayed[name]=ac.currentTime;
  const s=ac.createBufferSource(),gain=ac.createGain();
  gain.gain.value=name==='shoot'?.055:name==='hit'?.09:.26;
  s.buffer=sounds[name];s.playbackRate.value=.95+Math.random()*.1;s.connect(gain);gain.connect(ac.destination);s.start();
}
let g,mode='menu',token='',moves=[],particles=[],pointer=null,target=128,keys=new Set(),last=0,lag=0,prev;
function emit(name,x,y){
  play(name==='hurt'?'hit':name);
  if(name==='shoot')return;
  for(let i=0;i<(name==='hit'?3:11);i++)
    particles.push({x,y,vx:Math.random()*6-3,vy:Math.random()*-5,life:14,color:name==='coin'?'#ffcd22':i%2?'#fffbd9':'#f91c47'});
}
function screen(name){
  mode=name;pointer=null;keys.clear();
  for(const id of ['menu','ended','paused','scores'])$('#'+id).hidden=name!==id;
  $('#layer').hidden=!['ended','paused','scores'].includes(name);
  $('#hud').hidden=!['ready','play'].includes(name);
  if(name==='menu')ctx.clearRect(0,0,W,H);
}
function label(text,x,y,size,color='#ffdc36'){
  ctx.font='900 '+size+'px Vazirmatn, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineWidth=3;ctx.strokeStyle='#1f1021';ctx.strokeText(text,x,y);ctx.fillStyle=color;ctx.fillText(text,x,y);
}
function oval(x,y,w,h,fill,border){
  ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
  if(border){ctx.lineWidth=1.5;ctx.strokeStyle=border;ctx.stroke()}
}
function draw(){
  ctx.clearRect(0,0,W,H);ctx.fillStyle='#28081c21';ctx.fillRect(0,0,W,H);
  for(const a of g.enemies){
    ctx.save();ctx.translate(a.x,a.y);ctx.rotate(a.angle);
    const damage=a.kind+1-a.life;
    const art=damage?['','Sugar','Black','Red'][a.kind]+damage:a.kind;
    ctx.drawImage(images[art],-a.w/2,-a.h/2,a.w,a.h);
    if(a.flash)oval(0,0,a.w*.6,a.h*.53,'#fff8b755');
    ctx.restore();
  }
  for(const s of g.shots){
    oval(s.x,s.y,4.1,6,'#eb1647','#610526');oval(s.x-1,s.y-2,1.3,2,'#ffded3');
  }
  for(const c of g.coins){
    oval(c.x,c.y,10,10,'#ffb00e','#803306');oval(c.x,c.y-1,8,8,'#ffde47','#fff88f');label('✦',c.x,c.y,12,'#fff3a7')
  }
  for(const p of particles){ctx.globalAlpha=p.life/14;oval(p.x,p.y,2.4,2.4,p.color)}
  ctx.globalAlpha=1;
  oval(g.x,Y+35,26,5,'#4e172d55');
  if(g.guard)oval(g.x,Y,38,38,'#fffbdd35','#fffad3');
  if(g.guard%12>6)ctx.globalAlpha=.6;
  ctx.drawImage(images.anar,g.x-34,Y-34,68,68);ctx.globalAlpha=1;
  if(g.guard>108){ctx.fillStyle='#de10362b';ctx.fillRect(0,0,W,H)}
  ctx.fillStyle='#1b0d20ed';ctx.beginPath();ctx.roundRect(8,10,292,40,17);ctx.fill();
  label('♥'.repeat(g.hearts),46,31,20,'#ff465b');label(num(g.score),130,31,26);
  for(let i=0;i<CHARGE;i++)oval(183+i*11,30,4,6,g.burst?'#ffe451':i<g.charge?'#fa164a':'#5d3140','#ffb47d');
  label(num(Math.ceil((LIMIT-g.frame)/30)),270,31,16,'#fff6d3');
  if(g.burst)label(t('انارباران!','Seed storm!'),180,73,21);
}
function frame(now){
  if(mode!=='play')return;
  lag+=Math.min(now-last,160);last=now;
  while(lag>=1000/30&&!g.done){
    const dx=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
    if(dx)target=Math.max(1,Math.min(255,target+dx*8));
    const input=pointer!==null||keys.size?target:0;
    moves.push(input);g.advance(input);lag-=1000/30;
    particles=particles.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.45;return --p.life>0});
  }
  draw();
  if(g.done)finish();else requestAnimationFrame(frame);
}
function playNow(){
  if(mode!=='ready')return;
  mode='play';$('#tip').hidden=true;last=performance.now();lag=0;requestAnimationFrame(frame);
}
const start=$('#start');
async function begin(){
  if(mode==='loading')return;
  mode='loading';audio();play('click');
  const btn=$('#ended').hidden?start:$('#again'),caption=btn.textContent;
  btn.disabled=true;btn.textContent=t('یک لحظه…','Loading…');
  let session;
  try{[session]=await Promise.all([api('round?v=2',{}).catch(()=>null),assets])}
  catch{location.reload();return}
  btn.disabled=false;btn.textContent=caption;
  token=session?.ticket||'';moves=[];particles=[];target=128;
  g=round(session?.seed??Math.floor(Math.random()*4294967296),emit);ready();
}
function ready(){
  screen('ready');draw();$('#tip').hidden=false;
  $('#tip').textContent=(token?'':t('تمرینی، بدون ثبت رکورد • ','Practice, no ranking • '))+t('برای شلیک نگه دار و بکش','Hold and drag to fire');
}
function point(e){
  const r=canvas.getBoundingClientRect();
  target=Math.max(1,Math.min(255,1+Math.round(((e.clientX-r.left)*W/r.width-29)*254/302)));
}
canvas.onpointerdown=e=>{
  if(!['ready','play'].includes(mode)||pointer!==null)return;
  e.preventDefault();canvas.setPointerCapture(e.pointerId);pointer=e.pointerId;point(e);playNow();
};
canvas.onpointermove=e=>{if(e.pointerId===pointer)point(e)};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(pointer===e.pointerId)pointer=null};
function pause(){
  if(mode==='play'||mode==='ready'){screen('paused');soundLabel()}
}
window.onkeydown=e=>{
  if(e.code==='Escape'){if(mode==='paused')ready();else pause();return}
  if(!['ready','play'].includes(mode)||!['ArrowRight','ArrowLeft','KeyA','KeyD','Space'].includes(e.code))return;
  e.preventDefault();keys.add(e.code);playNow();
};
window.onkeyup=e=>keys.delete(e.code);
window.onblur=pause;document.onvisibilitychange=()=>{if(document.hidden)pause()};
function soundLabel(){$('#sound').textContent=muted?t('صدا خاموش','Sound off'):t('صدا روشن','Sound on')}
$('#sound').onclick=()=>{muted=!muted;soundLabel();play('click')};
$('#pause').onclick=pause;$('#resume').onclick=ready;$('#exit').onclick=()=>screen('menu');
start.onclick=$('#again').onclick=begin;$('#back').onclick=()=>screen('menu');
function scores(){prev=mode;screen('scores');refresh()}
$('#see').onclick=$('#ranks').onclick=scores;$('#return').onclick=()=>screen(prev);
if(location.hash==='#scores')scores();
setInterval(()=>{if(mode==='scores'&&!document.hidden)refresh()},30000);
const form=$('#send'),nick=$('#nick'),note=$('#note');
function finish(){
  screen('ended');play('lose');
  let best=g.score;
  try{best=Math.max(best,Number(localStorage.yaldaBest)||0);localStorage.yaldaBest=best;nick.value=localStorage.yaldaNick||''}catch{}
  $('#result').textContent=g.hearts?t('تا آخر شب موندی!','You made it!'):t('پایان بازی','Game over');
  $('#total').textContent=num(g.score)+t(' سکه',' coins');
  $('#best').textContent=t('بهترین رکورد این دستگاه • ','Device best • ')+num(best);
  form.hidden=!token||!g.score;
  note.textContent=!token?t('دور تمرینی بود. برای جدول، با اینترنت دوباره بازی کن.','Practice only. Reconnect for ranked play.'):g.score?'':t('برای ثبت رکورد حداقل یک سکه بگیر.','Catch a coin to rank.');
}
form.onsubmit=async e=>{
  e.preventDefault();const name=nick.value.trim(),current=g;
  const submit=form.querySelector('button');submit.disabled=true;
  note.textContent=t('در حال بررسی رکورد…','Checking score…');
  try{
    const r=await api('scores',{name,ticket:token,moves:btoa(String.fromCharCode(...moves))});
    if(current!==g)return;
    try{localStorage.yaldaNick=name}catch{}
    form.hidden=true;note.textContent=r.top.some(a=>a.name===name&&a.score===g.score)?t('بین پنج نفر برتری!','You made the top five!'):t('امتیازت تأیید شد. فقط پنج رکورد اول نمایش داده می‌شود.','Verified. Only the top five scores are shown.');
  }catch(err){
    if(current===g)note.textContent=err.message==='422'?t('نام ۲ تا ۱۸ حرفی با حروف فارسی یا انگلیسی بنویس.','Use 2–18 letters or digits, including a letter.'):err.message==='410'?t('این دور منقضی یا قبلاً ثبت شده.','This run expired or was already submitted.'):t('ثبت نشد، دوباره امتحان کن.','Could not submit. Try again.');
  }finally{submit.disabled=false}
};
