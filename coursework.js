// Education navigation only. Course content can be added later.
(() => {
  const tabs = [...document.querySelectorAll('.cw-level-tab')];
  const panels = [...document.querySelectorAll('.cw-level-panel')];
  const select = (level) => {
    tabs.forEach(tab => {
      const active = tab.dataset.level === level;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    panels.forEach(panel => { panel.hidden = panel.id !== `cw-level-${level}`; });
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab.dataset.level));
    tab.addEventListener('keydown', event => {
      let target = null;
      if (event.key === 'ArrowRight') target = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') target = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = tabs.length - 1;
      if (target === null) return;
      event.preventDefault();
      select(tabs[target].dataset.level);
      tabs[target].focus();
    });
  });
  document.querySelector('#cw-year').textContent = new Date().getFullYear();
})();
