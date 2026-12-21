/* One page per Fremont ZIP code. The script tag names it: data-zip="94539". tools/build_ai_files.js makes one page per
   ZIP row of data/zip_profile.json, at zip-<zip>.html. */
(function () {
  const zip = (document.currentScript && document.currentScript.getAttribute('data-zip')) || '';
  FBN.page({
    key: 'zip-' + zip,
    nav: 'city',
    kicker: 'Fremont ZIP code',
    title: 'ZIP code ' + zip + ', Fremont, CA',
    quick: true,
    uses: ['zip_profile', 'school_list', 'redfin_market', 'ev_zip'],
    sections: function (data, row) {
      const f = FBN.fmt, esc = FBN.esc;
      const all = data('zip_profile'), z = row('zip_profile', zip) || {}, city = row('zip_profile', 'Fremont') || {};
      const zips = all.filter(r => r.id !== 'Fremont');
      const red = row('redfin_market', zip, 'geo') || {};
      const evs = data('ev_zip').filter(r => r.zip === zip), ev = evs[evs.length - 1] || {};
      const evShare = ev.light_total ? 100 * (ev.bev + ev.phev + ev.fcev) / ev.light_total : null;
      const schools = data('school_list').filter(r => r.zip === zip);
      const places = (z.districts || []).map(d => d.name);
      const capped = (r, k) => (r.capped || []).includes(k);
      const usd = (r, k) => f(r[k], capped(r, k) ? 'usd_plus' : 'usd');
      const year = String(z.period || '').slice(-4);
      const census = t => 'https://data.census.gov/table/ACSDP5Y' + year + '.' + t + '?g=860XX00US' + zip;
      const a = (url, text) => '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + text + '<span class="sr-only"> (opens in a new tab)</span></a>';
      const rank = k => zips.filter(r => r[k] > z[k]).length + 1;
      const place = ['highest', 'second highest', 'third highest', 'lowest'][rank('mhi') - 1];
      const gap = z.mhi - city.mhi;
      const answer = '<div class="about-box"><p class="about-sub">' + esc(f(z.population, 'int')) + ' people, with a median household income of ' + esc(usd(z, 'mhi')) + '.</p>' +
        (places.length ? '<p>' + esc(zip) + ' includes the ' + (z.districts || []).map(d => a(d.url, esc(d.name))).join(' and ') + ' district' + (places.length > 1 ? 's' : '') + ' of Fremont.</p>' : '') +
        '<p>Its median household income is the ' + place + ' of Fremont’s four ZIP codes and ' + esc(f(Math.abs(gap), 'usd')) + (gap >= 0 ? ' above' : ' below') + ' the citywide median of ' + esc(usd(city, 'mhi')) + '. ' +
        'The median home value is ' + esc(usd(z, 'med_value')) + ' and the median rent, with utilities, is ' + esc(usd(z, 'med_rent')) + ' a month. ' + esc(f(z.owner_rate, 'pct1')) + ' of homes are owner-occupied (' + a(census('DP03'), 'Census ACS, ' + esc(z.period || '')) + ').</p>' +
        '<p><a href="city.html">See all City of Fremont data →</a></p></div>';
      const card = (label, value, format, icon, color, table) => ({ ds: 'zip_profile', id: zip, label, value, format, icon, color, meta: (z.period || '') + ' · Census ACS', url: census(table), urlName: 'Census ACS, ZIP ' + zip });
      const cards = [
        card('Residents', z.population, 'int', 'users', 1, 'DP05'),
        card('Median household income', z.mhi, capped(z, 'mhi') ? 'usd_plus' : 'usd', 'trend', 2, 'DP03'),
        card('Median home value, owners’ estimate', z.med_value, capped(z, 'med_value') ? 'usd_plus' : 'usd', 'home', 3, 'DP04'),
        card('Median rent, with utilities', z.med_rent, capped(z, 'med_rent') ? 'usd_plus' : 'usd', 'key', 4, 'DP04'),
        card('Median age', z.median_age, 'dec1', 'users', 5, 'DP05'),
        card('Adults with a bachelor’s degree or higher', z.ba_plus, 'pct1', 'school', 1, 'DP02'),
        card('Born outside the U.S.', z.foreign_born, 'pct1', 'globe', 2, 'DP02'),
        card('Residents below the poverty line', z.poverty, 'pct1', 'users', 3, 'DP03')
      ];
      if (red.median_sale_price) cards.push({ ds: 'redfin_market', id: zip, key: 'geo', label: 'Median sale price', value: red.median_sale_price, format: 'usd', icon: 'home', color: 4, meta: red.period + ' · Redfin' });
      if (evShare !== null) cards.push({ ds: 'ev_zip', id: zip, key: 'zip', label: 'Zero-emission share of cars and light trucks', value: evShare, format: 'pct1', icon: 'chart', color: 5, meta: ev.as_of + ' · California DMV' });
      const cmp = (title, k, format) => { const v = all.map(r => r[k]), lo = Math.min(...v), hi = Math.max(...v), pad = (hi - lo) * 0.15; return { title, name: zip, fremont: { ds: 'zip_profile', id: zip, value: z[k] }, others: [{ label: 'Fremont', value: city[k] }], format, min: lo - pad, max: hi + pad, period: z.period }; };
      const out = [
        { id: 'answer', title: 'Short answer', lead: answer },
        { title: 'The main figures', cards },
        {
          id: 'compare', title: 'How ' + zip + ' compares with Fremont', sub: 'Each bar runs from about the lowest to the highest of Fremont’s ZIP codes, not from zero.',
          html: '<div class="cmp-panel">' + FBN.compareHtml([cmp('Median household income', 'mhi', 'usd'), cmp('Median home value', 'med_value', 'usd'), cmp('Median rent', 'med_rent', 'usd'), cmp('Homes that are owner-occupied', 'owner_rate', 'pct1')]) + '</div>'
        },
        {
          title: 'Fremont’s four ZIP codes side by side',
          tables: [{
            ds: 'zip_profile', title: 'Every ZIP code compared', sub: 'Select a ZIP code to open its page', phoneCards: true,
            columns: [
              { key: r => r.id === 'Fremont' ? 'All of Fremont' : r.id === zip ? '<b>' + zip + ' (this page)</b>' : '<a href="zip-' + r.id + '.html">' + r.id + '</a>', label: 'ZIP', html: true, num: false },
              { key: r => (r.districts || []).map(d => d.name).join(', ') || '—', label: 'Districts' },
              { key: 'population', label: 'Residents', format: 'int' }, { key: r => usd(r, 'mhi'), label: 'Household income' }, { key: r => usd(r, 'med_value'), label: 'Home value' },
              { key: r => usd(r, 'med_rent'), label: 'Rent' }, { key: 'owner_rate', label: 'Owner-occupied', format: 'pct1' }, { key: 'median_age', label: 'Median age', format: 'dec1' }],
            source: 'Census Bureau, American Community Survey 5-year estimates, ' + esc(z.period || '') + '. The Census draws ZIP areas from census blocks, so they closely follow but do not exactly match postal ZIP codes. Districts are the named places the U.S. Geological Survey locates inside each ZIP area.'
          }]
        }
      ];
      if (schools.length) out.push({
        title: 'Public schools in ' + zip,
        tables: [{
          ds: 'school_list', title: 'Fremont Unified schools with a ' + zip + ' address', sub: 'Select a school to open its page. Attendance areas do not follow ZIP codes', phoneCards: true,
          filter: r => r.zip === zip,
          columns: [{ key: r => FBN.schoolLink(r), label: 'School', html: true, num: false }, { key: 'address', label: 'Address' }, { key: 'grades', label: 'Grades' }, { key: 'enrollment', label: 'Students', format: 'int' }, { key: 'ela', label: 'English', format: 'pct1' }, { key: 'math', label: 'Math', format: 'pct1' }],
          source: 'California Department of Education school sites file, 2025–26 (addresses); CAASPP 2025–26 (share meeting the state standard).'
        }]
      });
      return out;
    }
  });
})();
