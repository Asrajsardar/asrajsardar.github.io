document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('global-header');
  if (!header) return;
  const toggle = header.querySelector('.nav-toggle');
  const links = [...header.querySelectorAll('.nav a')];
  const currentFile = location.pathname.split('/').pop() || 'index.html';
  function updateActive() {
    links.forEach(a => {
      const url = new URL(a.href, location.href);
      const target = url.pathname.split('/').pop() || 'index.html';
      const isSameFile = target === currentFile;
      const active = url.hash ? isSameFile && url.hash === location.hash : isSameFile;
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
