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

// One vector icon language for navigation and expandable content on every page.
// Only presentation glyphs inside links/buttons and known chevrons are replaced.
document.addEventListener('DOMContentLoaded', () => {
  const ns = 'http://www.w3.org/2000/svg';
  const paths = {
    '↗': ['M7 17 17 7','M7 7h10v10'],
    '←': ['M19 12H5','m11 6-6 6 6 6'],
    '↑': ['M12 19V5','m6 11 6-6 6 6'],
    '↓': ['M12 5v14','m6 13 6 6 6-6'],
    chevron: ['m6 9 6 6 6-6'],
    menu: ['M5 7h14M5 12h14M5 17h14'],
    close: ['m6 6 12 12M18 6 6 18']
  };
  function vector(key,extra='') {
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('class','ui-vector'+(extra?' '+extra:''));
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('focusable','false');
    svg.setAttribute('fill','none');
    svg.setAttribute('stroke','currentColor');
    svg.setAttribute('stroke-width','1.8');
    svg.setAttribute('stroke-linecap','round');
    svg.setAttribute('stroke-linejoin','round');
    paths[key].forEach(d=>{
      const path=document.createElementNS(ns,'path');
      path.setAttribute('d',d);
      svg.append(path);
    });
    return svg;
  }
  const glyphSelector='.cw-arrow,.exp-arrow,.cert-arrow,.sk-arrow';
  const toggle=document.querySelector('#global-header .nav-toggle');
  if(toggle)toggle.replaceChildren(vector('menu','nav-menu-icon'),vector('close','nav-close-icon'));
  function polish(element) {
    if(element.matches(glyphSelector)&&!element.querySelector('svg')){
      element.replaceChildren(vector('chevron'));
      element.setAttribute('aria-hidden','true');
    }
    if(!element.matches('a,button')||element===toggle)return;
    for(const text of [...element.childNodes]){
      if(text.nodeType!==Node.TEXT_NODE||!/[↗←↑↓]/.test(text.data))continue;
      const fragment=document.createDocumentFragment();
      text.data.split(/([↗←↑↓])/).forEach(part=>{
        if(Object.prototype.hasOwnProperty.call(paths,part))fragment.append(vector(part));
        else if(part)fragment.append(document.createTextNode(part.replace(/\uFE0F|\uFE0E/g,'')));
      });
      text.replaceWith(fragment);
    }
  }
  function scan(root) {
    if(root.nodeType!==Node.ELEMENT_NODE||root.namespaceURI!=="http://www.w3.org/1999/xhtml")return;
    if(root.matches('a,button,'+glyphSelector))polish(root);
    root.querySelectorAll('a,button,'+glyphSelector).forEach(polish);
  }
  scan(document.body);
  const observer=new MutationObserver(records=>{
    for(const r of records){
      if(r.target.nodeType===Node.ELEMENT_NODE&&r.target.matches('a,button,'+glyphSelector))polish(r.target);
      for(const node of r.addedNodes)scan(node);
    }
  });
  observer.observe(document.body,{childList:true,subtree:true});
});
