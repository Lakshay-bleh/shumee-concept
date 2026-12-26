"""bakes the cut-out lettering (outlines for the 3D letters) and the two small web fonts.
python tools/bake.py BAGEL.woff BALOO.woff2   (only needed when the wooden words change)"""
import sys,json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools import subset
bagel,baloo=sys.argv[1:3]
f=TTFont(bagel);gs=f.getGlyphSet();cm=f.getBestCmap();u=f['head'].unitsPerEm;out={}
for ch in sorted(set('GO ON, OPEN IT NOW TIDY UP 0123456+')):
    pen=DecomposingRecordingPen(gs);gs[cm[ord(ch)]].draw(pen);cs=[]
    r=lambda p:[round(p[0]/u,4),round(p[1]/u,4)]
    for op,a in pen.value:
        if op=='moveTo':cs.append([['M',*r(a[0])]])
        elif op=='lineTo':cs[-1].append(['L',*r(a[0])])
        elif op=='curveTo':cs[-1].append(['C',*sum(map(r,a),[])])
        elif op=='qCurveTo':
            a=list(a)
            for i in range(len(a)-1):
                e=a[-1] if i==len(a)-2 else ((a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2)
                cs[-1].append(['Q',*r(a[i]),*r(e)])
    out[ch]={'w':round(gs[cm[ord(ch)]].width/u,4),'c':cs}
json.dump(out,open('src/glyphs.json','w'),separators=(',',':'))
for src,dst,ax in((bagel,'bagel',None),(baloo,'baloo','wght')):
    o=subset.Options();o.flavor='woff2';o.layout_features=['kern','liga','mark']
    g=subset.load_font(src,o);s=subset.Subsetter(o);s.populate(unicodes=[*range(32,127),0x2013,0x2019,0x201c,0x201d,0xb7,0xa9,0x2192,0xd7]);s.subset(g);subset.save_font(g,f'src/fonts/{dst}.woff2',o)
