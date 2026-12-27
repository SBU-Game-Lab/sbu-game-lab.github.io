import {yaldaResults} from './results.mjs';
export const en=document.documentElement.lang==='en', t=(fa,eng)=>en?eng:fa;
const fmt=new Intl.NumberFormat(en?'en':'fa-IR');
export const num=n=>fmt.format(n);
export function display(box=document.querySelector('[data-leaders]')){
  box.replaceChildren();
  for(const [i,row] of yaldaResults.entries()){
    const item=document.createElement('div');
    for(const [tag,value] of [['b',num(i+1)],['span',row.name],['strong',num(row.score)]]){
      const el=document.createElement(tag);el.textContent=value;
      if(tag==='span')el.dir='auto';
      item.append(el);
    }
    box.append(item);
  }
}
