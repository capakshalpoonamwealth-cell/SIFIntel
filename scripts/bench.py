"""Benchmark proxies from AMFI NAVs of index funds and ETFs.

Index providers do not offer a free automated feed, so each benchmark named in the scheme documents is
approximated by the published NAV of a fund that tracks the same index (Direct plan, growth). Blended
benchmarks (for example 50% Nifty 50 + 50% debt) are built from those funds with daily rebalancing.
Fund NAVs are after the fund's costs, so a proxy trails its index by a small margin.

Writes data/bench.json:
  {<normalised benchmark name>: [[date, value], ...], ...,
   "_meta": {<name>: {"label": str, "parts": [[weight, component, fund name, AMFI code], ...]}},
   "_cat": {<category letter>: <name>}, "_comp": {<component>: [fund name, code]}}
"""
import datetime as dt, json, re, sys, time, urllib.request
from collections import Counter
from pathlib import Path

UA = {"User-Agent": "Mozilla/5.0 (SIFIntel NAV updater)"}
NAVALL = "https://portal.amfiindia.com/spages/NAVAll.txt"
HIST = "https://www.amfiindia.com/api/nav-history?query_type=historical_period&from_date={}&to_date={}&sd_id={}"
START = dt.date(2025, 9, 15)

# component: (label, include regex, exclude regex)
COMP = {
    "N500": ("Nifty 500", r"\bnifty 500 index\b", r"momentum|value|quality|equal|multicap|multi cap|low vol|shariah|healthcare|alpha"),
    "N200": ("Nifty 200", r"\bnifty 200 index\b", r"momentum|value|quality|alpha|low vol|equal"),
    "N100": ("Nifty 100", r"\bnifty 100 index\b", r"low vol|equal|quality|esg|alpha|enhanced"),
    "B500": ("BSE 500", r"\bbse 500 index\b", r"momentum|value|quality|shariah|enhanced"),
    "SENSEX": ("BSE Sensex", r"\bsensex index fund\b", r"next|ex"),
    "N50": ("Nifty 50", r"\bnifty 50 index fund\b", r"next|equal|value|hybrid"),
    "MID150": ("Nifty Midcap 150", r"\bnifty midcap 150 index\b", r"momentum|quality|value|alpha|low vol"),
    "SMALL250": ("Nifty Smallcap 250", r"\bnifty smallcap 250 index\b", r"momentum|quality|value|alpha|low vol"),
    "MS400": ("Nifty MidSmallcap 400", r"\bnifty midsmallcap 400 index\b", r"momentum|quality|value|alpha|low vol|equal"),
    "NEXT50": ("Nifty Next 50", r"\bnifty next 50 index\b", r"equal|value|quality"),
    "DEBT": ("Government bonds (5-year G-Sec)", r"5 ?(yr|year) benchmark g-?sec", r"zzz"),
    "GOLD": ("Gold", r"\bgold (etf|bees)\b|\betf gold\b", r"fund of fund|fof|silver"),
    "SILVER": ("Silver", r"\bsilver (etf|bees)\b|\betf silver\b", r"fund of fund|fof|gold"),
}
FALLBACK = {"N200": "N500", "B500": "N500", "N100": "N500", "SENSEX": "N50"}


def norm(name):
    n = re.sub(r"\((?:TRI|Total Return(?: Index)?)\)", "", name, flags=re.I)
    n = re.sub(r"\b(TRI|Total Returns? Index)\b", "", n, flags=re.I)
    n = re.sub(r"\bIndex\b", "", n, flags=re.I)
    return " ".join(n.split()).strip(" -").upper()


def get(url, tries=3):
    for i in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except Exception as e:
            print(f"  retry {i+1} {url[:90]}: {e}", file=sys.stderr)
            time.sleep(4 * (i + 1))
    return b""


def pick_funds():
    rows = []
    for line in get(NAVALL).decode("utf-8", "replace").splitlines():
        p = line.split(";")
        if len(p) < 6 or not p[0].strip().isdigit():
            continue
        name = p[3].strip()
        low = name.lower()
        # AMFI's file lists each plan as its own code, sometimes without the plan in the name; the history
        # service returns every plan of the scheme, and history() keeps the Direct growth one.
        if re.search(r"idcw|dividend|elss|tax saver|fund of fund|\bfof\b", low):
            continue
        rows.append((int(p[0]), name))
    chosen = {}
    for k, (_, inc, exc) in COMP.items():
        c = sorted(r for r in rows if re.search(inc, r[1], re.I) and not re.search(exc, r[1], re.I))
        if c:
            chosen[k] = c[0]  # lowest code = oldest scheme, so the longest history
        print(f"{k}: {chosen.get(k)} ({len(c)} candidates)")
    return chosen


def history(code):
    pts, s, end = {}, START, dt.date.today()
    while s <= end:
        e = min(end, s + dt.timedelta(days=89))
        raw = get(HIST.format(s.isoformat(), e.isoformat(), code))
        try:
            data = json.loads(raw or b"{}").get("data") or {}
            groups = data.get("nav_groups") or []
            g = next((x for x in groups if re.search(r"direct", x.get("nav_name", ""), re.I) and not re.search(r"idcw|dividend", x.get("nav_name", ""), re.I)), groups[0] if groups else None)
            for r in (g or {}).get("historical_records", []):
                pts[r["date"][:10]] = float(r["nav"])
        except Exception as ex:
            print(f"  {code} {s}: {ex}", file=sys.stderr)
        s = e + dt.timedelta(days=1)
        time.sleep(1.2)
    return sorted(pts.items())


def parts_for(name):
    """Weights of components for a benchmark name, or None if unknown."""
    u = norm(name)
    if "HYBRID COMPOSITE DEBT 50:50" in u or "HYBRID 50+50" in u:
        return [(0.5, "N50"), (0.5, "DEBT")]
    if "HYBRID 85+15" in u or "CONSERVATIVE" in u:
        return [(0.15, "N50"), (0.85, "DEBT")]
    if "HYBRID 35+65" in u or "AGGRESSIVE" in u:
        return [(0.65, "N50"), (0.35, "DEBT")]
    segs = re.findall(r"(\d+(?:\.\d+)?)\s*%\s*([^+]+)", u) or [("100", u)]
    out = []
    for w, seg in segs:
        w = float(w) / 100
        if "ICOMDEX" in seg or "COMMODIT" in seg:
            out += [(w / 2, "GOLD"), (w / 2, "SILVER")]
        elif "GOLD" in seg:
            out.append((w, "GOLD"))
        elif "SILVER" in seg:
            out.append((w, "SILVER"))
        elif re.search(r"BOND|DEBT|GILT|G-SEC|LIQUID|MONEY", seg):
            out.append((w, "DEBT"))
        elif "MIDSMALLCAP 400" in seg:
            out.append((w, "MS400"))
        elif re.search(r"(NIFTY|NSE) 500", seg):
            out.append((w, "N500"))
        elif "BSE 500" in seg:
            out.append((w, "B500"))
        elif re.search(r"(NIFTY|BSE) 200", seg):
            out.append((w, "N200"))
        elif "NIFTY 100" in seg or "BSE 100" in seg:
            out.append((w, "N100"))
        elif "SENSEX" in seg:
            out.append((w, "SENSEX"))
        elif "NIFTY 50" in seg:
            out.append((w, "N50"))
        else:
            return None
    t = sum(w for w, _ in out)
    return [(w / t, c) for w, c in out] if t else None


def blend(parts, series):
    """Daily-rebalanced blend, starting at 100, on dates where every component has a NAV (forward-filled)."""
    dates = sorted(set().union(*[set(series[c]) for _, c in parts]))
    last, prev, val, out = {}, None, 100.0, []
    for d in dates:
        for _, c in parts:
            if d in series[c]:
                last[c] = series[c][d]
        if len(last) < len(parts):
            continue
        if prev:
            val *= 1 + sum(w * (last[c] / prev[c] - 1) for w, c in parts)
        prev = dict(last)
        out.append([d, round(val, 4)])
    return out


def pct(w):
    v = round(w * 100, 1)
    return str(int(v)) if v == int(v) else str(v)


def main():
    meta = json.loads(Path("data/meta.json").read_text())
    navs = json.loads(Path("data/navs.json").read_text())["funds"]
    funds = pick_funds()
    series, comp = {}, {}
    for k, (code, name) in funds.items():
        h = history(code)
        print(f"{k}: {name} [{code}] {len(h)} NAVs")
        if len(h) > 20:
            series[k], comp[k] = dict(h), [name, code]
    for k, fb in FALLBACK.items():
        if k not in series and fb in series:
            series[k], comp[k] = series[fb], comp[fb] + [f"stand-in for {COMP[k][0]}"]
    def shown(c):  # name what is actually tracked when a stand-in index is used
        return f"{COMP[FALLBACK[c]][0]} (for {COMP[c][0]})" if len(comp.get(c, [])) > 2 else COMP[c][0]
    names = {norm(m["bench"]): m["bench"] for m in meta.values() if m.get("bench")}
    out, info = {}, {}
    for n, raw in sorted(names.items()):
        p = parts_for(raw)
        if not p or any(c not in series for _, c in p):
            print(f"no proxy: {n}")
            continue
        out[n] = blend(p, series)
        info[n] = {"label": " + ".join(f"{pct(w)}% {shown(c)}" for w, c in p),
                   "parts": [[round(w, 4), COMP[c][0], comp[c][0], comp[c][1]] for w, c in p]}
    # category reference = most common benchmark among a category's strategies
    bykey = {}
    for f in navs:
        m = meta.get(f.get("code") or "") or meta.get("n:" + re.sub(r"[^a-z0-9]", "", f["name"].lower().replace("fund", "")))
        if m and m.get("bench") and norm(m["bench"]) in out:
            bykey.setdefault(f["cat"], []).append(norm(m["bench"]))
    cat = {c: Counter(v).most_common(1)[0][0] for c, v in bykey.items()}
    allp = [(0.5, "N500"), (0.25, "N50"), (0.25, "DEBT")]
    if all(c in series for _, c in allp):
        out["_ALL"] = blend(allp, series)
        info["_ALL"] = {"label": "50% Nifty 500 + 25% Nifty 50 + 25% government bonds",
                        "parts": [[w, COMP[c][0], comp[c][0], comp[c][1]] for w, c in allp]}
        cat["ALL"] = "_ALL"
    # broad market indices for the comparison table (index-fund NAV proxies, rebased to 100)
    for k in ("N50", "NEXT50", "N100", "MID150", "SMALL250", "N500"):
        if k in series and "stand-in" not in " ".join(map(str, comp[k])):
            out["_C_" + k] = blend([(1.0, k)], series)
    out["_meta"], out["_cat"], out["_comp"] = info, cat, comp
    out["_clabel"] = {k: v[0] for k, v in COMP.items()}
    Path("data/bench.json").write_text(json.dumps(out, separators=(",", ":")))
    print("proxies:", len(info), "categories:", cat)


if __name__ == "__main__":
    main()
