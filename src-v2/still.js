/* reduced motion or no WebGL: the same day, as pictures */
import a from './still/tidy.webp'
import b from './still/heap.webp'
import c from './still/dark.webp'
import d from './still/rings.webp'
import e from './still/haul.webp'
import f from './still/again.webp'
import g from './still/wall.webp'
import h from './still/yours.webp'
import i from './still/away.webp'
const P={tidy:[a,'Five painted beech letter blocks in a row: T, I, D, Y and a full stop, which is slightly crooked'],heap:[b,'The same blocks buried under a heap of wooden bricks, arches and pillars'],dark:[c,'OW in giant white letters on red, a wooden block with O and W on its sides, and the shadow of a bare foot hopping away'],rings:[d,'STILL WRONG. A stacking toy with the biggest ring on top'],haul:[e,'Wooden letters on wheels pulled along by a string; the last one, N, has fallen over'],again:[f,'A wooden xylophone covered in the word AGAIN'],wall:[g,'I DIDN’T DO IT, in red wax crayon on a white wall, with one N backwards'],yours:[h,'A tower of wooden blocks with ages painted on them, from 0–1 to 6+'],away:[i,'A blue toy box marked TIDY. with its lid shut and one red ball beside it']}
export default()=>{for(const k in P){const s=document.getElementById(k),i=new Image(1366,768);i.src=P[k][0];i.alt=P[k][1];if(k!='tidy')i.loading='lazy';s.classList.add('pic');s.querySelector('h1,h2').after(i)}}
