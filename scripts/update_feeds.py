"""
Auto-sync latest public YouTube videos and Medium blog posts into assets/data/feeds.json.
100% free, zero API keys, safe standard-library Python only.
"""
import json
import os
import re
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone

YOUTUBE_CHANNEL_ID = "UC5ohjQ1S8wVfpU6OeGK0Atg"
YOUTUBE_FEED_URL = f"https://www.youtube.com/feeds/videos.xml?channel_id={YOUTUBE_CHANNEL_ID}"
MEDIUM_FEED_URL = "https://medium.com/feed/@roushanakrahmat"

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_PATH = os.path.join(ROOT, "assets", "data", "feeds.json")


def fetch_xml(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; PortfolioFeedSync/1.0)"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.read()


def parse_youtube(limit: int = 6):
    raw = fetch_xml(YOUTUBE_FEED_URL)
    root = ET.fromstring(raw)
    ns = {
        "atom": "http://www.w3.org/2005/Atom",
        "yt": "http://www.youtube.com/xml/schemas/2015",
    }
    videos = []
    for entry in root.findall("atom:entry", ns)[:limit]:
        vid = entry.findtext("yt:videoId", "", ns).strip()
        title = entry.findtext("atom:title", "", ns).strip()
        published = entry.findtext("atom:published", "", ns).strip()
        link_el = entry.find("atom:link", ns)
        url = link_el.attrib.get("href", f"https://www.youtube.com/watch?v={vid}") if link_el is not None else f"https://www.youtube.com/watch?v={vid}"
        date_label = ""
        if published:
            try:
                dt = datetime.fromisoformat(published.replace("Z", "+00:00"))
                date_label = dt.strftime("%b %Y")
            except ValueError:
                date_label = published[:10]
        if vid and title:
            videos.append({
                "id": vid,
                "title": title,
                "date": date_label,
                "tag": "YouTube · Latest" if len(videos) == 0 else "YouTube",
                "url": url,
            })
    return videos


def parse_medium(limit: int = 6):
    raw = fetch_xml(MEDIUM_FEED_URL)
    root = ET.fromstring(raw)
    articles = []
    for item in root.findall(".//item")[:limit]:
        title = (item.findtext("title") or "").strip()
        link = (item.findtext("link") or "").strip().split("?")[0]
        pub_raw = (item.findtext("pubDate") or "").strip()
        date_label = ""
        if pub_raw:
            try:
                dt = datetime.strptime(pub_raw[:16], "%a, %d %b %Y")
                date_label = dt.strftime("%b %Y")
            except ValueError:
                date_label = pub_raw[:16]
        cats = [c.text.strip() for c in item.findall("category") if c.text and c.text.strip()][:3]
        pub_name = "Google Cloud · Medium" if "/google-cloud/" in link else "Medium"
        if title and link:
            articles.append({
                "title": title,
                "pub": pub_name,
                "date": date_label,
                "tags": [re.sub(r"-+", " ", t).title() for t in cats] or ["AI & Cloud"],
                "url": link,
            })
    return articles


def main():
    existing = {}
    if os.path.exists(OUT_PATH):
        try:
            with open(OUT_PATH, "r", encoding="utf-8") as f:
                existing = json.load(f)
        except Exception:
            existing = {}

    try:
        yt = parse_youtube(6)
    except Exception as exc:
        print(f"YouTube sync warning: {exc}")
        yt = existing.get("youtube", [])

    try:
        med = parse_medium(6)
    except Exception as exc:
        print(f"Medium sync warning: {exc}")
        med = existing.get("medium", [])

    payload = {
        "updatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "youtube": yt,
        "medium": med,
    }
    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
    print(f"Synced {len(yt)} YouTube videos and {len(med)} Medium articles -> {OUT_PATH}")


if __name__ == "__main__":
    main()
