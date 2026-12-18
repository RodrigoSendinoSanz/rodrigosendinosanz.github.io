/* =========================================================
   PROJECTS ENTRY — Bootstraps styles, Asciify & filters
   ========================================================= */

import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/components.css';
import '../styles/projects.css';

import { initTheme } from './theme.js';
import { initNavigation } from './nav.js';
import { initAsciifySystem } from './asciify-system.js';

function initCatalogFilters(createWaveSwap) {
  const grid = document.getElementById('projectsGrid');
  const countEl = document.getElementById('catalogCount');
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
  const cards = Array.from(document.querySelectorAll('.project-card'));

  if (!grid || !filterButtons.length || !cards.length) return;

  const swap = createWaveSwap(grid);

  const applyFilter = (filterValue) => {
    let visibleCount = 0;
    for (const card of cards) {
      const status = card.getAttribute('data-status') || '';
      const techs = (card.getAttribute('data-tech') || '').toLowerCase().split(',');
      const matches =
        filterValue === 'all' ||
        status === filterValue ||
        techs.includes(filterValue.toLowerCase());

      card.hidden = !matches;
      if (matches) visibleCount += 1;
    }

    if (countEl) {
      countEl.textContent = `Mostrando ${visibleCount} de ${cards.length} proyectos`;
    }
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filterValue = btn.getAttribute('data-filter') || 'all';
      filterButtons.forEach((b) =>
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false')
      );
      swap(() => applyFilter(filterValue), btn);
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavigation();
  const { createWaveSwap } = initAsciifySystem();
  initCatalogFilters(createWaveSwap);
});
