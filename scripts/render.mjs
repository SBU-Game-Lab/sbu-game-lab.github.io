import {yaldaResults} from '../yalda/results.mjs';
import {readFileSync as file,writeFileSync as write,existsSync,mkdirSync} from 'node:fs';
import {dirname,join,resolve,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {channels,copy,games,events,competitions} from './content.mjs';
import {ic} from './icons.mjs';
const root = fileURLToPath(new URL('../',import.meta.url));
const origin = 'https://sbu-game-lab.github.io/';
const e = x => String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const local = id => existsSync(join(root,'runtime',id,'index.html'));
const playable = game => local(game.id) || ['project-eclipse','sugar-rush','arena','nyx'].includes(game.id);
const stock = ['arena','project-eclipse','nyx','ashenheim','sugar-rush','blade-and-bow','berserk-survivors'];
const chronologicalEvents = [...events].sort((a,b)=>a.date.localeCompare(b.date));
const projects = [...games].sort((a,b)=>(stock.indexOf(a.id)+1||1000)-(stock.indexOf(b.id)+1||1000));
const section = (lang,id='') => (lang==='en'?'en/':'')+(id?'play/'+id+'/':'');
const other=lang=>lang==='fa'?'en':'fa';
const external='target="_blank" rel="noopener noreferrer"';
const dates = lang => new Intl.NumberFormat(lang==='fa'?'fa-IR':'en');
const btn = (label,url,icon='github',cls='secondary',attrs='')=>`<a href="${e(url)}" ${attrs} class="btn ${cls}">${ic(icon)}<span>${e(label)}</span></a>`;
const logo = `<span class="brand-icon">${ic('alien')}</span><span class="wordmark" dir="ltr" lang="en">SBU Game Lab</span>`;
const scene = (lang,i) => (lang==='fa'?['چایخانه','تخت جمشید','شب یلدا']:['Teahouse','Persepolis','Yalda Night'])[i]||'';
const runtimeURL=(game,base,inline)=>!inline&&local(game.id)?base+'runtime/'+game.id+'/':origin+'runtime/'+game.id+'/';
function markup(lang,inline=false,active=''){
  const fa=lang==='fa', t=copy[lang], alt=other(lang), choose=(a,b)=>fa?a:b;
  const name=choose('خانه','Home'), menu=choose('فهرست','Menu');
  const base=inline?'./':'../'.repeat(section(lang,active).split('/').length-1)||'./';
  const home=active?base+section(lang)+'index.html':'';
  const link=inline?'#'+alt:base+section(alt,active)+'index.html';
  const image=(file,alt='',cls='',priority=false)=>`<img ${inline?'data-file':'src'}="${base}assets/images/${e(file)}" alt="${e(alt)}" class="${cls}" decoding="async" ${priority?'':'loading="lazy"'}>`;
  const light=(file,caption,group,cls='')=>`<button class="shot ${cls}" data-album="${group}" aria-label="${e(t.poster+' · '+caption)}">${image(file,caption)}<span class="zoom">${ic('zoom')}</span></button>`;
  const nav=[['home',name],...t.nav].map(([id,label])=>`<a href="${home}#${id}" data-nav="${id}">${e(label)}</a>`).join('');
  const header=`<a class="skip" href="#content">${t.skip}</a><header class="mast">
    <div class="topbar wrap">
      <a class="identity" href="${home}#home" aria-label="${t.brand}">${logo}</a>
      <nav id="nav" aria-label="${menu}">${nav}</nav>
      <div class="utilities">
        <a class="lang" data-language href="${link}" hreflang="${alt}" lang="${alt}" dir="ltr">${ic('globe')} ${t.switch}</a>
        <a class="repo" href="${channels.github}" ${external} aria-label="${t.source}">${ic('github')}</a>
        <button class="menubtn" aria-expanded="false" aria-label="${menu}" aria-controls="nav">${ic('menu')}${ic('cross')}</button>
      </div>
    </div><div class="reading"></div></header>`;
  const footer=`<footer><div class="wrap foot">
    <div class="foot-brand"><a class="identity" href="${home}#home" aria-label="${t.brand}">${logo}</a><p>${t.footer}</p></div>
    <div class="foot-links">
      <a href="${channels.telegram}" ${external}>${ic('telegram')}${t.telegram}</a>
      <a href="${channels.tournaments}" ${external}>${ic('trophy')}${t.tournamentChannel}</a>
      <a href="${channels.github}" ${external}>${ic('github')}${t.source}</a>
    </div><a class="square" href="${home}#home" aria-label="${name}">${ic('up')}</a>
  </div></footer>`;
  const topLabel=choose('بازگشت به بالای صفحه','Back to top');
  const chapter=`<a href="#home" class="chapter" title="${topLabel}" aria-label="${topLabel}">
    <svg class="dial" aria-hidden="true" viewBox="0 0 46 46"><circle cx="23" cy="23" r="21.5"/><circle pathLength="100" cx="23" cy="23" r="21.5"/></svg>
    ${['pad','alien','calendar','trophy','up'].map(ic).join('')}</a>`;
  const privateSource = `<small>${choose('به انتخاب سازنده، مخزن گیت‌هاب این بازی خصوصی است.','The developer has chosen to keep the GitHub repository private.')}</small>`;
  const player=(game)=>{
    const info=game[lang],src=runtimeURL(game,base,inline);
    return `<div class="player-content" data-id="${game.id}">
      <div class="play-title"><h2 dir="ltr">${e(game.title)}</h2><span>${t.runtimeTitle}</span></div>
      <div class="play-stage" data-player>
        <div class="preview">${game.images.map(f=>image(f,'','',true)).join('')}</div>
        <div class="start-wrap"><button class="btn primary" data-start="${src}" data-title="${e(game.title)}">${ic('play')}${t.load}</button>
          <div class="size">${e(info.size||'')}</div></div>
        <span class="waiting" hidden>${t.gameStarting}</span>
      </div>
      <div class="player-actions"><a class="plain" ${external} href="${src}">${t.newTab}</a><button class="plain" data-full hidden>${ic('zoom')}${t.full}</button>
        ${game.source ? `<a class="plain" ${external} href="${game.source}">${ic('github')}${t.source}</a>` : privateSource}</div>
      <div class="how">${info.controls ? `<strong>${t.keyboard}</strong>` : ''}<p>${e(info.controls||info.description)}</p></div>
    </div>`;
  };
  if(active) return header+`<main id="content" class="player-page"><a class="plain" href="${home}#${active}">${t.back}</a>${player(games.find(g=>g.id===active))}</main>`+footer;
  const art=(game,zoom=false)=>`<div class="game-image ${game.images.length>1?'triple':''}">${game.images.map((f,i)=>{
    const caption = game.title+(game.images.length>1?' · '+scene(lang,i):'');
    return zoom?light(f,caption,'project-'+game.id):image(f,'','',true)
  }).join('')}</div>`;
  const figures=['pad','pocket','heart','cross'].map((id,i)=>{
    const label=choose(['چرخاندن دستهٔ بازی','چرخاندن کنسول دستی','قلب','علامت مثبت'],['Rotate controller','Rotate handheld','Heart','Plus'])[i];
    const contents=`<span class="tilt"><img alt="" ${inline?'data-file':'src'}="${base}assets/objects/${id}0.webp" draggable="false" fetchpriority="high"></span>`;
    return i>1?`<span class="ornament ${id}" aria-hidden="true">${contents}</span>`:`<button class="ornament ${id}" aria-label="${label}" data-turn="${id}">${contents}</button>`
  }).join('');

  const yalda=(inline?origin:base)+'yalda/'+(fa?'':'?en');
  const cover=`<div class="game-image yalda-art"><img alt="" ${inline?'data-file':'src'}="${base}yalda/night.jpg"><img alt="" ${inline?'data-file':'src'}="${base}yalda/anar.png${inline?'':'?v=2'}"></div>`;
  const challenges=`<section class="wrap challenges" id="challenges" aria-labelledby="challenges-title">
    <div class="eyebrow">${ic('spark')} CHALLENGES</div>
    <h2 id="challenges-title">${choose('آرشیو چالش‌ها','Challenge archive')}</h2>
    <article id="yalda" class="challenge">
      <div class="challenge-intro">
        <a href="${yalda}" aria-label="${choose('بازی تمرینی یلدا','Play Yalda for fun')}">${cover}</a>
        <div class="category">${choose('آذر ۱۴۰۵ · پایان‌یافته','December 2026 · Completed')}</div>
        <h3 lang="en" dir="ltr">Sugar Rush · Yalda</h3>
        <a class="plain" href="${yalda}">${ic('play')}${choose('بازی بدون ثبت امتیاز','Play without ranking')}</a>
      </div>
      <table class="standings">
        <caption>${ic('trophy')} ${choose('پنج نفر برتر شب یلدا','Yalda Night · Final top five')}</caption>
        <thead><tr><th scope="col">${choose('رتبه','Rank')}</th><th scope="col">${choose('بازیکن','Player')}</th><th scope="col">${choose('امتیاز','Score')}</th></tr></thead>
        <tbody>${yaldaResults.map(({name,score},i)=>`<tr><td><span>${dates(lang).format(i+1)}</span></td><th scope="row"><bdi>${e(name)}</bdi></th><td>${dates(lang).format(score)}</td></tr>`).join('')}</tbody>
      </table>
    </article>
  </section>`;
  const ribbon=projects.map(game=>`<a class="tile" href="#${game.id}" aria-label="${e(game.title)}">${art(game)}<span dir="ltr">${e(game.title)}</span></a>`).join('');
  const hero=`<section class="intro" id="home" aria-labelledby="hero">
    <div class="hero-layout">${figures}
      <div class="hero-type">
        <div class="overline">${ic('spark')}<span>${t.university}</span>${ic('spark')}</div>
        <h1 id="hero">${fa?'<em>گیم‌لب</em> شهید بهشتی':'SBU <em>Game Lab</em>'}</h1>
        <p>${t.intro}</p>
        <div class="actions">${btn(t.explore,'#games','pad','primary')}${btn(t.browseEvents,'#events','calendar')}</div>
      </div>
    </div>
    <div class="film" role="region" aria-label="${t.games}"><div class="reel" dir="ltr">${ribbon}</div></div>
    <a class="scroll-more" href="#games" aria-label="${t.games}">${ic('down')}</a>
  </section>`;
  const cards=projects.map((game,i)=>{
    const play=playable(game), d=game[lang], url=inline?origin+section(lang,game.id):base+section(lang,game.id)+'index.html';
    return `<article id="${game.id}" class="project" data-type="${play?'web':'repo'}">
      <div class="picture">${art(game,true)}</div>
      <div class="project-body">
        <div class="category">${d.genre}</div>
        <h3 lang="en" dir="ltr">${e(game.title)}</h3>
        <p>${e(d.description)}</p>
        <div class="actions">${play?btn(t.play,url,'play','primary','data-open="'+game.id+'"'):''}
        ${game.source ? btn(t.source,game.source,'github','secondary',external+' aria-label="'+e(t.source+' · '+game.title)+'"') : privateSource}</div>
      </div>
    </article>`;
  }).join('\n');
  const sections=(en,faLabel)=>`<div class="eyebrow">${ic('spark')}<span>${choose(en,faLabel)}</span></div>`;
  const filters=[['all',choose('همهٔ بازی‌ها','All games')],['web',t.play],['repo',choose('فقط گیت‌هاب','GitHub only')]];
  const library=`<section id="games" class="library wrap" aria-labelledby="game-title">
    <div class="section-top">
      <div>${sections('GAME LIBRARY','PROJECTS')}<h2 id="game-title">${t.games}</h2></div>
      <div class="filters" role="group" aria-label="${t.games}">${filters.map(([id,label],i)=>`<button data-filter="${id}" aria-pressed="${!i}">${label}</button>`).join('')}</div>
    </div>
    <div class="project-list">${cards}</div>
  </section>`;
  const jam=`<section id="jam" aria-labelledby="jam-title">
    <div class="jam wrap">
      <div class="jam-text">${sections('GAME JAM','WORKSHOP & JAM')}
        <h2 id="jam-title">${t.jam}</h2>
        <div class="date">${ic('calendar')}${t.jamDate}</div>
        <p>${t.jamSummary}</p>
        <ol>${t.jamSchedule.map(line=>'<li>'+line+'</li>').join('')}</ol>
      </div>
      ${light('game-jam.webp',t.jam,'jam','jam-poster')}
    </div>
  </section>`;
  const duo=(group)=>`<div class="duo">${[-1,1].map((step,i)=>`<button aria-label="${i?t.next:t.previous}" class="square" data-${group}="${step}">${ic((i===0)!==fa?'prev':'next')}</button>`).join('')}</div>`;
  const archive=`<section id="events" aria-labelledby="archive-head"><div class="event-frame">
    <div class="section-top wrap"><div>${sections('EVENT ARCHIVE','TALKS & WORKSHOPS')}<h2 id="archive-head">${t.events}</h2></div>${duo('advance')}</div>
    <div class="rail" tabindex="0" role="region" aria-label="${t.events}">
      ${chronologicalEvents.map(event=>{
        const d=event[lang];
        return `<article class="event">${light(event.image,d.title,'events','poster')}<div><time datetime="${event.date}">${d.month}</time><h3>${e(d.title)}</h3><p>${e(d.description)}</p></div></article>`
      }).join('')}
    </div>
    <div class="meter wrap"><div></div></div>
  </div></section>`;
  const contests=`<section id="tournaments" class="wrap tournaments" aria-labelledby="tour-head">
    <div class="section-top"><div>${sections('TOURNAMENTS','COMPETITIVE GAMING')}<h2 id="tour-head">${t.tournaments}</h2></div>
      ${btn(t.tournamentChannel,channels.tournaments,'telegram','secondary',external)}</div>
    <div class="switches" role="group" aria-label="${t.tournaments}">
      ${['Counter-Strike 2','Dota 2'].map((k,i)=>`<button data-choice="${i}" aria-pressed="${!i}" dir="ltr">${k}</button>`).join('')}</div>
    ${[competitions.cs2,competitions.dota].map((c,i)=>{
      const d=c[lang];
      return `<article class="match" data-match="${i}" ${i?'hidden':''}>
        <div class="match-body"><div class="date">${ic('trophy')}<time datetime="${c.date}">${d.month}</time><span>·</span>${d.format}</div>
          <h3>${e(d.title)}</h3><p>${e(d.description)}</p></div>
        <div class="match-media">${i?light('dota.webp',d.title,'dota','dota'):c.photos.map(p=>light(p.file,p[lang],'cs')).join('')}</div>
      </article>`;
    }).join('')}</section>`;
  const modals=`<dialog class="viewbox" aria-label="${t.poster}"><div class="dialog-bar"><div id="caption"></div><button data-close class="square" aria-label="${t.close}">${ic('cross')}</button></div><img id="expanded" alt=""><div class="dialog-bar"><span id="counter"></span>${duo('step')}</div></dialog>
    <dialog class="playbox" aria-label="${t.runtimeTitle}"><button data-close class="square" aria-label="${choose('بستن','Close')}">${ic('cross')}</button><div class="insert"></div></dialog>
    ${projects.filter(playable).map(g=>`<template id="player-${g.id}">${player(g)}</template>`).join('')}`;
  return header+'<main id="content">'+hero+library+jam+archive+contests+challenges+'</main>'+footer+chapter+modals;
}
function wrap(lang,mode='',active=''){
 const single=mode==='single',fa=lang==='fa',t=copy[lang],base=single?'./':'../'.repeat(section(lang,active).split('/').length-1)||'./';
 const load=path=>file(join(root,path),'utf8');
 function data(path){const type={'.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'}[extname(path)];return 'data:'+type+';base64,'+file(join(root,path)).toString('base64')}
 const licenses=single?'/*\n'+['spacegrotesk','vazirmatn'].map(n=>load('assets/fonts/OFL-'+n+'.txt')).join('\n')+'\n*/':'';
 const assets={};
 let body=markup(lang,single,active);
 if(single){
   body+='<template id="alt">'+markup(other(lang),true)+'</template>';
   for(const [,key] of body.matchAll(/data-file="([^"]+)"/g))assets[key]??=data(key);
   for(const obj of ['pad','pocket'])for (const n of [-2,-1,1,2]){const k='./assets/objects/'+obj+n+'.webp';assets[k]=data(k)}
 }
 const title=active?projects.find(x=>x.id===active).title+' | '+t.brand:t.brand+' | '+t.university;
 return `<!doctype html>
<html lang="${lang}" dir="${fa?'rtl':'ltr'}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(t.description)}"><meta name="theme-color" content="#101016">
<link rel="icon" type="image/png" href="${single?data('assets/images/logo.png'):base+'assets/images/logo.png'}">
${single?'':`<link rel="canonical" href="${origin+section(lang,active)}">
<link rel="alternate" href="${origin+section(other(lang),active)}" hreflang="${other(lang)}">
<meta property="og:image" content="${origin}assets/images/logo.png">`}
${single?`<style>${licenses}
${load('assets/fonts/fonts.css').replace(/url\(\.\/([^)]+)\)/g,(_,name)=>'url('+data('assets/fonts/'+name)+')')}\n${load('assets/site.css')}</style>`:`<link href="${base}assets/fonts/fonts.css" rel="stylesheet"><link href="${base}assets/site.css?v=challenges-1" rel="stylesheet">`}
</head><body data-lang="${lang}"><div id="site">${body}</div>
${single?'<script>window.localArt='+JSON.stringify(assets)+';<\/script><script>'+load('assets/site.js')+'<\/script>':`<script src="${base}assets/site.js"><\/script>`}
</body></html>`;
}
for(const lang of ['fa','en']){
  for(const id of ['',...games.filter(playable).map(g=>g.id)]){
    const dest=join(root,section(lang,id),'index.html');
    mkdirSync(dirname(dest),{recursive:true});write(dest,wrap(lang,'',id));
  }
}
if(process.argv[2]) write(resolve(process.argv[2]),wrap('fa','single'));
