"""Fetch each SIF strategy's Scheme Summary Document (AMFI) and write data/meta.json:
fund managers, benchmark, risk band, expense ratio, exit load, allotment date, minimum investment.
Keyed by the AMFI scheme code (SIF-nn) of every plan listed in the document."""
import json, re, sys, time, urllib.request, urllib.error
import xml.etree.ElementTree as ET
from pathlib import Path

URL = "https://portal.amfiindia.com/spages/SSD_S-{}.xml"
NS = {"ss": "urn:schemas-microsoft-com:office:spreadsheet"}
UA = {"User-Agent": "Mozilla/5.0 (SIF research site; nightly data job)"}
FIELDS = {
    "Fund Name": "fund", "Riskometer (as on Date)": "risk", "Riskometer (At the time of Launch)": "risk0",
    "Benchmark (Tier 1)": "bench", "Benchmark (Tier 2)": "bench2", "Fund Manager Name": "managers",
    "Fund Manager From Date": "mgr_from", "Annual Expense (Stated maximum)": "ter", "Exit Load (if applicable)": "exit",
    "Allotment Date": "allot", "NFO Open Date": "nfo_open", "NFO Close Date": "nfo_close", "Minimum Application Amount": "min",
    "Stated Asset Allocation": "alloc", "Description, Objective of the scheme": "objective",
    "AMFI Codes (To be phased out)": "codes",
}

TAGS = {"Fund_Name": "fund", "Riskometer_as_on_Date": "risk", "Riskometer_At_the_time_of_Launch": "risk0",
        "Benchmark_Tier_1": "bench", "Benchmark_Tier_2": "bench2", "Annual_Expense_Stated_maximum": "ter",
        "Exit_Load_if_applicable": "exit", "Allotment_Date": "allot", "NFO_Open_Date": "nfo_open", "NFO_Close_Date": "nfo_close",
        "Minimum_Application_Amount": "min", "Stated_Asset_Allocation": "alloc", "AMFI_Codes_To_be_phased_out": "codes"}

def mdy(v):
    g = re.match(r"(\d{1,2})/(\d{1,2})/(\d{4})", v or "")
    return f"{g.group(3)}-{int(g.group(1)):02d}-{int(g.group(2)):02d}" if g else v

def parse(xml_text):
    root = ET.fromstring(xml_text)
    out = {}
    if root.tag == "SchemeSummaryDocument":  # AMFI's tagged format
        node = root.find("SchemeSummary")
        mgr = []
        for el in (node if node is not None else []):
            t = " ".join((el.text or "").split())
            if el.tag in TAGS and t not in ("", "--", "N.A.", "NA"):
                out[TAGS[el.tag]] = t
            if re.match(r"Fund_Manager_\d+-Name$", el.tag) and t not in ("", "--"):
                mgr.append(t)
        if mgr:
            out["managers"] = "; ".join(mgr)
        for k in ("allot", "nfo_open", "nfo_close"):
            if out.get(k):
                out[k] = mdy(out[k])
        return out
    norm = lambda t: re.sub(r"\s+", " ", t).strip().lower()
    fields = {norm(k): v for k, v in FIELDS.items()}
    mgr = []
    for row in root.iter("{urn:schemas-microsoft-com:office:spreadsheet}Row"):
        texts = []
        for c in row.findall("ss:Cell", NS):
            d = c.find("ss:Data", NS)
            texts.append(" ".join((d.text or "").split()) if d is not None else "")
        for i, t in enumerate(texts):
            if i + 1 >= len(texts):
                break
            n = norm(t)
            if re.match(r"fund manager\s*\d+\s*-\s*name$", n):
                if texts[i + 1] and texts[i + 1] not in ("--", "NA", "N.A."):
                    mgr.append(texts[i + 1])
                break
            if n in fields:
                out[fields[n]] = texts[i + 1]
                break
    if mgr and not out.get("managers"):
        out["managers"] = "; ".join(mgr)
    return out

def pdate(t):
    """Best-effort ISO date from the many formats in scheme documents; returns '' if none."""
    import datetime as _dt
    t = re.sub(r"(\d)(st|nd|rd|th)\b", r"\1", str(t)).replace(" ,", ",").strip()
    m = re.match(r"(\d{4})-(\d{2})-(\d{2})", t)
    if m:
        y, a, b = map(int, m.groups())
        if a > 12: a, b = b, a  # 2025-24-11 style
        try: return _dt.date(y, a, b).isoformat()
        except ValueError: return ""
    for fmt in ("%d-%m-%Y", "%d/%m/%Y", "%d.%m.%Y", "%B %d, %Y", "%B %d,%Y", "%b %d, %Y", "%d %B %Y", "%d %b %Y", "%d-%b-%Y", "%m/%d/%Y"):
        for cand in (t, t[:len(_dt.date.today().strftime(fmt)) + 3]):
            try: return _dt.datetime.strptime(cand.strip(" ,."), fmt).date().isoformat()
            except ValueError: pass
    m = re.search(r"([A-Za-z]+)\s+(\d{1,2}),?\s*(\d{4})", t) or re.search(r"(\d{1,2})\s+([A-Za-z]+),?\s*(\d{4})", t)
    if m:
        for fmt in ("%B %d %Y", "%b %d %Y", "%d %B %Y", "%d %b %Y"):
            try: return _dt.datetime.strptime(" ".join(m.groups()), fmt).date().isoformat()
            except ValueError: pass
    return ""


def clean(m):
    if m.get("risk"):
        g = re.search(r"(\d)", m["risk"]); m["risk"] = int(g.group(1)) if g else None
    if m.get("risk0"):
        g = re.search(r"(\d)", m["risk0"]); m["risk0"] = int(g.group(1)) if g else None
    if m.get("managers"):
        names = re.split(r";|,| and ", m["managers"])
        m["managers"] = [re.sub(r"^(Mr|Ms|Mrs|Dr)\.?\s*", "", n.strip()) for n in names if n.strip()]
    if m.get("ter"):
        g = re.search(r"Direct[^0-9]*([\d.]+)\s*%", m["ter"]); m["ter_direct"] = float(g.group(1)) if g else None
    for k in ("allot", "nfo_open", "nfo_close"):
        if m.get(k): m[k] = pdate(m[k])
    m["code_list"] = sorted({"SIF-" + n for n in re.findall(r"SIF\s*[-\u2013\u2014]\s*(\d+)", m.get("codes", ""))})
    if m.get("ter_direct") is not None and not 0 < m["ter_direct"] <= 3:
        m["ter_direct"] = None  # obvious typo in the source document
    m.pop("codes", None)
    return m

def namekey(n):
    n = re.sub(r"\bfund\b", "", n, flags=re.I)
    return re.sub(r"[^a-z0-9]", "", n.lower())

LIST = "https://www.amfiindia.com/api/populate-investment-strategy?sif_id={}"

def scheme_ids():
    """Every investment strategy id AMFI lists, by asking for each SIF platform's strategies."""
    ids, empty = set(), 0
    for sid in range(1, 200):
        try:
            req = urllib.request.Request(LIST.format(sid), headers=UA)
            rows = json.loads(urllib.request.urlopen(req, timeout=30).read() or b"[]")
        except Exception:
            rows = []
        got = {int(r["scheme_id"].split("-")[1]) for r in rows if str(r.get("scheme_id", "")).startswith("S-")}
        ids |= got
        time.sleep(0.3)
    return sorted(ids)

def main(local_dir=None):
    out, misses = {}, 0
    ids = list(range(1, 160)) if local_dir else (scheme_ids() or list(range(1, 160)))
    print("strategies listed by AMFI:", len(ids))
    for i in ids:
        try:
            if local_dir:
                p = Path(local_dir) / f"S-{i}.xml"
                if not p.exists():
                    continue
                text = p.read_text()
            else:
                req = urllib.request.Request(URL.format(i), headers=UA)
                text = urllib.request.urlopen(req, timeout=40).read().decode("utf-8", "replace")
                time.sleep(0.5)
            misses = 0
        except urllib.error.HTTPError as e:
            misses += 1
            if misses > 40:
                break
            continue
        except Exception as e:
            print("S-%d: %s" % (i, e), file=sys.stderr)
            continue
        try:
            m = clean(parse(text))
        except ET.ParseError as e:
            print("S-%d: bad xml %s" % (i, e), file=sys.stderr)
            continue
        m["sid"] = f"S-{i}"
        m["doc"] = f"https://portal.amfiindia.com/spages/S-{i}.pdf"
        for c in m["code_list"]:
            out[c] = m
        if m.get("fund"):
            out["n:" + namekey(m["fund"])] = m
    Path("data").mkdir(exist_ok=True)
    Path("data/meta.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    print("meta: %d keys from %d documents" % (len(out), len({v["sid"] for v in out.values()})))

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else None)
