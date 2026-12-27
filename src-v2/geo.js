/* the workshop: a fretsaw (skin), a lathe (turn) and a plane (block). Everything on the page is cut with these three.
   ex.x = how far in from the painted edge (-1: bare wood), ex.y = shade, ex.zw = along / across */
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import G from './glyphs.json'
export const PI=Math.PI,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,seg=(x,a,b)=>clamp((x-a)/(b-a)),ease=t=>t*t*(3-2*t),sst=(a,b,x)=>ease(seg(x,a,b))
export const hs=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)}

/* distances: positive inside */
export function polyD(cs,x,y){let d=1e9,ins=false;for(const c of cs){const n=c.length;for(let i=0,j=n-2;i<n;j=i,i+=2){const ax=c[j],ay=c[j+1],bx=c[i],by=c[i+1],ex=bx-ax,ey=by-ay,wx=x-ax,wy=y-ay,t=clamp((wx*ex+wy*ey)/(ex*ex+ey*ey||1e-9)),qx=wx-ex*t,qy=wy-ey*t,q=qx*qx+qy*qy;if(q<d)d=q
  if((ay>y)!=(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)ins=!ins}}d=Math.sqrt(d);return ins?d:-d}
export const segD=(x,y,ax,ay,bx,by)=>{const ex=bx-ax,ey=by-ay,t=clamp(((x-ax)*ex+(y-ay)*ey)/(ex*ex+ey*ey));return Math.hypot(x-ax-ex*t,y-ay-ey*t)}
export const lineD=(p,x,y)=>{let d=1e9;for(let i=0;i<p.length-1;i++)d=Math.min(d,segD(x,y,...p[i],...p[i+1]));return d}
/* closed or open smooth curve through points of any dimension */
export function curve(P,n,closed){const m=P.length,k=P[0].length,o=[];for(let i=0;i<n;i++){const u=closed?i/n*m:i/(n-1)*(m-1),a=Math.min(Math.floor(u),closed?m-1:m-2),t=u-a,g=j=>closed?P[(j+m)%m]:P[clamp(j,0,m-1)],p0=g(a-1),p1=g(a),p2=g(a+1),p3=g(a+2),r=[]
  for(let c=0;c<k;c++)r.push(.5*(2*p1[c]+(p2[c]-p0[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t*t+(3*p1[c]-p0[c]-3*p2[c]+p3[c])*t*t*t));o.push(r)}return o}

/* at(u,v) gives the sheet, f(p,u,v) says how far inside the piece we are.
   o: closed (u wraps), lift, thick, round (soft edge), wall (how deep the side goes), flip, stitch (inset for a seam) */
export function skin(nu,nv,at,f,o={}){
  const{closed=false,lift=0,thick=.03,round=.03,wall=thick+lift,flip=false}=o,W=closed?nu:nu+1,N=W*(nv+1),P=new Float32Array(N*3),Q=new Float32Array(N*3),F=new Float32Array(N),UV=new Float32Array(N*2),OC=new Float32Array(N)
  const id=(i,j)=>j*W+(closed?(i+nu)%nu:i)
  for(let j=0;j<=nv;j++)for(let i=0;i<W;i++){const p=at(i/nu,j/nv),k=id(i,j);P[k*3]=p[0];P[k*3+1]=p[1];P[k*3+2]=p[2];F[k]=f?f(p,i/nu,j/nv):1;if(o.uv){const q=o.uv(p,i/nu,j/nv);UV[k*2]=q[0];UV[k*2+1]=q[1]}if(o.occ)OC[k]=o.occ(p,i/nu,j/nv)}
  const a=new T.Vector3,b=new T.Vector3,gt=(v,k)=>v.fromArray(P,k*3)
  for(let j=0;j<=nv;j++)for(let i=0;i<W;i++){const k=id(i,j),i0=closed?i-1:Math.max(0,i-1),i1=closed?i+1:Math.min(nu,i+1),c=new T.Vector3
    gt(a,id(i1,j)).sub(gt(c,id(i0,j)));gt(b,id(i,Math.min(nv,j+1))).sub(gt(c,id(i,Math.max(0,j-1))));a.cross(b).normalize();if(flip)a.negate();a.toArray(Q,k*3)}
  const pos=[],fd=[],idx=[],map=new Map,hgt=d=>lift+thick*(round>0?Math.sqrt(Math.max(0,1-(1-clamp(d/round))**2)):1),wp=[],wn=[],wi=[]
  const put=(p,n,d,x)=>{const h=hgt(d);pos.push(p[0]+n[0]*h,p[1]+n[1]*h,p[2]+n[2]*h);fd.push(d,x[2],x[0],x[1]);return pos.length/3-1},xt=k=>[UV[k*2],UV[k*2+1],OC[k]]
  const vert=k=>{let v=map.get(k);if(v===undefined){v=put([P[k*3],P[k*3+1],P[k*3+2]],[Q[k*3],Q[k*3+1],Q[k*3+2]],F[k],xt(k));map.set(k,v)}return v}
  const cuts={},cut=(p,q)=>{if(p>q)[p,q]=[q,p];const key=p*N+q;let v=map.get('c'+key);if(v===undefined){const t=clamp(F[p]/(F[p]-F[q]),.02,.98),l=(A,s)=>[lerp(A[p*3],A[q*3],t),lerp(A[p*3+1],A[q*3+1],t),lerp(A[p*3+2],A[q*3+2],t)],pp=l(P),n=l(Q);{const a=xt(p),b=xt(q);v=put(pp,n,0,a.map((z,c)=>lerp(z,b[c],t)))}cuts[v]=[pp,n];map.set('c'+key,v)}return v}
  const side=(u,v)=>{const s=wp.length/3;for(const w of[u,v]){const[p,n]=cuts[w];wp.push(p[0]+n[0]*lift,p[1]+n[1]*lift,p[2]+n[2]*lift);wp.push(p[0]+n[0]*(lift-wall),p[1]+n[1]*(lift-wall),p[2]+n[2]*(lift-wall))}wi.push(s,s+2,s+1,s+1,s+2,s+3)}
  const tri=(x,y,z)=>{const s=[x,y,z],inn=s.map(k=>F[k]>0),c=inn[0]+inn[1]+inn[2];if(!c)return;const e=(...v)=>flip?idx.push(v[0],v[2],v[1]):idx.push(...v),sd=(u,v)=>flip?side(v,u):side(u,v);if(c==3)return e(vert(x),vert(y),vert(z))
    const r=c==1?inn.indexOf(true):inn.indexOf(false),A=s[r],B=s[(r+1)%3],C=s[(r+2)%3],ab=cut(A,B),ac=cut(A,C)
    if(c==1){e(vert(A),ab,ac);sd(ac,ab)}else{const b=vert(B),c=vert(C);e(ab,b,c);e(ab,c,ac);sd(ab,ac)}}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const p=id(i,j),q=id(i+1,j),r=id(i+1,j+1),s=id(i,j+1);if((i+j)&1){tri(p,q,r);tri(p,r,s)}else{tri(p,q,s);tri(q,r,s)}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
  let out=g;if(wi.length&&wall>0){const w=new T.BufferGeometry;w.setAttribute('position',new T.Float32BufferAttribute(wp,3));w.setIndex(wi);w.computeVertexNormals();const e=[];for(let i=0;i<wp.length/3;i++)e.push(-1,i&1?.35:0,0,0);w.setAttribute('ex',new T.Float32BufferAttribute(e,4));g.setAttribute('ex',new T.Float32BufferAttribute(fd,4));out=join([g,w])}else g.setAttribute('ex',new T.Float32BufferAttribute(fd,4))
  return out}
export function join(gs){let n=0,k=0;for(const g of gs){n+=g.attributes.position.count;k+=g.index?g.index.count:g.attributes.position.count}
  const p=new Float32Array(n*3),q=new Float32Array(n*3),e=new Float32Array(n*4),ix=new Uint32Array(k);let a=0,b=0
  for(const g of gs){const c=g.attributes.position.count;p.set(g.attributes.position.array,a*3);q.set(g.attributes.normal.array,a*3);if(g.attributes.ex)e.set(g.attributes.ex.array,a*4);else if(g.attributes.uv){const v=g.attributes.uv.array;for(let i=0;i<c;i++){e[(a+i)*4+2]=v[i*2];e[(a+i)*4+3]=v[i*2+1]}}
    if(g.index)for(let i=0;i<g.index.count;i++)ix[b++]=g.index.array[i]+a;else for(let i=0;i<c;i++)ix[b++]=i+a;a+=c}
  const o=new T.BufferGeometry;o.setAttribute('position',new T.BufferAttribute(p,3));o.setAttribute('normal',new T.BufferAttribute(q,3));o.setAttribute('ex',new T.BufferAttribute(e,4));o.setIndex(new T.BufferAttribute(ix,1));return o}

/* ---------- letters, one unit tall ---------- */
export const wid=c=>c==' '?.36:G[c][0],GAP=.06
export const textW=(s,g=GAP)=>[...s].reduce((a,c)=>a+wid(c)+g,-g)
export const glyD=(c,x,y)=>polyD(G[c].slice(1),x,y)
/* flat painted type: exact outlines, no thickness */
const shapesOf=(c,ox=0,oy=0,k=1)=>{const rs=G[c].slice(1).map(r=>{const p=[];for(let i=0;i<r.length;i+=2)p.push(new T.Vector2(ox+r[i]*k,oy+r[i+1]*k));return p}),ar=rs.map(r=>T.ShapeUtils.area(r)),big=Math.sign(ar[ar.reduce((m,a,i)=>Math.abs(a)>Math.abs(ar[m])?i:m,0)]),out=[]
  rs.forEach((r,i)=>{if(Math.sign(ar[i])==big)out.push({s:new T.Shape(r),r})});rs.forEach((r,i)=>{if(Math.sign(ar[i])!=big){const h=out.find(o=>T.ShapeUtils.isClockWise(o.r)!==null&&inside(o.r,r[0]))||out[0];h.s.holes.push(new T.Path(r))}});return out.map(o=>o.s)}
const inside=(r,p)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i].y>p.y)!=(r[j].y>p.y)&&p.x<(r[j].x-r[i].x)*(p.y-r[i].y)/(r[j].y-r[i].y)+r[i].x)c=!c;return c}
export function flatText(s,g=GAP){let a=0;const sh=[];for(const c of s){if(c!=' ')sh.push(...shapesOf(c,a));a+=wid(c)+g}const q=new T.ShapeGeometry(sh,1);q.w=a-g;return q}
/* a sheet and its mirror image, back to back */
export function both(g){const h=g.clone(),p=h.attributes.position,n=h.attributes.normal,ix=h.index.array;for(let i=0;i<p.count;i++){p.setZ(i,-p.getZ(i));n.setZ(i,-n.getZ(i))}for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}return join([g,h])}
/* any outline sawn out of a board, both faces painted. f(x,y): inside distance */
export function saw(x0,x1,y0,y1,f,depth,o={}){const R=o.res||60,r=o.round||.012,nx=Math.round((x1-x0)*R),ny=Math.round((y1-y0)*R),one=skin(nx,ny,(u,v)=>[lerp(x0,x1,u),lerp(y0,y1,v),0],p=>f(p[0],p[1]),{lift:(o.one?0:depth*.5)-(o.one?0:r),thick:o.one?depth:r,round:r,wall:o.one?depth:depth*.5})
  return o.one?one:both(one)}
export const letterSaw=(c,depth,o={})=>saw(-.05,wid(c)+.05,-.05,1.06,(x,y)=>glyD(c,x,y),depth,{res:70,...o})
export const rrD=(x,y,hx,hy,r)=>{const a=Math.abs(x)-hx+r,b=Math.abs(y)-hy+r;return -(Math.min(Math.max(a,b),0)+Math.hypot(Math.max(a,0),Math.max(b,0))-r)}
/* turned on a lathe. P: outline [[radius,height,painted?]..] going up the outside; corners get a small chamfer */
export function turn(P,seg=64,o={}){const b=o.bevel??.02,loop=o.loop,n=P.length,Q=[];for(let i=0;i<n;i++){const p=P[i],a=loop?P[(i+n-1)%n]:P[i-1],c=loop?P[(i+1)%n]:P[i+1];if(!a||!c){Q.push([p[0],p[1],p[2],p[2]]);continue}
    const u=[a[0]-p[0],a[1]-p[1]],v=[c[0]-p[0],c[1]-p[1]],lu=Math.hypot(...u),lv=Math.hypot(...v),cs=(u[0]*v[0]+u[1]*v[1])/(lu*lv);if(cs<-.85){Q.push([p[0],p[1],p[2],p[2]]);continue}
    const d=Math.min(p[3]??b,lu*.45,lv*.45),A=[p[0]+u[0]/lu*d,p[1]+u[1]/lu*d],C=[p[0]+v[0]/lv*d,p[1]+v[1]/lv*d];for(let k=0;k<=4;k++){const t=k/4,w=1-t;Q.push([w*w*A[0]+2*w*t*p[0]+t*t*C[0],w*w*A[1]+2*w*t*p[1]+t*t*C[1],k<2?a[2]:p[2],p[2],k==2])}}
  if(loop)Q.push(Q[0]);const m=Q.length,L=[0];for(let i=1;i<m;i++)L.push(L[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const cor=L.filter((_,i)=>Q[i][4]),pos=[],nor=[],ex=[],ix=[]
  const N=[];for(let i=0;i<m-1;i++){const r=Q[i+1][0]-Q[i][0],y=Q[i+1][1]-Q[i][1],l=Math.hypot(r,y)||1;N.push([y/l,-r/l])}
  /* long flat runs get extra rings so wear can fade along them */
  for(let i=0;i<m-1;i++){const a=Q[i],c=Q[i+1],len=L[i+1]-L[i];if(len<1e-6)continue;const sm=(u,v)=>u&&v&&u[0]*v[0]+u[1]*v[1]>.55?[u[0]+v[0],u[1]+v[1]]:null,na=sm(N[i],N[i-1]||(loop&&N[m-2]))||N[i],nc=sm(N[i],N[i+1]||(loop&&N[0]))||N[i],st=Math.max(1,Math.min(o.runs||6,Math.round(len/(o.run||.06)))),pa=c[2]??a[2],s0=pos.length/3
    for(let k=0;k<=st;k++){const t=k/st,r=lerp(a[0],c[0],t),y=lerp(a[1],c[1],t),l=L[i]+len*t;let nx=lerp(na[0],nc[0],t),ny=lerp(na[1],nc[1],t);const q=Math.hypot(nx,ny);nx/=q;ny/=q;let d=9;for(const z of cor)d=Math.min(d,Math.abs(z-l));for(let j=0;j<=seg;j++){const f=j/seg*2*PI,C=Math.cos(f),S=Math.sin(f);pos.push(r*C,y,r*S);nor.push(nx*C,ny,nx*S);ex.push(pa?d:-1,0,j/seg,l)}}
    for(let k=0;k<st;k++)for(let j=0;j<seg;j++){const p=s0+k*(seg+1)+j,q=p+1,r=p+seg+1,s=r+1;ix.push(p,r,q,q,r,s)}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('ex',new T.Float32BufferAttribute(ex,4));g.setIndex(ix);return g}
/* planed square, edges eased. The surface shader works out the edges itself (BOX) */
export function block(w,h,d,r=.035,n=3){const g=new RoundedBoxGeometry(w,h,d,n,r),q=join([g]),e=q.attributes.ex;for(let i=0;i<e.count;i++)e.setXYZW(i,1,0,0,0);q.half=[w/2,h/2,d/2];return q}
export const place=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(s,s,s)))
export const bare=g=>{const e=g.attributes.ex;for(let i=0;i<e.count;i++)e.setX(i,-1);return g}
