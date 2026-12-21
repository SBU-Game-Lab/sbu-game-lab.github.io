// Sugar Rush Yalda: fixed 60 Hz simulation shared by the browser and the score verifier.
// A frame of input (30 Hz) stores a horizontal target. Zero releases the trigger.
export const LIMIT = 5400, CHARGE = 5, W = 360, H = 640, Y = 579;
const clamp = (x,l,h) => Math.min(h,Math.max(l,x));
export function round(seed, emit=()=>{}, legacy=false) {
  // Existing tickets replay with the spread and spawn timing used when issued.
  const fan=legacy?[-5,-2.5,0,2.5,5]:[-2.5,0,2.5];
  const rand=()=>{ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296 };
  const g={x:180,hearts:3,guard:0,frame:0,done:false,score:0,burst:0,charge:0,shots:[],enemies:[],coins:[]};
  let tick=0, spawn=35, shot=0;
  function enemy(kind,x,y,vx,vy) {
    const w=[0,24,28,34][kind], h=[0,21,49,58][kind];
    g.enemies.push({kind,x,y,vx,vy,w,h,life:kind+1,angle:0,spin:(rand()-.5)*.043,
      bounce:9.4+rand()*2.9,flash:0});
  }
  function step(input) {
    tick++; if(g.guard)g.guard--;
    const ramp=tick/10800, speed=.85+.53*ramp;
    if(input) g.x+=clamp(29+(input-1)*302/254-g.x,-8,8);
    if(tick>=spawn) {
      const kind=tick===35?1:rand()<.22+ramp*.35?3:rand()<.66?2:1;
      enemy(kind,tick===35?180:32+rand()*296,-30,tick===35?0:(rand()<.5?-1:1)*(1+rand()*1.1),1.6);
      const pressure=legacy?0:.05*clamp((tick-1800)/9000,0,1);
      spawn=tick+Math.floor((119+rand()*40)*(1-.55*ramp)*(1-pressure));
    }
    if(g.burst) g.burst--;
    if((input||g.burst)&&tick>=shot) {
      shot=tick+(g.burst?7:9);
      for(const vx of g.burst?fan:[0])
        g.shots.push({x:g.x,y:Y-36,vx,vy:-10+Math.abs(vx)*.25});
      emit('shoot',g.x,Y-36);
    }
    for(const s of g.shots){s.x+=s.vx;s.y+=s.vy}
    for(const a of g.enemies.slice()){
      a.x+=a.vx*speed; a.vy+=.177*speed; a.y+=a.vy*speed;
      a.angle+=a.spin*speed;
      if(a.flash) a.flash--;
      if(a.x<a.w/2||a.x>W-a.w/2){
        a.x=clamp(a.x,a.w/2,W-a.w/2); a.vx*=-1; a.spin*=-1;
      }
      if(a.y>=H-a.h/2){
        a.y=H-a.h/2; a.vy=-a.bounce;
        if(!a.vx)a.vx=1.5;
      }
      for(const s of g.shots){
        if(s.dead||Math.abs(s.x-a.x)>a.w*.5+4||Math.abs(s.y-a.y)>a.h*.44+6)continue;
        s.dead=true; a.flash=4;
        if(--a.life>0){emit('hit',s.x,s.y);continue}
        emit(['','sugar','can_small','can_big'][a.kind],a.x,a.y);
        if(a.kind>1)for(const d of [-1,1])
          enemy(a.kind-1,a.x+d*10,a.y,d*(1.15+rand()*.95),a.y<100?0:-4);
        g.coins.push({x:a.x,y:a.y,vy:-1.6});
        break;
      }
    }
    g.shots=g.shots.filter(s=>!s.dead&&s.y>-10&&s.x>-6&&s.x<W+6);
    g.enemies=g.enemies.filter(a=>a.life>0);
    g.coins=g.coins.filter(c=>{
      c.vy=Math.min(3.7,c.vy+.138); c.y+=c.vy;
      if(Math.abs(c.y-Y)<33&&Math.abs(c.x-g.x)<46){
        g.score++;emit('coin',c.x,c.y);
        if(++g.charge===CHARGE){
          g.burst=210;g.charge=0;emit('gas',g.x,Y);
        }
        return false;
      }
      return c.y<H+10;
    });
    if(!g.guard&&g.enemies.some(a=>Math.abs(a.x-g.x)<a.w*.41+12&&Math.abs(a.y-Y)<a.h*.39+18)){
      g.guard=120; g.hearts--; emit("hurt",g.x,Y);
      if(!g.hearts)g.done=true;
    }
  }
  g.advance=input=>{
    if(g.done)return;
    step(input); if(!g.done)step(input);
    if(++g.frame>=LIMIT)g.done=true;
  };
  return g;
}
