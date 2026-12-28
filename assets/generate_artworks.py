#!/usr/bin/env python3
"""Generate the twelve original SVG artworks with deterministic seeds."""
from __future__ import annotations

import hashlib
import json
import math
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parent
W, H = 1200, 900

WORKS = [
    ("tidal-memory", "潮汐记忆", "Tidal Memory", 2025, "生成影像", 840101, "#182722", "#B8E2CF", "#F26A45", "loops"),
    ("folds-of-light", "光的褶皱", "Folds of Light", 2024, "生成影像", 840102, "#E8E3D8", "#192B2B", "#E25538", "folds"),
    ("coordinates-of-wind", "风之坐标", "Coordinates of Wind", 2025, "装置", 840103, "#152021", "#D8FF64", "#7DABA1", "field"),
    ("urban-breathing", "城市呼吸", "Urban Breathing", 2023, "装置", 840104, "#DDDCD2", "#273C34", "#EB6848", "bars"),
    ("silent-magnetic-field", "无声磁场", "Silent Magnetic Field", 2025, "装置", 840105, "#121516", "#DDE4D5", "#D8FF64", "magnetic"),
    ("data-tundra", "数据苔原", "Data Tundra", 2024, "数据绘画", 840106, "#DBE0D1", "#2E4538", "#A6553D", "tundra"),
    ("beacon-in-the-dark", "暗夜信标", "Beacon in the Dark", 2023, "装置", 840107, "#16191B", "#E9E5D8", "#FC724A", "beacon"),
    ("gravity-garden", "引力花园", "Gravity Garden", 2025, "数据绘画", 840108, "#E8E2D6", "#263C30", "#EC6541", "garden"),
    ("time-slices", "时间切片", "Time Slices", 2024, "生成影像", 840109, "#222C2B", "#D9E7D6", "#E66D4B", "slices"),
    ("blue-echo", "蓝色回声", "Blue Echo", 2025, "声音视觉", 840110, "#12252D", "#8CB9C5", "#D8FF64", "echo"),
    ("stardust-machine", "星尘机器", "Stardust Machine", 2023, "数据绘画", 840111, "#E3DED1", "#2D3631", "#CF6341", "stardust"),
    ("spatial-verses", "空间诗行", "Spatial Verses", 2024, "声音视觉", 840112, "#182421", "#D9E7D2", "#D8FF64", "verses"),
]

DESCRIPTIONS = [
    "采集一段海岸线七日内的潮汐数据，让往复的水位成为一幅缓慢展开的记忆地形。",
    "将日光穿过旧厂房玻璃窗的折射轨迹折叠成十二层半透明平面，光因此拥有了重量。",
    "风速、方向和观者的移动共同牵动悬挂线阵，以不可见的气流重写空间的坐标。",
    "把城市昼夜的声音振幅转译为呼吸般起伏的立面，建筑不再是静止的边界。",
    "一百二十枚磁针围绕观众的位置偏转，在无接触的牵引中显露个体与场域的关系。",
    "以高寒生态的长期观测数据为养分，生成一片不断向画面边缘蔓延的数字植被。",
    "在黑暗展厅里，一道微光回应远处的脚步；靠近、停留与离开构成无声的通信。",
    "模拟数百个微小天体之间的引力，让轨迹彼此缠绕，生长为一座没有重力的花园。",
    "把同一空间二十四小时的变化压缩为时间断层，每一层都保存一次不可返回的此刻。",
    "低频声音推动水面细纹，蓝绿色的回声沿着圆形波场扩散，触碰空间的边界。",
    "一台想象中的机械持续收集星尘，轨道、齿轮与粒子共同记录它不曾发生的运行。",
    "将朗读诗歌时的停顿转译为悬挂在空间中的细线，沉默与声音获得了相同的形状。",
]

PALETTE = ["#FAFAF7", "#141414", "#D8FF64", "#E66D4B", "#91A99B"]


def f(value: float) -> str:
    return f"{value:.2f}".rstrip("0").rstrip(".")


def circle(x, y, r, fill="none", stroke="none", width=1, opacity=1, extra=""):
    return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{fill}" stroke="{stroke}" stroke-width="{f(width)}" opacity="{f(opacity)}" {extra}/>'


def line(x1, y1, x2, y2, stroke, width=1, opacity=1, extra=""):
    return f'<line x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}" stroke="{stroke}" stroke-width="{f(width)}" opacity="{f(opacity)}" {extra}/>'


def path(d, stroke, width=1, fill="none", opacity=1, extra=""):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{f(width)}" opacity="{f(opacity)}" {extra}/>'


def rect(x, y, width, height, fill, opacity=1, extra=""):
    return f'<rect x="{f(x)}" y="{f(y)}" width="{f(width)}" height="{f(height)}" fill="{fill}" opacity="{f(opacity)}" {extra}/>'


def polygon(points, fill="none", stroke="none", width=1, opacity=1):
    pts = " ".join(f"{f(x)},{f(y)}" for x, y in points)
    return f'<polygon points="{pts}" fill="{fill}" stroke="{stroke}" stroke-width="{f(width)}" opacity="{f(opacity)}"/>'


def bezier(points):
    p0, p1, p2, p3 = points
    return "M " + f(p0[0]) + " " + f(p0[1]) + " C " + " ".join(f(v) for p in points[1:] for v in p)


def artwork(kind, rng, bg, fg, accent):
    out = [rect(0, 0, W, H, bg)]
    if kind == "loops":
        for j in range(105):
            pts = []
            for i in range(241):
                a = i * math.tau / 240
                radius = 110 + j * 3.3
                wobble = 26 * math.sin(a * 5 + j * .06) + 10 * math.sin(a * 11 + j * .03)
                x = 600 + (radius + wobble) * math.cos(a) * 1.25
                y = 456 + (radius + wobble) * math.sin(a) * .79
                pts.append((x, y))
            d = "M " + " L ".join(f"{f(x)} {f(y)}" for x, y in pts) + " Z"
            out.append(path(d, accent if j % 21 == 0 else fg, 1.1 if j % 21 else 2.2, opacity=.42 + .45 * j / 105))
        out.append(circle(600, 450, 8, accent))
    elif kind == "folds":
        for i in range(35):
            x = 70 + i * 31
            bend = 180 * math.sin(i * .3)
            pts = [(x, 70), (x + 280 + bend, 250), (x - 130 - bend * .4, 630), (x + 120, 840)]
            out.append(path(bezier(pts), accent if i % 7 == 0 else fg, 18 if i % 7 == 0 else 11, opacity=.1 if i % 7 else .82))
        for i in range(13):
            out.append(line(90, 90 + i * 60, 1110, 90 + i * 60, fg, .7, .28))
    elif kind == "field":
        for j in range(35):
            for i in range(53):
                x, y = 50 + i * 21, 70 + j * 22
                dx, dy = x - 620, y - 430
                angle = math.atan2(dy, dx) + math.sin(x * .013 + y * .017) * 1.7
                length = 7 + 21 * (math.sin(i * .24 + j * .4) ** 2)
                out.append(line(x, y, x + math.cos(angle) * length, y + math.sin(angle) * length, accent if (i + j * 3) % 29 == 0 else fg, 1.3, .76))
        for r in (70, 118, 175):
            out.append(circle(620, 430, r, stroke=accent, width=.8, opacity=.45, extra='stroke-dasharray="2 8"'))
    elif kind == "bars":
        for i in range(65):
            x = 50 + i * 17
            h = 90 + 550 * (math.sin(i * .19) ** 2) * rng.uniform(.4, 1)
            out.append(rect(x, 720 - h, rng.choice([4, 8, 12]), h, accent if i % 13 == 0 else fg, .82))
            out.append(line(x, 720 - h - 18, x, 720 - h - 5, fg, .8))
        out.append(rect(50, 755, 1090, 1, fg, .6))
    elif kind == "magnetic":
        for j in range(38):
            for i in range(52):
                x, y = 62 + i * 21, 50 + j * 21
                angle = math.atan2(y - 450, x - 600) + math.pi / 2
                angle += .45 * math.sin(j * .23 + i * .13)
                l = 3 + 12 * rng.random()
                out.append(line(x - math.cos(angle) * l, y - math.sin(angle) * l, x + math.cos(angle) * l, y + math.sin(angle) * l, accent if rng.random() > .97 else fg, .9, .55))
        out.extend([circle(600, 450, 86, fill=accent, opacity=.13), circle(600, 450, 28, fill=accent), circle(600, 450, 160, stroke=accent, width=.6, opacity=.65)])
    elif kind == "tundra":
        for k in range(270):
            x, y = rng.uniform(80, 1120), rng.uniform(100, 800)
            height = rng.uniform(20, 150) * (y / 900)
            color = accent if k % 12 == 0 else fg
            for n in range(6):
                angle = -math.pi / 2 + rng.uniform(-.75, .75)
                length = height * (1 - n * .09)
                out.append(line(x, y, x + math.cos(angle) * length, y + math.sin(angle) * length, color, rng.uniform(.8, 2.2), .65))
        for i in range(18):
            y = 100 + i * 43
            out.append(path(f"M 0 {y} Q 300 {y-80} 600 {y} T 1200 {y-15}", fg, .7, opacity=.14))
    elif kind == "beacon":
        for r in range(35, 420, 13):
            out.append(circle(600, 440, r, stroke=fg, width=.7, opacity=.12 + (r % 4) * .08))
        for i in range(58):
            a = i * math.tau / 58
            r = 410
            out.append(line(600 + math.cos(a) * 70, 440 + math.sin(a) * 70, 600 + math.cos(a) * r, 440 + math.sin(a) * r, fg, .6, .25))
        out.extend([polygon([(560, 440), (600, 110), (640, 440)], fill=accent, opacity=.92), circle(600, 440, 29, fill=accent), rect(594, 440, 12, 290, fg)])
    elif kind == "garden":
        for k in range(30):
            a = k * math.tau / 30
            x, y = 600 + math.cos(a) * rng.uniform(100, 340), 450 + math.sin(a) * rng.uniform(100, 340)
            for j in range(16):
                pts = []
                for i in range(100):
                    t = i / 99 * math.tau * (2 + k % 3)
                    r = 7 + j * 3 + 26 * math.sin(t * 3 + k)
                    pts.append((x + r * math.cos(t) * 1.4, y + r * math.sin(t)))
                d = "M " + " L ".join(f"{f(px)} {f(py)}" for px, py in pts)
                out.append(path(d, accent if k % 8 == 0 else fg, .75, opacity=.28))
            out.append(circle(x, y, 4, accent if k % 5 == 0 else fg))
    elif kind == "slices":
        for j in range(46):
            y = 65 + j * 17
            shift = math.sin(j * .42) * 170
            pts = [(0, y + 10)]
            for i in range(25):
                x = i * 50
                yy = y + 55 * math.sin(i * .3 + j * .18) + shift * .1
                pts.append((x, yy))
            d = "M " + " L ".join(f"{f(x)} {f(py)}" for x, py in pts)
            out.append(path(d, accent if j % 10 == 0 else fg, 9 if j % 10 == 0 else 5, opacity=.78))
        out.append(rect(810, 0, 1, 900, accent, .8))
    elif kind == "echo":
        for j in range(125):
            r = 5 + j * 4.4
            start = j * .07
            pts = []
            for i in range(220):
                a = start + i / 219 * math.tau
                wobble = math.sin(a * 8 + j * .06) * (3 + j * .11)
                pts.append((600 + (r + wobble) * math.cos(a), 450 + (r + wobble) * math.sin(a)))
            d = "M " + " L ".join(f"{f(x)} {f(y)}" for x, y in pts)
            out.append(path(d, accent if j % 29 == 0 else fg, 1.15, opacity=.25 + .55 * (1 - j / 150)))
        out.append(rect(0, 447, 1200, 2, accent, .8))
    elif kind == "stardust":
        for k in range(10):
            cx, cy = rng.uniform(200, 1000), rng.uniform(150, 750)
            r = rng.uniform(50, 180)
            out.append(circle(cx, cy, r, stroke=fg, width=.7, opacity=.33))
            for j in range(60):
                a = rng.random() * math.tau
                d = r * math.sqrt(rng.random())
                out.append(circle(cx + math.cos(a) * d, cy + math.sin(a) * d, rng.uniform(.6, 2.5), accent if j % 17 == 0 else fg, opacity=.75))
            out.append(line(cx - r * 1.3, cy, cx + r * 1.3, cy, fg, .7, .4))
        out.append(polygon([(100, 780), (410, 170), (850, 650), (1100, 220)], stroke=fg, width=1, opacity=.4))
    elif kind == "verses":
        for i in range(54):
            x = 80 + i * 20
            y = 80 + 55 * math.sin(i * .23)
            length = rng.uniform(170, 650)
            out.append(line(x, y, x + 24 * math.sin(i * .41), y + length, accent if i % 13 == 0 else fg, 1 + (i % 3), .75))
            out.append(circle(x, y, rng.uniform(2, 6), fill=accent if i % 13 == 0 else fg))
            if i % 4 == 0:
                out.append(circle(x + 24 * math.sin(i * .41), y + length, rng.uniform(2, 7), stroke=fg, width=.8))
        for i in range(4):
            out.append(path(f"M 40 {220+i*150} Q 300 {100+i*150} 600 {230+i*150} T 1160 {220+i*150}", fg, .7, opacity=.3))
    else:
        raise ValueError(kind)
    out.append(rect(24, 24, 1152, 852, "none", extra=f'stroke="{fg}" stroke-width="0.6" opacity="0.25"'))
    return "".join(out)


def main():
    manifest = []
    for slug, title, english, year, medium, seed, bg, fg, accent, kind in WORKS:
        rng = random.Random(seed)
        svg = (
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-labelledby="title desc">'
            f'<title id="title">{title} / {english}</title><desc id="desc">林见深原创生成艺术作品，{medium}，{year}。固定种子 {seed}。</desc>'
            f'{artwork(kind, rng, bg, fg, accent)}</svg>'
        )
        svg_path = ROOT / f"{slug}.svg"
        svg_path.write_text(svg, encoding="utf-8")
        manifest.append({
            "id": slug,
            "title": title,
            "englishTitle": english,
            "year": year,
            "medium": medium,
            "seed": seed,
            "generator": kind,
            "image": f"/artworks/{slug}.png",
            "sourceSvg": f"assets/{slug}.svg",
            "description": DESCRIPTIONS[len(manifest)],
            "palette": [bg, fg, accent],
            "dimensions": "1200 × 900 px",
            "license": "CC0-1.0",
            "sha256Svg": hashlib.sha256(svg.encode()).hexdigest(),
        })
    (ROOT / "works.json").write_text(json.dumps({"fictionalArtist": "林见深", "works": manifest}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tokens = {
        "color": {
            "light": {"background": "#FAFAF7", "text": "#141414", "surface": "#F0F0E9", "muted": "#62665D", "line": "#D9DAD0", "accent": "#D8FF64", "accentText": "#141414"},
            "dark": {"background": "#121310", "text": "#EEEFE6", "surface": "#1D201B", "muted": "#B1B6A9", "line": "#363B32", "accent": "#D8FF64", "accentText": "#141414"}
        },
        "typography": {"display": "Georgia, 'Songti SC', 'Noto Serif CJK SC', serif", "body": "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif", "bodyPx": 16, "lineHeight": 1.65, "heroDesktopPx": 96, "heroMobilePx": 48},
        "space": {"unitPx": 4, "pageGutterDesktopPx": 56, "pageGutterMobilePx": 20, "sectionDesktopPx": 120, "sectionMobilePx": 72},
        "layout": {"contentMaxPx": 1440, "breakpointsPx": [390, 768, 1024, 1440], "galleryColumns": [1, 2, 2, 3]},
        "motion": {"uiMs": 200, "canvasTargetFps": 60, "reducedMotion": "static-frame"},
        "artwork": {"width": W, "height": H, "aspectRatio": "4:3", "seeds": "840101–840112", "source": "Original deterministic SVG rendered in Chromium"}
    }
    (ROOT / "tokens.json").write_text(json.dumps(tokens, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"svgFiles": len(manifest), "seeds": [w[5] for w in WORKS], "output": str(ROOT)}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
