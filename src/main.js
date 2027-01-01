import * as T from 'three'
import {clamp,lerp,seg,ease,sst,hs,PI,wid,textW,bare} from './geo.js'
import {C,wood,stuff} from './wood.js'
import {init} from './tex.js'
import {studio,SUN} from './studio.js'
import * as M from './make.js'
import {ROW,DEPTH,BALL,HEAP,LOAD,BOX,FPS} from './layout.js'
import {write,width} from './strokes.js'
import * as snd from './sound.js'
import {tower} from './tower.js'

const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],root=document.documentElement,rad=PI/180
const out=t=>1-(1-t)**3,back=t=>{t=clamp(t)-1;return 1+2.7*t*t*t+1.7*t*t},arc=t=>4*t*(1-t)
const bounce=t=>{t=clamp(t);if(t<.36)return 7.6*t*t;if(t<.73)return 7.6*(t-=.545)*t+.74;if(t<.91)return 7.6*(t-=.82)*t+.94;return 7.6*(t-=.955)*t+.985}
const still=matchMedia('(prefers-reduced-motion: reduce)').matches||/[?&]still/.test(location.search)||!window.DecompressionStream
let gl;if(!still)try{gl=new T.WebGLRenderer({canvas:$('#gl'),antialias:false,depth:false,powerPreference:'high-performance'})}catch(e){}

/* the baked runs */
const FILES={heap0:new URL('./data/heap0.bin',import.meta.url),heap1:new URL('./data/heap1.bin',import.meta.url),load0:new URL('./data/load0.bin',import.meta.url),load1:new URL('./data/load1.bin',import.meta.url)},RUN={}
async function run(k,n){if(RUN[k])return RUN[k];const b=await new Response((await fetch(FILES[k])).body.pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(),a=new Int16Array(b),N=a.length/6,D=new Float32Array(N*7),F=N/n,p=new Int32Array(n*6)
  for(let i=0;i<N;i++){const j=i%n;for(let c=0;c<6;c++)p[j*6+c]+=a[c*N+i];const o=i*7;for(let c=0;c<3;c++)D[o+c]=p[j*6+c]/800;let s=0;for(let c=0;c<3;c++){const q=p[j*6+3+c]/32000;D[o+3+c]=q;s+=q*q}D[o+6]=Math.sqrt(Math.max(0,1-s))}
  const qa=new T.Quaternion,qb=new T.Quaternion
  return RUN[k]={end:(F-1)/FPS,at(i,t,P,Q){const f=clamp(t*FPS,0,F-1.001),a=Math.floor(f),u=f-a,o=(a*n+i)*7,q=o+n*7;P.set(lerp(D[o],D[q],u),lerp(D[o+1],D[q+1],u),lerp(D[o+2],D[q+2],u));Q.slerpQuaternions(qa.fromArray(D,o+3),qb.fromArray(D,q+3),u);return P.y<29}}}
const runs=t=>Promise.all([run('heap'+t,6+HEAP(t).length),run('load'+t,LOAD(t).length)])

if(gl){root.classList.add('live');const t=innerWidth/innerHeight<.85?1:0;Promise.all([runs(t),document.fonts.load('20px Alfa')]).then(start)}
else import('./still.js').then(m=>m.default())

function start(){
const coarse=matchMedia('(pointer: coarse)').matches,small=coarse||innerWidth<700
let dpr=Math.min(devicePixelRatio,small?1.6:1.5),w=1,h=1,asp=1,W=16,tall=null
const buf=new T.WebGLRenderTarget(4,4,{samples:4,colorSpace:T.SRGBColorSpace,internalFormat:'RGBA8'});buf.isXRRenderTarget=true
const cpS=new T.Scene(),cp=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{t:{value:buf.texture}},depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 q;void main(){gl_FragColor=vec4(texture2D(t,q).rgb,1.);}'}));cp.frustumCulled=false;cpS.add(cp)
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.toneMapping=T.NeutralToneMapping;init(gl,small)
const scene=new T.Scene(),FOV=28,TF=Math.tan(FOV/2*rad),cam=new T.PerspectiveCamera(FOV,1,.5,160);studio(gl,scene)
const sun=new T.DirectionalLight(...SUN);sun.castShadow=true;sun.shadow.mapSize.setScalar(small?1536:2048);sun.shadow.bias=-.0004;sun.shadow.radius=2;scene.add(sun,sun.target)
const DAY=new T.Color(SUN[0]),MOON=new T.Color('#a9bcff'),SD=new T.Vector3(-9.5,12,13.5)

/* flat colour behind everything. The next one is dropped in like a board: a crooked edge, a thump, a small bounce */
const col=k=>new T.Color(C[k]),U={a:{value:col('yellow')},b:{value:col('yellow')},w:{value:0},up:{value:0}}
const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:'uniform vec3 a,b;uniform float w,up;varying vec2 q;void main(){float y=mix(1.-q.y,q.y,up)+(q.x-.5)*.16*(1.-w);gl_FragColor=linearToOutputTexel(vec4(w>0.&&y<w*1.1?b:a,1.));}'}));bg.frustumCulled=false;bg.renderOrder=-10;scene.add(bg)
const shm=new T.ShadowMaterial({color:'#1c0d08',opacity:.36}),wall=new T.Mesh(new T.PlaneGeometry(240,240),shm),floor=new T.Mesh(new T.PlaneGeometry(240,240).rotateX(-PI/2),shm);for(const q of[wall,floor]){q.receiveShadow=true;q.renderOrder=-5;scene.add(q)}

/* ---------- things that never change ---------- */
const V=M.V,P0=V(),P1=V(),Q0=new T.Quaternion,E0=new T.Euler,M4=new T.Matrix4,S1=V(),INK=C.ink
const PAINT=[0,C.pblue,C.pred,C.pcrm]
const things=[],keep=o=>{o.visible=false;scene.add(o);things.push(o);return o}
const redBall=keep(M.mesh(M.ballGeo(1),wood(C.pred,{seed:5,wear:1.3,scale:.9}))),foot=keep(M.foot())
const cube=keep((()=>{const g=new T.Group,b=M.KIND.cube(),r=M.relief('O',1,1,{cap:.6}),r2=M.relief('W',1,1,{cap:.6,ins:.05}),r3=M.relief('',1,1,{cap:.1}),m=wood(C.pred,{seed:4.4,scale:1.3,wear:1.3});g.add(M.mesh(b,wood(C.pyel,{box:[.5,.5,.5],faces:[1,1,1],seed:2.6,scale:1.3,wear:1.25})));const a=M.mesh(r,m);a.position.z=.497;const c=M.mesh(r2,m);c.position.x=.497;c.rotation.y=PI/2;const d=M.mesh(r3,m);d.position.y=.497;d.rotation.x=-PI/2;g.add(a,c,d);return g})())
const peg=keep(M.peg(1.32,3.35,.29)),RR=[1.42,1.22,1.03,.86,.70],rings=RR.map((R,i)=>keep(M.mesh(M.ringGeo(R,.33,.50),wood([C.pred,C.pcrm,C.pyel,C.pred,C.pcrm][i],{seed:i*1.7+2,scale:.9,wear:.9}))))
const eng=keep(M.engine()),str=keep(M.string(small?110:170,small?.05:.085,'#fffaf0')),carts=[...'COMEON'].map((c,i)=>keep(M.cart(c,C.pyel,i*1.9))),links=carts.map(()=>keep(M.string(26,small?.045:.075,'#fffaf0'))),streak=keep(new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:col('pyel')},l:{value:1}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 c;uniform float l;varying vec2 q;float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float x=q.x*l,a=n(vec2(x*.5,q.y*26.))*.6+n(vec2(x*5.,q.y*60.))*.4;a=smoothstep(.50,.56,a)*step(.02,q.y)*step(q.y,.98);if(a<.02)discard;gl_FragColor=linearToOutputTexel(vec4(c,a));}`})));streak.renderOrder=-6
const beat=[keep(M.mallet(C.pyel)),keep(M.mallet(C.pyel))]
const cray=keep(M.crayon(C.pred))
const skirt=keep(M.mesh(bare(M.KIND.cube()),stuff(new T.Color(1.12,1.17,1.26),'paper','',{s:.05,k:.1,roughness:.5})))
/* ---------- things cut to fit the screen ---------- */
let D={},dyn=[],RH,RL
function build(){dyn.forEach(o=>{scene.remove(o)});dyn=[];const add=o=>{o.visible=false;scene.add(o);dyn.push(o);return o},t=+tall
  RH=RUN['heap'+t];RL=RUN['load'+t]
  D.row=ROW(t).map(([c,x,y,s,bw,bh],i)=>{const b=add(M.letterBlock(c,i%2^(t&&(i==2||i==3))?C.pred:C.pblue,C.pcrm,{w:bw,h:bh,d:DEPTH,k:i,cap:c=='.'?1.5:.6}));b.scale.setScalar(s);return b})
  const crowds=(L,base)=>{const by={};L.forEach(([k,c,s],i)=>{if(M.KIND[k])(by[k]??=[]).push({i:i+base,c,s})});return Object.entries(by).map(([k,v])=>{const m=add(M.crowd(k,v.length,i=>PAINT[v[i].c]));m.v=v;return m})}
  D.heap=crowds(HEAP(t),6)
  /* the box and what goes in it */
  const[bw,bh,bd]=BOX(t),L=LOAD(t);D.load=crowds(L,0);D.odd=[];let rg=0;L.forEach(([k,c,s],i)=>{if(k[0]=='L'){const b=add(M.letterBlock(k[1],PAINT[c],C.pcrm,{k:i}));b.scale.setScalar(s);D.odd.push([b,i])}if(k=='ring'){const b=add(M.mesh(M.ringGeo(1,.3,.38),wood(PAINT[c],{seed:i,wear:.9})));b.scale.setScalar(s);D.odd.push([b,i])}if(k=='engine')D.eng=[i,s]})
  D.box=add(M.toybox(bw,bh,bd,t?.26:.42));const word=M.painted('TIDY.',C.pcrm,{scale:.62,seed:1.2,wear:1.4}),k=Math.min(bh*.56,(bw-(t?.95:1.5))/word.w);word.scale.setScalar(k);word.position.set(0,bh/2,bd/2+.006);D.box.add(word);D.box.word=k;D.box.ww=word.w
  D.last=add(M.letterBlock('A',C.pred,C.pcrm,{k:3}))
  /* xylophone */
  const n=tall?7:5,bh0=tall?1.12:1.60,gp=tall?.16:.22,cols=tall?1:2;D.bars=[];D.hits=[];const full=n*(bh0+gp)-gp;for(let i=0;i<n;i++){const wd=tall?lerp(6.6,5.4,i/(n-1)):lerp(20,14.6,i/(n-1)),b=add(M.bar(wd,bh0,i%2?C.pyel:C.pblue,i*2.3+1));b.y0=full/2-bh0/2-i*(bh0+gp)-.36;D.bars.push(b)
    for(let j=0;j<cols;j++){const p=M.painted('AGAIN',i%2?C.pred:'#fbf7ee',{scale:1.2,seed:i*3+j,wear:.9}),cp=tall?.86:1.18;p.scale.setScalar(cp);p.position.set(tall?0:(j?1:-1)*(cp*p.w/2+.42),0,.216);b.add(p);D.hits.push({i,j,x:p.position.x,p,b})}}
  D.rails=[-1,1].map(s=>{const m=M.mesh(M.KIND.cube(),wood(C.pyel,{box:[.5,.5,.5],on:0,scale:3,grain:'y',seed:s+3}));m.scale.set(.5,16,.4);m.position.x=s*(tall?1.75:5.6);return add(m)});D.n=n;D.cols=cols
  /* the order of the hits: up and down, never the same bar twice running */
  D.hits.sort((a,b)=>hs(a.i*3+a.j*7+.3)-hs(b.i*3+b.j*7+.3));for(let i=1;i<D.hits.length;i++)if(D.hits[i].i==D.hits[i-1].i){const z=D.hits.findIndex((q,j)=>j>i&&q.i!=D.hits[i].i);if(z>0)[D.hits[i],D.hits[z]]=[D.hits[z],D.hits[i]]}
  D.flood=Array.from({length:tall?7:5},(_,i)=>{const f=M.plain('AGAIN AGAIN AGAIN AGAIN',i%2?C.red:C.white,{gap:.05}),b=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:i%2?C.pyel:i%4?C.red:C.pblue,toneMapped:false})),g=new T.Group;b.position.z=-.01;g.add(b,f);g.t=f;g.b=b;return add(g)})
  /* words */
  D.wrong=(tall?['WRONG.']:['WRONG.']).map(q=>add(M.plain(q,C.white)));D.still=['STILL','WRONG.'].map(q=>add(M.plain(q,C.white)));D.perf=['PERFECT.'].map(q=>add(M.plain(q,C.pyel)));for(const q of[...D.wrong,...D.still,...D.perf]){q.renderOrder=-6;q.material.depthWrite=false;q.rotation.x=-PI/2}
  D.ow=['O','W'].map(q=>add(M.plain(q,C.white)));D.hop=[0,1,2].map(()=>add(M.plain('OW.',C.white)));for(const q of[...D.ow,...D.hop]){q.renderOrder=-6;q.material.depthWrite=false;q.material.depthTest=false}
  /* the wall */
  scrawl();D.tower=tower(add,tall,M,C,wood,snd)}

/* ---------- what the crayon leaves behind ---------- */
let ink=null
const HB=15.6/width("I DIDN'T");function scrawl(){const rows=tall?[['I',1.42,-1.95,2.4],["DIDN'T",4.08/width("DIDN'T"),-2.03,1.02],['DO',1.72,-1.85,-1.1],['IT',1.66,-.85,-3.05]]:[["I DIDN'T",HB,-7.95,.55],['DO IT',HB*1.06,-5.5,-3.35]];D.pts=write(rows);const R=D.wr=tall?.155:.36,P=D.pts,n=P.length-1,q=[-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]
  const g=new T.InstancedBufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:6},(_,i)=>[q[i*2],q[i*2+1],0]).flat(),3));const a=[],b=[];let c=0,si=0;for(let i=1;i<=n;i++)if(P[i].up)si++;else{a.push(P[i-1].x,P[i-1].y,P[i].x,P[i].y);b.push(P[i-1].k,P[i].k,si);c++}
  g.setAttribute('s',new T.InstancedBufferAttribute(new Float32Array(a),4));g.setAttribute('k',new T.InstancedBufferAttribute(new Float32Array(b),3));g.instanceCount=c;const HX=tall?2.6:9.4,HY=5.4
  const rt=new T.WebGLRenderTarget(small?900:2048,small?1870:1176,{type:T.HalfFloatType,depthBuffer:true,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
  const m=new T.Mesh(g,new T.ShaderMaterial({blending:T.NoBlending,side:T.DoubleSide,vertexShader:`attribute vec4 s;attribute vec3 k;varying vec2 p;varying vec4 v;varying vec3 K;void main(){vec2 d=normalize(s.zw-s.xy+1e-6),n=vec2(-d.y,d.x);vec2 c=(position.x<0.?s.xy:s.zw)+(d*position.x+n*position.y)*${(R*1.12).toFixed(3)};p=c;v=s;K=k;gl_Position=vec4(c/vec2(${HX.toFixed(2)},${HY.toFixed(2)}),0.,1.);}`,
   fragmentShader:`varying vec2 p;varying vec4 v;varying vec3 K;void main(){vec2 e=v.zw-v.xy,w=p-v.xy;float t=clamp(dot(w,e)/max(dot(e,e),1e-6),0.,1.);vec2 o=w-e*t;float d=length(o)/${R.toFixed(3)};if(d>1.1)discard;gl_FragDepth=(K.z+d*.4+(d>.70?40.:0.))/90.;float sg=e.x*w.y-e.y*w.x;gl_FragColor=vec4(d*sign(sg),mix(K.x,K.y,t),1.,atan(e.y,e.x));}`}));m.frustumCulled=false
  const sc=new T.Scene;sc.add(m);const oc=new T.Color;gl.getClearColor(oc);const oa=gl.getClearAlpha();gl.setClearColor(0,0);gl.setRenderTarget(rt);gl.clear();gl.render(sc,new T.Camera);gl.setRenderTarget(null);gl.setClearColor(oc,oa);ink?.dispose();ink=rt
  /* plaster, with wax caught on the high spots */
  const mt=stuff(new T.Color(1.17,1.25,1.38),'plaster',`vec2 q=vLP.xy/vec2(${(HX*2).toFixed(2)},${(HY*2).toFixed(2)})+.5;vec4 I=texture2D(tI,q);rgh=.12;
   if(I.z>.5&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){I.xyw/=I.z;float d=abs(I.x),an=I.w,on=step(I.y,uK)*step(d,1.07);
    float z=${tall?'1.9':'1.'};float along=(vLP.x*cos(an)+vLP.y*sin(an))*z,ac=I.x*${(R*1).toFixed(3)}*z;
    /* the tip drags lines, the plaster's tooth breaks them up */
    float ln=vn(vec2(ac*9.+4.,along*.22))*.5+vn(vec2(ac*34.,along*.5))*.5;vec2 g2=vLP.xy*z;float gr=vn(g2*11.)*.30+vn(g2.yx*27.+5.)*.34+vn(g2*58.)*.36;
    float pr=.63+.22*vn(vec2(I.y*60.,3.))+.06*(1.-d)-.30*smoothstep(.70,1.05,d+.22*(vn(vec2(along*2.3,ac>0.?1.:9.))-.5));float v=pr+.42*(ln-.5)-gr;float cv=smoothstep(-.05,.05,v)*on,hv=smoothstep(.10,.42,v)*on;
    vec3 wx=uInk*mix(1.18,.86,hv);diffuseColor.rgb=mix(diffuseColor.rgb,wx,cv*mix(.86,.98,hv));rgh=mix(.12,-.16,hv);bmp=cv*.0022/z;}`,{s:.34,k:.42,roughness:.78,lib:'uniform sampler2D tI;uniform float uK;uniform vec3 uInk;',u:{tI:{value:rt.texture},uK:{value:0},uInk:{value:col('pred')}}})
  const pl=new T.PlaneGeometry(tall?14:44,16);pl.setAttribute('ex',new T.Float32BufferAttribute(new Float32Array(16),4));D.wall=new T.Mesh(pl,mt);D.wall.receiveShadow=true;D.wall.visible=false;D.wall.frustumCulled=false;scene.add(D.wall);dyn.push(D.wall)
  const cg=new T.DodecahedronGeometry(1,0),cn=small?70:130;const ce=new Float32Array(cg.attributes.position.count*4);cg.setAttribute('ex',new T.BufferAttribute(ce,4));D.crumb=new T.InstancedMesh(cg,stuff(C.pred,'wax','',{roughness:.6}),cn);D.crumb.castShadow=D.crumb.receiveShadow=true;D.crumb.frustumCulled=false;D.crumb.visible=false;scene.add(D.crumb);dyn.push(D.crumb)}
const penAt=k=>{const P=D.pts;let a=0,b=P.length-1;while(b-a>1){const m=(a+b)>>1;P[m].k<=k?a=m:b=m}const p=P[a],q=P[b],u=clamp((k-p.k)/(q.k-p.k||1));return[lerp(p.x,q.x,u),lerp(p.y,q.y,u),q.up?arc(u):0,Math.atan2(q.y-p.y,q.x-p.x)]}

/* ---------- shared state ---------- */
let tm=0,dt=.016,mouse={x:0,y:0,sx:0,sy:0,on:false},shake=0,shv=0,s=0,sT=0,fix=0,night=0
const cs={},view=o=>Object.assign(cs,{x:0,y:0,z:0,az:0,el:0,vh:10,roll:0,mx:1},o),jig=(i,a)=>Math.sin(tm*37+i*2.4)*a
/* how tall the view must be to fit something this wide */
const need=(x,v=10)=>Math.max(v,x/asp)
const kick=(a,k,n)=>{shv-=a*7;k&&snd.play(k,n)}
const crowdAt=(L,R,t,cap)=>{for(const m of L){m.visible=true;m.v.forEach((q,i)=>{const on=R.at(q.i,t,P0,Q0);cap&&cap(P0,q.s);m.setMatrixAt(i,M4.compose(P0,Q0,S1.setScalar(on?q.s:0)))});m.instanceMatrix.needsUpdate=true}}
const ground=y=>{floor.visible=true;floor.position.y=y;wall.visible=false}

/* ---------- 0. Tidy ---------- */
const rowView=o=>view({el:tall?4:5,y:tall?3.6:2.35,vh:need(tall?4.62:17.5,10),...o})
const crooked=t=>{const a=1-ease(seg(t,.46,.52)),b=back(seg(t,.80,.84));return clamp(a+b,0,1.2)}
function tidy(t){const z=ease(seg(t,.2,.38))*(1-ease(seg(t,.62,.76))),R=ROW(+tall),last=R[4];rowView();const vh=cs.vh;Object.assign(cs,{vh:lerp(vh,tall?6.2:4.4,z),x:lerp(0,tall?.95:last[1]-.6,z),y:lerp(cs.y,last[2]+(tall?-.1:.75),z),el:lerp(cs.el,16,z),az:lerp(0,tall?-6:-16,z)});ground(0)
  const c=Math.max(crooked(t)*(fix>0?Math.max(0,1-fix*6):1),0);D.row.forEach((b,i)=>{const r=R[i];b.visible=true;b.position.set(r[1],r[2],0);b.rotation.set(0,0,0);if(i==4){b.rotation.y=(tall?-.085:-.17)*c;b.position.z=.24*c;b.position.x+=.05*c}})}

/* ---------- 1. Four seconds ---------- */
const HT=.27/1
const clock=t=>t<.10?t/.10*HT*.98:t<.5?lerp(HT*.98,1.9,(t-.10)/.4):lerp(1.9,RH.end,clamp((t-.5)/.36))
function heap(t){const c=clock(t),zz=ease(seg(t,.42,.6));rowView();const v0=cs.vh;Object.assign(cs,{el:lerp(cs.el,tall?8:9,zz),y:lerp(cs.y,tall?4.0:3.9,zz),vh:v0,az:lerp(0,5,ease(seg(t,.1,1)))});ground(0)
  D.row.forEach((b,i)=>{b.visible=RH.at(i,c,b.position,b.quaternion);if(i==4&&c<.24){b.rotation.set(0,(tall?-.085:-.17),0);b.position.z+=.24;b.position.x+=.05}})
  redBall.visible=RH.at(5,c,redBall.position,redBall.quaternion);redBall.scale.setScalar(BALL(+tall));if(c>1.0&&redBall.position.x>W*.75)redBall.visible=false
  if(c>1)crowdAt(D.heap,RH,c)}

/* ---------- 2. Three in the morning ---------- */
const HIT=.46
function dark(t){const S=tall?2.8:4.5,hit=t>=HIT,rec=out(seg(t,HIT,HIT+.09));night=hit?0:1;view({el:lerp(42,48,t),az:lerp(-7,5,t),vh:lerp(tall?9.4:9.6,tall?17:21,rec),y:lerp(tall?1.1:1.8,tall?5.6:5.6,rec),z:0,mx:1.4});ground(0)
  const sq=hit?spr('cube',0,300,9):(SP.cube={x:.16,v:0},0);cube.visible=true;cube.scale.set(S*(1+sq*.3),S*(1-sq),S*(1+sq*.3));cube.position.set(0,S*(1-sq)/2,0);cube.rotation.set(0,-45*rad,0)
  /* a foot: only ever its shadow. (sx,sz) is where the shadow should fall; the foot itself is up the light from there */
  const put=(sx,sz,y,g,sc,tw)=>{foot.visible=true;y=Math.max(y,g+1.1);const k=(y-g)/SD.y;foot.position.set(sx+SD.x*k,y,sz+SD.z*k);foot.scale.setScalar(sc);foot.rotation.set(-PI/2,0,tw)}
  const fs=tall?1.7:2.75,A=tall?[-2.0,2.7]:[-7.0,1.6]
  if(t>.04&&t<.26){const d=1-ease(seg(t,.04,.12)),u=ease(seg(t,.19,.26));put(A[0]-d*6+u*3,A[1]+d*5+u*1,.2+d*3+u*3,0,fs*(1+d*.5+u*.2),.15)}
  else if(!hit&&t>=.26){const u=seg(t,.27,HIT),q=ease(seg(u,.45,1)),g=lerp(0,S,q),d=1-seg(u,.8,1);put(lerp(lerp(tall?-3.6:-8.5,tall?-1.2:-5.2,ease(clamp(u*2))),tall?-.1:-.3,q),lerp(tall?3.6:3.0,.35,q),g+1.1+d*2.6,g,fs*(1.18+d*.22),lerp(-.05,-.2,q))}
  if(hit){const Dd=cs.vh/2/TF,far=34,gk=(Dd+far)/Dd,VW=cs.vh*asp,cap=tall?Math.min(VW*.62,cs.vh*.285):Math.min(cs.vh*.50,VW*.94/2.62);D.ow.forEach((q,i)=>{q.visible=true;q.quaternion.copy(cam.quaternion);const b=back(seg(t,HIT+i*.012,HIT+.05+i*.012)),sh=1+.035*Math.sin(tm*22+i)*(1-seg(t,HIT,.66)),k=cap*gk*b*sh;q.scale.set(Math.max(.001,k),Math.max(.001,k*(tall?1:1)),1);const tw=cap*(q0w[0]+q0w[1]+.08);P0.set(tall?0:(i?tw/2-cap*q0w[1]/2:-tw/2+cap*q0w[0]/2)*gk,(tall?(i?-.215:.105):-.13)*cs.vh*gk*(1)-(tall?0:.0),-far).applyQuaternion(cam.quaternion);P0.x+=cs.x;P0.y+=cs.y;q.position.copy(P0)})
    /* and off it goes, on the other foot */
    const u=seg(t,.52,.99)*5,n=Math.floor(u),f=u-n;if(u<5){const X=i=>tall?(i%2?-1.4:1.7):6.6+i*2.9,Z=i=>tall?2.0+i*1.6:3.4-i*.5;const y=f<.72?arc(f/.72)*3.4:0,g=f<.72?ease(f/.72):1;put(lerp(n?X(n-1):0,X(n),g),lerp(n?Z(n-1):0,Z(n),g),.2+y+(n?0:S*(1-g)),0,fs*(1+y*.07),-.45)}}}
const q0w=[wid('O'),wid('W')]

/* ---------- 3. Rings ---------- */
const ORD=[[2,0,4,1,3],[4,3,2,1,0],[0,1,2,4,3]],WIN=[[.02,.34],[.36,.66],[.68,1.2]]
function stack(t){const S=tall?1.5:2.5,px=tall?0:4.9,pz=tall?-1.3:1.2,top=.42+.25;view({el:tall?55:54,az:lerp(-7,6,t),vh:tall?12.6:11,x:0,y:tall?1.3:1.5,z:0});ground(0);peg.visible=true;peg.scale.setScalar(S);peg.position.set(px,0,pz)
  ORD.forEach((o,k)=>{const[a,b]=WIN[k];if(t<a||t>=b)return;const lv=seg(t,b-.045,b);o.forEach((r,n)=>{const d0=a+.01+n*.036,u=seg(t,d0,d0+.05),q=rings[r];q.visible=u>0;if(!q.visible)return;const y=top+n*.50,fall=bounce(u),wb=spr('rg'+k+n,u>=.36?0:1,120,3.2),wrong=k<2||n>2?1:.35,tilt=.16*wrong*wb*(u<.36?u/.36:1)+(k==2&&n==4?.10:0)+(k==0?.035*Math.sin(n*4+1):0),sp=tm*7*Math.abs(wb)+n*2
      const yy=(y+(1-fall)*(7+n*.3))*S+lv*lv*(24+n*5);q.scale.setScalar(S);q.position.set(px+lv*lv*(n%2?1:-1)*3+Math.sin(sp)*tilt*.2,yy,pz+lv*lv*3);q.rotation.set(Math.sin(sp)*tilt+lv*2*(n%2?1:-1),n*1.3,Math.cos(sp)*tilt+lv*1.4,'XYZ')})})
  const lay=(ws,a,b,cap)=>{const v=seg(t,a,a+.03),g=seg(t,b-.03,b);if(v<=0||g>=1)return;const wd=tall?W*1.03:W*.57,k=Math.min(cap,...ws.map(q=>wd/q.w));ws.forEach((q,j)=>{q.visible=true;const e=back(v)*(1-g);q.scale.set(k,k*(tall?1.5:1.45)*Math.max(.001,e),1);q.position.set(tall?0:-W*.5*1.10+.55+k*q.w/2,.005,(tall?3.7:.9)+(j-(ws.length-1)/2)*k*(tall?1.5:1.45)*1.12+k*.6)})}
  lay(D.wrong,.17,.345,9);lay(D.still,.52,.67,9);lay(D.perf,.875,2,9)}

/* ---------- 4. Come on ---------- */
function haul(t){const fl=tall?-2.6:-4.5,S=tall?1.05:1.72,L=tall?4.1:5.5,X0=-W/2-1.2;view({el:7,az:lerp(tall?8:7,tall?-6:-5,t),vh:10});ground(fl)
  /* sums are done as if it went right; everything is then flipped */
  const gap=(tall?.32:.22)*L,len=S*5.1+carts.reduce((a,c)=>a+c.w*L+gap,0)+gap,go=seg(t,.21,1),ex=X0-S*2.6+go*(W+len+S*2.2+1.2),hook=ex+S*2.78,hy=fl+S*.92
  /* the string: thrown in, lying slack, then not */
  const a=ease(seg(t,.0,.11)),tight=ease(seg(t,.13,.18)),tw=spr('tw',t>.165?0:1,900,7),x1=lerp(-W/2-3,W/2+2,a),P=[];const n=60;for(let i=0;i<=n;i++){const u=i/n,x=lerp(hook,x1,u),sl=1-tight,wv=Math.sin(u*17+1)*.9+Math.sin(u*31)*.35;const y=lerp(lerp(hy,fl+.10,Math.min(1,u*9)),hy+u*(tall?.4:1.1),tight)+Math.sin(u*PI*3+tm*60)*.16*Math.abs(tw)*tight*(t<.4?1:0);P.push([-x,y,sl*(wv+.8*Math.sin(u*7))*(tall?.8:1.7)])}
  str.visible=a>0&&hook<W/2+3;if(str.visible)str.set(P)
  eng.visible=ex>X0-4&&ex<W/2+S*4;eng.scale.setScalar(S);eng.position.set(-ex,fl+Math.abs(Math.sin(ex*4))*.03,0);eng.rotation.set(0,PI,Math.sin(ex*2.2)*.008);wheels(eng.wheels,ex/S)
  let x=ex-S*2.6;const fallAt=tall?-.2:1.5;carts.forEach((c,i)=>{const w=c.w*L,cx=x-gap-w/2,near=cx-w/2<W/2+3&&cx+w/2+gap>-W/2-4;c.visible=links[i].visible=near;const last=i==5,d=last?clamp((cx-fallAt+L*.8)/(L*.8)):0,f=last?bounce(d):0;c.scale.setScalar(L);c.position.set(-cx,fl,0);c.body.rotation.set(0,0,0);c.body.position.set(0,0,0);c.rotation.set(0,Math.sin(cx*.9+i)*.02,0)
      if(last){/* tips over its back wheels, then comes along on its side */const pv=c.w/2-.02,q=f*PI/2;c.body.rotation.z=-q;c.body.position.set(pv-pv*Math.cos(q),pv*Math.sin(q),0);if(d>=1){c.body.position.y+=Math.abs(Math.sin(cx*5))*.012;c.rotation.y=-.06-Math.sin(cx*1.7)*.05}
        const on=d>=1;streak.visible=near&&on;if(on){const xs=fallAt-L*.7,xe=cx-w*.3,l=Math.max(.1,xe-xs);streak.scale.set(l,1,L*.28);streak.position.set(-(xs+xe)/2,fl+.004,.1);streak.material.uniforms.l.value=l}}
      c.rotation.z=last?0:Math.sin(cx*2.6+i*2)*.012;wheels(c.body.wheels,last&&d>.5?-tm*2.5:-cx/L)
      if(near){const y0=fl+.18*L,ya=i?y0:hy,xb=cx+w/2+.05*L,q=last?-c.body.rotation.z:0,ex0=-(c.w/2+.055),yb=last?fl+(-ex0*Math.sin(q)+.18*Math.cos(q)+c.body.position.y)*L:y0,xc=last?cx-(ex0*Math.cos(q)+.18*Math.sin(q)+c.body.position.x)*L:xb,sg=(last?lerp(.10,.0,f):.10)*L*.4,hx=i?x+.05*L*-1:ex-S*2.78;links[i].set([[-hx,ya,0],[-lerp(hx,xc,.33),lerp(ya,yb,.33)-sg,0],[-lerp(hx,xc,.66),lerp(ya,yb,.66)-sg,0],[-xc,yb,0]])}
      x=cx-w/2})}
const wheels=(L,d)=>L.forEach(q=>{q.children[0].rotation.y=0;q.rotation.z=-(d/q.r)*(q.rotation.y>1?-1:1)})

/* ---------- 5. Again ---------- */
const BE=[.10,.62]
function again(t){const H=D.hits,N=H.length,u=(t-BE[0])/(BE[1]-BE[0])*N,k=Math.floor(u),f=u-k,zoom=seg(t,.90,1);view({vh:lerp(need(tall?4.6:16.2,10),9.6,ease(seg(t,.1,.6))),el:lerp(-3,0,sst(.55,.68,t)),az:lerp(-6,6,seg(t,0,.62))*(1-sst(.6,.68,t)),mx:1-sst(.6,.7,t)})
  const fl=seg(t,.64,.86),nf=D.flood.length,cnt=fl*nf;
  if(cnt<nf){wall.position.z=-1.1;D.rails.forEach(r=>{r.visible=true;r.position.z=-.75;r.position.y=0;r.rotation.z=r.position.x>0?.05:-.05});D.bars.forEach((b,i)=>{let h1=-1;for(let j=0;j<N;j++)if(H[j].i==i&&j<=k)h1=j;const since=h1<0?9:(u-h1),z=since<2.2?-Math.sin(since*9)*Math.exp(-since*2.6)*.36:0;b.visible=true;b.position.set(0,b.y0+(1-bounce(seg(t,-.06+i*.012,.05+i*.012)))*12,z+(1-seg(t,-.06+i*.012,.05+i*.012))*i*.6);b.rotation.set(z*.12,0,z*.03*(i%2?1:-1))})
    H.forEach((q,j)=>{const a=u-j;q.p.visible=a>0;if(a>0){const c=tall?.86:1.18;const e=1+Math.exp(-a*6)*.16;q.p.scale.setScalar(c*e)}})
    beat.forEach((m,n)=>{/* two sticks, taking turns */const mine=j=>j%2==n;let j=k;if(!mine(j))j=k+1;const pj=j-2,to=H[clamp(j,0,N-1)],fr=H[clamp(pj,0,N-1)];if(!to)return;const ph=(u-pj)/2,e=ease(clamp((ph-.12)/.7)),gone=seg(t,BE[1],BE[1]+.05),come=seg(t,.0,.08),Sx=tall?.52:.82;const hx=lerp(fr.x,to.x,e)+(tall?(n?.9:-.9):(n?1:-1)*3.05*(to.x*(n?1:-1)>0?1:1)),hy=lerp(fr.b.y0,to.b.y0,e);const lift=ph>.88?1-((ph-.88)/.12)**2:ph<.14?out(ph/.14):1,hz=.21+.72*Sx+lift*(tall?1.6:2.6)+(1-come)*9+gone*14
        m.visible=gone<1&&t<.7;m.scale.setScalar(Sx);m.position.set(hx,hy-gone*8,hz);m.rotation.set(0,0,0);E0.set(118*rad-lift*.42,0,(n?-1:1)*(tall?-.22:-.42),'ZXY');m.quaternion.setFromEuler(E0)})}
  /* then rows and rows of it */
  const rh=cs.vh/nf*1.02,VW=cs.vh*asp;D.flood.forEach((g,i)=>{const o=[2,0,4,1,3,6,5].filter(v=>v<nf).indexOf(i),v=clamp(cnt-o);if(v<=0)return;g.visible=true;const e=back(v*2.5),y=cs.vh*.51-rh*(i+.5);g.position.set(0,y,1.2);g.scale.y=Math.max(.001,e);g.b.scale.set(VW*1.4,rh,1);const c=rh*.80;g.t.scale.setScalar(c);const sl=(t-.64)*(i%2?-1:1)*(tall?9:16);g.t.position.set(sl*(1-zoom*.0)+(i%2?2:-2),-c*.5,0)})
  if(zoom>0){/* into the white of one letter, until it goes quiet */const m=D.flood[2],c=m.t.scale.x,ix=(textW('AGA',.05)+.05+wid('I')/2-m.t.w/2+(textW('AGAIN',.05)+.05+.36+.05)*(tall?1:1))*c+m.t.position.x,e=zoom*zoom*(3-2*zoom),z=Math.exp(-zoom*7.2)*1+0;cs.x=lerp(0,ix,out(clamp(zoom*2.2)));cs.y=lerp(0,m.position.y,out(clamp(zoom*2.2)));cs.z=1.2;cs.vh*=Math.max(.004,z)}}

/* ---------- 6. It has gone quiet ---------- */
const WR=[.17,.80]
function wax(t){const k=seg(t,...WR),S=tall?.62:1.02;view({vh:need(tall?4.6:17.2,10),az:lerp(-5,4,t),el:lerp(2,-1,t),mx:1.2});wall.visible=false;D.wall.visible=true;D.wall.material.u.uK.value=k*1.0001-(k<=0?1:0)
  skirt.visible=true;skirt.scale.set(60,1.5,.5);skirt.position.set(0,tall?-4.55:-5.1,.25)
  const inn=ease(seg(t,.10,WR[0])),off=seg(t,WR[1]+.015,.93),[x,y,up,an]=penAt(k),pr=k>0&&k<1?1:0;cray.visible=t>.08&&off<1;if(cray.visible){const X=lerp(W*.6,x,inn),Y=lerp(y+2,y,inn),z=(1-inn)*4+up*.7;cray.scale.setScalar(S);cray.position.set(X+off*(tall?.6:2.4),Y+arc(clamp(off*1.2))*.8*(off<.83?1:1)-off*off*15,z+.02+off*2.6);
    P0.set(.50+.07*Math.cos(an)*pr,-.60+.05*Math.sin(an)*pr,.62).normalize();cray.quaternion.setFromUnitVectors(P1.set(0,1,0),P0);Q0.setFromAxisAngle(P1,k*5+.6);cray.quaternion.multiply(Q0);if(off){Q0.setFromAxisAngle(P1.set(0,0,1),-off*2.4);cray.quaternion.premultiply(Q0)}}
  const m=D.crumb,n=m.count,cx0=tall?-99:-W/2+2.75;m.visible=true;for(let i=0;i<n;i++){const ki=(i+.5)/n*.98,a=(k-ki)*(tall?9:9);let sc=0;if(a>0){const q=penAt(ki);const r=(.025+.05*hs(i)**2)*(tall?.6:1.15),fall=a*a*14+a*1.2,x1=q[0]+(hs(i+3)-.5)*D.wr*2.2+a*(hs(i+5)-.5)*1.5*(a<1?1:1/a),y1=q[1]-D.wr*.6-fall;const lie=(tall?-3.8:-4.35)+r*.7,stay=i%5==0;P0.set(stay?q[0]+(hs(i+3)-.5)*D.wr*2.6:Math.max(x1,lerp(-99,cx0,clamp(a*4))),stay?q[1]-(hs(i)-.5)*D.wr*2.4:Math.max(lie,y1),stay?r*.5:lerp(.1,.12+.3*hs(i+8),clamp(a)));sc=r;Q0.setFromEuler(E0.set(hs(i)*6+Math.min(a,1)*5,hs(i+1)*6,hs(i+2)*6))}m.setMatrixAt(i,M4.compose(P0,Q0,S1.set(sc,sc*(.5+.5*hs(i+6)),sc*.7)))}m.instanceMatrix.needsUpdate=true}

/* ---------- 7. Your turn ---------- */
function yours(t){view({vh:need(tall?4.6:13,10),el:tall?7:5,y:tall?3.05:4.15,az:tall?-7:-9,mx:.35});ground(0)}

/* ---------- 8. Nearly ---------- */
const SHUT=[.50,.58,.66]
function away(t){const[bw,bh,bd]=BOX(+tall),lt=.4,pt=lerp(0,RL.end,seg(t,.02,.46)),rel=seg(t,.86,.985),pin=ease(seg(t,.68,.76))*(1-ease(seg(t,.80,.87)));ground(0)
  view({el:lerp(tall?24:21,tall?9:8,ease(seg(t,.48,.68))),az:lerp(-16,tall?-10:-9,seg(t,0,.6))*(1-pin*.75),x:tall?0:lerp(-1.15,.55,ease(seg(t,.5,.68)))*(1-pin),y:lerp(tall?2.9:2.45,bh/2+(tall?.7:lerp(-.15,.4,pin)),ease(seg(t,.5,.7))),z:bd/2*pin,vh:lerp(need(bw*(tall?1.12:1.26),tall?11:lerp(11,9.3,ease(seg(t,.48,.68)))),D.box.word*D.box.ww*1.14/asp,pin),mx:1-pin*.7})
  D.box.visible=true;const thump=t<.06?(1-bounce(seg(t,-.02,.05)))*12:0;D.box.position.y=thump
  /* the lid: down, caught on a corner, up a bit, down properly. Then the crack */
  const open=-1.92,j=tall?.21:.235,k1=seg(t,.46,SHUT[0]),k2=seg(t,SHUT[0],SHUT[1]),k3=seg(t,.60,SHUT[2]);let a=k1<1?lerp(open,-j,k1*k1):k2<1?-j-arc(clamp(k2*1.35))*.34-arc(clamp((k2-.74)/.26))*.08:lerp(-j,0,k3*k3);
  const cr=ease(seg(t,.85,.885))*(1-seg(t,.925,.94)**2);a-=cr*(tall?.17:.13);D.box.lid.rotation.x=a
  const press=(p,r)=>{if(t>.47&&p.y<20)p.y=Math.min(p.y,bh+Math.tan(clamp(-a,0,1.2))*(p.z+bd/2)-r*.95)}
  const shown=t<.70;if(shown){crowdAt(D.load,RL,pt,press);for(const[o,i]of D.odd){o.visible=RL.at(i,pt,o.position,o.quaternion);press(o.position,o.scale.x)}const[ei,es]=D.eng;eng.visible=RL.at(ei,pt,eng.position,eng.quaternion);eng.scale.setScalar(es);press(eng.position,es*3.3);if(eng.visible)eng.wheels.forEach((q,i)=>q.rotation.z=tm*(i%2?5:-4)*(1-seg(t,.3,.5)))}
  const ls=tall?.70:1.15,l=D.last,lk=seg(t,.60,SHUT[2]);if(t>.30&&t<.69){l.visible=true;l.scale.setScalar(ls);const dn=bounce(seg(t,.30,.40));l.position.set(bw*(tall?.22:.27),bh+ls*.36+(1-dn)*9-lk*ls*1.2,bd/2-.05*ls-lk*.55);l.rotation.set(.22,.16,.40+Math.sin(tm*20)*.03*(k2>0&&k2<1?1:0))}
  /* one ball */
  if(t>.86){const r=tall?.50:.72,x0=tall?.35:1.2,u=rel,hz=bd/2,a1=seg(u,0,.24),a2=seg(u,.24,.46),a3=seg(u,.46,1);let y=bh+r*.2,z=hz-1.2*r,x=x0;if(a1<1&&a2<=0){z=lerp(hz-1.3*r,hz+.75*r,ease(a1));y=bh+r*.62+.14*Math.sin(a1*PI);x=x0}else{const fz=hz+.75*r+(tall?1.7:1.6)*ease(clamp(a2*.7+a3*.6));z=fz;const y0=bh+r*.62;y=a2<1?lerp(y0,r,a2*a2):r+(a3<.3?arc(a3/.3)*1.0:a3<.5?arc((a3-.3)/.2)*.4:a3<.62?arc((a3-.5)/.12)*.12:0);x=x0+(tall?.42:3.6)*out(clamp(a3))+a2*.4}
    redBall.visible=true;redBall.scale.set(r,r*(a1<1&&a1>0?.94:1),r);redBall.position.set(x,y,z);redBall.rotation.set((z-hz)/r,0,-(x-x0)/r)}}

const SP={},spr=(k,t,K=190,c=11)=>{const o=SP[k]??={x:t,v:0};const n=dt>.02?2:1,d=dt/n;for(let i=0;i<n;i++){o.v+=((t-o.x)*K-o.v*c)*d;o.x+=o.v*d}return o.x}
const SC=[tidy,heap,dark,stack,haul,again,wax,yours,away],LAST=8
/* the running order: when the colour drops, when things land */
const BG=[[0,'yellow'],[1.10,'pink',1],[2,'night'],[2+HIT,'ow',1],[3,'green'],[4,'sky'],[5,'red'],[6,'white',1],[7,'blue'],[8,'yellow']]
const HITS=[[.50,.1,'tick'],[.82,.15,'tick'],[1.03,0,'roll'],[1.105,1.6,'thud'],[1.17,.7,'knock'],[1.23,.7,'knock'],[1.29,.7,'knock'],[1.36,.9,'crash'],[1.52,1,'pour'],[1.66,1,'pour'],[1.76,.6,'pour'],[2.0,0,'switch'],[2.2,.7,'pad'],[2+HIT,3,'ow'],...[0,1,2,3,4].map(i=>[2.52+(i+.72)*.092,.5,'pad']),
 ...WIN.flatMap(([a,b],k)=>[...[0,1,2,3,4].map(n=>[3+a+.01+n*.036+.018,.45,'ring']),...(k<2?[[3+b-.04,0,'whip']]:[])]),[4.17,.4,'twang'],[4.24,0,'trundle'],[4.36,0,'trundle'],[4.5,0,'trundle'],[4.64,0,'trundle'],[4.78,0,'trundle'],...[.64,.68,.72,.76,.80,.83,.86].map((a,i)=>[5+a,.8,'xylo',i]),[6.2,0,'scribble'],[6.29,0,'scribble'],[6.38,0,'scribble'],[6.47,0,'scribble'],[6.56,0,'scribble'],[6.65,0,'scribble'],[6.74,0,'scribble'],[6.93,.3,'thud'],[8.04,.8,'thud'],[8.1,0,'pour'],[8.2,.3,'pour'],[8.3,.3,'pour'],[8+SHUT[0],1,'knock'],[8.56,.4,'knock'],[8+SHUT[2],2.6,'slam'],[8.855,0,'creak'],[8.918,.25,'drop'],[8.94,.3,'knock']]
const cur={k:'yellow'};let wt=0,first=true
function colour(s,d,dir){let e=BG[0];for(const b of BG)if(s>=b[0])e=b;const k=e[1];if(wt>0){wt+=d;const q=clamp(wt/.42);U.w.value=Math.max(.0001,bounce(q));if(q>=1){U.a.value.copy(U.b.value);U.w.value=0;wt=0}}
  if(k!=cur.k){if(wt>0){U.a.value.copy(U.b.value);wt=0;U.w.value=0}cur.k=k;U.b.value.copy(col(k));U.up.value=dir<0?1:0;if(e[2]||first||dir<0&&k=='red')U.a.value.copy(U.b.value);else wt=.001;root.dataset.bg=k}}

/* camera and light */
function aim(){const az=(cs.az+mouse.sx*2.2*cs.mx)*rad,el=(cs.el-mouse.sy*1.5*cs.mx)*rad,Dd=cs.vh/2/TF,jy=shake*cs.vh*.05;cam.position.set(cs.x+Math.sin(az)*Math.cos(el)*Dd,cs.y+Math.sin(el)*Dd-jy,cs.z+Math.cos(az)*Math.cos(el)*Dd);cam.up.set(0,1,0);cam.lookAt(cs.x,cs.y-jy,cs.z);cam.rotateZ(cs.roll*rad);cam.aspect=asp;cam.near=Math.min(.4,Dd*.3);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  const k=Math.max(.6,cs.vh/10),X=Math.max(7,cs.vh*asp/k/2+3)*k,Y=9*k,c=sun.shadow.camera;sun.target.position.set(cs.x,cs.y,0);sun.position.copy(sun.target.position).addScaledVector(SD,k);if(Math.abs(c.right-X)>.02*k||Math.abs(c.top-Y)>.02*k){Object.assign(c,{left:-X,right:X,top:Y,bottom:-Y,near:1*k,far:64*k});c.updateProjectionMatrix();sun.shadow.normalBias=.02*k}
  sun.color.copy(night?MOON:DAY);sun.intensity=night?1.9:SUN[1];scene.environmentIntensity=night?.30:.62;shm.opacity=night?.72:.36;shm.color.set(night?'#02051c':'#1c0d08')}

/* page plumbing */
const secs=$$('main section'),tops=[],lens=[],timed=$$('[data-a]').map(e=>({e,a:+e.dataset.a,b:+e.dataset.b,o:-1}));secs.forEach(q=>q.style.setProperty('--h',q.dataset.h))
let last=0,dirty=90,lastIn=performance.now(),extra=0
function read(){const y=scrollY;let i=0;while(i<LAST&&y>=tops[i+1])i++;sT=i+clamp((y-tops[i])/lens[i],0,.99999);extra=Math.max(0,y-tops[LAST]-lens[LAST]);gl.domElement.style.transform=extra?`translateY(${-extra}px)`:'';lastIn=performance.now();dirty=60}
let pend=0
async function size(){w=innerWidth;h=gl.domElement.clientHeight||innerHeight;asp=w/h;const oW=W;W=10*asp;const was=tall,nt=asp<.85;if(!RUN['heap'+(+nt)]){const p=++pend;await runs(+nt);if(p!=pend)return;return size()}tall=nt;gl.setPixelRatio(dpr);gl.setSize(w,h,false);buf.setSize(gl.domElement.width,gl.domElement.height);secs.forEach((q,i)=>{tops[i]=q.offsetTop;lens[i]=q.offsetHeight});lens[LAST]-=innerHeight
  if(was!==tall)build();read()}
const at=v=>{const i=Math.min(LAST,Math.floor(v));return tops[i]+lens[i]*(v-i)},goto=v=>scrollTo(0,at(v));window.__go=goto;window.__st=()=>({s,sT,dpr,say:$('#say').textContent,calls:gl.info.render.calls,tower:D.tower.state()})
$$('[data-go]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();goto(+a.dataset.go);if(e.detail)a.blur()}))

/* hands */
const snB=$('#snd'),showSnd=()=>{const on=snd.live();snB.textContent=on?'Sound on':'Sound off';snB.setAttribute('aria-pressed',on)}
snB.onclick=()=>{const was=snd.live();snd.unlock();snd.mute(was);showSnd();setTimeout(()=>snd.play('knock'),60)}
const ray=new T.Raycaster,nd=e=>new T.Vector2(e.clientX/w*2-1,1-e.clientY/h*2),toy=()=>s>6.97&&s<7.97
let grab=null;const say=$('#say')
const onToy=e=>{if(!toy())return null;ray.setFromCamera(nd(e),cam);return D.tower.pick(ray)}
addEventListener('pointerdown',e=>{if(e.target.closest?.('a,button,footer'))return;snd.unlock();showSnd();lastIn=performance.now();dirty=300
  if(toy()){const p=onToy(e);grab={id:e.pointerId,x:e.clientX,y:e.clientY,t:tm,p,m:0};if(p){D.tower.hold(p);document.body.style.userSelect='none'}}
  else if(s<1&&s<.45){fix=.0001;kick(.15,'tick')}else kick(.25,'tick')},{passive:true})
/* a finger on a block moves the block; a finger anywhere else still scrolls the page */
addEventListener('touchstart',e=>{if(e.touches.length==1&&onToy(e.touches[0]))e.preventDefault()},{passive:false})
addEventListener('pointermove',e=>{mouse.x=e.clientX/w*2-1;mouse.y=1-e.clientY/h*2;mouse.on=e.pointerType!='touch';lastIn=performance.now();dirty=Math.max(dirty,40);if(!grab||grab.id!=e.pointerId){if(toy()&&mouse.on)gl.domElement.parentNode.style.cursor=onToy(e)?'grab':'crosshair';else gl.domElement.parentNode.style.cursor='';return}
  grab.m=Math.max(grab.m,Math.hypot(e.clientX-grab.x,e.clientY-grab.y));if(grab.p){ray.setFromCamera(nd(e),cam);D.tower.drag(ray)}},{passive:true})
const let1=e=>{if(!grab||e&&e.pointerId!=grab.id)return;const g=grab;grab=null;document.body.style.userSelect='';if(g.p){D.tower.drop();if(g.m<7&&tm-g.t<.4){if(g.p.age!=null)found(g.p.age);D.tower.poke(g.p,ray)}}else if(toy()&&e?.type=='pointerup'&&g.m<9){ray.setFromCamera(nd(e),cam);D.tower.fire(ray)}}
addEventListener('pointerup',let1,{passive:true});addEventListener('pointercancel',let1,{passive:true});document.addEventListener('pointerleave',()=>mouse.on=false)
const ages=$$('.ages a'),found=i=>{ages.forEach((a,j)=>a.classList.toggle('on',i==j))};ages.forEach((a,i)=>{const f=()=>{D.tower.hop(i);dirty=200;lastIn=performance.now()};a.addEventListener('pointerenter',f);a.addEventListener('focus',f)})
$$('.play,.ages').forEach(b=>b.addEventListener('focusin',()=>{if(!toy())goto(7.3)}));
const act=(id,f)=>$(id).onclick=()=>{snd.unlock();showSnd();lastIn=performance.now();dirty=400;f()};act('#knock',()=>D.tower.knock());act('#fire',()=>D.tower.fire());act('#restack',()=>{D.tower.reset(true)})
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||!toy()||e.target.closest?.('a,button'))return;const k=e.key.toLowerCase();if('ktr'.includes(k)&&k.length==1){$({k:'#knock',t:'#fire',r:'#restack'}[k]).click()}})

const warm=[.6,1.3,1.8,2.25,2.6,3.35,4.4,4.9,5.4,5.86,6.5,7.3,8.2,8.9];let wn=0
let raw=.016
function frame(now){requestAnimationFrame(frame);if(document.hidden||extra>h*.98||!D.tower){last=now;return}
  const idle=now-lastIn;if(idle>60000&&dirty<=0){last=now;return}
  if(idle>9000&&dirty<=0&&(frame.n=!frame.n))return
  raw=(now-last)/1000||.016;dt=Math.min(.05,raw);last=now;dirty--;tm+=dt;const pr=s;if(Math.abs(sT-s)>1.3||first)s=sT;else{s+=(sT-s)*(1-Math.exp(-dt*10));if(Math.abs(sT-s)<.0003)s=sT}
  if(Math.abs(s-pr)<1.2){for(const[a,k,n,z]of HITS)if(pr<a&&s>=a||pr>=a&&s<a)kick(k,n,z);const N=D.hits.length,q=v=>Math.floor((v-5-BE[0])/(BE[1]-BE[0])*N),a=q(pr),b=q(s);if(a!=b&&Math.max(a,b)>=0&&Math.min(a,b)<N){const z=D.hits[clamp(b,0,N-1)];kick(.55,'xylo',7-z.i-z.j)}}
  shv+=(-shake*260-shv*15)*dt;shake+=shv*dt;if(fix>0){fix+=dt;if(fix>1.1){fix=0;snd.play('tick')}}
  mouse.sx+=((mouse.on?mouse.x:0)-mouse.sx)*(1-Math.exp(-dt*4));mouse.sy+=((mouse.on?mouse.y:0)-mouse.sy)*(1-Math.exp(-dt*4))
  colour(s,dt,s-pr);first=false;things.forEach(o=>o.visible=false);dyn.forEach(o=>o.visible=false);wall.visible=true;wall.position.z=0;floor.visible=false;night=0
  if(++wn>2&&warm.length){const v=warm.shift(),i=Math.floor(v);SC[i](v-i);aim();gl.setRenderTarget(buf);gl.render(scene,cam);things.forEach(o=>o.visible=false);dyn.forEach(o=>o.visible=false);wall.visible=true;wall.position.z=0;floor.visible=false;night=0}
  const i=Math.min(LAST,Math.floor(s)),t=s-i;SC[i](t);if(D.tower.step(dt,i==7,t)){lastIn=now;dirty=Math.max(dirty,20)}aim()
  const line=D.tower.line;if(line!=say.textContent)say.textContent=line
  for(const o of timed){const v=clamp(Math.min((s-o.a)*50,(o.b-s)*50));if(v!=o.o){o.o=v;o.e.style.opacity=v;if(o.e.className.startsWith('cap'))o.e.style.visibility=v>.01?'visible':'hidden';else o.e.classList.toggle('off',v<.5)}}
  gl.setRenderTarget(buf);gl.render(scene,cam);window.__tri=gl.info.render.triangles;gl.setRenderTarget(null);gl.render(cpS,cam);tune();window.__fr=(window.__fr||0)+1}
/* drop resolution before dropping frames */
let acc=0,cnt=0,slowN=0,span=0;function tune(){if(raw>=.4)return;span+=raw;acc+=Math.min(raw,.1);cnt++;if(span<.9)return;const ms=acc/cnt*1000;acc=cnt=span=0;if(ms>20.5&&performance.now()-lastIn<6000){if(++slowN>1&&dpr>.8){dpr=Math.max(.8,dpr*(ms>34?.7:.86));slowN=0;size()}}else slowN=0}
addEventListener('scroll',read,{passive:true});let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(size,coarse?180:60)})
size().then(()=>{s=sT;requestAnimationFrame(frame);window.__ready=1})
}
