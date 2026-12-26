import * as T from 'three'
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'
import GL from './glyphs.json'
export const PI=Math.PI,TAU=PI*2,rad=PI/180,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const C={red:'#d93a20',sun:'#f7ab00',leaf:'#238a4a',sky:'#2b93d1',ink:'#22336b',pink:'#f08ba6',milk:'#fcf1dc'}

/* every moving part hangs on one of these */
export const spring=(x=0,k=120,c=14)=>({x,v:0,t:x,k,c,step(d){this.v+=((this.t-this.x)*this.k-this.v*this.c)*d;this.x+=this.v*d;return Math.abs(this.v)+Math.abs(this.t-this.x)},set(x){this.x=this.t=x;this.v=0}})

/* ---- wood and milk paint, painted once by the GPU into two repeating textures ---- */
const NOISE=/*glsl*/`varying vec2 q;
float hs(vec2 i){return fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453);}
float pn(vec2 p,vec2 per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,per),b=mod(i+1.,per);
 return mix(mix(hs(a),hs(vec2(b.x,a.y)),f.x),mix(hs(vec2(a.x,b.y)),hs(b),f.x),f.y);}
float nn(vec2 u,vec2 f){return pn(u*f,f);}`
const WOOD=NOISE+/*glsl*/`void main(){
 float r=floor(q.y*4.),v=fract(q.y*4.);vec2 u=vec2(q.x+hs(vec2(r,3.)),q.y);float k=hs(vec2(r,9.));
 float w=nn(u+vec2(0.,k),vec2(3.,8.))+.5*nn(u,vec2(7.,20.))+.16*nn(u,vec2(26.,60.));
 float band=v*4.+w*4.6+k*7.,f=fract(band);
 float late=smoothstep(.25,.93,f)*(1.-smoothstep(.93,1.,f));
 float fib=nn(u,vec2(40.,900.))*.6+nn(u,vec2(90.,480.))*.4;
 float fleck=smoothstep(.79,.9,nn(u,vec2(210.,420.)))*.5+smoothstep(.84,.93,nn(u+.31,vec2(120.,700.)))*.5;
 vec3 c=mix(vec3(.80,.52,.268),vec3(.565,.300,.118),late*.52+(fib-.5)*.36);
 c*=1.-fleck*.2;c*=mix(.93,1.05,k)*(.96+.08*nn(u,vec2(5.,9.)));
 c*=1.-.6*smoothstep(.0045,.0012,min(v,1.-v)*.75);
 gl_FragColor=vec4(c,1.);}`
const PAINT=NOISE+/*glsl*/`void main(){float a=nn(q,vec2(14.,240.)),b=nn(q,vec2(9.,11.)),c=nn(q+.4,vec2(60.,500.));
 float g=.93+.07*b-.075*a*a-.10*smoothstep(.78,.95,c);gl_FragColor=vec4(vec3(g),1.);}`
const M={}
export function bake(gl){
  const s=new T.Scene(),cam=new T.Camera(),m=new T.Mesh(new T.PlaneGeometry(2,2));s.add(m);m.frustumCulled=false
  const run=(f,w,h)=>{const t=new T.WebGLRenderTarget(w,h,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:8})
    m.material=new T.ShaderMaterial({toneMapped:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:f});gl.setRenderTarget(t);gl.render(s,cam);gl.setRenderTarget(null);m.material.dispose();return t.texture}
  M.wood=run(WOOD,2048,2048);M.paint=run(PAINT,1024,1024)}
const memo={}
export const wood=(tint='#fff',o={})=>memo['w'+tint+JSON.stringify(o)]??=new T.MeshStandardMaterial({color:tint,map:M.wood,bumpMap:M.wood,bumpScale:1.2,roughness:.66,...o})
export const paint=(c,o={})=>memo['p'+c+JSON.stringify(o)]??=new T.MeshStandardMaterial({color:c,map:M.paint,roughness:.42,...o})
export const metal=()=>memo.m??=new T.MeshStandardMaterial({color:'#c9ccd2',metalness:1,roughness:.28})

/* grain runs through the piece: project the texture along each face instead of stretching it */
let seed=1;export const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
export function grain(g,up=false,fixed){
  if(g.index)g=g.toNonIndexed();const p=g.attributes.position,uv=new Float32Array(p.count*2),a=V(),b=V(),c=V(),n=V(),ox=fixed?0:rnd(),oy=fixed?0:rnd()
  for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);n.copy(b).sub(a).cross(c.sub(a));const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z)
    for(let j=i;j<i+3;j++){a.fromBufferAttribute(p,j);let s,t;if(z>=x&&z>=y){s=a.x;t=a.y}else if(y>=x){s=a.x;t=a.z}else{s=a.z;t=a.y}if(up)[s,t]=[t,s];uv[j*2]=s/20+ox;uv[j*2+1]=t/12+oy}}
  g.setAttribute('uv',new T.BufferAttribute(uv,2));return g}

export function mesh(g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
export const group=(...k)=>{const g=new T.Group();k.length&&g.add(...k);return g}

/* ---- outlines ---- */
export function round(pts,r){const s=new T.Shape(),n=pts.length
  for(let i=0;i<n;i++){const p=pts[i],a=pts[(i+n-1)%n],b=pts[(i+1)%n],R=Array.isArray(r)?r[i%r.length]:r,la=Math.hypot(a[0]-p[0],a[1]-p[1]),lb=Math.hypot(b[0]-p[0],b[1]-p[1]),q=Math.min(R,la*.49,lb*.49)
    const A=[p[0]+(a[0]-p[0])*q/la,p[1]+(a[1]-p[1])*q/la],B=[p[0]+(b[0]-p[0])*q/lb,p[1]+(b[1]-p[1])*q/lb];i?s.lineTo(...A):s.moveTo(...A)
    s.bezierCurveTo(lerp(A[0],p[0],.56),lerp(A[1],p[1],.56),lerp(B[0],p[0],.56),lerp(B[1],p[1],.56),...B)}s.closePath();return s}
export const box=(w,h,r=.12)=>round([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],r)
export const disc=r=>{const s=new T.Shape();s.absarc(0,0,r,0,TAU);return s}
export const arch=(w,h)=>{const s=new T.Shape(),r=w/2,q=.14;s.moveTo(-r,-h/2+q);s.quadraticCurveTo(-r,-h/2,-r+q,-h/2);s.lineTo(r-q,-h/2);s.quadraticCurveTo(r,-h/2,r,-h/2+q);s.lineTo(r,h/2-r);s.absarc(0,h/2-r,r,0,PI);s.closePath();return s}
export const star=(R,k=1)=>round(Array.from({length:10},(_,i)=>{const a=PI/2+i*PI/5,r=i%2?R*.56:R;return[Math.cos(a)*r*k,Math.sin(a)*r*k]}),[R*.2,R*.1])
export const tri=(R)=>round([0,1,2].map(i=>[Math.cos(PI/2+i*TAU/3)*R,Math.sin(PI/2+i*TAU/3)*R]),R*.24)
export const heart=R=>{const s=new T.Shape();s.moveTo(0,-R*.95);s.bezierCurveTo(-R*.4,-R*.55,-R*1.05,-R*.15,-R,R*.35);s.bezierCurveTo(-R*.95,R*.95,-R*.2,R*1.02,0,R*.45);s.bezierCurveTo(R*.2,R*1.02,R*.95,R*.95,R,R*.35);s.bezierCurveTo(R*1.05,-R*.15,R*.4,-R*.55,0,-R*.95);return s}
export const cog=(n,m,hole=0)=>{const R=n*m/2,p=[];for(let i=0;i<n;i++){const a=i/n*TAU,h=TAU/n;for(const[d,r]of[[-.30,R-m*1.02],[-.15,R+m*.86],[.15,R+m*.86],[.30,R-m*1.02]])p.push([Math.cos(a+d*h)*r,Math.sin(a+d*h)*r])}
  const s=round(p,m*.3);if(hole){const q=new T.Path();q.absarc(0,0,hole,0,TAU);s.holes.push(q)}return s}
export const shift=(s,x,y)=>new T.Path(s.getPoints(18).map(p=>p.set(p.x+x,p.y+y)))

/* a sawn piece: painted face, bare wood where the saw went */
export function saw(shape,d=.2,{face=wood(),side=wood('#f3dcc0'),b=.045,up=false,seg=14,fixed=false}={}){
  let g=new T.ExtrudeGeometry(shape,{depth:d-2*b,bevelSize:b,bevelOffset:-b,bevelThickness:b,bevelSegments:3,curveSegments:seg});g.translate(0,0,b)
  const gr=g.groups;g=toCreasedNormals(g,.7);g.groups=gr;grain(g,up,fixed);return mesh(g,[face,side])}
export const turn=(pts,m,seg=36,up=true)=>mesh(grain(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),seg),up),m)
export const ball=(r,m,seg=28)=>mesh(grain(new T.SphereGeometry(r,seg,seg*.6|0)),m)
export const rod=(r,l,m,seg=20)=>mesh(grain(new T.CylinderGeometry(r,r,l,seg),true),m)
export const ringG=(R,t,m,flat=1)=>{const o=mesh(grain(new T.TorusGeometry(R,t,14,40)),m);o.scale.z=flat;return o}
export const peg=(r,h,m)=>{const e=r*.35;return turn([[0,0],[r,0],[r,h-e],[r*.94,h-e*.45],[r*.75,h-e*.1],[0,h]],m)}  // axis y
export const lie=o=>{o.rotation.x=PI/2;return o}                                                                          // y axis to the viewer

/* the hollow behind an opening */
export function hollow(shape,color,z0=-.46,z1=-1.5){
  const pts=shape.getPoints(16);if(pts[0].distanceTo(pts.at(-1))<1e-4)pts.pop();if(T.ShapeUtils.isClockWise(pts))pts.reverse()
  const p=[],n=pts.length;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];p.push(a.x,a.y,z0,b.x,b.y,z1,b.x,b.y,z0,a.x,a.y,z0,a.x,a.y,z1,b.x,b.y,z1)}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g=grain(toCreasedNormals(g,.7))
  const m=paint(color,{roughness:.8,side:T.DoubleSide}),w=mesh(g,m),b=mesh(grain(new T.ShapeGeometry(shape,16)),m,0,0,z1);w.castShadow=false;b.castShadow=false;return group(w,b)}

/* cut-out letters */
const shapes={}
const letter=ch=>shapes[ch]??=(()=>{const P=GL[ch].c.map(c=>{const s=new T.Shape();for(const[o,...a]of c)o=='M'?s.moveTo(...a):o=='L'?s.lineTo(...a):o=='Q'?s.quadraticCurveTo(...a):s.bezierCurveTo(...a);return s})
  const ar=P.map(s=>T.ShapeUtils.area(s.getPoints(6))),sg=Math.sign(ar.reduce((m,x)=>Math.abs(x)>Math.abs(m)?x:m,0)),out=P.filter((_,i)=>Math.sign(ar[i])==sg)
  P.forEach((s,i)=>{if(Math.sign(ar[i])!=sg){const q=s.getPoints(2)[0];(out.find(o=>{const b=new T.Box2().setFromPoints(o.getPoints(6));return b.containsPoint(q)})||out[0]).holes.push(s)}});return out})()
export function word(txt,size,d,faces,side){const g=group();let x=0;[...txt].forEach((ch,i)=>{const w=GL[ch].w;if(ch!=' '){const f=Array.isArray(faces)?faces[i%faces.length]:faces,m=saw(letter(ch),d/size,{face:f,side,b:.022,seg:8});m.scale.setScalar(size);m.position.x=x;g.add(m)}x+=w*size});g.children.forEach(c=>c.position.x-=x/2);g.w=x;return g}

/* soft dirt-and-shade under a piece that touches the board */
let soft;const softTex=()=>soft??=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.shadowColor='#fff';x.shadowBlur=26;x.shadowOffsetX=200;x.fillStyle='#fff';x.beginPath();x.roundRect(28-200,28,72,72,18);x.fill();return new T.CanvasTexture(c)})()
export const shade=(w,h,x=0,y=0,z=.012,o=.5)=>{const m=new T.Mesh(new T.PlaneGeometry(w*1.55,h*1.55),memo['s'+o]??=new T.MeshBasicMaterial({color:'#4b1f06',map:softTex(),transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(x,y,z);m.renderOrder=1;return m}
export const proxy=(g,x=0,y=0,z=0)=>{const m=new T.Mesh(g);m.position.set(x,y,z);m.visible=false;return m}
