/* Question page: "Best high schools in Fremont, CA". A short answer first, then the figures behind it. */
FBN.page({
  key: 'best-high-schools',
  nav: 'schools',
  quick: true,
  kicker: 'Question',
  title: 'Best high schools in Fremont, CA',
  uses: ['school_list'],
  sections: function (data, row) {
    const f = FBN.fmt, esc = FBN.esc;
    const hs = data('high_schools').filter(r => r.kind === 'School' && r.usn_state != null).sort((a, b) => a.usn_state - b.usn_state);
    const top = hs[0] || {}, second = hs[1] || {};
    const top50 = hs.filter(r => r.usn_state <= 50);
    const words = ['no', 'one', 'two', 'three', 'four', 'five'];
    const src = (url, text) => url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + text + '<span class="sr-only"> (opens in a new tab)</span></a>' : text;
    const name = r => esc(r.school || '') + ' High';
    const answer = '<div class="about-box"><p class="about-sub">' + name(top) + ', ranked #' + esc(f(top.usn_state, 'int')) + ' in California.</p>' +
      '<p>In the U.S. News Best High Schools 2026–27 ranking, ' + src(top.usn_url, name(top)) + ' is Fremont’s highest-ranked high school (#' + esc(f(top.usn_national, 'int')) + ' in the nation), followed by ' +
      src(second.usn_url, name(second)) + ' (#' + esc(f(second.usn_state, 'int')) + ' in California). ' +
      (words[top50.length] ? words[top50.length].charAt(0).toUpperCase() + words[top50.length].slice(1) : f(top50.length, 'int')) + ' of Fremont Unified’s ' + esc(words[hs.length] || f(hs.length, 'int')) + ' comprehensive high schools are in the state’s top 50.</p>' +
      '<p><a href="schools.html">See all school data for Fremont →</a></p></div>';
    return [
      { id: 'answer', title: 'Short answer', lead: answer },
      {
        title: 'Every Fremont Unified high school',
        tables: [{
          ds: 'high_schools', title: 'Rankings and results', sub: 'Sorted by California rank; lower is better', navy: true, phoneCards: true,
          filter: r => r.kind === 'School', sort: (a, b) => (a.usn_state || 1e9) - (b.usn_state || 1e9),
          columns: [
            { key: r => { const s = data('school_list').find(x => x.level === 'High' && x.school === r.school); return s ? FBN.schoolLink(s) : FBN.esc(r.school); }, label: 'School', html: true, num: false },
            { key: 'usn_state', label: 'California rank', format: 'rank' },
            { key: 'usn_national', label: 'U.S. rank', format: 'rank' },
            { key: 'enrollment', label: 'Students', format: 'int' },
            { key: 'grad_rate', label: 'Graduation', format: 'pct' },
            { key: 'ap_passed', label: 'Passed an AP exam', format: 'pct' },
            { key: 'ela_11', label: 'English, 11th grade', format: 'pct1' },
            { key: 'math_11', label: 'Math, 11th grade', format: 'pct1' }
          ],
          source: 'U.S. News &amp; World Report, Best High Schools 2026–27 (ranks, graduation, AP). Students are 2025–26 California Department of Education enrollment. English and math are the share of 11th graders meeting the state standard on the 2025–26 CAASPP tests.'
        }],
        charts: [{
          ds: 'high_schools', type: 'hbar', x: 'school', format: 'pct',
          title: '11th-grade test results by high school', sub: 'Share meeting the state standard, 2025–26',
          series: [{ key: 'ela_11', label: 'English', color: 1 }, { key: 'math_11', label: 'Math', color: 2 }],
          source: 'CAASPP Smarter Balanced results, grade 11, 2025–26. The last two rows are the district-wide and statewide figures for comparison.'
        }]
      }
    ];
  }
});
