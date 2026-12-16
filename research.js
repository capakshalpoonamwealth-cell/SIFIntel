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
  qsif: 'quant Mutual Fund opened the SIF market: its qSIF platform ran the first SIF NFO and now offers the widest range of SIF categories. quant is known for an active, data-driven style with high portfolio turnover.',
  Altiva: 'Edelweiss Mutual Fund launched Altiva SIF. Edelweiss MF is known for its hybrid, arbitrage and passive debt products, which fits the hedged style of its long-short strategies.',
  Magnum: 'SBI Mutual Fund, India’s largest fund house by assets, launched Magnum SIF.',
  Diviniti: 'ITI Mutual Fund launched Diviniti SIF with an equity long-short strategy.',
  Titanium: 'Tata Mutual Fund launched Titanium SIF and has since added an active asset allocator strategy.',
  Arudha: 'Bandhan Mutual Fund (formerly IDFC Mutual Fund) launched Arudha SIF.',
  iSIF: 'ICICI Prudential Mutual Fund, one of India’s largest fund houses, launched iSIF and runs four SIF categories.',
  DynaSIF: '360 ONE Mutual Fund, part of the 360 ONE wealth and alternates group, launched DynaSIF.',
  Apex: 'Aditya Birla Sun Life Mutual Fund launched Apex SIF.',
  Sapphire: 'Franklin Templeton Mutual Fund launched Sapphire SIF with an equity long-short strategy.',
  WSIF: 'The Wealth Company Mutual Fund, a newer fund house, launched WSIF.',
  Arthaya: 'Union Mutual Fund launched Arthaya SIF, starting with an equity long-short strategy.',
  Platinum: 'Mirae Asset Mutual Fund launched Platinum SIF with a hybrid long-short strategy.',
  RedHex: 'HSBC Mutual Fund launched RedHex SIF. Its hybrid long-short strategy opened for subscription.',
  Infinity: 'Kotak Mahindra Mutual Fund launched Infinity SIF and added an equity long-short strategy.',
  Prism: 'JioBlackRock Mutual Fund, the joint venture of Jio Financial Services and BlackRock, launched Prism SIF.',
  Summit: 'Invesco Mutual Fund launched Summit SIF and added an active asset allocator strategy.',
  MSIF: 'Mahindra Manulife Mutual Fund launched its equity long-short strategy under MSIF.',
  Eminence: 'AlphaGrep, a quantitative trading group, launched Eminence with a hybrid long-short strategy.',
  Select: 'Sundaram Mutual Fund entered SIFs with Select Equity Ex-Top 100 Long-Short.',
  'H-SIF': 'HDFC Mutual Fund launched H-SIF with a hybrid long-short strategy.'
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
      ['What we lead with', 'SIFable ranks strategies on return per unit of risk (Sharpe and Sortino ratios), the worst fall since inception, and the share of months with a gain, measured from launch. These change slowly and say more about how a strategy is run.'],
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
      ['New offers', 'H-SIF Hybrid Long-Short (13–27 Nov) and Kotak Infinity Equity Long-Short (17 Nov–1 Dec) ran NFOs. Sundaram Select Ex-Top 100 closed on 4 Nov.', 'list'],
      ['Distributor rules', 'NISM Series V-D is now the certification for distributing SIFs (SEBI circular, 21 Jul 2026).', 'tax'],
      ['Investor FAQs', 'SEBI FAQs: ₹10 lakh minimum per PAN, notice periods up to 15 working days, bi-monthly portfolio disclosure.', 'faq']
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

// Month-end portfolio facts read from each fund house's own factsheet (as on 30 Nov 2026).
// cap: [Large, Mid, Small] exactly as printed (b:'nav' = % of NAV, b:'eq' = % of equity book). Site rebases to 100% of the equity book.
// ne: net equity % of NAV as printed or as long minus short printed for month-end (neS says which). mix: asset mix chips [label, % NAV].
// prof: hybrid profile tag (our plain label from the mix; method on Methodology). Missing figures stay out and show "Awaited".
(function(){
const ED='https://www.edelweissmf.com/Files/SIF/Downloads/Factsheet/Factsheets/';
const IS='https://www.icicipruamc.com/blob/downloads/Files/sif%20factsheets/iSIF%20Factsheet%20November%202026.pdf';
const SB='https://www.sbimf.com/docs/default-source/sif-scheme-facsheets/magnum-sif-factsheet-as-on-november-2026-final.pdf';
const QS='https://www.qsif.com/Admin/Factsheet/qsif_Factsheet-December_2026.pdf';
const TT='https://www.tatamutualfund.com/system/files/2026-12/SIF%20Factsheet_30th%20Nov.pdf';
const DY='https://x-docket.360.one/Dyna_SIF_Factsheet_as_on_November_30_2026_c89d794f74.pdf';
const PR='https://cdnstorage-ddh3hqhvg3gyedd9.a02.azurefd.net/brcms/siffactshe-mxh9ed7r-afbc45.pdf';
const WS='https://www.wealthcompanyamc.in/uploads/WSIF_Factsheet_November_2026_250ffa4767.pdf';
const D='2026-11-30';
window.PORT={
 altivaequityextop100longshort:{d:D,u:ED+'Altiva_Equity_ExTop_100_LongShort_Fund_Portfolio_Update_November26_09122026103146.pdf',cap:[6,22,72],b:'eq',ln:'Mid and small caps outside the top 100, mostly small caps'},
 altivaequitylongshort:{d:D,u:ED+'Altiva_Equity_LongShort_Fund_Portfolio_Update_November_2026_08122026095656.pdf',cap:[81,9,10],b:'eq',ne:90.5,neS:'Net equity as printed (includes long futures)',mix:[['Net equity',90.5],['Covered calls and other derivative strategies',9.0],['Cash',0.5]],ln:'Large-cap led long-short with covered calls'},
 altivahybridlongshort:{d:D,u:ED+'Altiva_Hybrid_LongShort_Fund_Portfolio_Update_November_2026_07122026085234.pdf',mix:[['Fixed income',43],['Cash-futures arbitrage and covered calls',39],['Other derivative strategies',6],['Special situations',4],['REIT / InvIT',4],['Others',4]],prof:'Arbitrage+',ln:'Arbitrage and covered calls on top of a debt core'},
 isifequitylongshort:{d:D,u:IS,cap:[37.56,17.09,33.80],b:'nav',ne:88.45,neS:'Net of derivatives, as printed',ln:'Diversified long-short across market caps'},
 isifequityextop100longshort:{d:D,u:IS,cap:[4.46,31.80,27.83],b:'nav',ne:64.09,neS:'Net of derivatives, as printed',ln:'Mid and small caps, with sizeable hedges'},
 isifhybridlongshort:{d:D,u:IS,ne:61.47,neS:'Equity 64.56% less derivatives 3.09%, as printed',mix:[['Equity (net)',61.47],['Debt',35.44]],prof:'BAF+',ln:'Equity-heavy hybrid with a debt cushion'},
 isifactiveassetallocatorlongshort:{d:D,u:IS,ne:11.68,neS:'Equity 43.16% less derivatives 31.48%, as printed',mix:[['Debt incl. cash',51.87],['Equity (net)',11.68],['InvITs',3.17],['Gold',2.48]],ln:'Multi-asset, mostly debt with hedged equity'},
 magnumhybridlongshort:{d:D,u:SB,mix:[['Equity (mostly hedged)',68.14],['Debt',25.54],['InvIT / REIT',4.48],['Cash and margin',1.84]],prof:'Arbitrage+',ln:'Covered calls and arbitrage with a debt sleeve'},
 magnumequityextop100longshort:{d:D,u:SB,cap:[8.74,9.68,65.34],b:'nav',mix:[['Equity',83.76],['Derivatives',10.87],['ETFs',5.85]],ln:'Small-cap heavy, outside the top 100'},
 qsifequitylongshort:{d:D,u:QS,cap:[75.86,20.71,1.98],b:'nav',ne:83,neS:'Long 89% minus short 6% on 30 Nov, from the factsheet chart',sh:6,ln:'Flexi-cap long-short, mostly large caps'},
 qsifequityextop100longshort:{d:D,u:QS,cap:[20.04,49.11,26.86],b:'nav',ne:84,neS:'Long 90% minus short 6% on 30 Nov, from the factsheet chart',sh:6,ln:'Mid and small caps with a 25% shorting option'},
 qsifhybridlongshort:{d:D,u:QS,ne:54,neS:'Long 58% minus short 4% on 30 Nov, from the factsheet chart',sh:4,mix:[['Equity',62.0],['Debt',24.9],['InvIT',5.9],['Covered calls',3.4]],prof:'BAF+',ln:'Equity-led hybrid with debt and covered calls'},
 qsifactiveassetallocatorlongshort:{d:D,u:QS,cap:[35.98,5.92,12.97],b:'nav',ne:46,neS:'Long 49% minus short 3% on 30 Nov, from the factsheet chart',sh:3,mix:[['Equity',51.5],['Gold and silver (ETCDs)',11.05],['Debt',8.1],['Covered calls',3.4]],ln:'Equity, debt and gold/silver in one strategy'},
 qsifsectorrotationlongshort:{d:D,u:QS,cap:[49.26,27.20,11.69],b:'nav',ne:82,neS:'Long 82%, short 0% on 30 Nov, from the factsheet chart',sh:0,ln:'Up to four sectors at a time'},
 prismhybridlongshort:{d:D,u:PR,mix:[['Fixed income',43.7],['Collars',26.7],['Merger arbitrage',12.5],['REITs',5.7],['InvITs',4.8]],prof:'Arbitrage+',ln:'Collars, merger arbitrage and debt; low market link'},
 wsifequitylongshort:{d:D,u:WS,mix:[['Cash and TREPS',21.58],['Futures (net short)',0.94],['Options (net short)',0.55]],ln:'Theme-led flexi-cap with a large cash buffer'},
 wsifequityextop100longshort:{d:D,u:WS,mix:[['Cash and TREPS',22.73],['Futures (net short)',2.66],['Options (net short)',0.55]],ln:'Mid and small caps with a large cash buffer'},
 titaniumhybridlongshort:{d:D,u:TT,cap:[35.6,8.8,12.2],b:'nav',ne:55.0,neS:'Equity 56.6% less futures 1.6%, as printed',mix:[['Equity (net)',55.0],['Debt',28.8],['Repo and cash',12.9],['REIT',1.7]],prof:'BAF+',ln:'Equity-led hybrid with corporate bonds'},
 titaniumequitylongshort:{d:D,u:TT,cap:[43.9,20.5,19.1],b:'nav',ne:89.8,neS:'Net exposure as printed (delta-adjusted about 80%)',ln:'Diversified long-short, large-cap tilt'},
 titaniumactiveassetallocatorlongshort:{d:D,u:TT,cap:[30.3,6.4,0],b:'nav',ne:0,neS:'Net exposure as printed: cash equity 37.7% fully offset by short derivatives',mix:[['Fixed income',48.2],['Covered calls',28],['Commodity arbitrage',14.4],['Cash-futures arbitrage',9.6]],ln:'Fully hedged equity, debt and commodity arbitrage'},
 infinityhybridlongshort:{d:D,u:'https://vatseelabs-s3.kotakmf.com/SIFForms/2026/Factsheet---November/Infinity_Hybrid_Longg__Short_Fund.pdf',mix:[['Debt',45.12],['Covered calls',18.53],['Arbitrage',11.19],['Others',8.38],['REIT / InvIT',5.88],['Directional equity (special situations)',5.67],['Relative value trades',5.24]],prof:'Arbitrage+',ln:'Covered calls and arbitrage on a debt base'},
 arthayaequitylongshort:{d:D,u:'https://www.unionmf.com/docs/arthayasiflibraries/downloads/factsheets-portfolios/factsheets/sif-factsheet---november-2026.pdf',cap:[54.32,11.36,5.37],b:'nav',ne:88.13,neS:'Unhedged equity 67.08% plus long stock futures 21.05%, as printed',mix:[['Unhedged equity',67.08],['Long stock futures',21.05],['Cash, repo and current assets',15.70],['T-bills',13.25],['Arbitrage',3.97]],ln:'Large-cap led long-short using futures'},
 dynasifequitylongshort:{d:D,u:DY,ne:86.05,neS:'Unhedged equity as printed',mix:[['Unhedged equity',86.05],['Net current assets',13.71]],ln:'Diversified long-short'},
 dynasifequityextop100longshort:{d:D,u:DY,ne:96.33,neS:'Unhedged equity as printed',mix:[['Unhedged equity',96.33],['Net current assets',3.67]],ln:'Mid and small caps, almost fully invested'},
 dynasifactiveassetallocatorlongshort:{d:D,u:DY,ne:22.66,neS:'Unhedged equity as printed',mix:[['Unhedged equity',22.66],['Corporate bonds',20.51],['REIT',18.70],['InvIT',15.57],['Net current assets',10.77],['Govt bonds and T-bills',4.83],['Commercial paper',3.87],['Hedged equity',3.09]],ln:'REITs, InvITs and bonds with some equity'}
};
})();

// Simple portfolio platter (% of NAV), sorted from the 30 Nov 2026 factsheet mix in window.PORT. Built 16 Dec 2026.
// ne = net equity, dv = derivatives / arbitrage / hedged (negative = net short), db = debt, ca = cash, ot = REIT, InvIT, gold, ETFs and other.
// Each sum is noted from the printed parts; anything not printed is left out (shown as "–").
(function(){window.PLAT={
altivaequitylongshort:{ne:90.5,dv:9.0,ca:0.5},
arthayaequitylongshort:{ne:88.13,dv:3.97,ca:28.95},          // dv = arbitrage; ca = cash, repo, NCA 15.70 + T-bills 13.25; ne includes long stock futures 21.05
dynasifequitylongshort:{ne:86.05,ca:13.71,ot:0.24},       // ot = REIT 0.15 + InvIT 0.09
dynasifequityextop100longshort:{ne:96.33,ca:3.67},
isifequitylongshort:{ne:88.45},
isifequityextop100longshort:{ne:64.09},
magnumequityextop100longshort:{dv:10.87,ca:-0.48,ot:5.85},          // ot = ETFs; equity 83.76 gross
qsifequitylongshort:{ne:83,dv:-6},
qsifequityextop100longshort:{ne:84,dv:-6},
qsifsectorrotationlongshort:{ne:82,dv:0},
titaniumequitylongshort:{ne:89.8},
wsifequitylongshort:{dv:-1.49,ca:21.58},                     // futures -0.94, options -0.55 (net short)
wsifequityextop100longshort:{dv:-3.21,ca:22.73},             // futures -2.66, options -0.55 (net short)
altivahybridlongshort:{dv:45,db:43,ot:12},                   // arb+CC 39 + other deriv 6; special sit 4 + REIT/InvIT 4 + others 4
isifhybridlongshort:{ne:61.47,db:35.44},
isifactiveassetallocatorlongshort:{ne:11.68,db:51.87,ot:5.65}, // debt incl cash; InvIT 3.17 + gold 2.48
magnumhybridlongshort:{dv:68.14,db:25.54,ca:1.84,ot:4.48},   // dv = equity, mostly hedged
qsifhybridlongshort:{ne:54,dv:3.4,db:24.9,ot:5.9},           // dv = covered calls; ot = InvIT
qsifactiveassetallocatorlongshort:{ne:46,dv:3.4,db:8.1,ot:11.05}, // ot = gold and silver ETCDs
prismhybridlongshort:{dv:39.2,db:43.7,ot:10.5},              // collars 26.7 + merger arb 12.5; REITs 5.7 + InvITs 4.8
titaniumhybridlongshort:{ne:55,db:28.8,ca:12.9,ot:1.7},
titaniumactiveassetallocatorlongshort:{ne:0,dv:52.0,db:48.2}, // CC 28 + commodity arb 14.4 + cash-futures arb 9.6
dynasifactiveassetallocatorlongshort:{ne:22.66,dv:3.09,db:29.21,ca:10.77,ot:34.27}, // corp 20.51+govt/T-bill 4.83+CP 3.87; REIT 18.70+InvIT 15.57
infinityhybridlongshort:{dv:34.96,db:45.12,ot:19.93}          // CC 18.53+arb 11.19+relative value 5.24; others 8.38+REIT/InvIT 5.88+directional 5.67
}})();

// Added 16 Dec 2026 after a second search (latest factsheet each fund house has published; d = as-on date).
Object.assign(window.PLAT,{
apexhybridlongshort:{d:'2026-10-30',db:27.17,ca:24.60,ot:7.34,u:'https://apexsif.adityabirlacapital.com/uploads/APEX_SIF_Factsheet_Nov26_2_988fe1216e.pdf'}, // fixed income 20.72 + RBI (SOV) 6.45; TREPS 24.60; MF units 5.78 + REIT/InvIT 1.56. Equity & related 41.35 printed gross (net not printed)
apexequitylongshort:{d:'2026-10-30',ne:74,ca:24.92,u:'https://apexsif.adityabirlacapital.com/uploads/APEX_SIF_Factsheet_Nov26_2_988fe1216e.pdf'},          // "Net equity exposure ~74%"; RBI (SOV) 13.29 + TREPS 11.63
apexequityextop100longshort:{d:'2026-10-30',ne:21,ca:56.95,u:'https://apexsif.adityabirlacapital.com/uploads/APEX_SIF_Factsheet_Nov26_2_988fe1216e.pdf'},  // "~21%"; RBI (SOV) 31.15 + TREPS 25.80
arudhahybridlongshort:{d:'2026-11-30',ne:0,dv:35.27,db:56.71,ca:7.98,u:'https://storage.googleapis.com/nonprod-static-assets-121to59kaawfgfi7bol/2026/12/43490d65-arudha_factsheet_november_2026.pdf'}, // equity 35.27 fully hedged by futures -35.30; corp bonds 31.21 + CDs 17.95 + T-bills 7.55
arudhaequitylongshort:{d:'2026-11-30',ne:76.75,dv:-4.24,ca:19.01,u:'https://storage.googleapis.com/nonprod-static-assets-121to59kaawfgfi7bol/2026/12/43490d65-arudha_factsheet_november_2026.pdf'}, // equity 80.99 - futures 4.24; T-bills 4.46 + bonds 0.99 + net cash 13.56
divinitiequitylongshort:{d:'2026-10-30',cap:[69.47,8.84,10.37],ne:88.67,ca:11.33,u:'https://sif.itiamc.com/Files/DIVINITI%20SIF-Factsheet%20October%20-%202026.pdf'}, // L/M/S % of NAV; debt (SOV) 4.42 + TREPS/cash 6.91
sapphireequitylongshort:{d:'2026-10-30',ne:88.91,dv:-3.82,ca:7.27,u:'https://www.franklintempletonindia.com/download/en-in/sif-fund-factsheets/c408ca3b-6824-4681-9ccd-9ec59dba19fe/Sapphire-SIF-Factsheet-as-on-October-30-2026.pdf'}, // equity 92.73 - derivatives 3.82; cash 6.21 + margin 1.06
summitequitylongshort:{d:'2026-10-31',ne:95.72,ca:4.28,u:'https://summitsif.invescomutualfund.com/docs/siflibraries/literature---forms/sif-factsheet/eqlssif-holding-of-invesco-sif-oct-26.xlsx'} // equity 95.72, net current assets 4.28 (fund house holdings file)
});
window.AUMME['Arudha Hybrid Long-Short Fund']=[198.08,'2026-11-30','https://storage.googleapis.com/nonprod-static-assets-121to59kaawfgfi7bol/2026/12/43490d65-arudha_factsheet_november_2026.pdf'];
window.AUMME['Arudha Equity Long-Short Fund']=[156.58,'2026-11-30','https://storage.googleapis.com/nonprod-static-assets-121to59kaawfgfi7bol/2026/12/43490d65-arudha_factsheet_november_2026.pdf'];
// 16 Dec 2026: Large/Mid/Small (30 Nov 2026) from the data sheet the person shared, used with their go-ahead where the fund house factsheet does not print the split. cs:1 marks these. Ex-Top 100 sheet figures are % of fund, rebased on the site to 100% of stocks.
(function(){const S={apexequitylongshort:[59,30,10],arudhaequitylongshort:[54,10,36],dynasifequitylongshort:[52,16,32],msifequitylongshort:[68,25,7],sapphireequitylongshort:[72,17,12],summitequitylongshort:[49,20,31],wsifequitylongshort:[26,26,48],apexequityextop100longshort:[3,44,15],dynasifequityextop100longshort:[19,13,57],wsifequityextop100longshort:[6,20,45]};
for(const k in S){const e=window.PLAT[k]||(window.PLAT[k]={d:'2026-11-30'});e.cap=S[k];e.cs=1}})();
// 16 Dec 2026: person's 30 Nov data sheet (used with their go-ahead): Platinum AUM and hybrid return profiles.
window.AUMME['Platinum Hybrid Long-Short Fund']=[421,'2026-11-30',''];
window.PROFX={arudhahybridlongshort:'Debt+',redhexhybridlongshort:'Debt+',infinityhybridlongshort:'Arbitrage+',altivahybridlongshort:'Arbitrage+',magnumhybridlongshort:'Arbitrage+',platinumhybridlongshort:'Arbitrage+',prismhybridlongshort:'Arbitrage+',apexhybridlongshort:'ESF+',isifhybridlongshort:'BAF+',titaniumhybridlongshort:'BAF+',qsifhybridlongshort:'BAF+'};
// 16 Dec 2026 recheck of net equity (Nov factsheets, notes in data-work/portfolio-nov2026.md):
// Altiva X: holdings list has no derivatives, TREPS 1.35 -> 98.65. Magnum X: stocks 8.74+9.68+65.34 = 83.76 of NAV.
// WSIF X: 100 - cash 22.73 - futures 2.66 - options 0.55 = 74.06. WSIF E: 100 - 21.58 - 0.94 - 0.55 = 76.93.
Object.assign(window.PLAT.altivaequityextop100longshort||(window.PLAT.altivaequityextop100longshort={}),{ne:98.65});
window.PLAT.magnumequityextop100longshort.ne=83.76;
window.PLAT.wsifequityextop100longshort.ne=74.06;
window.PLAT.wsifequitylongshort.ne=76.93;
