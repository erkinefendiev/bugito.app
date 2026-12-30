// Bugito at work. Nobody walks here: the program reads the page with a beam, marks what is odd, looks closer, thinks aloud, repairs and goes on.
// One file for the training shop (a live page) and for the pictures of a client's page. Source: scripts/scan-body.js, build: node scripts/scan.mjs
// bugito.start({ phone, zoom, words, say }) · bugito.add([{ id, css, box, title, text, why, how, bad, idea, fix }]) · bugito.finish()
(()=>{if(window.bugito)return;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,PI=Math.PI,io=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,out=u=>1-Math.pow(1-u,4),back=u=>u<=0?0:1+2.2*Math.pow(u-1,3)+1.2*Math.pow(u-1,2);
const COL={scan:'#ffd400',bug:'#ff5a4d',idea:'#b79bff',ok:'#3ddc84'},MONO='ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
const CSS=`:host{all:initial}*{box-sizing:border-box}.all{position:fixed;inset:0;overflow:hidden;pointer-events:none;font:400 1em/1.42 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#f4f5f6;direction:ltr;text-align:left}
.veil,.band{position:absolute;inset:0;opacity:0}.veil{inset:auto;left:0;top:0;border-radius:.2em;box-shadow:0 0 0 400vmax rgba(13,14,20,.76)}
.band{inset:auto 0 auto 0;top:0;-webkit-backdrop-filter:grayscale(1) invert(.93) contrast(1.15);backdrop-filter:grayscale(1) invert(.93) contrast(1.15);-webkit-mask-image:linear-gradient(transparent,#000 70%);mask-image:linear-gradient(transparent,#000 70%)}
.band:after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(255,212,0,0),rgba(255,212,0,.2))}canvas{position:absolute;left:0;top:0}
.card{position:absolute;opacity:0;width:23em;background:#0c0e12;border-radius:1.15em;padding:1em 1.15em 1.1em;border:.13em solid var(--c);box-shadow:0 1.4em 3.4em rgba(0,0,0,.5)}
.top{display:flex;align-items:center;min-height:2em;gap:.7em;margin-bottom:.45em}
.st{font:600 .82em/1.2 ${MONO};color:#aeb3ba;flex:1}.chip{font-weight:800;font-size:.86em;line-height:1;padding:.5em .8em;border-radius:2em;background:var(--c);color:#0a0c0e;transform-origin:100% 50%}
h4{font-size:1.22em;line-height:1.2;font-weight:800;margin:0;letter-spacing:-.01em}.g{overflow:hidden}.l{position:relative;padding-left:1.15em;margin:0;padding-top:.5em;color:#e3e5e8}.l:before{content:"";position:absolute;left:.1em;top:1em;width:.42em;height:.42em;border-radius:50%;background:#7d838b;opacity:var(--o,0)}
.l i{font-style:normal;color:transparent}.l b b,.l b em{font-style:normal;font-weight:800}.l b{font-weight:400}.fx{padding-top:.8em}.fix{margin:0;border-radius:.7em;background:color-mix(in srgb,var(--c) 16%,transparent);padding:.62em .8em;color:#fff}.fix b{color:var(--c);font-weight:800;margin-right:.4em}`;
let O={},host,root,A,veil,band,cv,cx,card,ui={},on=false,raf=0,last=0,T=0,dpr=1,Z=1,sy=0,dead=false,speed=1,bar=false,waits=[],cam=null,camK=2.4,els=[],bits=[];
const beam={y:0,a:0},lock={a:0,b:null,c:COL.bug,x:0,m:1,sweep:-1,cut:0},list=[],seen=new Set(),marks=new Map();let cur=null;
const W=()=>document.documentElement.clientWidth||innerWidth,H=()=>innerHeight,DH=()=>document.documentElement.scrollHeight,maxY=()=>Math.max(0,DH()-H());
const mk=(t,c,p,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;p.appendChild(e);return e};
const wait=s=>new Promise(r=>waits.push({t:T+s,r}));
/** One tween on our own clock, so the pause and 2x reach everything. */
const tw=(s,f,e=io)=>{const t0=T;return new Promise(r=>waits.push({t:t0+s,r:()=>{f(1);r()},f:()=>f(e(cl((T-t0)/s,0,1)))}))};
function dress(){
 host=document.createElement('div');host.id='bugito-scan';host.setAttribute('aria-hidden','true');host.style.cssText=`position:fixed;inset:0;z-index:2147483647;pointer-events:none;font-size:${(bar?15.5:16)*Z}px`;document.documentElement.appendChild(host);root=host.attachShadow({mode:'open'});mk('style','',root,CSS);A=mk('div','all',root);
 veil=mk('div','veil',A);band=mk('div','band',A);cv=mk('canvas','',A);cx=cv.getContext('2d');card=mk('div','card',A);
 const t=mk('div','top',card),fold=c=>{const g=mk('div','g',card);return mk('p',c,g)};ui.st=mk('span','st',t);ui.chip=mk('span','chip',t);ui.h=mk('h4','',card);ui.a=fold('l');ui.b=fold('l');const fx=mk('div','g',card);ui.f=mk('p','fix',mk('div','fx',fx));ui.ff=fx;fit();addEventListener('resize',fit)}
function fit(){dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W()*dpr);cv.height=Math.round(H()*dpr);cv.style.width=W()+'px';cv.style.height=H()+'px'}
/** Where the finding is now. The page is alive, so the place is looked up again on every frame. */
function where(s){let e=null;try{e=s.css?document.querySelector(s.css):null}catch{}
 if(e){const r=e.getBoundingClientRect();if(r.width>1&&r.height>1){const x=r.left+scrollX,y=r.top+scrollY,b=s.box;if(b&&Math.abs(b.x-x)<400&&Math.abs(b.y-y)<400&&b.w<=r.width+4){if(!s.off)s.off=[b.x-x,b.y-y];return{x:x+s.off[0],y:y+s.off[1],w:b.w,h:b.h}}return{x,y,w:r.width,h:r.height}}if(s.css)return null}
 return s.box?{...s.box}:null}
const good=b=>b&&b.x+b.w>4&&b.x<W()-4&&b.w<W()*1.9,crop=b=>{const x=Math.max(b.x,0),r=Math.min(b.x+b.w,W());return{x,y:b.y,w:r-x,h:Math.min(b.h,H()*.62)}};
const kind=e=>/^H\d/.test(e.tagName)?'heading':e.tagName==='IMG'||e.tagName==='svg'?'picture':e.tagName==='INPUT'?'field':e.tagName==='BUTTON'?'button':e.tagName==='A'?'link':'text';
/** What the beam really sees: the elements of the page and their real sizes. */
function study(){els=[];for(const e of document.querySelectorAll('h1,h2,h3,p,a,button,img,input,svg,.sticker')){if(host.contains(e)||e.parentElement?.closest('svg')||e.closest('defs'))continue;const r=e.getBoundingClientRect();if(r.width<14||r.height<10||r.width>W()*.985&&r.height>H()*.9)continue;const k=kind(e),n=k==='heading'||k==='text'?Math.round(parseFloat(getComputedStyle(e).fontSize))+' px':Math.round(r.width)+' × '+Math.round(r.height);els.push({x:Math.max(r.left,0),y:r.top+scrollY,w:Math.min(r.width,W()-Math.max(r.left,0)),h:r.height,t:k+' '+n});if(els.length>120)break}}
// ---------- words ----------
/** The whole text takes its place at once and becomes visible letter by letter: the card never jumps. */
function put(p,s){p.textContent='';const parts=(s||'').split(/<<<|>>>/),all=[];parts.forEach((t,i)=>{if(!t)return;const w=mk('b','',p),v=mk(i%2?'em':'span','',w),h=mk('i','',p);h.textContent=t;all.push([v,h,t])});const n=parts.join('').length;p.style.display=n?'':'none';p.style.setProperty('--o',0);
 return u=>{p.style.setProperty('--o',u>0?1:0);let k=Math.round(n*u);for(const[v,h,t]of all){const c=cl(k,0,t.length);v.textContent=t.slice(0,c);h.textContent=t.slice(c);k-=t.length}}}
/** A part of the card opens to its own height. */
const open=(g,s=.3)=>{const h=g.firstChild.offsetHeight+(g.firstChild.tagName==='P'?0:0);return tw(s,u=>{g.style.height=u>=1?'auto':h*u+'px'},out)},shut=g=>{g.style.height='0px'};
const type=(f,s)=>tw(s,f,u=>u);
function place(b){const m=12*Z,top=m+66*Z,h=card.offsetHeight,v=b.y-scrollY;if(bar){const low=v+b.h/2>H()*.5;Object.assign(card.style,{left:m+'px',right:m+'px',width:'auto',top:low?top+'px':'auto',bottom:low?'auto':m+'px'});return}
 const w=card.offsetWidth,g=54*Z,r=b.x+b.w+g,l=b.x-w-g,side=r+w<W()-m?1:l>m?-1:0,x=side>0?r:side<0?l:cl(b.x+b.w/2-w/2,m,W()-w-m);let y=side?v+b.h/2-h/2:v+b.h+g*.8;if(!side&&y+h>H()-m)y=v-h-g*.8;Object.assign(card.style,{left:x+'px',right:'auto',width:'',bottom:'auto',top:cl(y,top,Math.max(top,H()-h-m))+'px'})}
// ---------- the story ----------
async function read(from,to,s){phase('scan');study();beam.y=from;cam=()=>beam.y-H()*.62;camK=5;tw(.35,u=>beam.a=u);await tw(s,u=>{beam.y=lerp(from,to,u);tell();for(const q of list)if(!marks.has(q.id)&&!seen.has(q)){const b=where(q);if(good(b)&&b.y+Math.min(b.h,90)<beam.y)marks.set(q.id,T)}},u=>u);await tw(.35,u=>beam.a=1-u)}
function next(){let best=null,c=1e12;for(const s of list){if(seen.has(s))continue;const b=where(s);if(!good(b))continue;const k=b.y+(s.idea?18:0)+b.x*.02;if(k<c){c=k;best=s}}return best}
async function meet(s){
 const w=O.words,c=s.idea?COL.idea:COL.bug,aim=()=>{const b=where(s);return b?crop(b):lock.b};let b=aim();cur=s;O.say?.({t:'stop',id:s.id,title:s.title});
 // 1. the light finds the place
 cam=()=>{const q=aim();return q.y+q.h/2-H()*(bar?(q.y+q.h/2>DH()-H()*.35?.7:.34):.46)};camK=4.2;const from=lock.b&&lock.a>.5?{...lock.b}:{x:b.x-90*Z,y:b.y-70*Z,w:b.w+180*Z,h:b.h+140*Z};lock.c=COL.scan;lock.m=0;lock.sweep=-1;lock.sc=s.idea?'183,155,255':'61,220,132';lock.track=null;
 if(lock.a<.5)tw(.5,u=>{lock.a=u});await tw(.85,u=>{const q=aim();lock.b={x:lerp(from.x,q.x,u),y:lerp(from.y,q.y,u),w:lerp(from.w,q.w,u),h:lerp(from.h,q.h,u)}},io);phase('look');lock.track=aim;await tw(.3,u=>lock.m=u,out);
 // 2. it thinks aloud
 const a=put(ui.a,s.text),d=put(ui.b,s.why);ui.h.textContent=s.title;ui.f.textContent='';mk('b','',ui.f,s.idea?w.advice:s.fix?w.fixed:w.repair);mk('span','',ui.f,s.how||'');ui.chip.textContent=s.idea?w.idea:w.bug;ui.chip.style.opacity=0;card.style.setProperty('--c','#3a4048');say(w.looking);
 for(const g of[ui.a.parentElement,ui.b.parentElement,ui.ff])g.style.height='auto';if(!s.how)shut(ui.ff);if(!s.why)shut(ui.b.parentElement);place(aim());for(const g of[ui.a.parentElement,ui.b.parentElement,ui.ff])shut(g);const put0=()=>{const q=aim();lock.link=q};put0();tw(.4,u=>{card.style.opacity=u;card.style.transform=`translateY(${(1-u)*16*Z}px)`;},out);
 await wait(.15);await open(ui.a.parentElement);await type(a,cl((s.text||'').length*.02,.5,1.7));await wait(.35);if(s.why){say(w.thinking);phase('think');await wait(.4);await open(ui.b.parentElement);await type(d,cl(s.why.length*.02,.5,1.7));await wait(.3)}
 // 3. the verdict: a bug is a must, an idea is a matter of taste
 lock.c=c;card.style.setProperty('--c',c);say(s.idea?w.taste:w.must);ping(aim(),c);await tw(.42,u=>{ui.chip.style.opacity=cl(u*2,0,1);ui.chip.style.transform=`scale(${back(u)})`},u=>u);await wait(s.how?.55:1.6);
 // 4. it repairs
 if(s.how){if(s.fix){phase('fix');say(s.idea?w.trying:w.fixing);let did=false;await tw(.95,u=>{lock.sweep=u;if(u>.5&&!did){did=true;try{s.fix()}catch{}}},io);lock.sweep=-1;if(!s.idea){lock.c=COL.ok;card.style.setProperty('--c',COL.ok);ui.chip.textContent=w.done}burst(aim(),s.idea?COL.idea:COL.ok);say(s.idea?w.after:w.next)}
  await open(ui.ff);await wait(cl((s.how||'').length*.035,1.1,2.2))}
 marks.delete(s.id);O.say?.({t:'eaten',id:s.id});await tw(.28,u=>{card.style.opacity=1-u;card.style.transform=`translateY(${-u*10*Z}px)`});lock.track=null;cur=null}
const say=t=>{ui.st.textContent=t},phase=k=>O.say?.({t:'step',step:k});
/** How many things on the page the beam has really passed */
let read_=0;const tell=()=>{const n=els.filter(e=>e.y+e.h<beam.y).length;if(n>read_){read_=n;O.say?.({t:'read',n})}};
function ping(b,c){bits.push({k:'ping',b,c,t:T,l:.8})}
function burst(b,ok){for(let i=0;i<26;i++){const side=i%4,u=Math.random(),x=side<2?b.x+b.w*u:side===2?b.x:b.x+b.w,y=side<2?(side?b.y+b.h:b.y):b.y+b.h*u,a=Math.atan2(y-b.y-b.h/2,x-b.x-b.w/2)+(Math.random()-.5)*.6,v=(60+Math.random()*130)*Z;bits.push({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:T,l:.5+Math.random()*.45,c:i%3?ok:COL.scan})}}
async function life(){
 sy=scrollY;await wait(.35);const page=()=>DH();await read(0,page(),cl(page()/(H()*1.05),2.6,5.2));
 while(!dead){const s=next();if(s){seen.add(s);await meet(s);continue}
  if(lock.a>.5)await tw(.45,u=>lock.a=1-u);if(O.ending)break;
  // nothing yet: keeps reading, up and down, until the next finding comes
  const y=beam.y>page()/2?0:page();if(page()<H()*1.2)await read(0,page(),2.6);else await read(beam.y,y,cl(page()/(H()*.8),2.6,6));await wait(.3)}
 O.say?.({t:'end'});dead=true}
// ---------- picture ----------
function step(dt){T+=dt;for(let i=0;i<waits.length;i++){const w=waits[i];if(T>=w.t){waits.splice(i--,1);w.r()}else w.f?.()}
 if(cam){if(Math.abs(scrollY-Math.round(sy))>3)sy=scrollY;const to=cl(cam(),0,maxY());sy+=cl((to-sy)*(1-Math.exp(-camK*dt)),-H()*3*dt,H()*3*dt);scrollTo({top:sy,left:0,behavior:'instant'})}
 if(lock.track)lock.b=lock.track();}
const mono=(k,w=600)=>{cx.font=`${w} ${k*Z}px ${MONO}`};
function corners(x,y,w,h,l,t){cx.lineWidth=t;cx.lineCap='round';cx.lineJoin='round';cx.beginPath();for(const[X,Y,a,b]of[[x,y,1,1],[x+w,y,-1,1],[x+w,y+h,-1,-1],[x,y+h,1,-1]]){cx.moveTo(X+a*l,Y);cx.lineTo(X,Y);cx.lineTo(X,Y+b*l)}cx.stroke()}
function draw(){
 const V=scrollY,w=W(),h=H();cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,w,h);
 // the beam and the drawing behind it
 const by=beam.y-V,bh=Math.min(h*.36,340*Z);band.style.opacity=beam.a;band.style.height=bh+'px';band.style.transform=`translateY(${by-bh}px)`;
 if(beam.a>.01){cx.save();cx.globalAlpha=beam.a;const g=24*Z;cx.fillStyle='rgba(255,212,0,.75)';for(let y=Math.floor((by-bh+V)/g)*g-V;y<by;y+=g){const k=cl((y-by+bh)/bh,0,1);cx.globalAlpha=beam.a*k*k*.7;for(let x=g/2;x<w;x+=g)cx.fillRect(x,y,1.6*Z,1.6*Z)}
  mono(bar?10.5:12);cx.textBaseline='bottom';for(const e of els){const d=by-(e.y-V);if(d<0||d>bh+e.h)continue;const u=cl(d/(70*Z),0,1),f=cl(1-(d-e.h)/bh,0,1);if(f<=0)continue;cx.globalAlpha=beam.a*u*f;cx.strokeStyle=COL.scan;cx.lineWidth=1.4*Z;const o=(1-out(u))*12*Z;cx.strokeRect(e.x-o,e.y-V-o,e.w+2*o,e.h+2*o);if(e.w>70*Z){const t=e.t,tw_=cx.measureText(t).width+8*Z,ty=e.y-V-o;cx.fillStyle=COL.scan;cx.fillRect(e.x-o,ty-16*Z,tw_,16*Z);cx.fillStyle='#0a0c0e';cx.fillText(t,e.x-o+4*Z,ty-1.6*Z)}}
  cx.globalAlpha=beam.a;const gl=cx.createLinearGradient(0,by-46*Z,0,by+3*Z);gl.addColorStop(0,'rgba(255,212,0,0)');gl.addColorStop(1,'rgba(255,212,0,.55)');cx.fillStyle=gl;cx.fillRect(0,by-46*Z,w,46*Z);cx.shadowColor=COL.scan;cx.shadowBlur=22*Z;cx.fillStyle='#fff6c2';cx.fillRect(0,by-1.6*Z,w,3.2*Z);cx.shadowBlur=0;
  mono(bar?11:13,700);const p=Math.round(cl(beam.y/DH(),0,1)*100)+' %',pw=cx.measureText(p).width+16*Z;cx.fillStyle=COL.scan;cx.fillRect(w-pw-12*Z,by-26*Z,pw,20*Z);cx.fillStyle='#0a0c0e';cx.textBaseline='middle';cx.fillText(p,w-pw-4*Z,by-15.5*Z);cx.restore()}
 // odd places wait for their turn
 for(const[id,t]of marks){const s=list.find(q=>q.id===id);if(!s||s===cur)continue;const b=where(s);if(!good(b))continue;const q=crop(b),x=q.x+q.w-(s.idea?30*Z:0),y=q.y-V,c=s.idea?COL.idea:COL.bug,u=cl((T-t)/.4,0,1),pu=(T*1.1+t)%1;cx.save();cx.strokeStyle=c;cx.globalAlpha=(1-pu)*.8;cx.lineWidth=2*Z;cx.beginPath();cx.arc(x,y,(7+pu*20)*Z,0,7);cx.stroke();cx.globalAlpha=1;cx.fillStyle='#0a0c0e';cx.beginPath();cx.arc(x,y,9.5*Z*back(u),0,7);cx.fill();cx.fillStyle=c;cx.beginPath();cx.arc(x,y,6*Z*back(u),0,7);cx.fill();cx.restore()}
 // the light: everything else goes dark. One shadow, no filters: it is cheap for a phone and works inside a scaled frame
 veil.style.opacity=lock.a;if(lock.b&&lock.a>0){const p=9*Z,b=lock.b,x=b.x-p,y=b.y-V-p,bw=b.w+2*p,hh=b.h+2*p;veil.style.width=bw+'px';veil.style.height=hh+'px';veil.style.transform=`translate(${x}px,${y}px)`;
  cx.save();cx.globalAlpha=lock.a;cx.strokeStyle=lock.c;cx.shadowColor=lock.c;
  // hair lines to the edges and the measure
  cx.globalAlpha=lock.a*.34;cx.lineWidth=1*Z;cx.setLineDash([3*Z,6*Z]);cx.beginPath();cx.moveTo(0,y+hh/2);cx.lineTo(x,y+hh/2);cx.moveTo(x+bw,y+hh/2);cx.lineTo(w,y+hh/2);cx.moveTo(x+bw/2,0);cx.lineTo(x+bw/2,y);cx.moveTo(x+bw/2,y+hh);cx.lineTo(x+bw/2,h);cx.stroke();cx.setLineDash([]);
  cx.globalAlpha=lock.a;cx.shadowBlur=12*Z;corners(x,y,bw,hh,Math.min(22*Z,bw/3,hh/3),3.4*Z);cx.shadowBlur=0;
  if(lock.m>0){mono(bar?11:12.5,700);const t=`${Math.round(b.w)} × ${Math.round(b.h)} px`,q=cx.measureText(t).width+14*Z,ly=y-24*Z<2?y+hh+5*Z:y-24*Z;cx.globalAlpha=lock.a*lock.m;cx.fillStyle=lock.c;cx.fillRect(x,ly,q*lock.m,19*Z);cx.fillStyle='#0a0c0e';cx.textBaseline='middle';cx.save();cx.beginPath();cx.rect(x,ly,q*lock.m,19*Z);cx.clip();cx.fillText(t,x+7*Z,ly+10*Z);cx.restore()}
  // a wire from the place to the thought
  if(card.style.opacity>0&&!bar){const r=card.getBoundingClientRect(),o=+card.style.opacity,cy=cl(y+hh/2,r.top+20*Z,r.bottom-20*Z);cx.globalAlpha=o;cx.lineWidth=2.2*Z;cx.beginPath();let X,Y,ex,ey;if(r.left>x+bw){X=x+bw;Y=y+hh/2;ex=r.left;ey=cy}else if(r.right<x){X=x;Y=y+hh/2;ex=r.right;ey=cy}else{X=x+bw/2;ex=cl(X,r.left+20*Z,r.right-20*Z);Y=r.top>y?y+hh:y;ey=r.top>y?r.top:r.bottom}const hor=Math.abs(ex-X)>Math.abs(ey-Y);cx.moveTo(X,Y);hor?cx.bezierCurveTo((X+ex)/2,Y,(X+ex)/2,ey,ex,ey):cx.bezierCurveTo(X,(Y+ey)/2,ex,(Y+ey)/2,ex,ey);cx.stroke();const u=(T*.9)%1,m=1-u,q0=m*m*m,q1=3*m*m*u,q2=3*m*u*u,q3=u*u*u,mx=(X+ex)/2,my=(Y+ey)/2,px=hor?q0*X+(q1+q2)*mx+q3*ex:(q0+q1)*X+(q2+q3)*ex,py=hor?(q0+q1)*Y+(q2+q3)*ey:q0*Y+(q1+q2)*my+q3*ey;cx.fillStyle=lock.c;cx.beginPath();cx.arc(px,py,4.6*Z,0,7);cx.fill();cx.beginPath();cx.arc(X,Y,4*Z,0,7);cx.fill()}
  // the repair passes through
  if(lock.sweep>=0){const X=x+bw*lock.sweep;cx.globalAlpha=lock.a;cx.save();cx.beginPath();cx.rect(x,y,bw,hh);cx.clip();const g=cx.createLinearGradient(X-90*Z,0,X,0);g.addColorStop(0,`rgba(${lock.sc},0)`);g.addColorStop(1,`rgba(${lock.sc},.55)`);cx.fillStyle=g;cx.fillRect(X-90*Z,y,90*Z,hh);cx.restore();cx.shadowColor=`rgb(${lock.sc})`;cx.shadowBlur=20*Z;cx.fillStyle='#eafff2';cx.fillRect(X-1.6*Z,y-7*Z,3.2*Z,hh+14*Z)}
  cx.restore()}
 for(let i=0;i<bits.length;i++){const q=bits[i],u=(T-q.t)/q.l;if(u>=1){bits.splice(i--,1);continue}cx.save();if(q.k==='ping'){const e=out(u)*34*Z;cx.globalAlpha=1-u;cx.strokeStyle=q.c;cx.lineWidth=3*Z;cx.strokeRect(q.b.x-9*Z-e,q.b.y-V-9*Z-e,q.b.w+18*Z+2*e,q.b.h+18*Z+2*e)}else{const k=out(u)*q.l;cx.globalAlpha=1-u*u;cx.fillStyle=q.c;const r=4.6*Z*(1-u*.6);cx.fillRect(q.x+q.vx*k-r/2,q.y-V+q.vy*k-r/2,r,r)}cx.restore()}}
function frame(now){if(!on)return;raf=requestAnimationFrame(frame);let dt=Math.min(.1,(now-last)/1000)*speed;last=now;while(dt>0){step(Math.min(.034,dt));dt-=.034}draw()}
const WORDS={looking:'Looking closer',thinking:'Thinking why it matters',must:'Must be repaired',taste:'A matter of taste, your call',fixing:'Repairing',next:'On to the next',trying:'Trying it on',after:'This is how it could look',done:'Repaired',bug:'Bug',idea:'Idea',fixed:'Repaired.',repair:'Repair.',advice:'Try this.'};
window.bugito={
 start(o){if(host)return;O=o||{};O.words={...WORDS,...O.words};Z=O.zoom||1;bar=!!O.phone;speed=O.speed||1;dress();on=true;last=performance.now();raf=requestAnimationFrame(frame);life()},
 add(l){for(const s of l)if(!list.some(x=>x.id===s.id))list.push({...s})},
 pause(v){if(!host||dead)return;if(v&&on){on=false;cancelAnimationFrame(raf)}else if(!v&&!on){on=true;last=performance.now();raf=requestAnimationFrame(frame)}},
 speed(v){speed=v||1},finish(){O.ending=true},
 get done(){return dead},stop(){dead=true;on=false;cancelAnimationFrame(raf);host?.remove()}};
})();
