/* Question page: "Crime rate in Fremont, CA". A short answer first, then the figures behind it.
   Uses the last full year in the state file, and the FBI's monthly rates summed over that same year for the state and national comparison. */
FBN.page({
  key: 'crime-rate',
  nav: 'safety',
  quick: true,
  kicker: 'Question',
  title: 'Crime rate in Fremont, CA',
  uses: ['dof_population', 'crime_fbi_monthly'],
  sections: function (data, row) {
    const f = FBN.fmt, esc = FBN.esc;
    const full = data('crime_oj').filter(r => r.city === 'Fremont' && r.status === 'Full year');
    const c = full[full.length - 1] || {};
    const prev = full.find(r => r.year === c.year - 1) || {};
    const popRow = row('dof_population', (c.year + 1) + '-01-01', 'date') || {};
    const per1k = n => popRow.population && n != null ? Math.round(10 * 1000 * n / popRow.population) / 10 : null;
    // FBI monthly rates are per 100,000 residents for that month; twelve of them add up to a yearly rate.
    const months = data('crime_fbi_monthly').filter(r => String(r.month).slice(0, 4) === String(c.year));
    const keys = ['violent_rate', 'violent_rate_ca', 'violent_rate_us', 'property_rate', 'property_rate_ca', 'property_rate_us'];
    const fbi = {};
    if (months.length === 12 && months.every(r => keys.every(k => r[k] != null))) keys.forEach(k => { fbi[k] = Math.round(10 * months.reduce((s, r) => s + r[k], 0)) / 10; });
    const src = (lk, text) => lk ? '<a href="' + esc(lk.url) + '" target="_blank" rel="noopener">' + text + '<span class="sr-only"> (opens in a new tab)</span></a>' : text;
    const vs = (a, b) => a == null || b == null ? '' : a < b ? 'below' : 'above';
    const change = (a, b, what) => a == null || b == null ? '' : ' ' + what + ' ' + (a <= b ? 'fell' : 'rose') + ' from ' + f(b, 'int') + ' the year before.';
    const fbiLink = FBN.linkFor('crime_fbi_monthly', null);
    const answer = '<div class="about-box"><p class="about-sub">' + esc(f(per1k(c.violent), 'dec1')) + ' violent and ' + esc(f(per1k(c.property), 'dec1')) + ' property crimes per 1,000 residents in ' + esc(String(c.year || '')) + '.</p>' +
      '<p>Fremont police reported ' + esc(f(c.violent, 'int')) + ' violent crimes and ' + esc(f(c.property, 'int')) + ' property crimes that year (' + src(FBN.linkFor('crime_oj', null), 'California DOJ OpenJustice') + '), against ' + esc(f(popRow.population, 'int')) + ' residents.' +
      esc(change(c.violent, prev.violent, 'Violent crime')) + esc(change(c.property, prev.property, 'Property crime')) + '</p>' +
      (fbi.violent_rate != null ? '<p>Using the FBI’s figures for the same year, Fremont’s violent crime rate was ' + esc(f(fbi.violent_rate, 'dec1')) + ' per 100,000 residents, ' + vs(fbi.violent_rate, fbi.violent_rate_ca) + ' California (' + esc(f(fbi.violent_rate_ca, 'dec1')) + ') and ' + vs(fbi.violent_rate, fbi.violent_rate_us) + ' the U.S. (' + esc(f(fbi.violent_rate_us, 'dec1')) + '). ' +
        'Its property crime rate was ' + esc(f(fbi.property_rate, 'dec1')) + ', ' + vs(fbi.property_rate, fbi.property_rate_ca) + ' California (' + esc(f(fbi.property_rate_ca, 'dec1')) + ') and ' + vs(fbi.property_rate, fbi.property_rate_us) + ' the U.S. (' + esc(f(fbi.property_rate_us, 'dec1')) + ') (' + src(fbiLink, 'FBI Crime Data Explorer') + ').</p>' : '') +
      '<p>These are crimes reported to police. Not every crime is reported, and the counts don’t say where in the city they happened.</p>' +
      '<p><a href="safety.html">See all crime and safety data for Fremont →</a></p></div>';
    const cmp = fbi.violent_rate == null ? [] : [{
      id: 'compare',
      title: 'How Fremont compares',
      sub: 'Crimes per 100,000 residents in ' + c.year + ', from the FBI’s monthly figures added up for the year.',
      html: '<div class="cmp-panel">' + FBN.compareHtml([
        { title: 'Violent crime rate', fremont: { ds: 'crime_fbi_monthly', value: fbi.violent_rate }, others: [{ label: 'California', value: fbi.violent_rate_ca }, { label: 'United States', value: fbi.violent_rate_us }], format: 'dec1', min: 0, max: Math.ceil(Math.max(fbi.violent_rate, fbi.violent_rate_ca, fbi.violent_rate_us) / 100) * 100, period: String(c.year) },
        { title: 'Property crime rate', fremont: { ds: 'crime_fbi_monthly', value: fbi.property_rate }, others: [{ label: 'California', value: fbi.property_rate_ca }, { label: 'United States', value: fbi.property_rate_us }], format: 'dec1', min: 0, max: Math.ceil(Math.max(fbi.property_rate, fbi.property_rate_ca, fbi.property_rate_us) / 500) * 500, period: String(c.year) }
      ]) + '</div>'
    }];
    return [
      { id: 'answer', title: 'Short answer', lead: answer },
      {
        title: 'The main figures',
        cards: [
          { ds: 'crime_oj', label: 'Violent crimes per 1,000 residents', value: per1k(c.violent), format: 'dec1', icon: 'users', color: 1, meta: c.year + ' · CA DOJ crimes ÷ Dept. of Finance population' },
          { ds: 'crime_oj', label: 'Property crimes per 1,000 residents', value: per1k(c.property), format: 'dec1', icon: 'home', color: 2, meta: c.year + ' · CA DOJ crimes ÷ Dept. of Finance population' },
          { ds: 'crime_oj', label: 'Violent crimes reported', value: c.violent, format: 'int', icon: 'shield', color: 3, meta: c.year + ' · California DOJ' },
          { ds: 'crime_oj', label: 'Property crimes reported', value: c.property, format: 'int', icon: 'shield', color: 4, meta: c.year + ' · California DOJ' }
        ]
      }
    ].concat(cmp, [{
      title: 'Crime over time',
      charts: [{
        ds: 'crime_oj', type: 'bar', x: 'year', format: 'int',
        filter: r => r.city === 'Fremont' && r.status === 'Full year',
        title: 'Violent crimes by year', sub: 'Reported by Fremont police; full years only',
        series: [{ key: 'violent', label: 'Violent crimes', color: 1 }],
        source: 'California DOJ OpenJustice, Crimes and Clearances.'
      }, {
        ds: 'crime_oj', type: 'bar', x: 'year', format: 'int',
        filter: r => r.city === 'Fremont' && r.status === 'Full year',
        title: 'Property crimes by year', sub: 'Reported by Fremont police; full years only',
        series: [{ key: 'property', label: 'Property crimes', color: 2 }],
        source: 'California DOJ OpenJustice, Crimes and Clearances. Larceny (theft) makes up most property crime.'
      }]
    }]);
  }
});
