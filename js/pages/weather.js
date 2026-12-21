/* Question page: "Weather in Fremont, CA by month". A short answer first, then the figures behind it. */
FBN.page({
  key: 'weather',
  nav: 'parks',
  quick: true,
  kicker: 'Question',
  title: 'Weather in Fremont, CA by month',
  sections: function (data, row) {
    const f = FBN.fmt, esc = FBN.esc;
    const m = data('climate_normals').slice().sort((a, b) => a.order - b.order);
    const hot = m.reduce((a, r) => (a && a.high_f >= r.high_f ? a : r), null) || {};
    const cold = m.reduce((a, r) => (a && a.low_f <= r.low_f ? a : r), null) || {};
    const wet = m.reduce((a, r) => (a && a.precip_in >= r.precip_in ? a : r), null) || {};
    const rain = m.length === 12 ? Math.round(100 * m.reduce((s, r) => s + r.precip_in, 0)) / 100 : null;
    const winter = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'];
    const winterRain = m.length === 12 ? m.filter(r => winter.includes(r.month)).reduce((s, r) => s + r.precip_in, 0) : null;
    const share = rain && winterRain != null ? Math.round(100 * winterRain / rain) : null;
    const FULL = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May', Jun: 'June', Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December' };
    const mon = r => FULL[r.month] || r.month || '';
    const lk = FBN.linkFor('climate_normals', null);
    const src = (l, text) => l ? '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + text + '<span class="sr-only"> (opens in a new tab)</span></a>' : text;
    const answer = '<div class="about-box"><p class="about-sub">Mild all year: highs from ' + esc(f(m.reduce((a, r) => Math.min(a, r.high_f), Infinity), 'dec1')) + '°F to ' + esc(f(hot.high_f, 'dec1')) + '°F.</p>' +
      '<p>The warmest month is ' + esc(mon(hot)) + ', with a typical daily high of ' + esc(f(hot.high_f, 'dec1')) + '°F. The coldest nights come in ' + esc(mon(cold)) + ', with a typical low of ' + esc(f(cold.low_f, 'dec1')) + '°F (' + src(lk, 'NOAA 1991–2020 climate normals') + ').</p>' +
      (rain != null ? '<p>About ' + esc(f(rain, 'dec1')) + ' inches of rain fall in a typical year, ' + esc(String(share)) + '% of it from November through April. ' + esc(mon(wet)) + ' is the wettest month, with ' + esc(f(wet.precip_in, 'dec2')) + ' inches.</p>' : '') +
      '<p><a href="parks.html">See parks, trails and outdoor data for Fremont →</a></p></div>';
    return [
      { id: 'answer', title: 'Short answer', lead: answer },
      {
        title: 'Month by month',
        tables: [{
          ds: 'climate_normals', title: 'Typical weather by month', sub: 'Averages for 1991–2020', phone: [0, 1, 2, 3],
          sort: (a, b) => a.order - b.order,
          columns: [{ key: 'month', label: 'Month' }, { key: 'high_f', label: 'Daily high (°F)', format: 'dec1' }, { key: 'low_f', label: 'Daily low (°F)', format: 'dec1' }, { key: 'precip_in', label: 'Rain (inches)', format: 'dec2' }],
          source: 'NOAA 1991–2020 climate normals, Fremont station.'
        }],
        charts: [{
          ds: 'climate_normals', type: 'line', x: 'month', format: 'int', zero: false,
          title: 'Typical daily high and low temperature (°F)',
          series: [{ key: 'high_f', label: 'Daily high', color: 2 }, { key: 'low_f', label: 'Daily low', color: 1 }],
          source: 'NOAA 1991–2020 climate normals, Fremont station.'
        }, {
          ds: 'climate_normals', type: 'bar', x: 'month', format: 'dec1',
          title: 'Rain by month (inches)',
          series: [{ key: 'precip_in', label: 'Precipitation, inches', color: 1 }],
          source: 'NOAA 1991–2020 climate normals, Fremont station.'
        }]
      }
    ];
  }
});
