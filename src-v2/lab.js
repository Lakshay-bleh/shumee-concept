/* one object, alone, large */
import * as T from 'three'
import {init} from './tex.js'
import {studio,SUN} from './studio.js'
import {objects} from './lab-objects.js'
const Q=new URLSearchParams(location.search),w=innerWidth,h=innerHeight,gl=new T.WebGLRenderer({canvas:document.querySelector('#c'),antialias:true,preserveDrawingBuffer:true});gl.setPixelRatio(1);gl.setSize(w,h)
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.toneMapping=T.NeutralToneMapping;init(gl,false)
const sc=new T.Scene;studio(gl,sc);const sun=new T.DirectionalLight(...SUN);sun.castShadow=true;sun.shadow.mapSize.setScalar(4096);sun.shadow.bias=-.0004;sun.shadow.radius=2;sc.add(sun,sun.target)
const cam=new T.PerspectiveCamera(26,w/h,.05,100),V=T.Vector3
window.show=async(name,az,el,dist,tx=0,ty=0,tz=0,bg='#d9d2c6',o={})=>{if(window.cur)sc.remove(cur);const ob=await objects[name](o);window.cur=ob;sc.add(ob);sc.background=new T.Color(bg);const a=az*Math.PI/180,e=el*Math.PI/180,t=new V(tx,ty,tz);cam.position.set(tx+Math.sin(a)*Math.cos(e)*dist,ty+Math.sin(e)*dist,tz+Math.cos(a)*Math.cos(e)*dist);cam.lookAt(t);cam.updateMatrixWorld()
 const R=o.sr||Math.max(1.2,dist*.55);sun.target.position.copy(t);sun.position.copy(t).add(new V(-.45,.85,.75).applyAxisAngle(new V(0,1,0),o.follow===false?0:a).multiplyScalar(R*3));Object.assign(sun.shadow.camera,{left:-R,right:R,top:R,bottom:-R,near:.1,far:R*8});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.004*R
 gl.render(sc,cam);gl.render(sc,cam);return gl.info.render.triangles}
window.ready=1
