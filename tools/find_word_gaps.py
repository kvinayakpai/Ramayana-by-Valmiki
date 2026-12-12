import json,sys,re
sys.path.insert(0,'/home/claude/ramayana-by-valmiki/tools')
from decode_sanskrit import decode
from pdfminer.high_level import extract_pages
from pdfminer.layout import LTChar
def walk(o):
    if isinstance(o,LTChar): yield o
    elif hasattr(o,'__iter__'):
        for c in o: yield from walk(c)
src='/mnt/project-files/ramayana/source/valmiki-ramayana.pdf'
a,b=int(sys.argv[1]),int(sys.argv[2])
DIG=re.compile(r'^[\s०-९।॥]')
for pno,page in zip(range(a,b+1),extract_pages(src,page_numbers=list(range(a-1,b)),laparams=None)):
    ch=[c for c in walk(page) if 'Chanakya' in c.fontname]
    rows={}
    for c in ch: rows.setdefault(round(c.y0),[]).append(c)
    for y,r in rows.items():
        r.sort(key=lambda c:c.x0)
        for i in range(len(r)-1):
            c1,c2=r[i],r[i+1]
            if c1.get_text()==' ' or c2.get_text()==' ': continue
            g=c2.x0-c1.x1
            if not (2.5<g<20): continue
            left=''.join(c.get_text() for c in r[:i+1]); right=''.join(c.get_text() for c in r[i+1:])
            try: L=decode(left); R=decode(right); F=decode(left+right)
            except Exception: continue
            if DIG.match(R) or L.endswith(' '): continue
            clean = (F==L+R)
            print(json.dumps({'p':pno,'y':y,'g':round(g,1),'L':L[-20:],'R':R[:20],'clean':clean},ensure_ascii=False),flush=True)
