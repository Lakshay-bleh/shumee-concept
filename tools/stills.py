"""renders each toy on its own into src/toys/N.webp: python tools/stills.py URL"""
import sys,os,base64
from playwright.sync_api import sync_playwright
out=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'src/toys')
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=gl-egl','--ignore-gpu-blocklist'],env={**os.environ,'__EGL_VENDOR_LIBRARY_FILENAMES':'/usr/share/glvnd/egl_vendor.d/10_nvidia.json'})
    for i in range(7):
        g=b.new_page(viewport={'width':900,'height':700});g.goto(sys.argv[1]+'?dev');g.wait_for_function("document.documentElement.classList.contains('go')");d=g.evaluate(f"__hold=1;__b.still({i})");open(f'{out}/{i}.webp','wb').write(base64.b64decode(d.split(',')[1]));g.close()
    b.close()
