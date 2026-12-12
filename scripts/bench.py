"""Download daily history for each benchmark named in data/meta.json from niftyindices.com's historical data
service (total return index where available, else price index). Writes data/bench.json: {name: [[date, value], ...]}.
The site owner approved this source on 12 Dec 2026."""
import datetime as dt, json, re, sys, time, urllib.request
from pathlib import Path

BASE = "https://www.niftyindices.com/Backpage.aspx/"
HDR = {"Content-Type": "application/json; charset=UTF-8", "User-Agent": "SIFBazaar nightly data job"}
START = dt.date(2025, 9, 1)

def norm(name):
    n = re.sub(r"\((?:TRI|Total Return(?: Index)?)\)", "", name, flags=re.I)
    n = re.sub(r"\b(TRI|Total Returns? Index)\b", "", n, flags=re.I)
    n = re.sub(r"\bIndex\b", "", n, flags=re.I)
    return " ".join(n.split()).strip(" -").upper()

def call(method, cinfo):
    body = json.dumps({"cinfo": json.dumps(cinfo).replace('"', "'")}).encode()
    req = urllib.request.Request(BASE + method, data=body, headers=HDR, method="POST")
    raw = json.loads(urllib.request.urlopen(req, timeout=60).read())
    return json.loads(raw["d"]) if raw.get("d") else []

def fetch(name):
    end, pts = dt.date.today(), {}
    for method, key in (("getTotalReturnIndexString", "TotalReturnsIndex"), ("getHistoricaldatatabletoString", "CLOSE")):
        s = START
        while s <= end:
            e = min(end, s + dt.timedelta(days=360))
            ci = {"name": name, "indexName": name, "startDate": s.strftime("%d-%b-%Y"), "endDate": e.strftime("%d-%b-%Y")}
            try:
                rows = call(method, ci)
            except Exception as ex:
                print(f"  {method} {name}: {ex}", file=sys.stderr)
                rows = []
            for r in rows:
                try:
                    d = (r.get("Date") or r.get("HistoricalDate")).strip()
                    pts[dt.datetime.strptime(d, "%d %b %Y").date().isoformat()] = float(str(r.get(key)).replace(",", ""))
                except Exception:
                    pass
            s = e + dt.timedelta(days=1)
            time.sleep(2)
        if pts:
            return sorted(pts.items()), method
    return [], None

def main():
    meta = json.loads(Path("data/meta.json").read_text())
    names = sorted({norm(m["bench"]) for m in meta.values() if m.get("bench")})
    old = json.loads(Path("data/bench.json").read_text()) if Path("data/bench.json").exists() else {}
    out = {}
    for n in names:
        pts, how = fetch(n)
        print(f"{n}: {len(pts)} points via {how}")
        out[n] = [list(p) for p in pts] if pts else old.get(n, [])
    Path("data/bench.json").write_text(json.dumps(out, separators=(",", ":")))

if __name__ == "__main__":
    main()
