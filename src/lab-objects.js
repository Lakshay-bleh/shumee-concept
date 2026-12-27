import * as T from 'three'
import * as M from './make.js'
import {C,wood} from './wood.js'
const floor=()=>{const f=new T.Mesh(new T.PlaneGeometry(60,60).rotateX(-Math.PI/2),new T.ShadowMaterial({opacity:.35,color:'#1c0d08'}));f.receiveShadow=true;return f}
const on=(g,y=0)=>{const q=new T.Group;q.add(g);g.position.y+=y;q.add(floor());return q}
export const objects={
 T:()=>on(M.letterBlock('T',C.pblue,C.pcrm),.5),D:()=>on(M.letterBlock('D',C.pred,C.pcrm),.5),
 row:()=>{const g=new T.Group;[...'TIDY.'].forEach((c,i)=>{const b=M.letterBlock(c,i%2?C.pred:C.pblue,C.pcrm);b.position.set((i-2)*1.05,.5,0);g.add(b)});return on(g)},
 ring:()=>on(M.mesh(M.ringGeo(1,.3,.42),wood(C.pred,{seed:2})),.21),
 cyl:()=>on(M.mesh(M.cyl(.5,1),wood(C.pyel,{seed:3,grain:'y',scale:1.5})),.5),
 cylbare:()=>on(M.mesh(M.cyl(.5,1),wood(C.pyel,{seed:3,grain:'x',on:0,scale:1.5})),.5),
 engine:()=>on(M.engine()),cart:()=>on(M.cart('M',C.pyel)),eng2:()=>{const g=M.engine();return on(g)},
 bar:()=>{const g=new T.Group,b=M.bar(8,1.7,C.pblue,2);g.add(b);const p=M.painted('AGAIN',C.white,{scale:.8,seed:2});p.scale.setScalar(1.2);p.position.z=.215;g.add(p);return g},
 mallet:()=>{const g=new T.Group;g.add(M.mallet());return g},crayon:()=>{const g=new T.Group;g.add(M.crayon(C.pred));return g},
 box:()=>{const g=M.toybox(9,4.4,5),p=M.painted('TIDY.',C.pcrm,{scale:.62,seed:1.2});p.scale.setScalar(2);p.position.set(0,2.2,2.505);g.add(p);g.lid.rotation.x=-.35;return on(g)},
 foot:()=>{const m=M.foot();m.material=new T.MeshStandardMaterial({color:'#777'});return m},
 bits:()=>{const g=new T.Group;['cube','half','plank','pil','arch','tri','ball','drum'].forEach((k,i)=>{const c=M.crowd(k,1,()=>[C.pred,0,C.pblue,C.pcrm,C.pred,0,C.pred,C.pblue][i]);c.setMatrixAt(0,new T.Matrix4().makeTranslation((i%4-1.5)*2.6,i<4?.8:.6,i<4?-1.5:1.6));g.add(c)});return on(g)},
 string:()=>{const s=M.string(200,.09);s.set([[-2,0,0],[-1,.4,0],[0,-.2,.3],[1,.3,0],[2,0,0]]);return s},peg:()=>on(M.peg(1.5,4,.3))}
