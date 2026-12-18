/* =========================================================
   HOME ENTRY — Bootstraps tokens, base, home styles & JS
   ========================================================= */

import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/components.css';
import '../styles/home.css';

import { initTheme } from './theme.js';
import { initNavigation } from './nav.js';
import { initLogo3d } from './logo-3d.js';
import { initAsciifySystem } from './asciify-system.js';
import { initContactForm } from './contact.js';

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavigation();
  initLogo3d();
  initAsciifySystem();
  initContactForm();
});
