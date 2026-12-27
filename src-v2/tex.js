/* Surfaces, drawn by the graphics card once at start: grain, pores, felt and plaster, as tiling maps.
   red, green = slope, blue = height, alpha = how the colour varies */
import * as T from 'three'
const LIB=`
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
vec2 h22(vec2 p){return vec2(h1(p),h1(p+37.7));}
float N(vec2 u,float q){vec2 p=u*q,i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(h1(mod(i,q)),h1(mod(i+vec2(1,0),q)),f.x),mix(h1(mod(i+vec2(0,1),q)),h1(mod(i+vec2(1,1),q)),f.x),f.y);}
float N2(vec2 u,vec2 q){vec2 p=u*q,i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h1(mod(i,q)),h1(mod(i+vec2(1,0),q)),f.x),mix(h1(mod(i+vec2(0,1),q)),h1(mod(i+vec2(1,1),q)),f.x),f.y);}
float F(vec2 u,float q){float a=0.,w=.5;for(int i=0;i<5;i++){a+=w*N(u,q);q*=2.;w*=.5;u+=.37;}return a/.97;}
vec2 V(vec2 u,float q,float j){vec2 p=u*q,i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=mix(vec2(.5),h22(mod(i+g,q)),j);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}
float hair(vec2 u,float q,float s){vec2 w=u+vec2(N(u,q)-.5,N(u+.5,q)-.5)*s;return w.x;}
`
/* x = height, y = colour */
const K={
 /* long grain: fibres, open pores as short dark dashes, and the small spindle flecks beech is known for. x runs along the board */
 fib:[1.,`float f=N2(u,vec2(5.,230.))*.5+N2(u+.31,vec2(11.,410.))*.5;float s=N2(u+.7,vec2(2.,26.))*.6+N2(u+.2,vec2(4.,61.))*.4;
  float p=0.,k=0.;for(int i=0;i<2;i++){float q=float(i);vec2 g=vec2(26.+q*9.,170.+q*60.),w=u*g;w.x+=h1(vec2(floor(mod(w.y,g.y)),q))*7.;vec2 c=vec2(mod(floor(w.x),g.x),floor(w.y)),z=fract(w)-.5;float r=h1(c+q*17.);p=max(p,step(.55,r)*smoothstep(.5,.2,abs(z.y))*smoothstep(.5,.3,abs(z.x)));}
  {vec2 g=vec2(46.,52.),w=u*g;w.x+=h1(vec2(floor(mod(w.y,g.y)),5.))*9.;vec2 c=vec2(mod(floor(w.x),g.x),floor(w.y)),z=fract(w)-.5;float r=h1(c+3.);z.y+=(h1(c+9.)-.5)*.5;k=step(.42,r)*smoothstep(1.,.55,length(z*vec2(2.4,8.+8.*h1(c+1.))));}
  return vec2(f*.6-p*.55+s*.2,.55+(s-.5)*.55+(f-.5)*.35-p*.20-k*.24);`],
 /* end grain: pores in their thousands, and the saw */
 end:[1.3,`float p=0.;for(int i=0;i<2;i++){float q=float(i);p=max(p,smoothstep(.34,.18,V(u+q*.37,120.+q*50.,1.).x));}float sw=N2(u,vec2(3.,150.));return vec2(N(u,260.)*.4-p*.6+sw*.35,.5-p*.24+(F(u,5.)-.5)*.5+(sw-.5)*.14);`],
 /* wool felt, cotton, plaster, wax */
 felt:[1.2,`float a=0.;for(int i=0;i<4;i++){float k=float(i);vec2 w=u+k*.31+vec2(N(u+k*.17,7.)-.5,N(u+k*.27,7.)-.5)*.16;float t=N2(k<2.?w:w.yx,vec2(95.,13.));a=max(a,1.-abs(t-.5)*5.);}return vec2(a*.8+N(u,240.)*.3,.32+a*.5+(F(u,4.)-.5)*.5);`],
 plaster:[.9,`float a=F(u,4.),b=F(u+.4,9.),c=N(u,70.)*.6+N(u,150.)*.4;return vec2(a*.5+b*.35+c*.32,.5+(a-.5)*.35+(c-.5)*.12);`],
 wax:[.8,`float a=F(u,4.),b=N(u,60.)*.5+N(u,130.)*.5;float s=0.;for(int i=0;i<8;i++){float k=float(i);vec2 c=vec2(h1(vec2(k,1.)),h1(vec2(k,2.)));float q=h1(vec2(k,3.))*3.14;vec2 d=fract(u-c+.5)-.5;d=mat2(cos(q),-sin(q),sin(q),cos(q))*d;s+=smoothstep(.004,.0,abs(d.y+.05*d.x*d.x))*smoothstep(.2,.05,abs(d.x));}return vec2(a*.8+b*.22-s*.4,.5+(a-.5)*.4+s*.25+(b-.5)*.1);`],
 paper:[.5,`float f=N2(u,vec2(30.,220.))*.5+N2(u+.2,vec2(190.,40.))*.5;return vec2(f+F(u,6.)*.6,.5+(f-.5)*.2+(F(u,3.)-.5)*.3);`],
 plain:[0.,`return vec2(.5);`]
}
const D={}
let G=null
export function init(gl,small){G={gl,small}}
export function tex(kind){return D[kind]??=(()=>{
  const n=G.small?768:1024,rt=new T.WebGLRenderTarget(n,n,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,depthBuffer:false,anisotropy:G.small?4:8})
  const m=new T.ShaderMaterial({depthTest:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;${LIB}vec2 H(vec2 u){${K[kind][1]}}void main(){const float e=1./1024.;vec2 c=H(u);float s=${K[kind][0].toFixed(3)}*.5;float dx=(H(u+vec2(e,0)).x-H(u-vec2(e,0)).x)*s,dy=(H(u+vec2(0,e)).x-H(u-vec2(0,e)).x)*s;gl_FragColor=vec4(.5-clamp(dx,-1.,1.)*.5,.5-clamp(dy,-1.,1.)*.5,clamp(c.x*.7,0.,1.),clamp(c.y,0.,1.));}`})
  const q=new T.Mesh(new T.PlaneGeometry(2,2),m);q.frustumCulled=false;const s=new T.Scene;s.add(q);const o=G.gl.getRenderTarget();G.gl.setRenderTarget(rt);G.gl.render(s,new T.Camera);G.gl.setRenderTarget(o);m.dispose();return rt.texture})()}
