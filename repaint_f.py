#!/usr/bin/env python3
"""إعادة تلوين صفحات الموقع على بالتة F (فحمي + برتقالي).
بيعدّل ملفات المصدر فقط؛ البناء بعد كده بـ build_portal.py / build_all.py.
نسخة احتياطية من كل ملف قبل التعديل: <name>.preF
"""
import re
import sys

SRC = ["page-portal-v2.html", "src.html", "page-volt.html", "page-deutsch.html",
       "ask.html", "ask-social-p4.html", "ask-social-p5.html", "ask-social-p6.html",
       "pay.html"]

RGBA = [
    (r"rgba\(\s*255\s*,\s*47\s*,\s*208\s*,\s*([\d.]+)\s*\)", r"rgba(228,105,42,\1)"),
    (r"rgba\(\s*192\s*,\s*38\s*,\s*255\s*,\s*([\d.]+)\s*\)", r"rgba(201,84,30,\1)"),
    (r"rgba\(\s*185\s*,\s*166\s*,\s*255\s*,\s*([\d.]+)\s*\)", "__LILAC__"),
    (r"rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*0?\.0?3\s*\)", "rgba(34,37,43,.04)"),
    (r"rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*0?\.0?4\s*\)", "rgba(34,37,43,.05)"),
    (r"rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*0?\.1[0-9]\s*\)", "rgba(34,37,43,.08)"),
    (r"rgba\(\s*9\s*,\s*4\s*,\s*18\s*,", "rgba(244,244,244,"),
    (r"rgba\(\s*16\s*,\s*6\s*,\s*28\s*,", "rgba(255,255,255,"),
    (r"rgba\(\s*28\s*,\s*12\s*,\s*48\s*,\s*[\d.]+\s*\)", "#FFFFFF"),
    (r"rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*[\d.]+\s*\)", "rgba(34,37,43,.12)"),
    (r"rgba\(\s*7\s*,\s*4\s*,\s*15\s*,\s*0\s*\)", "rgba(244,244,244,0)"),
    (r"rgba\(\s*5\s*,\s*9\s*,\s*11\s*,\s*0\s*\)", "rgba(244,244,244,0)"),
    (r"rgba\(\s*245\s*,\s*196\s*,\s*106\s*,\s*([\d.]+)\s*\)", r"rgba(228,105,42,\1)"),
    (r"rgba\(\s*61\s*,\s*255\s*,\s*192\s*,\s*([\d.]+)\s*\)", r"rgba(228,105,42,\1)"),
    (r"rgba\(\s*77\s*,\s*184\s*,\s*255\s*,\s*([\d.]+)\s*\)", r"rgba(201,84,30,\1)"),
    (r"rgba\(\s*255\s*,\s*224\s*,\s*102\s*,\s*([\d.]+)\s*\)", r"rgba(232,163,61,\1)"),
    (r"rgba\(\s*64\s*,\s*224\s*,\s*255\s*,\s*([\d.]+)\s*\)", r"rgba(228,105,42,\1)"),
    (r"rgba\(\s*244\s*,\s*240\s*,\s*255\s*,\s*([\d.]+)\s*\)", r"rgba(34,37,43,\1)"),
    (r"rgba\(\s*255\s*,\s*210\s*,\s*30\s*,\s*([\d.]+)\s*\)", r"rgba(232,163,61,\1)"),
    (r"rgba\(\s*221\s*,\s*0\s*,\s*0\s*,\s*([\d.]+)\s*\)", r"rgba(228,105,42,\1)"),
]

HEX = {
    "#07040f": "#F4F4F4", "#05030b": "#EDEBE7", "#0b0517": "#F7F5F2", "#0b0416": "#F7F5F2",
    "#12061f": "#FFFFFF", "#1b0730": "#F7F5F2", "#1d0733": "#FFFFFF", "#25093d": "#FFFFFF",
    "#0d0418": "#F7F5F2", "#1d1a04": "#F0EDE8", "#0d0b02": "#EFEDE9", "#22060a": "#FBEFE9",
    "#f4f0ff": "#22252B", "#b9a6ff": "#6E7076", "#a99ec4": "#7A7C82",
    "#ff2fd0": "#E4692A", "#c026ff": "#C9541E", "#ff63de": "#F08A55", "#d45bff": "#D8602A",
    "#ffd9f4": "#FDEBE1", "#ffc48a": "#F6C9A8",
    "#f3ead9": "#22252B", "#08152e": "#F4F4F4", "#050b1a": "#EDEBE7", "#03060f": "#FFFFFF",
    "#fde3b2": "#C9541E", "#b9b0a3": "#6E7076", "#d21f2b": "#C9541E",
    "#05090b": "#F4F4F4", "#0c1416": "#FFFFFF", "#111c1f": "#F7F5F2", "#e9f6f1": "#22252B",
    "#9db3ab": "#6E7076", "#3dffc0": "#E4692A", "#4db8ff": "#C9541E", "#ffe066": "#E8A33D",
    "#04120e": "#22252B", "#79ffd6": "#F08A55", "#7ac9ff": "#D8602A", "#d3ecff": "#FDEBE1",
    "#ffeaa7": "#FDEBE1", "#0d0304": "#EFEDE9", "#0a0203": "#EFEDE9", "#111": "#22252B",
    "#0a2436": "#F7F5F2", "#060b18": "#EFEDE9", "#241d06": "#F0EDE8", "#0d0a02": "#EFEDE9",
}

# #fff / #ffffff داخل خصائص النص والحدود → فحمي؛ كخلفية يفضل أبيض
WHITE_TEXT = re.compile(r"(?<![\w-])(color\s*:\s*)#fff(?:fff)?\b", re.I)
WHITE_VAR = re.compile(r"(--(?:txt|ink|text|fg)\s*:\s*)#fff(?:fff)?\b", re.I)
WHITE_FILL = re.compile(r'(fill\s*=\s*["\'])#fff(?:fff)?(["\'])', re.I)


DARK_RGBA = re.compile(r"rgba\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*([\d.]+)\s*\)")


def fix_dark_rgba(s):
    def f(m):
        r, g, b, a = int(m.group(1)), int(m.group(2)), int(m.group(3)), float(m.group(4))
        lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255.0
        if lum < 0.22 and (r, g, b) != (34, 37, 43):
            if a >= 0.5:
                return "rgba(255,255,255,%.2f)" % a
            return "rgba(34,37,43,%.2f)" % min(a, 0.12)
        return m.group(0)
    return DARK_RGBA.sub(f, s)

POLISH = """
/* --- بالتة F: لمسات نهائية --- */
.btn.solid,.btn.live{background:#E4692A!important;color:#fff!important;border-color:#E4692A!important;
  box-shadow:0 6px 18px rgba(228,105,42,.28)!important;animation:none!important;opacity:1!important}
.btn.solid:hover,.btn.live:hover{background:#C9541E!important;filter:none!important}
.hcta{background:rgba(228,105,42,.12)!important;color:#22252B!important}
"""

SPACETIME_POLISH = """
.btn.live{background:#FFFFFF!important;color:#22252B!important;border-color:rgba(228,105,42,.55)!important;
  box-shadow:none!important;animation:none!important}
.btn.live:hover{background:#E4692A!important;color:#FFFFFF!important}
a.btn.live[href^="pay.html"]{background:#E4692A!important;color:#FFFFFF!important;border-color:#E4692A!important;
  box-shadow:0 6px 18px rgba(228,105,42,.28)!important}
.sbToggle{background:#FFFFFF!important;color:#22252B!important;border:1px solid rgba(34,37,43,.16)!important;
  box-shadow:0 3px 12px rgba(34,37,43,.12)!important}
"""


def repaint(s, extra=""):
    s = fix_dark_rgba(s)
    # النص الغامق على أزرار برتقالي: يفضل فحمي (مش يتحول لأبيض)
    s = re.sub(r"(color\s*:\s*)#07040f\b", r"\1#22252B", s, flags=re.I)
    s = re.sub(r"(color\s*:\s*)rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*([\d.]+)\s*\)",
               r"\1rgba(34,37,43,\2)", s)
    for pat, rep in RGBA:
        if rep == "__LILAC__":
            def lilac(m):
                a = float(m.group(1)) * 0.62
                return "rgba(34,37,43,%.2f)" % max(a, 0.05)
            s = re.sub(pat, lilac, s)
            continue
        s = re.sub(pat, rep, s)
    for a, b in HEX.items():
        s = re.sub(re.escape(a) + r"\b", b, s, flags=re.I)
    s = WHITE_TEXT.sub(r"\1#22252B", s)
    s = WHITE_VAR.sub(r"\1#22252B", s)
    s = WHITE_FILL.sub(r"\1#22252B\2", s)
    # لمعة النيون على خلفية فاتحة مش مطلوبة
    s = re.sub(r"animation\s*:\s*(?:haloShift|glowPulse|softFlicker|sweep|breathe)[^;}]*", "animation:none", s)
    s = re.sub(r"text-shadow\s*:[^;}]*", "text-shadow:none", s)
    s = re.sub(r"drop-shadow\(\s*0\s+0\s+[\d.]+px\s+rgba\([^)]*\)\s*\)",
               "drop-shadow(0 2px 6px rgba(34,37,43,.18))", s)
    s = s.replace(POLISH, "").replace(SPACETIME_POLISH, "")
    s = s.replace("</style>", POLISH + extra + "</style>", 1)
    return s


if __name__ == "__main__":
    for f in SRC:
        try:
            s = open(f, encoding="utf-8").read()
        except FileNotFoundError:
            print("missing", f)
            continue
        if "preF" not in f:
            open(f + ".preF", "w", encoding="utf-8").write(s)
        out = repaint(s, SPACETIME_POLISH if f == "src.html" else "")
        open(f, "w", encoding="utf-8").write(out)
        print(f, len(s), "->", len(out))
