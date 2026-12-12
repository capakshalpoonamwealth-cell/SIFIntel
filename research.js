// SIFable research library. Written by the SIFable desk; facts cite the sources listed in SRC.
window.RES = (() => {
const SRC = {
  circ: ['SEBI circular: Regulatory framework for SIFs (27 Feb 2025)', 'https://www.sebi.gov.in/legal/circulars/feb-2025/regulatory-framework-for-specialized-investment-funds-sif-_92299.html'],
  faq: ['SEBI FAQs on Specialized Investment Funds', 'https://www.sebi.gov.in/sebi_data/faqfiles/sep-2026/1790074512985.pdf'],
  strat: ['Taxmann: SIF investment strategies and short exposure caps', 'https://www.taxmann.com/post/blog/sif-investment-strategies-short-exposure'],
  tax: ['Taxmann: SIFs, bridging mutual funds and PMS (eligibility, limits)', 'https://www.taxmann.com/post/blog/taxmanns-analysis-specialised-investment-funds-sifs-bridging-the-gap-between-mutual-funds-pms'],
  pan: ['Business Standard: ₹10 lakh minimum is per PAN, not per scheme', 'https://www.business-standard.com/finance/personal-finance/rs-10-lakh-minimum-investment-is-per-pan-not-per-sif-scheme-sebi-125041100400_1.html'],
  nism: ['NISM: Will the long-short framework succeed?', 'https://www.nism.ac.in/blog/sifs-will-the-new-long-short-framework-succeed'],
  list: ['OverlapIQ: list of SIF platforms and first NFOs', 'https://www.overlapiq.in/blog/sif-funds-list-india'],
  amfi: ['AMFI daily SIF NAV file', 'https://portal.amfiindia.com/spages/SIF_NAVAll.txt'],
  redhex: ['Tribune: HSBC MF launches RedHex SIF', 'https://www.tribuneindia.com/news/business/hsbc-mutual-fund-launches-redhex-sif-its-specialized-investment-platform-in-india/'],
  arthaya: ['Business Today: Union MF launches Arthaya SIF', 'https://www.businesstoday.in/mutual-funds/story/arthaya-sif-launch-union-mf-enters-long-short-investing-what-it-means-for-investors-528481-2026-05-01'],
  prism: ['JioBlackRock: Prism SIF', 'https://www.jioblackrockamc.com/prismsif'],
  select: ['Value Research: Sundaram Select Equity Ex-Top 100 NFO', 'https://www.valueresearchonline.com/stories/229978/sundaram-sif-select-equity-ex-top-100-long-short-fund-nfo/'],
  catch: ['Business Today: Why SIFs are catching on with investors', 'https://www.businesstoday.in/amp/magazine/deep-dive/story/why-sifs-are-catching-on-with-investors-545673-2026-07-28']
};

// Category research: mandate from SEBI's rules, then our reading of how each category behaves.
const CATR = {
  E: {
    mandate: 'At least 80% in equity and equity-related instruments. Unhedged short positions through derivatives are capped at 25% of net assets. Can be open-ended or interval, with redemption as often as daily.',
    engine: 'Returns come mainly from the long equity book, like a flexi-cap fund. The short sleeve can earn when chosen stocks or the index fall, and can cut losses in a sell-off, but it also costs return in a strong rally. Many managers also run hedged (arbitrage-style) positions, which lowers net equity exposure below the gross 80%.',
    risks: ['Equity market risk: most of the money is in stocks, so a broad fall will show up in the NAV.', 'Short-selling risk: a shorted stock can rise sharply, and losses on a short have no natural ceiling.', 'Manager skill matters more than in a normal equity fund, because the short book and the net exposure are active decisions.'],
    suits: 'Investors who already hold core equity funds and want an equity strategy that can lean against the market, with a horizon of at least five years.',
    watch: ['Net equity exposure (long minus short), from the monthly or bi-monthly portfolio.', 'How much of the fall it avoided in the worst month for the Nifty, compared with a plain flexi-cap fund.', 'Portfolio turnover and derivative costs.'],
    peer: 'Closest mutual fund comparison: flexi-cap and large-and-mid-cap funds.',
    src: ['circ', 'strat']
  },
  X: {
    mandate: 'At least 65% of net assets in stocks outside the top 100 by market capitalisation, so mostly mid and small caps. Unhedged short exposure, which must be in non-large-cap stocks, is capped at 25% of NAV. Open-ended or interval, redemption up to daily.',
    engine: 'A mid and small cap engine with a short sleeve. Smaller companies have higher growth potential and higher volatility, and shorts in this space can be expensive or hard to borrow through derivatives, so the hedge is usually smaller than it looks.',
    risks: ['Mid and small cap risk: deeper falls and slower recoveries than large caps.', 'Liquidity risk in the underlying stocks during a sell-off.', 'Fewer liquid derivatives exist outside the top 100, which limits hedging.'],
    suits: 'Investors with a horizon beyond seven years who can sit through falls of 20% or more, as a satellite to a core portfolio.',
    watch: ['Share of the portfolio in small caps versus mid caps.', 'Behaviour in months when the Nifty Midcap and Smallcap indices fell.', 'Concentration in the top ten holdings.'],
    peer: 'Closest mutual fund comparison: mid cap and small cap funds.',
    src: ['circ', 'strat']
  },
  S: {
    mandate: 'At least 80% in equity, spread across no more than four sectors. Unhedged short exposure is capped at 25% of NAV, taken at the sector level. Open-ended or interval.',
    engine: 'The fund makes concentrated sector calls and rotates between them. Results depend on getting the timing of sector cycles right, so the spread of outcomes between managers is wide.',
    risks: ['Concentration risk: a wrong call on one of four sectors moves the whole NAV.', 'Timing risk: rotation can lag or arrive early.', 'Higher turnover and costs.'],
    suits: 'Experienced investors who understand sector cycles, for a small part of the portfolio and a horizon of at least five years.',
    watch: ['Which sectors are held and how often they change.', 'Returns compared with the Nifty 500 over full cycles, not single months.'],
    peer: 'Closest mutual fund comparison: sectoral and thematic funds, but with rotation.',
    src: ['circ', 'strat']
  },
  A: {
    mandate: 'An interval strategy that moves money dynamically across equity, debt, equity and debt derivatives, commodity derivatives, REITs and InvITs. Short positions in equity and debt derivatives are capped at 25% of NAV. Redemption at most twice a week.',
    engine: 'The widest toolkit of any SIF category. Returns depend on the asset-allocation process (model-driven or discretionary) more than on stock selection. In calm markets these funds can look like balanced advantage funds; in trending markets they can differ a lot.',
    risks: ['Allocation risk: being in the wrong asset at the wrong time.', 'Commodity and derivative risk.', 'Liquidity: redemption only on set days, with a notice period of up to 15 working days.'],
    suits: 'Investors who want one strategy to handle asset allocation for them, with a three to five year horizon and no need for daily liquidity.',
    watch: ['Equity, debt and commodity mix over time, and how fast it changes.', 'Drawdowns compared with balanced advantage and multi-asset funds.'],
    peer: 'Closest mutual fund comparison: balanced advantage and multi-asset allocation funds.',
    src: ['circ', 'strat', 'faq']
  },
  H: {
    mandate: 'An interval strategy with at least 25% in equity and at least 25% in debt. Unhedged short exposure in equity and debt is capped at 25% of net assets. Redemption at most twice a week.',
    engine: 'Most hybrid long-short funds so far have run a large hedged equity book (buying stocks and selling futures), plus debt and a small directional equity position. That makes many of them behave like a better-yielding arbitrage or conservative hybrid fund, with low volatility. A few take more directional risk and behave more like an equity savings or balanced fund.',
    risks: ['Interest-rate and credit risk on the debt book.', 'Arbitrage spreads can narrow, lowering returns.', 'Liquidity: redemption only on set days, with notice.'],
    suits: 'Investors moving from fixed deposits, arbitrage or debt funds who want somewhat higher returns with low swings, over one to three years or more.',
    watch: ['Volatility and worst fall compared with arbitrage funds.', 'How much equity is unhedged.', 'Credit quality of the debt book.'],
    peer: 'Closest mutual fund comparison: arbitrage, equity savings and conservative hybrid funds.',
    src: ['circ', 'strat', 'faq']
  },
  D: {
    mandate: 'An interval strategy investing in debt across durations, with unhedged short positions through exchange-traded debt derivatives. Redemption at most once a week.',
    engine: 'Returns come from accrual on the bonds held plus interest-rate calls, including the ability to short duration through derivatives.',
    risks: ['Interest-rate risk if duration calls go wrong.', 'Credit risk.', 'Liquidity on set days only.'],
    suits: 'Debt investors who want an active duration manager and can stay three years or more.',
    watch: ['Modified duration and how often it changes.', 'Credit ratings of holdings.'],
    peer: 'Closest mutual fund comparison: dynamic bond funds.',
    src: ['circ', 'strat']
  },
  Q: {
    mandate: 'An interval strategy holding debt of at least two sectors, with no more than 75% in one sector. Unhedged short exposure is capped at 25% of NAV. Redemption at most once a week.',
    engine: 'Sector views on corporate credit, such as banks against NBFCs or infrastructure, combined with duration management.',
    risks: ['Sector concentration in credit.', 'Credit and liquidity risk.'],
    suits: 'Experienced debt investors with a three year horizon.',
    watch: ['Sector split and ratings.'],
    peer: 'Closest mutual fund comparison: corporate bond and credit risk funds.',
    src: ['circ', 'strat']
  }
};

// Fund house profiles: neutral facts only.
const AMCR = {
  qsif: 'quant Mutual Fund opened the SIF market: its qSIF platform ran the first SIF NFO in September 2025 and now offers the widest range of SIF categories. quant is known for an active, data-driven style with high portfolio turnover.',
  Altiva: 'Edelweiss Mutual Fund launched Altiva SIF in October 2025. Edelweiss MF is known for its hybrid, arbitrage and passive debt products, which fits the hedged style of its hybrid long-short strategy.',
  Magnum: 'SBI Mutual Fund, India’s largest fund house by assets, launched Magnum SIF in October 2025.',
  Diviniti: 'ITI Mutual Fund launched Diviniti SIF in November 2025 with an equity long-short strategy.',
  Titanium: 'Tata Mutual Fund launched Titanium SIF in November 2025 and has since added an active asset allocator strategy.',
  Arudha: 'Bandhan Mutual Fund (formerly IDFC Mutual Fund) launched Arudha SIF in January 2026.',
  iSIF: 'ICICI Prudential Mutual Fund, one of India’s largest fund houses, launched iSIF in early 2026 and runs four SIF categories.',
  DynaSIF: '360 ONE Mutual Fund, part of the 360 ONE wealth and alternates group, launched DynaSIF in February 2026.',
  Apex: 'Aditya Birla Sun Life Mutual Fund launched Apex SIF in March 2026.',
  Sapphire: 'Franklin Templeton Mutual Fund launched Sapphire SIF in April 2026 with an equity long-short strategy.',
  WSIF: 'The Wealth Company Mutual Fund, a newer fund house, launched WSIF in April 2026.',
  Arthaya: 'Union Mutual Fund launched Arthaya SIF in May 2026, starting with an equity long-short strategy.',
  Platinum: 'Mirae Asset Mutual Fund launched Platinum SIF in May 2026 with a hybrid long-short strategy.',
  RedHex: 'HSBC Mutual Fund launched RedHex SIF in 2026. Its hybrid long-short strategy opened for subscription in June 2026.',
  Infinity: 'Kotak Mahindra Mutual Fund launched Infinity SIF in June 2026 and added an equity long-short strategy in November 2026.',
  Prism: 'JioBlackRock Mutual Fund, the joint venture of Jio Financial Services and BlackRock, launched Prism SIF in mid-2026.',
  Summit: 'Invesco Mutual Fund launched Summit SIF in July 2026 and added an active asset allocator strategy in October 2026.',
  MSIF: 'Mahindra Manulife Mutual Fund launched its equity long-short strategy under MSIF in October 2026.',
  Eminence: 'AlphaGrep, a quantitative trading group, launched Eminence with a hybrid long-short strategy in October 2026.',
  Select: 'Sundaram Mutual Fund entered SIFs with Select Equity Ex-Top 100 Long-Short in late 2026.',
  'H-SIF': 'HDFC Mutual Fund launched H-SIF with a hybrid long-short strategy in November 2026.'
};

// Long-form research notes. Each body is an array of [heading, paragraph] pairs.
const NOTES = [
  { id: 'rulebook', t: 'The SIF rulebook: what SEBI actually allows', d: 'A plain reading of the SEBI framework: who can run a SIF, the ₹10 lakh rule, the 25% short limit, redemption and disclosure.', tag: 'Regulation',
    body: [
      ['Why SIFs exist', 'SEBI created Specialized Investment Funds in February 2025 to fill the gap between mutual funds (₹500 minimum, almost no shorting) and PMS (₹50 lakh minimum). A SIF is run by a mutual fund house under a separate brand, with a ₹10 lakh minimum and freedom to take limited short positions.'],
      ['Who can launch one', 'A fund house needs three years of operation and average assets of at least ₹10,000 crore over the past three years, or, by an alternate route, a CIO with ten years of fund management experience handling at least ₹5,000 crore and an additional fund manager with three years’ experience. Either way, it must have no SEBI action against it in the last three years.'],
      ['The ₹10 lakh rule', 'The minimum is ₹10 lakh per PAN across all strategies of one SIF brand, not per scheme. Holdings in the same fund house’s regular mutual funds do not count. If your own redemption takes you below ₹10 lakh, you get 30 days to top up before the balance is redeemed. Accredited investors are exempt. For joint holdings, the first holder’s PAN is used.'],
      ['The 25% short limit', 'Every strategy may hold unhedged short positions through exchange-traded derivatives of up to 25% of net assets. Exposure is counted at full notional value for futures and options sold, so a SIF cannot quietly run a large net short.'],
      ['Liquidity', 'Equity strategies may offer daily redemption. Hybrid strategies may redeem at most twice a week and debt strategies at most once a week. A fund house may set a notice period of up to 15 working days. Always check the dealing days in the strategy’s information document before investing money you may need.'],
      ['Risk band and disclosure', 'Each strategy carries a five-level risk band, from 1 (lowest) to 5 (highest). NAV is published daily. Full portfolios, including derivatives, are disclosed every second month (January, March, May, July, September and November) within ten days of month end.'],
      ['Who can sell them', 'From July 2026, distributors need the NISM Series V-D certification to distribute SIFs, along with a valid ARN and empanelment with each fund house.']
    ], src: ['circ', 'faq', 'tax', 'pan'] },
  { id: 'long-short', t: 'How a 25% short sleeve changes your outcomes', d: 'A worked example of what the short book can and cannot do in rising, falling and sideways markets.', tag: 'Strategy',
    body: [
      ['The basic idea', 'A long-short fund buys stocks it expects to do well and sells short, through futures, stocks or indices it expects to do poorly. In a SIF, the unhedged short side is capped at 25% of net assets.'],
      ['A simple example', 'Take a fund that is 100% long and 20% short, so net 80% exposed to the market. If the market falls 10% and the fund’s stocks simply move with it, the long book loses 10% and the short book gains 2%, so the fund falls about 8%. If the market rises 10%, it gains about 8%. Before any stock-picking skill, a short sleeve trades some upside for some cushioning.'],
      ['Where skill comes in', 'The real value comes when the shorts fall more than the market, or the longs rise more. A manager who picks both well can make money in a flat market. One who picks badly can lose on both sides at once.'],
      ['What to look for in our data', 'Compare a strategy’s worst fall and its returns in down months with the category average. A long-short fund that falls as much as a plain equity fund is not using its short book in a way that protects you.']
    ], src: ['strat', 'nism'] },
  { id: 'one-month', t: 'Why one month of returns says almost nothing', d: 'How to judge a SIF: since-launch, risk-adjusted and drawdown measures first, short periods last.', tag: 'Method',
    body: [
      ['The noise problem', 'Over a single month, most of a fund’s return is the market’s mood, not the manager’s skill. Rankings over one month change almost completely from one month to the next, so we treat them as news, not as evidence.'],
      ['What we lead with', 'SIFable ranks strategies on return per unit of risk (Sharpe and Sortino ratios), the worst fall since launch, and the share of months with a gain, measured from launch. These change slowly and say more about how a strategy is run.'],
      ['Young funds', 'Most SIFs are less than a year old. Ratios based on a short record can swing a lot, so we only show risk-adjusted numbers after about six months of NAVs, and we never annualise returns for periods under a year in our tables.'],
      ['Compare like with like', 'A hybrid long-short fund and an equity ex-top 100 fund are built for different jobs. Always compare a strategy with its own category first, which is what the Category Hub does.']
    ], src: ['amfi'] },
  { id: 'hybrid', t: 'Hybrid long-short SIFs: arbitrage-plus, or something more?', d: 'Most hybrid SIFs so far have behaved like low-volatility products. What that means for investors moving from FDs and arbitrage funds.', tag: 'Category',
    body: [
      ['What the rules require', 'At least 25% in equity and 25% in debt, with up to 25% unhedged shorts, and redemption at most twice a week.'],
      ['What the data shows', 'Most hybrid long-short strategies have so far shown annualised volatility well below that of equity funds, and small worst falls. That is consistent with a large hedged equity book plus debt, like an arbitrage or equity savings fund with more freedom.'],
      ['The trade-off', 'You give up daily liquidity, and you need ₹10 lakh with one fund house. In return you get a manager who can add a little directional equity, and in some years a better return than an arbitrage fund.'],
      ['How to choose', 'Look at volatility and worst fall first, then returns. A hybrid SIF with much higher volatility than its peers is taking more equity risk, which may or may not be what you want.']
    ], src: ['circ', 'strat', 'catch'] },
  { id: 'liquidity', t: 'Interval or daily: planning for SIF liquidity', d: 'Which SIFs you can redeem any day, which only on set days, and how notice periods work.', tag: 'Investor guide',
    body: [
      ['The rule', 'Equity SIFs can offer daily redemption, hybrids at most twice a week, debt SIFs at most once a week. A notice period of up to 15 working days is allowed.'],
      ['In practice', 'In AMFI\u2019s data, every hybrid and active asset allocator SIF so far is an interval scheme, while the equity strategies are open-ended. Our tables mark every interval strategy, using AMFI\u2019s own classification.'],
      ['Planning tip', 'Keep money you may need within a few weeks outside interval strategies, and use the SIF Finder’s liquidity question to filter them out.']
    ], src: ['faq', 'amfi'] }
];

return { SRC, CATR, AMCR, NOTES };
})();

// SIFable Pulse: hand-written parts of each monthly issue (the numbers are computed from data).
window.PULSE = {
  '2026-11': {
    events: [
      ['New offers', 'HDFC Mutual Fund’s H-SIF Hybrid Long-Short Fund ran its NFO from 13 to 27 November. Kotak’s Infinity Equity Long-Short Fund opened on 17 November (to 1 December), benchmarked to the Nifty 100 TRI. Sundaram’s Select Equity Ex-Top 100 Long-Short Fund closed its NFO on 4 November.', 'list'],
      ['Distributor rules', 'From SEBI’s circular of 21 July 2026, NISM Series V-D is the certification for distributing SIFs, with transitional relief for existing Series XIII holders.', 'tax'],
      ['Investor FAQs', 'SEBI’s FAQs on SIFs set out the ₹10 lakh per-PAN minimum, redemption frequency limits and notice periods of up to 15 working days, and bi-monthly portfolio disclosure.', 'faq']
    ],
    comment: 'November brought three new strategies, two of them from fund houses new to SIFs (AlphaGrep\u2019s Eminence and Sundaram\u2019s Select), spread across the hybrid, equity ex-top 100 and active asset allocator categories. With so many young strategies, it helps to weigh the 3-month and 6-month windows, volatility and worst falls far more than any single month’s return. Investors coming from arbitrage or debt funds may want to look first at the hybrid category’s volatility, and equity investors may want to check whether a long-short strategy actually cushioned the falls during the month.'
  }
};

// NFO Tracker: optional hand-entered NFOs announced by fund houses before their documents reach AMFI.
// Each entry: {name, open: 'YYYY-MM-DD', close: 'YYYY-MM-DD', bench, doc (link), src (link)}.
window.NFO = [
  {name: 'Numa SIF Equity Long-Short Fund', open: '2026-12-04', close: '2026-12-18', bench: 'NIFTY 500 TRI', managers: 'Sumit Agrawal'},
  {name: 'H-SIF Equity Ex-Top 100 Long-Short Fund', open: '2026-12-04', close: '2026-12-18'},
  {name: 'Altiva Active Asset Allocator Long-Short Fund', open: '2026-12-04', close: '2026-12-18'},
  {name: 'iSIF Sector Rotation Long-Short Fund', open: '2026-12-07', close: '2026-12-21'}
];

// Month-end AUM (Rs crore) from each fund house's own factsheet: [AUM, as-on date, factsheet URL].
// Month-end AUM from each AMC factsheet [Rs Cr, as-on date, source]. The only AUM source for strategies and fund houses on the site.
window.AUMME = {
  'Altiva Equity Ex-Top 100 Long-Short Fund': [1804, '2026-11-30', 'https://www.edelweissmf.com/Files/SIF/Downloads/Factsheet/Factsheets/Altiva_Equity_ExTop_100_LongShort_Fund_Portfolio_Update_November26_09122026103146.pdf'],
  'Altiva Equity Long-Short Fund': [720, '2026-11-30', 'https://www.edelweissmf.com/Files/SIF/Downloads/Factsheet/Factsheets/Altiva_Equity_LongShort_Fund_Portfolio_Update_November_2026_08122026095656.pdf'],
  'Altiva Hybrid Long-Short Fund': [13164, '2026-11-30', 'https://www.edelweissmf.com/Files/SIF/Downloads/Factsheet/Factsheets/Altiva_Hybrid_LongShort_Fund_Portfolio_Update_November_2026_07122026085234.pdf'],
  'iSIF Equity Long-Short Fund': [1084.23, '2026-11-30', 'https://www.icicipruamc.com/blob/downloads/Files/sif%20factsheets/iSIF%20Factsheet%20November%202026.pdf'],
  'iSIF Equity Ex-Top 100 Long-Short Fund': [2878.62, '2026-11-30', 'https://www.icicipruamc.com/blob/downloads/Files/sif%20factsheets/iSIF%20Factsheet%20November%202026.pdf'],
  'iSIF Hybrid Long-Short Fund': [2010.09, '2026-11-30', 'https://www.icicipruamc.com/blob/downloads/Files/sif%20factsheets/iSIF%20Factsheet%20November%202026.pdf'],
  'iSIF Active Asset Allocator Long-Short Fund': [1356.10, '2026-11-30', 'https://www.icicipruamc.com/blob/downloads/Files/sif%20factsheets/iSIF%20Factsheet%20November%202026.pdf'],
  'Magnum Hybrid Long Short Fund': [4039.05, '2026-11-30', 'https://www.sbimf.com/docs/default-source/sif-scheme-facsheets/magnum-sif-factsheet-as-on-november-2026-final.pdf'],
  'Magnum Equity Ex-Top 100 Long Short Fund': [1874.02, '2026-11-30', 'https://www.sbimf.com/docs/default-source/sif-scheme-facsheets/magnum-sif-factsheet-as-on-november-2026-final.pdf'],
  'qsif Equity Long-Short Fund': [1098, '2026-10-31', 'https://www.qsif.com/Admin/Factsheet/qsif_Factsheet_-_November_2026.pdf'],
  'qsif Hybrid Long-Short Fund': [843, '2026-10-31', 'https://www.qsif.com/Admin/Factsheet/qsif_Factsheet_-_November_2026.pdf'],
  'qsif Equity Ex-Top 100 Long-Short Fund': [1264, '2026-10-31', 'https://www.qsif.com/Admin/Factsheet/qsif_Factsheet_-_November_2026.pdf'],
  'qsif Active Asset Allocator Long-Short Fund': [1099, '2026-10-31', 'https://www.qsif.com/Admin/Factsheet/qsif_Factsheet_-_November_2026.pdf'],
  'qsif Sector Rotation Long-Short Fund': [125.85, '2026-11-30', 'https://portal.amfiindia.com/spages/sif_amnov2026repo.xls'], // only strategy in its AMFI category (AMFI SIF monthly report, Nov 2026)
  'RedHex Hybrid Long-Short Fund': [2079.85, '2026-11-30', 'https://www.assetmanagement.hsbc.co.in/assets/documents/redhex-sif/en/bab0000f-9573-49a6-a440-8a2d59db8051/redhex-sif-factsheet-as-on-november-2026.pdf'],
  'Prism Hybrid Long-Short Fund': [743.60, '2026-11-30', 'https://cdnstorage-ddh3hqhvg3gyedd9.a02.azurefd.net/brcms/siffactshe-mxh9ed7r-afbc45.pdf'],
  'WSIF Equity Long-Short Fund': [50.25, '2026-11-30', 'https://www.wealthcompanyamc.in/uploads/WSIF_Factsheet_November_2026_250ffa4767.pdf'],
  'WSIF Equity Ex-Top 100 Long-Short Fund': [89.80, '2026-11-30', 'https://www.wealthcompanyamc.in/uploads/WSIF_Factsheet_November_2026_250ffa4767.pdf'],
  'Titanium Hybrid Long-Short Fund': [568.75, '2026-11-30', 'https://www.tatamutualfund.com/system/files/2026-12/SIF%20Factsheet_30th%20Nov.pdf'],
  'Titanium Equity Long-Short Fund': [349.6, '2026-11-30', 'https://www.tatamutualfund.com/system/files/2026-12/SIF%20Factsheet_30th%20Nov.pdf'],
  'Titanium Active Asset Allocator Long-Short Fund': [387.7, '2026-11-30', 'https://www.tatamutualfund.com/system/files/2026-12/SIF%20Factsheet_30th%20Nov.pdf'],
  'DynaSIF Equity Long-Short Fund': [433.17, '2026-11-30', 'https://x-docket.360.one/Dyna_SIF_Factsheet_as_on_November_30_2026_c89d794f74.pdf'],
  'DynaSIF Active Asset Allocator Long-Short Fund': [453.83, '2026-11-30', 'https://x-docket.360.one/Dyna_SIF_Factsheet_as_on_November_30_2026_c89d794f74.pdf'],
  'DynaSIF Equity Ex-Top 100 Long-Short Fund': [460.11, '2026-11-30', 'https://x-docket.360.one/Dyna_SIF_Factsheet_as_on_November_30_2026_c89d794f74.pdf'],
  'Infinity Hybrid Long-Short Fund': [4651.15, '2026-11-30', 'https://vatseelabs-s3.kotakmf.com/SIFForms/2026/Factsheet---November/Infinity_Hybrid_Longg__Short_Fund.pdf'],
  'Arthaya Equity Long-Short Fund': [149.92, '2026-11-30', 'https://www.unionmf.com/docs/arthayasiflibraries/downloads/factsheets-portfolios/factsheets/sif-factsheet---november-2026.pdf'],
  'Select Equity Ex-Top 100 Long-Short Fund': [320.37, '2026-11-30', 'https://www.sundarammutual.com/Modules/SIF/Portfolio_Archives/2026/Nov/Equity/SIFSET.xlsx'], // monthly portfolio grand total Rs 32,036.94 lakh; no SIF factsheet published
  'Diviniti Equity Long-Short Fund': [224.70, '2026-10-30', 'https://sif.itiamc.com/Files/DIVINITI%20SIF-Factsheet%20October%20-%202026.pdf'],
  'Apex Hybrid Long-Short Fund': [614.86, '2026-10-30', 'https://apexsif.adityabirlacapital.com/uploads/APEX_SIF_Factsheet_Nov26_2_988fe1216e.pdf'],
  'Apex Equity Long-Short Fund': [149.65, '2026-10-30', 'https://apexsif.adityabirlacapital.com/uploads/APEX_SIF_Factsheet_Nov26_2_988fe1216e.pdf'],
  'Apex Equity Ex-Top 100 Long-Short Fund': [278.88, '2026-10-30', 'https://apexsif.adityabirlacapital.com/uploads/APEX_SIF_Factsheet_Nov26_2_988fe1216e.pdf'],
  'Sapphire Equity Long-Short Fund': [211.74, '2026-10-30', 'https://www.franklintempletonindia.com/download/en-in/sif-fund-factsheets/c408ca3b-6824-4681-9ccd-9ec59dba19fe/Sapphire-SIF-Factsheet-as-on-October-30-2026.pdf'],
  'Summit Equity Long-Short Fund': [417.08, '2026-10-31', 'https://summitsif.invescomutualfund.com/docs/siflibraries/literature---forms/sif-factsheet/summit-sif-factsheet---october-2026.pdf']
};
