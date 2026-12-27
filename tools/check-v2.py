"""plays the page like a visitor: check-v2.py URL OUTDIR toy|phone|still|links"""
import sys,re
from playwright.sync_api import sync_playwright
U,O,PART=sys.argv[1],sys.argv[2],sys.argv[3]
ARGS=['--use-angle=vulkan','--enable-gpu','--ignore-gpu-blocklist'];J='window.__st().tower'
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=ARGS);E=[];R=[]
    def new(w,h,m=0,q='',wait=True,br=b,**k):
        c=br.new_context(viewport={'width':w,'height':h},has_touch=bool(m),is_mobile=bool(m),device_scale_factor=2 if m else 1,**k);pg=c.new_page();pg.on('console',lambda q:q.type in('error','warning') and E.append(q.text[:300]));pg.on('pageerror',lambda e:E.append(str(e)[:300]));pg.on('request',lambda r:R.append(r.url));pg.on('response',lambda r:r.status>=400 and E.append(f'{r.status} {r.url}'));pg.goto(U+q)
        pg.wait_for_function('window.__ready') if wait else pg.wait_for_timeout(1200);return pg
    if PART=='toy':
        pg=new(1366,768);print('sound at load:',pg.inner_text('#snd'));pg.click('#snd');print('clicked:',pg.inner_text('#snd'));pg.click('#snd');print('again:',pg.inner_text('#snd'))
        pg.click('nav [data-go]');pg.wait_for_timeout(1500);print('start ',pg.evaluate(J));pg.wait_for_timeout(1500);print('still standing',pg.evaluate(J+'.ys'))
        # drag the second block out from under the tower
        pg.mouse.move(683,600);pg.mouse.down();pg.mouse.move(760,590,steps=6);pg.mouse.move(1050,480,steps=14);pg.wait_for_timeout(300);pg.screenshot(path=O+'/toy-drag.png');pg.mouse.up();pg.wait_for_timeout(2500);print('dragged',pg.evaluate(J))
        pg.screenshot(path=O+'/toy-fell.png')
        pg.click('#restack');pg.wait_for_timeout(2600);print('restacked',pg.evaluate(J))
        pg.mouse.click(1000,300);pg.wait_for_timeout(500);pg.screenshot(path=O+'/toy-ball.png');pg.wait_for_timeout(2200);print('ball at empty spot',pg.evaluate(J))
        pg.click('#restack');pg.wait_for_timeout(2600);pg.focus('#knock');pg.keyboard.press('Enter');pg.wait_for_timeout(3200);print('keyboard knock',pg.evaluate(J));pg.keyboard.press('r');pg.wait_for_timeout(200);pg.click('#restack');pg.wait_for_timeout(2600)
        pg.focus('#fire');[(pg.keyboard.press('Enter'),pg.wait_for_timeout(900)) for _ in range(4)];pg.wait_for_timeout(1800);print('four balls',pg.evaluate(J));pg.screenshot(path=O+'/toy-balls.png')
        y=pg.evaluate('scrollY');pg.mouse.move(683,400);pg.mouse.wheel(0,500);pg.wait_for_timeout(500);print('wheel over the toy scrolls',pg.evaluate('scrollY')-y)
        pg.evaluate('__go(2)');pg.wait_for_timeout(500);pg.evaluate('__go(7.4)');pg.wait_for_timeout(1200);print('come back later',pg.evaluate(J))
        pg.evaluate('scrollTo(0,0)');pg.wait_for_timeout(500);pg.evaluate('document.activeElement.blur()');f=[]
        for i in range(17):pg.keyboard.press('Tab');pg.wait_for_timeout(120);f.append(pg.evaluate("document.activeElement.textContent.trim().slice(0,14)"))
        print('tab order',f);pg.evaluate('scrollTo(0,0)');pg.wait_for_timeout(300);pg.focus('.ages a');pg.wait_for_timeout(900);print('tabbing to an age shows it at',round(pg.evaluate('__st().s'),2),pg.evaluate("getComputedStyle(document.querySelector('.ages')).opacity"))
        print('hit test',pg.evaluate("(()=>{__go(7.4);return new Promise(r=>setTimeout(()=>r([...document.querySelectorAll('.ages a,.play button')].map(a=>{const q=a.getBoundingClientRect(),e=document.elementFromPoint(q.x+q.width/2,q.y+q.height/2);return e==a})),900))})()"))
        for w,h in((1366,768),(1920,1080),(820,1100),(1024,640)):pg.set_viewport_size({'width':w,'height':h});pg.wait_for_timeout(500);print(w,h,'overflow',pg.evaluate('document.documentElement.scrollWidth-innerWidth'),'height',pg.evaluate('document.documentElement.scrollHeight'))
        print('other hosts',[r for r in R if not r.startswith('/'.join(U.split('/')[:3])) and not r.startswith(('data:','blob:'))])
    if PART=='phone':
        pg=new(390,844,1);pg.evaluate('__go(7.4)');pg.wait_for_timeout(1500);cd=pg.context.new_cdp_session(pg)
        def touch(P,end=True):
            cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':P[0][0],'y':P[0][1]}]})
            for x,y in P[1:]:cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y}]});pg.wait_for_timeout(16)
            if end:cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        y=pg.evaluate('scrollY');touch([(195+i*7,455-i*3) for i in range(20)],False);pg.screenshot(path=O+'/phone-drag.png');cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});pg.wait_for_timeout(2500);print('finger on a block: scrolled',pg.evaluate('scrollY')-y,pg.evaluate(J));pg.screenshot(path=O+'/phone-fell.png')
        pg.tap('#restack');pg.wait_for_timeout(2600);print('restacked',pg.evaluate(J));y=pg.evaluate('scrollY');touch([(22,690-i*14) for i in range(18)]);pg.wait_for_timeout(700);print('finger beside it: scrolled',pg.evaluate('scrollY')-y,'overflow',pg.evaluate('document.documentElement.scrollWidth-innerWidth'),'page',pg.evaluate('document.documentElement.scrollHeight'))
    if PART=='still':
        for n,(w,h,m,q,k) in enumerate([(1366,768,0,'',{'reduced_motion':'reduce'}),(390,844,1,'?still',{})]):
            pg=new(w,h,m,q,False,**k);print(q or 'reduced motion','live?',pg.evaluate("document.documentElement.classList.contains('live')"),'overflow',pg.evaluate('document.documentElement.scrollWidth-innerWidth'),'age links',pg.evaluate("[...document.querySelectorAll('.ages a')].filter(a=>a.offsetWidth).length"));pg.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')");pg.wait_for_timeout(900);print('pictures',pg.evaluate("[...document.images].map(i=>i.naturalWidth)"));pg.screenshot(path=f'{O}/still{n}.png',full_page=True)
        b2=p.chromium.launch(channel='chrome',headless=True,args=['--disable-gpu','--disable-software-rasterizer','--disable-3d-apis']);pg=new(1366,768,wait=False,br=b2);print('no WebGL live?',pg.evaluate("document.documentElement.classList.contains('live')"),'pictures',pg.evaluate('document.images.length'));b2.close()
    if PART=='links':
        h=set(re.findall(r'href="(https://www\.shumee\.in[^"]*)"',open(sys.argv[4]).read()));pg=b.new_context(user_agent='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36').new_page()
        for u in sorted(h):
            try:r=pg.goto(u,wait_until='domcontentloaded',timeout=25000);print(r.status,pg.url,'|',pg.title()[:60])
            except Exception as e:print('FAIL',u,str(e)[:90])
    print('errors',E[:6]);b.close()
