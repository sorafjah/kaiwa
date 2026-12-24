// ── 登場人物（すべて架空）。右向きにかいて、相手役は左右を反対にする。足もとが (0,0) ──
const C={ink:'#252b4a',you:'#2459c4',ot:'#c2560c',yel:'#ffd34d',paper:'#ffffff',line:'#8f9ac2'};
const WHO={
  you:{m:1,n:'あなた',skin:'#f6d2b0',hair:'short',hc:'#4b3527',top:'#3f78dc',in:'#ffffff',leg:'#3a4166'},
  nemo:{n:'ネモ',skin:'#f0c39b',hair:'bob',hc:'#2f2a3a',top:'#ee8a3c',in:'#ffffff',leg:'#3a4166'},
  ruto:{m:1,n:'ルト',skin:'#e3b187',hair:'spiky',hc:'#7b4a24',top:'#4f9d62',in:'#ffffff',leg:'#3a4166'},
  pino:{n:'ピノ',skin:'#f7d7bb',hair:'pony',hc:'#9a5b34',top:'#9471c9',in:'#ffffff',leg:'#3a4166',glass:1},
  kunugi:{m:1,n:'クヌギ先生',skin:'#edc198',hair:'side',hc:'#35343c',top:'#2f8a86',in:'#fff3d0',leg:'#5b5148',tie:1},
  shiori:{n:'図書室の先生',skin:'#f4cda8',hair:'bun',hc:'#5d4438',top:'#c65f72',in:'#fff3d0',leg:'#4a4f66'},
  ten:{m:1,n:'店員さん',skin:'#eec29c',hair:'cap',hc:'#3b3140',top:'#ffffff',in:'#ffffff',leg:'#4a4f66',apron:'#2f8a5e'},
  regi:{m:1,n:'店員さん',skin:'#f6d2b0',hair:'cap',hc:'#84502f',top:'#ffffff',in:'#ffffff',leg:'#4a4f66',apron:'#c2560c'},
  kyaku:{n:'ほかのお客さん',skin:'#efc8a4',hair:'grey',hc:'#b9bccb',top:'#7d8fbf',in:'#fff3d0',leg:'#5b5148'}
};
const HAIR={
  short:['','M-56 9C-67-48-32-67 4-65C45-63 63-35 54-3C51-17 45-26 37-33C20-22-6-20-24-29C-30-20-36-8-38 7C-43-4-52-2-56 9Z'],
  bob:['M-59-10C-64-72 62-74 58-6L61 32C54 47 38 46 33 38L-38 42C-58 50-68 36-59-10Z','M-57 14C-66-48-30-67 4-65C47-63 63-32 56 14C50 6 48-8 46-20C24-13-10-13-30-23C-34-8-37 10-41 28C-52 30-57 24-57 14Z'],
  spiky:['','M-55 8L-67-12-56-21-66-43-45-45-43-68-22-58-8-78 8-61 31-73 35-54 56-52 50-34 63-21 53-4 42-28 26-19 12-33-6-19-22-33-33-12-37 8C-43-4-51-2-55 8Z'],
  pony:['M-40-34C-86-52-104-8-88 36C-83 50-70 46-68 32C-64 10-58-6-42-14Z','M-56 9C-67-48-32-67 4-65C45-63 63-35 55 2C52-12 44-24 30-34C14-18-14-12-36-12C-37-4-38 2-39 10C-44 0-52 0-56 9Z'],
  side:['','M-56 9C-67-46-34-67 6-67C47-65 63-36 54-1C51-14 46-24 40-31C28-35 12-40-4-42C-14-31-26-26-35-22C-37-10-38 0-40 9C-46-2-52 0-56 9Z'],
  bun:['M-70-46a24 24 0 1 0 46-14a24 24 0 1 0-46 14Z','M-56 12C-67-48-32-67 4-65C45-63 63-35 55 6C52-14 42-32 22-42C0-24-24-14-37-10C-38 0-39 6-41 14C-46 4-52 4-56 12Z'],
  cap:['','M-55 10C-60-14-56-28-50-36L48-36C55-26 55-14 53-6C50-14 46-20 42-24L-32-22C-36-10-37 0-39 9C-45 0-51 2-55 10Z'],
  grey:['','M-56 11C-70 0-70-18-60-27C-66-46-48-60-34-58C-26-74-4-76 6-67C22-76 42-68 44-55C60-50 64-30 56-20C60-10 56-2 53 0C50-14 44-24 36-31C18-24-8-24-26-30C-32-20-36-8-38 8C-43-2-51 0-56 11Z']
};
const MOOD={
  happy:{w:'うれしい',a:-.25,by:-3,es:1,mc:1,mo:.6,ck:1,pose:'open'},
  relief:{w:'ほっとした',a:-.35,by:-1,es:1,mc:.8,ck:.7,pose:'heart'},
  normal:{w:'ふつう',mc:.2},
  worry:{w:'困った',a:-1,mc:-.45,mw:.75,sweat:1,tilt:5,pose:'clasp'},
  surprise:{w:'びっくり',a:-.25,by:-10,eo:1.4,mo:.75,mw:.5,mc:0,pose:'guard'},
  sad:{w:'悲しい',a:-1.15,eo:.7,mc:-.9,tilt:11,ly:4},
  upset:{w:'むっとした',a:1,by:3,eo:.72,mc:-.7,pose:'cross'},
  puzzled:{w:'よくわからない',a:-.2,asym:1,mc:-.15,mw:.6,tilt:-9,q:1,pose:'chin'},
  firm:{w:'しんけん',a:.35,by:1,mc:-.1},
  shy:{w:'言いにくい',a:-.8,eo:.8,mc:-.2,mw:.6,tilt:10,ly:4,lx:3}
};
const M0={a:0,by:0,eo:1,es:0,mc:.2,mo:0,mw:1,ck:0,tilt:0,sweat:0,lx:0,ly:0,q:0,asym:0};
// 腕：[後ろのひじ, 後ろの手, 前のひじ, 前の手]
const POSE={
  down:[-55,-146,-50,-106,55,-146,50,-106],open:[-60,-146,-62,-108,70,-148,98,-176],offer:[-55,-146,-50,-106,74,-150,112,-166],
  pray:[-42,-138,26,-176,62,-140,36,-178],raise:[-55,-146,-50,-106,74,-226,80,-296],wave:[-55,-146,-50,-106,76,-172,98,-222],
  chin:[-46,-136,30,-140,58,-146,36,-206],cross:[-54,-142,34,-150,56,-140,-30,-158],guard:[-72,-156,-66,-204,72,-156,72,-204],
  clasp:[-54,-140,8,-126,58,-140,20,-124],heart:[-55,-146,-50,-106,58,-144,14,-172],show:[-52,-142,40,-160,66,-146,84,-176]
};
const PROP={
  pen:'<g transform="rotate(28)"><rect x="-5" y="-40" width="10" height="46" rx="3" fill="#fff"/><path d="M-5-40h10l-5-12Z" fill="#c9cfe4"/><rect x="-5" y="-6" width="10" height="12" rx="3" fill="#2459c4"/></g>',
  book:'<g transform="rotate(-6)"><path d="M-30-46h56v66h-56Z" fill="#5aa7a0"/><path d="M26-46l-18 0 18 18Z" fill="#fff"/><path d="M-20-24h30M-20-10h22" stroke-width="4"/></g>',
  card:'<g><rect x="-34" y="-52" width="68" height="50" rx="7" fill="#ffd34d"/><path d="M0-42v18M0-15v1" stroke-width="7" stroke-linecap="round"/></g>',
  photo:'<g><rect x="-22" y="-62" width="44" height="66" rx="7" fill="#252b4a"/><rect x="-16" y="-54" width="32" height="46" rx="2" fill="#fff"/><rect x="-7" y="-42" width="14" height="28" rx="4" fill="#ffd34d" stroke-width="2.5"/><path d="M-4-42v-6h8v6" fill="#c2560c" stroke-width="2.5"/></g>',
  receipt:'<g><path d="M-20-62h40v64l-7-6-6 6-7-6-7 6-6-6-7 6Z" fill="#fff"/><path d="M-11-48h22M-11-36h22M-11-24h12" stroke-width="3.5"/><circle cx="22" cy="6" r="10" fill="#e2b04a"/></g>',
  ball:'<g><circle r="22" cx="6" cy="8" fill="#fff"/><path d="M-6-6q14 12 6 32M22-6q-14 10-8 30M-14 10h42" fill="none" stroke-width="2.5"/></g>',
  box:'<g><rect x="-34" y="-34" width="62" height="44" rx="4" fill="#dcb888"/><path d="M-34-16h62M-3-34v18" stroke-width="3"/></g>'
};
class Person{
  constructor(who,face=1){this.o=WHO[who];this.face=face;this.cur={...M0,...this.arr(POSE.down),lean:0,mouthT:0};this.tgt={...this.cur};this.moodName='normal';this.blink=1+Math.random()*3;this.t=Math.random()*9;this.talkT=0;this.prop='';this.x=this.tx=0;this.hop=0;
    const o=this.o,h=HAIR[o.hair],k=C.ink;
    this.html=`<g class="pp"><g class="hd"><path d="${h[0]||'M0 0'}" fill="${o.hc}" stroke="${k}" stroke-width="3.5"/></g>
<g class="ub0"><g class="ab"><path class="ao"/><path class="ai" stroke="${o.top}"/><circle class="ah" r="12.5" fill="${o.skin}"/></g></g>
<path d="M-38-112L-40-8Q-40 0-32 0H-10Q-4 0-4-8L0-84 4-8Q4 0 12 0H36Q46 0 42-10L38-112Z" fill="${o.leg}" stroke="${k}" stroke-width="3.5" stroke-linejoin="round"/>
<path d="M-42-2q0-13 14-13h18q8 0 8 13Z M4-2q0-13 12-13h16q18 0 18 13Z" fill="#fff" stroke="${k}" stroke-width="3.5" stroke-linejoin="round"/>
<g class="ub"><path d="M-46-178Q-44-204-16-208H18Q46-204 47-178L43-98Q2-90-41-98Z" fill="${o.top}" stroke="${k}" stroke-width="3.5" stroke-linejoin="round"/>
<path d="M-10-210L6-174 24-210Z" fill="${o.in}" stroke="${k}" stroke-width="3" stroke-linejoin="round"/>${o.tie?`<path d="M3-196l8 0 3 9-4 30-4 5-5-5 0-30Z" fill="#7a3d62"/>`:''}${o.apron?`<path d="M-24-172H32L40-96Q2-88-36-96Z" fill="${o.apron}" stroke="${k}" stroke-width="3" stroke-linejoin="round"/><path d="M-24-172L-16-207M32-172L24-207" stroke="${k}" stroke-width="3"/><rect x="-8" y="-140" width="26" height="18" rx="3" fill="#fff" opacity=".9"/>`:''}
<path d="M-6-224h22v14q-10 9-22 0Z" fill="${o.skin}"/></g>
<g class="hd2"><circle cx="-51" cy="5" r="11" fill="${o.skin}" stroke="${k}" stroke-width="3"/><path d="M-52-6C-52-40-30-55 3-55S55-38 55-4C56 34 34 53 6 53S-52 34-52-6Z" fill="${o.skin}" stroke="${k}" stroke-width="3.5"/>
<g class="ck" fill="#ee7f63"><ellipse cx="-20" cy="18" rx="9" ry="6"/><ellipse cx="41" cy="18" rx="8" ry="6"/></g>
<path d="M17 8q5 4 0 7" fill="none" stroke="${k}" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>
<g class="eo" fill="${k}"><ellipse class="e1"/><ellipse class="e2"/><circle class="g1" r="1.8" fill="#fff"/><circle class="g2" r="1.8" fill="#fff"/></g>
<g class="es" fill="none" stroke="${k}" stroke-width="4" stroke-linecap="round"><path d="M-18 3q8-11 17 0M21 3q8-11 16 0"/></g>
<path class="mo" stroke="${k}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${h[1]}" fill="${o.hc}" stroke="${k}" stroke-width="3.5" stroke-linejoin="round"/>
${o.hair==='cap'?`<path d="M-54-30C-54-64-26-76 4-76S56-62 54-30Z" fill="${o.apron}" stroke="${k}" stroke-width="3.5"/><path d="M8-32H70Q82-31 76-24Q50-26 8-26Z" fill="${o.apron}" stroke="${k}" stroke-width="3.5" stroke-linejoin="round"/>`:''}
<path class="br" fill="none" stroke="${k}" stroke-width="4.4" stroke-linecap="round"/>
${o.glass?`<g fill="#fff" fill-opacity=".18" stroke="${k}" stroke-width="3"><circle cx="-9" cy="0" r="15"/><circle cx="29" cy="0" r="14"/><path d="M6-1h9M-24-2l-24-3" fill="none"/></g>`:''}
<path class="sw" d="M-38-34q-9 14 0 17q9-3 0-17Z" fill="#5fb4e8" stroke="${k}" stroke-width="2.4"/></g>
<g class="af"><path class="ao"/><path class="ai" stroke="${o.top}"/><g class="pr" stroke="${k}" stroke-width="3" stroke-linejoin="round"></g><circle class="ah" r="12.5" fill="${o.skin}"/></g>
<g class="qm" stroke="${k}" stroke-linecap="round"><circle cx="-58" cy="-338" r="18" fill="${C.yel}" stroke-width="3"/><path d="M-64-343q0-7 6-7t6 6q0 4-3.500 5.500t-2.500 4M-58-328v.5" fill="none" stroke-width="4.5"/></g></g>`}
  arr(p){return Object.fromEntries(p.map((v,i)=>['p'+i,v]))}
  mount(g){this.g=g;g.innerHTML=this.html;const q=s=>g.querySelector(s);this.r={hd:q('.hd'),hd2:q('.hd2'),ub0:q('.ub0'),ub:q('.ub'),ck:q('.ck'),eo:q('.eo'),es:q('.es'),e1:q('.e1'),e2:q('.e2'),g1:q('.g1'),g2:q('.g2'),mo:q('.mo'),br:q('.br'),sw:q('.sw'),qm:q('.qm'),pr:q('.pr'),
    A:['.ab','.af'].map(s=>({o:q(s+' .ao'),i:q(s+' .ai'),h:q(s+' .ah'),g:q(s)}))};for(const a of this.r.A){for(const e of[a.o,a.i]){e.setAttribute('fill','none');e.setAttribute('stroke-linecap','round');e.setAttribute('stroke-linejoin','round')}a.o.setAttribute('stroke',C.ink);a.o.setAttribute('stroke-width',27);a.i.setAttribute('stroke-width',20);a.h.setAttribute('stroke',C.ink);a.h.setAttribute('stroke-width',3)}this.draw()}
  mood(n,pose){this.moodName=n;const m=MOOD[n];Object.assign(this.tgt,M0,m);const h=this.prop==='box'||this.prop==='ball';this.pose(pose||(h&&/chin|heart|cross|guard/.test(m.pose)?'clasp':m.pose)||'down')}
  pose(p){this.tgt.lean=p==='bow'?13:0;Object.assign(this.tgt,this.arr(POSE[p==='bow'?'clasp':p]||POSE.down))}
  setProp(p){this.prop=p||'';if(this.r)this.r.pr.innerHTML=this.prop?PROP[this.prop]:''}
  snap(){for(const k in this.tgt)if(typeof this.tgt[k]==='number')this.cur[k]=this.tgt[k];this.x=this.tx;this.draw()}
  step(dt){this.t+=dt;const f=1-Math.exp(-dt*9);for(const k in this.tgt)if(typeof this.tgt[k]==='number')this.cur[k]+=(this.tgt[k]-this.cur[k])*f;
    const d=this.tx-this.x;this.walk=Math.abs(d)>1.5;if(!this.drag)this.x+=Math.sign(d)*Math.min(Math.abs(d),dt*420);else this.x=this.tx;
    this.blink-=dt;if(this.blink<-.13)this.blink=2+Math.random()*3.5;if(this.talkT>0)this.talkT-=dt;if(this.hop>0)this.hop=Math.max(0,this.hop-dt*2.6);this.draw()}
  draw(){const c=this.cur,r=this.r,f=v=>v.toFixed(1);if(!r)return;const br=Math.sin(this.t*2.1)*1.4,wk=this.walk?Math.abs(Math.sin(this.t*13))*7:0,hop=Math.sin(this.hop*Math.PI)*18;
    this.g.setAttribute('transform',`translate(${f(this.x)} ${f(-wk-hop)}) scale(${this.face} 1)`);
    const lean=`rotate(${f(c.lean)} 0 -104)`,hd=`${lean} translate(${f(c.lean*.4)} ${f(-268+br+Math.max(0,c.tilt)*.45)}) rotate(${f(c.tilt)} 0 40)`;
    r.hd.setAttribute('transform',hd);r.hd2.setAttribute('transform',hd);r.ub.setAttribute('transform',lean);r.ub0.setAttribute('transform',lean);
    const A=[[-37,-186,c.p0,c.p1,c.p2,c.p3],[37,-186,c.p4,c.p5,c.p6,c.p7]];A.forEach((a,i)=>{const d=`M${f(a[0])} ${f(a[1])}Q${f(a[2])} ${f(a[3]+br)} ${f(a[4])} ${f(a[5]+br)}`,e=r.A[i];e.o.setAttribute('d',d);e.i.setAttribute('d',d);e.h.setAttribute('cx',f(a[4]));e.h.setAttribute('cy',f(a[5]+br));if(i){e.g.setAttribute('transform',lean);r.pr.setAttribute('transform',`translate(${f(a[4]+4)} ${f(a[5]+br-6)})`)}});
    const bl=this.blink<0?.12:1,eo=c.eo*bl;r.eo.setAttribute('opacity',c.es>.5?0:1);r.es.setAttribute('opacity',c.es>.5?1:0);
    [[r.e1,r.g1,-9],[r.e2,r.g2,29]].forEach(([e,g,x])=>{const X=x+c.lx,Y=c.ly;e.setAttribute('cx',f(X));e.setAttribute('cy',f(Y));e.setAttribute('rx',4.9);e.setAttribute('ry',f(Math.max(.8,7.4*eo)));g.setAttribute('cx',f(X+1.6));g.setAttribute('cy',f(Y-2.6*eo));g.setAttribute('opacity',eo>.4?1:0)});
    const y=-20+c.by,a=c.a,as=c.asym*-7;r.br.setAttribute('d',`M-20 ${f(y-a*4+as)}Q-10 ${f(y-3+as)} -1 ${f(y+a*6+as)}M20 ${f(y+a*6)}Q28 ${f(y-3)} 38 ${f(y-a*4)}`);
    const tk=this.talkT>0?.25+.55*Math.abs(Math.sin(this.t*11)*Math.sin(this.t*4.3)):0,mo=Math.max(c.mo*(this.talkT>0?.4:1),tk),mw=12*c.mw,mc=c.mc;
    r.mo.setAttribute('d',`M${f(11-mw)} ${f(27-mc*3)}Q11 ${f(27+mc*8-mo*5)} ${f(11+mw)} ${f(27-mc*3)}`+(mo>.06?`Q11 ${f(27+mc*8+mo*30)} ${f(11-mw)} ${f(27-mc*3)}Z`:''));r.mo.setAttribute('fill',mo>.06?'#8c2f36':'none');
    r.ck.setAttribute('opacity',f(c.ck*.5));r.sw.setAttribute('opacity',f(c.sweat));r.qm.setAttribute('opacity',this.qHide?0:f(c.q));if(this.face<0)r.qm.setAttribute('transform','translate(-116 0) scale(-1 1)')}
}
// 小さい絵のための、動かない顔
function face(who,mood,o={}){const g=document.createElementNS('http://www.w3.org/2000/svg','g');const p=new Person(who,o.f||1);p.blink=2;p.mount(g);p.mood(mood,'down');p.tgt.q=0;p.t=0;p.snap();p.x=p.tx=0;p.draw();return `<svg class="face ${o.cls||''}" viewBox="${o.vb||'-76 -346 152 152'}" role="img" aria-label="${p.o.n}：${MOOD[mood].w}">${g.outerHTML}</svg>`}
