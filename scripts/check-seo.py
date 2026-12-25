#!/usr/bin/env python3
"""Check the canonical Turkish and English site before publication (stdlib only)."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
import json
import xml.etree.ElementTree as ET
from collections import Counter

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://omeryavuz.net"
S = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
X = "{http://www.w3.org/1999/xhtml}"
errors = []

class Page(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.canonical, self.alts, self.titles, self.h1, self.ids, self.links = [], {}, [], [], [], []
        self.meta, self.og, self.jsonld, self.lang = {}, {}, [], None
        self.capture = None
        self.text = ""
        self.feed(source)
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"): self.ids.append(a["id"])
        if tag == "html": self.lang = a.get("lang")
        if tag == "link":
            if a.get("rel") == "canonical": self.canonical.append(a.get("href"))
            if a.get("rel") == "alternate" and a.get("hreflang"): self.alts[a["hreflang"]] = a.get("href")
        if tag == "meta":
            if a.get("name"): self.meta[a["name"]] = a.get("content", "")
            if a.get("property"): self.og[a["property"]] = a.get("content", "")
        if tag == "a" and a.get("href"): self.links.append(a["href"])
        if tag in ("title", "h1") or tag == "script" and a.get("type") == "application/ld+json":
            self.capture, self.text = tag, ""
    def handle_data(self, data):
        if self.capture: self.text += data
    def handle_endtag(self, tag):
        if tag != self.capture: return
        if tag == "title": self.titles.append(self.text.strip())
        if tag == "h1": self.h1.append(self.text.strip())
        if tag == "script": self.jsonld.append(json.loads(self.text))
        self.capture = None

def require(condition, message):
    if not condition: errors.append(message)

def local_file(url):
    path = unquote(urlsplit(url).path).lstrip("/")
    return ROOT / (path + "index.html" if not path or path.endswith("/") else path)

sitemap = ET.parse(ROOT / "sitemap.xml").getroot()
pages, alternate = {}, {}
for entry in sitemap.findall(S + "url"):
    url = entry.findtext(S + "loc")
    require(url.startswith(ORIGIN + "/") and url.endswith("/"), f"Invalid URL: {url}")
    require(url not in pages, f"Duplicate sitemap URL: {url}")
    alternate[url] = {x.get("hreflang"): x.get("href") for x in entry.findall(X + "link")}
    file = local_file(url)
    if not file.is_file():
        errors.append(f"Missing page: {url}")
        continue
    pages[url] = Page(file.read_text(encoding="utf-8"))
titles = Counter()
inlinks = Counter()
for url, page in pages.items():
    require(page.canonical == [url], f"{url}: wrong canonical")
    require(len(page.titles) == 1 and bool(page.titles[0]), f"{url}: missing title")
    titles.update(page.titles)
    require(len(page.h1) == 1 and bool(page.h1[0]), f"{url}: expected one H1")
    require(bool(page.meta.get("description")), f"{url}: missing description")
    require("noindex" not in page.meta.get("robots", "").lower(), f"{url}: noindex")
    require(page.og.get("og:url") == url and bool(page.og.get("og:title")), f"{url}: invalid social metadata")
    require(page.lang in ("tr", "en"), f"{url}: invalid language")
    require(page.alts == alternate[url] and set(page.alts) == {"tr", "en", "x-default"}, f"{url}: hreflang mismatch")
    require(page.alts.get(page.lang) == url and page.alts.get("x-default") == page.alts.get("tr"), f"{url}: invalid self/x-default")
    require(len(page.jsonld) == 1 and bool(page.jsonld[0].get("@graph")), f"{url}: missing structured data")
    require(len(page.ids) == len(set(page.ids)), f"{url}: duplicate id")
    for lang, target in page.alts.items():
        require(target in pages and pages[target].alts == page.alts, f"{url}: nonreciprocal {lang} hreflang")
    for link in page.links:
        target = urlsplit(urljoin(url, link))
        if target.netloc != urlsplit(ORIGIN).netloc or target.scheme not in ("http", "https"): continue
        base = ORIGIN + target.path
        if base in pages:
            if base != url: inlinks[base] += 1
            if target.fragment:
                require(unquote(target.fragment) in pages[base].ids, f"{url}: missing fragment {link}")
        elif target.path.endswith("/") or target.path.endswith(".html"):
            require(local_file(base).is_file(), f"{url}: missing local page {link}")
for title, count in titles.items(): require(count == 1, f"Duplicate title: {title}")
for url in pages:
    if url != ORIGIN + "/": require(inlinks[url] > 0, f"Orphan page: {url}")
robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
require("Sitemap: " + ORIGIN + "/sitemap.xml" in robots, "robots.txt lacks sitemap")
require("Disallow: /\n" not in robots, "robots.txt blocks site")
if errors:
    print("\n".join(errors))
    raise SystemExit(1)
print(f"SEO checks passed for {len(pages)} canonical pages; {sum(inlinks.values())} internal links checked.")
