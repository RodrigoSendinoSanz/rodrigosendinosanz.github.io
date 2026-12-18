/* =========================================================
   ASCIIFY SYSTEM — Unified Asciify Engine 5.1.36 integration
   Manages WebGL2 backgrounds, SilkVeil, DitherImage, Decode,
   SVG Dither patterns, reduced-motion, and clean teardown.
   ========================================================= */

import { background, topographic, contour } from 'asciify-engine/backgrounds';
import {
  silkVeil,
  ditherImage,
  decode,
  waveTransition,
  ditherPatternCss,
} from 'asciify-engine/components';
import { isGlyphFieldSupported } from 'asciify-engine/field';
import { setFieldBudget } from 'asciify-engine/kit';

export function initAsciifySystem() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const webglReady = isGlyphFieldSupported();
  const handles = [];

  // Keep GPU context usage bounded
  setFieldBudget(10);

  // Expose capability state as data attribute for CSS fallbacks
  document.documentElement.dataset.webgl = webglReady ? 'on' : 'off';

  /* 1. Zero-WebGL SVG dither textures on marked editorial surfaces */
  const applyDitherPatterns = () => {
    const isLight = document.documentElement.classList.contains('light');
    const ink = isLight ? 'rgba(29,29,27,0.08)' : 'rgba(243,243,236,0.06)';
    document.querySelectorAll('[data-dither-bg]').forEach((el) => {
      const kind = el.getAttribute('data-dither-bg') || 'bayer4';
      const css = ditherPatternCss(kind, {
        ink,
        scale: 2,
      });
      if (css) {
        el.style.backgroundImage = css;
      }
    });
  };
  applyDitherPatterns();
  window.addEventListener('rss:theme-change', applyDitherPatterns);

  /* 2. Hero / Header Generative Field + Ambient Motion Control */
  let primaryField = null;
  let isPaused = prefersReduced.matches;

  const motionToggle = document.getElementById('motionToggle');
  const syncMotionButton = () => {
    if (!motionToggle) return;
    motionToggle.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
    const label = motionToggle.querySelector('.motion-label');
    if (label) {
      label.textContent = isPaused ? 'ASCII: PAUSA' : 'ASCII: VIVO';
    }
    motionToggle.setAttribute(
      'aria-label',
      isPaused ? 'Reanudar animación de fondo ASCII' : 'Pausar animación de fondo ASCII'
    );
  };

  const heroHost = document.querySelector('[data-ascii-bg]');
  if (heroHost && webglReady) {
    const presetName = heroHost.getAttribute('data-ascii-bg') || 'topographic';
    const preset = presetName === 'contour' ? contour : topographic;
    const clearEls = Array.from(heroHost.querySelectorAll('[data-ascii-clear]'));

    primaryField = background(heroHost, {
      preset,
      clear: clearEls,
      cellSize: 11,
      speed: prefersReduced.matches ? 0 : 0.68,
      opacity: presetName === 'contour' ? 0.52 : 0.64,
      cursor: presetName !== 'contour' && !prefersReduced.matches,
      lazy: false,
    });
    handles.push(primaryField);

    // Pulse background on primary hero CTA click
    heroHost.querySelectorAll('[data-ascii-pulse]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!isPaused && primaryField?.field?.pulse) {
          primaryField.field.pulse({ element: btn, strength: 1.2 });
        }
      });
    });
  }

  if (motionToggle) {
    syncMotionButton();
    motionToggle.addEventListener('click', () => {
      isPaused = !isPaused;
      if (primaryField) {
        if (isPaused && typeof primaryField.pause === 'function') {
          primaryField.pause();
        } else if (!isPaused && typeof primaryField.play === 'function') {
          primaryField.play();
        } else {
          primaryField.update({ speed: isPaused ? 0 : 0.68 });
        }
      }
      syncMotionButton();
    });
  }

  /* 3. Expressive Typography Decode */
  document.querySelectorAll('[data-ascii-decode]').forEach((el) => {
    const h = decode(el, {
      scramble: true,
      settle: 'text',
      duration: 720,
      trigger: 'visible',
      replayOnHover: true,
    });
    handles.push(h);
  });

  /* 4. SilkVeil Stages (Featured project & selected live previews) */
  if (webglReady) {
    document.querySelectorAll('[data-ascii-silk]').forEach((stage) => {
      const mode = stage.getAttribute('data-ascii-silk') || 'ascii';
      const veil = silkVeil(stage, {
        variant: 'lumen',
        mode,
        state: prefersReduced.matches ? 'done' : 'refining',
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

  /* 5. DitherImage on Portfolio Work Cards */
  if (webglReady) {
    document.querySelectorAll('[data-ascii-dither]').forEach((figure) => {
      const mark = figure.getAttribute('data-ascii-dither') || 'bayer';
      const cellSize = Number(figure.getAttribute('data-cell-size')) || 5;
      const dither = ditherImage(figure, {
        mark,
        cellSize,
        reveal: prefersReduced.matches ? 'none' : 'visible',
      });
      handles.push(dither);
    });
  }

  /* 6. WaveTransition helper for Catalog Filtering */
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
    return (fn, origin) => wave.swap(fn, { direction: origin ? 'radial' : 'horizontal', origin });
  };

  /* Clean up all Asciify instances on unload */
  window.addEventListener('pagehide', () => {
    for (const h of handles) {
      if (h && typeof h.destroy === 'function') {
        h.destroy();
      }
    }
  });

  return { webglReady, createWaveSwap };
}
