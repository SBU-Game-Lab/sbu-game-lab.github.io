'use strict';
(()=>{
const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>Array.from(el.querySelectorAll(s));
const html=document.documentElement,site=$('#site'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const cap=(a,min=0,max=1)=>Math.max(min,Math.min(max,a));
const files=window.localArt;
let translations;
if(files){
  const alt=$('#alt'),en=alt.innerHTML;
  alt.remove();
  translations={fa:site.innerHTML,en};
}
function hydrate(el) {
  if(files) $$('img[data-file]',el).forEach(im=>{im.src=files[im.dataset.file]});
}
const motion=()=>reduce.matches?'instant':'smooth';
let release=()=>{};
function setup(state={}){
  release();
  const controller=new AbortController(),signal=controller.signal;
  const on=(el,name,fn,opts={})=>el?.addEventListener(name,fn,{signal,...opts});
  let raf=0,timer;
  release=()=>{controller.abort();cancelAnimationFrame(raf);clearTimeout(timer)};
  const fa=html.lang==='fa',dir=fa?-1:1;
  hydrate(site);
  const navbar=$('#nav'),menu=$('.menubtn'),head=$('.mast');
  function openMenu(x){menu.setAttribute('aria-expanded',x);navbar.classList.toggle('open',x)}
  on(menu,'click',()=>openMenu(!navbar.classList.contains('open')));
  on(document,'click',ev=>{if(!ev.target.closest('.menubtn'))openMenu(false)});
  on(document,'keydown',ev=>{if(ev.key==='Escape'&&navbar.classList.contains('open')){openMenu(false);menu.focus()}});
  const language=$('.lang');
  const player=$('.playbox'),viewer=$('.viewbox');
  function playerControls(root){
    hydrate(root);
    const stage=$('[data-player]',root),start=$('[data-start]',root),fs=$('[data-full]',root);
    start.onclick=()=>{
      const frame=document.createElement('iframe');
      frame.title=start.dataset.title;frame.allow='fullscreen; autoplay; gamepad';
      const wait=$('.waiting',stage);
      wait.hidden=false;$('.start-wrap',stage).hidden=true;$('.preview',stage).hidden=true;
      frame.onload=()=>{wait.hidden=true;frame.focus()};
      frame.src=start.dataset.start;stage.append(frame);fs.hidden=!document.fullscreenEnabled;
    };
    fs.onclick=async()=>{
      try{if(document.fullscreenElement) await document.exitFullscreen();else await stage.requestFullscreen();
        $('iframe',stage)?.focus()
      }catch{fs.hidden=true}
    };
  }
  if($('.player-page')){playerControls($('.player-page'));return}
  let gallery=[],item=0,last;
  function show(dialog,button){
    last=button;dialog.showModal();$('[data-close]',dialog).focus({preventScroll:true})
  }
  function showPhoto(step){
    item=(item+gallery.length+step)%gallery.length;
    const im=$('img',gallery[item]),large=$('#expanded');
    large.alt=im.alt;large.src=im.src;
    $('#caption').textContent=im.alt;
    $('#counter').textContent=new Intl.NumberFormat(html.lang).format(item+1)+' / '+new Intl.NumberFormat(html.lang).format(gallery.length);
    $('.duo',viewer).hidden=gallery.length<2;
  }
  $$('[data-album]').forEach(button=>on(button,'click',()=>{
    gallery=$$('[data-album]').filter(n=>n.dataset.album===button.dataset.album);
    item=gallery.indexOf(button);showPhoto(0);show(viewer,button)
  }));
  $$('[data-step]').forEach(b=>on(b,'click',()=>showPhoto(+b.dataset.step)));
  on(viewer,'keydown',ev=>{
    if(['ArrowRight','ArrowLeft'].includes(ev.key)){ev.preventDefault();showPhoto((ev.key==='ArrowRight'?1:-1)*dir)}
  });
  let photoTouch;
  on(viewer,'touchstart',ev=>photoTouch=ev.touches[0].clientX,{passive:true});
  on(viewer,'touchend',ev=>{const delta=photoTouch-ev.changedTouches[0].clientX;if(Math.abs(delta)>50)showPhoto(dir*Math.sign(delta))});
  $$('[data-open]').forEach(a=>on(a,'click',ev=>{
    if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
    ev.preventDefault();const root=$('.insert',player);root.replaceChildren($('#player-'+a.dataset.open).content.cloneNode(true));
    playerControls(player);show(player,a);
  }));
  for (const dialog of [viewer,player]){
    on($('[data-close]',dialog),'click',()=>dialog.close());
    on(dialog,'click',ev=>{
      if(ev.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dialog.close()
    });
    on(dialog,'close',()=>{
      if(dialog===player)$('.insert',player).replaceChildren();
      else $('#expanded').removeAttribute('src');
      last?.focus({preventScroll:true})
    });
  }
  const projects=$$('.project'),matches=$$('[data-match]'),filters=$$('[data-filter]');
  let currentFilter='all',match=0;
  function filter(name){
    currentFilter=name;
    for(const a of filters)a.setAttribute('aria-pressed',a.dataset.filter===name);
    for(const row of projects)row.hidden=name!=='all'&&name!==row.dataset.type
  }
  function select(index){
    match=index;matches.forEach((box,i)=>box.hidden=i!==index);
    $$('[data-choice]').forEach((a,i)=>a.setAttribute('aria-pressed',i===match))
  }
  filters.forEach(a=>on(a,'click',()=>{filter(a.dataset.filter);measure()}));
  $$('[data-choice]').forEach(a=>on(a,'click',()=>{select(+a.dataset.choice);draw()}));
  select(state.match||0);filter(state.filter||'all');
  const hero=$('.intro'),figures=$$('.ornament'),film=$('.film'),reel=$('.reel');
  const order=[0,1,2,1,0,-1,-2,-1];
  for(const node of $$('[data-turn]')){
    const image=$('img',node),base=files?image.dataset.file:image.getAttribute('src');let i=0,poses=null,start=null,dragged=false;
    const warm=()=>{
      if(poses)return;
      poses=Array.from({length:5},(_,k)=>{
        const src=base.replace(/0[.]webp$/,String(k-2)+'.webp');
        const im=new Image();im.src=files?files[src]:src;
        return im
      });
    };
    const setpose=(p)=>{warm();image.src=poses[p+2].src};
    on(node,'pointerenter',warm);
    on(node,'pointerdown',ev=>{warm();dragged=false;start=ev.clientX;node.setPointerCapture(ev.pointerId)});
    on(node,'pointermove',ev=>{
      if(start===null||!ev.buttons)return;
      const delta=ev.clientX-start;
      if(Math.abs(delta)>6)dragged=true;
      if(dragged)setpose(cap(Math.round(delta/22),-2,2))
    });
    on(node,'lostpointercapture',()=>start=null);
    on(node,'click',ev=>{
      if(dragged&&ev.detail){dragged=false;return}
      i=(i+1)%order.length;setpose(order[i]);
      if(!reduce.matches)node.animate([{scale:1},{scale:.92,offset:.34},{scale:1.04,offset:.72},{scale:1}],{duration:380,easing:'ease-out'})
    });
  }
  on(hero,'pointermove',ev=>{
    if(reduce.matches||ev.pointerType!=='mouse')return;
    const x=(ev.clientX/innerWidth-.5)*16,y=(ev.clientY/innerHeight-.4)*12;
    hero.style.setProperty('--py',x+'deg');hero.style.setProperty('--px',-y+'deg')
  },{passive:true});
  on(hero,'pointerleave',()=>{hero.style.removeProperty('--py');hero.style.removeProperty('--px')});
  const rail=$('.rail'),events=$('#events'),frame=$('.event-frame'),meter=$('.meter'),buttons=$$('[data-advance]');
  const chapter=$('.chapter'),names=$$('[data-nav]'),sections=names.map(n=>document.getElementById(n.dataset.nav));
  let pinned=false,headH=0,travel=0,extra=0,eventY=0,lastY=0,scrolling=false;
  const value=()=>cap(Math.abs(rail.scrollLeft)/Math.max(1,extra));
  const buttonsState=()=>{
    const p=value();buttons[0].disabled=p<.004;buttons[1].disabled=p>.996;
    meter.style.setProperty('--position',(dir*p*extra/rail.clientWidth*100)+'%')
  };
  const at=x=>{if(Math.abs(x-Math.abs(rail.scrollLeft))>.9)rail.scrollLeft=dir*x};
  function seek(p,immediate=false){
    p=cap(p);
    if(pinned)window.scrollTo({top:eventY+p*travel,behavior:immediate?'instant':motion()});
    else rail.scrollTo({left:dir*p*extra,behavior:immediate?'instant':motion()});
  }
  function advance(s){
    const part=$('.event',rail).offsetWidth+parseFloat(getComputedStyle(rail).columnGap);
    const stops=[...new Set($$('.event',rail).map((_,i)=>Math.min(extra,part*i)))];
    const x=value()*extra;
    const to=s>0?stops.find(v=>v>x+3):stops.reverse().find(v=>v<x-3);
    if(to!=null)seek(to/Math.max(1,extra));
  }
  buttons.forEach(b=>on(b,'click',()=>advance(+b.dataset.advance)));
  on(rail,'keydown',ev=>{
    if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();advance(dir*(ev.key==='ArrowLeft'?-1:1))}
  });
  on(rail,'scroll',buttonsState,{passive:true});
  on(rail,'focusin',ev=>{
    if(!pinned)return;
    const el=ev.target.closest('.event');
    if(!el)return;const r=el.getBoundingClientRect();
    if(r.left<0||r.right>innerWidth)seek($$('.event',rail).indexOf(el)*(el.offsetWidth+parseFloat(getComputedStyle(rail).columnGap))/extra,true)
  });
  function dragStrip(el){
    let down=null,slid=false;
    on(el,'pointerdown',ev=>{
      if(ev.pointerType!=='mouse'||ev.button!==0)return;
      down=[ev.clientX,el.scrollLeft];slid=false;
    });
    on(el,'dragstart',ev=>ev.preventDefault());
    on(window,'pointermove',ev=>{
      if(!down||!ev.buttons)return;
      const dx=down[0]-ev.clientX;
      if(Math.abs(dx)>5)slid=true;
      if(!slid)return;
      if(el===rail&&pinned)seek(dir*(down[1]+dx)/Math.max(1,extra),true);
      else el.scrollLeft=down[1]+dx
    },{passive:true});
    on(window,'pointerup',()=>{down=null;setTimeout(()=>{slid=false},10)});
    on(el,'click',ev=>{if(slid){ev.preventDefault();ev.stopPropagation()}},{capture:true});
  }
  dragStrip(rail);dragStrip(film);
  $$('.tile').forEach(tile=>on(tile,'click',()=>{
    const target=document.getElementById(tile.hash.slice(1));if(target?.hidden){filter('all');measure()}
  }));
  let prevSection='',reelTravel=0;
  function measure(){
    headH=head.offsetHeight;
    extra=Math.max(0,rail.scrollWidth-rail.clientWidth);
    const fit=rail.offsetHeight+$('.section-top',frame).offsetHeight+145<innerHeight-headH;
    pinned=extra>30&&fit&&innerWidth>810&&!reduce.matches&&!matchMedia('(pointer:coarse)').matches;
    travel=pinned?Math.round(extra*.84):0;
    events.style.setProperty('--journey',innerHeight-headH+travel+'px');
    events.classList.toggle('pinned',pinned);
    eventY=events.getBoundingClientRect().top+scrollY-headH;
    meter.style.setProperty('--length',100*rail.clientWidth/rail.scrollWidth+'%');
    reelTravel=Math.max(0,reel.offsetWidth-film.offsetWidth);
    lastY=scrollY;draw();
    if(!reduce.matches&&scrollY<innerHeight)film.scrollLeft=reelTravel*.32;
  }
  function draw(){
    raf=0;
    const h=innerHeight,y=scrollY;
    const read=cap(y/Math.max(1,document.body.scrollHeight-h));
    head.style.setProperty('--read',read);
    chapter.style.setProperty('--read',read);
    let section='home';
    for(const el of sections)if(el.getBoundingClientRect().top<headH+h*.24)section=el.id;
    if(prevSection!==section){
      for(const a of names){
        a.classList.toggle('active',a.dataset.nav===section);
        if(a.dataset.nav===section)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
      }
      chapter.classList.toggle('visible',section!=='home');
      chapter.dataset.current=section;
      prevSection=section;
    }
    if(!reduce.matches&&y<hero.offsetHeight+h*.1){
      const p=cap(y/h);
      figures.forEach((fig,i)=>{
        fig.style.setProperty('--lift',(p*[-97,-132,-52,-103][i])+'px');
        fig.style.setProperty('--turn',(p*[32,-41,-68,105][i])+'deg')
      });
      const dx=(y-lastY)*(innerWidth<620?.95:.61);
      if(Math.abs(dx)>.01&&!film.matches(':focus-within'))film.scrollLeft=cap(film.scrollLeft+dx,0,reelTravel);
    }
    for(const row of projects){
      if(row.hidden)continue;
      const r=row.getBoundingClientRect();
      if(r.top>h+50||r.bottom<-50)continue;
      const v=reduce.matches?0:cap((r.top+r.height/2-h*.5)/h,-1,1);
      const pic=$('.picture',row);
      pic.style.setProperty('--inset',-v*Math.min(innerWidth*(innerWidth<=810?.042:.078),98)+'px');
      pic.style.setProperty('--ly',v*(innerWidth<810?15:49)+'px');
    }
    const poster=$('.jam-poster'),box=$('#jam').getBoundingClientRect();
    poster.style.setProperty('--ly',reduce.matches?'0px':(cap((box.top+box.height/2)/h)-.5)*64+'px');
    if(pinned&&Math.abs(lastY-y)>.1)at(cap((y-eventY)/travel)*extra);
    lastY=y;buttonsState();
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
  on(window,'scroll',schedule,{passive:true});
  on(window,'resize',()=>{clearTimeout(timer);timer=setTimeout(measure,125)});
  on(reduce,'change',measure);
  function here(){
    const anchor=[...sections,...projects].filter(el=>!el.hidden&&el.getBoundingClientRect().top<=headH+100).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top).pop()||hero;
    const r=anchor.getBoundingClientRect();
    return {match,filter:currentFilter,anchor:anchor.id,part:(headH-r.top)/r.height,rail:value(),reel:film.scrollLeft}
  }
  on(language,'click',ev=>{
    if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
    const now=here();
    if(files){
      ev.preventDefault();
      html.lang=fa?'en':'fa';html.dir=fa?'ltr':'rtl';document.body.dataset.lang=html.lang;
      document.title=fa?'SBU Game Lab | Shahid Beheshti University':'گیم‌لب شهید بهشتی | دانشگاه شهید بهشتی';
      site.innerHTML=translations[html.lang];
      setup(now)
    }else{
      try{sessionStorage.setItem('sbu.position',JSON.stringify({...now,lang:fa?'en':'fa',at:Date.now()}))}catch{}
      language.hash=location.hash
    }
  });
  if(!files){
    try{
      const data=JSON.parse(sessionStorage.getItem('sbu.position'));sessionStorage.removeItem('sbu.position');
      if(data&&Date.now()-data.at<12000&&data.lang===html.lang){
        state=data;filter(data.filter);select(data.match)
      }
    }catch{}
  }
  measure();
  document.fonts.ready.then(()=>{
    if(signal.aborted)return;
    measure();
    if(state.anchor){
      const el=document.getElementById(state.anchor);
      const r=el.getBoundingClientRect();
      window.scrollTo({top:el===hero&&state.part<.18?0:scrollY+r.top+state.part*r.height-headH,behavior:'instant'});
      if(el===events&&pinned)seek(state.rail,true);
      if(!pinned)at(state.rail*extra);
      draw();film.scrollLeft=state.reel;
    }else if(pinned)at(cap((scrollY-eventY)/travel)*extra)
  });
}
setup();
})();
