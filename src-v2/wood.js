/* one surface for every toy: solid beech, sawn out of an imaginary tree so the rings run right through and the end grain
   turns up where it should, with a coat of paint that has been through a few children */
import * as T from 'three'
import {tex} from './tex.js'
export const C={yellow:'#ffc20e',pink:'#f79ab8',night:'#1a2f94',ow:'#f2331d',green:'#0b7a4c',sky:'#5fc0ee',red:'#e6301c',white:'#f4f3ee',blue:'#1b4fd8',cream:'#fbf1da',ink:'#1a130d',
  pblue:'#1d4bc4',pred:'#dd2c17',pyel:'#ffcb1f',pgrn:'#0c7d4e',pcrm:'#fff6e0'}
const LIB=`varying vec3 vLP,vLN;varying vec4 vEx;varying vec2 vIw;uniform sampler2D tA,tB;uniform vec3 uW1,uW2,uH,uPF;uniform float uWS,uRing,uWear;uniform mat3 normalMatrix;
vec3 dN=vec3(0.);float bmp=0.,rgh=0.;
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){const mat2 r=mat2(.8,.6,-.6,.8);float a=vn(p)*.5;p=r*p*2.1+3.;a+=vn(p)*.27;p=r*p*2.05+7.;return a+vn(p)*.23;}
vec3 GR(vec3 p){return GRAIN;}
vec3 wood(vec3 p,vec3 n,float sd,out vec3 g,out float en){vec3 q=GR(p),m=GR(n);q.x+=sd*13.7;q.yz+=vec2(sd*2.3-1.1,-1.2-fract(sd*3.7)*1.6);
 vec3 o=q;q.y+=.22*(vn(vec2(q.x*.42,sd*9.))-.5)+.05*(vn(vec2(q.x*1.2,q.z*1.6))-.5);q.z+=.22*(vn(vec2(q.x*.42+7.,sd*5.))-.5);
 float r=length(q.yz)*uRing;r+=.6*vn(vec2(r*.45,sd*3.));float f=fract(r),lw=smoothstep(.15,.9,f)*(1.-smoothstep(.9,1.,f))*(.35+.9*h2(vec2(floor(r),sd)));
 vec3 w=pow(abs(m),vec3(6.));w/=w.x+w.y+w.z;vec4 Y=texture2D(tA,vec2(o.x*.23,o.z*.95)),Z=texture2D(tA,vec2(o.x*.23+.4,o.y*.95+.3)),X=texture2D(tB,o.yz*1.05);
 float t=Y.a*w.y+Z.a*w.z;en=w.x;vec3 c=mix(uW1,uW2,lw*.5)*(.62+.72*t);c*=.93+.16*vn(vec2(q.x*.5,r*.5));
 float ry=atan(q.y,q.z)*90.;vec3 e=mix(uW1,uW2,.28+lw*.75)*(.42+.66*X.a)*(.95+.1*vn(vec2(ry,r*.6)));c=mix(c,e,en);
 /* slopes, back in the piece's own directions */
 vec3 s=w.y*vec3(Y.r-.502,0.,Y.g-.502)*vec3(.25,1.,1.)+w.z*vec3(Z.r-.502,Z.g-.502,0.)*vec3(.25,1.,1.)+w.x*vec3(0.,X.r-.502,X.g-.502);g=UNGR(s);return c;}
`
const CODE=`{vec3 p=vLP*uWS;vec3 g;float en;float sd=vIw.x;vec3 wd=wood(p,normalize(vLN),sd,g,en);
#ifdef BOX
 vec3 a=(uH-abs(vLP))*uWS;float mn=min(a.x,min(a.y,a.z)),mx=max(a.x,max(a.y,a.z)),ed=a.x+a.y+a.z-mn-mx;float on=dot(step(.72,abs(normalize(vLN))),uPF);
#else
 float ed=vEx.x*uWS,on=step(0.,vEx.x);
#endif
 on*=vIw.y;vec2 pq=p.xy+p.z*vec2(.73,.41)+sd*5.;float big=fb(pq*1.7),sm=fb(pq*13.);
 float lim=uWear*(.005+.012*sm+.13*pow(max(0.,big-.42),1.6)*(.35+1.3*sm));float chip=smoothstep(.785,.80,fb(pq*5.3+3.)*.72+big*.28)*step(.2,uWear);
 float pt=on*smoothstep(0.,.007,ed-lim)*(1.-chip);
 vec3 pc=diffuseColor.rgb;pc*=.93+.12*fb(pq*3.1);pc=mix(pc,pc*(.72+.62*wd.g/max(.05,uW1.g)),.30);pc*=1.-.18*smoothstep(.02,.0,ed-lim)*on;
 PRINT
 diffuseColor.rgb=mix(wd*mix(1.,.93,on),pc,pt);dN=g*mix(1.5+.5*en,.62,pt);bmp=pt*.004/uWS;rgh=mix(.10+.18*en,-.12+.10*sm,pt);diffuseColor.rgb*=1.-vEx.y;EXTRA}`
const AX={x:['p','s'],y:['p.yzx','s.zxy'],z:['p.zxy','s.yzx']}
/* o: grain x|y|z, scale (how big the tree is), box [half sizes], faces [x,y,z painted], wear, print (code that may repaint pc) */
export function wood(color,o={}){const{grain='x',scale=1,ring=8,box,faces=[1,1,1],wear=1,seed=0,on=1,print='',extra='',u={},tone=['#efcb9d','#bb834e'],...r}=o,m=new T.MeshStandardMaterial({color,roughness:.56,metalness:0,...r}),[ga,un]=AX[grain]
  m.u={uW1:{value:new T.Color(tone[0])},uW2:{value:new T.Color(tone[1])},uH:{value:new T.Vector3(...(box||[1,1,1]))},uPF:{value:new T.Vector3(...faces)},uWS:{value:scale},uRing:{value:ring},uWear:{value:wear},uSd:{value:new T.Vector2(seed,on)},...u}
  m.defines={...(box?{BOX:1}:{})}
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.u,{tA:{value:tex('fib')},tB:{value:tex('end')}})
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 ex;varying vec4 vEx;varying vec3 vLP,vLN;varying vec2 vIw;uniform vec2 uSd;\n#ifdef USE_INSTANCING\nattribute vec2 iw;\n#endif').replace('#include <begin_vertex>','#include <begin_vertex>\nvLP=position;vEx=ex;vLN=normal;\n#ifdef USE_INSTANCING\nvIw=iw;\n#else\nvIw=uSd;\n#endif')
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+LIB.replace('GRAIN',ga).replace('UNGR(s)',un)+(o.lib||''))
      .replace('#include <color_fragment>','#include <color_fragment>\n'+CODE.replace('PRINT',print).replace('EXTRA',extra)).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+rgh,.05,1.);')
      .replace('#include <normal_fragment_maps>',BUMP)}
  const key=ga+print+extra+(o.lib||'')+!!box;m.customProgramCacheKey=()=>key;return m}
const BUMP=`#include <normal_fragment_maps>
 normal=normalize(normal+normalMatrix*dN/length(normalMatrix[0]));
 {vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float bx=dFdx(bmp),by=dFdy(bmp);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(bx*r1+by*r2);normal=normalize(abs(dt)*normal-gr);}`
/* felt, string, plaster, wax: anything that is not wood. code may use c = the texture (slopes applied) */
export function stuff(color,kind,code='',o={}){const{k=1,s=1,u={},lib='',...r}=o,m=new T.MeshStandardMaterial({color,roughness:.7,metalness:0,...r});m.u=u
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,u,{tA:{value:tex(kind)}});q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 ex;varying vec4 vEx;varying vec3 vLP,vLN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLP=position;vEx=ex;vLN=normal;')
    q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vLP,vLN;varying vec4 vEx;uniform sampler2D tA;uniform mat3 normalMatrix;vec3 dN=vec3(0.);float bmp=0.,rgh=0.;
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){const mat2 r=mat2(.8,.6,-.6,.8);float a=vn(p)*.5;p=r*p*2.1+3.;a+=vn(p)*.27;p=r*p*2.05+7.;return a+vn(p)*.23;}
vec2 tri(float s,float k){vec3 w=pow(abs(vLN),vec3(5.));w/=w.x+w.y+w.z;vec3 p=vLP*s;vec4 X=texture2D(tA,p.zy),Y=texture2D(tA,p.xz+.3),Z=texture2D(tA,p.xy+.6);dN+=2.*k*(w.x*vec3(0.,X.g-.502,X.r-.502)+w.y*vec3(Y.r-.502,0.,Y.g-.502)+w.z*vec3(Z.r-.502,Z.g-.502,0.));return X.ba*w.x+Y.ba*w.y+Z.ba*w.z;}\n`+lib)
      .replace('#include <color_fragment>',`#include <color_fragment>\n{vec2 c=tri(${s.toFixed(3)},${k.toFixed(3)});diffuseColor.rgb*=.72+.56*c.y;${code};diffuseColor.rgb*=1.-max(0.,vEx.y);}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+rgh,.05,1.);').replace('#include <normal_fragment_maps>',BUMP)}
  const key=kind+code+lib+k+s;m.customProgramCacheKey=()=>key;return m}
