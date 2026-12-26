"""plain version, page below the board, load size and frame times: python tools/check.py URL OUTDIR"""
import sys,os
from playwright.sync_api import sync_playwright
url,out=sys.argv[1:3];N={**os.environ,'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'}
FPS="""async i=>{const f=[];let l=performance.now();__b.open(i);const t0=l;await new Promise(d=>{(function k(n){f.push(n-l);l=n;n-t0<5000?requestAnimationFrame(k):d()})(l)});f.shift();f.sort((a,b)=>a-b);return{median:+f[f.length>>1].toFixed(1),p95:+f[f.length*.95|0].toFixed(1),max:+f.at(-1).toFixed(0),canvas:document.querySelector('#gl').width}}"""
OV="[document.documentElement.className,document.documentElement.scrollWidth>innerWidth,[...document.querySelectorAll('.ages a')].map(a=>a.getAttribute('href').length>9).join()]"
with sync_playwright() as p:
    for name,args in(('gpu',['--use-angle=gl-egl','--ignore-gpu-blocklist']),('swiftshader',['--use-angle=swiftshader','--enable-unsafe-swiftshader']),('nowebgl',['--disable-gpu','--disable-3d-apis'])):
        b=p.chromium.launch(channel='chrome',headless=True,args=args,env=N if name=='gpu' else None);E=[]
        def page(**k):
            g=b.new_context(**k).new_page();g.on('console',lambda x:x.type in('error','warning') and E.append(x.text[:200]));g.on('pageerror',lambda e:E.append(str(e)[:300]));return g
        if name=='gpu':
            for n,kw,thr in(('1366',dict(viewport={'width':1366,'height':650}),1),('1920',dict(viewport={'width':1920,'height':1080}),1),('phone cpu/4',dict(viewport={'width':390,'height':844},device_scale_factor=3,has_touch=True,is_mobile=True),4)):
                g=page(**kw);sz=[];cd=g.context.new_cdp_session(g);cd.send('Network.enable');cd.on('Network.loadingFinished',lambda e:sz.append(e['encodedDataLength']))
                if thr>1:cd.send('Emulation.setCPUThrottlingRate',{'rate':thr})
                g.goto(url+'?dev');g.wait_for_function("document.documentElement.classList.contains('go')");t=g.evaluate('performance.now()|0');g.wait_for_timeout(2500);g.screenshot(path=f'{out}/top-{n[:4]}.png');print(n,'KB sent',round(sum(sz)/1024),'requests',len(sz),'ready ms',t,g.evaluate(FPS,1),g.evaluate(FPS,3))
                g.evaluate('scrollTo(0,1e5)');g.wait_for_timeout(500);g.screenshot(path=f'{out}/end-{n[:4]}.png');g.context.close()
            for w,h in((390,844),(1366,650)):
                g=page(viewport={'width':w,'height':h},reduced_motion='reduce');g.goto(url);g.wait_for_timeout(700);print('reduced motion',w,g.evaluate(OV));g.screenshot(path=f'{out}/plain-{w}.png',full_page=True)
            g=page(viewport={'width':820,'height':1180});g.goto(url+'?dev');g.wait_for_timeout(3500);g.screenshot(path=f'{out}/tablet.png');g=page(viewport={'width':320,'height':568});g.goto(url+'?dev');g.wait_for_timeout(3500);g.screenshot(path=f'{out}/tiny.png')
        else:
            g=page(viewport={'width':1366,'height':650});g.goto(url+'?dev');g.wait_for_timeout(6000 if name=='swiftshader' else 1200);print(name,g.evaluate(OV));g.screenshot(path=f'{out}/{name}.png')
        print(name,'errors',E[:4]);b.close()
