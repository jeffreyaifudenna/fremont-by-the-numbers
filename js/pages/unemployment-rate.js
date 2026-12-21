/* Question page: "Unemployment rate in Fremont, CA". A short answer first, then the figures behind it. */
FBN.page({
  key: 'unemployment-rate',
  nav: 'jobs',
  quick: true,
  kicker: 'Question',
  title: 'Unemployment rate in Fremont, CA',
  sections: function (data, row) {
    const f = FBN.fmt, esc = FBN.esc;
    const um = data('unemployment_monthly').filter(r => r.fremont !== null && r.fremont !== undefined);
    const u = um[um.length - 1] || {};
    const yAgo = um.find(r => u.month && r.month === (+u.month.slice(0, 4) - 1) + u.month.slice(4)) || {};
    const src = (lk, text) => lk ? '<a href="' + esc(lk.url) + '" target="_blank" rel="noopener">' + text + '<span class="sr-only"> (opens in a new tab)</span></a>' : text;
    const prelim = u.status === 'Preliminary' ? ' (preliminary)' : '';
    const answer = '<div class="about-box"><p class="about-sub">' + esc(f(u.fremont, 'pct1')) + ' in ' + esc(u.label || '') + prelim + '.</p>' +
      '<p>That is ' + esc(f(u.fremont_unemployed, 'int')) + ' people out of work and looking, in a labor force of ' + esc(f(u.fremont_labor_force, 'int')) +
      ' (' + src(FBN.linkFor('unemployment_monthly', null), 'U.S. Bureau of Labor Statistics') + ').' +
      (yAgo.fremont != null ? ' A year earlier it was ' + esc(f(yAgo.fremont, 'pct1')) + '.' : '') + '</p>' +
      '<p>The same month, Alameda County was at ' + esc(f(u.alameda, 'pct1')) + ' and California at ' + esc(f(u.california, 'pct1')) + '. These rates are not seasonally adjusted, so compare a month with the same month a year earlier.</p>' +
      '<p><a href="jobs.html">See all jobs and income data for Fremont →</a></p></div>';
    return [
      { id: 'answer', title: 'Short answer', lead: answer },
      {
        id: 'compare',
        title: 'How Fremont compares',
        html: '<div class="cmp-panel">' + FBN.compareHtml([
          { title: 'Unemployment rate', fremont: { ds: 'unemployment_monthly', id: u.month, key: 'month', value: u.fremont }, others: [{ label: 'Alameda County', value: u.alameda }, { label: 'California', value: u.california }], format: 'pct1', min: 0, max: 6, period: (u.label || '') + prelim, note: 'not seasonally adjusted' }
        ]) + '</div>'
      },
      {
        title: 'Unemployment by month',
        charts: [{
          ds: 'unemployment_monthly', type: 'line', x: 'label', format: 'pct1',
          title: 'Unemployment rate since 2019', sub: 'Fremont, Alameda County and California, not seasonally adjusted. Hollow point: preliminary',
          series: [{ key: 'fremont', label: 'Fremont', status: 'status' }, { key: 'alameda', label: 'Alameda County', color: 3, status: 'status' }, { key: 'california', label: 'California', color: 4, dashed: true, status: 'status' }],
          links: [FBN.linkFor('unemployment_monthly', null), { url: 'https://data.bls.gov/timeseries/LAUCN060010000000003', name: 'BLS: Alameda County' }, { url: 'https://data.bls.gov/timeseries/LAUST060000000000003', name: 'BLS: California' }],
          source: 'U.S. Bureau of Labor Statistics, Local Area Unemployment Statistics. The gap is October 2025, which BLS never published because of the federal government shutdown.'
        }]
      }
    ];
  }
});
