#!/usr/bin/env python3
"""Tell Bing and the other IndexNow search engines which pages changed. Run it after a push is live. Standard library only.

Sends the sitemap pages carrying the newest <lastmod> date (--all sends every page). Google does not use IndexNow.
The key is public by design: it is the name and content of the 32-character .txt file in the site folder, which the
search engine reads from the live site to confirm the request comes from its owner.

  python tools/indexnow.py . [--all] [--dry-run]
"""
import argparse, glob, json, os, re, sys, urllib.error, urllib.request

HOST = "fremontcabythenumbers.com"
AGENT = {"User-Agent": "fremont-by-the-numbers-indexnow/1.0"}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=30) as r:
        return r.read().decode("utf-8")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("site")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    keys = [k for k in (os.path.basename(p)[:-4] for p in glob.glob(os.path.join(a.site, "*.txt"))) if re.fullmatch(r"[0-9a-f]{32}", k)]
    if len(keys) != 1:
        sys.exit("Expected one 32-character key file in the site folder, found %d." % len(keys))
    key = keys[0]
    # Read the live sitemap, not the local one, so only published pages are announced
    pages = re.findall(r"<loc>([^<]+)</loc><lastmod>([^<]+)</lastmod>", get("https://%s/sitemap.xml" % HOST))
    if not pages:
        sys.exit("No pages found in the live sitemap.")
    newest = max(d for _, d in pages)
    urls = [u for u, d in pages if a.all or d == newest]
    print("%d of %d pages%s" % (len(urls), len(pages), "" if a.all else " changed on " + newest))
    if a.dry_run:
        print("\n".join(urls))
        return
    if get("https://%s/%s.txt" % (HOST, key)).strip() != key:
        sys.exit("The key file is not live yet. Push first.")
    body = json.dumps({"host": HOST, "key": key, "urlList": urls}).encode()
    req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers=dict(AGENT, **{"Content-Type": "application/json; charset=utf-8"}))
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            print("IndexNow answered %d (200 = accepted, 202 = accepted, key check pending)." % r.status)
    except urllib.error.HTTPError as e:
        sys.exit("IndexNow refused the request: %d %s" % (e.code, e.read().decode("utf-8", "replace")[:300]))


if __name__ == "__main__":
    main()
