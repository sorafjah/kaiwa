// ── ぶたい：2人の人物、ふきだし、声のとどく範囲を動かす ──
const NS='http://www.w3.org/2000/svg';
const D={near:125,mid:225,far:470};
const REDUCE=(()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}})();
const ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2;
let curStage=null;
class Stage{
  constructor(el,o){curStage?.kill();curStage=this;this.el=el;this.o=o;this.dead=false;this.vol=0;this.reach=0;this.reachT=0;this.fx=[];this.bubs={};this.full=!!o.full;
    el.innerHTML=`<svg class="world" role="img" aria-label="${esc(o.label||'2人が向かい合っている絵')}"><g class="bg">${BG[o.bg]()}</g><g class="rch"></g><g class="p2"></g><g class="p1"></g><g class="fg">${FG[o.bg]||''}</g><g class="fxg"></g></svg><div class="tags"></div><div class="bubs"></div>`;
    this.svg=el.querySelector('svg');this.rch=el.querySelector('.rch');this.fxg=el.querySelector('.fxg');this.bl=el.querySelector('.bubs');this.tags=el.querySelector('.tags');
    const d=typeof o.dist==='number'?o.dist:D[o.dist||'mid'];
    this.you=new Person(o.me||'you',1);this.ot=new Person(o.who,-1);if(o.away)this.ot.face=1;
    this.you.x=this.you.tx=-d/2;this.ot.x=this.ot.tx=d/2;this.you.mount(el.querySelector('.p1'));this.ot.mount(el.querySelector('.p2'));
    this.you.mood(o.my||'normal',o.pose);this.ot.mood(o.mood||'normal',o.opose);if(o.prop)this.you.setProp(o.prop);if(o.oprop)this.ot.setProp(o.oprop);this.you.snap();this.ot.snap();
    this.tagEl=['you','ot'].map(k=>{const t=document.createElement('span');t.className='tag '+k;t.innerHTML=R(this[k].o.n);this.tags.append(t);return t});
    this.cam=null;this.ro=new ResizeObserver(()=>{this.cam=null;this.frame(0);this.lay()});this.ro.observe(el);
    this.last=performance.now();const loop=n=>{if(this.dead)return;if(!el.isConnected){this.kill();return}const dt=Math.min((n-this.last)/1000,1/30);this.last=n;this.frame(dt);requestAnimationFrame(loop)};this.frame(0);requestAnimationFrame(loop)}
  kill(){if(this.dead)return;this.dead=true;this.ro.disconnect();for(const f of this.waits||[])f()}
  dist(k){const d=typeof k==='number'?k:D[k];this.you.tx=-d/2;this.ot.tx=d/2;this.lay()}
  target(){const w=this.el.clientWidth||600,h=this.el.clientHeight||400,d=this.camD||(this.ot.tx-this.you.tx);const wide=w/h>1.95;const bot=this.full?26:-58,ht=328+bot;
    let head=this.o.tight?h*.1:wide?38:Math.max(84,Math.min(210,h*.36));let s=Math.min((h-head)/ht,w/(d+(this.full?200:180)));return{s,cx:0,bot,w,h,wide}}
  frame(dt){const t=this.target();if(!this.cam)this.cam={s:t.s,bot:t.bot};else{const f=1-Math.exp(-dt*6);this.cam.s+=(t.s-this.cam.s)*f;this.cam.bot+=(t.bot-this.cam.bot)*f}
    const c=this.cam,vw=t.w/c.s,vh=t.h/c.s;this.svg.setAttribute('viewBox',`${(-vw/2).toFixed(2)} ${(c.bot-vh).toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}`);
    this.you.step(dt);this.ot.step(dt);
    this.tagEl.forEach((e,i)=>{const p=i?this.ot:this.you;e.style.left=(t.w/2+p.x*c.s)+'px'});
    this.reachT+=dt;if(this.reach>0)this.drawReach();
    for(const f of this.fx)f.step(dt);this.fx=this.fx.filter(f=>!f.done);
    if(Math.abs(this.you.x-this.you.tx)>1||Math.abs(c.s-t.s)>.004)this.lay()}
  // 声のとどく範囲（半径）。0で消す
  setReach(r){this.reach=r;if(!r)this.rch.innerHTML=''}
  drawReach(){const x=this.you.x+44,y=-248,R0=this.reach,a=.62,arc=r=>`M${(x+Math.cos(a)*r).toFixed(1)} ${(y-Math.sin(a)*r).toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(x+Math.cos(a)*r).toFixed(1)} ${(y+Math.sin(a)*r).toFixed(1)}`;
    let s=`<path d="${arc(R0)}L${x} ${y}Z" fill="${C.you}" opacity=".13"/><path d="${arc(R0)}" fill="none" stroke="${C.you}" stroke-width="5" stroke-dasharray="4 12" stroke-linecap="round"/>`;
    for(let i=0;i<3;i++){const k=((REDUCE?.3:this.reachT*.55)+i/3)%1,r=20+k*(R0-20);s+=`<path d="${arc(r)}" fill="none" stroke="${C.you}" stroke-width="${(7-4*k).toFixed(1)}" stroke-linecap="round" opacity="${(.75*(1-k)+.1).toFixed(2)}"/>`}
    this.rch.innerHTML=s}
  wait(ms){return new Promise((ok,no)=>{const t=setTimeout(()=>this.dead?0:ok(),REDUCE?Math.min(ms,400):ms)})}
  clear(side){for(const k of side?[side]:['you','ot']){this[k].qHide=false;this.bubs[k]?.remove();delete this.bubs[k]}}
  // kind: soft / hard / small / note / quiet / think
  say(side,text,kind='soft',o={}){this.clear(side);const p=this[side],e=document.createElement('div');e.className=`bub ${side} ${kind}`;e.innerHTML=`<svg class="bs" aria-hidden="true"></svg><small>${R(p.o.n+(kind==='think'?'の心の中':kind==='note'?'（動き）':''))}</small>${S(text,'','p','',side!=='you'?this.o.who:/note|quiet/.test(kind)&&!/。$/.test(text)?'':'you')}`;this.bl.append(e);this.bubs[side]=e;this.lay();if(!['note','quiet','think'].includes(kind)&&!o.mute)p.talkT=Math.min(2.4,.4+text.length*.07);if(kind==='hard')p.hop=REDUCE?0:.9;return e}
  lay(){const t=this.target(),mid=t.w/2,gap=6;
    for(const k of ['you','ot']){const e=this.bubs[k];if(!e)continue;const p=this[k],px=mid+p.tx*t.s,side=k==='you'?px-72*t.s:t.w-(px+72*t.s),beside=t.wide&&side>=196,top=t.h-(325+t.bot)*t.s;
      let mw=beside?Math.min(370,side-30):Math.min(400,t.w/2-gap-8);e.style.maxWidth=mw+'px';e.classList.toggle('beside',beside);p.qHide=!beside;
      const w=e.offsetWidth,h=e.offsetHeight;let x,y,tx,ty;
      if(beside){x=k==='you'?px-72*t.s-w-8:px+72*t.s+8;const my=t.h-(262+t.bot)*t.s;y=Math.max(8,Math.min(my-h*.6,t.h-h-46));tx=k==='you'?w+15:-15;ty=Math.min(h-26,Math.max(26,my-y))}
      else{x=k==='you'?Math.min(px-w*.6,mid-gap-w):Math.max(px-w*.4,mid+gap);x=Math.max(8,Math.min(x,t.w-w-8));y=Math.max(6,top-h-16);tx=Math.max(34,Math.min(w-34,px-x));ty=h+17;if(y+h>top-4)ty=h+13}
      e.style.left=x+'px';e.style.top=y+'px';this.shape(e,w,h,tx,ty,beside,k)}}
  shape(e,w,h,tx,ty,beside,k){const s=e.querySelector('.bs'),col=k==='you'?C.you:C.ot,kind=e.classList;s.setAttribute('viewBox',`-20 -20 ${w+40} ${h+40}`);s.style.width=w+40+'px';s.style.height=h+40+'px';
    if(kind.contains('hard')){let d='',n=0;const P=[],st=26;for(let x=0;x<w;x+=st)P.push([x,0,0,-1]);for(let y=0;y<h;y+=st)P.push([w,y,1,0]);for(let x=w;x>0;x-=st)P.push([x,h,0,1]);for(let y=h;y>0;y-=st)P.push([0,y,-1,0]);
        P.forEach(([x,y,nx,ny],i)=>{const o=i%2?9:-1;d+=(i?'L':'M')+(x+nx*o).toFixed(1)+' '+(y+ny*o).toFixed(1)});const t=beside?(k==='you'?`M${w-4} ${ty-12}L${tx} ${ty}L${w-4} ${ty+10}`:`M4 ${ty-12}L${tx} ${ty}L4 ${ty+10}`):`M${tx-14} ${h-3}L${tx} ${ty}L${tx+10} ${h-3}`;
        s.innerHTML=`<path d="${d}Z" fill="#fff" stroke="${col}" stroke-width="4" stroke-linejoin="round"/><path d="${t}" fill="#fff" stroke="${col}" stroke-width="4" stroke-linejoin="round"/>`;return}
    const sm=kind.contains('small'),th=kind.contains('think'),nt=kind.contains('note')||kind.contains('quiet');
    const t=nt?'':th?'':beside?(k==='you'?`M${w-3} ${ty-13}L${tx} ${ty}L${w-3} ${ty+9}`:`M3 ${ty-13}L${tx} ${ty}L3 ${ty+9}`):`M${tx-13} ${h-3}L${tx} ${ty}L${tx+9} ${h-3}`;
    s.innerHTML=`<rect x="0" y="0" width="${w}" height="${h}" rx="${nt?8:Math.min(24,h/2)}" fill="${nt?'#fff8dc':'#fff'}" stroke="${col}" stroke-width="${sm?2.5:4}" ${sm||th?'stroke-dasharray="7 7"':''}/>`+(t?`<path d="${t}" fill="#fff" stroke="${col}" stroke-width="${sm?2.5:4}" stroke-linejoin="round" stroke-linecap="round"/><path d="${t}Z" fill="#fff"/>`:'')+(th?(beside?`<circle cx="${k==='you'?w+12:-12}" cy="${ty}" r="6" fill="#fff" stroke="${col}" stroke-width="3"/>`:`<circle cx="${tx}" cy="${h+10}" r="6" fill="#fff" stroke="${col}" stroke-width="3"/>`):'')}
  // ことばの玉が相手へ飛ぶ。reach<1 だと、とちゅうで落ちる
  fly(kind='soft',reach=1,from='you'){const a=this[from],b=from==='you'?this.ot:this.you,dir=from==='you'?1:-1,col=from==='you'?C.you:C.ot,g=document.createElementNS(NS,'g');
    const burst=Array.from({length:18},(_,i)=>{const r=i%2?14:27,q=i/18*6.283;return(i?'L':'M')+(Math.cos(q)*r).toFixed(1)+' '+(Math.sin(q)*r*.85).toFixed(1)}).join('')+'Z';
    g.innerHTML=kind==='hard'?`<path d="${burst}" fill="${col}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>`:kind==='note'?`<rect x="-17" y="-21" width="34" height="42" rx="4" fill="${C.yel}" stroke="${C.ink}" stroke-width="3"/><path d="M-9-9H9M-9 1H9M-9 11H2" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>`:kind==='quiet'?`<g fill="${col}"><circle cx="-14" r="5"/><circle r="5"/><circle cx="14" r="5"/></g>`:`<g transform="scale(${kind==='small'?.55:1})"><path d="M-7 14L${-14*dir} 25L6 15Z" fill="${col}" stroke="${C.ink}" stroke-width="3"/><rect x="-24" y="-17" width="48" height="33" rx="15" fill="${col}" stroke="${C.ink}" stroke-width="3"/><path d="M-11-4H11M-11 5H4" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></g>`;
    this.fxg.append(g);const x0=a.x+58*dir,y0=-244,x1=b.x-40*dir,y1=-250,T=REDUCE?.05:kind==='hard'?.42:kind==='quiet'?1.1:.75;let t=0;
    return new Promise(ok=>{this.fx.push({step:dt=>{t+=dt;const k=Math.min(1,t/T),e=kind==='hard'?k:ease(k);let x,y;if(reach>=1){x=x0+(x1-x0)*e;y=y0+(y1-y0)*e-Math.sin(e*Math.PI)*(kind==='hard'?6:46)}else{x=x0+(x1-x0)*reach*e;y=y0+(e*e)*(y0*-1-20)}
        g.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${kind==='hard'?(t*500)%360:reach<1?e*70*dir:0})`);if(kind==='quiet')g.setAttribute('opacity',Math.sin(k*Math.PI).toFixed(2));
        if(k>=1&&!this._x){}if(k>=1){const me=this.fx.find(f=>f.g===g);me.done=true;if(reach<1)setTimeout(()=>g.remove(),700);else g.remove();if(kind==='hard'&&!REDUCE)b.hop=.5;ok()}},g})})}
}
