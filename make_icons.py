#!/usr/bin/env python3
"""يبني أيقونات التطبيق (PWA) من لوجو Three اللي في هيدر الموقع.

الأيقونة = wordmark-three.svg (THREE ⇐) على خلفية من ألوان الموقع.
لتغيير الألوان: عدّل BG_STOPS و WORD_FILL تحت، وشغّل:  python3 make_icons.py
محتاج google-chrome أو chromium.

ملفات لوجو الزمكان القديمة محفوظة جانبًا باسم spacetime-icon-*.png
لو حبيت ترجع لها، انسخها على أسماء icon-*.png تاني.
"""

import os
import re
import shutil
import subprocess
import sys
import tempfile

# ---- الألوان (عدّل هنا بس) ----
BG_STOPS = [("0%", "#2a0b4a"), ("55%", "#12061f"), ("100%", "#07040f")]
WORD_FILL = "#f4f0ff"

SOURCE = "wordmark-three.svg"
WORD_W, WORD_H = 2891, 544

TARGETS = [
    ("icon-512.png", 512, 0.86),
    ("icon-192.png", 192, 0.86),
    ("apple-touch-icon.png", 180, 0.86),
    ("icon-maskable-512.png", 512, 0.60),
]

CHROME = (shutil.which("google-chrome") or shutil.which("chromium")
          or shutil.which("chromium-browser"))


def wordmark_body():
    raw = open(SOURCE, encoding="utf-8").read()
    body = raw.split(">", 1)[1].rsplit("</svg>", 1)[0]
    body = re.sub(r"<title>.*?</title>", "", body, flags=re.S)
    return body.replace('fill="#F4F0FF"', 'fill="%s"' % WORD_FILL).strip()


def build(size, fill_ratio, body):
    w = size * fill_ratio
    s = w / WORD_W
    h = WORD_H * s
    x = (size - w) / 2.0
    y = (size - h) / 2.0
    stops = "".join('<stop offset="%s" stop-color="%s"/>' % (o, c) for o, c in BG_STOPS)
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d">\n'
        '  <defs><radialGradient id="bg" cx="50%%" cy="38%%" r="72%%">%s</radialGradient></defs>\n'
        '  <rect width="%d" height="%d" fill="url(#bg)"/>\n'
        '  <g transform="translate(%.2f %.2f) scale(%.6f)">%s</g>\n'
        '</svg>\n'
    ) % (size, size, size, size, stops, size, size, x, y, s, body)


def render(svg_text, size, out):
    tmp = tempfile.mkdtemp()
    page = os.path.join(tmp, "icon.html")
    with open(page, "w", encoding="utf-8") as fh:
        fh.write('<!doctype html><meta charset="utf-8">'
                 '<style>*{margin:0;padding:0}html,body{background:transparent}'
                 'svg{display:block}</style>' + svg_text)
    subprocess.run(
        [CHROME, "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
         "--force-device-scale-factor=1", "--window-size=%d,%d" % (size, size),
         "--screenshot=" + out, "--virtual-time-budget=2000", "file://" + page],
        check=True, capture_output=True)
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    if not CHROME:
        sys.exit("محتاج google-chrome أو chromium")
    body = wordmark_body()
    with open("icon.svg", "w", encoding="utf-8") as fh:
        fh.write(build(512, 0.86, body))
    for name, size, ratio in TARGETS:
        render(build(size, ratio, body), size, name)
        print(name, size)
