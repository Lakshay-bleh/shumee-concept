"""pictures for the still version and the share card, taken from the page itself: stills-v2.py URL (dev server)"""
import sys,io,os
sys.path.append("/usr/lib/python3/dist-packages")
from PIL import Image
from playwright.sync_api import sync_playwright
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src-v2')
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=vulkan','--enable-gpu','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':1366,'height':768});pg.goto(sys.argv[1]);pg.wait_for_function('window.__ready')
    S={};pg.add_style_tag(content='.top,.banner,.cap,.play,.ages{display:none!important}')
    for n,v in{'tidy':.05,'heap':1.95,'dark':2.62,'rings':3.6,'haul':4.81,'again':5.6,'wall':6.95,'yours':7.4,'away':8.99}.items():
        pg.evaluate(f'__go({v-.04})');pg.wait_for_timeout(500);pg.evaluate(f'__go({v})');pg.wait_for_timeout(1400);im=Image.open(io.BytesIO(pg.screenshot())).convert('RGB');S[n]=im
        if n=='heap':w=im.resize((1200,675),Image.LANCZOS);w.crop((0,22,1200,652)).save(R+'/public/share.jpg',quality=84)
    b.close()
for n,im in S.items():im.save(f'{R}/still/{n}.webp',quality=78,method=6);print(n,os.path.getsize(f'{R}/still/{n}.webp'))
