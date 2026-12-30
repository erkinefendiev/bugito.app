// Hero scene: the lizard, the phone and the bugito. Bugs come from #bugs-data on the page.
(()=>{
const $=s=>document.querySelector(s);if(!$('#stage'))return;
const BUGS=JSON.parse($('#bugs-data').textContent);
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const stage=$('#stage'),cv=$('#cv'),ctx=cv.getContext('2d'),tag=$('#tag'),tagS=tag.firstChild;
const svg=s=>`<svg viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;

// ---------- приложение в кадре (вымышленное) ----------
const BUN=[['Croissant','2.40','<path d="M5 31C7 16 20 7 30 7s23 9 25 24c-5-4-9 0-13-4-4 4-20 4-24 0-4 4-8 0-13 4z"/><path d="M19 12l-1 15M30 8v20M41 12l1 15" fill="none"/>'],
['Cinnamon roll','2.90','<circle cx="30" cy="22" r="17"/><path d="M30 22c0-3 5-3 5 1 0 6-10 6-10-1 0-9 15-9 15 1 0 11-21 11-21-1" fill="none"/>'],
['Little pie','1.80','<path d="M4 26C8 8 52 8 56 26 52 37 8 37 4 26z"/><path d="M12 29l2-5M20 31l1-5M30 32v-5M40 31l-1-5M48 29l-2-5" fill="none"/>'],
['Curd bun','2.10','<circle cx="30" cy="22" r="17"/><circle cx="30" cy="22" r="8" fill="#fff"/>']];
const app=`<div class="app"><div class="app-h"><span>Crumb</span><i></i></div><div class="app-b"><div class="app-t">Buns by morning</div><div class="tiles">${BUN.map(b=>`<div class="tile"><s><svg viewBox="0 0 60 44" fill="#edb96a" stroke="#0a0c0e" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${b[2]}</svg></s><b>${b[0]}</b><u>${b[1]}</u></div>`).join('')}</div><div class="row"><div class="fld">Where to bring it</div><div class="cta">Order</div></div></div></div>`;
const devB=$('#devB'),devP=$('#devP');
devB.innerHTML=`<div class="bar"><i></i><i></i><i></i><span class="addr"></span></div>`+app;
devP.innerHTML=`<div class="chip"><span class="addr"></span></div>`+app;
const setAddr=a=>document.querySelectorAll('.addr').forEach(e=>e.textContent=a);
setAddr('crumb.example');

// ---------- баги в кадре ----------
const bugsEl=$('#bugs');
// якоря: [широкий кадр, узкий кадр]; d = доля устройства, s = доля сцены, inp/btn = на поле и за кнопкой
const ANC=[
[['d',.30,.50],['s',.13,.80]],[['d',.62,.44],['d',.5,.42]],[['d',1,.10],['d',1,.16]],[['s',.30,.945],['s',.14,.955]],
[['s',.955,.46],['s',.87,.30]],[['d',.975,.68],['d',.97,.62]],[['s',.42,.05],['s',.15,.10]],[['inp'],['inp']],
[['btn'],['btn']],[['s',.05,.27],['s',.86,.64]],[['s',.84,.95],['s',.86,.93]],[['d',.07,1],['s',.13,.46]]];
const tri=x=>{x=x%2;if(x<0)x+=2;return x<1?x:2-x};
const PAT=[
t=>[0,0,Math.sin(t*2.2)*4],
t=>[Math.cos(t*.5)*20,Math.sin(t*.7)*10,Math.sin(t*.5)*8],
t=>{const on=Math.sin(t*.9)>-.2?1:0;return[Math.sin(t*15)*1.6*on,0,Math.sin(t*15)*6*on-18]},
(t,b)=>{const u=tri(t*.09),d=(t*.09%2+2)%2<1?1:-1;return[(u-.5)*b.rg,0,0,d]},
t=>[Math.sin(t*.6)*8,Math.cos(t*.45)*24,Math.sin(t*.6)*6],
t=>[tri(t*.11)*30-8+Math.sin(t*5)*2,0,0,1+Math.sin(t*5)*.07],
(t,b)=>[Math.sin(t*.32)*b.rg*.4,Math.sin(t*2.4)*2,Math.sin(t*2.4)*3],
t=>[0,0,Math.sin(t*.9)>.7?Math.sin(t*16)*7:0],
t=>[0,0,0],
t=>[Math.sin(t*1.3)*16,Math.sin(t*2.6)*9,Math.sin(t*1.3)*10],
t=>[Math.sin(t*.1)*34,0,0,Math.cos(t*.1)>0?-1:1],
t=>[Math.sin(t*9)*(Math.sin(t*.7)>.6?1.5:0),0,0]];
const bugs=BUGS.map((b,i)=>{const el=document.createElement('button');el.type='button';el.className='bug'+(i===8?' peek':'');el.setAttribute('aria-label',b.n+'. Send the lizard');el.innerHTML=svg(b.s);bugsEl.appendChild(el);
 const o={i,el,n:b.n,bx:0,by:0,x:0,y:0,r:0,fx:1,sc:1,alive:true,stuck:false,drag:false,resp:0,born:-9,rg:0};
 const sic=()=>sicOn(o);el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')sic()});el.addEventListener('focus',sic);el.addEventListener('click',sic);
 el.addEventListener('pointerleave',()=>{if(hot===o)hot=null});el.addEventListener('blur',()=>{if(hot===o)hot=null});return o});

// ---------- состояние ----------
let PAD=70,S={w:0,h:0},BS=100,D={x:0,y:0,w:1,h:1},mode='site',T=0,hot=null,score=0,tagB=null,tagUntil=0,dpr=1,small=false;
const hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
// Ящерица Bugito: скелет, шаг, позы. Единицы рисунка: длина от носа до кончика хвоста около 455.
// Тело идёт строго по своему следу. Лапа, пока на ней вес, стоит на месте.
function makeGecko(){
const K='#0a0c0e',Y='#b79bff',HI='#dccfff',SH='#8260e0',CR='#f6f0ff',PK='#ff9ec4',TG='#ff5a4d';
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot,PI=Math.PI,ss=u=>u*u*(3-2*u);
const ad=(a,b)=>{let d=(a-b)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
const TR=92,TAIL=205,D=118,ST=.62,RM=104;              // туловище, хвост, путь за цикл шага, доля опоры, самый крутой поворот
const PH=[.5,0,0,.5];                                  // лапы: передняя правая, передняя левая, задняя правая, задняя левая
const HEADW=[[0,20],[8,34],[22,45],[40,50],[56,47],[72,38],[86,28],[95,16]];
const BODYW=[[0,33],[12,39],[34,43],[56,44],[74,40],[92,29],[104,27],[122,34],[146,36],[172,32],[204,24],[238,16],[268,9],[290,4.5],[297,2]];
const wAt=(T,d)=>{for(let i=1;i<T.length;i++)if(d<=T[i][0]){const a=T[i-1],b=T[i],u=(d-a[0])/(b[0]-a[0]);return lerp(a[1],b[1],ss(u)*.5+u*.5)}return T[T.length-1][1]};
// пятна: [ряд, вдоль, поперёк, размер, вытянутость]
const SB=[[4,.3,4.6],[12,-.5,5],[24,.12,5.6],[33,.66,5],[38,-.6,5.4],[48,.1,6.2],[58,-.44,4.8],[62,.6,5.6],[74,.04,5],[82,-.5,4.6],[90,.4,4.4]];
const SHD=[[6,.34,4.4],[8,-.5,4],[19,-.08,5],[25,.64,4.2],[29,-.68,4]];
const RING=[[116,13],[143,13],[170,12],[196,11],[221,9],[244,7.5]];
const g={x:0,y:0,h:0,sc:1,k:0,v:0,dist:0,amp:0,tr:[],feet:[],yaw:0,T:0,
 want:{k:0,v:0,look:null},pose:{crouch:0,mouth:0,lunge:0,shut:0,lick:0,wig:0},to:{crouch:0,mouth:0,lunge:0,shut:0},full:0,gulp:-1,pup:1,gaze:0,blink:0,nb:2};
g.place=(x,y,h,sc)=>{g.x=x;g.y=y;g.h=h;if(sc)g.sc=sc;g.tr=[];for(let d=0;d<=340;d+=4)g.tr.push([x-Math.cos(h)*d*g.sc,y-Math.sin(h)*d*g.sc]);g.k=g.v=g.amp=0;g.yaw=0;build();g.feet=[0,1,2,3].map(i=>{const o=home(i);return{x:o.x,y:o.y,s:-1}})};
g.shift=(dx,dy)=>{g.x+=dx;g.y+=dy;g.tr.forEach(p=>{p[0]+=dx;p[1]+=dy});g.feet.forEach(f=>{f.x+=dx;f.y+=dy;f.fx+=dx;f.fy+=dy});build()};
let B=null;                                            // собранный скелет кадра
function trailAt(d){d*=g.sc;const t=g.tr;let px=g.x,py=g.y;for(let i=0;i<t.length;i++){const l=hyp(t[i][0]-px,t[i][1]-py);if(l>=d&&l>0){const u=d/l;return[lerp(px,t[i][0],u),lerp(py,t[i][1],u)]}d-=l;px=t[i][0];py=t[i][1]}return[px,py]}
function build(){
 const s=g.sc,N=34,P=[],ph=g.dist/D*2*PI,am=g.amp;
 for(let i=0;i<N;i++){const d=297*i/(N-1),p=trailAt(d);P.push({d,x:p[0],y:p[1]})}
 const dir=i=>{const a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)];let x=a.x-b.x,y=a.y-b.y;const l=hyp(x,y)||1;if(i===0){x=lerp(x/l,Math.cos(g.h),.5);y=lerp(y/l,Math.sin(g.h),.5);const m=hyp(x,y);return[x/m,y/m]}return[x/l,y/l]};
 const ds=P.map((_,i)=>dir(i));
 P.forEach((p,i)=>{const[tx,ty]=ds[i];let o;
  if(p.d<=TR)o=-Math.cos(ph)*8*am*Math.sin(PI*p.d/TR)+g.pose.wig*Math.sin(g.T*21)*5*Math.pow(p.d/TR,2);
  else{const w=(p.d-TR)/TAIL;o=(Math.cos(ph-w*2.5)-Math.cos(ph)*(1-Math.min(1,w*3)))*25*am*Math.pow(w,1.15)+Math.sin(g.T*1.25-w*2.2)*13*(1-am)*w*w*(1-g.pose.shut*.7)+g.pose.wig*(Math.sin(g.T*21)*5*(1-w)+Math.sin(g.T*15-w*3)*13*w*w)}
  p.x-=ty*o*s;p.y+=tx*o*s});
 P.forEach((p,i)=>{const t=dir(i);p.tx=t[0];p.ty=t[1]});
 const back=g.pose.crouch*9-g.pose.lunge*15,ha=g.h+g.yaw,hx=Math.cos(ha),hy=Math.sin(ha),n0=P[0],nk=(26-back)*s; // шея короче, когда притаилась
 const ax=n0.x+Math.cos(g.h+g.yaw*.45)*nk,ay=n0.y+Math.sin(g.h+g.yaw*.45)*nk;
 B={P,hx,hy,ax,ay,ha}}
function at(d){const N=B.P.length,f=cl(d/297*(N-1),0,N-1.001),i=Math.floor(f),u=f-i,a=B.P[i],b=B.P[i+1];return{x:lerp(a.x,b.x,u),y:lerp(a.y,b.y,u),tx:lerp(a.tx,b.tx,u),ty:lerp(a.ty,b.ty,u)}}
const S4=[1,-1,1,-1];
function home(i,a){const s=S4[i],p=at(i<2?6:88),f=(i<2?20:-4)+(a||0),o=(i<2?63:66)+g.pose.crouch*5;return{x:p.x+(p.tx*f-p.ty*s*o)*g.sc,y:p.y+(p.ty*f+p.tx*s*o)*g.sc}}
g.snout=()=>({x:B.ax+B.hx*96*g.sc,y:B.ay+B.hy*96*g.sc});
g.ang=()=>B.ha;
g.tick=dt=>{
 g.T+=dt;const w=g.want,p=g.pose,s=g.sc,e=r=>1-Math.exp(-r*dt);
 g.v=lerp(g.v,w.v,e(w.v>g.v?7:12));if(g.v<2&&!w.v)g.v=0;
 g.k=lerp(g.k,cl(w.k,-1/RM,1/RM),e(5.5));g.amp=lerp(g.amp,cl(g.v/110,0,1),e(8));
 const a=w.look==null?cl(g.k*62,-.5,.5):cl(ad(w.look,g.h),-.72,.72);g.yaw=lerp(g.yaw,a,e(9));
 for(const q of['crouch','mouth','lunge','shut'])p[q]=lerp(p[q],g.to[q],e(q==='lunge'?26:q==='shut'?6:13));
 g.nb-=dt;if(g.nb<0){g.blink=1;g.nb=2.2+Math.random()*3.5}g.blink=Math.max(0,g.blink-dt*6);
 const dd=g.v*dt;if(dd>0){g.h+=g.k*dd;g.x+=Math.cos(g.h)*dd*s;g.y+=Math.sin(g.h)*dd*s;g.dist+=dd;
  const t=g.tr[0];if(hyp(t[0]-g.x,t[1]-g.y)>4*s){g.tr.unshift([g.x,g.y]);if(g.tr.length>130)g.tr.length=130}}
 build();
 const c=g.dist/D,A=D*ST/2;
 g.feet.forEach((f,i)=>{let q=(c+PH[i])%1;const mv=g.v>14;
  if(f.s<0){const h=home(i),far=hyp(f.x-h.x,f.y-h.y)/s,ot=g.feet[i^1].s>=0||g.feet[(i+2)%4].s>=0;
   if((mv&&q>ST&&q<.93)||far>66||(!mv&&far>17&&!ot)){f.s=0;f.fx=f.x;f.fy=f.y}}
  if(f.s>=0){f.s+=mv?Math.max(dd/D/(1-ST),dt/.5):dt/.17;const u=cl(f.s,0,1),t=home(i,mv?A+(1-u)*(1-ST)*D*.9:0),m=ss(u);f.x=lerp(f.fx,t.x,m);f.y=lerp(f.fy,t.y,m);if(f.s>=1)f.s=-1}})};
function curve(c,P){const n=P.length;c.moveTo((P[n-1][0]+P[0][0])/2,(P[n-1][1]+P[0][1])/2);for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}c.closePath()}
g.draw=(c,o)=>{
 o=o||{};const s=g.sc,p=g.pose,sh=Math.max(p.shut,g.blink>0?Math.sin(PI*g.blink):0),br=1+Math.sin(g.T*(p.shut>.5?1.7:2.6))*(p.shut>.5?.03:.013);
 c.save();c.lineCap=c.lineJoin='round';
 const bw=d=>{let w=wAt(BODYW,d)*(d<104?br*(1+p.crouch*.07):1);if(g.full)w*=1+.24*g.full*Math.exp(-Math.pow((d-50)/40,2))*(d<112?1:0);if(g.gulp>=0)w*=1+.2*Math.exp(-Math.pow((d-g.gulp*62)/15,2));return w*s};
 const L=[],R=[];for(const q of B.P){const w=bw(q.d);L.push([q.x+q.ty*w,q.y-q.tx*w]);R.unshift([q.x-q.ty*w,q.y+q.tx*w])}
 // шея от плеч к затылку: один контур с телом
 const nk0=B.P[0],NL=[],NR=[];for(const u of[.35,.7,1]){const x=lerp(nk0.x,B.ax+B.hx*12*s,u),y=lerp(nk0.y,B.ay+B.hy*12*s,u),a=g.h+g.yaw*u*.9,w=(lerp(31,25,u))*s;NL.unshift([x+Math.sin(a)*w,y-Math.cos(a)*w]);NR.push([x-Math.sin(a)*w,y+Math.cos(a)*w])}
 const body=new Path2D();curve(body,[...NL,...L,...R,...NR]);
 const H=(f,l)=>[B.ax+(B.hx*f-B.hy*l)*s,B.ay+(B.hy*f+B.hx*l)*s],hl=[],hr=[];
 for(let d=0;d<=94;d+=5.5){const w=wAt(HEADW,d)*(g.gulp>=0?1+.1*Math.max(0,1-g.gulp*3):1);hl.push(H(d,-w));hr.unshift(H(d,w))}
 const head=new Path2D();curve(head,[...hl,H(99,0),...hr]);
 const all=new Path2D();all.addPath(body);all.addPath(head);
 // лапы: два колена
 const legs=g.feet.map((f,i)=>{const q=at(i<2?6:88),sd=S4[i],hw=(i<2?24:21)*s,a=[q.x-q.ty*sd*hw,q.y+q.tx*sd*hw];let dx=f.x-a[0],dy=f.y-a[1],d=hyp(dx,dy)||1;const LL=(i<2?35:38)*s,dd=Math.min(d,LL*2-.3);
  const fx=a[0]+dx/d*dd,fy=a[1]+dy/d*dd,ht=Math.sqrt(Math.max(0,LL*LL-dd*dd/4));let nx=-dy/d,ny=dx/d;if((nx*q.tx+ny*q.ty)*(i<2?-1:1)<0){nx=-nx;ny=-ny}
  const u=f.s>=0?Math.sin(PI*cl(f.s,0,1)):0,ba=Math.atan2(q.ty,q.tx)+sd*(i<2?.62:.95);
  return{a,e:[(a[0]+fx)/2+nx*ht*.8,(a[1]+fy)/2+ny*ht*.8],f:[fx,fy],u,ba,i}});
 const limb=(l,w,col)=>{c.strokeStyle=col;c.lineWidth=w*s;c.beginPath();c.moveTo(...l.a);c.quadraticCurveTo(l.e[0],l.e[1],l.f[0],l.f[1]);c.stroke()};
 const paw=(l,g0,cp,ct)=>{const z=1+l.u*.1;for(let j=-2;j<=2;j++){const an=l.ba+j*.5,ln=(j===0?17:Math.abs(j)===1?16:13.5)*z*s,x=l.f[0]+Math.cos(an)*ln,y=l.f[1]+Math.sin(an)*ln;c.strokeStyle=cp;c.lineWidth=(5+g0)*s;c.beginPath();c.moveTo(...l.f);c.lineTo(x,y);c.stroke();c.fillStyle=ct;c.beginPath();c.arc(x,y,(4.3+g0/2)*z*s,0,7);c.fill()}
  c.fillStyle=cp;c.beginPath();c.arc(l.f[0],l.f[1],(8+g0/2)*z*s,0,7);c.fill()};
 if(o.shadow!==false){c.save();c.translate(6*s,10*s);c.globalAlpha=.42;legs.forEach(l=>{c.save();c.translate(l.u*5*s,l.u*7*s);limb(l,17,'#000');paw(l,3,'#000','#000');c.restore()});c.fillStyle='#000';c.fill(body);c.fill(head);c.restore()}
 legs.forEach(l=>{limb(l,22,K);paw(l,6.5,K,K)});
 legs.forEach(l=>{limb(l,15.5,SH);limb(l,11.5,Y);paw(l,0,Y,CR);c.strokeStyle=HI;c.lineWidth=3*s;c.globalAlpha=.8;c.beginPath();c.moveTo(lerp(l.a[0],l.e[0],.6)-2*s,lerp(l.a[1],l.e[1],.6)-2*s);c.quadraticCurveTo(l.e[0]-1.5*s,l.e[1]-1.5*s,lerp(l.e[0],l.f[0],.55)-1.5*s,lerp(l.e[1],l.f[1],.55)-1.5*s);c.stroke();c.globalAlpha=1;
  c.fillStyle=K;for(const u of[.45,.8]){const x=lerp(lerp(l.a[0],l.e[0],u),lerp(l.e[0],l.f[0],u),u),y=lerp(lerp(l.a[1],l.e[1],u),lerp(l.e[1],l.f[1],u),u);c.beginPath();c.arc(x,y,(u<.6?3:2.4)*s,0,7);c.fill()}});
 // туловище с хвостом
 c.strokeStyle=K;c.lineWidth=7*s;c.stroke(body);
 const skin=(path,extra)=>{c.save();c.clip(path);c.fillStyle=Y;c.fill(path);c.strokeStyle=SH;c.lineWidth=19*s;c.stroke(path);c.save();c.translate(-2*s,-3.4*s);c.strokeStyle=Y;c.lineWidth=11*s;c.globalAlpha=.55;c.stroke(path);c.restore();extra();c.restore()};
 skin(body,()=>{
  c.strokeStyle=HI;c.globalAlpha=.75;for(const[a,b,w]of[[4,96,20],[112,236,9]]){c.beginPath();for(let d=a;d<=b;d+=8){const q=at(d);d===a?c.moveTo(q.x-3*s,q.y-5*s):c.lineTo(q.x-3*s,q.y-5*s)}c.lineWidth=w*s;c.stroke()}c.globalAlpha=1;
  c.fillStyle=K;for(const[d,l,r]of SB){const q=at(d),w=bw(d);c.beginPath();c.ellipse(q.x-q.ty*l*w,q.y+q.tx*l*w,r*1.12*s,r*.86*s,Math.atan2(q.ty,q.tx)+l,0,7);c.fill()}
  c.strokeStyle=K;for(const[d,w]of RING){const q=at(d),hw=bw(d),bx=q.tx*5*s,by=q.ty*5*s;c.lineWidth=w*s*.92;c.beginPath();c.moveTo(q.x+q.ty*hw*.82-bx,q.y-q.tx*hw*.82-by);c.quadraticCurveTo(q.x+bx,q.y+by,q.x-q.ty*hw*.82-bx,q.y+q.tx*hw*.82-by);c.stroke()}
  const e=at(280);c.strokeStyle=HI;c.lineWidth=7*s;c.beginPath();c.moveTo(at(268).x,at(268).y);c.lineTo(e.x,e.y);c.stroke();
 });
 // голова
 c.save();c.save();c.beginPath();c.moveTo(...H(20,-80));c.lineTo(...H(130,-80));c.lineTo(...H(130,80));c.lineTo(...H(20,80));c.closePath();c.clip();c.strokeStyle=K;c.lineWidth=7*s;c.stroke(head);c.restore();
 skin(head,()=>{c.fillStyle=HI;c.globalAlpha=.8;c.beginPath();const hc=H(48,0);c.ellipse(hc[0]-2*s,hc[1]-4*s,36*s,17*s,B.ha,0,7);c.fill();c.globalAlpha=1;
  // стык с шеей без шва
  
  c.fillStyle=K;for(const[d,l,r]of SHD){const w=wAt(HEADW,d),q=H(d,l*w);c.beginPath();c.ellipse(q[0],q[1],r*1.1*s,r*.85*s,B.ha+l,0,7);c.fill()}
  c.fillStyle=PK;for(const z of[-1,1]){const q=H(75,z*17);c.beginPath();c.ellipse(q[0],q[1],6.4*s,4.6*s,B.ha,0,7);c.fill()}
  // улыбка по краю морды
  c.strokeStyle=K;c.lineWidth=2.6*s;for(const z of[-1,1]){c.beginPath();c.moveTo(...H(93,z*4));c.quadraticCurveTo(...H(85,z*24),...H(68,z*33));c.stroke();c.beginPath();c.moveTo(...H(68,z*33));c.lineTo(...H(63,z*30));c.stroke()}
  if(p.mouth>.05){c.fillStyle='#6b1510';c.strokeStyle=K;c.beginPath();const q=H(89,0);c.ellipse(q[0],q[1],9*p.mouth*s,13*p.mouth*s,B.ha,0,7);c.fill();c.stroke()}
  else{c.fillStyle=K;for(const z of[-1,1]){c.beginPath();c.arc(...H(85,z*5.5),1.8*s,0,7);c.fill()}}
 });c.restore();
 // глаза
 const ga=g.gazeA==null?B.ha:g.gazeA;
 for(const z of[-1,1]){const q=H(52,z*41),r=19*s;c.fillStyle=K;c.beginPath();c.arc(q[0],q[1],r+3*s,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(q[0],q[1],r,0,7);c.fill();c.save();c.beginPath();c.arc(q[0],q[1],r,0,7);c.clip();
  const px=q[0]+Math.cos(ga)*4*s,py=q[1]+Math.sin(ga)*4*s;c.fillStyle=K;c.beginPath();c.arc(px,py,r*(.82-.1*g.pup),0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(px-5*s,py-5.4*s,4.8*s,0,7);c.fill();c.beginPath();c.arc(px+5.4*s,py+5.6*s,2.1*s,0,7);c.fill();
  const lk=p.lick>.35&&z===1?1:0,sx=Math.max(sh,lk,p.crouch*.08);                 // веко закрывается от темени к щеке
  c.fillStyle=Y;c.strokeStyle=K;c.lineWidth=3*s;c.beginPath();const mm=(-1+2*sx)*21.5;if(sx>.03){
  c.moveTo(...H(24,z*(41+mm)));c.quadraticCurveTo(...H(52,z*(41+mm+(sx>.6?5:-5))),...H(80,z*(41+mm)));c.lineTo(...H(80,z*4));c.lineTo(...H(24,z*4));c.closePath();c.fill();c.stroke()}if(sx>.9){c.strokeStyle=K;c.lineWidth=3.4*s;c.beginPath();c.moveTo(...H(38,z*42));c.quadraticCurveTo(...H(52,z*53),...H(66,z*42));c.stroke()}c.restore()}
 c.restore()};
// язык рисуется отдельно, он длиннее кадра
g.tongue=(c,e,sag)=>{const s=g.sc,a=g.snout(),x=a.x-B.hx*8*s,y=a.y-B.hy*8*s,dx=e.x-x,dy=e.y-y,l=hyp(dx,dy)||1,mx=(x+e.x)/2-dy/l*(sag||0),my=(y+e.y)/2+dx/l*(sag||0);c.save();c.lineCap='round';
 for(const[w,r,col]of[[15,12.5,K],[9,9.5,TG]]){c.strokeStyle=c.fillStyle=col;c.lineWidth=w*s;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mx,my,e.x,e.y);c.stroke();c.beginPath();c.arc(e.x,e.y,r*s,0,7);c.fill()}
 c.fillStyle='#ffb3ab';c.beginPath();c.arc(e.x-3*s,e.y-3.4*s,2.8*s,0,7);c.fill();c.restore()};
g.eye=z=>({x:B.ax+(B.hx*52-B.hy*z*43)*g.sc,y:B.ay+(B.hy*52+B.hx*z*43)*g.sc});
g.steer=(tx,ty)=>{const a=ad(Math.atan2(ty-g.y,tx-g.x),g.h);if(Math.abs(a)>2.3&&g.k)return Math.sign(g.k)/RM;return cl(a*1.5/110,-1/RM,1/RM)};
g.ad=ad;return g}

const g=makeGecko();
// ритм: в кадре мало багов, между ловлями пауза. Так за ящерицей хочется смотреть
const LIVE=()=>small?3:4;
const H={st:'idle',t:0,tg:null,ext:0,last:-1,hunt:false,left:0,look:null,lookT:0,go:0,pause:0,dur:1.4,tip:null,side:0,done:0};
const FIRST=[2,8,5,10,1,7,11,3,6,0,9,4];          // в каком порядке баги выходят в кадр
let queue=FIRST.slice();

function layout(keep){
 const r=stage.getBoundingClientRect(),ow=S.w,oh=S.h;S={w:r.width,h:r.height};small=S.w<520;
 BS=small?64:100;PAD=small?16:70;dpr=Math.min(2,window.devicePixelRatio||1);
 cv.width=Math.round((S.w+2*PAD)*dpr);cv.height=Math.round((S.h+2*PAD)*dpr);cv.style.left=cv.style.top=-PAD+'px';cv.style.width=S.w+2*PAD+'px';cv.style.height=S.h+2*PAD+'px';
 const ph=mode==='ios'||mode==='android';
 let b,p;
 if(mode==='all'){const w=S.w*(small?.55:.6),h=Math.min(S.h*.62,w*(small?1.25:.8));b={x:S.w*.02,y:(S.h-h)/2,w,h};const ww=S.w*(small?.35:.3),hh=Math.min(S.h*.8,ww*2.05);p={x:S.w*(small?.62:.67),y:(S.h-hh)/2,w:ww,h:hh}}
 else{const w=Math.min(S.w*(small?.93:.84),720),h=Math.min(S.h*.7,w*.76);b={x:(S.w-w)/2,y:(S.h-h)/2,w,h};const hh=Math.min(S.h*.9,620),ww=hh*.49;p={x:(S.w-ww)/2,y:(S.h-hh)/2,w:ww,h:hh}}
 const put=(el,q,on)=>{el.classList.toggle('on',on);el.style.left=q.x+'px';el.style.top=q.y+'px';el.style.width=q.w+'px';el.style.height=q.h+'px'};
 put(devB,b,!ph);put(devP,p,ph||mode==='all');devP.classList.toggle('android',mode==='android');devP.classList.toggle('mini',small&&mode==='all');
 D=ph?p:b;const main=ph?devP:devB;
 const rel=sel=>{const q=main.querySelector(sel).getBoundingClientRect();return{x:q.left-r.left,y:q.top-r.top,w:q.width,h:q.height}};
 bugs.forEach(o=>{const a=ANC[o.i][ph?1:0];let x,y;
  if(a[0]==='d'){x=D.x+a[1]*D.w;y=D.y+a[2]*D.h}else if(a[0]==='s'){x=a[1]*S.w;y=a[2]*S.h}
  else if(a[0]==='inp'){const q=rel('.fld');x=q.x+q.w*.62;y=q.y+q.h*.2}
  else{const q=rel('.cta');x=q.x+q.w/2;y=q.y-BS/2+3}
  o.bx=cl(x,BS/2,S.w-BS/2);o.by=cl(y,BS/2,S.h-BS/2);o.rg=o.i===3?(ph?S.w*.1:S.w*.34):S.w*.3});
 const sc=cl(S.w/1150,.42,.7);
 if(!keep||sc!==g.sc||ow!==S.w||oh!==S.h)g.place(D.x+D.w*.42,D.y+D.h*.6,-.25,sc);
}

// ---------- баги: кто сейчас в кадре ----------
const show=(b,now)=>{b.alive=true;b.stuck=b.drag=false;b.sc=1;b.born=now?-9:T;b.el.style.opacity=1;b.el.style.visibility='visible';b.el.tabIndex=0};
const hide=b=>{b.alive=false;b.stuck=b.drag=false;b.el.style.opacity=0;b.el.style.visibility='hidden';b.el.tabIndex=-1};
const live=()=>bugs.filter(b=>b.alive);
function next(now){ // новый баг выходит подальше от ящерицы и от других багов
 let best=null,bs=-1;const s=g.snout();
 for(const i of queue.slice(0,6)){const b=bugs[i];let d=hyp(b.bx-s.x,b.by-s.y)*.7;for(const o of live())d=Math.min(d,hyp(o.bx-b.bx,o.by-b.by));if(d>bs){bs=d;best=b}}
 if(!best)return;queue=queue.filter(i=>i!==best.i);queue.push(best.i);show(best,now)}
function fill(){bugs.forEach(hide);queue=FIRST.slice();while(live().length<LIVE())next(true);H.nextAt=1e9}

// ---------- охота ----------
function showTag(b,sec){tagB=b;tagS.textContent=b.n;tag.classList.add('on');tagUntil=T+(sec||2)}
function setTg(b){if(H.tg)delete H.tg.el.dataset.on;H.tg=b;if(b)b.el.dataset.on='1'}
const go=(st,dur)=>{H.st=st;H.t=0;if(dur!=null)H.dur=dur};
function sicOn(b){if(!b.alive)return;hot=b;showTag(b,3);if(RM.matches){setTg(b);still();return}if(['idle','walk','crouch','lick','nap'].includes(H.st)){g.to.shut=0;setTg(b);go('walk')}}
function pick(){const s=g.snout(),al=live().filter(b=>T-b.born>.7);if(hot&&hot.alive){setTg(hot);return go('walk')}
 if(!al.length)return go('idle',.8);
 // впереди и рядом лучше, чем за спиной
 const cost=b=>hyp(b.x-s.x,b.y-s.y)+Math.abs(g.ad(Math.atan2(b.y-g.y,b.x-g.x),g.h))*90;al.sort((a,b)=>cost(a)-cost(b));setTg(al[0]);H.pause=0;H.go=1.1+Math.random()*.7;go('walk')}
function step(dt){
 H.t+=dt;const w=g.want,p=g.pose,b=H.tg,fast=H.hunt||(b&&b===hot),s=g.snout(),K=g.sc;
 w.v=0;w.k=0;w.look=null;g.gazeA=null;g.to.crouch=0;g.to.mouth=0;g.to.lunge=0;p.wig=lerp(p.wig,0,.2);g.pup=lerp(g.pup,.9,.08);
 if(!H.hunt&&g.full>0&&H.st!=='nap')g.full=Math.max(0,g.full-dt*.05);
 if(!H.hunt&&live().length<LIVE()&&T>H.nextAt){next();H.nextAt=live().length<LIVE()?T+2.4:1e9}
 if(b&&!b.alive&&(H.st==='walk'||H.st==='crouch')){setTg(null);go('idle',.4)}
 if(H.st==='idle'){ // стоит, осматривается, дышит
  if((H.lookT-=dt)<0){H.lookT=.7+Math.random()*1.1;const al=live();const o=al[Math.floor(Math.random()*al.length)];H.look=o&&Math.random()<.75?Math.atan2(o.y-g.y,o.x-g.x):g.h+(Math.random()-.5)*1.1}
  w.look=H.look;g.gazeA=H.look;if(H.t>H.dur)pick()}
 else if(H.st==='walk'&&b){
  const dx=b.x-g.x,dy=b.y-g.y,a=g.ad(Math.atan2(dy,dx),g.h),d=hyp(b.x-s.x,b.y-s.y),reach=(fast?270:215)*K+BS*.35;
  g.gazeA=Math.atan2(b.y-s.y,b.x-s.x);w.look=Math.abs(a)<1.3?g.h+a:null;
  if(d<reach&&d>52*K&&Math.abs(a)<.66){showTag(b,3);H.dur=fast?.3:.85;return go('crouch')}
  if(H.t>(fast?6:11)){setTg(null);hot=null;return go('idle',.5)}
  // бежит короткими бросками и замирает, как настоящий геккон
  if(!fast){H.go-=dt;if(H.go<0){H.pause-=dt;if(H.pause<-.45){H.go=.9+Math.random()*.9;H.pause=0}w.look=g.h+cl(a,-.7,.7);return}}
  const near=cl((d-60*K)/(190*K),.5,1);w.v=(fast?330:165)*near;w.k=g.steer(b.x,b.y);
  // у края кадра сворачивает к середине
  const m=60*K,cx=g.x+Math.cos(g.h)*120*K,cy=g.y+Math.sin(g.h)*120*K;if(cx<m||cy<m||cx>S.w-m||cy>S.h-m)w.k=g.steer(lerp(b.x,S.w/2,.6),lerp(b.y,S.h/2,.6));
 }
 else if(H.st==='crouch'&&b){ // притаилась, вильнула, зрачок в щёлку
  g.to.crouch=1;g.pup=lerp(g.pup,.05,.16);const an=Math.atan2(b.y-g.y,b.x-g.x);w.look=an;g.gazeA=an;if(H.t>H.dur*.35)p.wig=lerp(p.wig,1,.25);
  if(H.t>H.dur){H.side=Math.random()<.5?-1:1;b.stuck=true;go('shoot')}}
 else if(H.st==='shoot'){const u=cl(H.t/.09,0,1);H.ext=1-(1-u)*(1-u);aim(b);g.pup=0;if(u>=1)go('stick')}
 else if(H.st==='stick'){H.ext=1;aim(b);if(H.t>.1){b.drag=true;H.tx=b.x;H.ty=b.y;go('reel')}}
 else if(H.st==='reel'){const u=cl(H.t/.2,0,1);H.ext=1-u*u;g.to.mouth=1;w.look=H.an;b.sc=lerp(1,.3,u);
  if(u>=1){hide(b);H.ext=0;if(hot===b)hot=null;score++;$('#score').textContent=score;g.full=Math.min(1,g.full+(H.hunt?.25:.3));setTg(null);tagUntil=Math.min(tagUntil,T+.9);H.nextAt=T+2.6;if(H.hunt)H.left--;else flick();go('gulp',H.hunt?.45:.95)}}
 else if(H.st==='gulp'){ // жуёт, потом ком уходит в живот
  const ch=H.dur*.5;if(H.t<ch){g.to.mouth=Math.sin(H.t*19)>0?.35:0}else g.gulp=(H.t-ch)/(H.dur-ch);
  if(H.t>H.dur){g.gulp=-1;if(H.hunt){if(H.left>0&&live().length)pick();else endHunt()}else go('lick')}}
 else if(H.st==='lick'){const u=cl(H.t/.75,0,1);p.lick=cl(Math.sin(Math.PI*u)*1.5,0,1);if(u>=1){p.lick=0;go('idle',1.3+Math.random()*1.4)}}
 else if(H.st==='nap'){g.to.shut=1;if(H.t>4.5){g.to.shut=0;H.hunt=false;H.nextAt=T;go('idle',1.6)}}
}
function aim(b){g.to.lunge=1;g.to.mouth=1;H.an=Math.atan2(b.y-g.y,b.x-g.x);g.want.look=H.an}
function updBugs(){
 for(const b of bugs){if(!b.alive)continue;
  if(b.drag&&H.tip){b.x=H.tip.x;b.y=H.tip.y}
  else if(!b.stuck){const o=PAT[b.i](T*.8+b.i*1.7,b);b.x=cl(b.bx+o[0],BS/2-6,S.w-BS/2+6);b.y=b.by+o[1];b.r=o[2]||0;b.fx=o[3]||1;const q=T-b.born;b.sc=q<.45?1-Math.pow(1-q/.45,3)*(1-.0)+Math.sin(q/.45*Math.PI)*.12:1}
  b.el.style.transform=`translate3d(${(b.x-BS/2).toFixed(1)}px,${(b.y-BS/2).toFixed(1)}px,0) rotate(${b.r.toFixed(1)}deg) scale(${(Math.max(.01,b.sc)*b.fx).toFixed(3)},${Math.max(.01,b.sc).toFixed(3)})`}
 if(tagB){if(T>tagUntil&&hot!==tagB){tag.classList.remove('on');tagB=null}else if(!tagB.drag)tag.style.transform=`translate3d(${cl(tagB.x,90,S.w-90).toFixed(1)}px,${Math.max(34,tagB.y-BS/2-8).toFixed(1)}px,0)`}
}
function draw(){
 ctx.setTransform(dpr,0,0,dpr,PAD*dpr,PAD*dpr);ctx.clearRect(-PAD,-PAD,S.w+2*PAD,S.h+2*PAD);
 H.tip=null;const b=H.tg,s=g.snout();let e=null;
 if(H.ext>0&&b){const tx=b.drag?H.tx:b.x,ty=b.drag?H.ty:b.y;e={x:lerp(s.x,tx,H.ext),y:lerp(s.y,ty,H.ext)};H.tip=e}
 g.draw(ctx);
 if(e)g.tongue(ctx,e,Math.sin(H.ext*Math.PI)*16*g.sc*H.side);
 else if(g.pose.lick>.02){const y=g.eye(1);g.tongue(ctx,{x:lerp(s.x,y.x,g.pose.lick),y:lerp(s.y,y.y,g.pose.lick)},-34*g.sc*g.pose.lick)}
}

// ---------- цикл ----------
let raf=0,last=0,vis=true;
function frame(now){raf=requestAnimationFrame(frame);const dt=Math.min(.034,(now-last)/1000);last=now;T+=dt;step(dt);g.tick(dt);draw();updBugs()}
function run(){cancelAnimationFrame(raf);raf=0;if(RM.matches||document.hidden||!vis)return;last=performance.now();raf=requestAnimationFrame(frame)}
function still(){ // неподвижный кадр: ящерица достала бага
 updBugs();const b=H.tg&&H.tg.alive?H.tg:live()[0];
 if(b){setTg(b);const an=Math.atan2(b.y-S.h*.55,b.x-S.w*.45),r=200*g.sc;g.place(cl(b.x-Math.cos(an)*r*1.6,S.w*.2,S.w*.8),cl(b.y-Math.sin(an)*r*1.6,S.h*.2,S.h*.8),an);for(let i=0;i<40;i++){aim(b);g.pup=0;g.tick(1/60)}b.stuck=true;H.ext=1;showTag(b,1e9)}else H.ext=0;
 draw();updBugs();if(b)b.stuck=false}
function flick(){const s=$('#brand-word');s.classList.remove('flick');void s.getBoundingClientRect();s.classList.add('flick')}
function endHunt(){H.hunt=false;go('idle',1)}

// The form lives in React. It tells the scene what is being typed and what is chosen.
const reset=()=>{H.hunt=false;H.ext=0;hot=null;g.gulp=-1;g.to.shut=0;g.pose.lick=0;setTg(null);tag.classList.remove('on');tagB=null;fill();go('idle',.9)};
addEventListener('bugito:mode',e=>{mode=e.detail;layout(true);reset();if(RM.matches)still()});
addEventListener('bugito:addr',e=>setAddr(e.detail||'crumb.example'));

addEventListener('resize',()=>{layout(true);if(RM.matches)still()});
document.addEventListener('visibilitychange',run);
RM.addEventListener&&RM.addEventListener('change',()=>{if(RM.matches){cancelAnimationFrame(raf);still()}else{H.hunt=false;H.ext=0;go('idle',.5);run()}});
new IntersectionObserver(es=>{vis=es[0].isIntersecting;run()}).observe(stage);
layout(false);fill();updBugs();
if(RM.matches)still();else{draw();run();setTimeout(flick,500)}

})();
