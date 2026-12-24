// ── 画面の動き ──
const $=s=>document.querySelector(s);
const ICON={
  back:'<path d="M19 7L10 16l9 9"/>',next:'<path d="M12 7l9 9-9 9"/>',read:'<path d="M5 12v8h5l7 6V6l-7 6Z" fill="currentColor"/><path d="M21 11q4 5 0 10M25 8q7 8 0 16"/>',stop:'<rect x="9" y="9" width="14" height="14" rx="2" fill="currentColor"/>',
  help:'<path d="M11 12q0-6 5.500-6t5.500 5.500q0 3.500-3.500 5t-2.500 4.500M16 26v.5"/>',snd:'<path d="M12 23V8l12-3v15"/><circle cx="8.500" cy="23" r="3.500" fill="currentColor"/><circle cx="20.500" cy="20" r="3.500" fill="currentColor"/>',mute:'<path d="M12 23V8l12-3v15"/><circle cx="8.500" cy="23" r="3.500"/><circle cx="20.500" cy="20" r="3.500"/><path d="M4 5l24 23"/>',
  again:'<path d="M24 12a9 9 0 1 0 1 6M25 5v8h-8"/>',check:'<path d="M7 17l6 6L25 9"/>',eye:'<path d="M3 16Q16 3 29 16Q16 29 3 16Z"/><circle cx="16" cy="16" r="4" fill="currentColor"/>',heart:'<path d="M16 26C2 16 7 6 13 8q3 1 3 4 0-3 3-4c6-2 11 8-3 18Z"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 32 32" aria-hidden="true">${ICON[n]}</svg>`;
const sp=()=>`<button type="button" class="sp" data-act="say" aria-label="声で聞く">${ic('read')}</button>`;
// w：だれの言葉か（rig.js の WHO）。m:1 の人は「やまと」の声で読む
const vo=w=>w&&WHO[w].m?' data-v="m"':'';
const mineOf=c=>c.k==='note'||c.k==='quiet'?'':'you';
const S=(s,cls='',tag='p',say,w)=>`<${tag} class="say ${cls}" data-say="${esc(say||s)}"${vo(w)}><span class="tx">${R(s)}</span>${sp()}</${tag}>`;
const B=(act,arg,label,cls='',icon='')=>`<button type="button" class="btn ${cls}" data-act="${act}" data-arg="${esc(String(arg??''))}">${icon&&icon!=='next'?ic(icon):''}<span>${R(label)}</span>${icon==='next'?ic(icon):''}</button>`;
const ses={get(k,d){try{return JSON.parse(sessionStorage.getItem('kaiwa_'+k))??d}catch(e){return d}},set(k,v){try{sessionStorage.setItem('kaiwa_'+k,JSON.stringify(v))}catch(e){}}};
let done=new Set(ses.get('done',[])),notes=ses.get('notes',[]);
const mark=k=>{done.add(k);ses.set('done',[...done])};
let cfg=Object.assign({n:4,quiz:6,mind:true},store.get('cfg',{}));
let ruby=store.get('ruby',true),tts=store.get('tts',true);
let acts={},backTo=null,alive=0,st=null;
const main=$('#main'),intro=$('#intro');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const setNow=t=>{$('#now span').innerHTML=R(t)};
function toast(t){const e=$('#toast');e.innerHTML=R(t);e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2600)}
function screen(html,{now,back,on,cls=''}){Voice.stop();curStage?.kill();st=null;alive++;main.className=cls;main.innerHTML=html;main.scrollTop=0;acts=on||{};backTo=back||null;$('#back').hidden=!back;setNow(now)}
// 上（スマホ横は左）にぶたい、下に手もと。ぶたいは同じ場面のあいだ、そのまま使う
const PH=['場面','伝える','反応','くらべる'];
function play(o){if(!st||st.dead||!$('#stage')||o.fresh){screen('<section id="stage"></section><section id="panel"></section>',{...o,cls:'play'});st=new Stage($('#stage'),o.stage)}else{Voice.stop();alive++;acts=o.on||{};backTo=o.back||null;$('#back').hidden=!o.back;setNow(o.now)}panel(o);return alive}
function panel(o){const ph=o.phase==null?'':`<ol class="ph" aria-label="いまの段階">${PH.map((p,i)=>`<li class="${i===o.phase?'on':i<o.phase?'was':''}"${i===o.phase?' aria-current="step"':''}><i>${i+1}</i><b>${R(p)}</b></li>`).join('')}</ol>`;
  const p=$('#panel');p.className=o.tall?'tall':'';p.innerHTML=`<div class="pin scroll">${ph}<div class="body">${o.body||''}</div></div>${o.foot?`<div class="foot">${o.foot}</div>`:''}`;if(o.on)acts=o.on;if(o.now)setNow(o.now);void p.offsetWidth}
const dots=(n,i)=>`<div class="dots" role="img" aria-label="${n}まい中${i+1}まい目">${Array.from({length:n},(_,k)=>`<i class="${k===i?'on':k<i?'was':''}"></i>`).join('')}</div>`;
// ── ホーム ──
function home(){
  screen(`<div class="hero"><div id="hs"></div><header><p class="sub">${R('会話の練習')}</p><h1>${R('言い方を、')}<br>${R('変えてみたら')}</h1></header></div>
  <nav class="gates">
   <div class="gate"><button data-act="watch">${ic('eye')}<strong>${R('見るだけ')}</strong><small>${R('会話のようすを、見るよ')}</small></button></div>
   <div class="gate b"><button data-act="try"><svg class="ic" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 6h17v11H11l-5 5v-5H4Z"/><path d="M25 12h3v11h-2v4l-4-4H13v-2"/></svg><strong>${R('さわって試す')}</strong><small>${R('言い方を選んで、反応を見るよ')}</small></button></div>
   <div class="gate"><button data-act="quiz"><svg class="ic" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 9l3 3 5-6M4 22l3 3 5-6M17 9h11M17 22h11"/></svg><strong>${R('問題')}</strong><small>${R('どうするか、考えるよ')}</small></button></div>
  </nav><button class="adult" data-act="adult">${R('先生・家の人へ')}</button>`,
  {now:'やりたいものを、選んでね',on:{watch:watchMenu,try:tryMenu,quiz:quizStart,adult:adultPage},cls:'home'});
  st=new Stage($('#hs'),{bg:'class',who:'nemo',tight:1,label:'あなたとネモが話している絵'});st.home=1;const me=alive,go=async()=>{const L=[['soft','happy','happy'],['hard','upset','upset'],['small','shy','puzzled'],['note','normal','happy']];
    for(let i=0;me===alive;i=(i+1)%4){const[k,a,b]=L[i];await st.wait(700);st.you.mood(a,k==='note'?'show':undefined);st.you.setProp(k==='note'?'photo':'');if(!['note'].includes(k))st.you.talkT=.8;if(k==='hard')st.you.hop=.8;await st.wait(350);await st.fly(k,1);st.ot.mood(b);await st.wait(2300);st.you.setProp('');st.you.mood('normal');st.ot.mood('normal')}};go();
}
// ── 見るだけ ──
const thumb=(who,m,m2='normal')=>`<span class="th">${face('you',m2)}${face(who,m,{f:-1})}</span>`;
function watchMenu(){const T=['happy','upset','relief','surprise','surprise','happy','worry','worry'],Y=['happy','upset','normal','normal','normal','normal','sad','worry'];
  screen(`<div class="scroll menu"><div class="cards big8">${W.map((w,i)=>`<button class="card" data-act="go" data-arg="${i}">${thumb(w.pages[0].s.who,T[i],Y[i])}<span class="ct"><strong>${R(w.name)}</strong><small>${R(w.lead)}</small></span>${done.has('w'+w.k)?`<em>${ic('check')}${R('見たよ')}</em>`:''}</button>`).join('')}</div></div>`,{now:'見たいものを、選んでね',back:home,on:{go:i=>watch(+i,0)}})}
async function script(L,me){const ok=()=>me===alive;for(const[a,x,y,z]of L){if(!ok())return;
    if(a==='say'){st.say(x,y,z||'soft');await st.wait(500+Math.min(1500,y.length*70))}else if(a==='think'){st.say(x,y,'think');await st.wait(1300)}
    else if(a==='fly'){await st.fly(x||'soft')}else if(a==='flyb')await st.fly('soft',1,'ot');else if(a==='mood'){st[x].mood(y);await st.wait(320)}else if(a==='pose')st[x].pose(y);else if(a==='prop')st[x].setProp(y);
    else if(a==='wait')await st.wait(x);else if(a==='dist'){st.dist(x);await st.wait(900)}else if(a==='vol'){st.setReach([150,300,560][x]);st.clear();st.say('you',y||'おーい！',['small','soft','soft'][x]);await st.wait(200)}else if(a==='clear')st.clear()}}
function watch(i,p){const w=W[i],g=w.pages[p],end=p===w.pages.length-1;if(end)mark('w'+w.k);
  const me=play({fresh:1,stage:g.s,now:`「${w.name}」を、見ているよ`,back:watchMenu,
    body:`${dots(w.pages.length,p)}${S(g.t,'big')}${end?`<div class="term"><small>${R('学習の言葉')}</small>${S(w.term[0],'','strong')}${S(w.term[1])}</div>`:''}`,
    foot:`${B('r','','もう一度見る','sub','again')}${p?B('p',p-1,'もどる','sub','back'):''}${end?(i<W.length-1?B('w',i+1,'次の説明','main','next'):B('m','','説明を選ぶ','main')):B('p',p+1,'次へ','main','next')}`,
    on:{r:()=>watch(i,p),p:x=>watch(i,+x),w:x=>watch(+x,0),m:watchMenu}});
  st.wait(600).then(()=>script(g.a,me))}
// ── さわって試す ──
function tryMenu(){const M={pen:'happy',invite:'happy',book:'sad',help:'relief',again:'puzzled',stop:'surprise',cheer:'sad',join:'happy',lib:'surprise',where:'puzzled',change:'worry',pass:'relief'};
  const card=(s,i)=>`<button class="card" data-act="go" data-arg="${i}">${thumb(s.who,M[s.k],s.my||'normal')}<span class="ct"><small class="ty">${R(s.type)}</small><strong>${R(s.name)}</strong></span>${done.has('s'+s.k)?`<em>${ic('check')}${R('試したよ')}</em>`:''}</button>`;
  screen(`<div class="scroll menu"><h2>${R('自由に試す')}</h2><div class="cards lab"><button class="card" data-act="voice"><span class="th">${face('you','happy')}<svg viewBox="0 0 90 120" class="wv" aria-hidden="true"><path d="M20 40q18 20 0 40M42 24q34 36 0 72M64 8q50 52 0 104" fill="none" stroke="${C.you}" stroke-width="8" stroke-linecap="round"/></svg></span><span class="ct"><strong>${R('声と距離')}</strong><small>${R('人を動かして、声のとどき方を見るよ')}</small></span></button>
  <button class="card" data-act="parts"><span class="th"><svg viewBox="0 0 220 120" aria-hidden="true" class="wv2">${[[10,'#ffd34d'],[62,'#bcd2fb'],[114,'#f7c7a3'],[166,'#c4e3c6']].map(([x,c],i)=>`<rect x="${x}" y="${34+i%2*8}" width="44" height="52" rx="12" fill="${c}" stroke="${C.ink}" stroke-width="4"/>`).join('')}</svg></span><span class="ct"><strong>${R('言い方の組み立て')}</strong><small>${R('言葉を足したり、減らしたりするよ')}</small></span></button></div>
  <h2>${R('学校で')}</h2><div class="cards rows">${SC.map((s,i)=>s.g==='学校'?card(s,i):'').join('')}</div><h2>${R('店で')}</h2><div class="cards rows">${SC.map((s,i)=>s.g==='店'?card(s,i):'').join('')}</div>${notes.length?`<div class="mynote"><h2>${R('自分が言いやすい言い方')}</h2><ul>${notes.map(n=>`<li><small>${R(n[0])}</small>${S(n[1])}</li>`).join('')}</ul></div>`:''}</div>`,
  {now:'試したい場面を、選んでね',back:home,on:{go:i=>scene(+i),voice:voiceLab,parts:partsLab}})}
let sc=null;
const stageOf=d=>({bg:d.bg,who:d.who,my:d.my,mood:d.mood,prop:d.prop,oprop:d.oprop,away:d.away,full:d.full,dist:d.steps?'far':d.dist});
function scene(i){const d=SC[i];let L=(d.c||[]).map((c,k)=>k);if(L.length>cfg.n){const ok=L.filter(k=>d.c[k].ok),no=L.filter(k=>!d.c[k].ok);L=[ok[0],no[0],ok[1],...no.slice(1),...ok.slice(2)].filter(x=>x!=null).slice(0,cfg.n)}
  sc={i,d,tried:[],order:shuffle(L),v:null,dd:null};
  play({fresh:1,stage:stageOf(d),now:'どんな場面か、見てね',phase:0,back:tryMenu,body:`<div class="hd2"><small>${R(d.type)}</small><h2>${R(d.name)}</h2></div>${S(d.intro,'big')}`,foot:B('n','','言い方を選ぶ','main','next'),on:{n:()=>d.steps?pickDist():d.volStep?pickVol():choose()}});
  if(d.steps){st.camD=D.far;$('#panel .btn span').innerHTML=R('距離を選ぶ')}else if(d.volStep)$('#panel .btn span').innerHTML=R('声の大きさを選ぶ');
  if(d.first){const me=alive;st.wait(500).then(()=>{if(me===alive)st.say('ot',d.first)})}}
function reset(){const d=sc.d;st.clear();st.setReach(0);st.fxg.innerHTML='';st.fx=[];st.ot.face=d.away?1:-1;st.you.setProp(d.prop);st.you.mood(d.my||'normal');st.ot.mood(d.mood||'normal');if(!d.steps)st.dist('mid');if(d.first)st.say('ot',d.first,'soft',{mute:1})}
const opts=(L)=>`<div class="opts n${L.length}">${L.map(([act,arg,t,sub,tag,w])=>`<div class="opt say" data-say="${esc(t)}"${vo(w)}><button type="button" class="oc" data-act="${act}" data-arg="${arg}"><span class="tx">${R(t)}</span>${sub?`<small>${R(sub)}</small>`:''}${tag?`<em>${ic('check')}${R(tag)}</em>`:''}</button>${sp()}</div>`).join('')}</div>`;
function pickDist(){reset();st.ot.pose(st.o.oprop?'down':undefined);play({now:'どこで話すか、選んでね',phase:1,back:tryMenu,body:S('どのくらいの距離で、話す？','big')+opts(DIS.map((x,i)=>['d',i,x[1],x[2]])),foot:'',on:{d:i=>{sc.dd=+i;st.dist(DIS[i][0]);pickVol()}}})}
function pickVol(){const d=sc.d;if(!d.steps)reset();const L=()=>opts(VOL.map((x,i)=>['v',i,x[0],x[1]]));
  play({now:'声の大きさを、選んでね',phase:1,back:tryMenu,body:S('どのくらいの声で、話す？','big')+L(),foot:d.steps?B('b','','距離を選び直す','sub','back'):'',on:{b:pickDist,v:i=>{sc.v=+i;if(d.steps)runGrid();else choose()}}})}
function choose(){if(!sc.d.volStep)reset();else{st.clear();st.setReach([130,290,480][sc.v])}
  play({now:'言い方を、選んでね',phase:1,back:tryMenu,body:S(sc.d.ask+(sc.d.volStep?`（${VOL[sc.v][0]}）`:''),'big')+opts(sc.order.map(k=>{const c=sc.d.c[k];return['c',k,c.t,'',sc.tried.some(t=>t.k===k&&t.v===sc.v)?'試した':'',mineOf(c)]})),foot:sc.d.volStep?B('b','','声を選び直す','sub','back'):'',on:{c:k=>run(+k),b:pickVol}})}
const waiting=()=>`<div class="wait">${S('相手の反応を、見てね。','big')}</div>`;
// えらんだ言い方を、伝える
async function run(k){const d=sc.d;let c={...d.c[k]};const kind=c.k||'soft',spk=kind!=='quiet'&&kind!=='note';
  let un=0;if(d.volStep&&spk){if(sc.v===0){Object.assign(c,d.un,{ok:0});un=1}else if(sc.v===2&&kind!=='hard')Object.assign(c,d.lo)}
  const me=play({now:'相手の反応を、見てね',phase:2,back:tryMenu,body:waiting(),on:{}});st.clear();
  st.you.mood(c.my||'normal',c.pose);if(c.prop)st.you.setProp(c.prop);if(c.dist){st.dist(c.dist);await st.wait(500)}if(me!==alive)return;
  const vis=d.volStep&&spk?['small','soft','soft'][sc.v]:kind;st.say('you',c.say||c.t.replace(/（.*?）/g,''),kind==='hard'?(sc.v===0&&d.volStep?'small':'hard'):vis);if(kind==='note'&&c.say){const s=st.bubs.you.querySelector('small');s.innerHTML=R('あなた（見せながら）')}
  await st.wait(REDUCE?200:Math.min(1900,700+c.t.length*45));if(me!==alive)return;await st.fly(kind==='hard'&&!un?'hard':kind==='soft'?vis:kind,un?.55:1);if(me!==alive)return;
  if(!un){if(st.ot.face>0){st.ot.face=-1}if(c.m1){st.ot.mood(c.m1);await st.wait(1000);if(me!==alive)return}st.ot.mood(c.m);SFX[c.m==='happy'||c.m==='relief'?'good':'think']()}
  await st.wait(450);if(me!==alive)return;st.say('ot',c.r,un||/^……。/.test(c.r)?'quiet':['sad','worry'].includes(c.m)?'small':'soft');await st.wait(Math.min(1500,500+c.r.length*50));if(me!==alive)return;
  addTried({k,w:mineOf(c),v:d.volStep?sc.v:null,t:c.t+(d.volStep&&spk?`（${VOL[sc.v][0]}）`:''),raw:c.t,m:c.m,r:c.r,un});result(c)}
async function runGrid(){const d=sc.d,v=sc.v,x=sc.dd,key=gridKey(d,x,v),[m,r,f,n]=d.tx[key];const un=key==='un';
  const me=play({now:'相手の反応を、見てね',phase:2,back:tryMenu,body:waiting(),on:{}});st.clear();await st.wait(450);if(me!==alive)return;
  st.setReach(d.noise?[[150,290,560],[150,290,560],[150,290,560]][x][v]:[260,440,620][v]);st.you.mood('normal',d.k==='join'&&x>0?'wave':undefined);st.say('you',d.line,v===0?'small':'soft');if(v===2)st.you.hop=.8;await st.wait(900);if(me!==alive)return;await st.fly(v===0?'small':'soft',un?.5:1);if(me!==alive)return;
  if(!un){st.ot.mood(m);SFX[m==='happy'||m==='relief'?'good':'think']()}await st.wait(450);if(me!==alive)return;st.say('ot',r,un?'quiet':'soft');await st.wait(900);if(me!==alive)return;st.setReach(0);
  addTried({k:key+x+v,t:`${DIS[x][1]}距離・${VOL[v][0]}`,raw:`${DIS[x][1]}距離で、${VOL[v][0]}`,m,r,un});result({m,r,f,n})}
function addTried(t){sc.tried=sc.tried.filter(x=>x.t!==t.t);sc.tried.push(t)}
function result(c){const d=sc.d,many=sc.tried.length>=2;
  panel({now:many?'ほかの言い方と、くらべてみてね':'反応を見たら、別の伝え方も試してね',phase:2,body:`<div class="res"><div class="feel">${face(d.who,c.m,{f:-1})}<div><small>${R('相手の気持ち')}</small><strong>${R(MOOD[c.m].w)}</strong>${cfg.mind?S(c.f,'','p','',d.who):''}</div></div><div class="tip"><small>${R('気づき')}</small>${S(c.n)}</div></div>`,
    foot:B('r','',d.steps?'距離や声を変えてみる':'言い方を変えてみる',many?'sub':'main','again')+(many?B('z','','くらべる','main','next'):''),on:{r:()=>d.steps?pickDist():d.volStep?pickVol():choose(),z:review}})}
function review(){const d=sc.d;mark('s'+d.k);let pick=null;const L=sc.tried.slice(-4),ex=(d.c||[]).filter(c=>c.ok&&!L.some(t=>t.raw===c.t));
  const draw=()=>{const y=$('.pin')?.scrollTop||0;screen(`<div class="scroll review"><h2 class="say" data-say="自分が言いやすいのは、どれかな？"><span class="tx">${R('自分が言いやすいのは、どれかな？')}</span>${sp()}</h2><p class="ld">${R('正しい言い方は、1つではないよ。')}</p>
   <div class="cmp n${L.length}">${L.map((t,i)=>`<article class="${pick===i?'on':''}"><div class="mine">${S(t.t,'','p',t.raw,t.w)}</div><div class="arr">${ic('next')}</div><div class="thr">${face(d.who,t.m,{f:-1})}<div><small>${R(MOOD[t.m].w)}</small>${S(t.r,'','p','',d.who)}</div></div><button class="btn pick ${pick===i?'main':'sub'}" aria-pressed="${pick===i}" data-act="p" data-arg="${i}">${ic(pick===i?'check':'heart')}<span>${R(pick===i?'これを選んだよ':'これが言いやすい')}</span></button></article>`).join('')}</div>
   ${ex.length?`<div class="ex"><h3>${R('こんな伝え方もあるよ')}</h3>${ex.map(c=>S(c.t,'','p','',mineOf(c))).join('')}</div>`:''}${d.end?`<div class="ex care">${S(d.end)}</div>`:''}</div><div class="foot solo">${B('a','','もっと試す','sub','again')}${B('m','','ほかの場面へ','main','next')}</div>`,
   {now:pick==null?'試した伝え方を、くらべてね':'選んだ言い方は、「さわって試す」の画面に残るよ',back:tryMenu,cls:'rev',on:{a:()=>{const t=sc.tried;scene(sc.i);sc.tried=t},m:tryMenu,p:i=>{pick=+i;SFX.good();notes=notes.filter(n=>n[0]!==d.name);notes.push([d.name,L[i].raw]);ses.set('notes',notes);const s=$('.review').scrollTop;draw();$('.review').scrollTop=s}}})};draw()}
// ── 声と距離の実験 ──
function voiceLab(){const P=[['lib','静かな図書室',1.3,'shiori'],['class','休み時間の教室',.95,'nemo'],['yard','にぎやかな校庭',.68,'ruto']];let pl=1,v=3,d=300;const R0=[0,135,215,330,500,760];
  const m=()=>Math.max(.5,Math.round((d-90)/90*2)/2);
  const judge=()=>{const r=R0[v]*P[pl][2],q=r/d;if(q<.98)return['normal','聞こえない','声が、とどいていないよ。'];if(q>3.1||(pl===0&&r>520))return['surprise','大きすぎる',pl===0&&q<=3.1?'相手には聞こえるけれど、まわりの人にも聞こえるよ。':'相手は、びっくりしているよ。'];if(d<150)return['normal','聞こえる','聞こえるよ。でも、少し近いと感じる人もいるよ。'];if(q<1.25)return['puzzled','少し聞き取りにくい','とどいたけれど、聞き返されるかもしれないね。'];return['happy','聞きやすい','ちょうど、聞きやすいみたいだね。']};
  const upd=()=>{const[md,w,t]=judge();if(st.ot.moodName!==md)st.ot.mood(md);st.setReach(R0[v]*P[pl][2]);$('#lv').innerHTML=`<strong class="${md==='happy'?'g':''}">${R(w)}</strong>${S(t)}`;$('#vv').textContent=v;$('#dm').textContent=m();$('#sv').setAttribute('aria-label','声の大きさ '+v)};
  const go=()=>{play({fresh:1,stage:{bg:P[pl][0],who:P[pl][3],full:1,dist:d,label:'人を左右に動かせる絵'},now:'人を動かして、声のとどき方を見てね',back:tryMenu,
    body:`<div class="labp"><div class="ctl"><div class="row"><span>${R('声の大きさ')}</span><div class="stp" id="sv"><button data-act="v" data-arg="-1" aria-label="小さくする">▽</button><b id="vv"></b><button data-act="v" data-arg="1" aria-label="大きくする">△</button></div></div><div class="row"><span>${R('距離')}</span><div class="stp"><button data-act="d" data-arg="-45" aria-label="近づく">▽</button><b><span id="dm"></span><small>m</small></b><button data-act="d" data-arg="45" aria-label="はなれる">△</button></div></div>
    <div class="row pl"><span>${R('場所')}</span><div class="seg">${P.map((p,i)=>`<button data-act="p" data-arg="${i}" aria-pressed="${i===pl}">${R(p[1])}</button>`).join('')}</div></div></div><div class="out"><small>${R('相手の聞こえ方')}</small><div id="lv"></div></div></div>`,
    foot:B('h','','声を聞いてみる','sub','read'),
    on:{v:x=>{v=Math.max(1,Math.min(5,v+ +x));SFX.tap();upd()},d:x=>{d=Math.max(125,Math.min(540,d+ +x));st.dist(d);SFX.tap();upd()},p:x=>{pl=+x;SFX.tap();go()},
      h:()=>{if(!soundOn){toast('音が消えているよ。上の「音」で出せるよ。');return}const q=R0[v]*P[pl][2]/d;st.you.talkT=1.2;Voice.read([{text:'こんにちは。',v:'m',vol:q<.98?.04:Math.min(1.6,.2*q*q*.5+.12)}])}}});
    st.camD=540;st.cam=null;st.frame(0);st.lay();const el=$('#stage');el.classList.add('drag');let id=null;
    const mv=e=>{if(e.pointerId!==id)return;const r=el.getBoundingClientRect(),x=Math.abs(e.clientX-r.left-r.width/2)/st.cam.s;d=Math.max(125,Math.min(540,x*2));st.dist(d);upd()};
    el.onpointerdown=e=>{if(id!=null)return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/st.cam.s;if(Math.min(Math.abs(x-st.you.x),Math.abs(x-st.ot.x))>95)return;id=e.pointerId;try{el.setPointerCapture(id)}catch(_){}st.you.drag=st.ot.drag=true;el.classList.add('grab')};
    el.onpointermove=mv;el.onpointerup=el.onpointercancel=e=>{if(e.pointerId===id){id=null;st.you.drag=st.ot.drag=false;el.classList.remove('grab')}};
    el.insertAdjacentHTML('beforeend',`<div class="hint">${R('人を、左右に動かせるよ')}</div>`);upd()};go()}
// ── 言い方の組み立て ──
function partsLab(){const on=new Set(['ask']);const seen=new Set();
  const list=()=>PARTS.map(([k,n,t,w])=>`<button type="button" class="part ${on.has(k)?'on':''}" role="switch" aria-checked="${on.has(k)}" data-act="t" data-arg="${k}"><small>${R(n)}</small><span>${R(t)}</span><em>${on.has(k)?ic('check')+R('入れる'):R('入れない')}</em></button>`).join('');
  const text=()=>PARTS.filter(p=>on.has(p[0])).map(p=>p[2]).join('');
  const edit=(fresh)=>{play({fresh,stage:{bg:'class',who:'nemo'},now:'入れる言葉を、選んでね',back:tryMenu,body:S('消しゴムを貸してほしいよ。どの言葉を入れる？','big')+`<div class="parts">${list()}</div>`,foot:on.size?B('go','','言ってみる','main','next'):`<p class="hintline"><span>${R('1つ以上、選んでね')}</span></p>`,on:{t:k=>{on.has(k)?on.delete(k):on.add(k);SFX.tap();edit()},go:say}});if(on.size)st.say('you',text(),'soft',{mute:1});else st.clear();st.clear('ot');st.ot.mood('normal');st.you.mood('normal')};
  const say=async()=>{const[m,r,f,n]=build(on);seen.add([...on].sort().join());const me=play({now:'相手の反応を、見てね',back:tryMenu,body:waiting(),on:{}});st.say('you',text());await st.wait(Math.min(2200,700+text().length*45));if(me!==alive)return;await st.fly();if(me!==alive)return;st.ot.mood(m);SFX[m==='happy'||m==='relief'?'good':'think']();await st.wait(400);if(me!==alive)return;st.say('ot',r);await st.wait(900);if(me!==alive)return;
    panel({now:'言葉を足したり、減らしたりしてみてね',body:`<div class="res"><div class="feel">${face('nemo',m,{f:-1})}<div><small>${R('相手の気持ち')}</small><strong>${R(MOOD[m].w)}</strong>${cfg.mind?S(f,'','p','','nemo'):''}</div></div><div class="tip"><small>${R('気づき')}</small>${S(n)}</div></div>`,foot:B('b','','言葉を変えてみる','main','again'),on:{b:()=>edit()}})};
  edit(1)}
// ── 問題 ──
let qz=null;
function quizStart(){qz={L:shuffle(QZ).slice(0,cfg.quiz),i:0};quiz()}
function quiz(){const q=qz.L[qz.i],sel=new Set(),O=shuffle(q.o.map((o,i)=>i)),n=q.o.filter(o=>o[1]).length;
  const body=()=>`<div class="qh">${dots(qz.L.length,qz.i)}</div>${S(q.q,'big')}<p class="ld">${R(q.open?'そう思うものを、いくつ選んでもいいよ。':'あてはまるものを、全部選んでね。')}</p><div class="opts n${O.length}">${O.map(i=>`<div class="opt chk say ${sel.has(i)?'on':''}" data-say="${esc(q.o[i][0])}"${vo(/[。？！]$/.test(q.o[i][0])&&'you')}><button type="button" class="oc" role="checkbox" aria-checked="${sel.has(i)}" data-act="s" data-arg="${i}"><i>${sel.has(i)?ic('check'):''}</i><span class="tx">${R(q.o[i][0])}</span></button>${sp()}</div>`).join('')}</div>`;
  const foot=()=>sel.size?B('ok','','これにする','main','next'):`<p class="hintline"><span>${R('1つ以上、選んでね')}</span></p>`;
  const on={s:i=>{i=+i;sel.has(i)?sel.delete(i):sel.add(i);SFX.tap();panel({body:body(),foot:foot(),on})},ok:()=>{const hit=[...sel].filter(i=>q.o[i][1]).length,all=hit===n&&sel.size===n;if(q.open||all)SFX.good();else SFX.think();
      panel({tall:1,now:'説明を、読んでみてね',body:`${S(q.open?'どれも、よい考えだよ。':all?'そのとおり！':hit?'いいところに、気づいたね。':'そう考えたんだね。ほかの見方も、見てみてね。','big')}<ul class="ans a${O.length}">${O.map(i=>`<li class="${q.o[i][1]?'y':''}"><em>${q.o[i][1]?ic('check')+R(q.open?'ありえる':'あてはまる'):R('あてはまらない')}</em><div><b>${R(q.o[i][0])}</b>${sel.has(i)?`<mark>${R('選んだ')}</mark>`:''}${S(q.o[i][2])}</div></li>`).join('')}</ul><div class="tip"><small>${R('気づき')}</small>${S(q.ex)}</div>`,
        foot:B('n','',qz.i<qz.L.length-1?'次の問題':'ふり返る','main','next'),on:{n:()=>{qz.i++;qz.i<qz.L.length?quiz():quizEnd()}}})}};
  play({fresh:1,stage:q.s,now:q.open?'自分の考えを、選んでね':'あてはまるものを、選んでね',back:home,body:body(),foot:foot(),on});
  if(q.s.say){const me=alive;st.wait(450).then(()=>{if(me===alive)st.say('ot',q.s.say)})}}
function quizEnd(){play({fresh:1,stage:{bg:'class',who:'nemo',my:'happy',mood:'happy'},now:'問題は、これで終わりだよ',back:home,body:`${S(`${qz.L.length}問、考えたね。`,'big')}${S('言い方も、伝える方法も、いくつもあるよ。次に会話をするとき、1つ試してみてね。')}`,foot:B('q','','もう一度、問題をする','sub','again')+B('t','','場面で試す','main','next'),on:{q:quizStart,t:tryMenu}});SFX.good();const me=alive;st.wait(400).then(()=>{if(me===alive)st.say('ot','いっしょに考えてくれて、ありがとう！')})}
// ── 最初の説明 ──
const pic=(a,b,mid)=>`<div class="ip">${a}${mid}${b}</div>`;
const mini=(t,cls)=>`<span class="mb ${cls||''}">${R(t)}</span>`;
const INTRO=[
  {h:'伝え方で、反応が変わるよ',t:'同じ用件でも、言い方で、相手の表情と返事が変わるよ。',a:()=>`<div class="iv"><div>${mini('早くして！','hard')}${face('nemo','upset',{f:-1})}<b>${R('むっとした')}</b></div><div>${mini('手伝ってくれる？')}${face('nemo','happy',{f:-1})}<b>${R('うれしい')}</b></div></div>`},
  {h:'正しい言い方は、1つではないよ',t:'どれを選んでも、だいじょうぶ。何度でも、やり直せるよ。',a:()=>`<div class="iv three">${[['言葉で','soft','happy'],['カードで','note','happy'],['身ぶりで','note','relief']].map((x,i)=>`<div>${face(['pino','kunugi','ruto'][i],x[2],{f:-1})}${mini(x[0],x[1])}</div>`).join('')}</div>`},
  {h:'さわり方',t:'言い方を選ぶ。反応を見る。言い方を変えて、くらべる。',a:()=>`<ol class="is"><li><i>1</i><span class="fakeb">${R('言い方')}</span><b>${R('選ぶ')}</b></li><li><i>2</i>${face('nemo','surprise',{f:-1})}<b>${R('反応を見る')}</b></li><li><i>3</i><span class="ag">${ic('again')}</span><b>${R('変えてみる')}</b></li></ol>`},
  {h:'いつでも使えるボタン',t:'画面の上にあるよ。',a:()=>`<ul class="ik">${[['read','読み上げ','文の横に、声で聞くボタンを出すよ'],['','ふりがな','出したり、消したりできるよ'],['snd','音','音を、出したり消したりできるよ'],['help','説明','この説明を、もう一度見られるよ']].map(k=>`<li><i>${k[0]?ic(k[0]):'<b>あ</b>'}</i><div><strong>${R(k[1])}</strong><span>${R(k[2])}</span></div></li>`).join('')}</ul>`}
];
let inI=0;
function openIntro(){Voice.stop();inI=0;intro.hidden=false;introDraw()}
function closeIntro(){Voice.stop();intro.hidden=true;intro.innerHTML='';ses.set('intro',1)}
function introDraw(){Voice.stop();const p=INTRO[inI],end=inI===INTRO.length-1;intro.innerHTML=`<div class="ibox" role="dialog" aria-modal="true" aria-label="説明"><div class="ih">${dots(INTRO.length,inI)}<button type="button" class="btn sub skip" data-act="skip">${R(end?'とじる':'飛ばす')}</button></div><div class="ia">${p.a()}</div>${S(p.h,'ihd','h2')}${S(p.t,'itx')}${inI?'':'<p class="cred">こえ：ぴよよみあげ（chibi-tts / chibi-runtime / chibi-yomi）と「おねえさん」のこえ　<br>Copyright 2026 Sakasegawa (simulacra-inc)　Apache License 2.0</p>'}<div class="ifo">${inI?B('ib','','もどる','sub','back'):'<span></span>'}${end?B('skip','','始める','main','next'):B('in','','次へ','main','next')}</div></div>`}
const introActs={skip:closeIntro,in:()=>{inI++;introDraw()},ib:()=>{inI--;introDraw()}};
// ── 先生・家の人へ ──
function adultPage(){const lim={n:[2,4],quiz:[3,QZ.length]};const setV=(k,x)=>{cfg[k]=Math.max(lim[k][0],Math.min(lim[k][1],Math.round(+x)||lim[k][0]));store.set('cfg',cfg);const e=$('#s_'+k);if(e)e.value=cfg[k]};
  const step=(k,t)=>`<div class="set"><span>${R(t)}</span><div class="stp"><button data-act="dn" data-arg="${k}" aria-label="へらす">▽</button><input id="s_${k}" inputmode="numeric" value="${cfg[k]}" aria-label="${t}"><button data-act="up" data-arg="${k}" aria-label="ふやす">△</button></div></div>`;
  screen(`<div class="scroll adultp"><article><h2>${R('ねらい')}</h2><p>${R('学校や店で、伝え方によって相手の反応が変わることを体験します。正しい言い方を1つに決めず、自分が言いやすい伝え方を見つけることを大切にしています。')}</p>
  <h2>${R('授業での使い方（例）')}</h2><ol><li>${R('「見るだけ」の「同じ用件でも、変わる」を、全員で見る。')}</li><li>${R('「さわって試す」から場面を1つ選び、2つ以上の伝え方をくらべる。')}</li><li>${R('「自分が言いやすい」伝え方を選び、二人組で声に出して練習する。')}</li></ol>
  <h2>${R('設定（この端末だけに残ります）')}</h2>${step('n','言い方の選択肢の数')}${step('quiz','問題の数')}<div class="set"><span>${R('相手の心の中を、文で見せる')}</span><button class="btn sub" role="switch" aria-checked="${cfg.mind}" data-act="mind">${R(cfg.mind?'見せる':'見せない')}</button></div>
  <h2>${R('教科とのつながり')}</h2><p>${R('国語科の「話すこと・聞くこと」（相手の反応をふまえて話す、相手や場に応じた言葉遣い、敬語）と、道徳科の「礼儀」「相互理解、寛容」、自立活動の「コミュニケーション」「人間関係の形成」につながります。')}</p>
  <h2>${R('気をつけていること')}</h2><ul><li>${R('登場人物、学校、店は、すべて架空です。')}</li><li>${R('相手の反応は1つの例です。同じ言い方でも、人や関係によって受け取り方はちがいます。')}</li><li>${R('声の範囲と距離は、違いがわかりやすいように図にしたもので、正確な測定ではありません。')}</li><li>${R('「やめてほしい」場面では、生徒が実際の出来事を思い出すことがあります。話を聞ける時間を用意してください。')}</li><li>${R('選んだ言い方と「試したよ」の印は、画面を閉じると消えます。')}</li></ul>
  <p class="fine">日本語の読み上げは「ぴよよみあげ」を使っています。声は、男性の人物が「やまと」、女性の人物と説明の文が「おねえさん」です。アプリを開いたときに声のデータを読みこみます。用意が間に合わないときや、使えないときは、端末の声で読みます。</p>
  <p class="fine">chibi-tts / chibi-runtime / chibi-yomi：Copyright 2026 Sakasegawa (simulacra-inc)、Apache License 2.0<br>「おねえさん」の声：chibi-ttsの声の追加機能で学習したモデル。Copyright 2026 Sakasegawa、Apache License 2.0</p>
  <p class="fine lic"><a href="/tts/LICENSE.txt" target="_blank" rel="noopener">ライセンスの全文</a><a href="/tts/THIRD-PARTY-NOTICES.txt" target="_blank" rel="noopener">使っているソフトウェアの一覧</a></p></article></div>`,
  {now:'大人の方へのページです',back:home,on:{up:k=>setV(k,cfg[k]+1),dn:k=>setV(k,cfg[k]-1),mind:(_,b)=>{cfg.mind=!cfg.mind;store.set('cfg',cfg);b.innerHTML=R(cfg.mind?'見せる':'見せない');b.setAttribute('aria-checked',cfg.mind)}}});
  ['n','quiz'].forEach(k=>{const e=$('#s_'+k);e.onchange=()=>setV(k,e.value.replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)))})}
// ── 上のボタン ──
function sayNear(b){const w=b.closest('[data-say]');if(!w)return;if(Voice.playing&&w.classList.contains('reading')){Voice.stop();return}if(!soundOn){toast('音が消えているよ。上の「音」で出せるよ。');return}Voice.read([{el:w,text:P(w.dataset.say),v:w.dataset.v}])}
const tog=(id,on)=>{const b=$(id);b.setAttribute('aria-pressed',on);b.querySelector('em').innerHTML=R(on?'あり':'なし')};
function setTop(){document.documentElement.classList.toggle('norb',!ruby);document.documentElement.classList.toggle('notts',!tts);tog('#ruby',ruby);tog('#tts',tts);tog('#snd',soundOn);$('#snd .ibx').innerHTML=ic(soundOn?'snd':'mute');st?.lay()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audio();
  if(b.id==='back'){SFX.tap();backTo&&backTo();return}
  if(b.id==='ruby'){ruby=!ruby;store.set('ruby',ruby);setTop();SFX.tap();return}
  if(b.id==='tts'){tts=!tts;store.set('tts',tts);if(!tts)Voice.stop();else Voice.load();setTop();SFX.tap();return}
  if(b.id==='snd'){soundOn=!soundOn;store.set('sound',soundOn);if(!soundOn)Voice.stop();setTop();SFX.tap();return}
  if(b.id==='help'){SFX.tap();openIntro();return}
  const a=b.dataset.act;if(!a)return;if(a==='say'){sayNear(b);return}
  const set=!intro.hidden?introActs:acts;if(set[a]){if(b.matches('.btn,.card,.gate button,.oc'))SFX.tap();set[a](b.dataset.arg,b)}});
// iPad：拡大やはね返りを止める（ボタンと、スクロールする所はそのまま）
['gesturestart','gesturechange'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
document.addEventListener('touchmove',e=>{if(e.touches.length>1||!e.target.closest('.scroll'))e.preventDefault()},{passive:false});
let lastT=0;document.addEventListener('touchend',e=>{const n=Date.now();if(n-lastT<300&&!e.target.closest('button,input,label'))e.preventDefault();lastT=n},{passive:false});
document.addEventListener('contextmenu',e=>{if(!e.target.closest('input'))e.preventDefault()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)Voice.stop()});
$('#back').innerHTML=ic('back');$('#help .ibx').innerHTML=ic('help');$('#help .lb').innerHTML=R('説明');$('#tts .ibx').innerHTML=ic('read');$('#tts .lb').innerHTML=R('読み上げ');$('#ruby .lb').innerHTML=R('ふりがな');$('#snd .lb').innerHTML=R('音');
setTop();home();if(tts)Voice.load();if(!ses.get('intro',0))openIntro();
document.fonts?.ready.then(()=>st?.lay());
