// Dark mode button: switches the page between light and dark and remembers the choice in this browser.
// Without a choice the page follows the system setting. (The choice is applied early by a script in each page's head.)
(function () {
  var root = document.documentElement;
  var button = document.getElementById('theme-toggle');
  if (!button) return;
  var system = window.matchMedia('(prefers-color-scheme: dark)');
  function isDark() { return root.dataset.theme ? root.dataset.theme === 'dark' : system.matches; }
  function show() {
    var dark = isDark();
    button.querySelector('.label').textContent = dark ? 'Light mode' : 'Dark mode';
    button.querySelector('.icon').textContent = dark ? '\u2600' : '\u263E';
  }
  button.addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    show();
  });
  system.addEventListener('change', show);
  show();
})();

// Where this visit came from, for the download counter (see privacy.html, "This website"). On the first page of a
// visit, this tab remembers the outside page that sent the visitor (without its ?query or #hash), the page they landed
// on and any utm_ tags. The download page's link to the counter carries them, with the page the Download link was on.
(function () {
  function cut(value, length) { return String(value || '').slice(0, length); }
  var outside = '', from = '';
  try {
    var r = new URL(document.referrer);
    if (r.hostname === location.hostname || /(^|\.)inclosemail\.com$/.test(r.hostname)) from = r.pathname;
    else if (r.protocol === 'https:' || r.protocol === 'http:') outside = r.origin + r.pathname;
  } catch (e) {}
  var visit = null;
  try { visit = JSON.parse(sessionStorage.getItem('icm-visit') || 'null'); } catch (e) {}
  if (!visit) {
    var query = new URLSearchParams(location.search);
    visit = { ref: cut(outside, 200), landing: cut(location.pathname, 120) };
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (name) {
      if (query.get(name)) visit[name] = cut(query.get(name), 60);
    });
    try { sessionStorage.setItem('icm-visit', JSON.stringify(visit)); } catch (e) {}
  }
  var link = document.getElementById('msi');
  if (!link) return;
  var url = new URL(link.href);
  if (from) url.searchParams.set('from', cut(from, 120));
  ['ref', 'landing', 'utm_source', 'utm_medium', 'utm_campaign'].forEach(function (name) {
    if (visit[name]) url.searchParams.set(name, visit[name]);
  });
  link.href = url.href;
})();
