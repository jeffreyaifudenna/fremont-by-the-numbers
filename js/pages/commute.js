/* Question page: "Commuting in Fremont, CA". A short answer first, then the figures behind it. */
FBN.page({
  key: 'commute',
  nav: 'jobs',
  quick: true,
  kicker: 'Question',
  title: 'Commuting in Fremont, CA',
  sections: function (data, row) {
    const f = FBN.fmt, esc = FBN.esc;
    const time = row('census_profile', 'commute') || {};
    const mode = m => row('commute_modes', m, 'mode') || {};
    const b = data('bart_monthly'), bLast = b[b.length - 1] || {}, bFirst = b[0] || {};
    const src = (lk, text) => lk ? '<a href="' + esc(lk.url) + '" target="_blank" rel="noopener">' + text + '<span class="sr-only"> (opens in a new tab)</span></a>' : text;
    const answer = '<div class="about-box"><p class="about-sub">About ' + esc(f(time.value, 'int')) + ' minutes each way, on average.</p>' +
      '<p>That is the mean travel time to work for Fremont residents in ' + esc(time.period || '') + ' (' + src(FBN.rowLink('census_profile', 'commute'), 'Census QuickFacts') + ').</p>' +
      '<p>' + esc(f(mode('Drove alone').share_pct, 'pct')) + ' of workers drive alone, ' + esc(f(mode('Worked from home').share_pct, 'pct')) + ' work from home, ' + esc(f(mode('Carpooled').share_pct, 'pct')) + ' carpool and ' + esc(f(mode('Public transit').share_pct, 'pct')) + ' take public transit (' + src(FBN.linkFor('commute_modes', null), 'Census ACS, 2020–2024') + ').</p>' +
      '<p>Fremont’s two BART stations averaged ' + esc(f(bLast.fremont, 'int')) + ' (Fremont) and ' + esc(f(bLast.warm_springs, 'int')) + ' (Warm Springs / South Fremont) riders per weekday in ' + esc(bLast.label || '') + ' (' + src(FBN.linkFor('bart_monthly', null), 'BART, preliminary') + ').</p>' +
      '<p><a href="jobs.html">See all jobs and income data for Fremont →</a></p></div>';
    return [
      { id: 'answer', title: 'Short answer', lead: answer },
      {
        title: 'The main figures',
        cards: [
          { ds: 'census_profile', id: 'commute', label: 'Average commute, one way', icon: 'car', color: 1 },
          { ds: 'commute_modes', id: 'Worked from home', key: 'mode', label: 'Work from home', value: mode('Worked from home').share_pct, format: 'pct', icon: 'home', color: 2, meta: '2020–2024 · Census ACS' },
          { ds: 'commute_modes', id: 'Public transit', key: 'mode', label: 'Take public transit', value: mode('Public transit').share_pct, format: 'pct', icon: 'train', color: 3, meta: '2020–2024 · Census ACS' }
        ]
      },
      {
        title: 'How people get to work',
        charts: [{
          ds: 'commute_modes', type: 'hbar', x: 'mode', format: 'pct', sort: 'share_pct',
          title: 'How Fremont gets to work', sub: 'Workers 16 and over, 2020–2024',
          series: [{ key: 'share_pct', label: 'Share of workers' }],
          source: 'Census ACS table DP03.'
        }, {
          ds: 'bart_monthly', type: 'line', x: 'label', format: 'int',
          title: 'BART weekday riders, month by month', sub: 'Average weekday, ' + (bFirst.label || '') + ' to ' + (bLast.label || '') + ' (preliminary)',
          series: [{ key: 'fremont', label: 'Fremont', color: 1 }, { key: 'warm_springs', label: 'Warm Springs / South Fremont', color: 2 }],
          source: 'BART Monthly Ridership Snapshots, one per month. BART marks the figures preliminary and subject to restatement.'
        }]
      }
    ];
  }
});
