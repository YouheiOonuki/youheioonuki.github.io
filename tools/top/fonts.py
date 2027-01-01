"""総合のトップ（日本語と英語）の題・形の並び・帯の字を、使う字だけの Noto Sans JP にして font/ と top3-font.css に書く: python tools/top/fonts.py <NotoSansJP-VF.ttf>

元は Noto Sans JP の可変書体（SIL OFL 1.1。Windows 11 では C:/Windows/Fonts/NotoSansJP-VF.ttf）。fontTools と brotli が要る。許諾の字は font/OFL.txt（手で置いた物）。
入れる字は、index.html と en/index.html の「題（h1）・top:live の区間・top:sections の区間・税とお金の 1 行」に在る字と、数字（作り方は infra-dashboard の tools/fonts.py と同じ）。
ここに無い字（検索の候補・更新情報のように配信の時に変わる所）は端末の字で出る。題や帯の道具を変えたら node tools/build-top.mjs の後に作り直す（足りないと tests/top-font.test.mjs が落ちる）。
詰め組み（palt）と、英字と数字の kern を残す。
"""
import hashlib, io, os, pathlib, re, sys

os.environ.setdefault("SOURCE_DATE_EPOCH", "0")   # 同じ字からは同じファイル名になるように（head の日時を止める）
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent
SRC, OUT, WEIGHTS = pathlib.Path(sys.argv[1]), ROOT / "font", (900, 700, 500)
PARTS = (("index.html", (r"<h1>.*?</h1>", r"<!-- top:live:begin -->.*?<!-- top:live:end -->", r'<p class="t3-zei">.*?</p>')), ("en/index.html", (r"<!-- top:sections:begin -->.*?<!-- top:sections:end -->",)))


def text():
    out = "0123456789"
    for name, res in PARTS:
        html = (ROOT / name).read_text("utf-8")
        for r in res:
            m = re.search(r, html, re.S)
            if not m:
                sys.exit(f"{name} に {r} が無い")
            out += re.sub(r"<[^>]+>", "", m.group(0))
    return out


def woff2(data, chars):
    opt = subset.Options(flavor="woff2", layout_features=["kern", "palt"], name_IDs=[0, 1, 2, 13, 14], hinting=False)
    font = subset.load_font(io.BytesIO(data), opt)
    s = subset.Subsetter(opt)
    s.populate(unicodes=chars)
    s.subset(font)
    b = io.BytesIO()
    subset.save_font(font, b, opt)
    return b.getvalue()


def ranges(chars):
    out = []
    for c in sorted(chars):
        if out and out[-1][1] == c - 1:
            out[-1][1] = c
        else:
            out.append([c, c])
    return ",".join(f"U+{a:X}" + (f"-{b:X}" if b > a else "") for a, b in out)


chars = ({ord(c) for c in text() if ord(c) > 0x20} | {0x20}) & set(TTFont(SRC).getBestCmap())
for f in OUT.glob("*.woff2"):
    f.unlink()
css = ["/* tools/top/fonts.py が書く（手で直さない）。総合のトップの題・形の並び・帯の字。許諾は /font/OFL.txt */"]
for weight in WEIGHTS:
    b = io.BytesIO()
    instancer.instantiateVariableFont(TTFont(SRC), {"wght": weight}).save(b)
    data = woff2(b.getvalue(), chars)
    name = f"top{weight}.{hashlib.sha256(data).hexdigest()[:8]}.woff2"
    (OUT / name).write_bytes(data)
    css.append(f'@font-face{{font-family:"Noto Sans JP Top";font-weight:{weight};font-display:swap;src:url(font/{name}) format("woff2");unicode-range:{ranges(chars)}}}')
    print(weight, len(chars), len(data))
(ROOT / "top3-font.css").write_text("\n".join(css) + "\n", "utf-8", newline="\n")
