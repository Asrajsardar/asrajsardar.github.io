// Coursework directory: interactive filters and visual concept previews.
// Visuals are illustrative; no computed optimization or course/project results are claimed.
(() => {
  const levelTabs = [...document.querySelectorAll('.cw-level-tab')];
  const levelPanels = [...document.querySelectorAll('.cw-level-panel')];
  function chooseLevel(next) {
    levelTabs.forEach(tab => {
      const active = tab.dataset.level === next;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    levelPanels.forEach(panel => { panel.hidden = panel.id !== `cw-level-${next}`; });
  }
  levelTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => chooseLevel(tab.dataset.level));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % levelTabs.length;
      else if (event.key === 'ArrowLeft') next = (index + levelTabs.length - 1) % levelTabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = levelTabs.length - 1;
      else return;
      event.preventDefault();
      chooseLevel(levelTabs[next].dataset.level);
      levelTabs[next].focus();
    });
  });
  const year = document.querySelector('#cw-year');
  if (year) year.textContent = new Date().getFullYear();
  const filters = [...document.querySelectorAll('[data-filter]')];
  const courses = [...document.querySelectorAll('.cw-course')];
  const modal = document.querySelector('#cw-modal');
  const modalPanel = modal.querySelector('.cw-modal-panel');
  const title = document.querySelector('#cw-modal-title');
  const code = document.querySelector('#cw-modal-code');
  const visual = document.querySelector('#cw-visual');
  const toggle = document.querySelector('#cw-visual-toggle');
  let selectedGroup = 'optimization';
  let alternateView = false;
  let lastFocus = null;

  filters.forEach(filter => filter.addEventListener('click', () => {
    const group = filter.dataset.filter;
    filters.forEach(f => {
      const active = f === filter;
      f.classList.toggle('active', active);
      f.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    courses.forEach(course => {course.hidden = group !== 'all' && course.dataset.group !== group;});
  }));

  function networkSVG(alt) {
    const points = alt ? [[105,83],[247,70],[405,98],[170,218],[345,224],[530,195]] : [[93,147],[220,80],[390,155],[155,250],[310,232],[510,74]];
    const links = [[0,1],[0,3],[1,2],[1,4],[2,4],[2,5],[3,4],[4,5]];
    return `<svg viewBox="0 0 620 300" aria-hidden="true"><g>${links.map(([a,b])=>`<line class="cw-line" x1="${points[a][0]}" y1="${points[a][1]}" x2="${points[b][0]}" y2="${points[b][1]}"/>`).join('')}</g>${points.map(([x,y],i)=>`<circle class="cw-node" cx="${x}" cy="${y}" r="${i===1||i===4?9:5}"/>`).join('')}</svg>`;
  }
  function supplySVG(alt) {
    const heights = alt ? [44,87,121,65,144,106,77,135,97,62] : [83,53,132,100,70,145,121,89,109,53];
    return `<svg viewBox="0 0 620 300" aria-hidden="true"><g>${Array.from({length:8},(_,i)=>`<line class="cw-gridline" x1="35" y1="${40+i*31}" x2="585" y2="${40+i*31}"/>`).join('')}</g>${heights.map((h,i)=>`<rect class="cw-bars" x="${52+i*52}" y="${255-h}" width="28" height="${h}" rx="2"/>`).join('')}<path class="cw-data-path" d="M65 170 L125 137 L185 155 L245 110 L305 130 L365 86 L425 116 L485 77 L545 99" /></svg>`;
  }
  function analyticsSVG(alt) {
    const d = alt ? 'M32 246 C80 224 108 247 147 185 S220 180 265 133 S333 178 378 92 S472 128 525 49 S560 90 590 35' : 'M32 223 C85 230 100 160 140 180 S222 224 258 137 S345 155 380 98 S470 117 520 52 S557 85 590 35';
    return `<svg viewBox="0 0 620 300" aria-hidden="true">${Array.from({length:7},(_,i)=>`<line class="cw-gridline" x1="30" y1="${28+i*40}" x2="595" y2="${28+i*40}"/>`).join('')}<path class="cw-data-path" d="${d}"/><path class="cw-line" d="M32 252 C155 178 220 205 331 146 S505 90 590 45"/></svg>`;
  }
  function qualitySVG(alt) {
    const hs = alt ? [68,95,62,45,36,25,18,10] : [142,118,105,74,56,37,21,12];
    return `<svg viewBox="0 0 620 300" aria-hidden="true"><g>${Array.from({length:6},(_,i)=>`<line class="cw-gridline" x1="38" y1="${40+i*42}" x2="580" y2="${40+i*42}"/>`).join('')}</g>${hs.map((h,i)=>`<rect class="cw-bars" x="${52+i*66}" y="${251-h}" width="36" height="${h}" rx="3"/>`).join('')}<path class="cw-data-path" d="M70 105 L135 125 L202 145 L266 182 L333 198 L399 220 L466 234 L532 241" /></svg>`;
  }
  function showVisual() {
    const fn = { optimization:networkSVG, supply:supplySVG, analytics:analyticsSVG, quality:qualitySVG }[selectedGroup];
    visual.innerHTML = fn(alternateView);
  }
  function closeModal() {
    modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); document.body.classList.remove('cw-modal-open');
    if(lastFocus) lastFocus.focus();
  }
  courses.forEach(course => course.addEventListener('click', () => {
    lastFocus = course; selectedGroup = course.dataset.group; alternateView = false;
    code.textContent = course.dataset.code; title.textContent = course.dataset.name;
    showVisual(); modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); document.body.classList.add('cw-modal-open');
    modal.querySelector('.cw-modal-close').focus();
  }));
  toggle.addEventListener('click',()=> {alternateView = !alternateView; showVisual();});
  modal.querySelector('.cw-modal-close').addEventListener('click',closeModal);
  modal.addEventListener('click',(event)=>{if(event.target === modal)closeModal();});
  document.addEventListener('keydown',(event)=>{
    if(event.key === 'Escape' && modal.classList.contains('open')) closeModal();
    if(event.key === 'Tab' && modal.classList.contains('open')){
      const focusables=[...modalPanel.querySelectorAll('button,a[href],input,[tabindex="0"]')].filter(el=>!el.disabled);
      const first=focusables[0], last=focusables[focusables.length-1];
      if(event.shiftKey && document.activeElement===first){last.focus();event.preventDefault();}
      else if(!event.shiftKey && document.activeElement===last){first.focus();event.preventDefault();}
    }
  });
})();
