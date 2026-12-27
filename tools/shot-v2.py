"""scenes by number: shot.py URL OUT w h s1,s2,.. [cols] [cell]"""
import sys,io
sys.path.append("/usr/lib/python3/dist-packages")
from PIL import Image
from playwright.sync_api import sync_playwright
u,out,w,h=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);S=[float(x) for x in sys.argv[5].split(',')];n=int(sys.argv[6]) if len(sys.argv)>6 else 3;cell=int(sys.argv[7]) if len(sys.argv)>7 else 640
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=vulkan','--enable-gpu','--ignore-gpu-blocklist']);m=w<700
    c=b.new_context(viewport={'width':w,'height':h},has_touch=m,is_mobile=m,device_scale_factor=1);pg=c.new_page();E=[]
    pg.on('console',lambda m:m.type in('error','warning') and E.append(m.text[:700]));pg.on('pageerror',lambda e:E.append(str(e)[:700]));pg.goto(u);pg.wait_for_timeout(3500);im=[]
    for v in S:
        pg.evaluate(f'__go({v-.03 if v>.03 else 0})');pg.wait_for_timeout(420);pg.evaluate(f'__go({v})');pg.wait_for_timeout(1000);im.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB'))
    print(E[:5],pg.evaluate('window.__st&&[__st(),__tri]'));b.close()
ch=round(cell*h/w);s=Image.new('RGB',(n*cell,-(-len(im)//n)*ch))
for i,x in enumerate(im):s.paste(x.resize((cell,ch),Image.LANCZOS),(i%n*cell,i//n*ch))
s.save(out)
