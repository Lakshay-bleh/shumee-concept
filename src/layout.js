/* where things stand, shared by the page and by the physics run that is baked before publishing (tools/bake-v2.mjs) */
const h=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)}
/* the row: [letter, x, y, scale, block width, block height] */
export const ROW=t=>t?[['T',-1.07,5.34,2.06,1,1],['I',1.07,5.34,2.06,1,1],['D',-1.07,3.2,2.06,1,1],['Y',1.07,3.2,2.06,1,1],['.',0,1.05,2.06,2.04,1.0]]:[...'TIDY.'].map((c,i)=>[c,(i-2)*3.3,1.56,3.12,1,1])
export const DEPTH=.52
export const BALL=t=>t?.82:1.3
/* what gets tipped out on top: [kind, colour 0 bare 1 blue 2 red 3 cream, size] */
const KS=['cube','plank','pil','arch','tri','half','drum','cube','arch','plank','tri','pil']
export const HEAP=t=>Array.from({length:t?36:44},(_,i)=>[KS[i%12],[0,1,2,0,3,1,0,2,0,3,1,2,0][i%13],t?.80:1.52])
/* what has to go back in the box */
export const BOX=t=>t?[4.15,3.3,3.5]:[9.6,4.5,5]
const BX=['cube','arch','pil','half','tri','drum','plank','cube','ball','arch','half','pil']
export const LOAD=t=>{const s=t?.62:1.02,L=[];for(let i=0;i<(t?22:26);i++){const k=BX[i%12];L.push([k,[2,0,1,3,0,2,0,3,2,1,0,2,0][i%13],k=='plank'?s*.78:s])}[...'TIDY.'].forEach((c,i)=>L.splice(3+i*4,0,['L'+c,i%2?2:1,t?1.0:1.75]));L.splice(9,0,['ring',2,t?.72:1.3]);L.splice(16,0,['ring',3,t?.6:1.05]);L.push(['engine',0,t?.42:.72]);return L}
export const FPS=24
