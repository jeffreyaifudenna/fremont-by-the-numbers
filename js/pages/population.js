/* Question page: "Population of Fremont, CA". A short answer first, then the figures behind it. */
FBN.page({
  key: 'population',
  nav: 'city',
  quick: true,
  kicker: 'Question',
  title: 'Population of Fremont, CA',
  sections: function (data, row) {
    const f = FBN.fmt, esc = FBN.esc;
    const dof = data('dof_population');
    const now = dof[dof.length - 1] || {}, prev = dof[dof.length - 2] || {};
    const cen = data('census_population');
    const c2020 = cen.find(r => r.year === 2020) || {};
    const est = cen[cen.length - 1] || {};
    const src = (lk, text) => lk ? '<a href="' + esc(lk.url) + '" target="_blank" rel="noopener">' + text + '<span class="sr-only"> (opens in a new tab)</span></a>' : text;
    const dofLink = FBN.linkFor('dof_population', null), cenLink = FBN.linkFor('census_population', null);
    const change = now.population && prev.population ? now.population - prev.population : null;
    const answer = '<div class="about-box"><p class="about-sub">About ' + esc(f(now.population, 'int')) + ' people.</p>' +
      '<p>That is the California Department of Finance estimate for ' + esc(now.label || '') +
      (change !== null ? ', ' + (change >= 0 ? 'up ' : 'down ') + esc(f(Math.abs(change), 'int')) + ' from a year earlier' : '') + ' (' + src(dofLink, 'DOF E-1 estimates') + ').</p>' +
      '<p>The 2020 Census counted <strong>' + esc(f(c2020.population, 'int')) + '</strong>. The Census Bureau’s own estimate for ' + esc(est.period || '') + ' is ' + esc(f(est.population, 'int')) +
      ' (' + src(cenLink, 'Census QuickFacts') + '); the two agencies use different methods, so their estimates differ.</p>' +
      '<p>Fremont is a city in Alameda County, in the East Bay, and is listed under Alameda County in the state’s ' + src(dofLink, 'E-1 population table') + '.</p>' +
      '<p><a href="city.html">See more city and population data for Fremont →</a></p></div>';
    return [
      { id: 'answer', title: 'Short answer', lead: answer },
      {
        title: 'The main figures',
        cards: [
          { ds: 'dof_population', id: now.date, key: 'date', label: 'Residents (CA Dept. of Finance estimate)', value: now.population, format: 'int', icon: 'users', color: 1, meta: (now.period || '') + ' · CA Dept. of Finance' },
          { ds: 'census_population', id: 2020, key: 'year', label: 'Residents (2020 Census count)', value: c2020.population, format: 'int', icon: 'users', color: 2, meta: (c2020.period || '') + ' · U.S. Census Bureau' },
          { ds: 'people_more', id: 'median_age', label: 'Median age', icon: 'users', color: 3 }
        ]
      },
      {
        title: 'Population over time',
        charts: [{
          ds: 'census_population', type: 'line', x: 'year', format: 'int',
          title: 'Population since 1960', sub: 'Decennial Census counts and the latest Census estimate', status: 'kind',
          series: [{ key: 'population', label: 'Residents', status: 'kind' }],
          source: 'Decennial Census via MTC and Census QuickFacts; the last point is a Census Bureau estimate.'
        }]
      }
    ];
  }
});
