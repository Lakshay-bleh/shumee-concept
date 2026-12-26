import * as T from 'three'
import {PI,TAU,rad,clamp,lerp,ease,C,V,spring,bake,wood,paint,metal,mesh,group,box,saw,peg,lie,hollow,shade,proxy,word,shift,grain,rod} from './kit.js'
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'
import {STATIONS} from './stations.js'
import * as S from './sound.js'
const $=q=>document.querySelector(q),root=document.documentElement

export function start(cv,ui){
const gl=new T.WebGLRenderer({canvas:cv,antialias:false,depth:false,powerPreference:'high-performance'})
const coarse=matchMedia('(pointer: coarse)').matches,dev=/[?&]dev/.test(location.search);let dpr=Math.min(devicePixelRatio||1,coarse?2:1.75)
/* Draw into our own multisampled buffer and copy it across: the browser's built-in one drops draws on some NVIDIA + OpenGL setups. */
const buf=new T.WebGLRenderTarget(4,4,{samples:4,colorSpace:T.SRGBColorSpace,internalFormat:'RGBA8'});buf.isXRRenderTarget=true // = tone map and encode as if this were the screen
const cp=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{t:{value:buf.texture}},depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 q;void main(){gl_FragColor=vec4(texture2D(t,q).rgb,1.);}'})),cpS=new T.Scene();cp.frustumCulled=false;cpS.add(cp)
const draw=()=>{gl.setRenderTarget(buf);gl.render(scene,cam);gl.setRenderTarget(null);gl.render(cpS,cam)}
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.shadowMap.autoUpdate=false;gl.toneMapping=T.NeutralToneMapping;gl.toneMappingExposure=1
const scene=new T.Scene(),FOV=22,TH=Math.tan(FOV/2*rad),cam=new T.PerspectiveCamera(FOV,1,3,120);scene.background=new T.Color('#b98350')
bake(gl)

/* light: a tall window on the left, a lamp's bounce on the right */
{const s=new T.Scene(),q=(c,i,x,y,z,sx,sy)=>{const m=new T.Mesh(new T.PlaneGeometry(sx,sy),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
 s.background=new T.Color('#8f8880');q('#fff',10,-7,6,6,3.2,3.2);q('#fff',10,-4.4,8.4,5,2.4,3);q('#ffe9cf',2.2,8,1,6,4,9);q('#fff',1.4,0,-9,6,14,4);q('#fff',2.6,1,2,12,9,6)
 const pm=new T.PMREMGenerator(gl);scene.environment=pm.fromScene(s,.025).texture;scene.environmentIntensity=.58;pm.dispose()}
const sun=new T.DirectionalLight('#fff3df',2.7),SD=V(-8,10.5,13);sun.castShadow=true;sun.shadow.mapSize.setScalar(coarse?1536:2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.025;sun.shadow.radius=3.2;scene.add(sun,sun.target)

/* the board */
const ST=STATIONS.map(f=>f());ST.forEach(s=>scene.add(s.g));const all=ST.length
let boardM=null
const SW=3.75,SH=2.5,sg=group(),spin=group(),sa=spring(0,46,6.5);sg.add(hollow(box(SW,SH,.22),C.ink,-.46,-1.55),spin);scene.add(sg)
{const p=saw(box(SW-.14,SH-.1,.2),.22,{face:paint(C.red),b:.05});p.position.z=-.11;spin.add(p)
 const line=(a,b,back,cs)=>{const g=group(),l1=word(a,back?1.06:.98,.13,cs),l2=word(b,back?.86:.88,.13,cs);l1.position.y=.17;l2.position.y=-.86;g.add(l1,l2);g.position.z=.1;const o=group(g);if(back)o.rotation.x=PI;spin.add(o)}
 line('GO ON,','OPEN IT',false,paint(C.milk));line('NOW','TIDY UP',true,paint(C.sun))
 for(const q of[-1,1]){const r=rod(.09,.5,metal());r.rotation.z=PI/2;r.position.x=q*SW/2;spin.add(r)}}
const signHit=proxy(new T.BoxGeometry(SW,SH,.4));sg.add(signHit)

let w=1,h=1,top=0,bot=0,portrait=false,key='',pos=[],over={},f=null,cw=4.4,ch=3.75
let layout=()=>{
  w=cv.clientWidth;h=cv.clientHeight;if(!w||!h)return;portrait=w/h<1
  gl.setPixelRatio(dpr);gl.setSize(w,h,false);buf.setSize(cv.width,cv.height);cam.aspect=w/h
  const st=cv.getBoundingClientRect();top=$('.top').getBoundingClientRect().bottom-st.top;bot=st.bottom-$('.ages').getBoundingClientRect().top
  const cols=portrait?2:4,rows=portrait?4:2,ah=h-top-bot,u=Math.max(cols*4.24/w,rows*3.58/ah)*1.012;cw=Math.min(w*u/cols,5.7)-.02;ch=Math.min(ah*u/rows,4.4)-.02
  over={u,x:0,y:(top-bot)/2*u}
  pos=Array.from({length:8},(_,i)=>{const c=i%cols,r=i/cols|0;return[(c-(cols-1)/2)*cw+(portrait?(i==0?.04:0):[-.0,.05,-.02,0][c]),((rows-1)/2-r)*ch+(portrait?0:[.0,.06,-.05,.05][(c+r*2)%4])]})
  sg.position.set(...pos[0],0);ST.forEach((s,i)=>s.g.position.set(...pos[i+1],0))
  const k=pos.flat().map(x=>x.toFixed(2)).join();if(k!=key){key=k;const b=box(70,46,.1);b.holes.push(shift(box(SW,SH,.22),...pos[0]));ST.forEach((s,i)=>{b.holes.push(shift(s.hole,pos[i+1][0]+s.hx,pos[i+1][1]+s.hy));if(s.slot)b.holes.push(shift(s.slot[0],pos[i+1][0]+s.slot[1],pos[i+1][1]+s.slot[2]))})
    let g=new T.ExtrudeGeometry(b,{depth:.4,bevelSize:.05,bevelOffset:-.05,bevelThickness:.05,bevelSegments:3,curveSegments:16});g.translate(0,0,-.45);g=grain(toCreasedNormals(g,.7),false,true);if(boardM){boardM.geometry.dispose();boardM.geometry=g}else{boardM=mesh(g,wood());scene.add(boardM)}}
  wakeUp()}

/* camera: one place to look at, a distance and an angle */
const cur={x:0,y:0,u:.02,yaw:0,pitch:0},par={x:0,y:0};let intro=0,awake=1,snap=true
function aim(){
  if(f==null)return{x:over.x,y:over.y,u:over.u,yaw:par.x*.09,pitch:.045+par.y*.05}
  const s=ST[f],p=pos[f+1],op=s.opened,c=$('.card').getBoundingClientRect(),side=w/h>1.05,aw=side?Math.max(w*.5,c.left-(cv.getBoundingClientRect().left)-10):w,ab=side?bot:h-(c.top-cv.getBoundingClientRect().top),ah=h-top-ab
  const u=op?Math.max(3.5/aw,3.2/ah):Math.max(4.3/aw,3.9/ah),cx=p[0]+(op?s.out.x:s.mid[0]),cy=p[1]+(op?s.out.y-.05:s.mid[1]),z=op?s.out.z:0,yaw=s.look[0]+par.x*.12,pt=s.look[1]+par.y*.07
  return{x:cx-(aw/2-w/2)*u-z*Math.tan(yaw)*0,y:cy+((top-ab)/2)*u,u,yaw,pitch:pt,z}}
const D=V();function camera(d){
  const a=aim(),k=snap?1:1-Math.exp(-d*(f==null?4.6:4.2));let m=0;a.z??=0;cur.z??=0
  for(const q in a){const e=a[q]-cur[q];cur[q]+=e*k;m+=Math.abs(e)*(q=='u'?200:1)}snap=false
  let{x,y,u,yaw,pitch,z}=cur;if(intro<1){const t=ease(intro);u=lerp(u*.52,u,t);yaw=lerp(-.75,yaw,t);pitch=lerp(-.35,pitch,t);x=lerp(pos[0][0]+.8,x,t);y=lerp(pos[0][1]-.4,y,t);m=1}
  const dist=u*h/2/TH;D.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));cam.position.set(x,y,z).addScaledVector(D,dist);cam.up.set(0,1,0);cam.lookAt(x,y,z);cam.near=Math.max(1,dist-9);cam.far=dist+30;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  const R=Math.max(w,h)*u*.5+1.6,c=sun.shadow.camera;sun.target.position.set(x,y,0);sun.position.copy(sun.target.position).addScaledVector(SD,1.6);c.left=c.bottom=-R;c.right=c.top=R;c.near=4;c.far=60;c.updateProjectionMatrix()
  return m}

/* hands */
const ray=new T.Raycaster(),nd=new T.Vector2(),pl=new T.Plane(V(0,0,1)),pt=V()
const cast=(x,y)=>{const r=cv.getBoundingClientRect();nd.set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2);ray.setFromCamera(nd,cam)}
const onZ=(s,z)=>{pl.constant=-z;ray.ray.intersectPlane(pl,pt);return s?pt.clone().sub(s.g.position):pt.clone()}
function find(x,y){cast(x,y);let best=null,bd=1e9;const tr=(o,v)=>{const q=ray.intersectObject(o,false)[0];if(q&&q.distance<bd){bd=q.distance;best={...v,p:q.point}}}
  if(f!=null&&ST[f].opened){tr(ST[f].th,{toy:ST[f]});return best}
  ST.forEach(s=>{if(f!=null&&s!=ST[f])return;if(!s.opened)s.handles.forEach(q=>{if(!q.off?.())q.hit.forEach(m=>tr(m,{s,q}))})})
  if(!best&&f==null){tr(signHit,{sign:true});if(!best)ST.forEach(s=>{if(s.opened)tr(s.th,{open:s})})}
  return best}
const cellAt=()=>{const p=onZ(null,0);let b=-1,m=9;pos.forEach((q,i)=>{const e=Math.max(Math.abs(p.x-q[0])/cw,Math.abs(p.y-q[1])/ch);if(e<m){m=e;b=i}});return m<.52?b-1:-2}
let act=null,script=null,lastTouch=0,nudges=0,moved=0,sx=0,sy=0,px=0
const wakeUp=()=>{awake=Math.max(awake,1)}
function down(e){if(e.button)return;S.wake();lastTouch=now;nudges=0;moved=0;sx=e.clientX;sy=e.clientY;px=sx;script&&stop();act=find(sx,sy)||{none:true}
  try{cv.setPointerCapture(e.pointerId)}catch(_){}
  if(act.q){const p=onZ(act.s,act.q.z);act.q.grab(p)}else if(act.sign){act.y0=sy;act.a0=sa.x}
  cv.classList.toggle('grab',!act.none);wakeUp()}
function move(e){const x=e.clientX,y=e.clientY
  if(e.pointerType=='mouse'){par.x=x/innerWidth*2-1;par.y=1-y/innerHeight*2;wakeUp()}
  if(!act){if(e.pointerType=='mouse'){const t=find(x,y);cv.style.cursor=t?'grab':f==null&&cellAt()>=0?'pointer':'default'}return}
  moved=Math.max(moved,Math.hypot(x-sx,y-sy));lastTouch=now;cast(x,y)
  if(act.q)act.q.move(onZ(act.s,act.q.z));else if(act.sign&&moved>4)sa.t=act.a0+(y-act.y0)*cur.u*.9
  else if(act.toy){const q=act.toy;if(q.toy.drag){const l=q.toy.g.worldToLocal(onZ(null,q.out.z+.2));if(moved>4)q.toy.drag(l)}else if(moved>6)q.yaw.x=q.yaw.t=clamp(q.yaw.x+(x-px)*.011,-9,9),q.yaw.v=0}
  px=x;wakeUp()}
function up(e){if(!act)return;const a=act;act=null;cv.classList.remove('grab');const tap=moved<7&&e.type!='pointercancel';lastTouch=now;if(e.type!='pointercancel')cast(e.clientX,e.clientY)
  if(a.q){a.q.drop();if(tap){if(f==a.s.i)open(a.s.i);else{a.s.nudge();S.clack(.3,600);focus(a.s.i)}}}
  else if(a.sign){if(tap){if(done())tidy();else sa.t+=TAU,S.clack(.5,420)}else{const base=done()?PI:0;sa.t=base+Math.round((sa.t-base+sa.v*.12)/TAU)*TAU}}
  else if(a.toy){const t=a.toy;if(tap){const l=t.toy.g.worldToLocal(a.p.clone());t.toy.act(l)}else if(!t.toy.drag)t.yaw.t=Math.round(t.yaw.x/TAU)*TAU;t.toy.drop?.()}
  else if(a.open&&tap)focus(a.open.i)
  else if(tap){const c=cellAt();if(f!=null)focus(null);else if(c>=0){focus(c);ST[c].opened||ST[c].nudge()}}
  wakeUp()}
cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)
// a finger on a latch or toy plays; a finger anywhere else scrolls the page
cv.addEventListener('touchstart',e=>{const t=e.changedTouches[0];if(find(t.clientX,t.clientY))e.preventDefault()},{passive:false})

const done=()=>ST.every(s=>s.opened)
function focus(i){f=i;ui.show(i,i!=null&&ST[i].opened);wakeUp();lastTouch=now}
/* let the board work a latch by itself */
function open(i){S.wake();focus(i);const s=ST[i];if(s.opened)return;stop();const L=typeof s.auto=='function'?s.auto():s.auto;script={s,L,n:0,t:-.45};lastTouch=now}
function stop(){if(script?.q)script.q.drop();script=null}
function play(d){if(!script)return 0;const c=script,a=c.L[c.n];if(!a||c.s.opened){stop();return 0}const q=c.s.handles[a[0]];if(q.off?.()){c.n++;return 1}
  c.t+=d;if(c.t<0)return 1;const at=t=>{if(a[5])return a[5](t);const p=V().lerpVectors(typeof a[1]=='function'?c.p0:a[1],a[2],t);if(a[4])p.addScaledVector(a[4],Math.sin(t*PI)*.5);return p}
  if(!c.q){if(typeof a[1]=='function')c.p0=a[1]();c.q=q;q.grab(at(0))}const t=clamp(c.t/a[3]);q.move(at(ease(t)));if(t>=1&&c.t>a[3]+.12){q.drop();c.q=null;c.n++;c.t=-.16}return 1}
ST.forEach(s=>s.onopen=()=>{S.wake();ui.found(s.i,true);focus(s.i);later(.38,()=>{if(s.opened){s.pop.t=1;later(.55,()=>s.opened&&s.toy.act())}});if(done())later(1.2,()=>{if(done())sa.t=PI+Math.round((sa.t-PI)/TAU)*TAU})})
function shut(i){if(!ST[i].opened)return;ST[i].shut();ui.found(i,false);sa.t=Math.round(sa.t/TAU)*TAU;focus(null)}
function tidy(){focus(null);ST.forEach((s,i)=>later(.12+i*.16,()=>{s.opened&&(s.shut(),ui.found(i,false))}));sa.t=Math.round((sa.t+PI)/TAU)*TAU;S.clack(.6,420)}
const Q=[];const later=(t,fn)=>Q.push([t,fn])

let praw=0,now=0,last=0,acc=0,ready=false,seen=true,slow=0,cnt=0,idle=0
function step(d){let m=play(d)+sa.step(d);spin.rotation.x=sa.x;for(const s of ST)m+=s.step(d);return m}
function tick(d,cd=d){now+=d;for(let i=Q.length;i--;)if((Q[i][0]-=d)<=0)Q.splice(i,1)[0][1]();if(Q.length)awake=1
  acc=Math.min(acc+d,.1);let m=0;while(acc>=1/120){m=step(1/120);acc-=1/120}
  if(intro<1){intro=Math.min(1,intro+cd/1.7);awake=1}
  m+=camera(cd);if(m>.012||act)awake=.35;else awake-=d
  if(f==null&&!act&&!script&&intro>=1&&now-lastTouch>3.2&&nudges<7&&!done()){lastTouch=now-.4;nudges++;const c=ST.filter(s=>!s.opened);c[(nudges*3)%c.length].nudge()}
  return awake>0}
function frame(t){requestAnimationFrame(frame);if(!ready||!seen||document.hidden){last=t;return}const raw=t-last;last=t;const d=Math.min(.05,raw/1000);if(dev&&window.__hold)return
  // slow machines: two long frames in a row, so move the camera by real time
  const cd=praw>90&&raw>90?Math.min(1,raw/1000):d;praw=raw
  if(tick(d,cd)){gl.shadowMap.needsUpdate=true;draw();if(raw<200){slow+=raw;if(++cnt==50){const a=slow/50;if(a>22&&dpr>1){dpr=Math.max(1,dpr*.82);layout()}slow=cnt=0}}}}
new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;wakeUp()}).observe(cv)
new ResizeObserver(()=>{layout();if(ready&&f==null)snap=true}).observe(cv);document.addEventListener('visibilitychange',wakeUp)
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;ui.dead()})
layout();sa.x=-PI*1.0;sa.t=0
ST.forEach(s=>s.tg.visible=true);camera(0);gl.shadowMap.needsUpdate=true
gl.setRenderTarget(buf);const comp=gl.compileAsync(scene,cam).catch(()=>{});gl.setRenderTarget(null)
comp.then(()=>{gl.shadowMap.needsUpdate=true;ST.forEach(s=>s.place());draw();last=performance.now();ready=true;root.classList.add('go');requestAnimationFrame(frame)})
const px_=(i,p)=>{const v=p.clone().add(ST[i].g.position).project(cam),r=cv.getBoundingClientRect();return[r.left+(v.x+1)/2*w,r.top+(1-v.y)/2*h]}
/* tools/stills.py: one toy on its own, for the plain version of the page */
const still=async i=>{layout=()=>{};const keep=ST[i].tg;scene.traverse(o=>{if(o.isMesh)o.layers.set(5)});keep.traverse(o=>{if(o.isMesh&&o.visible)o.layers.enable(0)});scene.background=null;gl.setClearColor(0,0);cp.material.fragmentShader=cp.material.fragmentShader.replace(',1.)',',texture2D(t,q).a)');cp.material.blending=T.NoBlending;cp.material.needsUpdate=true;sun.castShadow=true
  w=h=420;gl.setPixelRatio(1);gl.setSize(w,h,false);buf.setSize(w,h);cam.aspect=1;keep.visible=true;keep.position.set(0,0,0);keep.scale.setScalar(1);const u=2.25/h,dist=u*h/2/TH;D.set(.32,.2,1).normalize();sun.target.position.set(0,0,0);sun.position.copy(SD);const c=sun.shadow.camera;c.left=c.bottom=-2;c.right=c.top=2;c.updateProjectionMatrix();ST[i].g.position.set(0,0,0);scene.updateMatrixWorld();cam.position.copy(D).multiplyScalar(dist);cam.near=1;cam.far=40;cam.lookAt(0,0,0);cam.updateProjectionMatrix();gl.shadowMap.needsUpdate=true;draw();return cv.toDataURL('image/webp',.86)}
if(dev)window.__b={still,sign:()=>px_(0,V(pos[0][0]-pos[1][0],pos[0][1]-pos[1][1],.1)),ST,V,px:px_,run(s){for(let t=0;t<s;t+=1/60)tick(1/60);gl.shadowMap.needsUpdate=true;draw()},st:()=>({f,open:ST.map(s=>s.opened),pop:ST.map(s=>+s.pop.x.toFixed(2)),intro,calls:gl.info.render.calls,tris:gl.info.render.triangles,sign:sa.x}),open,focus,shut,gl,cam,scene,sun,cur,draw}
return{open,focus,shut,isOpen:i=>ST[i].opened,tidy,mute:S.mute}
}
