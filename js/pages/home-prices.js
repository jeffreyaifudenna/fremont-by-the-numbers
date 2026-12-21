/* Question page: "Home prices in Fremont, CA". A short answer first, then the figures behind it. */
FBN.page({
  key: 'home-prices',
  nav: 'rent',
  quick: true,
  kicker: 'Question',
  title: 'Home prices in Fremont, CA',
  uses: ['zillow_history'],
  sections: function (data, row) {
    const f = FBN.fmt, esc = FBN.esc;
    const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const zhvi = row('zillow_market', 'zhvi') || {};
    const red = row('redfin_market', 'Fremont', 'geo') || {};
    const acs = row('census_profile', 'med_value') || {};
    const zMonth = String(zhvi.as_of || '').replace(/ \d+,/, '');
    const src = (lk, text) => lk ? '<a href="' + esc(lk.url) + '" target="_blank" rel="noopener">' + text + '<span class="sr-only"> (opens in a new tab)</span></a>' : text;
    const dir = (p, what) => p === undefined || p === null ? '' : ', ' + (p >= 0 ? 'up ' : 'down ') + Math.abs(p) + '% from a year earlier' + (what || '');
    const answer = '<div class="about-box"><p class="about-sub">About ' + esc(f(zhvi.value, 'usd')) + ' for a typical home.</p>' +
      '<p>That is Zillow’s typical home value for Fremont in ' + esc(zMonth) + dir(zhvi.yoy_pct) + ' (' + src(FBN.rowLink('zillow_market', 'zhvi'), 'Zillow Home Value Index') + ').</p>' +
      '<p>Homes that actually sold in ' + esc(red.period || '') + ' had a median price of <strong>' + esc(f(red.median_sale_price, 'usd')) + '</strong>' + dir(red.yoy_price_pct) + ', or ' + esc(f(red.median_ppsf, 'usd')) + ' per square foot (' + src(FBN.rowLink('redfin_market', 'Fremont', 'geo'), 'Redfin') + '). ' +
      esc(f(red.above_list_pct, 'pct')) + ' sold above the asking price.</p>' +
      '<p>Owners themselves put the median value at ' + esc(f(acs.value, 'usd')) + ' in the ' + esc(acs.period || '') + ' Census survey (' + src(FBN.rowLink('census_profile', 'med_value'), 'Census QuickFacts') + ').</p>' +
      '<p><a href="rent.html">See all rent and housing data for Fremont →</a></p></div>';
    return [
      { id: 'answer', title: 'Short answer', lead: answer },
      {
        title: 'The main figures',
        cards: [
          { ds: 'zillow_market', id: 'zhvi', label: 'Typical home value (Zillow ZHVI)', icon: 'home', color: 1, deltaKey: 'yoy_pct' },
          { ds: 'redfin_market', id: 'Fremont', key: 'geo', label: 'Median sale price (Redfin)', value: red.median_sale_price, format: 'usd', icon: 'home', color: 2, meta: (red.period || '') + ' · Redfin' },
          { ds: 'census_profile', id: 'med_value', label: 'Median home value, owners’ estimate (Census ACS)', icon: 'home', color: 3 }
        ]
      },
      {
        title: 'Prices by ZIP code',
        tables: [{
          ds: 'redfin_market', title: 'Median sale price by ZIP code', sub: 'Homes sold in the month shown', phoneCards: true,
          filter: r => r.level === 'ZIP',
          columns: [{ key: r => '<a href="zip-' + r.geo + '.html">' + r.geo + '</a>', label: 'ZIP', html: true, num: false }, { key: 'period', label: 'Month' }, { key: 'median_sale_price', label: 'Median sale price', format: 'usd' }, { key: 'yoy_price_pct', label: 'Change in a year', format: 'pct1' }, { key: 'median_ppsf', label: 'Per sq ft', format: 'usd' }, { key: 'homes_sold', label: 'Homes sold', format: 'int' }],
          source: 'Redfin ZIP code housing market pages. A single month of sales is a small sample, so ZIP figures swing more than the city figure.'
        }]
      },
      {
        title: 'How home values have moved',
        charts: [{
          ds: 'zillow_history', type: 'line', x: r => MON[+r.month.slice(5, 7) - 1] + ' ' + r.month.slice(0, 4), format: 'usd', zero: false,
          title: 'Typical home value since 2015', sub: 'Zillow Home Value Index, monthly',
          series: [{ key: 'zhvi', label: 'Typical home value', color: 1 }],
          source: 'Zillow Research, ZHVI (mid-tier, smoothed, seasonally adjusted), city of Fremont.'
        }]
      }
    ];
  }
});
