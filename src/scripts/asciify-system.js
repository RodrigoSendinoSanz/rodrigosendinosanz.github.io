/* =========================================================
   ASCIIFY SYSTEM — Unified Asciify Engine 5.1.36 integration
   - Hero: Catedral de Burgos in livingStill ASCII (continuous + hover/touch)
   - Section backgrounds: caustics, constellation, interference, contour
   - Full-site decode, DitherImage scroll reveals, SilkVeil, Compare, WaveTransition
   ========================================================= */

import {
  background,
  topographic,
  contour,
  caustics,
  constellation,
  interference,
} from 'asciify-engine/backgrounds';
import {
  silkVeil,
  ditherImage,
  decode,
  compare,
  livingStill,
  waveTransition,
  ditherPatternCss,
} from 'asciify-engine/components';
import { isGlyphFieldSupported } from 'asciify-engine/field';
import { setFieldBudget } from 'asciify-engine/kit';

const BG_PRESETS = {
  topographic,
  contour,
  caustics,
  constellation,
  interference,
};

export function initAsciifySystem() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const webglReady = isGlyphFieldSupported();
  const handles = [];

  setFieldBudget(14);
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

  /* 2. Hero Living Still ASCII (Catedral de Burgos) */
  const livingHero = document.querySelector('[data-ascii-living]');
  if (livingHero && webglReady) {
    const src = livingHero.getAttribute('data-ascii-living');
    const heroStill = livingStill(livingHero, {
      source: src,
      finish: 'ascii',
      speed: prefersReduced.matches ? 0 : 0.9,
      strength: prefersReduced.matches ? 0 : 0.9,
      interactive: !prefersReduced.matches,
    });
    handles.push(heroStill);
  }

  /* 3. Section Generative ASCII Backgrounds (Services, Stack, Contact, Catalog) */
  if (webglReady) {
    document.querySelectorAll('[data-ascii-bg]').forEach((host, idx) => {
      const presetName = host.getAttribute('data-ascii-bg') || 'topographic';
      const preset = BG_PRESETS[presetName] || topographic;
      const clearEls = Array.from(host.querySelectorAll('[data-ascii-clear]'));

      const fieldBg = background(host, {
        preset,
        clear: clearEls,
        cellSize: 12,
        speed: prefersReduced.matches ? 0 : 0.62,
        opacity: presetName === 'contour' ? 0.54 : 0.48,
        cursor: !prefersReduced.matches,
        lazy: idx > 0,
        look: { maxPixelRatio: 1 },
      });
      handles.push(fieldBg);
    });
  }

  /* 4. Expressive Typography Decode on ALL text elements */
  if (!prefersReduced.matches) {
    const textTargets = document.querySelectorAll(
      '[data-ascii-decode], h1 .line, h2, h3, .banner-sub, .section-sub, .featured-desc, .service-item p, .stack-card p, .tl-org, .tl-item li, .project-description, .site-nav a, .tag'
    );
    const seen = new Set();
    textTargets.forEach((el) => {
      if (seen.has(el) || el.closest('.sr-only')) return;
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

  /* 5. SilkVeil Stages */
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

  /* 6. Interactive Photo-to-ASCII Compare Lens (img/bg1.jpg) */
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

  /* 7. DitherImage on Portfolio Work Cards (scroll reveal + hover) */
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

  /* 8. WaveTransition helper for Catalog Filtering */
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
