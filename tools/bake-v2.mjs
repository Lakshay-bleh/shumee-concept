/* runs the two avalanches once, for wide and tall screens, and writes them down. node tools/bake-v2.mjs [path to rapier3d-compat]
   each file: deflated int16, change from the frame before: x y z (1/800 unit), qx qy qz (1/32000, w kept positive) */
import {deflateRawSync} from 'node:zlib'
import {writeFileSync} from 'node:fs'
import {ROW,DEPTH,BALL,HEAP,LOAD,BOX,FPS} from '../src-v2/layout.js'
const R=(await import(process.argv[2]||'../.tmp/rap/node_modules/@dimforge/rapier3d-compat/dist/rapier.mjs')).default;await R.init()
const hs=i=>{const v=Math.sin(i*91.7+4.1)*43758.5453;return v-Math.floor(v)},C=R.ColliderDesc
const shape=(k,s)=>{const c=(...a)=>C.roundCuboid(...a.map(v=>v*s-.02),.02);if(k[0]=='L')return[c(.5,.5,DEPTH/2+.03)];switch(k){case'cube':return[c(.5,.5,.5)];case'half':return[c(.5,.25,.5)];case'plank':return[c(1.5,.25,.5)];case'pil':return[C.cylinder(s,.5*s)];case'drum':return[C.cylinder(.5*s,.5*s)];case'ball':return[C.ball(.62*s)];case'ring':return[C.cylinder(.19*s,s)]
  case'engine':return[c(2.55,.55,.98).setTranslation(0,.55*s,0),c(.98,1.2,.93).setTranslation(-1.42*s,1.95*s,0),c(1.3,.75,.75).setTranslation(1*s,1.85*s,0)]
  case'arch':return[c(.24,.5,.5).setTranslation(-.76*s,0,0),c(.24,.5,.5).setTranslation(.76*s,0,0),c(1,.23,.5).setTranslation(0,.27*s,0)]
  case'tri':{const p=[];for(const z of[-.5,.5])p.push(-1,-.5,z,1,-.5,z,0,.5,z);return[C.convexHull(new Float32Array(p.map(v=>v*s)))]}}}
const quat=(a,b,c)=>{const[x,y,z]=[a,b,c].map(v=>v/2),q=[Math.sin(x)*Math.cos(y)*Math.cos(z)+Math.cos(x)*Math.sin(y)*Math.sin(z),Math.cos(x)*Math.sin(y)*Math.cos(z)-Math.sin(x)*Math.cos(y)*Math.sin(z),Math.cos(x)*Math.cos(y)*Math.sin(z)+Math.sin(x)*Math.sin(y)*Math.cos(z),Math.cos(x)*Math.cos(y)*Math.cos(z)-Math.sin(x)*Math.sin(y)*Math.sin(z)];return{x:q[0],y:q[1],z:q[2],w:q[3]}}
function world(){const w=new R.World({x:0,y:-26,z:0});w.timestep=1/240;w.integrationParameters.numSolverIterations=8;const fix=(hx,hy,hz,x,y,z)=>w.createCollider(C.cuboid(hx,hy,hz).setTranslation(x,y,z).setFriction(.7));return{w,fix,add(k,s,p,q,fr=.55){const b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(...p).setRotation(q).setCcdEnabled(true));shape(k,s).forEach(c=>w.createCollider(c.setFriction(fr).setRestitution(.22),b));return b}}}
function save(name,F,n){const a=new Int16Array(F.length*n*6),prev=new Int32Array(n*6);let o=0;for(const f of F)for(let i=0;i<n;i++){const[p,q]=f[i],s=q.w<0?-1:1,v=[p.x*800,p.y*800,p.z*800,q.x*s*32000,q.y*s*32000,q.z*s*32000].map(x=>Math.max(-32700,Math.min(32700,Math.round(x))));for(let c=0;c<6;c++){const k=v[c]-prev[i*6+c];a[o+c]=k;prev[i*6+c]=v[c]}o+=6}
  /* planes compress better than rows */
  const b=new Int16Array(a.length),N=a.length/6;for(let i=0;i<N;i++)for(let c=0;c<6;c++)b[c*N+i]=a[i*6+c];const z=deflateRawSync(Buffer.from(b.buffer),{level:9});writeFileSync(new URL('../src-v2/data/'+name+'.bin',import.meta.url),z);console.log(name,F.length,'frames',n,'bodies',(z.length/1024).toFixed(1)+'KB')}
const snap=B=>B.map(b=>[b.translation(),b.rotation()]).map(([p,q])=>[{x:p.x,y:p.y,z:p.z},{...q}])
/* 1: the ball comes in, the row goes, the crate is tipped out */
function tip(t,sd){const W=t?4.62:17.8,{w,fix,add}=world(),B=[],r=BALL(t);fix(60,1,60,0,-1,0)
  for(const[c,x,y,s,bw,bh]of ROW(t)){const b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,y,0).setCcdEnabled(true));w.createCollider(C.roundCuboid(bw*s/2-.02,bh*s/2-.02,(DEPTH/2+.03)*s-.02,.02).setFriction(.5).setRestitution(.15),b);B.push(b)}
  const ball=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(-W/2-r-(t?1.2:3),r,t?.35:.25).setLinvel(t?11:24,0,0).setAngvel({x:0,y:0,z:-(t?11:24)/r}).setCcdEnabled(true));w.createCollider(C.ball(r).setFriction(.5).setRestitution(.3).setDensity(t?4:3.5),ball);B.push(ball)
  const H=HEAP(t),born=[],wide=W/2-(t?.55:1);H.forEach(([k,c,s],i)=>{const y=60+i*4,b=add(k,s,[(hs(i)*2-1)*wide,y,-.4+(hs(i+50)-.5)*(t?1.0:2)],quat(hs(i+9)*6,hs(i+19)*6,hs(i+29)*6));b.setEnabled(false);B.push(b);born.push((t?1.05:1.6)+i*(t?.034:.03)+(i>40?.1:0))})
  let walls=false;const F=[];for(let k=0;k<=240*5.6;k++){const T=k/240;if(k%(240/FPS)==0)F.push(snap(B).map(([p,q],i)=>i>=6&&T<born[i-6]?[{x:0,y:30,z:0},{x:0,y:0,z:0,w:1}]:[p,q]))
    /* a little help down the row, so the last one goes last */
    const kick=(at,i,lv,av)=>{const j=n=>1+(hs(sd*13+i*5+n)-.5)*1.1;lv=lv.map((v,n)=>v*j(n));av=av.map((v,n)=>v*j(n+3)+(hs(sd*7+i*3+n)-.5)*3);if(k==Math.round(240*at)){B[i].setLinvel({x:lv[0],y:lv[1],z:lv[2]},true);B[i].setAngvel({x:av[0],y:av[1],z:av[2]},true)}}
    if(!t){kick(.27,0,[1.5,13,3],[1.2,1.5,-7.5]);kick(.45,1,[1.5,12,-1],[-1.5,-1,-8]);kick(.60,2,[1,14,2.5],[2.2,.9,-7]);kick(.76,3,[0,12,.8],[1.5,-1.6,-7.5]);kick(1.18,4,[-2.6,9,2],[1.2,.8,6.5])}
    else{kick(.24,4,[7,1.5,1],[0,1.5,-1]);kick(.3,2,[-1.5,4,1.5],[2,.5,4]);kick(.33,3,[2,2.5,1],[1,-1,-3.5]);kick(.36,0,[-2,6,2.5],[2.6,1,4]);kick(.4,1,[1.5,8,2.6],[3,-1,-6])}
    if(!walls&&T>(t?.7:1.45)){walls=true;const e=t?.25:.5;fix(.5,40,20,-W/2-.5-e,0,0);fix(.5,40,20,W/2+.5+e,0,0);fix(40,40,.5,0,0,t?-2.2:-3.3);fix(40,40,.5,0,0,t?1.9:3.0)}
    H.forEach((_,i)=>{if(!B[i+6].isEnabled()&&T>=born[i]){const b=B[i+6],p=b.translation();b.setEnabled(true);b.setTranslation({x:p.x,y:t?12:13.5,z:p.z},true);b.setLinvel({x:(hs(i+70)-.5)*4,y:-14,z:0},true);b.setAngvel({x:(hs(i+3)-.5)*9,y:(hs(i+4)-.5)*9,z:(hs(i+5)-.5)*9},true)}});w.step()}
  /* how many letters no longer stand the right way up, and are they all still in the picture */
  let sc=0;const up=[];B.slice(0,5).forEach(b=>{const q=b.rotation(),p=b.translation(),y=1-2*(q.x*q.x+q.z*q.z),f=1-2*(q.x*q.x+q.y*q.y);up.push(y.toFixed(1)+'/'+f.toFixed(1));sc+=Math.min(1,1.25-Math.abs(y))*(f>.35?1.6:.6)+(y<-.5&&f>.5?1:0)-(Math.abs(p.x)>W/2-(t?.5:1)?1.6:0)});if(Math.abs(B[5].translation().x)>W/2)sc-=.6;return{F,n:B.length,sc,up,top:Math.max(...B.slice(6).map(b=>b.translation().y))}}
for(const t of[0,1]){let best=null,bs=0;for(let sd=1;sd<=(+process.env.TRIES||40);sd++){const r=tip(t,sd);if(!best||r.sc>best.sc){best=r;bs=sd}}save('heap'+t,best.F,best.n);console.log('  run',bs,'score',best.sc.toFixed(2),'letters up/front',best.up.join(' '),'top',best.top.toFixed(1))}
/* 2: everything back in the box */
for(const t of[0,1]){const[bw,bh,bd]=BOX(t),{w,fix,add}=world(),B=[],L=LOAD(t),born=[],e=.42*(t?.62:1);fix(60,1,60,0,-1,0);fix(bw/2,.18,bd/2,0,.18,0);for(const s of[-1,1]){fix(e/2,bh/2+20,bd/2,s*(bw/2-e/2),bh/2+20,0);fix(bw/2,bh/2+20,e/2,0,bh/2+20,s*(bd/2-e/2))}
  L.forEach(([k,c,s],i)=>{const big=k=='engine'?.25:.62,b=add(k,s,[(hs(i+2)*2-1)*(bw/2-1.1*s-e)*big,60+i*5,(hs(i+52)*2-1)*(bd/2-1*s-e)*.5],k=='engine'?quat(0,.12,-.25):quat(hs(i+9)*6,hs(i+19)*6,hs(i+29)*6),.35);b.setEnabled(false);B.push(b);born.push(.05+i*.085)})
  const F=[];for(let k=0;k<=240*4.6;k++){const T=k/240;if(k%(240/FPS)==0)F.push(snap(B).map(([p,q],i)=>T<born[i]?[{x:0,y:30,z:0},{x:0,y:0,z:0,w:1}]:[p,q]));L.forEach((_,i)=>{const b=B[i];if(!b.isEnabled()&&T>=born[i]){const p=b.translation();b.setEnabled(true);b.setTranslation({x:p.x,y:bh+(t?9:9),z:p.z},true);b.setLinvel({x:0,y:-12,z:0},true)}});w.step()}
  save('load'+t,F,B.length);console.log('  rim',bh,'tops',B.map((b,i)=>[L[i][0],+b.translation().y.toFixed(2)]).sort((a,b)=>b[1]-a[1]).slice(0,6).join(' | '))}
