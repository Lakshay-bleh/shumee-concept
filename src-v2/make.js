/* the toys. Every one is an original drawing, built the way a workshop would build it */
import * as T from 'three'
import {clamp,lerp,PI,hs,curve,skin,join,wid,textW,glyD,flatText,saw,letterSaw,rrD,turn,block,place,bare,both,polyD,segD} from './geo.js'
import {C,wood,stuff} from './wood.js'
import {tex} from './tex.js'
export const mesh=(g,m,cast=true)=>{const q=new T.Mesh(g,m);q.castShadow=cast;q.receiveShadow=true;q.frustumCulled=false;return q}
export const group=(...a)=>{const g=new T.Group;a.forEach(q=>g.add(q));return g}
const K={},once=(k,f)=>K[k]??=f()
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)

/* ---------- letter blocks: a beech block, both faces painted, a raised frame and a raised letter ---------- */
export function relief(txt,w=1,h=1,o={}){const{fr=.055,ins=.05,cap=.56,r=.05,thick=.03,res=100}=o;return once('rel'+txt+w+h+JSON.stringify(o),()=>{const tw=textW(txt,.04),k=Math.min(cap*(txt=='.'?1:h),(w-2*ins-2*fr-.10)/tw),x0=txt=='.'?w/2-ins-fr-.16-tw*k:-tw*k/2,y0=txt=='.'?-h/2+ins+fr+.13:-k/2
  const f=(x,y)=>{const d=rrD(x,y,w/2-ins,h/2-ins,r),a=o.frame===0?-9:Math.min(d,fr-d);let l=-9,a0=x0;if(d>0)for(const c of txt){if(c!=' '&&x>a0-.1&&x<a0+wid(c)*k+.1)l=Math.max(l,glyD(c,(x-a0)/k,(y-y0)/k)*k);a0+=(wid(c)+.04)*k}return Math.max(a,l)}
  return saw(-w/2,w/2,-h/2,h/2,f,thick,{res,round:.007,one:1})})}
export function letterBlock(txt,paint,ink,o={}){const{w=1,h=1,d=.52,seed=hs(txt.charCodeAt(0)+(o.k||0))*9,wear=1}=o,g=new T.Group,b=block(w,h,d,.03,3)
  g.add(mesh(b,wood(paint,{box:b.half,faces:[0,0,1],seed,wear,scale:o.scale||1.5})))
  const m=wood(ink,{seed:seed+.37,wear:wear*1.15,scale:o.scale||1.5}),r=relief(txt,w,h,o);for(const s of[0,1]){const q=mesh(r,m);q.position.z=(s?-1:1)*(d/2-.004);q.rotation.y=s*PI;g.add(q)}
  g.half=b.half;return g}
/* ---------- the plain pieces ---------- */
export const cyl=(r,h,seg=56,p=[1,1])=>turn([[0,-h/2,p[1]],[r,-h/2,p[1]],[r,h/2,p[0]],[0,h/2,p[1]]],seg,{bevel:.03})
export const ballGeo=(r=1,s=64)=>{const g=join([new T.SphereGeometry(r,s,s/2)]),e=g.attributes.ex;for(let i=0;i<e.count;i++)e.setXYZW(i,.6,0,0,0);return g}
/* turned ring for the stacker: flat faces, eased shoulders, two grooves cut on the lathe, hole left bare */
export const ringGeo=(R,r0,h)=>{const y=h/2,e=.10*Math.min(1,h*2),g=(r,d)=>[[r-.028,y,1,.004],[r,y-d,1,.004],[r+.028,y,1,.004]],m=lerp(r0,R,.42),n=lerp(r0,R,.80);return turn([[r0,-y,0,.03],[R,-y,1,e],[R,y,1,e],...g(n,.03).reverse(),...g(m,.03).reverse(),[r0+.09,y,1,.01],[r0+.05,y-.012,0,.01],[r0,y,0,.03]],128,{loop:1,run:.09,runs:10})}
export const brass=()=>once('brass',()=>new T.MeshStandardMaterial({color:'#c9973f',metalness:1,roughness:.27})),steel=()=>once('steel',()=>new T.MeshStandardMaterial({color:'#cfd3d6',metalness:1,roughness:.25}))
/* round-head slotted screw, facing +y */
export const screwGeo=()=>once('screw',()=>{const g=new T.LatheGeometry([[0,.52],[.3,.47],[.62,.32],[.88,.12],[1,0],[1,-.12]].reverse().map(p=>new T.Vector2(...p)),40),s=new T.BoxGeometry(1.8,.5,.2);return{g,s}})
export function screw(r,m=brass(),turnBy=.5){const q=screwGeo(),g=group(mesh(q.g,m,false),mesh(q.s,once('slot',()=>new T.MeshStandardMaterial({color:'#2a1c08',roughness:.8})),false));g.children[1].scale.set(.92,.30,.8);g.children[1].position.y=.375;g.scale.setScalar(r);g.rotation.y=turnBy;return g}
/* screw eye: a ring on a threaded shank, pointing +x */
export function eye(r=.12){const m=brass(),g=group(mesh(once('eyeR',()=>new T.TorusGeometry(1,.24,14,40,PI*1.86)),m),mesh(once('eyeS',()=>new T.CylinderGeometry(.24,.24,1.4,14).rotateZ(PI/2)),m),mesh(once('eyeC',()=>new T.CylinderGeometry(.55,.55,.16,24).rotateZ(PI/2)),m));g.children[0].rotation.set(PI/2,0,0);g.children[0].position.x=2.1;g.children[1].position.x=.5;g.children[2].position.x=.1;g.scale.setScalar(r);return g}
/* turned wheel: painted tyre, bare hub, brass screw. axis z */
export function wheel(r,t,paint,seed=1){const g=new T.Group,o=turn([[0,t/2+.03,0],[r*.34,t/2+.03,0,.03],[r*.37,t/2-.02,0,.01],[r*.44,t/2-.02,1,.01],[r*.47,t/2,1,.01],[r,t/2,1,.05],[r,-t/2,1,.05],[0,-t/2,0]].reverse(),72,{run:.06}),m=mesh(o,wood(paint,{seed,grain:'x',scale:1.6}));m.rotation.x=PI/2;g.add(m);const s=screw(r*.17,brass(),seed);s.rotation.set(PI/2,0,0);s.children.forEach(c=>c.rotation.y=seed);s.position.z=t/2+.03;g.add(s);return g}
/* ---------- stacking peg ---------- */
export function peg(R,h,r){const g=new T.Group;g.add(mesh(turn([[0,0,0],[R,0,1],[R,.42,1,.12],[0,.42,1]],128,{run:.1}),wood(C.pyel,{seed:4,on:0,scale:.8})));const d=mesh(turn([[r,0,0],[r,h,0,.10],[0,h,0]],48,{run:.4}),wood(C.pyel,{seed:7,on:0,grain:'y',scale:1}));d.position.y=.42;g.add(d);return g}
/* ---------- the little engine ---------- */
export function engine(){const g=new T.Group,s=.95,add=(m,x,y,z,rx=0,ry=0,rz=0)=>{m.position.set(x,y,z);m.rotation.set(rx,ry,rz);g.add(m);return m},B=(w,h,d,o,c=C.pred)=>{const b=block(w,h,d,.035);return mesh(b,wood(c,{box:b.half,scale:s,...o}))}
  add(B(5.1,.34,1.5,{on:0,seed:1}),0,.92,0)
  const bo=turn([[0,-1.35,0],[.74,-1.35,0,.05],[.74,-1.0,0,.012],[.70,-1.0,0,.01],[.70,-.93,1,.01],[.74,-.93,1,.012],[.74,.62,1,.012],[.70,.62,1,.01],[.70,.69,0,.01],[.74,.69,0,.012],[.74,1.35,0,.07],[0,1.35,0]],96,{run:.1});add(mesh(bo,wood(C.pred,{grain:'y',seed:2.2,scale:s})),.95,1.86,0,0,0,-PI/2)
  add(mesh(turn([[.24,0,1],[.24,.12,1],[.19,.2,1],[.19,.78,1,.02],[.34,.98,1,.03],[.34,1.10,1,.04],[.22,1.10,0,.02],[.20,.9,0]],56),wood(C.pyel,{grain:'y',seed:3.1,scale:1.4})),1.78,2.52,0)
  add(mesh(turn([[.27,0,0],[.27,.16,0],[.24,.34,0,.1],[0,.44,0]],48),wood(C.pyel,{grain:'y',on:0,seed:5.3,scale:1.4})),.72,2.52,0)
  {const c=saw(-.78,.78,0,1.95,(x,y)=>Math.min(rrD(x,y-.95,.72,.93,.05),-rrD(x,y-1.28,.36,.34,.09)),1.46,{res:44});add(mesh(c,wood(C.pyel,{seed:6.4,scale:s})),-1.42,1.06,0)}
  add(B(1.98,.2,1.86,{seed:8,faces:[1,1,1]}),-1.42,3.06,0,0,0,0)
  g.wheels=[];for(const z of[1,-1])for(const[x,r]of[[1.55,.52],[.35,.52],[-1.35,.74]]){const w=wheel(r,.3,C.pred,x+z*2+4);w.position.set(x,r,z*.93);if(z<0)w.rotation.y=PI;w.r=r;const h=group(w);g.add(h);g.wheels.push(w)}
  const f=screw(.13);add(f,2.32,1.86,0,0,0,-PI/2);const e=eye(.11);add(e,2.55,.92,0);const e2=eye(.11);add(e2,-2.55,.92,0,0,PI,0);g.len=5.1;return g}
/* a letter sawn from a thick board, standing in a slot, on four wheels. feet at y=0, one unit = letter height */
export function cart(c,paint,seed=0){const w=wid(c),bw=Math.max(.62,w+.02),g=new T.Group,in_=new T.Group;g.add(in_);const l=mesh(letterSaw(c,.30),wood(paint,{seed:seed+1.3,scale:2.3,wear:.9}));l.position.set(-w/2,.24,0);in_.add(l)
  const b=block(bw,.14,.50,.018),p=mesh(b,wood(paint,{box:b.half,on:0,seed:seed+4,scale:2.3}));p.position.y=.18;in_.add(p);in_.wheels=[];for(const z of[1,-1])for(const x of[1,-1]){const q=wheel(.13,.08,C.pred,seed+x+z*2);q.position.set(x*(bw/2-.14),.13,z*.295);if(z<0)q.rotation.y=PI;q.r=.13;in_.add(q);in_.wheels.push(q)}
  for(const x of[1,-1]){const e=eye(.028);e.position.set(x*bw/2,.18,0);if(x<0)e.rotation.y=PI;in_.add(e)}g.body=in_;g.w=bw;return g}
/* ---------- cotton string: a tube along a list of points, two plies twisted together ---------- */
export function string(n,r,color='#f3ead6'){const sg=9,g=new T.BufferGeometry,p=new Float32Array(n*(sg+1)*3),nn=new Float32Array(p.length),e=new Float32Array(n*(sg+1)*4),ix=[];for(let i=0;i<n-1;i++)for(let j=0;j<sg;j++){const a=i*(sg+1)+j,b=a+1,c=a+sg+1,d=c+1;ix.push(a,b,c,b,d,c)}
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(nn,3));g.setAttribute('ex',new T.BufferAttribute(e,4));g.setIndex(ix)
  const m=mesh(g,stuff(color,'felt','float tw=vEx.z*1.6+vEx.w*2.;float q=abs(fract(tw)-.5)*2.;diffuseColor.rgb*=mix(.62,1.3,smoothstep(.0,.5,q));bmp=sqrt(max(0.,q))*.008*'+r.toFixed(3)+'/.1;float fi=sin((vEx.z*9.-vEx.w*7.)*6.283);diffuseColor.rgb*=.95+.07*fi;',{s:2,k:.4,roughness:.9}))
  const A=V(),B=V(),N=V(),S=V();m.set=P=>{let len=0;for(let i=0;i<n;i++){const f=i/(n-1)*(P.length-1),k=Math.min(P.length-2,Math.floor(f)),t=f-k,a=P[k],b=P[k+1],x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t),z=lerp(a[2],b[2],t);A.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();S.crossVectors(A,B.set(0,0,1));if(S.lengthSq()<.01)S.set(0,1,0);S.normalize();N.crossVectors(S,A);if(i){const o=(i-1)*(sg+1)*3;len+=Math.hypot(x-m.lx,y-m.ly,z-m.lz)}m.lx=x;m.ly=y;m.lz=z
      for(let j=0;j<=sg;j++){const h=j/sg*2*PI,c=Math.cos(h),s=Math.sin(h),q=i*(sg+1)+j;const X=S.x*c+N.x*s,Y=S.y*c+N.y*s,Z=S.z*c+N.z*s;nn[q*3]=X;nn[q*3+1]=Y;nn[q*3+2]=Z;p[q*3]=x+X*r;p[q*3+1]=y+Y*r;p[q*3+2]=z+Z*r;e[q*4+2]=len/r/5;e[q*4+3]=j/sg}}
    for(const k of['position','normal','ex'])g.attributes[k].needsUpdate=true};return m}
/* ---------- xylophone ---------- */
export function bar(w,h,paint,seed){const g=new T.Group,b=block(w,h,.42,.045,3);g.add(mesh(b,wood(paint,{box:b.half,faces:[0,0,1],seed,scale:.8,wear:1.25})));for(const s of[-1,1]){const f=mesh(turn([[0,0,0],[.21,0,0],[.21,.07,0,.02],[0,.07,0]],36),stuff('#e9e2d2','felt','',{s:1.5}),false);f.position.set(s*(w/2-.62),0,.21);f.rotation.x=PI/2;g.add(f);const k=screw(.15,steel(),seed*3+s);k.position.set(s*(w/2-.62),0,.29);k.rotation.set(PI/2,0,0);g.add(k)}return g}
/* a word painted flat on wood: it wears with the board under it */
export function painted(txt,color,o={}){const f=flatText(txt,o.gap??.06),w=f.w,g=join([f]),e=g.attributes.ex;g.translate(-w/2,-.5,0);for(let i=0;i<e.count;i++)e.setXYZW(i,.35,0,0,0);const m=mesh(g,wood(color,{scale:o.scale||1.5,seed:o.seed||1,wear:o.wear??1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),false);m.w=w;return m}
/* flat type lying on the ground or standing in the air: no light on it */
export function plain(txt,color,o={}){const g=flatText(txt,o.gap??.05),m=new T.Mesh(g,new T.MeshBasicMaterial({color,toneMapped:false}));g.translate(-g.w/2,0,0);m.w=g.w;m.frustumCulled=false;return m}
/* beater: ash stick, turned head, along +y with the head at the origin */
export function mallet(paint=C.pyel){const g=new T.Group;g.add(mesh(turn([[0,-.70,1],...Array.from({length:15},(_,i)=>{const a=-1.35+i/14*2.5;return[Math.cos(a)*.72,Math.sin(a)*.71,1]}),[.27,.655,0,.01],[.17,.70,0,.03]],80,{run:.05,bevel:.0001}),wood(paint,{grain:'y',seed:3.3,scale:1.1,wear:1.2})));const s=mesh(turn([[.17,.7,0],[.15,1.2,0],[.13,6,0],[.19,11.5,0,.1],[.15,12,0,.08],[0,12.05,0]],36,{run:.6}),wood(paint,{on:0,grain:'y',seed:8.8,scale:.9}));g.add(s);return g}
/* ---------- wax crayon, tip at the origin, body up +y ---------- */
export function crayon(color){const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d');x.fillStyle='#f3e6cc';x.fillRect(0,0,1024,1024);x.fillStyle=color;for(const y of[56,900])x.fillRect(0,y,1024,70);
  x.textAlign='center';x.textBaseline='middle';for(const cx of[256,768]){x.save();x.translate(cx,512);x.rotate(PI/2);x.font='250px Alfa';x.fillText('RED',-120,-44);x.font='62px Alfa';x.fillText('ON PAPER ONLY',-114,128);x.restore()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=T.RepeatWrapping
  const g=new T.Group,wax=stuff(color,'wax','rgh=-.10+.2*c.x;float bl=fb(vLP.xy*2.+vLP.z*3.);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.6+vec3(.16,.10,.09),smoothstep(.56,.8,bl)*.4);',{s:.55,k:.7,roughness:.5})
  g.add(mesh(turn([[0,0,0],[.20,.02,0,.06],[.50,1.28,0,.04],[.72,1.34,0,.05],[.72,9.9,0,.06],[0,9.9,0]],80,{run:.2}),wax))
  const w=mesh(turn([[.722,1.95,0,.004],[.752,1.95,0,.008],[.752,9.35,0,.008],[.722,9.35,0,.004]],96,{run:.5,runs:16}),stuff('#fff','paper','vec2 q=vec2(vEx.z,1.-(vLP.y-1.95)/7.4);vec3 L=texture2D(tL,q).rgb;float wr=fb(vec2(vEx.z*30.,vLP.y*3.))*.7+fb(vec2(vEx.z*7.,vLP.y*11.))*.3;L=mix(L,L*1.25+.06,smoothstep(.60,.72,wr)*.55);float sc=smoothstep(.05,.0,min(q.y,1.-q.y)*7.4);L=mix(L,vec3(.97,.94,.88),sc*.8*step(.35,fb(vec2(vEx.z*40.,q.y*30.))));float sm=smoothstep(.004,.0,abs(q.x-.5));L*=1.-.35*sm;diffuseColor.rgb=L*(.8+.4*c.y);bmp=wr*.012;',{s:.7,k:.5,roughness:.86,lib:'uniform sampler2D tL;',u:{tL:{value:t}}}));g.add(w);return g}
/* ---------- a bare foot, seen only as the thing that blocks the light. toes up +y, centre at the arch ---------- */
export function foot(){const cap=(x,y,a,b,c,d,r0,r1)=>{const ex=c-a,ey=d-b,t=clamp(((x-a)*ex+(y-b)*ey)/(ex*ex+ey*ey));return lerp(r0,r1,t)-Math.hypot(x-a-ex*t,y-b-ey*t)},su=(a,b,k)=>{const h=clamp(.5+.5*(a-b)/k);return lerp(b,a,h)+k*h*(1-h)}
  const f=(x,y)=>{let d=su(cap(x,y,.0,-1.28,.05,-.8,.45,.40),cap(x,y,.10,-.8,.14,.40,.40,.46),.2);d=su(d,cap(x,y,-.24,.50,.26,.40,.43,.40),.3);const T5=[[-.40,.78,-.47,1.30,.15,.235],[-.10,.86,-.115,1.45,.085,.145],[.135,.80,.15,1.36,.075,.13],[.345,.70,.385,1.19,.07,.12],[.52,.55,.60,.95,.07,.115]];for(const q of T5)d=Math.max(d,cap(x,y,...q));return d}
  const m=mesh(saw(-1,1,-1.9,1.75,f,.2,{res:50}),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));m.receiveShadow=false;return m}
/* ---------- the toy box: boards, finger joints, a plank lid on brass hinges ---------- */
export function toybox(w,h,d,t=.42){const g=new T.Group,s=.62,B=(a,b,c,o)=>{const q=block(a,b,c,.03);return mesh(q,wood(C.pblue,{box:q.half,scale:s,...o}))},add=(m,x,y,z)=>{m.position.set(x,y,z);g.add(m);return m}
  const n=6,f=h/n;add(B(w-2*t,h,t,{seed:1.2,faces:[0,0,1],wear:1.5}),0,h/2,d/2-t/2);add(B(w-2*t,h,t,{seed:2.2,on:0}),0,h/2,-d/2+t/2);for(const x of[1,-1])add(B(t,h,d-2*t,{seed:3+x,on:0,grain:'z'}),x*(w/2-t/2),h/2,0)
  for(const x of[1,-1])for(const z of[1,-1])for(let i=0;i<n;i++)add(B(t+.012,f-.012,t+.012,{seed:i%2?1.2+i*.3:4.4+i*.3,on:0,grain:i%2?'x':'z'}),x*(w/2-t/2),f*(i+.5),z*(d/2-t/2))
  add(B(w-t*1.6,.3,d-t*1.6,{seed:6,on:0}),0,.2,0)
  const L=new T.Group,lt=.40,ov=.24;L.position.set(0,h,-d/2);g.add(L);const pl=3,pd=(d+ov*2)/pl;for(let i=0;i<pl;i++){const q=B(w+ov*2,lt,pd-.02,{seed:7.5+i*1.7,on:0});q.position.set(0,lt/2+.02,-ov+pd*(i+.5));L.add(q)}
  for(const x of[1,-1]){const q=B(.55,.16,d-.9,{seed:9+x,on:0,grain:'z'});q.position.set(x*(w/2-1.4),-.08,d/2);L.add(q);for(let i=0;i<pl;i++){const k=screw(.1);k.position.set(x*(w/2-1.4),lt+.02,-ov+pd*(i+.5));L.add(k)}}
  g.lid=L;g.S=[w,h,d,t,lt];return g}
/* ---------- building blocks, the plain sort ---------- */
export const KIND={cube:()=>block(1,1,1,.035),half:()=>block(1,.5,1,.03),plank:()=>block(3,.5,1,.03),pil:()=>cyl(.5,2,56,[0,1]),drum:()=>cyl(.5,1,56,[0,1]),
  arch:()=>saw(-1,1,-.5,.5,(x,y)=>Math.min(rrD(x,y,1,.5,.02),Math.hypot(x,y+.5)-.52),1,{res:52,round:.025}),tri:()=>saw(-1,1,-.5,.5,(x,y)=>Math.min(y+.5,(.5-y-Math.abs(x))*.7071),1,{res:52,round:.025}),ball:()=>ballGeo(.62)}
export const BOXED={cube:[.5,.5,.5],half:[.5,.25,.5],plank:[1.5,.25,.5]}
/* a crowd of one kind. put(i, position, quaternion, scale) */
export function crowd(kind,n,paint,o={}){const g=once('k'+kind,KIND[kind]).clone(),iw=new T.InstancedBufferAttribute(new Float32Array(n*2),2);g.setAttribute('iw',iw);const m=new T.InstancedMesh(g,wood('#ffffff',{box:BOXED[kind],grain:kind=='pil'||kind=='drum'?'y':'x',scale:o.scale||1.5,wear:o.wear??1.1}),n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false
  for(let i=0;i<n;i++){const p=paint(i);iw.setXY(i,hs(i+kind.length*7)*9,p?1:0);m.setColorAt(i,new T.Color(p||'#fff'))}m.kind=kind;return m}
