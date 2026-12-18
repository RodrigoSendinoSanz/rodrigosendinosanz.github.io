/* =========================================================
   ASCIIFY SYSTEM — Unified Asciify Engine 5.1.36 integration
   - Hero: Catedral de Burgos / Gran Vía de Madrid in Studio ASCII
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

  /* 2. Hero Studio — Burgos / Madrid, desktop + mobile, 15s cycle */
  const livingHero = document.querySelector('[data-ascii-living-set]');
  const placeTag = document.querySelector('[data-ascii-place]');
  const heroCanvas = livingHero?.querySelector('.banner-ascii-canvas');
  let slides = [];
  try {
    slides = JSON.parse(livingHero?.getAttribute('data-ascii-living-set') || '[]');
  } catch (error) {
    console.error('No se pudo leer la configuración del hero Studio.', error);
  }

  if (livingHero && heroCanvas && slides.length) {
    const mobileQuery = window.matchMedia('(max-width: 860px)');
    let index = 0;
    let player = null;
    let playerUrl = null;
    let timer = null;
    let disposed = false;
    let heroIsVisible = !('IntersectionObserver' in window);

    const heroSettings = {
      version: 1,
      aspectRatio: 'original',
      style: 'ascii',
      cellSize: 4,
      charset: ' .:-=+*#%@',
      colorMode: 'source',
      ink: '#e6e3da',
      backdrop: {
        mode: 'blurred',
        color: '#0c0d0b',
        color2: '#1d1d1b',
        blur: 14,
        opacity: 0.3,
      },
      color: {
        brightness: 0.05,
        contrast: 1.2,
        saturation: 1.2,
        grayscale: 0,
        tint: '#e6e3da',
        amount: 0,
        blend: 'source-over',
        blackPoint: 0,
        whitePoint: 1,
        gamma: 1,
        shadows: 0,
        highlights: 0,
        levels: 'auto',
        denoise: 0,
      },
      dither: {
        algorithm: 'atkinson',
        palette: 'original',
        colors: ['#080808', '#e6e3da'],
        amount: 1,
        scale: 2,
        threshold: 0.5,
        motion: 'none',
        speed: 1,
        direction: 45,
        colorSpace: 'rgb',
        linear: false,
        serpentine: false,
      },
      motion: {
        type: 'none',
        speed: 0.7,
        amount: 1,
      },
      hover: {
        effect: 'trail',
        strength: prefersReduced.matches ? 0 : 0.55,
        radius: 0.35,
        edgeSafe: false,
      },
    };

    const urlFor = (slideIndex) =>
      mobileQuery.matches ? slides[slideIndex].mobile : slides[slideIndex].desktop;

    const showPoster = (url) => {
      const source = livingHero.querySelector('source');
      const poster = livingHero.querySelector('img');
      if (source) source.srcset = url;
      if (poster) poster.src = url;
    };

    const preload = (url) =>
      new Promise((resolve, reject) => {
        const image = new Image();
        image.addEventListener('load', () => resolve(image), { once: true });
        image.addEventListener('error', () => reject(new Error(`No se pudo cargar ${url}`)), { once: true });
        image.src = url;
      });

    let pendingIndex = 0;
    let pendingVersion = 0;
    let switchPromise = null;
    const mountHero = (nextIndex) => {
      pendingIndex = nextIndex;
      pendingVersion++;
      if (switchPromise) return switchPromise;

      let processedVersion = 0;
      let targetVersion = pendingVersion;
      switchPromise = (async () => {
        try {
          const { mountStudio } = await import('asciify-engine/studio');
          while (!disposed) {
            targetVersion = pendingVersion;
            const targetIndex = pendingIndex;
            const url = urlFor(targetIndex);
            if (player && url === playerUrl) {
              index = targetIndex;
              processedVersion = targetVersion;
              if (pendingVersion === targetVersion) break;
              continue;
            }

            await preload(url);
            if (disposed) break;

            const replaceScene = async () => {
              if (player) {
                player.destroy();
                player = null;
                playerUrl = null;
              }
              showPoster(url);
              const nextPlayer = await mountStudio(heroCanvas, url, {
                settings: heroSettings,
                maxDimension: 960,
                maxCells: 16000,
                fps: 24,
                adaptive: true,
                onError: (error) => console.error('No se pudo iniciar el hero Studio.', error),
              });
              if (disposed) {
                nextPlayer.destroy();
                return;
              }
              player = nextPlayer;
              playerUrl = url;
              if (document.hidden || !heroIsVisible || prefersReduced.matches) player.pause(true);
              index = targetIndex;
              if (placeTag) placeTag.textContent = slides[targetIndex].label;
              livingHero.classList.add('is-live');
            };

            if (player && webglReady && !prefersReduced.matches) {
              const heroWave = waveTransition(livingHero, {
                direction: 'radial',
                mark: 'ascii',
                palette: 'glass',
                cellSize: 8,
                duration: 920,
                refraction: 0.76,
                turbulence: 0.38,
                chromatic: 0.24,
                bloom: 0.32,
              });
              try {
                await heroWave.swap(replaceScene, {
                  direction: 'radial',
                  origin: { x: livingHero.clientWidth / 2, y: livingHero.clientHeight / 2 },
                });
              } finally {
                heroWave.destroy();
              }
            } else {
              await replaceScene();
            }

            processedVersion = targetVersion;
            if (pendingIndex === targetIndex && urlFor(targetIndex) === playerUrl) break;
          }
        } catch (error) {
          console.error('No se pudo montar la imagen del hero Studio.', error);
          if (!player) livingHero.classList.remove('is-live');
          processedVersion = targetVersion;
        }
      })().finally(() => {
        switchPromise = null;
        if (!disposed && processedVersion < pendingVersion) {
          mountHero(pendingIndex);
        }
      });

      return switchPromise;
    };

    const stopCycle = () => {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    };
    const startCycle = () => {
      if (prefersReduced.matches || slides.length < 2 || timer || document.hidden || !heroIsVisible) return;
      timer = window.setInterval(() => {
        mountHero((index + 1) % slides.length);
      }, 15000);
    };
    const onVisibilityChange = () => {
      if (document.hidden) {
        stopCycle();
        player?.pause(true);
      } else {
        if (!prefersReduced.matches) player?.pause(false);
        startCycle();
      }
    };
    const onViewportChange = () => {
      mountHero(index);
    };

    mobileQuery.addEventListener('change', onViewportChange);
    document.addEventListener('visibilitychange', onVisibilityChange);

    let heroObserver = null;
    if ('IntersectionObserver' in window) {
      heroObserver = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          heroIsVisible = true;
          startCycle();
          if (!prefersReduced.matches) player?.pause(false);
        } else {
          heroIsVisible = false;
          stopCycle();
          player?.pause(true);
        }
      });
      heroObserver.observe(livingHero);
    }

    mountHero(0).then(startCycle);
    handles.push({
      destroy() {
        disposed = true;
        stopCycle();
        heroObserver?.disconnect();
        document.removeEventListener('visibilitychange', onVisibilityChange);
        mobileQuery.removeEventListener('change', onViewportChange);
        player?.destroy();
        player = null;
        playerUrl = null;
        livingHero.classList.remove('is-live');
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
