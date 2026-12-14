import re, io, base64, os
from PIL import Image

root = '/downloads/gh-pages'

def emb(fn, w, q):
    im = Image.open(root + '/images/' + fn).convert('RGB')
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=q, optimize=True, progressive=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()

# --- spacetime app ---
src = open(root + '/src.html', encoding='utf-8').read()
html = src
for fn in ['models-p4.jpg','models-p5.jpg','models-p6.jpg','models-prep1.jpg','models-prep2.jpg','models-prep3.jpg']:
    html = html.replace("'" + fn + "'", "'" + emb(fn, 300, 74) + "'")
html = html.replace('src="coloring.jpg"', 'src="' + emb('coloring.jpg', 300, 74) + '"')
html = html.replace('src="research.jpg"', 'src="' + emb('research.jpg', 300, 74) + '"')
html = html.replace("'research.jpg'", "'" + emb('research.jpg', 300, 74) + "'")
for fn in ['map-p4-a.jpg','map-p4-b.jpg','map-p5-a.jpg']:
    html = html.replace("'" + fn + "'", "'" + emb(fn, 820, 66) + "'")
lg = Image.open(root + '/images/logo.png').convert('RGBA')
b = io.BytesIO(); lg.save(b, 'PNG', optimize=True)
logo_uri = 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
html = html.replace('src="logo.png"', 'src="' + logo_uri + '"')
open(root + '/spacetime.html', 'w', encoding='utf-8').write(html)
print('spacetime.html', os.path.getsize(root + '/spacetime.html') // 1024, 'KB')

# --- portal / volt / deutsch ---
for name, out in (('portal','index.html'), ('volt','volt.html'), ('deutsch','deutsch.html')):
    t = open(root + '/page-%s.html' % name, encoding='utf-8').read()
    open(root + '/' + out, 'w', encoding='utf-8').write(t)
    print(out, os.path.getsize(root + '/' + out) // 1024, 'KB')
