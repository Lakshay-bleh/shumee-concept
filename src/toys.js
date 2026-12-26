import * as T from 'three'
import {PI,TAU,clamp,lerp,ease,C,V,spring,wood,paint,metal,mesh,group,box,disc,star,saw,turn,ball,rod,ringG,peg,lie,round,rnd} from './kit.js'
import * as S from './sound.js'
/* every toy: g (the object), act(p) when tapped at p, step(d) returns how much is still moving */

function rattle(){
  const g=group(),in_=group();g.add(in_);in_.rotation.z=.62
  const bar=rod(.085,1.5,wood());bar.rotation.z=PI/2;in_.add(bar)
  const a=ball(.33,paint(C.red)),b=ball(.24,paint(C.sky));a.position.x=.72;b.position.x=-.74;in_.add(a,b)
  const band=ringG(.325,.035,paint(C.milk));band.rotation.y=PI/2;band.position.x=.72;in_.add(band)
  const rs=[C.sun,C.leaf,C.pink].map((c,i)=>{const r=ringG(.21,.075,paint(c));r.rotation.y=PI/2;in_.add(r);r.v=0;r.x=-.2+i*.16;return r});let t=9,gx=0
  const place=()=>rs.forEach(r=>{r.position.x=r.x;r.position.y=-.115});place()
  return{g,act(){t=0;S.jingle()},step(d){if(t>1.7)return 0;t+=d;const k=Math.max(0,1-t/1.25),w=Math.sin(t*24)*k;in_.rotation.z=.62+w*.34;g.position.x=0;gx=Math.cos(t*24)*k*95-Math.sin(in_.rotation.z)*7*(1-k)
    rs.forEach((r,i)=>{r.v+=gx*d*(1+i*.15);r.v*=.985;r.x+=r.v*d;r.rotation.z+=r.v*d*2});rs.sort((p,q)=>p.x-q.x)
    let hit=0;for(let n=0;n<3;n++){rs.forEach((r,i)=>{if(r.x<-.46){r.x=-.46;hit=Math.max(hit,-r.v);r.v=Math.abs(r.v)*.4}if(r.x>.33){r.x=.33;hit=Math.max(hit,r.v);r.v=-Math.abs(r.v)*.4}const q=rs[i+1];if(q&&q.x-r.x<.155){const m=(q.x+r.x)/2;r.x=m-.0775;q.x=m+.0775;const v=r.v;r.v=q.v*.7;q.v=v*.7}})}
    if(hit>1.2)S.clack(hit*.12,1500);place();return 1}}
}

function duck(){
  const g=group(),b=group();g.add(b);const s=new T.Shape()
  s.moveTo(-.86,.1);s.bezierCurveTo(-.98,.28,-.9,.36,-.74,.24);s.bezierCurveTo(-.5,.08,-.2,.2,.02,.26);s.bezierCurveTo(.2,.32,.2,.44,.14,.58);s.bezierCurveTo(.06,.9,.36,1.06,.56,.94);s.bezierCurveTo(.76,.82,.72,.56,.62,.42);s.bezierCurveTo(.54,.3,.72,.16,.66,-.1);s.bezierCurveTo(.6,-.42,.3,-.5,-.1,-.5);s.bezierCurveTo(-.5,-.5,-.78,-.3,-.86,.1)
  b.add(saw(s,.5,{face:paint(C.sun),b:.09,seg:12}));b.children[0].position.z=-.25
  const bk=saw(round([[0,-.09],[.3,-.05],[.3,.05],[0,.11]],.05),.26,{face:paint(C.red),side:paint(C.red),b:.05});bk.position.set(.66,.71,-.13);b.add(bk)
  for(const z of[1,-1]){const e=ball(.06,paint(C.ink,{roughness:.2}),16);e.position.set(.47,.78,z*.235);b.add(e)
    const w=saw(round([[-.42,.12],[.2,.14],[.26,-.1],[0,-.24],[-.3,-.14]],.16),.1,{face:paint(C.milk),b:.035});w.position.set(-.18,-.02,z>0?.24:-.34);b.add(w)}
  const wh=[-.48,.4].flatMap(x=>[.3,-.3].map(z=>{const w=group(lie(peg(.25,.13,paint(C.red))),lie(peg(.09,.17,paint(C.milk))));for(let i=0;i<4;i++){const q=lie(peg(.036,.142,paint(C.ink)));q.position.set(Math.cos(i*PI/2)*.165,Math.sin(i*PI/2)*.165,0);w.add(q)}w.position.set(x,-.56,z-(z<0?.13:0));g.add(w);return w}))
  let t=9;return{g,act(){t=0;S.quack()},step(d){if(t>2.1)return 0;const x0=g.position.x;t+=d;const k=clamp(t/2);g.position.x=Math.sin(k*TAU)*.42*(1-k*.25);b.rotation.z=Math.sin(t*19)*.07*(1-k);b.position.y=Math.abs(Math.sin(t*19))*.05*(1-k);wh.forEach(w=>w.rotation.z-=(g.position.x-x0)/.25);if((t*6|0)!=((t-d)*6|0))S.clack(.16,480);return 1}}
}

function rings(){
  const g=group(),y0=-.78;const base=peg(.62,.16,paint(C.ink));base.position.y=y0;const pole=rod(.075,1.35,wood());pole.position.y=y0+.8;const top=ball(.17,paint(C.red));top.position.y=y0+1.56;g.add(base,pole,top)
  const R=[[.44,C.leaf],[.375,C.sun],[.31,C.pink],[.25,C.sky]].map(([r,c],i)=>{const o=turn([[.1,-.15],...Array.from({length:13},(_,j)=>[r+.15*Math.cos((j/12-.5)*PI),.15*Math.sin((j/12-.5)*PI)]),[.1,.15]],paint(c),40);o.h=y0+.31+i*.3;o.position.y=o.h;o.v=0;g.add(o);return o})
  let t=9;return{g,act(){t=0;[...R,top].forEach((o,i)=>{o.go=.05+(4-i)*.07;o.h??=top.position.y;o.v=0});S.clack(.5,700)},step(d){if(t>2.6)return 0;t+=d
    ;[...R,top].forEach((o,i)=>{if(o.go!=null&&t>o.go){o.go=null;o.v=3.1+i*.75;S.clack(.3,500+i*120)}if(o.position.y>o.h||o.v>0){o.v-=9.8*d;o.position.y+=o.v*d;o.rotation.y+=d*3;o.rotation.z=(o.position.y-o.h)*.12*Math.sin(t*9);if(o.position.y<o.h){o.position.y=o.h;o.rotation.z=0;if(o.v<-.6)S.clack(-o.v*.12,430+i*110);o.v=o.v<-.6?-o.v*.32:0}}});return 1}}
}

const NOTES=[523.25,587.33,659.25,783.99,880,1046.5]
function xylo(){
  const g=group(),in_=group();g.add(in_);in_.rotation.x=.18
  for(const y of[.38,-.38]){const r=mesh(new T.CapsuleGeometry(.07,1.62,6,12),wood());r.rotation.z=PI/2+(y>0?-.13:.13);r.position.set(0,y,-.06);in_.add(r)}
  const cs=[C.red,C.sun,C.leaf,C.sky,C.ink,C.pink],K=cs.map((c,i)=>{const h=1.62-i*.15,b=group(saw(box(.255,h,.09),.13,{face:paint(c),b:.035,up:true}));for(const y of[.38,-.38]){const p=lie(peg(.036,.03,metal()));p.position.set(0,y*(1-i*.055),.12);b.add(p)}b.position.x=(i-2.5)*.295;b.s=spring(0,900,16);in_.add(b);return b})
  const m=group(rod(.03,1,wood()),ball(.12,paint(C.red)));m.children[1].position.y=.52;m.rotation.z=-.5;m.position.set(.35,-.2,.5);in_.add(m);const mp=[spring(.35,170,20),spring(-.2,170,20),spring(.5,260,18)];let q=[],t=0,li=-1
  const hit=i=>{K[i].s.v=-3.4;S.note(NOTES[i]);const x=(i-2.5)*.295;mp[0].t=x-.22;mp[1].t=-.35;mp[2].x=.62;mp[2].v=-5;mp[2].t=.42;t=1.2}
  return{g,act(p){if(p){const i=clamp(Math.round(p.x/.295+2.5),0,5);hit(i)}else{q=[0,1,2,3,4,5,3,5].map((i,n)=>[i,n*.14+.05]);t=2.4}},
    drag(p){const i=clamp(Math.round(p.x/.295+2.5),0,5);if(i!=li){li=i;hit(i)}},drop(){li=-1},
    step(d){if(t<=0)return 0;t-=d;q.forEach(a=>a[1]-=d);if(q.length&&q[0][1]<=0)hit(q.shift()[0]),t=2;K.forEach(k=>{k.s.step(d);k.position.z=k.s.x});mp.forEach(s=>s.step(d));m.position.set(mp[0].x,mp[1].x,mp[2].x);return 1}}
}

function camera(){
  const g=group();const b=saw(box(1.56,1,.2),.52,{face:paint(C.leaf),b:.06});b.position.z=-.26;g.add(b)
  const band=saw(box(1.58,.3,.05),.54,{face:paint(C.milk),side:paint(C.milk),b:.03});band.position.set(0,.2,-.268);g.add(band)
  const lens=group(lie(peg(.4,.3,wood())),lie(peg(.33,.36,paint(C.ink))),lie(peg(.2,.39,paint('#101a3a',{roughness:.08})))),gl=lie(peg(.055,.405,paint('#ffffff',{roughness:.2})));gl.position.set(-.08,.09,0);lens.add(gl);lens.position.set(-.05,-.08,.2);g.add(lens)
  const fm=new T.MeshStandardMaterial({color:'#fff4cf',emissive:'#ffe9a0',emissiveIntensity:0,roughness:.3}),fl=mesh(saw(box(.3,.2,.05),.1,{b:.03}).geometry,fm,.52,.28,.25);g.add(fl)
  const btn=peg(.13,.16,paint(C.red));btn.position.set(-.5,.48,0);g.add(btn)
  const pic=group(saw(box(.86,.78,.05),.05,{face:paint(C.milk),b:.015}),saw(star(.27),.05,{face:paint(C.sun),b:.015}));pic.children[1].position.set(0,.02,.05);pic.position.set(0,0,-.02);g.add(pic);pic.visible=false
  let t=9;return{g,act(){t=0;S.click()},step(d){if(t>3.2)return 0;t+=d;btn.position.y=.48-.09*clamp(1-Math.abs(t-.08)/.09);fm.emissiveIntensity=t<.5?6*Math.exp(-Math.max(0,t-.08)*9)*(t>.08):0;lens.scale.z=1+.12*Math.sin(clamp(t/.4)*PI)
    pic.visible=t>.3;const k=ease(clamp((t-.35)/.7)),o=ease(clamp((t-2.5)/.6));pic.position.y=-.78*(k-o);if(t>3.15)pic.visible=false;g.rotation.z=Math.sin(t*30)*.025*Math.exp(-t*7);return 1}}
}

function top_(){
  const g=group(),tilt=group(),s=group();g.add(tilt);tilt.add(s);tilt.position.y=-.8
  const P=[[0,0],[.05,.05],[.1,.18],[.34,.42],[.62,.62],[.7,.74],[.66,.86],[.44,.95],[.16,1.02],[.09,1.1],[.08,1.5],[.11,1.56],[.1,1.64],[0,1.67]],cut=(a,b,c)=>s.add(turn(P.slice(a,b+1),paint(c),44))
  cut(0,3,C.sky);cut(3,4,C.milk);cut(4,6,C.red);cut(6,8,C.sun);s.add(turn(P.slice(8),wood(),24))
  for(let i=0;i<8;i++){const p=peg(.075,.03,paint(i%2?C.ink:C.milk)),a=i*PI/4;p.position.set(Math.cos(a)*.52,.905,Math.sin(a)*.52);p.rotation.set(Math.sin(a)*.38,0,-Math.cos(a)*.38);s.add(p);const q=ball(.05,paint(i%2?C.ink:C.sun),12);q.position.set(Math.cos(a)*.69,.74,Math.sin(a)*.69);s.add(q)}
  let w=0,ph=0,t=9;const pose=()=>{const k=clamp(1-w/16),l=.05+.27*k*k;tilt.rotation.set(Math.cos(ph)*l,0,Math.sin(ph)*l)};pose()
  return{g,act(){w=26;t=0;S.whirr()},step(d){if(w<=0)return 0;w=Math.max(0,w-d*(5.2+w*.12));s.rotation.y+=w*d;ph+=d*(2+(26-w)*.22)*clamp(w/3);pose();return 1}}
}

const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
function noughts(){
  const g=group(),A=.5;g.rotation.x=-.12;const b=saw(box(1.68,1.68,.18),.2,{face:wood('#f0d2ae'),side:wood('#c98c55'),b:.05});b.position.z=-.2;g.add(b)
  for(const k of[-.5,.5])for(const r of[0,1]){const l=saw(box(1.46,.05,.024),.03,{face:paint(C.ink),side:paint(C.ink),b:.01});if(r)l.rotation.z=PI/2;l.position.set(r?k*A:0,r?0:k*A,-.012);g.add(l)}
  const mk=who=>{const o=group();if(who){for(const r of[PI/4,-PI/4]){const q=saw(box(.42,.125,.055),.13,{face:paint(C.red),b:.03});q.rotation.z=r;o.add(q)}}else{const r=ringG(.125,.058,paint(C.sky));r.position.z=.06;o.add(r)}o.visible=false;o.s=spring(0,240,17);g.add(o);return o}
  const cell=Array.from({length:9},(_,i)=>{const p=[(i%3-1)*A,(1-(i/3|0))*A],o=[mk(0),mk(1)];o.forEach(q=>q.position.set(p[0],p[1],0));return o})
  let B=Array(9).fill(-1),t=0,wait=0,over=0,win=null
  const put=(i,w)=>{B[i]=w;const o=cell[i][w];o.visible=true;o.s.x=.9;o.s.v=-3;o.s.t=0;S.clack(.6,w?620:480);win=LINES.find(l=>l.every(k=>B[k]==w));if(win||!B.includes(-1)){over=1.9;if(win)S.note(w?784:392)}}
  const reply=()=>{const f=B.map((v,i)=>v<0?i:-1).filter(i=>i>=0),two=w=>f.find(i=>LINES.some(l=>l.includes(i)&&l.every(k=>k==i||B[k]==w)));put(two(0)??two(1)??(B[4]<0?4:f[Math.random()*f.length|0]),0)}
  return{g,act(p){t=4;if(over||wait)return;if(!p){B[4]<0&&put(4,1);wait=.45;return}const x=Math.round(p.x/A)+1,y=1-Math.round(p.y/A),i=y*3+x;if(x<0||x>2||y<0||y>2||B[i]>=0)return;put(i,1);if(!over)wait=.5},
    step(d){if(t<=0)return 0;t-=d;if(wait>0&&(wait-=d)<=0){wait=0;reply();t=4}
      if(over>0){over-=d;t=1.5;if(win)win.forEach((i,n)=>cell[i][B[i]].s.t=over>.4?.12+.1*Math.sin(over*12+n):0);if(over<=0){over=0;win=null;B.fill(-1);cell.flat().forEach(o=>o.visible=false);S.clack(.4,300)}}
      cell.flat().forEach(o=>{if(o.visible){o.s.step(d);o.position.z=Math.max(0,o.s.x)}});return 1},cells:()=>B}
}
export const TOYS=[rattle,duck,rings,xylo,camera,top_,noughts]
