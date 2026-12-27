"""load size and frame rate over one full 20 s scroll: perf-v2.py URL w h [cpu slowdown]"""
import sys
from playwright.sync_api import sync_playwright
FPS="""async()=>{const H=document.documentElement.scrollHeight-innerHeight*1.3,T=20000,f=[];let l=performance.now(),t0=l;
await new Promise(d=>{(function k(n){f.push([n-l,__st().s]);l=n;const t=(n-t0)/T;scrollTo(0,H*t);t<1?requestAnimationFrame(k):d()})(l)});
const slow=f.filter(x=>x[0]>25).map(x=>[Math.round(x[0]),+x[1].toFixed(2)]).slice(0,14),g=f.map(x=>x[0]).sort((a,b)=>a-b);return{fps:+(1000*g.length/g.reduce((a,b)=>a+b)).toFixed(1),p95:+g[g.length*.95|0].toFixed(1),p99:+g[g.length*.99|0].toFixed(1),max:+g.at(-1).toFixed(0),canvas:document.querySelector('#gl').width,dpr:__st().dpr,slow}}"""
u,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);thr=int(sys.argv[4]) if len(sys.argv)>4 else 1;m=w<700
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=vulkan','--enable-gpu','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':w,'height':h},has_touch=m,is_mobile=m,device_scale_factor=3 if m else 1);g=c.new_page();sz=[];cd=c.new_cdp_session(g);cd.send('Network.enable');cd.on('Network.loadingFinished',lambda e:sz.append(e['encodedDataLength']))
    if thr>1:cd.send('Emulation.setCPUThrottlingRate',{'rate':thr})
    g.goto(u);g.wait_for_function('window.__ready');t=g.evaluate('performance.now()|0');g.wait_for_timeout(1500)
    print(f'{w}x{h} cpu/{thr}','KB',round(sum(sz)/1024),'ready ms',t,g.evaluate(FPS));b.close()
