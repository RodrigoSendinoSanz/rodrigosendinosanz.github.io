/* =========================================================
   THEME — Dark / Light persistence & meta theme-color sync
   ========================================================= */

export function initTheme() {
  const toggle = document.getElementById('themeToggle');
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  const syncMeta = (isLight) => {
    if (metaTheme) {
      metaTheme.setAttribute('content', isLight ? '#f4f4f0' : '#0a0a0b');
    }
    if (toggle) {
      toggle.setAttribute('aria-pressed', isLight ? 'true' : 'false');
      toggle.setAttribute(
        'aria-label',
        isLight ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'
      );
    }
  };

  syncMeta(document.documentElement.classList.contains('light'));

  if (!toggle) return;

  toggle.addEventListener('click', () => {
    const isLight = document.documentElement.classList.toggle('light');
    localStorage.setItem('rss-theme', isLight ? 'light' : 'dark');
    syncMeta(isLight);
    window.dispatchEvent(new CustomEvent('rss:theme-change', { detail: { isLight } }));
  });
}
