/* =========================================================
   ASCIIFY SYSTEM — Unified Asciify Engine 5.1.36 integration
   - Hero: Burgos / Madrid ASCII field with liquid-glass hover and glyph wave transitions
   - Section backgrounds: caustics, constellation, interference, contour
   - Full-site decode, DitherImage scroll reveals, Compare, WaveTransition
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
  ditherImage,
  decode,
  compare,
  waveTransition,
  ditherPatternCss,
} from 'asciify-engine/components';
import { isGlyphFieldSupported, mountGlyphField } from 'asciify-engine/field';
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

  /* 2. Hero ASCII field — Burgos / Madrid, desktop+mobile, 15s cycle. */
  const livingHero = document.querySelector('[data-ascii-living-set]');
  const placeTag = document.querySelector('[data-ascii-place]');
  const heroPicture = livingHero ? livingHero.querySelector('picture') : null;
  const heroPoster = heroPicture ? heroPicture.querySelector('img') : null;
  const heroPosterSource = heroPicture ? heroPicture.querySelector('source') : null;
  const heroCanvas = livingHero ? livingHero.querySelector('canvas') : null;
  const heroCopy = document.querySelector('.banner-copy');
  let slides = [];
  try {
    slides = JSON.parse(livingHero?.getAttribute('data-ascii-living-set') || '[]') || [];
  } catch (error) {
    console.error('No se pudo leer la lista de imágenes del hero.', error);
  }
  if (livingHero && heroCanvas && slides.length && webglReady) {
    const mobileQuery = window.matchMedia('(max-width: 860px)');
    let index = 0;
    let activeUrl = mobileQuery.matches ? slides[0].mobile : slides[0].desktop;
    let timer = null;
    let swapping = false;
    let disposed = false;
    let viewportChanged = false;
    let fieldReady = false;

    const urlFor = (i) => (mobileQuery.matches ? slides[i].mobile : slides[i].desktop);
    const cache = new Map();
    const preload = (url) => {
      if (!cache.has(url)) {
        const img = new Image();
        const loaded = new Promise((resolve, reject) => {
          img.addEventListener('load', () => resolve(img), { once: true });
          img.addEventListener('error', () => reject(new Error(`No se pudo cargar la imagen ${url}`)), { once: true });
        });
        img.src = url;
        cache.set(
          url,
          typeof img.decode === 'function' ? img.decode().then(() => img).catch(() => loaded) : loaded
        );
      }
      return cache.get(url);
    };

    const wave = waveTransition(livingHero, {
      direction: 'radial',
      mark: 'ascii',
      palette: 'glass',
      cellSize: 9,
      duration: 900,
      refraction: 0.62,
      turbulence: 0.28,
      chromatic: 0.16,
      bloom: 0.2,
    });
    const field = mountGlyphField(heroCanvas, {
      source: activeUrl,
      charset: ' .:-=+*#%@',
      cellSize: mobileQuery.matches ? 12 : 10,
      maxPixelRatio: 1,
      fit: 'cover',
      color: 'source',
      background: 'transparent',
      clear: heroCopy || false,
      hover: 'liquid-glass',
      tap: 'none',
      respectReducedMotion: true,
    });

    const modeButtons = Array.from(livingHero.parentElement?.querySelectorAll('[data-banner-mode]') || []);
    const setBannerMode = (mode) => {
      const settings = {
        ascii: { mark: 'glyph', charset: ' .:-=+*#%@', scene: 'none', hover: 'liquid-glass' },
        braille: { mark: 'glyph', charset: '  \u2800\u2801\u2803\u2807\u2817\u2837\u28b7\u28ff', scene: 'none', hover: 'liquid-glass' },
        bayer: { mark: 'bayer', charset: ' .:-=+*#%@', scene: 'none', hover: 'liquid-glass' },
        topographic: { mark: 'glyph', charset: ' .:-=+*#%@', scene: 'topographic', hover: 'lantern' },
        glass: { mark: 'glyph', charset: ' .:-=+*#%@', scene: 'none', hover: 'liquid-glass' },
      }[mode] || { mark: 'glyph', charset: ' .:-=+*#%@', scene: 'none', hover: 'liquid-glass' };

      field.update(settings);
      modeButtons.forEach((button) => {
        const active = button.dataset.bannerMode === mode;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-selected', String(active));
      });
    };
    modeButtons.forEach((button) => {
      button.addEventListener('click', () => setBannerMode(button.dataset.bannerMode));
    });

    const showPoster = (url) => {
      if (heroPosterSource) heroPosterSource.srcset = url;
      if (heroPoster) heroPoster.src = url;
    };

    const commitSlide = async (next, url) => {
      const image = await preload(url);
      if (disposed) return;
      await wave.swap(async () => {
        await field.setSource(image);
        if (disposed) return;
        showPoster(url);
        activeUrl = url;
        index = next;
        if (placeTag) placeTag.textContent = slides[next].label;
      });
    };

    const goTo = async (next) => {
      const url = urlFor(next);
      if (swapping || disposed || !fieldReady || (next === index && url === activeUrl)) return;
      swapping = true;
      try {
        await commitSlide(next, url);
      } catch (error) {
        console.error('No se pudo completar la transición del hero.', error);
      } finally {
        swapping = false;
        if (!disposed && viewportChanged) {
          viewportChanged = false;
          if (urlFor(index) !== activeUrl) goTo(index);
        }
      }
    };

    const stopCycle = () => {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    };
    const startCycle = () => {
      if (!fieldReady || prefersReduced.matches || slides.length < 2 || timer || document.hidden) return;
      timer = window.setInterval(() => goTo((index + 1) % slides.length), 15000);
    };
    const onVisibilityChange = () => {
      if (document.hidden) stopCycle();
      else startCycle();
    };
    const onViewportChange = () => {
      field.update({ cellSize: mobileQuery.matches ? 12 : 10 });
      if (swapping) viewportChanged = true;
      else goTo(index);
    };

    mobileQuery.addEventListener('change', onViewportChange);
    document.addEventListener('visibilitychange', onVisibilityChange);

    let heroObserver = null;
    if ('IntersectionObserver' in window) {
      heroObserver = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) startCycle();
        else stopCycle();
      });
      heroObserver.observe(livingHero);
    }

    field.ready
      .then(() => {
        if (disposed) return;
        fieldReady = true;
        livingHero.classList.add('is-live');
        startCycle();
      })
      .catch((error) => {
        console.error('No se pudo iniciar el campo ASCII del hero.', error);
        field.destroy();
        wave.destroy();
      });

    handles.push({
      destroy() {
        disposed = true;
        stopCycle();
        heroObserver?.disconnect();
        document.removeEventListener('visibilitychange', onVisibilityChange);
        mobileQuery.removeEventListener('change', onViewportChange);
        livingHero.classList.remove('is-live');
        field.destroy();
        wave.destroy();
      },
    });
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

  /* 4. Expressive Typography Decode — Scroll-driven integrate/disintegrate */
  if (!prefersReduced.matches) {
    const textTargets = document.querySelectorAll(
      '[data-ascii-decode], h1 .line, h2, h3, .banner-sub, .section-sub, .featured-desc, .service-item p, .stack-card p, .tl-org, .tl-item li, .project-description, .site-nav a, .tag:not([data-ascii-place])'
    );
    const seen = new Set();
    textTargets.forEach((el) => {
      if (seen.has(el) || el.closest('.sr-only')) return;
      seen.add(el);

      const inHeaderOrHero = Boolean(el.closest('#banner, .site-header, .catalog-hero'));
      const isInteractiveOrHeading =
        el.matches('h1 .line, h2, h3, .site-nav a, .tag, [data-ascii-decode]');

      const h = decode(el, {
        scramble: true,
        settle: 'text',
        duration: isInteractiveOrHeading ? 640 : 480,
        trigger: inHeaderOrHero ? 'visible' : 'scroll',
        replayOnHover: isInteractiveOrHeading,
      });
      handles.push(h);
    });
  }

  /* 5. Interactive Photo-to-ASCII Compare Lens (img/bg1.jpg) */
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
