"""Fetch AMFI's daily SIF NAV file, add it to data/history.json and rebuild data/navs.json.

Each strategy's full history is loaded once from AMFI's NAV history service.

Run: python scripts/update.py            (fetch from AMFI)
     python scripts/update.py FILE.txt   (use a saved copy of SIF_NAVAll.txt)
"""
import datetime as dt
import json
import pathlib
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

URL = "https://portal.amfiindia.com/spages/SIF_NAVAll.txt"
# AMFI's NAV history service behind amfiindia.com/sif/latest-nav/nav-history; sd_id is the scheme code (e.g. SIF-120)
HIST_API = "https://www.amfiindia.com/api/sif-nav-history"
UA = {"User-Agent": "Mozilla/5.0 (SIFIntel NAV updater)"}
BACKFILL_FROM = "2025-01-01"  # before the first SIF launch
ROOT = pathlib.Path(__file__).resolve().parent.parent
HIST = ROOT / "data" / "history.json"
OUT = ROOT / "data" / "navs.json"
SERIES = ROOT / "data" / "series.json"
INDEX = ROOT / "data" / "index.json"

# SEBI category in AMFI's section header -> short code used by the site
CATS = [
    ("equity ex-top 100", "X"), ("sector rotation", "S"), ("equity long-short", "E"),
    ("active asset allocator", "A"), ("hybrid long-short", "H"),
    ("sectoral debt", "Q"), ("debt long-short", "D"),
]


def key(name):
    k = re.sub(r"[^a-z0-9]", "", name.lower())
    return re.sub(r"(fund|sif)$", "", k)


def pretty(name):
    n = re.sub(r"\s+", " ", name).strip()
    if n.isupper():
        n = n.title()
    n = re.sub(r"Long\s*-?\s*Short", "Long-Short", n, flags=re.I)
    n = re.sub(r"Ex-?\s*Top", "Ex-Top", n, flags=re.I)
    n = re.sub(r"\s+(Fund|SIF)$", "", n, flags=re.I)
    return n


def brand_of(heading):
    b = re.sub(r"\s+SIF$", "", heading.strip(), flags=re.I) or heading.strip()
    return b.title() if b.isupper() and len(b) > 5 else b


def parse(text):
    """Return {key: {name, brand, cat, nav, date}} for the Direct plan, growth option."""
    out, cat, brand, interval = {}, "", "", False
    for raw in text.splitlines():
        line = raw.strip()
        if not line or line.startswith("Scheme Code"):
            continue
        parts = line.split(";")
        if len(parts) < 8:
            if "(" in line and "Schemes" in line:
                low = line.lower()
                cat = next((c for t, c in CATS if t in low), "")
                interval = low.startswith("interval")
            else:
                brand = brand_of(line)
            continue
        plan, opt = parts[4].strip(), parts[5].strip()
        try:
            nav = float(parts[6])
            date = dt.datetime.strptime(parts[7].strip(), "%d-%b-%Y").date().isoformat()
        except ValueError:
            continue
        direct_growth = "direct" in plan.lower() and "growth" in opt.lower()
        unlabeled = not plan and not opt  # some fund houses leave plan and option blank; the higher NAV is the Direct plan
        if not (direct_growth or unlabeled):
            continue
        k = key(parts[3])
        if direct_growth or k not in out or (not out[k]["dg"] and nav > out[k]["nav"]):
            out[k] = {"code": parts[0].strip(), "name": pretty(parts[3]), "brand": brand, "cat": cat, "interval": interval, "nav": nav, "date": date, "dg": direct_growth}
    return out


def backfill(hist, k, code, to_date):
    """Load every past NAV of one scheme from AMFI's history service."""
    q = urllib.parse.urlencode({"query_type": "historical_period", "from_date": BACKFILL_FROM, "to_date": to_date, "sd_id": code})
    req = urllib.request.Request(f"{HIST_API}?{q}", headers=UA)
    data = json.loads(urllib.request.urlopen(req, timeout=60).read())["data"]
    n = 0
    for group in data.get("nav_groups", []):
        for rec in group.get("historical_records", []):
            try:
                hist["navs"].setdefault(rec["date"][:10], {})[k] = float(rec["nav"])
                n += 1
            except (KeyError, TypeError, ValueError):
                pass
    return n


def back(asof, label):
    """Start date of a standard period: calendar months back (same day, clamped to month end), as AMCs and AMFI quote them."""
    if label in ("w1",):
        return asof - dt.timedelta(days=7)
    n = {"m1": 1, "m3": 3, "m6": 6, "y1": 12}[label]
    y, m = asof.year, asof.month - n
    while m <= 0:
        m += 12
        y -= 1
    import calendar
    return dt.date(y, m, min(asof.day, calendar.monthrange(y, m)[1]))


def nav_on_or_before(hist, k, day, tolerance=7):
    for d in sorted((d for d in hist["navs"] if d <= day), reverse=True):
        if (dt.date.fromisoformat(day) - dt.date.fromisoformat(d)).days > tolerance:
            return None, None
        if k in hist["navs"][d]:
            return hist["navs"][d][k], d
    return None, None


def metrics(hist, k, asof):
    """Returns over standard periods plus risk numbers, from the stored daily NAVs."""
    pts = [(d, hist["navs"][d][k]) for d in sorted(hist["navs"]) if k in hist["navs"][d] and d <= asof.isoformat()]
    if not pts:
        return {}, []
    last = pts[-1][1]
    out = {}
    for label in ("w1", "m1", "m3", "m6", "y1"):
        p, _ = nav_on_or_before(hist, k, back(asof, label).isoformat())
        out[label] = round((last / p - 1) * 100, 3) if p else None
    p, _ = nav_on_or_before(hist, k, f"{asof.year - 1}-12-31", tolerance=10)
    out["ytd"] = round((last / p - 1) * 100, 3) if p else None
    peak, mdd = 0.0, 0.0
    for _, v in pts:
        peak = max(peak, v)
        mdd = min(mdd, v / peak - 1)
    out["mdd"] = round(mdd * 100, 3)
    rets = [pts[i][1] / pts[i - 1][1] - 1 for i in range(1, len(pts))]
    if len(rets) >= 20:
        mean = sum(rets) / len(rets)
        var = sum((r - mean) ** 2 for r in rets) / (len(rets) - 1)
        out["vol"] = round((var ** 0.5) * (252 ** 0.5) * 100, 3)
    else:
        out["vol"] = None
    def vol_since(label):
        cut = back(asof, label).isoformat()
        if pts[0][0] > cut:
            return None  # younger than the period
        sub = [v for d, v in pts if d >= cut]
        rr = [sub[i] / sub[i - 1] - 1 for i in range(1, len(sub))]
        if len(rr) < 15:
            return None
        mu = sum(rr) / len(rr)
        return round((sum((r - mu) ** 2 for r in rr) / (len(rr) - 1)) ** 0.5 * (252 ** 0.5) * 100, 3)
    for label in ("m1", "m3", "m6", "y1"):
        out["v_" + label] = vol_since(label)
    year = [v for d, v in pts if d >= back(asof, "y1").isoformat()]
    out["hi"], out["lo"] = max(year), min(year)
    out["day"] = round((pts[-1][1] / pts[-2][1] - 1) * 100, 3) if len(pts) > 1 else None
    # monthly returns, from the last NAV of one month to the last NAV of the next
    month_end = {}
    for d, v in pts:
        month_end[d[:7]] = v
    ms = sorted(month_end)
    out["monthly"] = {ms[i]: round((month_end[ms[i]] / month_end[ms[i - 1]] - 1) * 100, 2) for i in range(1, len(ms))}
    if pts[0][0][:7] == ms[0] and ms:  # first (part) month measured from the first NAV
        out["monthly"][ms[0]] = round((month_end[ms[0]] / pts[0][1] - 1) * 100, 2)
    # weekly win rate: share of 5-trading-day steps that were positive
    wk = [pts[i][1] / pts[i - 5][1] - 1 for i in range(5, len(pts), 5)]
    out["win"] = round(sum(1 for r in wk if r > 0) / len(wk) * 100, 1) if len(wk) >= 6 else None
    # risk-adjusted measures, only once a strategy has about six months of NAVs
    out["cdd"] = round((last / max(v for _, v in pts) - 1) * 100, 3)  # current fall from the highest NAV
    mv = [v for v in out["monthly"].values()]
    out["bestm"], out["worstm"] = (max(mv), min(mv)) if mv else (None, None)
    out["posm"] = round(sum(1 for v in mv if v > 0) / len(mv) * 100) if len(mv) >= 3 else None
    out["sharpe"] = out["sortino"] = out["calmar"] = out["ann"] = out["dvol"] = None
    if len(pts) >= 120 and out["vol"]:
        yrs = (dt.date.fromisoformat(pts[-1][0]) - dt.date.fromisoformat(pts[0][0])).days / 365.25
        ann = (last / pts[0][1]) ** (1 / yrs) - 1
        rf = 0.065  # assumed risk-free rate, about the 1-year T-bill
        downs = [min(0.0, r) for r in rets]
        dvol = (sum(r * r for r in downs) / len(downs)) ** 0.5 * (252 ** 0.5)
        out["ann"] = round(ann * 100, 2)
        out["dvol"] = round(dvol * 100, 3)
        out["sharpe"] = round((ann - rf) / (out["vol"] / 100), 2)
        out["sortino"] = round((ann - rf) / dvol, 2) if dvol > 0 else None
        out["calmar"] = round(ann / abs(mdd), 2) if mdd < 0 else None
    out["rl"] = round((last / (1000 if last > 500 else 10) - 1) * 100, 3)  # since launch, from the NFO price
    out["rln"] = round((last / pts[0][1] - 1) * 100, 3)  # since first NAV: same window as the benchmark
    out["launch"] = pts[0][0]
    out["days"] = len(pts)
    return out, pts


def build_index(series, cats):
    """Equal-weight SIFIntel index: each day, the average daily return of every strategy with a NAV on both days."""
    navs = {k: dict(v) for k, v in series.items()}
    days = sorted({d for v in series.values() for d, _ in v})
    out = {}
    for name, keys in [("ALL", list(series))] + [(c, [k for k in series if cats.get(k) == c]) for c in sorted(set(cats.values()))]:
        level, pts, prev = 100.0, [], None
        for d in days:
            if prev is not None:
                rs = [navs[k][d] / navs[k][prev] - 1 for k in keys if d in navs[k] and prev in navs[k]]
                if rs:
                    level *= 1 + sum(rs) / len(rs)
            if any(d in navs[k] for k in keys):
                pts.append([d, round(level, 3)])
                prev = d
        out[name] = pts
    return out


def score(funds):
    """SIFIntel Score, 0-100, for strategies with at least 120 trading days. Weighted percentiles against all such SIFs:
    Sharpe ratio 35%, max fall 25%, share of positive months 20%, 6-month return (same window for all) 20%."""
    pool = [f for f in funds if f.get("days", 0) >= 120 and f.get("sharpe") is not None]
    def pr(vals, v, higher=True):
        vals = [x for x in vals if x is not None]
        if v is None or len(vals) < 2:
            return 0.5
        below = sum(1 for x in vals if (x < v if higher else x > v))
        return below / (len(vals) - 1)
    for f in funds:
        f["score"] = None
    for f in pool:
        parts = [(0.35, pr([g["sharpe"] for g in pool], f["sharpe"])),
                 (0.25, pr([g["mdd"] for g in pool], f["mdd"])),
                 (0.20, pr([g.get("posm") for g in pool], f.get("posm"))),
                 (0.20, pr([g.get("m6") for g in pool], f.get("m6")))]
        f["score"] = round(sum(w * x for w, x in parts) * 100)


def main():
    if len(sys.argv) > 1:
        text = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8", errors="replace")
    else:
        req = urllib.request.Request(URL, headers=UA)
        text = urllib.request.urlopen(req, timeout=60).read().decode("utf-8", errors="replace")
    today = parse(text)
    if len(today) < 10:
        sys.exit(f"Only {len(today)} SIF strategies parsed; AMFI file looks wrong, not updating.")

    hist = json.loads(HIST.read_text()) if HIST.exists() else {"meta": {}, "navs": {}}
    for k, r in today.items():
        hist["navs"].setdefault(r["date"], {})[k] = r["nav"]
        hist["meta"][k] = {"name": r["name"], "brand": r["brand"], "cat": r["cat"]}

    # load full history once per strategy (new strategies, or the first run); AMFI rate-limits, so go slowly
    done = set(hist.setdefault("backfilled", []))
    for k, r in today.items():
        if k in done or "--no-backfill" in sys.argv:
            continue
        for attempt in range(3):
            try:
                print(f"backfill {r['name']}: {backfill(hist, k, r['code'], r['date'])} NAVs")
                done.add(k)
                break
            except urllib.error.HTTPError as e:
                if e.code != 429:
                    print(f"backfill {r['name']} failed: {e}")
                    break
                time.sleep(30 * (attempt + 1))
            except Exception as e:  # keep going; the daily file still updates
                print(f"backfill {r['name']} failed: {e}")
                break
        time.sleep(3)
    hist["backfilled"] = sorted(done)
    HIST.write_text(json.dumps(hist, indent=0, sort_keys=True) + "\n")

    funds, series = [], {}
    for k, r in sorted(today.items(), key=lambda kv: kv[1]["name"].lower()):
        asof = dt.date.fromisoformat(r["date"])
        p1, d1 = nav_on_or_before(hist, k, back(asof, "m1").isoformat())
        p3, d3 = nav_on_or_before(hist, k, back(asof, "m3").isoformat())
        m, pts = metrics(hist, k, asof)
        series[k] = pts
        funds.append({"key": k, "code": r["code"], "brand": r["brand"], "name": r["name"], "cat": r["cat"], "interval": r["interval"],
                      "nav": r["nav"], "date": r["date"], "p1": p1, "d1": d1, "p3": p3, "d3": d3, **m})
    SERIES.write_text(json.dumps(series, separators=(",", ":")) + "\n")
    score(funds)
    INDEX.write_text(json.dumps(build_index(series, {f["key"]: f["cat"] for f in funds}), separators=(",", ":")) + "\n")
    latest = max(r["date"] for r in today.values())
    OUT.write_text(json.dumps({"asof": latest, "source": URL,
                               "updated": dt.datetime.now(dt.timezone.utc).isoformat(timespec="minutes"),
                               "funds": funds}, indent=1) + "\n")
    print(f"{len(funds)} strategies, NAV date {latest}")


if __name__ == "__main__":
    main()
