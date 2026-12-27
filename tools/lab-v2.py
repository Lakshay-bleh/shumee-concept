"""objects on their own: lab.py OUT w h cols 'name,az,el,dist,tx,ty,tz[,bg[,json]]' ... (dev server on 5294)"""
import sys,io,time
sys.path.append("/usr/lib/python3/dist-packages")
from PIL import Image
from playwright.sync_api import sync_playwright
out,w,h,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=vulkan','--enable-gpu','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':w,'height':h});E=[]
    pg.on('console',lambda m:m.type in('error','warning') and E.append(m.text[:900]));pg.on('pageerror',lambda e:E.append(str(e)[:900]));pg.goto('http://localhost:5294/lab.html');im=[]
    try:pg.wait_for_function('window.ready',timeout=15000)
    except Exception:print(E);b.close();sys.exit(1)
    for a in sys.argv[5:]:
        q=a.split(',',8);A=[repr(q[0])]+q[1:7]+([repr(q[7])] if len(q)>7 and q[7] else (["'#d9d2c6'"] if len(q)>8 else []))+([q[8]] if len(q)>8 else [])
        try:t=pg.evaluate(f"show({','.join(A)})")
        except Exception as e:print(str(e)[:600]);t=0
        im.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB'))
    print(E[:4],'tris',t,'ms',pg.evaluate('window.ms'));b.close()
s=Image.new('RGB',(n*w,-(-len(im)//n)*h))
for i,x in enumerate(im):s.paste(x,(i%n*w,i//n*h))
s.save(out)
