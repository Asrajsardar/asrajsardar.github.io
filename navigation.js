document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('global-header');
  if (!header) return;
  const toggle = header.querySelector('.nav-toggle');
  const nav = header.querySelector('.nav');
  if (!nav) return;

  // Centralize the Home tab so all pages keep the same navigation.
  const home = [...nav.querySelectorAll('a')].find(a => {
    const url = new URL(a.href, location.href);
    return (url.pathname.split('/').pop() || 'index.html') === 'index.html' && !url.hash;
  });
  if (!home) {
    const link = document.createElement('a');
    link.href = 'index.html';
    link.textContent = 'HOME';
    link.setAttribute('data-home-link', '');
    nav.prepend(link);
  }
  const links = [...nav.querySelectorAll('a')];
  const currentFile = location.pathname.split('/').pop() || 'index.html';
  function updateActive() {
    links.forEach(a => {
      const url = new URL(a.href, location.href);
      const target = url.pathname.split('/').pop() || 'index.html';
      const isSameFile = target === currentFile;
      const homePosition = !location.hash || location.hash === '#top';
      const active = url.hash
        ? isSameFile && url.hash === location.hash
        : isSameFile && (target !== 'index.html' || homePosition);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }
  updateActive();
  addEventListener('hashchange', updateActive);
  if (toggle) {
    toggle.addEventListener('click', () => {
      const open = header.classList.toggle('menu-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    links.forEach(a => a.addEventListener('click', () => {
      header.classList.remove('menu-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
    }));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        header.classList.remove('menu-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open navigation');
      }
    });
  }
});
