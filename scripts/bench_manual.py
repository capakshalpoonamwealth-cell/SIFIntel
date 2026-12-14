"""Fill in benchmarks that AMFI's Scheme Summary Documents leave blank.

data/bench_manual.json lists, by AMFI SIF code, the benchmark the fund house states on its own strategy page.
It is applied only where data/meta.json has no benchmark, so an AMFI document always wins once it has one.
"""
import json
from pathlib import Path


def apply(meta, manual):
    n = 0
    for code, v in manual.items():
        if code.startswith("_"):
            continue
        m = meta.setdefault(code, {})
        if not m.get("bench"):
            m["bench"], m["bench_src"] = v["bench"], v["src"]
            n += 1
    return n


def main():
    p = Path("data/meta.json")
    meta = json.loads(p.read_text())
    manual = json.loads(Path("data/bench_manual.json").read_text())
    n = apply(meta, manual)
    p.write_text(json.dumps(meta, ensure_ascii=False, separators=(",", ":")))
    print(f"bench_manual: filled {n} benchmarks")


if __name__ == "__main__":
    main()
