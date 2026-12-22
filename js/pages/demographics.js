/* Question page: "Demographics of Fremont, CA". A short answer first, then the figures behind it. */
FBN.page({
  key: 'demographics',
  nav: 'city',
  quick: true,
  kicker: 'Question',
  title: 'Demographics of Fremont, CA',
  sections: function (data, row) {
    const f = FBN.fmt, esc = FBN.esc;
    const c = id => row('census_profile', id) || {};
    const age = row('people_more', 'median_age') || {};
    const groups = data('asian_groups').filter(r => !/^Other/.test(r.group)).sort((a, b) => b.share_pct - a.share_pct);
    const g1 = groups[0] || {}, g2 = groups[1] || {};
    const src = (lk, text) => lk ? '<a href="' + esc(lk.url) + '" target="_blank" rel="noopener">' + text + '<span class="sr-only"> (opens in a new tab)</span></a>' : text;
    const answer = '<div class="about-box"><p class="about-sub">' + esc(f(c('r_asian').value, 'pct')) + ' of residents are Asian, ' + esc(f(c('r_white').value, 'pct')) + ' White and ' + esc(f(c('r_hisp').value, 'pct')) + ' Hispanic or Latino.</p>' +
      '<p>Those are Census Bureau estimates for ' + esc(String(c('r_asian').period || '').replace(/ \(.*/, '')) + ' (' + src(FBN.rowLink('census_profile', 'r_asian'), 'Census QuickFacts') + '). Hispanic or Latino residents can be of any race, so the groups add up to more than 100%.</p>' +
      '<p>The largest Asian communities are ' + esc(g1.group || '') + ' (' + esc(f(g1.share_pct, 'pct')) + ' of all residents) and ' + esc(g2.group || '') + ' (' + esc(f(g2.share_pct, 'pct')) + '), in the 2020–2024 ' + src(FBN.linkFor('asian_groups', null), 'American Community Survey') + '.</p>' +
      '<p>The median age is ' + esc(f(age.value, 'dec1')) + ', and ' + esc(f(c('foreign_born').value, 'pct')) + ' of residents were born outside the U.S.</p>' +
      '<p><a href="languages.html">See the languages Fremont speaks →</a></p></div>';
    return [
      { id: 'answer', title: 'Short answer', lead: answer },
      {
        title: 'The main figures',
        cards: [
          { ds: 'people_more', id: 'median_age', label: 'Median age', icon: 'users', color: 1 },
          { ds: 'census_profile', id: 'age_u18', label: 'Residents under 18', icon: 'users', color: 2 },
          { ds: 'census_profile', id: 'age_65', label: 'Residents 65 and over', icon: 'users', color: 3 },
          { ds: 'census_profile', id: 'foreign_born', label: 'Born outside the U.S.', icon: 'globe', color: 4 },
          { ds: 'census_profile', id: 'ba_plus', label: 'Adults with a bachelor’s degree or higher', icon: 'award', color: 5 },
          { ds: 'people_more', id: 'hh_kids', label: 'Households with children', icon: 'home', color: 1 }
        ]
      },
      {
        title: 'Race and ethnicity',
        tables: [{
          ds: 'census_profile', title: 'Race and ethnicity', sub: 'Share of residents', filter: r => r.group === 'Race and ethnicity', sort: 'value',
          columns: [{ key: 'measure', label: 'Group' }, { key: 'value', label: 'Share', format: 'pct' }],
          source: 'Census QuickFacts, ' + String(c('r_asian').period || '') + '. Groups are “alone” except Hispanic or Latino, which can be any race.'
        }, {
          ds: 'asian_groups', title: 'Asian communities', sub: 'Share of all Fremont residents, 2020–2024', sort: 'share_pct',
          columns: [{ key: 'group', label: 'Group' }, { key: 'share_pct', label: 'Share', format: 'pct' }],
          source: 'Census ACS table DP05 (alone).'
        }]
      },
      {
        title: 'By ZIP code',
        tables: [{
          ds: 'zip_profile', title: 'Residents by ZIP code', sub: 'Select a ZIP code to open its page', phoneCards: true,
          columns: [
            { key: r => r.id === 'Fremont' ? 'All of Fremont' : '<a href="zip-' + r.id + '.html">' + r.id + '</a>', label: 'ZIP', html: true, num: false },
            { key: 'population', label: 'Residents', format: 'int' }, { key: 'median_age', label: 'Median age', format: 'dec1' },
            { key: 'foreign_born', label: 'Born outside the U.S.', format: 'pct1' }, { key: 'ba_plus', label: 'Bachelor’s degree or higher', format: 'pct1' }],
          source: 'Census Bureau, American Community Survey 5-year estimates, 2020–2024. Census ZIP areas closely follow but do not exactly match postal ZIP codes.'
        }]
      }
    ];
  }
});
