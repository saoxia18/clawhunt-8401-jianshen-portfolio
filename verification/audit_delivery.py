#!/usr/bin/env python3
import hashlib
import json
import re
import struct
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ERRORS = []


def require(condition, message):
    if not condition:
        ERRORS.append(message)


def load(relative):
    return json.loads((ROOT / relative).read_text(encoding="utf-8"))


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def png_size(path):
    data = path.read_bytes()[:24]
    require(data[:8] == b"\x89PNG\r\n\x1a\n", f"Invalid PNG signature: {path.name}")
    return struct.unpack(">II", data[16:24])


def main():
    for relative in ["brief/brief.md", "assets/works.json", "assets/tokens.json", "reference/package.json", "reference/package-lock.json", "rubric/rubric.md", "rubric/rubric.json", "verification/playwright-report.json", "verification/performance.json", "verification/filter-metrics.json", "verification/responsive.json", "verification/contrast.json", "verification/clean-npm-ci.log", "verification/clean-build.log", "verification/clean-test.log", "verification/clean-verification.json", "verification/rubric-results.json", "verification/interaction-trace.zip", "LICENSE_SOURCES.md"]:
        require((ROOT / relative).is_file(), f"Missing required file: {relative}")

    works_document = load("assets/works.json")
    works = works_document["works"]
    require(len(works) == 12, f"Expected 12 works, found {len(works)}")
    require(len({work["id"] for work in works}) == 12, "Work ids are not unique")
    require(len({work["seed"] for work in works}) == 12, "Generation seeds are not unique")
    require(load("reference/src/works.json") == works_document, "Reference and asset works.json differ")
    render = {entry["id"]: entry for entry in load("assets/render_manifest.json")["artworks"]}
    for work in works:
        slug = work["id"]
        svg = ROOT / "assets" / f"{slug}.svg"
        png = ROOT / "assets" / f"{slug}.png"
        public_png = ROOT / "reference/public/artworks" / f"{slug}.png"
        for path in [svg, png, public_png]:
            require(path.is_file(), f"Missing artwork: {path.relative_to(ROOT)}")
        if not all(path.is_file() for path in [svg, png, public_png]):
            continue
        require(sha256(svg) == work["sha256Svg"], f"SVG hash mismatch: {slug}")
        require(png_size(png) == (1200, 900), f"Wrong artwork dimensions: {slug}")
        require(png.read_bytes() == public_png.read_bytes(), f"Public/artwork PNG mismatch: {slug}")
        require(slug in render, f"Render manifest missing: {slug}")
        if slug in render:
            require(render[slug]["sha256Png"] == sha256(png), f"PNG hash mismatch: {slug}")
            require(render[slug]["seed"] == work["seed"], f"Seed mismatch: {slug}")
    require(len(list((ROOT / "assets").glob("*.png"))) == 12, "assets/ must contain exactly 12 artwork PNG files")
    require(len(list((ROOT / "assets").glob("*.svg"))) == 12, "assets/ must contain exactly 12 artwork SVG files")

    tokens = load("assets/tokens.json")
    require(tokens["color"]["light"]["background"] == "#FAFAF7", "Wrong light background token")
    require(tokens["color"]["light"]["text"] == "#141414", "Wrong light text token")
    brief = (ROOT / "brief/brief.md").read_text(encoding="utf-8")
    for phrase in ["第一轮修改", "第二轮修改", "第三轮修改", "V4 最终定稿", "BR-08"]:
        require(phrase in brief, f"Brief missing: {phrase}")

    rubric = load("rubric/rubric.json")["items"]
    ids = [item["id"] for item in rubric]
    require(len(ids) == 24 and len(set(ids)) == 24, "Rubric must have 24 unique items")
    require({item["dimension"] for item in rubric} == {"视觉", "功能", "定量"}, "Rubric dimensions incomplete")
    rubric_md = (ROOT / "rubric/rubric.md").read_text(encoding="utf-8")
    for item_id in ids:
        require(item_id in rubric_md, f"Rubric md/json mismatch: {item_id}")
    if (ROOT / "verification/rubric-results.json").is_file():
        results = load("verification/rubric-results.json")["results"]
        require(set(results) == set(ids), "Rubric result ids differ from rubric")
        require(all(entry["pass"] is True for entry in results.values()), "Not all rubric items passed")
    report = load("verification/playwright-report.json")
    require(report["stats"].get("unexpected", 1) == 0, "Playwright has failed tests")
    require(report["stats"].get("expected", 0) == 11, "Expected 11 passing Playwright tests")
    require(load("verification/performance.json")["averageFps"] >= 50, "FPS below threshold")
    require(load("verification/filter-metrics.json")["combinedFilterDurationMs"] < 100, "Filter above 100ms")
    require(load("verification/contrast.json")["light"]["ratio"] >= 4.5, "Contrast below threshold")
    responsive = load("verification/responsive.json")
    require([entry["width"] for entry in responsive["results"]] == [1440, 1024, 768, 390], "Missing responsive widths")
    require(all(entry["document"] <= entry["width"] and entry["body"] <= entry["width"] for entry in responsive["results"]), "Horizontal overflow detected")
    if (ROOT / "verification/clean-verification.json").is_file():
        clean = load("verification/clean-verification.json")
        require(clean.get("npmCiExit") == 0 and clean.get("buildExit") == 0 and clean.get("testExit") == 0, "Clean-room commands did not all pass")
        require(clean.get("sourceHadNoNodeModules") is True and clean.get("sourceHadNoDist") is True, "Clean source was not clean")

    for path in [ROOT / "reference/index.html", *list((ROOT / "reference/src").rglob("*.tsx")), *list((ROOT / "reference/src").rglob("*.ts")), *list((ROOT / "reference/src").rglob("*.css"))]:
        text = path.read_text(encoding="utf-8")
        require(not re.search(r"https?://(?!127\.0\.0\.1|localhost)", text), f"External runtime URL: {path.relative_to(ROOT)}")
        require("href=\"#\"" not in text, f"Placeholder link: {path.relative_to(ROOT)}")

    skip_parts = {"node_modules", "dist", "test-results", "__pycache__"}
    manifest = {}
    for path in sorted(ROOT.rglob("*")):
        if not path.is_file() or any(part in skip_parts for part in path.relative_to(ROOT).parts):
            continue
        if path.name in {".DS_Store", "tsconfig.tsbuildinfo", "file-manifest.json", "audit-result.json"}:
            continue
        manifest[path.relative_to(ROOT).as_posix()] = sha256(path)
    (ROOT / "verification/file-manifest.json").write_text(json.dumps({"algorithm": "SHA256", "files": manifest}, indent=2) + "\n", encoding="utf-8")
    result = {"task": 8401, "pass": not ERRORS, "checks": {"artworks": 12, "rubricItems": len(ids), "playwrightExpected": report["stats"].get("expected"), "manifestFiles": len(manifest)}, "errors": ERRORS}
    (ROOT / "verification/audit-result.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if not ERRORS else 1


if __name__ == "__main__":
    sys.exit(main())
