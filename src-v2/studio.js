/* the light everything stands in: a big window high on the left */
import * as T from 'three'
export function studio(gl,scene){const s=new T.Scene,q=(c,i,x,y,z,sx,sy)=>{const m=new T.Mesh(new T.PlaneGeometry(sx,sy),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
 s.background=new T.Color('#55504c');q('#fff6ea',8,-6,7,5,6,4);q('#fff',4,8,3,4,1.8,8);q('#fff',2.6,0,9,-1,10,5);q('#eef0ff',2.2,2,4,-9,12,4);q('#6a5648',1,0,-8,0,20,20)
 const pm=new T.PMREMGenerator(gl);scene.environment=pm.fromScene(s,.03).texture;scene.environmentIntensity=.62;pm.dispose()}
export const SUN=['#fff3e0',3.2]
