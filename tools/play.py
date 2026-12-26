"""plays the whole board with a real mouse or finger, live clock: python tools/play.py URL OUTDIR [WxH ...]"""
import sys,os,math
from playwright.sync_api import sync_playwright
url,out,*sz=sys.argv[1:];SOFT=os.environ.get('SOFT')
args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'] if SOFT else ['--use-angle=gl-egl','--ignore-gpu-blocklist']
env={**os.environ,**({} if SOFT else {'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'})};bad=0
def line(a,b,n=22):return[[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n] for i in range(n+1)]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=args,env=env)
    for wh in sz or ['390x844','844x390','1366x650','1920x1080']:
        w,h=map(int,wh.split('x'));m=min(w,h)<500;c=b.new_context(viewport={'width':w,'height':h},has_touch=m,is_mobile=m,device_scale_factor=2 if m else 1);g=c.new_page();E=[]
        g.on('console',lambda x:E.append(x.text[:300]) if x.type in('error','warning') else None);g.on('pageerror',lambda e:E.append(str(e.stack)[:500]))
        g.goto(url+'?dev');g.wait_for_function("document.documentElement.classList.contains('go')");g.wait_for_timeout(2600);cd=c.new_cdp_session(g)
        P=lambda i,x,y,z:g.evaluate(f'__b.px({i},__b.V({x},{y},{z}))');J=g.evaluate
        def drag(pts,dt=14):
            if m:
                T=lambda t,q:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':q[0],'y':q[1]}] if q else []})
                T('touchStart',pts[0])
                for q in pts[1:]:T('touchMove',q);g.wait_for_timeout(dt)
                T('touchEnd',None)
            else:
                g.mouse.move(*pts[0]);g.mouse.down()
                for q in pts[1:]:g.mouse.move(*q);g.wait_for_timeout(dt)
                g.mouse.up()
        def tap(q):g.touchscreen.tap(*q) if m else g.mouse.click(*q)
        def go(i,k,to,z):
            a=J(f'(()=>{{const p=__b.ST[{i}].handles[{k}].at();return[p.x,p.y]}})()');L=[a]+[[a[0]+d[0],a[1]+d[1]] for d in to] if not callable(to) else to(a)
            pts=[]
            for u,v in zip(L,L[1:]):pts+=line(P(i,*u,z),P(i,*v,z),22 if len(L)<6 else 3)
            drag(pts)
        def circ(a):
            o=J('__b.ST[3].spin[0]');return[[o[0]+.42*math.cos(-t*.35),o[1]+.42*math.sin(-t*.35)] for t in range(20)]
        res=[];say=lambda n,ok:(res.append((n,bool(ok))))
        def opened(i):
            for _ in range(24):
                if J(f'__b.ST[{i}].opened'):return True
                g.wait_for_timeout(100)
            return False
        toy=lambda i,x=0,y=0:P(i,*J(f'(()=>{{const p=__b.ST[{i}].tg.position;return[p.x+{x},p.y+{y},p.z+.15]}})()'))
        moves=[lambda:go(0,0,[[-1.5,0]],.4),lambda:go(1,0,[[.9,.75],[2.6,.5]],.42),lambda:go(2,0,[[-1.1,0]],.45),lambda:go(3,0,circ,.4),
            lambda:(go(4,0,[[.98+.62,.26-.12]],.6),g.wait_for_timeout(400),go(4,1,[[1.76+.62,.58-.0]],.6)),lambda:(go(5,0,[[0,-1.5]],.25),g.wait_for_timeout(500),go(5,0,[[0,-1.5]],.25)),None]
        for i in range(7):
            if i==6:
                for k in(1,2):
                    for _ in range(3):
                        s=J('__b.ST[6].sym()')
                        if s[k]==s[0]:break
                        go(6,k,[[0,-.39]],.25);g.wait_for_timeout(700)
            else:moves[i]()
            ok=opened(i)
            if i==0:g.screenshot(path=f'{out}/play-{wh}-mid.png')
            g.wait_for_timeout(2600);say(f'latch{i}',ok);card=g.evaluate("(()=>{const c=document.querySelector('.card'),r=c.getBoundingClientRect(),a=document.querySelector('.see');return[!c.hidden,r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,a.href,document.querySelector('.card h2').textContent]})()")
            say(f'card{i} {card[3]} -> {card[2].split("/")[-1]}',card[0] and card[1])
            # the toy itself
            g.wait_for_timeout(1500);before=J(f'(()=>{{window.__n=0;const t=__b.ST[{i}].toy,s=t.act;t.act=p=>{{__n++;s(p)}};const d=t.drag;if(d)t.drag=p=>{{__n++;d(p)}}}})()')
            tap(toy(i,0,-.3 if i==5 else 0));g.wait_for_timeout(350);g.screenshot(path=f'{out}/play-{wh}-{i}.png');n=J('__n');say(f'toy{i} tap',n==1)
            if i==3:drag([toy(3,x,0) for x in(-.7,-.4,-.1,.2,.5,.75)],60);say('xylophone run',J('__n')>=5)
            elif i==6:
                g.wait_for_timeout(1200);tap(toy(6,-.5,-.5));g.wait_for_timeout(1100);say('noughts: board answers',len([x for x in J('__b.ST[6].toy.cells()') if x==0])>=1)
            else:
                y=J(f'__b.ST[{i}].yaw.x');q=toy(i);drag(line(q,[q[0]+60,q[1]],8));say(f'toy{i} turn',abs(J(f'__b.ST[{i}].yaw.x')-y)>.1)
            g.wait_for_timeout(300);g.is_visible('.back') and g.click('.back');g.wait_for_timeout(1300)
        g.wait_for_timeout(1500);say('sign says tidy up',abs(abs(J('__b.st().sign'))%(2*math.pi)-math.pi)<.1);g.screenshot(path=f'{out}/play-{wh}-done.png')
        tap(J('(()=>{const p=__b.sign();return p})()'));g.wait_for_timeout(4500);say('tidy shuts all',not any(J('__b.st().open')));say('all lids down, drums mixed',J("__b.ST.every(s=>!s.ajar())&&new Set(__b.ST[6].sym()).size>1"));print(wh,'after tidy',J("[__b.ST.map(s=>s.ajar()),__b.ST[6].sym()]"));g.screenshot(path=f'{out}/play-{wh}-tidy.png')
        # parent's quick way, then a page scroll by finger and the overflow check
        g.click('.ages a:nth-of-type(6)');g.wait_for_timeout(4200);say('age tap opens it',J('__b.ST[5].opened'));g.click('.shut');g.wait_for_timeout(1500);say('shut it',not J('__b.ST[5].opened'))
        if m:
            q=P(0,-1.3,-1.2,0);cd.send('Input.synthesizeScrollGesture',{'x':q[0],'y':q[1],'yDistance':-300});say('finger on bare wood scrolls',J('scrollY')>100)
        say('no side scroll',J('document.documentElement.scrollWidth<=innerWidth'));f=[n for n,o in res if not o];bad+=len(f)+len(E);print(wh,f'{len(res)-len(f)}/{len(res)}','FAILED:' if f else 'all pass',f,E[:3]);
        if wh=='390x844':print([n for n,_ in res if n.startswith('card')])
        c.close()
    b.close()
sys.exit(bool(bad))
