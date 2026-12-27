"""version 2 type: subsets the web fonts and writes the letter outlines used by the wooden letters.
python tools/fonts-v2.py FOLDER_WITH_FONTSOURCE_NODE_MODULES   (needs fonttools + brotli)"""
import sys,json,os
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
D=sys.argv[1]+'/@fontsource/';R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','src-v2')
A=D+'alfa-slab-one/files/alfa-slab-one-latin-400-normal.woff2';Z=D+'zilla-slab/files/zilla-slab-latin-600-normal.woff2'
L=[*range(32,127),0xa0,0x2013,0x2018,0x2019,0x201c,0x201d,0x2026,0x2192]
for s,d in((A,'alfa'),(Z,'zilla')):
    f=TTFont(s);o=subset.Options();o.flavor='woff2';o.layout_features=['kern','liga'];o.hinting=False;q=subset.Subsetter(o);q.populate(unicodes=L);q.subset(f);subset.save_font(f,f'{R}/fonts/{d}.woff2',o);print(d,os.path.getsize(f'{R}/fonts/{d}.woff2'))
f=TTFont(A);gs=f.getGlyphSet();cm=f.getBestCmap();cap=f['OS/2'].sCapHeight or 700;N=6;out={}
for c in "ABCDEFGHILMNOPRSTUWY0123456789.!',?+\u2013":
    p=DecomposingRecordingPen(gs);gs[cm[ord(c)]].draw(p);cs=[]
    for op,a in p.value:
        if op=='moveTo':cur=[a[0]];last=a[0]
        elif op=='lineTo':cur.append(a[0]);last=a[0]
        elif op=='qCurveTo':
            q=list(a);on=q.pop()
            for i,k in enumerate(q):
                e=on if i==len(q)-1 else((k[0]+q[i+1][0])/2,(k[1]+q[i+1][1])/2)
                for j in range(1,N+1):
                    t=j/N;cur.append(tuple((1-t)**2*last[i]+2*t*(1-t)*k[i]+t*t*e[i] for i in(0,1)))
                last=e
        elif op=='curveTo':
            a=[last,*a]
            for j in range(1,N+1):
                t=j/N;b=((1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3);cur.append(tuple(sum(b[z]*a[z][i] for z in range(4)) for i in(0,1)))
            last=a[3]
        elif op in('closePath','endPath'):
            if cur[0]==cur[-1]:cur.pop()
            cs.append(cur)
    x0=min(x for r in cs for x,y in r);x1=max(x for r in cs for x,y in r)
    out[c]=[round((x1-x0)/cap,3)]+[[round(v,3) for x,y in r for v in((x-x0)/cap,y/cap)] for r in cs]
s=json.dumps(out,separators=(',',':'));open(R+'/glyphs.json','w').write(s);print('glyphs',len(s),{c:out[c][0] for c in'TIDY.OWAG'})
