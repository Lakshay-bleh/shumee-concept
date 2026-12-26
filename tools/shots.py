"""stills of any state: python tools/shots.py URL OUTDIR WxH 'js1' 'js2' ...  each js runs, then a picture is taken (JS may call __b.run(seconds))"""
import sys,os
from playwright.sync_api import sync_playwright
url,out,wh,*js=sys.argv[1:];w,h=map(int,wh.split('x'));m=min(w,h)<500
GPU=os.path.exists('/usr/share/glvnd/egl_vendor.d/10_nvidia.json') and not os.environ.get('SOFT')
args=['--use-angle=gl-egl','--ignore-gpu-blocklist'] if GPU else ['--use-angle=swiftshader','--enable-unsafe-swiftshader']
env={**os.environ,**({'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'} if GPU else {})}
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=args,env=env);c=b.new_context(viewport={'width':w,'height':h},has_touch=m,is_mobile=m,device_scale_factor=2 if m else 1);g=c.new_page();E=[]
    g.on('console',lambda x:E.append(x.text[:500]) if x.type in('error','warning') else None);g.on('pageerror',lambda e:E.append(str(e.stack)[:600]))
    g.goto(url+'?dev')
    try:g.wait_for_function("document.documentElement.classList.contains('go')",timeout=20000)
    except Exception as e:print('no go')
    for i,j in enumerate(js):
        try:r=g.evaluate(j);r is not None and print(r)
        except Exception as e:print('ERR',str(e)[:400])
        g.wait_for_timeout(250);g.screenshot(path=f'{out}/{wh}-{i}.png')
    print(E[:6]);b.close()
