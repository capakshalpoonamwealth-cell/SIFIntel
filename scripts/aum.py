"""Assets under management for every SIF strategy, from AMFI's official disclosures.

1. Scheme-wise average AUM (quarterly), from AMFI's SIF Average AUM page (amfiindia.com/sif/average-aum).
   Each strategy's figure is the sum of all its plans and options (Direct, Regular, Growth, IDCW).
   AMFI reports in Rs lakh; we store Rs crore.
2. AMFI's monthly SIF report (amfiindia.com/sif/sif-monthly): the raw rows of the Excel file are saved so
   the site can show industry and category AUM, flows and folios.

Writes data/aum.json.
"""
import datetime as dt, json, re, sys, time, urllib.request
from pathlib import Path

UA = {"User-Agent": "Mozilla/5.0 (SIFIntel NAV updater)"}
API = "https://www.amfiindia.com/api/sif-average-aum-schemewise"
MONTHLY = "https://portal.amfiindia.com/spages/sif_am{}{}repo.xls"


def get(url, tries=3):
    for i in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        except Exception as e:
            print(f"  retry {i+1} {url[:100]}: {e}", file=sys.stderr)
            time.sleep(4 * (i + 1))
    return b""


def getj(url):
    try:
        return json.loads(get(url) or b"{}")
    except Exception:
        return {}


def quarterly():
    years = getj(f"{API}?strType=Categorywise&SIF_Id=0").get("data") or []
    out = []
    for y in years:
        per = (getj(f"{API}?fyId={y['id']}&strType=Categorywise&SIF_Id=0").get("data") or {}).get("periods") or []
        for p in per:
            d = getj(f"{API}?strType=Categorywise&fyId={y['id']}&periodId={p['id']}&SIF_Id=0").get("data") or []
            strat = []
            for s in d:
                sc = s.get("schemes") or []
                if not sc:
                    continue
                lakh = sum(float(x.get("AverageAumForTheMonth") or 0) for x in sc)
                strat.append({"sif": s.get("sifname"), "cat": s.get("SchemeCat_Desc"),
                              "codes": [x.get("AMFI_Code") for x in sc],
                              "plans": [[x.get("SchemeNAVName"), round(float(x.get("AverageAumForTheMonth") or 0) / 100, 2)] for x in sc],
                              "cr": round(lakh / 100, 2)})
            if strat:
                out.append({"period": p["period"], "fy": y["financial_year"], "strategies": strat,
                            "total_cr": round(sum(s["cr"] for s in strat), 2)})
            time.sleep(1)
    # newest first: AMFI lists periods newest first within each year, years newest first
    return out


def monthly():
    try:
        import xlrd
    except ImportError:
        print("xlrd not installed; skipping monthly report", file=sys.stderr)
        return []
    out, d = [], dt.date.today().replace(day=1)
    for _ in range(14):
        d = (d - dt.timedelta(days=1)).replace(day=1)
        raw = get(MONTHLY.format(d.strftime("%b").lower(), d.year), tries=1)
        if not raw or raw[:4] != b"\xd0\xcf\x11\xe0":
            continue
        try:
            wb = xlrd.open_workbook(file_contents=raw)
            sh = wb.sheet_by_index(0)
            rows = [[c if not isinstance(c, float) else round(c, 4) for c in sh.row_values(i)] for i in range(sh.nrows)]
            rows = [r for r in rows if any(str(c).strip() for c in r)]
            out.append({"month": d.strftime("%Y-%m"), "rows": rows})
        except Exception as e:
            print(f"  monthly {d}: {e}", file=sys.stderr)
        time.sleep(1)
    return out


def main():
    old = json.loads(Path("data/aum.json").read_text()) if Path("data/aum.json").exists() else {}
    q = quarterly() or old.get("quarterly", [])
    m = monthly() or old.get("monthly", [])
    Path("data/aum.json").write_text(json.dumps({"updated": dt.date.today().isoformat(), "unit": "Rs crore",
                                                 "quarterly": q, "monthly": m}, separators=(",", ":")))
    print("quarters:", [x["period"] for x in q], "monthly:", [x["month"] for x in m])


if __name__ == "__main__":
    main()
