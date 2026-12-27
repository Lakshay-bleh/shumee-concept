/* what the crayon draws: single strokes, in the order a five-year-old makes them. The N is the wrong way round on purpose */
const arc=(cx,cy,rx,ry,a0,a1,n=16)=>Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180;return[cx+rx*Math.cos(a),cy+ry*Math.sin(a)]}),L=(...p)=>p
const G={I:[.44,L([.02,1],[.42,1.02]),L([.22,1.0],[.21,0]),L([0,.02],[.44,-.01])],D:[.68,L([.03,1.02],[0,0]),[[-.05,.98],...arc(.16,.5,.52,.5,86,-88),[-.06,.02]]],
 N:[.74,L([0,1],[.02,0]),L([.02,0],[.72,1]),L([.72,1.03],[.74,-.04])],"'":[.12,L([.10,1.08],[.0,.76])],T:[.72,L([0,.97],[.74,1.02]),L([.37,1],[.34,-.03])],O:[.76,arc(.38,.49,.38,.51,100,478,30)]}
export const width=w=>[...w].reduce((a,c)=>a+(c==' '?.42:G[c][0]+.26),-.26)
/* rows: [text,height,x,y] -> dense points {x,y,k 0..1 along the whole thing, up: first of a stroke} */
export function write(rows){const o=[];let k=0,n=0,px,py;for(const[t,h,x0,y0]of rows){let x=x0;for(const c of t){n++;if(c==' '){x+=.42*h;continue}const[g,...st]=G[c],w=Math.sin(n*7.1),lift=Math.sin(n*3.7)*.05*h,rot=w*.045,s=1+.06*Math.sin(n*5.3)
   for(const q of st){let up=true;for(let i=0;i<q.length-1;i++){const[ax,ay]=q[i],[bx,by]=q[i+1],l=Math.hypot(bx-ax,by-ay),m=Math.max(1,Math.round(l/.035));for(let j=up?0:1;j<=m;j++){const f=j/m;let X=(ax+(bx-ax)*f)*s,Y=(ay+(by-ay)*f)*s;X+=.012*Math.sin(Y*9+n)+.006*Math.sin(Y*31+n*2);Y+=.010*Math.sin(X*11+n*3);const u=x+(X*Math.cos(rot)-Y*Math.sin(rot))*h,v=y0+lift+(X*Math.sin(rot)+Y*Math.cos(rot))*h;if(o.length)k+=Math.hypot(u-px,v-py)*(up?.55:1);o.push({x:u,y:v,k,up,h});up=false;px=u;py=v}}}x+=(g+.26)*h}}
  o.forEach(p=>p.k/=k);return o}
