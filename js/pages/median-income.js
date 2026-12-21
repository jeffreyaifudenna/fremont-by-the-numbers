/* Question page: "Median household income in Fremont, CA". A short answer first, then the figures behind it. */
FBN.page({
  key: 'median-income',
  nav: 'jobs',
  quick: true,
  kicker: 'Question',
  title: 'Median household income in Fremont, CA',
  sections: function (data, row) {
    const f = FBN.fmt, esc = FBN.esc;
    const mhi = row('census_profile', 'mhi') || {};
    const pci = row('census_profile', 'pci') || {};
    const rich = row('people_more', 'inc_200k') || {};
    const pov = row('census_profile', 'poverty') || {};
    const src = (lk, text) => lk ? '<a href="' + esc(lk.url) + '" target="_blank" rel="noopener">' + text + '<span class="sr-only"> (opens in a new tab)</span></a>' : text;
    const answer = '<div class="about-box"><p class="about-sub">About ' + esc(f(mhi.value, 'usd')) + ' a year.</p>' +
      '<p>That is the median household income in Fremont in the Census Bureau’s ' + esc(mhi.period || '') + ' American Community Survey (' + src(FBN.rowLink('census_profile', 'mhi'), 'Census QuickFacts') + '): half of Fremont households earn more, half earn less.</p>' +
      '<p>Income per person is lower, ' + esc(f(pci.value, 'usd')) + ', because it spreads income across everyone in the home, children included. ' +
      esc(f(rich.value, 'pct')) + ' of households earn $200,000 or more, and ' + esc(f(pov.value, 'pct')) + ' of residents live below the federal poverty line.</p>' +
      '<p><a href="jobs.html">See all jobs and income data for Fremont →</a></p></div>';
    return [
      { id: 'answer', title: 'Short answer', lead: answer },
      {
        title: 'The main figures',
        cards: [
          { ds: 'census_profile', id: 'mhi', label: 'Median household income', icon: 'trend', color: 1 },
          { ds: 'census_profile', id: 'pci', label: 'Income per person', icon: 'users', color: 2 },
          { ds: 'people_more', id: 'inc_200k', label: 'Households earning $200,000 or more', icon: 'trend', color: 3 },
          { ds: 'census_profile', id: 'poverty', label: 'Residents below the poverty line', icon: 'users', color: 4 }
        ]
      },
      {
        title: 'Earnings of full-time workers',
        cards: [
          { ds: 'jobs_more', id: 'fremont_median_earnings_men', label: 'Median earnings, men working full time', icon: 'trend', color: 1 },
          { ds: 'jobs_more', id: 'fremont_median_earnings_women', label: 'Median earnings, women working full time', icon: 'trend', color: 2 }
        ],
        notes: ['Household income adds up everyone in the home; earnings are one worker’s pay. Both are Census survey estimates with a margin of error; the earnings figures are as published by Data USA.']
      }
    ];
  }
});
