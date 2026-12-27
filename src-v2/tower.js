/* the only scene with live physics: a tower for the visitor to be rude to */
import {World,Body,Box,Sphere,Cylinder,Vec3,Quaternion as CQ,Plane,PointToPointConstraint,Material,ContactMaterial,SAPBroadphase,ConvexPolyhedron} from 'cannon-es'
import * as T from 'three'
import {clamp,ease,hs} from './geo.js'
export const AGES=['0–1','1–2','2–3','3–4','4–5','5–6','6+']
const LINES=['Wasn’t me.','It was leaning.','Gravity did that.','Nobody saw.','You’re worse than them.','Again?'],BACK=['There. Tidy.','One more go.','Last time. Really.','Again.']
export function tower(add,tall,M,C,wood,snd){
  const S=tall?.70:1.0,w=new World({gravity:new Vec3(0,-22,0),allowSleep:true});w.broadphase=new SAPBroadphase(w);w.solver.iterations=16;const mt=new Material,cm=new ContactMaterial(mt,mt,{friction:.45,restitution:.12,contactEquationStiffness:3e7,contactEquationRelaxation:3});w.addContactMaterial(cm);w.defaultContactMaterial=cm
  const pl=(x,y,z,rx,ry)=>{const b=new Body({mass:0,material:mt,shape:new Plane});b.position.set(x,y,z);b.quaternion.setFromEuler(rx,ry,0);w.addBody(b)};pl(0,0,0,-Math.PI/2,0);const X=tall?2.9:8.6;pl(-X,0,0,0,Math.PI/2);pl(X,0,0,0,-Math.PI/2);pl(0,0,-6,0,0);pl(0,0,tall?4.2:5,0,Math.PI)
  const L=[],mk=(kind,x,y,z=0,o={})=>{const HF={cube:[.5,.5,.5],half:[.5,.25,.5],plank:[1.5,.25,.5],arch:[1,.5,.5],age:[.85,.5,.5]}[kind],b=new Body({mass:1,material:mt,allowSleep:true,sleepSpeedLimit:.25,sleepTimeLimit:.3,linearDamping:.02,angularDamping:.06});let q
    if(kind=='pil'||kind=='drum'){const hh=kind=='pil'?2:1;b.addShape(new Cylinder(.5*S,.5*S,hh*S,14));q=M.mesh(M.KIND[kind](),wood(o.c||C.pyel,{seed:x*3+y,on:o.c?1:0,grain:'y',scale:1.5}))}
    else if(kind=='arch'){b.addShape(new Box(new Vec3(.24*S,.5*S,.5*S)),new Vec3(-.76*S,0,0));b.addShape(new Box(new Vec3(.24*S,.5*S,.5*S)),new Vec3(.76*S,0,0));b.addShape(new Box(new Vec3(S,.23*S,.5*S)),new Vec3(0,.27*S,0));q=M.mesh(M.KIND.arch(),wood(o.c||C.pyel,{seed:x+y*2,on:o.c?1:0,scale:1.5}))}
    else if(kind=='tri'){const p=[[-1,-.5],[1,-.5],[0,.5]],v=[];for(const z of[.5,-.5])for(const[a,c]of p)v.push(new Vec3(a*S,c*S,z*S));b.addShape(new ConvexPolyhedron({vertices:v,faces:[[0,1,2],[5,4,3],[0,3,4,1],[1,4,5,2],[2,5,3,0]]}));q=M.mesh(M.KIND.tri(),wood(o.c||C.pyel,{seed:x+y*2,on:o.c?1:0,scale:1.5}))}
    else{b.addShape(new Box(new Vec3(...HF.map(v=>v*S))));q=kind=='age'?M.letterBlock(AGES[o.age],o.age%2?C.pyel:C.pred,o.age%2?C.pred:C.pcrm,{w:1.7,h:1,d:1,cap:.62,k:o.age,thick:.035}):M.mesh(M.KIND[kind](),wood(o.c||C.pyel,{box:HF,seed:x*2+y,on:o.c?1:0,scale:1.5}))}
    b.mass=o.m||1;b.updateMassProperties();b.position.set(x*S,y*S,z*S);w.addBody(b);q.scale.setScalar(S);add(q);const e={b,q,h:[x*S,y*S,z*S],half:HF||(kind=='tri'?[1,.5,.5]:[.5,kind=='pil'?1:.5,.5]),age:o.age,ry:o.ry||0};b.quaternion.setFromEuler(0,e.ry,0);e.hq=b.quaternion.clone();b.addEventListener('collide',v=>{const k=Math.abs(v.contact.getImpactVelocityAlongNormal());if(k>1.6&&on)snd.play(k>9?'thud':k>4?'knock':'tick')});b.sleep();L.push(e);return e}
  /* two pillars a side, planks across, the ages up the middle */
  const g=.003;mk('age',0,.5,0,{age:0});mk('age',0,1.5+g,0,{age:1,ry:.05});mk('pil',-2.35,1);mk('pil',2.35,1);mk('plank',-1.52,2.25+g*2);mk('plank',1.52,2.25+g*2)
  mk('age',0,3+g*3,0,{age:2,ry:-.06});mk('age',0,4+g*4,0,{age:3,ry:.04});mk('arch',-1.98,3+g*3,0,{c:C.pcrm});mk('arch',1.98,3+g*3,0,{c:C.pcrm});mk('drum',-1.98,4+g*4,0);mk('drum',1.98,4+g*4,0);mk('plank',-1.42,4.75+g*5);mk('plank',1.42,4.75+g*5);mk('tri',-2.0,5.5+g*6,0,{c:C.pred});mk('tri',2.0,5.5+g*6,0,{c:C.pred})
  mk('age',0,5.5+g*6,0,{age:4,ry:-.05});mk('age',0,6.5+g*7,0,{age:5,ry:.07});mk('age',0,7.5+g*8,0,{age:6,ry:-.04})
  if(!tall)for(const d of[-1,1]){mk('pil',d*4.15,1);mk('pil',d*5.75,1);mk('plank',d*4.95,2.25+g*2,0,{c:d<0?C.pcrm:0});mk('arch',d*4.95,3+g*3);mk('tri',d*4.95,4+g*4,0,{c:C.pred})}
  const R=.66*S,bb=new Body({mass:3.2,material:mt,shape:new Sphere(R),linearDamping:.05,angularDamping:.1}),bq=add(M.mesh(M.ballGeo(1),wood(C.pred,{seed:5,wear:1.2})));bq.scale.setScalar(R);let ball=false
  const hand=new Body({mass:0,type:Body.STATIC,collisionFilterGroup:0,collisionFilterMask:0});w.addBody(hand);let con=null,held=null,hp=new T.Plane,on=false,down=0,backs=0,fell=false,touched=false,re=null
  const o={line:'Your turn.'},ro=new T.Vector3,rd=new T.Vector3,q0=new T.Quaternion,v0=new T.Vector3,v1=new T.Vector3
  o.pick=ray=>{let best=null,bt=1e9;for(const e of L){q0.copy(e.b.quaternion).invert();ro.copy(ray.ray.origin).sub(e.b.position).applyQuaternion(q0);rd.copy(ray.ray.direction).applyQuaternion(q0);let a=-1e9,b=1e9;for(const[i,k]of[[0,'x'],[1,'y'],[2,'z']]){const h=e.half[i]*S+.06;let t0=(-h-ro[k])/rd[k],t1=(h-ro[k])/rd[k];if(t0>t1)[t0,t1]=[t1,t0];a=Math.max(a,t0);b=Math.min(b,t1)}if(a<b&&a>0&&a<bt){bt=a;best={e,age:e.age,p:ray.ray.at(a,new T.Vector3)}}}return best}
  const wake=()=>{touched=true;L.forEach(e=>e.b.wakeUp())}
  o.hold=p=>{if(re)return;wake();held=p;const b=p.e.b;hand.position.copy(p.p);hp.set(v0.set(0,0,1),-p.p.z);const l=b.quaternion.inverse().vmult(new Vec3(p.p.x-b.position.x,p.p.y-b.position.y,p.p.z-b.position.z));con=new PointToPointConstraint(b,l,hand,new Vec3(0,0,0),60);w.addConstraint(con);b.angularDamping=.7}
  o.drag=ray=>{if(!con)return;if(ray.ray.intersectPlane(hp,v1)){v1.y=Math.max(.3*S,v1.y);v1.x=clamp(v1.x,-X+.5,X-.5);o.to=v1.clone()}}
  o.drop=()=>{if(con){w.removeConstraint(con);held.e.b.angularDamping=.06;const v=held.e.b.velocity,l=v.length();if(l>26)v.scale(26/l,v);con=held=null;o.to=null}}
  o.poke=(p,ray)=>{if(re)return;wake();const d=ray.ray.direction;p.e.b.applyImpulse(new Vec3(d.x*2,1.2,d.z*4.5),new Vec3(p.p.x-p.e.b.position.x,p.p.y-p.e.b.position.y,p.p.z-p.e.b.position.z))}
  let aim=0;o.fire=ray=>{if(re)return;wake();if(!ball){w.addBody(bb);ball=true}bb.wakeUp();const n=aim++;let tx,ty;if(ray){const t=(-ray.ray.origin.z)/ray.ray.direction.z;ray.ray.at(t,v1);tx=v1.x;ty=Math.max(.6*S,v1.y)}else{tx=(hs(n+2)-.5)*1.2*S;ty=(3.6+hs(n+5)*2)*S}const x0=tx*.4+(tall?1:3.2)*(n%2?-1:1),z0=tall?4:4.8,y0=1.6*S,v=tall?24:30,t=Math.hypot(tx-x0,z0)/v;bb.position.set(x0,y0,z0);bb.velocity.set((tx-x0)/t,(ty-y0)/t+11*t,-z0/t);bb.angularVelocity.set(-20,0,0);snd.play('whip')}
  o.knock=()=>{if(re)return;wake();const d=down%2?-1:1;L.forEach(e=>{if(e.b.position.y>1.8*S){const k=e.b.position.y/S;e.b.velocity.x+=d*(1.5+k*.75)*S;e.b.angularVelocity.z-=d*(.5+hs(k)*1.5);e.b.velocity.z+=(hs(k*3)-.35)*2.5*S}else e.b.velocity.x-=d*1.2*S});snd.play('crash')}
  o.hop=i=>{if(re||!on)return;const e=L.find(e=>e.age==i);if(!e)return;const top=!L.some(f=>f!=e&&Math.abs(f.b.position.x-e.b.position.x)<S&&f.b.position.y>e.b.position.y+.4*S);e.nudge=1;if(top&&touched){e.b.wakeUp();e.b.velocity.y=5*Math.sqrt(S)}snd.play('tick')}
  o.reset=(say)=>{o.drop();if(ball){w.removeBody(bb);ball=false}if(!touched&&say)return;re={t:0,f:L.map(e=>[new T.Vector3().copy(e.b.position),new T.Quaternion().copy(e.b.quaternion)])};if(!say)re.t=9;else{o.line=BACK[backs++%BACK.length];snd.play('whip')}fell=false}
  o.state=()=>({down,fell,line:o.line,ys:L.filter(e=>e.age!=null).map(e=>+e.b.position.y.toFixed(1)),ball})
  /* true while something is still moving */
  o.step=(dt,vis,t)=>{if(!vis){if(on){on=false;if(touched){o.reset();settle(9)}o.line='Your turn.';touched=false}return false}on=true;let busy=false
    if(re){re.t+=dt;busy=true;settle(re.t)}
    else if(touched){if(con&&o.to){hand.position.x+=(o.to.x-hand.position.x)*Math.min(1,dt*18);hand.position.y+=(o.to.y-hand.position.y)*Math.min(1,dt*18)}w.step(1/90,dt,4);busy=L.some(e=>e.b.sleepState!=Body.SLEEPING)
      if(!fell){const n=L.filter(e=>e.b.position.y<e.h[1]-.7*S).length;if(n>5){fell=true;o.line=LINES[down++%LINES.length]}else if(con&&down==0)o.line='Careful.'}}
    for(const e of L){e.q.visible=true;e.q.position.copy(e.b.position);e.q.quaternion.copy(e.b.quaternion);if(e.nudge){e.nudge=Math.max(0,e.nudge-dt*2.4);e.q.position.z+=Math.sin(e.nudge*Math.PI)*.55*S;busy=true}
      const d=t<.10&&!touched?1-Math.min(1,t/.10-e.h[1]*.03+.12):0;if(d>0)e.q.position.y+=d*d*14}
    bq.visible=ball;if(ball){bq.position.copy(bb.position);bq.quaternion.copy(bb.quaternion);if(bb.sleepState!=Body.SLEEPING&&bb.velocity.length()>.1)busy=true}return busy}
  const settle=t=>{let done=true;L.forEach((e,i)=>{const a=re.f[i],k=ease(clamp((t-e.h[1]/S*.07)/.45));if(k<1)done=false;v0.copy(a[0]).lerp(v1.set(...e.h),k);v0.y+=Math.sin(k*Math.PI)*1.2*S;v0.z+=Math.sin(k*Math.PI)*(1.5+hs(i))*S;e.b.position.copy(v0);q0.copy(a[1]).slerp(new T.Quaternion().copy(e.hq),k);e.b.quaternion.copy(q0);e.b.velocity.setZero();e.b.angularVelocity.setZero()});if(done){re=null;touched=false;L.forEach(e=>{e.b.interpolatedPosition.copy(e.b.position);e.b.sleep()});if(t<8)snd.play('knock')}}
  return o}
