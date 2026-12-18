/* One page per Fremont Unified school. The page's script tag names the school: data-school="<full_name in school_list>".
   tools/build_ai_files.js makes one page per row of data/school_list.json, at <slug of full_name>.html. */
(function () {
  const me = document.currentScript;
  const pick = (me && me.getAttribute('data-school')) || '';
  const slug = n => String(n).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  FBN.page({
    key: 'school',
    kicker: 'Fremont Unified school',
    title: pick,
    uses: ['schools', 'high_schools'],
    sections: function (data, row) {
      const f = FBN.fmt, esc = FBN.esc;
      const all = data('school_list');
      const s = all.find(r => r.full_name === pick) || {};
      const hs = s.level === 'High' ? (data('high_schools').find(r => r.kind === 'School' && r.school === s.school) || null) : null;
      const d = {}; data('schools').forEach(r => { d[r.id] = r.value; });
      const lvl = String(s.level || '').toLowerCase();
      const peers = all.filter(r => r.level === s.level);
      const tested = peers.filter(r => r.ela != null);
      const rankIn = k => s[k] == null ? null : tested.filter(r => r[k] != null && r[k] > s[k]).length + 1;
      const chg = (a, b) => a == null || b == null ? '' : (a >= b ? 'up from ' : 'down from ') + f(b, 'pct1');
      // U.S. News gives a number, or a range for schools it doesn't rank exactly ("4440-5920")
      const usn = s.usn_state == null ? null : /^\d+$/.test(String(s.usn_state)) ? '#' + f(Number(s.usn_state), 'int') : '#' + String(s.usn_state).split('-').map(n => f(Number(n), 'int')).join('–');
      const cde = s.cds ? { url: 'https://www.cde.ca.gov/sdprofile/details.aspx?cds=' + s.cds } : null;
      const src = (lk, text) => lk ? '<a href="' + esc(lk.url) + '" target="_blank" rel="noopener">' + text + '<span class="sr-only"> (opens in a new tab)</span></a>' : text;
      const hasTests = s.ela != null && s.math != null;
      const lead = hasTests
        ? esc(f(s.ela, 'pct1')) + ' of students meet the English standard and ' + esc(f(s.math, 'pct1')) + ' the math standard.'
        : esc(s.full_name || '') + ' has ' + esc(f(s.enrollment, 'int')) + ' students.';
      const tests = hasTests
        ? 'On the 2025–26 state tests, English was ' + esc(chg(s.ela, s.ela_prior)) + ' a year earlier and math ' + esc(chg(s.math, s.math_prior)) + '. ' +
          'That puts it #' + esc(String(rankIn('ela'))) + ' in English and #' + esc(String(rankIn('math'))) + ' in math among the district’s ' + esc(String(tested.length)) + ' ' + esc(lvl) + ' schools with results.'
        : 'No 2025–26 state test results are published for this school' + (/K-2$/.test(s.grades || '') ? ': the state tests start in grade 3.' : '.');
      const answer = '<div class="about-box"><p class="about-sub">' + lead + '</p>' +
        '<p>' + esc(s.full_name || '') + ' is a Fremont Unified ' + esc(lvl) + ' school (grades ' + esc(s.grades || '') + ') with ' + esc(f(s.enrollment, 'int')) + ' students in 2025–26. ' + tests + '</p>' +
        (hasTests ? '<p>Across the district, ' + esc(f(d.ela, 'pct1')) + ' meet the English standard and ' + esc(f(d.math, 'pct1')) + ' the math standard; statewide it is ' + esc(f(d.ela_state, 'pct1')) + ' and ' + esc(f(d.math_state, 'pct1')) + '.</p>' : '') +
        (hs ? '<p>U.S. News ranks it #' + esc(f(hs.usn_state, 'int')) + ' in California and #' + esc(f(hs.usn_national, 'int')) + ' in the nation; ' + esc(f(hs.grad_rate, 'pct')) + ' of students graduate and ' + esc(f(hs.ap_passed, 'pct')) + ' pass at least one AP exam. <a href="best-high-schools.html">Compare every Fremont high school →</a></p>' : '') +
        '<p>Official profile: ' + src(cde, 'California Department of Education') + (s.usn_url ? ' · ' + src({ url: s.usn_url }, 'U.S. News') : '') + '. Which school a student attends depends on their home address.</p>' +
        '<p><a href="schools.html">See all Fremont school data →</a></p></div>';
      const card = (label, value, format, icon, color, meta) => ({ ds: 'school_list', id: s.full_name, key: 'full_name', label, value, format, icon, color, meta });
      const cards = [
        card('Students', s.enrollment, 'int', 'users', 1, '2025–26 · grades ' + (s.grades || '')),
        hasTests ? card('Meet the English standard', s.ela, 'pct1', 'school', 2, '2025–26 CAASPP · prior year ' + f(s.ela_prior, 'pct1')) : null,
        hasTests ? card('Meet the math standard', s.math, 'pct1', 'school', 3, '2025–26 CAASPP · prior year ' + f(s.math_prior, 'pct1')) : null,
        card('Chronically absent', s.chronic_absent, 'pct1', 'users', 4, '2024–25 · missed 10% or more of school days'),
        card('Suspended at least once', s.suspension, 'pct1', 'users', 5, '2024–25'),
        card('Students from low-income families', s.low_income, 'pct1', 'users', 1, '2025–26'),
        usn ? card('California rank (U.S. News)', usn, 'text', 'star', 2, s.level === 'High' ? '2026–27 edition' : '2027 edition') : null
      ].filter(Boolean);
      if (hs) cards.push(
        { ds: 'high_schools', id: hs.school, key: 'school', label: 'Four-year graduation rate', value: hs.grad_rate, format: 'pct', icon: 'school', color: 3, meta: 'U.S. News 2026–27' },
        { ds: 'high_schools', id: hs.school, key: 'school', label: 'Passed at least one AP exam', value: hs.ap_passed, format: 'pct', icon: 'school', color: 4, meta: 'U.S. News 2026–27' });
      const out = [
        { id: 'answer', title: 'Short answer', lead: answer },
        { title: 'The main figures', cards }
      ];
      if (hasTests) out.push({
        id: 'compare',
        title: 'How it compares',
        sub: 'Share of students meeting the state standard, 2025–26.',
        html: '<div class="cmp-panel">' + FBN.compareHtml([
          { title: 'English', name: 'This school', fremont: { ds: 'school_list', value: s.ela }, others: [{ label: 'Fremont Unified', ds: 'schools', id: 'ela' }, { label: 'California', ds: 'schools', id: 'ela_state' }], format: 'pct1', min: 0, max: 100, period: '2025–26' },
          { title: 'Math', name: 'This school', fremont: { ds: 'school_list', value: s.math }, others: [{ label: 'Fremont Unified', ds: 'schools', id: 'math' }, { label: 'California', ds: 'schools', id: 'math_state' }], format: 'pct1', min: 0, max: 100, period: '2025–26' }
        ]) + '</div>'
      });
      out.push({
        title: 'Other Fremont ' + lvl + ' schools',
        tables: [{
          ds: 'school_list', title: 'Every ' + lvl + ' school in Fremont Unified', sub: 'Sorted by English results; select a name to open its page', phoneCards: true,
          filter: r => r.level === s.level, sort: (a, b) => (b.ela == null ? -1 : b.ela) - (a.ela == null ? -1 : a.ela),
          columns: [
            { key: r => r.full_name === pick ? '<b>' + esc(r.full_name) + ' (this school)</b>' : '<a href="' + slug(r.full_name) + '.html">' + esc(r.full_name) + '</a>', label: 'School', html: true, num: false },
            { key: 'enrollment', label: 'Students', format: 'int' }, { key: 'ela', label: 'English', format: 'pct1' }, { key: 'math', label: 'Math', format: 'pct1' }, { key: 'chronic_absent', label: 'Chronically absent', format: 'pct1' }],
          source: 'CAASPP 2025–26 results (share meeting standard); DataQuest 2025–26 enrollment; Ed-Data 2024–25 chronic absence.'
        }]
      });
      return out;
    }
  });
})();
