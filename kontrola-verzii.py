#!/usr/bin/env python3
"""Kontrola verzií CSS a JS pred nasadením (volá ju deploy-do-cloudflare.sh).

Každý súbor /x.css či /x.js načítaný s ?v= sa porovná so živým webom. Keď sa obsah zmenil,
ale ?v= v HTML ostalo rovnaké ako na živom webe, prehliadač návštevníka si nechá starý súbor
z cache a zmenu nevidí. Vtedy kontrola zastaví nasadenie. Zastaví ho aj vtedy, keď HTML
súbory načítajú ten istý súbor s rôznymi ?v=.

Použitie: python3 -I kontrola-verzii.py [koreň repa]
"""
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
# (priečinok s obsahom workera, adresa živého webu), poradie: najkonkrétnejší prvý
SITES = [("secondbrain", "https://secondbrain.gavalier.sk"), ("", "https://www.gavalier.sk")]
REF = re.compile(r'(?:href|src)="(/[^"?#]+\.(?:css|js))\?v=([^"]+)"')
SKIP = {".git", "node_modules", ".worktrees", ".claude", ".brain", "zdroje", "topics", "vystupy"}


def site_of(html):
    rel = html.relative_to(ROOT).as_posix()
    for folder, base in SITES:
        if not folder or rel.startswith(folder + "/"):
            return folder, base, rel[len(folder) + 1:] if folder else rel
    raise ValueError(rel)


def page_url(base, rel):
    if rel == "index.html":
        return base + "/"
    if rel.endswith("/index.html"):
        return base + "/" + rel[: -len("index.html")]
    return base + "/" + rel


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "kontrola-verzii", "Cache-Control": "no-cache"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.read()
    except Exception:
        return None


# asset (worker, cesta) -> {verzia: [html, ...]}
refs = {}
for html in sorted(ROOT.rglob("*.html")):
    if SKIP & set(html.relative_to(ROOT).parts):
        continue
    folder, base, rel = site_of(html)
    for path, ver in REF.findall(html.read_text(encoding="utf-8", errors="replace")):
        refs.setdefault((folder, base, path), {}).setdefault(ver, []).append((html, rel))

errors = []
for (folder, base, path), vers in sorted(refs.items()):
    if len(vers) > 1:
        errors.append(f"{base}{path}: rôzne ?v= v HTML ({', '.join(sorted(vers))}); zjednoť ich")
        continue
    ver, pages = next(iter(vers.items()))
    local = ROOT / folder / path.lstrip("/")
    if not local.is_file():
        continue
    live = fetch(base + path + "?kontrola=" + ver)
    if live is None or live == local.read_bytes():
        continue
    live_html = fetch(page_url(base, pages[0][1]))
    if live_html is None:
        continue
    live_vers = set(re.findall(re.escape(path) + r'\?v=([^"]+)"', live_html.decode("utf-8", "replace")))
    if ver in live_vers:
        errors.append(f"{base}{path}: obsah sa zmenil, ale ?v={ver} je rovnaké ako na živom webe; zvýš ?v= vo všetkých HTML, ktoré ho načítajú")

if errors:
    print("kontrola verzií: nasadenie zastavené")
    for e in errors:
        print("  " + e)
    sys.exit(1)
print(f"kontrola verzií: OK ({len(refs)} súborov CSS a JS)")
