import base64, io, re, os
from PIL import Image
B='/downloads/'
s=open('page-portal-v2.html',encoding='utf-8').read()

def jpg_uri(p,w,q):
    im=Image.open(p).convert('RGB')
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)), Image.LANCZOS)
    b=io.BytesIO(); im.save(b,'JPEG',quality=q,optimize=True,progressive=True)
    return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()

def png_uri(path,w):
    im=Image.open(path).convert('RGBA')
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)), Image.LANCZOS)
    b=io.BytesIO(); im.save(b,'PNG',optimize=True)
    return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()

def svg_uri(t):
    t=re.sub(r'<\?xml[^>]*\?>','',t).strip()
    return 'data:image/svg+xml;base64,'+base64.b64encode(t.encode()).decode()

# --- hero asset bundles (one file each, keeps index.html small) ---
heroes={'z':(B+'hero-spacetime-1600-518ae2c1.jpg',1000,76),
        'v':(B+'hero-volt-1600-c5c94477.jpg',1000,76),
        'd':(B+'hero-deutsch-1600-f3cd3a40.jpg',1000,76),
        'g':(B+'gateway-full-1600-c8cddf18.jpg',820,72)}
for k,(p,w,q) in heroes.items():
    uri=jpg_uri(p,w,q)
    js='window.HERO=window.HERO||{};window.HERO["%s"]="%s";\n'%(k,uri)
    open('assets-p-%s.js'%k,'w').write(js)
    print('assets-p-%s.js'%k, len(js.encode())//1024,'KB')

apphero=(B+'three-app-hero-1600-5bde66b3.jpg',1000,74)
_js='window.APP_HERO="%s";\n'%jpg_uri(apphero[0],apphero[1],apphero[2])
open('assets-p-app.js','w').write(_js)
print('assets-p-app.js', len(_js.encode())//1024,'KB')

fun={'c1':('images/cover-coloring-card.jpg',900,74),'c2':('images/cover-german-card.jpg',900,74),'c3':('images/cover-stickers.jpg',900,74)}
with open('assets-p-f.js','w') as fh:
    fh.write('window.FUN=window.FUN||{};\n')
    for k,(pth,w,q) in fun.items():
        fh.write('window.FUN["%s"]="%s";\n'%(k,jpg_uri(pth,w,q)))
print('assets-p-f.js', os.path.getsize('assets-p-f.js')//1024,'KB')

# --- index.html build ---
s=s.replace('src="images/models-%s.jpg"'%'p4','')  # no-op guard
for g in ['p4','p5','p6','prep1','prep2','prep3']:
    s=s.replace('src="images/models-%s.jpg"'%g,'src="%s"'%jpg_uri('images/models-%s.jpg'%g,200,70))
s=s.replace('href="images/logo/avatar/favicon_neon.ico"','href="%s"'%png_uri('images/logo/avatar/favicon_neon_32.png',32))
s=s.replace('href="images/logo/avatar/avatar_neon_180.png"','href="%s"'%png_uri('images/logo/avatar/avatar_neon_180.png',180))
s=s.replace('src="images/emblem.jpg"','src="%s"'%jpg_uri('images/emblem.jpg',160,82))
s=s.replace('src="images/logo/badge/badge_neon_512.png"','src="%s"'%png_uri('images/logo/badge/badge_neon_512.png',128))
s=s.replace('src="images/logo/svg/wordmark_neon_white.svg"','src="%s"'%svg_uri(open('images/logo/svg/wordmark_neon_white.svg',encoding='utf-8').read()))
s=s.replace('src="images/logo/svg/wordmark_neon_accent.svg"','src="%s"'%svg_uri(open('images/logo/svg/wordmark_neon_accent.svg',encoding='utf-8').read()))
s=s.replace('</body>','<script src="assets-p-z.js"></script><script src="assets-p-v.js"></script><script src="assets-p-d.js"></script><script src="assets-p-g.js"></script><script src="assets-p-app.js"></script><script src="assets-p-f.js"></script>\n</body>',1)
open('index-v2.html','w',encoding='utf-8').write(s)
print('index-v2.html',len(s.encode()),'bytes')
