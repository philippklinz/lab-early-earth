/* Follow the device theme; an explicit choice travels in local links, without storage. */
(() => {
  'use strict';
  const root = document.documentElement;
  const preference = matchMedia('(prefers-color-scheme: dark)');
  const initial = new URL(location.href).searchParams.get('theme');
  let choice = initial === 'light' || initial === 'dark' ? initial : null;
  let toggle;

  function render() {
    const theme = choice || (preference.matches ? 'dark' : 'light');
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#08191e' : '#f3f7f7');
    if (toggle) toggle.setAttribute('aria-pressed', String(theme === 'dark'));
    // Keep the reader's choice across ordinary local pages, including file:// use.
    document.querySelectorAll('a[href]').forEach(link => {
      const href = link.getAttribute('href');
      if (!/^(?:\.\/)?(?:index|en)\.html(?:[?#]|$)/.test(href)) return;
      const url = new URL(href, location.href);
      if (choice) url.searchParams.set('theme', choice);
      else url.searchParams.delete('theme');
      link.setAttribute('href', url.pathname.split('/').pop() + url.search + url.hash);
    });
  }

  render();
  preference.addEventListener('change', () => { if (!choice) render(); });
  document.addEventListener('DOMContentLoaded', () => {
    toggle = document.querySelector('.ee-theme-toggle');
    if (toggle) {
      toggle.hidden = false;
      toggle.addEventListener('click', () => {
        choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
        const url = new URL(location.href);
        url.searchParams.set('theme', choice);
        try { history.replaceState(null, '', url); } catch { /* file:// may disallow history changes. */ }
        render();
      });
    }
    render();
  });
})();
