# SIFIntel

By CA Pakshal Shah. A daily tracker for India's Specialized Investment Funds (SIFs).

- `index.html` is the whole site. It reads `data/navs.json`.
- `scripts/update.py` downloads AMFI's SIF NAV file (`SIF_NAVAll.txt`), adds the Direct plan, growth option NAVs to `data/history.json`, and rebuilds `data/navs.json` with 1-month and 3-month returns.
- `.github/workflows/update.yml` runs the update at 10 PM and 7 AM IST, commits the new data, and publishes the site to GitHub Pages.

Run it by hand: `python scripts/update.py`, or `python scripts/update.py saved_file.txt` for a saved copy of the AMFI file.

Returns are absolute, NAV to NAV, not annualised. Data: AMFI. Not investment advice.
