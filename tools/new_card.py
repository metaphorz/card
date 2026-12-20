#!/usr/bin/env python3
"""Make a new card folder: python3 tools/new_card.py martha-xmas-2026 --to Martha --from "Love, Paul" --message "..."

The folder name is the card's address: https://<user>.github.io/card/<slug>/
"""
import argparse, html, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>{title}</title>
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="../engine/card.css">
<script type="importmap">{{ "imports": {{ "three": "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js", "papercraft/": "../engine/" }} }}</script>
</head>
<body>
<!-- This card's words. Edit them here, or make another card with tools/new_card.py -->
<script type="application/json" id="card">
{data}
</script>
<script type="module" src="../engine/card.js"></script>
<noscript>This pop-up card needs JavaScript to unfold.</noscript>
</body>
</html>
"""

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slug", help="folder name and address, e.g. martha-xmas-2026")
    ap.add_argument("--to", required=True, help="who the card is for (printed on the cover and the banner)")
    ap.add_argument("--from", dest="sender", default="", help='how it is signed, e.g. "Love, Paul"')
    ap.add_argument("--message", default="", help="the note that slides in after the card opens")
    ap.add_argument("--headline", default="Merry Christmas", help="the small line on the banner")
    ap.add_argument("--theme", default="xmas", help="a file in engine/themes/ (without .js)")
    ap.add_argument("--force", action="store_true", help="overwrite an existing card")
    a = ap.parse_args()
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", a.slug) or a.slug in ("engine", "tools"):
        sys.exit("slug: lowercase letters, digits and dashes only")
    if not (ROOT / "engine" / "themes" / f"{a.theme}.js").exists():
        sys.exit(f"no theme engine/themes/{a.theme}.js")
    out = ROOT / a.slug / "index.html"
    if out.exists() and not a.force:
        sys.exit(f"{out.relative_to(ROOT)} exists (use --force to overwrite)")
    card = {"to": a.to, "from": a.sender, "headline": a.headline, "message": a.message, "theme": a.theme}
    data = json.dumps(card, indent=2, ensure_ascii=False).replace("</", "<\\/")
    out.parent.mkdir(exist_ok=True)
    out.write_text(PAGE.format(title=html.escape(f"A pop-up card for {a.to}"), desc=html.escape("Tap to open it."), data=data), encoding="utf-8")
    print(f"made {out.relative_to(ROOT)}  ->  /card/{a.slug}/")

if __name__ == "__main__":
    main()
