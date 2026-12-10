"""Обхождане на сайт за одит (само четене).

Употреба:
  python tools/crawl.py https://example.bg audits/example.bg/2026-12-09/crawl --max 200 --delay 0.5 [--extra url1 url2]

Пише:
  pages.jsonl  - един ред на страница (статус, пренасочвания, title, h1, canonical, robots, schema, думи...)
  site.json    - robots.txt, sitemap, достъп на AI ботовете, обобщение (дубликати, параметри, Magento URL-и)

Спазва robots.txt за собствения си user-agent, пауза между заявките, само един хост.
"""
import argparse, collections, json, re, sys, time, urllib.robotparser
from urllib.parse import urljoin, urlparse, urldefrag, parse_qs
import requests
from bs4 import BeautifulSoup

UA = "StenikSEO-Audit/0.1 (+https://stenikseo.com)"
AI_BOTS = {
    "OAI-SearchBot": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot",
    "GPTBot": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1; +https://openai.com/gptbot",
    "ChatGPT-User": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot",
    "ClaudeBot": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
    "Claude-SearchBot": "Mozilla/5.0 (compatible; Claude-SearchBot/1.0; +https://www.anthropic.com)",
    "PerplexityBot": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
    "Googlebot": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Bingbot": "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
}
ROBOTS_TOKENS = ["OAI-SearchBot", "GPTBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User",
                 "PerplexityBot", "Googlebot", "Google-Extended", "Bingbot", "*"]
SKIP_EXT = re.compile(r"\.(jpe?g|png|gif|webp|avif|svg|ico|pdf|zip|rar|mp4|mp3|css|js|woff2?|ttf|xml|json)$", re.I)
MOJIBAKE = re.compile(r"(Ð[\x80-\xBF]|Ñ[\x80-\xBF]|Ð°|Ðµ|Ð¾|Ã©|Ã¨|â€)")
MAGENTO_PATTERNS = {"catalogsearch": "/catalogsearch/", "SID": "SID=", "store_param": "___store=",
                    "index_php": "/index.php/", "sort_order": "product_list_order=", "limit": "product_list_limit=",
                    "mode": "product_list_mode="}


def fetch(session, url, ua=UA, allow_redirects=True, timeout=20):
    t = time.time()
    r = session.get(url, headers={"User-Agent": ua, "Accept-Language": "bg,en;q=0.5"},
                    allow_redirects=allow_redirects, timeout=timeout)
    return r, round(time.time() - t, 2)


def norm(url):
    url, _ = urldefrag(url)
    return url


def text_words(soup):
    for tag in soup(["script", "style", "noscript", "template", "svg"]):
        tag.decompose()
    main = soup.find("main") or soup.find("article") or soup.body or soup
    text = re.sub(r"\s+", " ", main.get_text(" ", strip=True))
    return text, len(re.findall(r"\w+", text, re.UNICODE))


def parse_page(url, r, rt, depth):
    rec = {"url": url, "final_url": r.url, "status": r.status_code, "depth": depth, "time_s": rt,
           "redirects": [{"url": h.url, "status": h.status_code} for h in r.history],
           "content_type": r.headers.get("Content-Type", ""), "x_robots": r.headers.get("X-Robots-Tag", ""),
           "link_header": r.headers.get("Link", ""), "bytes": len(r.content)}
    if "html" not in rec["content_type"].lower():
        return rec, []
    html = r.text
    soup = BeautifulSoup(html, "lxml")
    head_txt = lambda sel, attr: [t.get(attr, "").strip() for t in soup.select(sel)]
    rec["lang"] = (soup.html.get("lang") if soup.html else None)
    rec["title"] = soup.title.get_text(strip=True) if soup.title else None
    rec["titles_count"] = len(soup.find_all("title"))
    rec["meta_description"] = head_txt('meta[name="description"]', "content")
    rec["meta_robots"] = head_txt('meta[name="robots"]', "content")
    rec["canonical"] = head_txt('link[rel="canonical"]', "href")
    rec["hreflang"] = [{"lang": t.get("hreflang"), "href": t.get("href")} for t in soup.select('link[rel="alternate"][hreflang]')]
    rec["h1"] = [h.get_text(" ", strip=True) for h in soup.find_all("h1")]
    rec["h2"] = [h.get_text(" ", strip=True) for h in soup.find_all("h2")][:20]
    rec["og_title"] = head_txt('meta[property="og:title"]', "content")
    jsonld, errors = [], 0
    for s in soup.find_all("script", type="application/ld+json"):
        try:
            data = json.loads(s.string or "")
            items = data if isinstance(data, list) else data.get("@graph", [data]) if isinstance(data, dict) else []
            for it in items:
                if isinstance(it, dict):
                    jsonld.append(it)
        except Exception:
            errors += 1
    rec["jsonld_types"] = sorted({str(it.get("@type")) for it in jsonld})
    rec["jsonld"] = jsonld[:10]
    rec["jsonld_errors"] = errors
    rec["microdata"] = bool(soup.find(attrs={"itemtype": True}))
    imgs = soup.find_all("img")
    rec["images"] = len(imgs)
    rec["images_no_alt"] = sum(1 for i in imgs if not (i.get("alt") or "").strip())
    rec["semantic"] = {t: bool(soup.find(t)) for t in ["main", "article", "nav", "header", "footer", "table"]}
    rec["noscript"] = bool(soup.find("noscript"))
    links = []
    for a in soup.find_all("a", href=True):
        href = a["href"].strip()
        if href.startswith(("mailto:", "tel:", "javascript:", "#")):
            continue
        links.append(norm(urljoin(r.url, href)))
    host = urlparse(r.url).netloc
    internal = [l for l in links if urlparse(l).netloc == host]
    rec["links_internal"] = len(internal)
    rec["links_external"] = len(links) - len(internal)
    text, words = text_words(soup)
    rec["words"] = words
    rec["text_start"] = text[:600]
    rec["mojibake"] = bool(MOJIBAKE.search(html))
    return rec, internal


def robots_report(session, base):
    url = urljoin(base, "/robots.txt")
    out = {"url": url}
    try:
        r, _ = fetch(session, url)
        out["status"] = r.status_code
        body = r.text if r.status_code == 200 else ""
        out["body"] = body[:20000]
        rp = urllib.robotparser.RobotFileParser()
        rp.parse(body.splitlines())
        out["root_allowed"] = {tok: rp.can_fetch(tok, base + "/") for tok in ROBOTS_TOKENS}
        out["sitemaps"] = re.findall(r"(?im)^\s*sitemap:\s*(\S+)", body)
        out["crawl_delay"] = re.findall(r"(?im)^\s*crawl-delay:\s*(\S+)", body)
        return out, rp
    except Exception as e:
        out["error"] = str(e)
        rp = urllib.robotparser.RobotFileParser()
        rp.parse([])
        return out, rp


def sitemap_report(session, urls, cap=5000):
    seen, page_urls, docs = set(), [], []
    queue = list(urls)
    while queue and len(docs) < 50:
        u = queue.pop(0)
        if u in seen:
            continue
        seen.add(u)
        try:
            r, _ = fetch(session, u)
            doc = {"url": u, "status": r.status_code}
            locs = re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", r.text)
            if "<sitemapindex" in r.text:
                doc["kind"] = "index"
                queue.extend(locs)
            else:
                doc["kind"] = "urlset"
                doc["urls"] = len(locs)
                doc["lastmod_unique"] = len(set(re.findall(r"<lastmod>([^<]+)</lastmod>", r.text)))
                page_urls.extend(locs[: max(0, cap - len(page_urls))])
            docs.append(doc)
        except Exception as e:
            docs.append({"url": u, "error": str(e)})
    return {"documents": docs, "urls_total_sampled": len(page_urls)}, page_urls


def bot_access(session, urls):
    res = []
    for u in urls:
        row = {"url": u}
        for name, ua in AI_BOTS.items():
            try:
                r, _ = fetch(session, u, ua=ua, allow_redirects=False, timeout=15)
                row[name] = r.status_code
            except Exception as e:
                row[name] = f"error: {type(e).__name__}"
            time.sleep(0.3)
        res.append(row)
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("start")
    ap.add_argument("out")
    ap.add_argument("--max", type=int, default=200)
    ap.add_argument("--delay", type=float, default=0.5)
    ap.add_argument("--extra", nargs="*", default=[], help="ключови страници, които задължително се обхождат")
    a = ap.parse_args()

    import pathlib
    out = pathlib.Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    s = requests.Session()

    r0, _ = fetch(s, a.start)
    base = f"{urlparse(r0.url).scheme}://{urlparse(r0.url).netloc}"
    host = urlparse(base).netloc
    site = {"start": a.start, "resolved_base": base, "date": time.strftime("%Y-%m-%d %H:%M"),
            "start_redirects": [{"url": h.url, "status": h.status_code} for h in r0.history]}

    # варианти на началния адрес (http/https, www/без www)
    bare = host[4:] if host.startswith("www.") else host
    variants = {}
    for v in [f"http://{bare}/", f"https://{bare}/", f"http://www.{bare}/", f"https://www.{bare}/"]:
        try:
            rv, _ = fetch(s, v)
            variants[v] = {"final": rv.url, "status": rv.status_code, "hops": len(rv.history)}
        except Exception as e:
            variants[v] = {"error": type(e).__name__}
    site["host_variants"] = variants

    site["robots"], rp = robots_report(s, base)
    sm_urls = site["robots"].get("sitemaps") or [urljoin(base, "/sitemap.xml")]
    site["sitemap"], sitemap_pages = sitemap_report(s, sm_urls)

    # обхождане в ширина
    queue = collections.deque([(norm(r0.url), 0)] + [(norm(u), 1) for u in a.extra])
    seen, pages = set(), []
    fh = open(out / "pages.jsonl", "w", encoding="utf-8")
    while queue and len(pages) < a.max:
        url, depth = queue.popleft()
        if url in seen or urlparse(url).netloc != host or SKIP_EXT.search(urlparse(url).path):
            continue
        seen.add(url)
        if not rp.can_fetch(UA, url):
            rec = {"url": url, "skipped": "robots.txt"}
        else:
            try:
                r, rt = fetch(s, url)
                rec, links = parse_page(url, r, rt, depth)
                for l in links:
                    if l not in seen:
                        queue.append((l, depth + 1))
            except Exception as e:
                rec = {"url": url, "error": f"{type(e).__name__}: {e}"}
            time.sleep(a.delay)
        pages.append(rec)
        fh.write(json.dumps(rec, ensure_ascii=False) + "\n")
    fh.close()

    # достъп на AI ботовете: началната + ключовите страници (до 6)
    key = [base + "/"] + a.extra[:5]
    site["bot_access"] = bot_access(s, key)

    # обобщение
    ok = [p for p in pages if p.get("status") == 200 and p.get("title") is not None]
    dup = lambda field: {k: v for k, v in collections.Counter(
        (p.get(field) if isinstance(p.get(field), str) else (p.get(field) or [None])[0]) for p in ok).items()
        if k and v > 1}
    crawled = set(p["url"] for p in pages)
    site["summary"] = {
        "pages_crawled": len(pages),
        "status_counts": dict(collections.Counter(str(p.get("status", p.get("skipped", "error"))) for p in pages)),
        "duplicate_titles": dup("title"),
        "duplicate_descriptions": dup("meta_description"),
        "duplicate_h1": dup("h1"),
        "no_h1": [p["url"] for p in ok if not p.get("h1")][:50],
        "no_description": [p["url"] for p in ok if not p.get("meta_description")][:50],
        "no_canonical": [p["url"] for p in ok if not p.get("canonical")][:50],
        "noindex": [p["url"] for p in ok if "noindex" in (" ".join(p.get("meta_robots", [])) + p.get("x_robots", "")).lower()][:50],
        "mojibake": [p["url"] for p in ok if p.get("mojibake")][:50],
        "jsonld_errors": [p["url"] for p in ok if p.get("jsonld_errors")][:50],
        "jsonld_types": dict(collections.Counter(t for p in ok for t in p.get("jsonld_types", []))),
        "urls_with_params": sum(1 for u in crawled if urlparse(u).query),
        "param_names": dict(collections.Counter(k for u in crawled for k in parse_qs(urlparse(u).query)).most_common(20)),
        "magento_patterns": {k: sum(1 for u in crawled if pat in u) for k, pat in MAGENTO_PATTERNS.items()},
        "non_ascii_urls": sum(1 for u in crawled if re.search(r"%[89A-F][0-9A-F]|[^\x00-\x7f]", urlparse(u).path, re.I)),
        "sitemap_urls_sampled": len(sitemap_pages),
        "sitemap_urls_not_crawled_sample": [u for u in sitemap_pages if u not in crawled][:20],
        "max_depth": max((p.get("depth", 0) for p in pages), default=0),
    }
    json.dump(site, open(out / "site.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps(site["summary"], ensure_ascii=False, indent=1)[:4000])


if __name__ == "__main__":
    sys.exit(main())
