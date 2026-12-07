// Color theme switch: System (the default), Light or Dark, the same switch as browsedark.com.
// The choice is kept in this browser; System follows the computer's setting, even when it changes.
(function () {
  var key = 'theme';
  var root = document.documentElement;
  var media = window.matchMedia('(prefers-color-scheme: dark)');
  var choice = 'system';
  try {
    var saved = localStorage.getItem(key);
    if (saved === 'light' || saved === 'dark') choice = saved;
  } catch (e) {}

  function apply() {
    var theme = choice === 'system' ? (media.matches ? 'dark' : 'light') : choice;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-theme-choice', choice);
    var buttons = document.querySelectorAll('[data-theme-set]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', String(buttons[i].getAttribute('data-theme-set') === choice));
    }
  }

  function wire() {
    var buttons = document.querySelectorAll('[data-theme-set]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () {
        choice = this.getAttribute('data-theme-set');
        try {
          if (choice === 'system') localStorage.removeItem(key);
          else localStorage.setItem(key, choice);
        } catch (e) {}
        apply();
      });
    }
    apply();
  }

  apply();
  var follow = function () { if (choice === 'system') apply(); };
  if (media.addEventListener) media.addEventListener('change', follow);
  else if (media.addListener) media.addListener(follow);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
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
