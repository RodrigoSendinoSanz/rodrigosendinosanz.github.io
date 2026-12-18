/* =========================================================
   ASCIIFY SYSTEM — Unified Asciify Engine 5.1.36 integration
   Always-on topographic/contour backgrounds, full-site decode,
   DitherImage scroll reveals, SilkVeil, Compare lens, WaveTransition
   ========================================================= */

import { background, topographic, contour } from 'asciify-engine/backgrounds';
import {
  silkVeil,
  ditherImage,
  decode,
  compare,
  waveTransition,
  ditherPatternCss,
} from 'asciify-engine/components';
import { isGlyphFieldSupported } from 'asciify-engine/field';
import { setFieldBudget } from 'asciify-engine/kit';

export function initAsciifySystem() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const webglReady = isGlyphFieldSupported();
  const handles = [];

  setFieldBudget(12);
  document.documentElement.dataset.webgl = webglReady ? 'on' : 'off';

  /* 1. Zero-WebGL SVG dither textures on marked editorial surfaces */
  const applyDitherPatterns = () => {
    const isLight = document.documentElement.classList.contains('light');
    const ink = isLight ? 'rgba(29,29,27,0.08)' : 'rgba(243,243,236,0.06)';
    document.querySelectorAll('[data-dither-bg]').forEach((el) => {
      const kind = el.getAttribute('data-dither-bg') || 'bayer4';
      const css = ditherPatternCss(kind, { ink, scale: 2 });
      if (css) {
        el.style.backgroundImage = css;
      }
    });
  };
  applyDitherPatterns();
  window.addEventListener('rss:theme-change', applyDitherPatterns);

  /* 2. Always-active Hero / Header Generative Field */
  const heroHost = document.querySelector('[data-ascii-bg]');
  if (heroHost && webglReady) {
    const presetName = heroHost.getAttribute('data-ascii-bg') || 'topographic';
    const preset = presetName === 'contour' ? contour : topographic;
    const clearEls = Array.from(heroHost.querySelectorAll('[data-ascii-clear]'));

    const primaryField = background(heroHost, {
      preset,
      clear: clearEls,
      cellSize: 12,
      speed: prefersReduced.matches ? 0 : 0.72,
      opacity: presetName === 'contour' ? 0.54 : 0.65,
      cursor: presetName !== 'contour' && !prefersReduced.matches,
      lazy: false,
      look: { maxPixelRatio: 1 },
    });
    handles.push(primaryField);

    heroHost.querySelectorAll('[data-ascii-pulse]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (primaryField?.field?.pulse) {
          primaryField.field.pulse({ element: btn, strength: 1.35 });
        }
      });
    });
  }

  /* 3. Expressive Typography Decode on ALL text elements */
  if (!prefersReduced.matches) {
    const textTargets = document.querySelectorAll(
      '[data-ascii-decode], h1 .line, h2, h3, .banner-sub, .section-sub, .featured-desc, .service-item p, .stack-card p, .tl-org, .tl-item li, .project-description, .site-nav a, .tag'
    );
    const seen = new Set();
    textTargets.forEach((el) => {
      if (seen.has(el) || el.closest('.sr-only') || el.id === 'contactStatusText') return;
      seen.add(el);

      const isInteractiveOrHeading =
        el.matches('h1 .line, h2, h3, .site-nav a, .tag, [data-ascii-decode]');

      const h = decode(el, {
        scramble: true,
        settle: 'text',
        duration: isInteractiveOrHeading ? 640 : 480,
        trigger: 'visible',
        replayOnHover: isInteractiveOrHeading,
      });
      handles.push(h);
    });
  }

  /* 4. SilkVeil Stages */
  if (webglReady) {
    document.querySelectorAll('[data-ascii-silk]').forEach((stage) => {
      const mode = stage.getAttribute('data-ascii-silk') || 'ascii';
      const veil = silkVeil(stage, {
        variant: 'lumen',
        mode,
        state: prefersReduced.matches ? 'done' : 'generating',
        contentAware: true,
        ambientBleed: true,
        feather: true,
        float: !prefersReduced.matches,
        hover: 'wake',
        click: 'ripple',
      });
      handles.push(veil);
    });
  }

  /* 5. Interactive Photo-to-ASCII Compare Lens (e.g. img/bg1.jpg) */
  if (webglReady) {
    document.querySelectorAll('[data-ascii-compare]').forEach((frame) => {
      const img = frame.querySelector('img');
      if (!img) return;
      const cmp = compare(frame, {
        image: img,
        position: 52,
      });
      handles.push(cmp);
    });
  }

  /* 6. DitherImage on Portfolio Work Cards (scroll reveal + hover) */
  if (webglReady) {
    document.querySelectorAll('[data-ascii-dither]').forEach((figure) => {
      const mark = figure.getAttribute('data-ascii-dither') || 'bayer';
      const cellSize = Number(figure.getAttribute('data-cell-size')) || 5;
      const dither = ditherImage(figure, {
        mark,
        cellSize,
        reveal: prefersReduced.matches ? 'none' : 'scroll',
      });
      handles.push(dither);
    });
  }

  /* 7. WaveTransition helper for Catalog Filtering */
  const createWaveSwap = (containerEl) => {
    if (!containerEl || !webglReady || prefersReduced.matches) {
      return (fn) => fn();
    }
    const wave = waveTransition(containerEl, {
      direction: 'horizontal',
      mark: 'ascii',
      palette: 'ink',
      cellSize: 8,
      duration: 580,
      refraction: 0.72,
    });
    handles.push(wave);
    return (fn, origin) =>
      wave.swap(fn, { direction: origin ? 'radial' : 'horizontal', origin });
  };

  window.addEventListener('pagehide', () => {
    for (const h of handles) {
      if (h && typeof h.destroy === 'function') {
        h.destroy();
      }
    }
  });

  return { webglReady, createWaveSwap };
}
