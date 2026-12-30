(()=>{if(window.bugito)return;
// Рисунок и шаг ящерицы: слово в слово из bugito-site/public/lizard.js, менять только там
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
// Ящерица идёт по странице, а экран едет за ней. Один и тот же файл работает на сервере (показ проверки) и на главной Bugito (демо-сайт).
// bugito.start({ phone, bugs, say }) · bugito.add([{ id, css, box, title, text, bad, bug }]) · await bugito.end(ms)
const cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,ease=(r,dt)=>1-Math.exp(-r*dt);
let g,cv,cx,ring,card,bugEl,host,O={},on=false,raf=0,last=0,T=0,sy=0,own=0,dpr=1,cur=null,tip=null,ext=0,side=1,lick=0,bug=null,cam=null,goal=null,waits=[],hold=false,dead=false,speed=1,Z=1,bar=false;
const list=[],seen=new Set(),W=()=>document.documentElement.clientWidth||innerWidth,H=()=>innerHeight,maxY=()=>Math.max(0,document.documentElement.scrollHeight-H());
const css=(e,s)=>{for(const k in s)e.style.setProperty(k,s[k],'important')},mk=(t,s,p)=>{const e=document.createElement(t);css(e,s);p.appendChild(e);return e};
function dress(){
 host=mk('div',{all:'initial',position:'fixed',inset:'0',width:'100%',height:'100%','z-index':'2147483647','pointer-events':'none',display:'block',overflow:'hidden',contain:'strict'},document.documentElement);host.id='bugito-walk';host.setAttribute('aria-hidden','true');
 ring=mk('div',{position:'absolute',left:'0',top:'0','box-sizing':'border-box',border:4*Z+'px solid #ff5a4d','border-radius':12*Z+'px',opacity:'0',transition:'opacity .35s ease','box-shadow':'0 0 0 3px rgba(10,12,14,.75), 0 0 0 9999px rgba(10,12,14,0)'},host);
 cv=mk('canvas',{position:'absolute',left:'0',top:'0'},host);cx=cv.getContext('2d');
 bugEl=mk('div',{position:'absolute',left:'0',top:'0',width:'64px',height:'64px',opacity:'0',background:'#0a0c0e','border-radius':'50%','box-sizing':'border-box',transition:'opacity .25s ease'},host);
 {const q=R0()*2+'px';css(bugEl,{width:q,height:q,padding:R0()*.24+'px'})}
 card=mk('div',{position:'absolute','box-sizing':'border-box',background:'#0a0c0e',color:'#f4f5f6','border-radius':16*Z+'px',padding:`${13*Z}px ${17*Z}px ${15*Z}px`,font:'400 '+15*Z+'px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif',opacity:'0',transition:'opacity .35s ease, transform .35s ease',transform:'translateY(10px)',border:2*Z+'px solid #ffd400','max-width':330*Z+'px','text-align':'left',direction:'ltr'},host);
 fit();addEventListener('resize',fit)}
function fit(){dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W()*dpr);cv.height=Math.round(H()*dpr);css(cv,{width:W()+'px',height:H()+'px'})}
/** Где находка сейчас. Страница живая, поэтому место ищется заново каждый кадр. */
function where(s){
 let e=null;try{e=s.css?document.querySelector(s.css):null}catch{}
 if(e){const r=e.getBoundingClientRect();if(r.width>1&&r.height>1){const x=r.left+scrollX,y=r.top+scrollY,b=s.box;if(b&&Math.abs(b.x-x)<400&&Math.abs(b.y-y)<400&&b.w<=r.width+4){if(!s.off)s.off=[b.x-x,b.y-y];return{x:x+s.off[0],y:y+s.off[1],w:b.w,h:b.h}}return{x,y,w:r.width,h:r.height}}if(s.css)return null}
 return s.box?{...s.box}:null}
/** Шапка или плашка, которая едет вместе с экраном: экран за ней не гонится. */
function pinned(s){try{for(let e=s.css&&document.querySelector(s.css);e;e=e.parentElement)if(/fixed|sticky/.test(getComputedStyle(e).position))return true}catch{}return false}
const inView=b=>b&&b.x+b.w>4&&b.x<W()-4&&b.w<W()*1.6;
/** Точка на краю рамки, ближайшая к морде. */
const near=(b,p)=>({x:cl(p.x,b.x,b.x+b.w),y:cl(p.y,b.y,b.y+b.h)});
const wait=s=>new Promise(r=>waits.push([T+s,r]));
const until=(f,max)=>new Promise(r=>waits.push([T+max,r,f]));
const SPOT=()=>bar&&O.phone?70:95*Z;
const R0=()=>(bar?22:30)*Z;
async function walk(x,y,stop,v,re){goal={x,y,stop,v,re};await until(()=>{const s=g.snout();return hyp(s.x-goal.x,s.y-goal.y)<stop},O.phone?9:11);goal=null}
function text(s){card.textContent='';const t=mk('div',{font:'800 '+17*Z+'px/1.25 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif',color:'#ffd400',margin:'0 0 '+5*Z+'px'},card);t.textContent=s.title;const p=mk('div',{color:'#f4f5f6'},card);(s.text||'').split(/<<<|>>>/).forEach((x,i)=>{if(x)mk('span',i%2?{'font-weight':'800'}:{},p).textContent=x})}
function putCard(b){ // телефон: внизу экрана или вверху, если находка внизу. Компьютер: рядом с рамкой
 const vy=b.y-scrollY,h=card.offsetHeight||110;
 const m=10*Z;if(bar){const low=vy+b.h/2>H()*.52;css(card,{left:m+'px',right:m+'px',width:'auto','max-width':'none',top:low?m+'px':'auto',bottom:low?'auto':m+'px'});return}
 const cw=330*Z,g0=R0()*2+m,r=b.x+b.w+g0,l=b.x-cw-m*2,side=r+cw<W()||l>m,x=r+cw<W()?r:l>m?l:cl(b.x,m,W()-cw-m);let y=side?vy+Math.min(b.h,H()*.5)/2-h/2:vy+b.h+m*2;if(y+h>H()-m)y=side?H()-h-m:vy-h-m*2;css(card,{left:x+'px',right:'auto',width:cw+'px',top:cl(y,m,Math.max(m,H()-h-m))+'px',bottom:'auto'})}
async function show(s){
 let b=where(s);if(!inView(b))return false;const stuck=pinned(s);cam=stuck?null:b.y+Math.min(b.h,H()*.5)/2;if(stuck)hold=true;try{return await meet(s,b)}finally{hold=false}}
async function meet(s,b){
 // подходит с той стороны, где есть место, и смотрит на находку
 const aim=()=>{const b=where(s);if(!b)return null;return{x:b.w<150?cl(b.x+b.w/2,20,W()-20):near(b,g).x,y:b.y+Math.min(b.h,H()*.5)/2}},c=aim();await walk(c.x,c.y,SPOT()+Math.min(b.w,120)*.25,1,aim);
 b=where(s);if(!inView(b))return false;cur=s;O.say?.({t:'stop',id:s.id,title:s.title});s.ring=b;
 text(s);putCard(b);css(ring,{opacity:'1','border-color':s.bad?'#ff5a4d':'#ffd400'});await wait(.5);css(card,{opacity:'1',transform:'translateY(0)'});
 // баг вылезает на найденном месте
 const R=R0();bug={x:cl(b.x+b.w+R*.55,R+4,W()-R-4),y:Math.max(scrollY+R+4,b.y-R*.35),sc:0};try{bugEl.innerHTML='';const v=(O.bugs||[])[(s.bug??0)%(O.bugs||[1]).length];if(v)bugEl.innerHTML='<svg viewBox="0 0 100 100" width="100%" height="100%">'+v+'</svg>'}catch{/* сайт запрещает такую вставку: баг без рисунка */}
 css(bugEl,{opacity:'1'});await wait(cl((s.title+' '+(s.text||'')).length*.045,2.6,5.5));
 g.to.crouch=1;bug.aim=true;await wait(.7);side=Math.random()<.5?-1:1;g.to.lunge=1;g.to.mouth=1;const t0=T;await until(()=>{ext=cl((T-t0)/.09,0,1);return ext>=1},.5);await wait(.1);bug.drag=true;const t1=T;await until(()=>{const u=cl((T-t1)/.22,0,1);ext=1-u*u;bug.sc=1-u*.7;return u>=1},.6);
 ext=0;bug=null;css(bugEl,{opacity:'0'});g.to.lunge=0;g.to.crouch=0;g.to.mouth=0;const t2=T;g.full=Math.min(1,g.full+.25);await until(()=>{g.gulp=cl((T-t2)/.6,0,1);return g.gulp>=1},.9);g.gulp=-1;
 O.say?.({t:'eaten',id:s.id});if(s.fix){let ok=false;try{ok=s.fix()!==false}catch{}if(ok){css(ring,{'border-color':'#2ecc71'});if(O.after){card.firstChild.textContent=O.after;card.lastChild.textContent=s.how||''}await wait(s.how?2.4:1.4)}}
 css(card,{opacity:'0',transform:'translateY(10px)'});css(ring,{opacity:'0'});cur=null;const t3=T;await until(()=>{const u=cl((T-t3)/.75,0,1);lick=cl(Math.sin(Math.PI*u)*1.5,0,1);return u>=1},1);lick=0;await wait(.5);return true}
/** Следующая находка: ближайшая вниз по странице, а не в порядке списка. */
function pick(){let best=null,c=1e9;for(const s of list){if(seen.has(s))continue;const b=where(s);if(!inView(b))continue;const d=b.y-g.y,k=d<-H()*.6?Math.abs(d)*2.4+500:Math.abs(d);if(k<c){c=k;best=s}}return best}
async function life(){
 await wait(.5);await walk(W()*.42,g.y,40,.9);await wait(.5);let lane=1,idle=0;
 while(!dead){const s=pick();
  if(s){seen.add(s);const b=where(s);if(b&&Math.abs(b.y-g.y)>H()*2.2){cam=b.y;await wait(1.5);const left=b.x+b.w/2>W()/2;g.place(left?-150*g.sc:W()+150*g.sc,scrollY+H()*.3,left?0:Math.PI)}if(await show(s))idle=0;continue}
  if(O.ending&&(idle>1||g.y>=maxY()+H()*.55))break;
  // находок пока нет: спокойно идёт дальше и осматривается
  lane=-lane;idle++;cam=null;const y=Math.min(g.y+H()*.42,O.ending?maxY()+H()*.8:Math.min(maxY(),H()*.5)+H()*.6);if(!O.ending&&g.y>y-H()*.1){await walk(W()*(.5+lane*.24),y-H()*(.1+.35*Math.random()),50,.7);await wait(1);continue}if(g.y>maxY()+H()*.6){await walk(W()*(.5+lane*.24),g.y-H()*.2,50,.8);if(idle>3)break}else await walk(W()*(.5+lane*.27),y,50,.8);await wait(.7)}
 O.say?.({t:'end'});dead=true}
function step(dt){
 T+=dt;const w=g.want,s=g.snout(),K=g.sc;w.v=0;w.k=0;w.look=null;g.gazeA=null;g.pose.wig=g.pose.wig*.8;g.pup+=(.9-g.pup)*.08;
 if(goal){const q=goal.re?.();if(q){goal.x=q.x;goal.y=q.y}const dx=goal.x-g.x,dy=goal.y-g.y,a=g.ad(Math.atan2(dy,dx),g.h),d=hyp(goal.x-s.x,goal.y-s.y);g.gazeA=Math.atan2(goal.y-s.y,goal.x-s.x);w.look=Math.abs(a)<1.3?g.h+a:null;const far=cl(d/(H()*.5),1,2.3);w.v=(O.phone?290:Math.max(210,300/Z**.5))*goal.v*far*cl(d/(170*K),.45,1);w.k=g.steer(goal.x,goal.y);const m=46*K,hx=g.x+Math.cos(g.h)*120*K;if(hx<m||hx>W()-m)w.k=g.steer(W()/2,goal.y)}
 else if(cur){const b=where(cur)||cur.ring,p=bug||near(b,s),an=Math.atan2(p.y-g.y,p.x-g.x);w.look=an;g.gazeA=an;if(bug?.aim){g.pup+=(.05-g.pup)*.16;g.pose.wig+=(1-g.pose.wig)*.25}}
 g.pose.lick=lick;g.tick(dt);g.full=Math.max(0,g.full-dt*.05);
 // экран едет за ней мягко, как палец
 const want=hold?sy:cl((cam!=null?cam:g.y)-H()*(cur||cam!=null?.4:.46),0,maxY());if(Math.abs(scrollY-Math.round(sy))>3&&!own)sy=scrollY;const dy=(want-sy)*ease(1.7,dt);sy+=cl(dy,-H()*1.4*dt,H()*1.4*dt);own=1;scrollTo({top:sy,left:0,behavior:'instant'});own=0;
 for(let i=waits.length-1;i>=0;i--){const[t,r,f]=waits[i];if(T>=t||(f&&f())){waits.splice(i,1);r()}}}
function draw(){
 cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W(),H());cx.translate(0,-scrollY);const s=g.snout();let e=null;tip=null;
 if(ext>0&&bug){e={x:s.x+(bug.x-s.x)*ext,y:s.y+(bug.y-s.y)*ext};tip=e}
 g.draw(cx);if(e)g.tongue(cx,e,Math.sin(ext*Math.PI)*16*g.sc*side);else if(lick>.02){const y=g.eye(1);g.tongue(cx,{x:s.x+(y.x-s.x)*lick,y:s.y+(y.y-s.y)*lick},-34*g.sc*lick)}
 if(cur){const b=where(cur)||cur.ring,p=7;css(ring,{transform:`translate(${Math.max(3,b.x-p)}px,${b.y-scrollY-p}px)`,width:Math.min(W()-6-Math.max(0,b.x-p),b.w+2*p)+'px',height:Math.min(b.h+2*p,H()*.72)+'px'})}
 if(bug){bug.sc=bug.drag?bug.sc:Math.min(1,bug.sc+.09);const p=bug.drag&&tip?tip:bug,j=bug.drag?0:Math.sin(T*9)*4;css(bugEl,{transform:`translate(${p.x-R0()}px,${p.y-scrollY-R0()}px) rotate(${j}deg) scale(${bug.sc})`})}}
function frame(now){if(!on)return;raf=requestAnimationFrame(frame);let dt=Math.min(.1,(now-last)/1000)*speed;last=now;while(dt>0){step(Math.min(.034,dt));dt-=.034}draw()}
window.bugito={
 start(o){if(g)return;O=o||{};Z=O.zoom||1;bar=!!O.phone||Z>2;speed=O.speed||1;dress();g=makeGecko();sy=scrollY;const sc=O.scale||(O.phone?.36:Math.min(1.1,.4*Z));g.place(-90*sc*2,scrollY+H()*.5,0,sc);on=true;last=performance.now();raf=requestAnimationFrame(frame);life()},
 add(l){for(const s of l)if(!list.some(x=>x.id===s.id))list.push({...s})},
 pause(v){if(!g)return;if(v&&on){on=false;cancelAnimationFrame(raf)}else if(!v&&!on){on=true;last=performance.now();raf=requestAnimationFrame(frame)}},
 /** Во сколько раз быстрее идёт её время: шаг, паузы и подписи вместе. */
 speed(v){speed=v||1},
 /** Новых находок не будет: досмотреть те, что есть, и закончить. */
 finish(){O.ending=true},
 async end(ms){O.ending=true;const t=performance.now();while(!dead&&performance.now()-t<ms)await new Promise(r=>setTimeout(r,120))},
 get done(){return dead},get left(){return list.filter(s=>!seen.has(s)&&inView(where(s))).length},
 stop(){dead=true;on=false;cancelAnimationFrame(raf);host?.remove();g=null}};
})();
