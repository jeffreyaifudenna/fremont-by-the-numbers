/* Question page: "Average rent in Fremont, CA". A short answer first, then the figures behind it. */
FBN.page({
  key: 'average-rent',
  nav: 'rent',
  quick: true,
  kicker: 'Question',
  title: 'Average rent in Fremont, CA',
  uses: ['zillow_history'],
  sections: function (data, row) {
    const f = FBN.fmt, esc = FBN.esc;
    const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const zori = row('zillow_market', 'zori') || {};
    const acs = row('census_profile', 'med_rent') || {};
    const two = row('rent_by_bedroom', '2 bedrooms', 'bedrooms') || {};
    const zMonth = String(zori.as_of || '').replace(/ \d+,/, '');  // 'Oct 31, 2026' -> 'Oct 2026'
    const src = (lk, text) => lk ? '<a href="' + esc(lk.url) + '" target="_blank" rel="noopener">' + text + '<span class="sr-only"> (opens in a new tab)</span></a>' : text;
    const yoy = zori.yoy_pct !== undefined && zori.yoy_pct !== null ? ', ' + (zori.yoy_pct >= 0 ? 'up ' : 'down ') + Math.abs(zori.yoy_pct) + '% from a year earlier' : '';
    const answer = '<div class="about-box"><p class="about-sub">About ' + esc(f(zori.value, 'usd')) + ' a month.</p>' +
      '<p>That is the typical asking rent for a Fremont home or apartment in ' + esc(zMonth) + yoy + ' (' + src(FBN.rowLink('zillow_market', 'zori'), 'Zillow Observed Rent Index') + ').</p>' +
      '<p>Renters who already live here pay less: the median gross rent, which includes utilities, was <strong>' + esc(f(acs.value, 'usd')) + '</strong> a month in the ' + esc(acs.period || '') + ' Census survey (' + src(FBN.rowLink('census_profile', 'med_rent'), 'Census ACS') + '). ' +
      'It covers every renter, including long-standing leases, so it runs below asking rents. A 2-bedroom had a median of ' + esc(f(two.acs_2020_2024, 'usd')) + '.</p>' +
      '<p><a href="rent.html">See all rent and housing data for Fremont →</a></p></div>';
    return [
      { id: 'answer', title: 'Short answer', lead: answer },
      {
        title: 'The two main figures',
        cards: [
          { ds: 'zillow_market', id: 'zori', label: 'Typical asking rent (Zillow ZORI)', icon: 'key', color: 1, deltaKey: 'yoy_pct', deltaGood: 'down' },
          { ds: 'census_profile', id: 'med_rent', label: 'Median gross rent, all renters (Census ACS)', icon: 'key', color: 1 }
        ],
        notes: ['Zillow’s figure is a modeled index of asking rents for the middle tier of rentals; the Census figure is a survey median across everyone who already rents here.']
      },
      {
        title: 'Rent by bedroom',
        charts: [{
          ds: 'rent_by_bedroom', type: 'bar', x: 'bedrooms', format: 'usd',
          title: 'Monthly rent by bedroom count', sub: 'Census median gross rent (2020–2024) vs HUD Fair Market Rent (FY 2026)',
          series: [{ key: 'acs_2020_2024', label: 'Census median, 2020–2024' }, { key: 'hud_fmr_fy2026', label: 'HUD fair market rent, FY 2026' }],
          links: [FBN.linkFor('rent_by_bedroom', null), { url: 'https://www.huduser.gov/portal/datasets/fmr/fmrs/FY2026_code/2026summary.odn?fmrtype=Final&selection_type=hmfa&cbsasub=METRO41860MM5775', name: 'HUD: FY 2026 Fair Market Rents' }],
          source: 'Census ACS table B25031 (Fremont city) and HUD FY 2026 Fair Market Rents, Oakland–Fremont HUD Metro FMR Area. Census medians for 3- and 4-bedroom homes are capped at $3,501 (“top-coded”), so the true figures are higher.'
        }]
      },
      {
        title: 'How asking rent has moved',
        charts: [{
          ds: 'zillow_history', type: 'line', x: r => MON[+r.month.slice(5, 7) - 1] + ' ' + r.month.slice(0, 4), format: 'usd', zero: false,
          title: 'Typical asking rent since 2015', sub: 'Zillow Observed Rent Index, monthly',
          series: [{ key: 'zori', label: 'Typical asking rent', color: 2 }],
          source: 'Zillow Research, ZORI (smoothed), city of Fremont.'
        }]
      }
    ];
  }
});
