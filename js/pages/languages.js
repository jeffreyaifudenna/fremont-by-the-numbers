/* Question page: "Languages spoken in Fremont, CA". A short answer first, then the figures behind it. */
FBN.page({
  key: 'languages',
  nav: 'city',
  quick: true,
  kicker: 'Question',
  title: 'Languages spoken in Fremont, CA',
  sections: function (data, row) {
    const f = FBN.fmt, esc = FBN.esc;
    const other = row('census_profile', 'other_lang') || {};
    const lang = name => data('languages').find(r => r.language.indexOf(name) === 0) || {};
    const en = lang('English'), zh = lang('Chinese'), indo = lang('Other Indo-European'), asian = lang('Other Asian'), es = lang('Spanish');
    const src = (lk, text) => lk ? '<a href="' + esc(lk.url) + '" target="_blank" rel="noopener">' + text + '<span class="sr-only"> (opens in a new tab)</span></a>' : text;
    const answer = '<div class="about-box"><p class="about-sub">' + esc(f(other.value, 'pct')) + ' of residents speak a language other than English at home.</p>' +
      '<p>Chinese, which includes Mandarin and Cantonese, is spoken at home by ' + esc(f(zh.share_pct, 'pct')) + ' of residents (' + esc(f(zh.people, 'int')) + ' people), and Spanish by ' + esc(f(es.share_pct, 'pct')) + '. ' + esc(f(en.share_pct, 'pct')) + ' speak only English at home.</p>' +
      '<p>This Census table does not count Hindi, Gujarati, Punjabi, Telugu or Tamil separately. Hindi, Gujarati and Punjabi fall in “Other Indo-European languages” (' + esc(f(indo.share_pct, 'pct')) + '), and Telugu and Tamil in “Other Asian and Pacific Island languages” (' + esc(f(asian.share_pct, 'pct')) + ').</p>' +
      '<p>All figures cover residents age 5 and up, 2020–2024 (' + src(FBN.linkFor('languages', null), 'Census ACS, table C16001') + ').</p>' +
      '<p><a href="demographics.html">See the demographics of Fremont →</a></p></div>';
    return [
      { id: 'answer', title: 'Short answer', lead: answer },
      {
        title: 'The main figures',
        cards: [
          { ds: 'census_profile', id: 'other_lang', label: 'Speak a language other than English at home', icon: 'globe', color: 1 },
          { ds: 'census_profile', id: 'foreign_born', label: 'Born outside the U.S.', icon: 'users', color: 2 }
        ]
      },
      {
        title: 'Every language group',
        charts: [{
          ds: 'languages', type: 'hbar', x: 'language', format: 'pct', sort: 'share_pct',
          title: 'Languages spoken at home', sub: 'Residents age 5 and up, 2020–2024',
          series: [{ key: 'share_pct', label: 'Share of residents' }],
          source: 'Census ACS table C16001.'
        }],
        tables: [{
          ds: 'languages', title: 'People by language', sub: 'Residents age 5 and up, 2020–2024', sort: 'share_pct',
          columns: [{ key: 'language', label: 'Language' }, { key: 'people', label: 'People', format: 'int' }, { key: 'share_pct', label: 'Share', format: 'pct' }],
          source: 'Census ACS table C16001.'
        }]
      }
    ];
  }
});
