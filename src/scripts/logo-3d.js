/* =========================================================
   LOGO 3D — SVG stroke draw-in + Interactive 3D tilt
   Preserves the exact #bannerLogo3d behavior & reduced-motion
   ========================================================= */

function initBannerLogoDraw(prefersReduced) {
  const paths = Array.from(
    document.querySelectorAll(
      '.brand-mark .logo-svg path, .banner-logo-inner .banner-logo-svg path'
    )
  );
  if (!paths.length) return;
  if (document.documentElement.getAttribute('data-logo-draw-animated') === 'true') return;
  document.documentElement.setAttribute('data-logo-draw-animated', 'true');

  if (prefersReduced) {
    paths.forEach((p) => {
      p.style.strokeDashoffset = '0';
      p.style.fill = 'var(--fg)';
    });
    return;
  }

  paths.forEach((path, i) => {
    const len = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 2000;
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = `${len}`;
    path.style.fill = 'transparent';
    path.style.strokeLinecap = 'round';
    path.style.strokeLinejoin = 'round';

    const drawDelay = 120 + i * 180;
    const drawAnim = path.animate(
      [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
      {
        duration: 1100,
        delay: drawDelay,
        easing: 'cubic-bezier(0.45, 0, 0.2, 1)',
        fill: 'forwards',
      }
    );

    drawAnim.onfinish = () => {
      path.style.strokeDashoffset = '0';
      path.animate(
        [{ fill: 'transparent' }, { fill: 'var(--fg)' }],
        {
          duration: 450,
          easing: 'ease-in',
          fill: 'forwards',
        }
      ).onfinish = () => {
        path.style.fill = 'var(--fg)';
      };
    };
  });
}

export function initLogo3d() {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  initBannerLogoDraw(motionQuery.matches);

  const container = document.getElementById('bannerLogo3d');
  if (!container) return;

  const inner = container.querySelector('.banner-logo-inner');
  if (!inner) return;

  const banner = document.getElementById('banner');
  const MAX_TILT = 22;
  const SCALE_HOVER = 1.06;
  const LERP_SPEED = 0.12;
  const RETURN_SPEED = 0.06;

  let targetRotX = 0;
  let targetRotY = 0;
  let currentRotX = 0;
  let currentRotY = 0;
  let isHovering = false;
  let animFrame = null;
  let idleTimeout = null;

  if (motionQuery.matches) {
    inner.classList.remove('idle');
    return;
  }

  inner.classList.add('idle');

  const lerp = (a, b, t) => a + (b - a) * t;

  function animate() {
    const speed = isHovering ? LERP_SPEED : RETURN_SPEED;
    currentRotX = lerp(currentRotX, targetRotX, speed);
    currentRotY = lerp(currentRotY, targetRotY, speed);

    const scale = isHovering ? SCALE_HOVER : 1;
    inner.style.transform =
      `rotateX(${currentRotX.toFixed(2)}deg) ` +
      `rotateY(${currentRotY.toFixed(2)}deg) ` +
      `scale3d(${scale}, ${scale}, 1)`;

    const gradientAngle = Math.atan2(currentRotY, -currentRotX) * (180 / Math.PI) + 135;
    const gradientIntensity = Math.min(
      0.25,
      ((Math.abs(currentRotX) + Math.abs(currentRotY)) / (MAX_TILT * 2)) * 0.25
    );
    inner.style.setProperty('--grad-angle', `${gradientAngle.toFixed(0)}deg`);
    inner.style.setProperty('--grad-intensity', gradientIntensity.toFixed(3));

    const delta = Math.abs(currentRotX - targetRotX) + Math.abs(currentRotY - targetRotY);
    if (delta > 0.05 || isHovering) {
      animFrame = requestAnimationFrame(animate);
    } else {
      animFrame = null;
      currentRotX = 0;
      currentRotY = 0;
      inner.style.transform = '';
    }
  }

  function startAnimating() {
    if (!animFrame) {
      animFrame = requestAnimationFrame(animate);
    }
  }

  const trackArea = banner || container;

  trackArea.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const areaRect = trackArea.getBoundingClientRect();

    const normX = (e.clientX - centerX) / (areaRect.width / 2);
    const normY = (e.clientY - centerY) / (areaRect.height / 2);
    const clampedX = Math.max(-1, Math.min(1, normX));
    const clampedY = Math.max(-1, Math.min(1, normY));

    targetRotY = clampedX * MAX_TILT;
    targetRotX = -clampedY * MAX_TILT;

    inner.classList.remove('idle');
    clearTimeout(idleTimeout);
    isHovering = true;
    startAnimating();
  });

  trackArea.addEventListener('mouseleave', () => {
    isHovering = false;
    targetRotX = 0;
    targetRotY = 0;
    startAnimating();
    idleTimeout = setTimeout(() => {
      if (!isHovering) inner.classList.add('idle');
    }, 1500);
  });

  container.addEventListener('mouseenter', () => {
    inner.classList.remove('idle');
    clearTimeout(idleTimeout);
    isHovering = true;
    startAnimating();
  });

  let touchActive = false;
  container.addEventListener(
    'touchstart',
    (e) => {
      touchActive = true;
      inner.classList.remove('idle');
      isHovering = true;
      handleTouch(e);
      startAnimating();
    },
    { passive: true }
  );

  container.addEventListener(
    'touchmove',
    (e) => {
      if (touchActive) handleTouch(e);
    },
    { passive: true }
  );

  container.addEventListener('touchend', () => {
    touchActive = false;
    isHovering = false;
    targetRotX = 0;
    targetRotY = 0;
    startAnimating();
    idleTimeout = setTimeout(() => {
      inner.classList.add('idle');
    }, 1500);
  });

  function handleTouch(e) {
    if (!e.touches.length) return;
    const touch = e.touches[0];
    const rect = container.getBoundingClientRect();
    const normX = ((touch.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((touch.clientY - rect.top) / rect.height - 0.5) * 2;
    targetRotY = normX * MAX_TILT;
    targetRotX = -normY * MAX_TILT;
  }
}
