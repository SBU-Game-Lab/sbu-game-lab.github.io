const service='https://sbu-yalda-scores.shivaonsora1353.chatgpt.site/api/';
export const en=document.documentElement.lang==='en', t=(fa,eng)=>en?eng:fa;
const fmt=new Intl.NumberFormat(en?'en':'fa-IR');
export const num=n=>fmt.format(n);
export async function api(endpoint,body){
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),8000);
  try{
    const r=await fetch(service+endpoint,{method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,credentials:'omit',cache:'no-store',signal:ctl.signal});
    if(!r.ok)throw Error(String(r.status));
    return await r.json();
  }finally{clearTimeout(timer)}
}
export function display(rows,box=document.querySelector('[data-leaders]')){
  box.replaceChildren();
  if(!rows.length)box.textContent=t('هنوز رکوردی ثبت نشده. اولین نفر باش!','No scores yet. Be the first!');
  for(const [i,row] of rows.slice(0,5).entries()){
    const item=document.createElement('div');
    for(const [tag,value] of [['b',num(i+1)],['span',row.name],['strong',num(row.score)]]){
      const el=document.createElement(tag);el.textContent=value;
      if(tag==='span')el.dir='auto';
      item.append(el);
    }
    box.append(item);
  }
}
let serial=0;
export async function refresh(){
  const target=document.querySelector('[data-leaders]'), id=++serial;
  if(!target.textContent)target.textContent=t('در حال دریافت رکوردها…','Loading scores…');
  try{const rows=await api('scores');if(id===serial)display(rows,target)}
  catch{if(id===serial)target.textContent=t('ارتباط با جدول برقرار نشد. کمی بعد دوباره امتحان کن.','Scores unavailable. Please try again later.')}
}
if(document.querySelector('#yalda [data-leaders]')){
  let visible=false;
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)refresh()});
  setInterval(()=>{if(visible&&!document.hidden)refresh()},30000);
  observer.observe(document.querySelector('#yalda'));
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
}
