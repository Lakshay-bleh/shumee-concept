import * as T from 'three'
import {PI,TAU,rad,clamp,lerp,ease,C,V,spring,wood,paint,metal,mesh,group,box,disc,arch,star,tri,heart,cog,shift,saw,turn,ball,rod,ringG,peg,lie,round,hollow,shade,proxy,word} from './kit.js'
import {TOYS} from './toys.js'
import * as S from './sound.js'
/* A station = one opening in the board, one latch, one toy.
   handles: {hit:[meshes], z, at():where the hand goes, grab(p), move(p), drop()}  p is in station space
   auto: how the latch is worked when a parent just taps the age */
const screw=(x,y)=>{const g=lie(peg(.055,.05,metal()));g.position.set(x,y,0);return g}
const knob=(r,c)=>{const g=group(lie(turn([[0,0],[r*.45,0],[r*.4,r*.5],[r*.8,r*.75],[r,r*1.2],[r*.85,r*1.65],[r*.45,r*1.9],[0,r*1.95]],paint(c),28)));return g}
/* a flap that swings, slams and bounces */
function swing(max,{shut=.5,open=8,snd=.12}={}){return{a:0,v:0,hold:null,latched:true,free:false,step(d){
  if(this.latched&&this.hold==null&&this.a==0&&!this.v)return 0
  if(this.hold!=null){const t=this.latched?Math.min(this.hold,.045):this.hold;this.v+=((t-this.a)*260-this.v*24)*d}
  else this.v+=((this.free&&!this.latched||this.a>shut?open:-open*1.6)-this.v*.9)*d
  this.a+=this.v*d
  if(this.a<0){this.a=0;if(this.v<-.5)S.clack(-this.v*snd,340);this.v=this.v<-.5?-this.v*.36:0}
  if(this.a>max){this.a=max;if(this.v>.6)S.clack(this.v*snd,260);this.v=this.v>.6?-this.v*.34:0}
  return Math.abs(this.v)+(this.a>0&&this.a<max?.2:0)}}}

function base(i,color,num,hole,hx,hy,z1){
  const g=group(),h=hollow(hole,color,z1?.z0??-.46,z1?.z1??-1.5);h.position.set(hx,hy,0);g.add(h)
  const n=word(num[0],num[3]||1.22,.2,paint(color));n.position.set(num[1],num[2],0);n.add(shade(num[0].length>1?1.5:.72,.8,0,.42,.014,.42));g.add(n);const nh=proxy(new T.BoxGeometry(1,1.1,.3),num[1],num[2]+.45,.1);g.add(nh)
  const toy=TOYS[i](),tg=group(toy.g),pop=spring(0,70,10);g.add(tg);tg.visible=false
  const th=proxy(new T.BoxGeometry(1.9,1.9,.9));tg.add(th)
  const s={i,g,hole,hx,hy,color,handles:[],toy,tg,th,nh,num:n,pop,yaw:spring(0,60,9),opened:false,from:V(hx,hy,-1),out:V(hx,hy,.75),sFrom:.62,sOut:1,look:[.34,.16],since:0,
    lock:0,can:()=>!s.opened&&s.lock<=0,solve(){if(s.can()){s.opened=true;s.since=0;s.onopen?.(s)}},
    place(){const k=s.pop.x;tg.visible=s.ajar();tg.position.lerpVectors(s.from,s.out,k);tg.scale.setScalar(lerp(s.sFrom,s.sOut,k));tg.rotation.y=s.yaw.x},
    step(d){s.since+=d;s.lock-=d;let m=s.mech(d)+s.pop.step(d)+s.yaw.step(d)+toy.step(d);s.place();return m},
    shut(){s.opened=false;s.lock=1.1;s.pop.t=0;s.yaw.t=0;s.close()}}
  return s}

/* 0–1: a sleeping face. Pull its nose. */
function door(){
  const W=1.8,H=2.3,X=.42,Y=-.02,sh=arch(W-.16,H-.16),s=base(0,C.sky,['0',-1.32,.55],sh,X,Y),hg=group(),w=swing(108*rad,{open:9});s.g.add(hg,shade(W,H,X+.03,Y-.06));hg.position.set(X-W/2,Y,.03)
  const p=saw(arch(W,H),.17,{face:paint(C.sky),b:.05,up:true});p.position.x=W/2;hg.add(p)
  const arc=(x,y,r,t,c,up,l=PI*.8)=>{const m=mesh(new T.TorusGeometry(r,t,10,24,l),paint(c));m.rotation.z=(up?0:PI)+(PI-l)/2;m.scale.z=.6;m.position.set(x+W/2,y,.17);hg.add(m)}
  arc(-.36,.36,.17,.035,C.ink,false);arc(.36,.36,.17,.035,C.ink,false);arc(0,-.28,.3,.04,C.ink,false,PI*.7)
  for(const x of[-.52,.52]){const c=saw(disc(.15),.04,{face:paint(C.pink),side:paint(C.pink),b:.015});c.position.set(x+W/2,-.08,.165);hg.add(c)}
  const k=knob(.2,C.red);k.position.set(W/2,.02,.16);hg.add(k)
  for(const y of[.45,-.75]){const h=rod(.06,.3,metal(),14);h.position.set(0,y,.1);hg.add(h)}
  const hit=proxy(new T.BoxGeometry(W,H,.5),W/2,0,.2);hg.add(hit);let g0=V();w.latched=false
  s.handles=[{hit:[hit],z:.4,at:()=>V(X,Y,.4),grab(p){g0.copy(p);s.a0=w.a},move(p){const dx=g0.x-p.x,m=Math.max(dx,Math.hypot(p.x-g0.x,p.y-g0.y)*.75*(dx<-.2&&s.a0>.6?-1:1)),r=W/2;w.hold=clamp(Math.acos(clamp(Math.cos(s.a0)-m/r,-1,1)),0,108*rad)},drop(){w.hold=null}}]
  s.auto=[[0,V(X,Y),V(X-1.4,Y),.55]];s.nudge=()=>{w.v=1.5}
  s.mech=d=>{const m=w.step(d);hg.rotation.y=-w.a;if(w.a>1.25)s.solve();return m};s.ajar=()=>w.a>.03;s.close=()=>{w.hold=null;w.v=-9;w.a=Math.min(w.a,.48)}
  s.look=[.36,.14];s.mid=[-.1,0];return s}

/* 1–2: roll the beads over the hump, the bridge drops */
function beads(){
  const W=2.2,H=1.25,X=.42,Y=-.88,s=base(1,C.leaf,['1',-1.3,-1.42],box(W-.14,H-.14,.2),X,Y),y=x=>.28+1.18*(1-(x/1.68)**2),pts=Array.from({length:61},(_,i)=>{const x=-1.68+i*3.36/60;return V(x,y(x),.42)}),L=[0];for(let i=1;i<61;i++)L[i]=L[i-1]+pts[i].distanceTo(pts[i-1]);const len=L[60]
  const at=q=>{q=clamp(q,0,len);let i=1;while(i<60&&L[i]<q)i++;const k=(q-L[i-1])/(L[i]-L[i-1]);return[lerp(pts[i-1].x,pts[i].x,k),lerp(pts[i-1].y,pts[i].y,k),(pts[i].y-pts[i-1].y)/(L[i]-L[i-1])]},near=p=>{let b=0,m=9;pts.forEach((q,i)=>{const e=Math.hypot(q.x-p.x,(q.y-p.y)*.6);if(e<m){m=e;b=i}});return L[b]}
  const wire=mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),60,.045,10),metal());s.g.add(wire)
  for(const e of[0,60]){const f=lie(peg(.17,.5,paint(C.ink)));f.position.set(pts[e].x,pts[e].y,0);s.g.add(f,shade(.36,.36,pts[e].x,pts[e].y-.03))}
  const r=.3,cs=[C.red,C.sun,C.sky],B=cs.map((c,i)=>{const o=ball(r,paint(c));o.scale.y=.94;s.g.add(o);const hit=proxy(new T.SphereGeometry(.42,10,8));o.add(hit);return{o,hit,s:.2+r+i*r*2,v:0,hold:null}})
  const fl=group(),w=swing(94*rad,{open:16,snd:.1});w.free=true;fl.position.set(X,Y-H/2,.02);const pn=saw(box(W,H,.22),.15,{face:paint(C.leaf),b:.045});pn.position.y=H/2;fl.add(pn);const hr=saw(heart(.22),.07,{face:paint(C.milk),side:paint(C.milk),b:.025});hr.position.set(0,H/2,.145);fl.add(hr);s.g.add(fl,shade(W,H,X+.03,Y-.06))
  const place=()=>B.forEach(b=>{const[x,yy,t]=at(b.s);b.o.position.set(x,yy,.42);b.o.rotation.z=Math.atan(t)-b.s*1.2});place()
  s.handles=B.map((b,i)=>({hit:[b.hit],z:.42,at:()=>V(b.o.position.x,b.o.position.y,.42),grab(p){b.off=b.s-near(p);b.hold=b.s},move(p){b.hold=near(p)+b.off*.3},drop(){b.hold=null}}))
  s.auto=[[0,()=>V(at(B[0].s)[0],at(B[0].s)[1]),V(1.1,1.2),.7,V(0,1.6)]];s.nudge=()=>{B[2].v=1.6}
  s.mech=d=>{let m=0;for(const b of B){const[,,sl]=at(b.s);if(b.hold!=null)b.v+=((b.hold-b.s)*240-b.v*24)*d;else{b.v-=sl*9*d;b.v*=1-1.1*d}b.s+=b.v*d}
    for(let n=0;n<4;n++){for(let i=0;i<2;i++){const a=B[i],b=B[i+1],o=r*2-(b.s-a.s);if(o>0){const rel=a.v-b.v,ha=a.hold!=null,hb=b.hold!=null;a.s-=ha?0:hb?o:o/2;b.s+=hb?0:ha?o:o/2;if(rel>0){if(rel>.25)S.clack(rel*.16,760);const t=(a.v+b.v)/2;a.v=ha?a.v:t-rel*.2;b.v=hb?b.v:t+rel*.2}}}
      const lo=.14+r,hi=len-.14-r;for(const b of B){if(b.s<lo){b.s=lo;if(b.v<-.4)S.clack(-b.v*.15,520);b.v=b.v<-.4?-b.v*.3:0}if(b.s>hi){b.s=hi;if(b.v>.4)S.clack(b.v*.15,520);b.v=b.v>.4?-b.v*.3:0}}}
    B.forEach(b=>{if(b.hold==null&&Math.abs(b.v)<.03&&(b.s<1.9||b.s>len-1.9))b.v*=.8;m+=Math.abs(b.v)>.02?Math.abs(b.v):0});place()
    if(s.can()&&B[0].s>len/2+.06&&B.every(b=>b.hold==null||b.s>len/2+.2)){w.latched=false;s.solve()}
    m+=w.step(d);fl.rotation.x=w.a;return m}
  s.ajar=()=>w.a>.04;s.close=()=>{w.latched=true;w.free=false;w.a=Math.min(w.a,.45);w.v=-7;setTimeout(()=>w.free=true,500);B.forEach((b,i)=>{b.v=-8+i*.5;b.hold=null})}
  s.from.set(X,Y,-1);s.out.set(X,Y+.17,.8);s.sFrom=.6;s.sOut=.95;s.look=[.3,.26];s.mid=[0,-.1];return s}

/* 2–3: slide the bolt, both doors fly open */
function bolt(){
  const W=2.2,H=2,X=.12,Y=-.32,s=base(2,C.sun,['2',-1.5,.72],box(W-.14,H-.14,.16),X,Y),D=[-1,1].map(q=>{const g=group();g.position.set(X+q*W/2,Y,.02);const p=saw(box(W/2-.015,H,.12),.15,{face:paint(C.sun),b:.045,up:true});p.position.x=-q*W/4;g.add(p);s.g.add(g);g.w=swing(100*rad,{open:11,snd:.09});g.w.free=true;g.q=q
    const o=saw(box(.62,.5,.1),.05,{face:paint(C.milk),side:paint(C.milk),b:.018});o.position.set(-q*W/4,.6,.145);g.add(o);const o2=o.clone();o2.position.y=-.6;g.add(o2)
    for(const y of[.62,-.62]){const h=rod(.06,.28,metal(),14);h.position.set(0,y,.09);g.add(h)}return g});s.g.add(shade(W,H,X+.03,Y-.06))
  const eye=(x)=>{const m=saw(box(.15,.46,.06),.36,{face:paint(C.ink),b:.04});m.position.set(x,0,.13);return m};D[0].add(eye(W/2-.86),eye(W/2-.24));D[1].add(eye(-W/2+.32))
  const b=group(),bar=rod(.095,1.3,wood('#f3dcc0'));bar.rotation.z=PI/2;const k=knob(.17,C.red);k.position.set(-.27,0,.06);b.add(bar,k);for(const q of[-1,1]){const e=ball(.12,paint(C.red),18);e.position.x=q*.65;b.add(e)}D[0].add(b);b.position.set(W/2-.06,0,.34)
  const hit=proxy(new T.BoxGeometry(1.75,.75,.6));b.add(hit);const x=spring(0,300,26);let hold=null,g0=0;x.k=0;const SL=.6
  s.handles=[{hit:[hit],z:.45,at:()=>V(X-.3-x.x,Y,.45),grab(p){g0=p.x+x.x;hold=x.x},move(p){hold=clamp(g0-p.x,-.05,SL+.05)},drop(){hold=null}}]
  s.auto=[[0,V(X-.3,Y),V(X-1.3,Y),.5]];s.nudge=()=>{x.v=1.1;D.forEach(d=>d.w.v=1)}
  s.mech=d=>{let m=0;if(hold!=null){x.v+=((hold-x.x)*320-x.v*26)*d;m=.1}else x.v*=1-5*d;x.x+=x.v*d;if(x.x<0){x.x=0;if(x.v<-.4)S.clack(-x.v*.2,900);x.v*=-.3}if(x.x>SL){x.x=SL;if(x.v>.4)S.clack(x.v*.25,900);x.v*=-.3}m+=Math.abs(x.v)>.02?1:0;b.position.x=W/2-.06-x.x
    if(s.can()&&x.x>SL*.8){D.forEach(g=>g.w.latched=false);D[0].w.v=3.4;D[1].w.v=4.4;s.solve()}
    D.forEach(g=>{m+=g.w.step(d);g.rotation.y=g.q*g.w.a});return m}
  s.ajar=()=>D[0].w.a>.05;s.close=()=>{D.forEach((g,i)=>{g.w.latched=true;g.w.a=Math.min(g.w.a,.4);g.w.v=-6-i;g.w.free=false;g.w.hold=null;setTimeout(()=>g.w.free=true,500)});hold=null;x.v=-3;setTimeout(()=>x.v=-4,260)}
  s.out.set(X,Y+.1,.7);s.look=[-.02,.2];s.mid=[0,-.1];return s}

/* 3–4: turn the gears, the shutter unwinds */
function gears(){
  const m=.1,X=.74,Y=-.3,R=.93,N=[14,24,9],s=base(3,C.pink,['3',-.66,.86],disc(R),X,Y,{z0:-.74,z1:-1.6}),G=[],P=[[-1.2,-.1],[X,Y],[0,0]]
  const a01=Math.atan2(Y+.1,X+1.2),d01=(N[0]+N[1])*m/2+.012;P[0]=[X-Math.cos(a01)*d01,Y-Math.sin(a01)*d01];const a02=-104*rad,d02=(N[0]+N[2])*m/2+.012;P[2]=[P[0][0]+Math.cos(a02)*d02,P[0][1]+Math.sin(a02)*d02]
  const ph=[0,a01+PI+PI/N[1]+a01*N[0]/N[1],a02+PI+PI/N[2]+a02*N[0]/N[2]]
  ;[C.red,C.ink,C.sun].forEach((c,i)=>{const g=group(saw(cog(N[i],m,i==1?R-.05:0),i==1?.22:.24,{face:paint(c),b:.03,seg:24}));g.position.set(...P[i],i==1?.02:.03);s.g.add(g);G.push(g);const q=N[i]*m+.1;s.g.add(shade(q,q,P[i][0]+.03,P[i][1]-.06));if(i!=1)g.add(lie(peg(.12,.32,metal())))})
  for(let i=0;i<12;i++){const a=i*TAU/12,p=lie(peg(.045,.245,paint(C.milk)));p.position.set(Math.cos(a)*1.02,Math.sin(a)*1.02,0);G[1].add(p)}
  const k=knob(.17,C.sun);k.position.set(.42,0,.22);G[0].add(k);const sp=group();for(let i=1;i<4;i++){const p=lie(peg(.085,.25,paint('#a92812')));p.position.set(Math.cos(i*PI/2)*.42,Math.sin(i*PI/2)*.42,0);sp.add(p)}G[0].add(sp)
  const bl=new T.Shape(),Q=1.2,at=(a,r)=>[Math.cos(a*rad)*r-Q,Math.sin(a*rad)*r];bl.moveTo(0,-.02);bl.lineTo(-Q-.07,-.05);bl.lineTo(...at(74,Q));bl.quadraticCurveTo(...at(38,1.62),0,-.02)
  const BL=Array.from({length:6},(_,i)=>{const o=group(),q=group(saw(bl,.03,{face:wood(i%2?'#fff':'#e2b07c'),side:wood('#b87f4c'),b:.008,seg:8}));o.rotation.z=i*PI/3;q.position.set(Q,0,-.54-i*.032);o.add(q);o.q=q;const w=group(o);w.position.set(X,Y,0);s.g.add(w);return o})
  const nub=lie(peg(.1,.08,paint(C.red)));nub.position.set(X,Y,-.52);s.g.add(nub)
  const hit=proxy(new T.CylinderGeometry(.92,.92,.5,20).rotateX(PI/2),0,0,.2),hit2=proxy(new T.RingGeometry(.9,1.35,24),0,0,.25);G[0].add(hit);G[1].add(hit2);let a=0,v=0,hold=null,last=0,tk=0;const END=5.6
  const mk=(j,f)=>({hit:[j?hit2:hit],z:.4,at:()=>V(P[j][0]+Math.cos(j?0:a)*(j?1.15:.42),P[j][1]+Math.sin(j?0:a)*(j?1.15:.42),.4),grab(p){last=Math.atan2(p.y-P[j][1],p.x-P[j][0]);hold=a},move(p){const n=Math.atan2(p.y-P[j][1],p.x-P[j][0]);let q=n-last;q-=Math.round(q/TAU)*TAU;last=n;hold=clamp(hold+q*f,-END-.1,END+.1)},drop(){hold=null}})
  s.handles=[mk(0,1),mk(1,-N[1]/N[0])];s.spin=[P[0],1.05]
  s.auto=()=>{const a0=a,q=a>.3?1:-1,n=END+.3-q*a0;return[[0,null,null,.35+n*.13,null,t=>V(P[0][0]+Math.cos(a0+q*t*n)*.42,P[0][1]+Math.sin(a0+q*t*n)*.42)]]};s.nudge=()=>{v=2.6};let back=false
  s.mech=d=>{if(hold!=null)v+=((hold-a)*220-v*26)*d;else if(back){v+=(-Math.sign(a)*9-v)*d*14;if(Math.abs(a)<.25)back=false}else{v*=1-1.3*d;if(!s.opened&&Math.abs(a)<1.6)v-=(a*14+v*3)*d}a+=v*d;if(Math.abs(a)>END){a=Math.sign(a)*END;if(Math.abs(v)>1)S.clack(Math.abs(v)*.07,300);v*=-.25}
    const n=Math.floor(a*N[0]/TAU);if(n!=tk){tk=n;S.clack(clamp(Math.abs(v)*.07,.08,.35),980)}
    G[0].rotation.z=a;G[1].rotation.z=ph[1]-a*N[0]/N[1];G[2].rotation.z=ph[2]-a*N[0]/N[2]
    const u=ease(clamp(Math.abs(a)/END));BL.forEach(o=>o.q.rotation.z=-u*63*rad);nub.visible=u<.02;s.u=u;if(Math.abs(a)>END*.95)s.solve();return Math.abs(v)>.02?Math.abs(v):hold!=null?.1:0}
  s.ajar=()=>s.u>.03;s.close=()=>{hold=null;back=true}
  s.from.set(X,Y,-1.15);s.sFrom=.5;s.out.set(X,Y,.75);s.look=[.3,.16];s.mid=[0,-.1];return s}

/* 4–5: two shapes, two holes. Then it lifts. */
function fits(){
  const W=2,H=2,X=.62,Y=-.12,s=base(4,C.red,['4',-1.36,.72],box(W-.16,H-.16,.16),X,Y),hg=group(),w=swing(116*rad,{open:10});w.free=true;hg.position.set(X,Y+H/2,.02)
  const pan=box(W,H,.16),so=[[-.42,.4,star(.42)],[.4,-.42,tri(.44)]];so.forEach(([x,y,q])=>pan.holes.push(shift(q,x,y)));const p=saw(pan,.18,{face:paint(C.red),b:.04});p.position.y=-H/2;hg.add(p);const bk=saw(box(W-.1,H-.1,.14),.04,{face:paint('#7c1c0d'),b:.01});bk.position.set(0,-H/2,-.015);hg.add(bk);for(const x of[-.6,.6]){const h=rod(.06,.34,metal(),14);h.rotation.z=PI/2;h.position.set(x,0,.12);hg.add(h)}
  s.g.add(hg,shade(W,H,X+.03,Y-.06))
  const home=[[-1.36,.02],[-1.36,-1.12]],Pc=[star(.385,1),tri(.4)].map((q,i)=>{const o=group(saw(q,.3,{face:paint(i?C.sky:C.sun),b:.05}));const pg=lie(peg(.1,.16,paint(C.milk)));pg.position.z=.28;o.add(pg);const hit=proxy(new T.CylinderGeometry(.6,.6,.7,16).rotateX(PI/2),0,0,.2);o.add(hit);const sd=shade(.8,.8,0,0,.014,.42);s.g.add(o,sd)
    return{o,hit,sd,x:spring(home[i][0],220,22),y:spring(home[i][1],220,22),z:spring(.0,200,20),tx:0,ty:0,in:false,held:false,goal:[X+so[i][0],Y+so[i][1]],home:home[i]}})
  s.handles=Pc.map((q,i)=>({hit:[q.hit],z:.6,off:()=>q.in,at:()=>V(q.x.x,q.y.x,.5),grab(p){q.held=true;q.gx=q.x.x-p.x;q.gy=q.y.x-p.y;q.z.t=.5;S.clack(.2,800)},move(p){q.x.t=p.x+q.gx;q.y.t=p.y+q.gy},drop(){q.held=false;const n=Math.hypot(q.x.t-q.goal[0],q.y.t-q.goal[1])<.52;[q.x.t,q.y.t]=n?q.goal:q.home;q.z.t=n?.04:0;q.go=n}}))
  s.auto=[0,1].map(i=>[i,V(...home[i]),V(...Pc[i].goal),.5]);s.nudge=()=>{Pc[0].z.v=2.4;Pc[1].z.v=1.8};let set=0
  s.mech=d=>{let m=0;for(const q of Pc){if(!q.in){m+=q.x.step(d)+q.y.step(d);if(!q.held&&Math.abs(q.x.x-q.x.t)+Math.abs(q.y.x-q.y.t)>.3)q.z.x=Math.max(q.z.x,.24);m+=q.z.step(d);if(q.z.x<(q.go?.04:0)){q.z.x=q.go?.04:0;q.z.v=Math.abs(q.z.v)*.3}
        const kx=clamp(q.y.v*-.035,-.45,.45),ky=clamp(q.x.v*.035,-.45,.45);q.o.position.set(q.x.x,q.y.x,q.z.x);q.o.rotation.set(kx,ky,q.held?-.1:0)
        q.sd.position.set(q.x.x+q.z.x*.3,q.y.x-q.z.x*.4,.014);q.sd.scale.setScalar(1+q.z.x*.4);q.sd.visible=!q.go
        if(q.go&&!q.held&&Math.abs(q.x.x-q.goal[0])+Math.abs(q.y.x-q.goal[1])<.025&&q.z.x<.08){q.in=true;S.thud(.5);hg.attach(q.o);q.o.rotation.set(0,0,0);q.o.position.set(q.goal[0]-X,q.goal[1]-(Y+H/2),.03);set=.18}}}
    if(s.can()&&Pc.every(q=>q.in)&&(set-=d)<0){w.latched=false;w.v=3;s.solve()}else if(set>0)m+=.1
    m+=w.step(d);hg.rotation.x=-w.a;return m}
  s.ajar=()=>w.a>.04;s.close=()=>{w.latched=true;w.free=false;w.a=Math.min(w.a,.45);w.v=-7;setTimeout(()=>w.free=true,500);setTimeout(()=>{if(s.opened)return;Pc.forEach((q,i)=>{if(!q.in)return;s.g.attach(q.o);q.in=q.go=false;q.x.set(q.goal[0]);q.y.set(q.goal[1]);q.z.set(.05);q.z.v=3;q.x.t=q.home[0];q.y.t=q.home[1];q.z.t=0})},260)}
  s.out.set(X,Y-.22,.72);s.look=[-.3,.06];s.mid=[0,0];return s}

/* 5–6: pull the cord, the slats roll up */
function cord(){
  const W=1.8,H=2.2,X=-.12,Y=-.14,n=8,sh=H/n,s=base(5,C.leaf,['5',-1.5,.62],box(W,H,.2),X,Y,{z0:-.72,z1:-1.7}),SL=Array.from({length:n+1},(_,i)=>{const o=saw(box(W+.2,sh-.02,.05),.09,{face:paint(i%2?C.milk:C.leaf),b:.03});o.position.set(X,0,-.64);s.g.add(o);return o})
  const fr=(()=>{const q=box(W+.26,H+.26,.3);q.holes.push(shift(box(W-.02,H-.02,.2),0,0));const o=saw(q,.12,{face:paint(C.leaf),b:.035});o.position.set(X,Y,0);return o})();s.g.add(fr,shade(W+.26,H+.26,X+.03,Y-.05))
  const px=1.42,py=1.22,pu=group(lie(peg(.27,.3,paint(C.sun))),lie(peg(.13,.36,paint(C.red))));for(let i=0;i<4;i++){const q=lie(peg(.04,.315,paint(C.ink)));q.position.set(Math.cos(i*PI/2)*.19,Math.sin(i*PI/2)*.19,0);pu.add(q)}pu.position.set(px,py,.02);s.g.add(pu,shade(.55,.55,px+.03,py-.05))
  const rope=new T.MeshStandardMaterial({color:'#f6e7c8',roughness:.95}),r1=mesh(new T.CylinderGeometry(.035,.035,1,10).translate(0,-.5,0),rope),r2=mesh(new T.CylinderGeometry(.035,.035,1,10),rope),hd=group(ringG(.21,.065,paint(C.red))),bd=ball(.11,paint(C.sky),18);bd.position.y=.27;hd.add(bd);s.g.add(r1,r2,hd)
  const ex=X+W/2+.1;r2.position.set((ex+px)/2,py+.24,.2);r2.scale.y=px-ex;r2.rotation.z=PI/2;const ey=lie(peg(.09,.28,metal()));ey.position.set(ex,py+.24,0);s.g.add(ey)
  const hit=proxy(new T.BoxGeometry(.95,1.1,.7),0,0,.1);hd.add(hit);const y=spring(0,90,11),sw=spring(0,50,3);let u=0,uv=0,held=false,g0=0,deep=0,tk=0,falling=false
  s.handles=[{hit:[hit],z:.25,at:()=>V(px+.2,.02+y.x,.25),grab(p){held=true;g0=p.y-y.x;y.k=300;y.c=28;deep=y.x},move(p){y.t=clamp(p.y-g0,-1.45,.1);sw.t=clamp((p.x-px-.2)*.4,-.25,.25)},drop(){held=false;y.t=0;y.k=90;y.c=9;sw.t=0}}]
  s.auto=[[0,V(px,0),V(px,-1.5),.42],[0,V(px,0),V(px,-1.5),.42]];s.nudge=()=>{y.v=-3;sw.v=.8}
  s.mech=d=>{let m=y.step(d)+sw.step(d);if(!s.opened&&held&&y.x<deep){u+=(deep-y.x)/2.35}deep=y.x;if(s.opened)u+=(1.12-u)*Math.min(1,d*7),m+=Math.abs(1.12-u)>.004?.3:0;if(falling){uv+=14*d;u-=uv*d;m+=1;if(u<=0){u=0;S.clack(.5,300);uv*=-.3;if(Math.abs(uv)<.4)falling=false,uv=0}}
    if(s.can()&&u>=.97)s.solve();const k=Math.floor(u*n);if(k!=tk){tk=k;S.clack(.35,720)}
    hd.position.set(px+.27+Math.sin(sw.x)*(1.2-y.x),.0+y.x,.2);hd.rotation.z=sw.x;const top=py-.02;r1.position.set(px+.27,top,.2);r1.scale.y=Math.max(.1,top-(hd.position.y+.33));r1.rotation.z=Math.atan2(hd.position.x-px-.27,top-hd.position.y);pu.rotation.z=y.x*3.4
    SL.forEach((o,i)=>{const yy=Y-H/2+sh*(i+.5)+u*H;o.position.y=yy;o.visible=yy<Y+H/2+sh*.7});return m}
  s.ajar=()=>u>.02;s.close=()=>{falling=true;uv=0;u=Math.min(u,1)};s.from.set(X,Y,-1.25);s.sFrom=.5;s.out.set(X,Y,.8);s.look=[-.34,.2];s.mid=[0,0];return s}

/* 6+: line up three the same, the drawer slides out */
function match(){
  const W=2.4,H=1.2,X=.3,Y=-.98,s=base(6,C.ink,['6+',-1.22,.66,1.08],box(W-.12,H-.12,.14),X,Y),A=.37,dw=.62,dy=.62,xs=[-.02,.68,1.38],slot=box(2.16,.84,.12);s.slot=[slot,xs[1],dy]
  const sl=hollow(slot,C.ink,-.46,-.62);sl.position.set(xs[1],dy,0);s.g.add(sl);const fq=box(2.36,1.04,.2);fq.holes.push(shift(box(2.12,.8,.12),0,0));const fr=saw(fq,.09,{face:paint(C.ink),b:.03});fr.position.set(xs[1],dy,0);s.g.add(fr,shade(2.36,1.04,xs[1]+.03,dy-.05))
  const hex=round(Array.from({length:6},(_,i)=>[Math.cos((i+.5)*PI/3)*A/Math.cos(PI/6),Math.sin((i+.5)*PI/3)*A/Math.cos(PI/6)]),.05),sy=[()=>[disc(.17),C.red],()=>[star(.215),C.sun],()=>[tri(.215),C.sky]]
  const D=xs.map((x,i)=>{const g=group(),b=saw(hex,dw,{face:wood('#e9c59b'),side:paint(C.milk),b:.03});b.rotation.y=PI/2;b.position.x=-dw/2;g.add(b);for(let k=0;k<6;k++){const[q,c]=sy[k%3](),f=group(),o=saw(q,.05,{face:paint(c),side:paint(c),b:.015});o.position.z=A-.012;f.add(o);f.rotation.x=k*PI/3;g.add(f)}g.position.set(x,dy,-.13);s.g.add(g);const hit=proxy(new T.BoxGeometry(.7,1.2,.8));hit.position.set(x,dy,.1);s.g.add(hit);return{g,hit,a:[0,-2,-4][i]*PI/3-(i?0:0),v:0,hold:null,a0:0}})
  D[1].a=-PI/3;D[2].a=-2*PI/3
  const dr=group(),fp=saw(box(W,H,.18),.16,{face:paint(C.ink),b:.045});dr.add(fp);const kb=knob(.17,C.sun);kb.position.z=.15;dr.add(kb);const wd=wood('#f0d2ae'),wall=(w,h,d,x,y,z)=>{const o=saw(box(w,h,.02),d,{face:wd,side:wd,b:.01});o.position.set(x,y,z);dr.add(o)};wall(W-.2,.06,1.3,0,-H/2+.12,-1.3);wall(.06,H-.35,1.3,-W/2+.13,-.05,-1.3);wall(.06,H-.35,1.3,W/2-.13,-.05,-1.3);dr.position.set(X,Y,.01);s.g.add(dr,shade(W,H,X+.03,Y-.06));const z=spring(0,42,8)
  const sym=q=>((-Math.round(q.a/(PI/3)))%3+3)%3
  s.handles=D.map(q=>({hit:[q.hit],z:.25,at:()=>V(q.g.position.x,dy,.25),grab(p){q.goal=null;q.a0=q.a+p.y/A;q.hold=q.a},move(p){q.hold=q.a0-p.y/A},drop(){q.hold=null}}))
  s.auto=()=>[1,2].map(i=>{let n=Math.round(D[i].a/(PI/3))-Math.round(D[0].a/(PI/3));n=((n%3)+3)%3;const q=(n==1?1:n==2?-1:0)*(PI/3)*A;return[i,V(xs[i],dy-q/2),V(xs[i],dy+q/2-(Math.round(D[i].a/(PI/3))*PI/3-D[i].a)*A),q?.36:.05]});s.nudge=()=>{D[1].v=2.2}
  s.mech=d=>{let m=z.step(d),still=true;for(const q of D){if(q.hold!=null)q.v+=((q.hold-q.a)*320-q.v*28)*d;else{const t=q.goal??Math.round((q.a+q.v*.05)/(PI/3))*PI/3;if(q.goal!=null&&Math.abs(q.a-t)<.05)q.goal=null;q.v+=((t-q.a)*150-q.v*11)*d}const n=Math.round(q.a/(PI/3));if(n!=q.n){if(q.n!=null)S.clack(.4,1050);q.n=n}q.a+=q.v*d;q.g.rotation.x=q.a;m+=Math.abs(q.v)>.02?Math.abs(q.v):0;if(q.hold!=null||Math.abs(q.v)>.25||Math.abs(q.a-n*PI/3)>.06)still=false}
    if(s.can()&&still&&sym(D[0])==sym(D[1])&&sym(D[1])==sym(D[2])){z.t=1.15;S.thud(.5);s.solve()}
    if(z.x<0){z.x=0;if(z.v<-.5)S.thud(.4);z.v=Math.abs(z.v)*.2}dr.position.z=.01+z.x;s.from.z=-.72+z.x;return m}
  s.sym=()=>D.map(sym);s.ajar=()=>z.x>.05;s.close=()=>{z.t=0;[1,2].forEach(i=>D[i].goal=(Math.round(D[i].a/(PI/3))-i)*PI/3)}
  s.from.set(X,Y+.1,-.7);s.sFrom=.5;s.out.set(X,Y+.7,2);s.look=[.3,.24];s.mid=[0,-.05];return s}
export const STATIONS=[door,beads,bolt,gears,fits,cord,match]
