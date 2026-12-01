/**
 * Laith Abu Tafsh – Photography Portfolio
 * motion.js  ·  Immersive Motion Design System
 * ─────────────────────────────────────────────────────────
 * Sections:
 *  1.  Motion Preference Gate
 *  2.  Custom Cursor
 *  3.  Page Transition
 *  4.  Scroll Progress Indicator
 *  5.  Header Hide / Show on Scroll Direction
 *  6.  Hero Cinematic Entrance
 *  7.  Scroll-Reveal Observer
 *  8.  Parallax (Hero image + light section parallax)
 *  9.  Gallery Filter Animation
 * 10.  Timeline Stagger
 * 11.  Form Micro-interactions
 * 12.  Intro Strip / CTA Strip Observer
 * ─────────────────────────────────────────────────────────
 * Design rules:
 *  - Never animate width/height; use transform/opacity/clip-path.
 *  - rAF only where continuous tracking is needed (cursor, parallax).
 *  - Every feature is guarded: no errors if the element is absent.
 *  - prefers-reduced-motion disables all JS-driven motion.
 * ─────────────────────────────────────────────────────────
 */

'use strict';

/* ─────────────────────────────────────────────────────────
   1.  Motion Preference Gate
   ───────────────────────────────────────────────────────── */
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Fine-pointer gate (true = desktop with real cursor)
const HAS_FINE_POINTER = window.matchMedia('(hover: hover) and (pointer: fine)').matches;


/* ─────────────────────────────────────────────────────────
   2.  Custom Cursor
   ───────────────────────────────────────────────────────── */
(function initCursor() {
  if (!HAS_FINE_POINTER || REDUCED_MOTION) return;

  /* ── Build DOM ── */
  const dot  = document.createElement('div');
  const ring = document.createElement('div');
  dot.className  = 'cursor-dot';
  ring.className = 'cursor-ring';
  ring.setAttribute('aria-hidden', 'true');
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(ring);
  document.body.appendChild(dot);

  /* ── Position tracking ── */
  let mouseX = -100, mouseY = -100;  // start off-screen
  let ringX  = -100, ringY  = -100;
  let rafId  = null;

  // Dot follows cursor exactly (set via rAF for no jank)
  // Ring lags behind with lerp
  const LERP = 0.12; // 0–1; lower = more lag

  function lerp(a, b, t) { return a + (b - a) * t; }

  function animateCursor() {
    ringX = lerp(ringX, mouseX, LERP);
    ringY = lerp(ringY, mouseY, LERP);

    dot.style.transform  = `translate(calc(${mouseX}px - 50%), calc(${mouseY}px - 50%))`;
    ring.style.transform = `translate(calc(${ringX}px - 50%), calc(${ringY}px - 50%))`;

    rafId = requestAnimationFrame(animateCursor);
  }

  document.addEventListener('mousemove', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    document.body.classList.remove('cursor-hidden');
  });

  document.addEventListener('mouseleave', function () {
    document.body.classList.add('cursor-hidden');
  });

  document.addEventListener('mouseenter', function () {
    document.body.classList.remove('cursor-hidden');
  });

  /* ── Press state ── */
  document.addEventListener('mousedown', function () {
    document.body.classList.add('cursor-pressed');
  });
  document.addEventListener('mouseup', function () {
    document.body.classList.remove('cursor-pressed');
  });

  /* ── Hover states ── */
  // Links & buttons → cursor-hover
  const hoverTargets = 'a, button, [role="button"], .filter-btn, label, select';
  document.addEventListener('mouseover', function (e) {
    if (e.target.closest(hoverTargets)) {
      document.body.classList.add('cursor-hover');
    }
  });
  document.addEventListener('mouseout', function (e) {
    if (e.target.closest(hoverTargets)) {
      document.body.classList.remove('cursor-hover');
    }
  });

  // Images / gallery items → cursor-image with text label
  const imageTargets = '.feature-item, .gallery-item, .hero-image-frame, .about-teaser-image, .timeline-image';
  document.addEventListener('mouseover', function (e) {
    const target = e.target.closest(imageTargets);
    if (target) {
      document.body.classList.remove('cursor-hover');
      document.body.classList.add('cursor-image');
      // Set text based on context
      const text = target.closest('.gallery-item') ? 'VIEW' : 'EXPLORE';
      ring.setAttribute('data-cursor-text', text);
    }
  });
  document.addEventListener('mouseout', function (e) {
    if (e.target.closest(imageTargets)) {
      document.body.classList.remove('cursor-image');
      ring.removeAttribute('data-cursor-text');
    }
  });

  /* ── Start loop ── */
  animateCursor();
})();


/* ─────────────────────────────────────────────────────────
   3.  Page Transition
   ───────────────────────────────────────────────────────── */
(function initPageTransition() {
  if (REDUCED_MOTION) return;

  /* Build the overlay panel */
  const panel = document.createElement('div');
  panel.className = 'page-transition';
  panel.setAttribute('aria-hidden', 'true');
  document.body.appendChild(panel);

  /* Page load — panel slides away */
  function revealPage() {
    // Small delay so the browser has painted
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        panel.classList.add('is-out');
      });
    });
  }

  if (document.readyState === 'complete') {
    revealPage();
  } else {
    window.addEventListener('load', revealPage);
  }

  /* Outgoing click — panel sweeps in, then browser navigates */
  document.addEventListener('click', function (e) {
    const link = e.target.closest('a[href]');
    if (!link) return;

    const href   = link.getAttribute('href');
    const target = link.getAttribute('target');

    // Skip: external, anchors, new tab, mailto/tel, JS
    if (
      !href ||
      href.startsWith('#') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('javascript:') ||
      href.startsWith('http') ||
      href.startsWith('//') ||
      target === '_blank'
    ) return;

    e.preventDefault();

    // Remove outgoing class, add incoming
    panel.classList.remove('is-out');
    panel.classList.add('is-in', 'is-loading');

    setTimeout(function () {
      window.location.href = href;
    }, 600); // matches --dur-cinema
  });

  // Browser back/forward — reset panel
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      panel.classList.remove('is-in', 'is-loading');
      revealPage();
    }
  });
})();


/* ─────────────────────────────────────────────────────────
   4.  Scroll Progress Indicator
   ───────────────────────────────────────────────────────── */
(function initScrollProgress() {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  function updateProgress() {
    const scrollTop  = window.scrollY;
    const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
    const progress   = docHeight > 0 ? scrollTop / docHeight : 0;
    document.documentElement.style.setProperty('--scroll-progress', progress);
  }

  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
})();


/* ─────────────────────────────────────────────────────────
   5.  Header Hide / Show on Scroll Direction
   ───────────────────────────────────────────────────────── */
(function initHeaderScroll() {
  const header = document.getElementById('site-header');
  if (!header) return;

  let lastY      = 0;
  let ticking    = false;
  const THRESHOLD = 80; // px scrolled before hiding

  function update() {
    const y = window.scrollY;
    // Always show at top
    if (y < THRESHOLD) {
      header.classList.remove('nav-hidden');
    } else if (y > lastY + 4) {
      // Scrolling down — hide header (unless mobile nav is open)
      if (!header.classList.contains('nav-open')) {
        header.classList.add('nav-hidden');
      }
    } else if (y < lastY - 4) {
      // Scrolling up — reveal header
      header.classList.remove('nav-hidden');
    }
    lastY   = y;
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
})();


/* ─────────────────────────────────────────────────────────
   6.  Hero Cinematic Entrance
   ───────────────────────────────────────────────────────── */
(function initHeroEntrance() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  /* Split h1 into word-wrapped spans for per-word animation */
  const h1 = hero.querySelector('h1');
  if (h1) {
    const html = h1.innerHTML;
    // Preserve <br> tags; wrap each word
    const withSpans = html.replace(/(<br\s*\/?>)|(\S+)/g, function (match, br, word) {
      if (br) return br;
      return `<span class="word"><span class="word-inner">${word}</span></span>`;
    });
    h1.innerHTML = withSpans;

    // Stagger each word's transition delay
    h1.querySelectorAll('.word-inner').forEach(function (el, i) {
      el.style.transitionDelay = (0.3 + i * 0.08) + 's';
    });
  }

  if (REDUCED_MOTION) {
    // Skip animations — make everything visible immediately
    ['.hero-label', 'h1', '.hero-sub', '.hero-actions', '.hero-image-frame', '.hero-image-accent']
      .forEach(function (sel) {
        const el = hero.querySelector(sel);
        if (el) el.style.opacity = '1';
      });
    return;
  }

  /* Trigger entrance on next frame (after page transition panel clears) */
  function triggerEntrance() {
    const label   = hero.querySelector('.hero-label');
    const h1El    = hero.querySelector('h1');
    const sub     = hero.querySelector('.hero-sub');
    const actions = hero.querySelector('.hero-actions');
    const frame   = hero.querySelector('.hero-image-frame');
    const accent  = hero.querySelector('.hero-image-accent');

    if (label)   label.classList.add('m-hero-ready');
    if (h1El)    h1El.classList.add('m-hero-ready');
    if (sub)     sub.classList.add('m-hero-ready');
    if (actions) actions.classList.add('m-hero-ready');
    if (frame)   frame.classList.add('m-hero-ready');
    if (accent)  accent.classList.add('m-hero-ready');
  }

  // Wait for page-transition panel to clear (~700ms) + a small buffer
  const delay = REDUCED_MOTION ? 0 : 700;
  setTimeout(triggerEntrance, delay);
})();


/* ─────────────────────────────────────────────────────────
   7.  Scroll-Reveal Observer
   ───────────────────────────────────────────────────────── */
(function initScrollReveal() {
  if (!('IntersectionObserver' in window)) {
    // Fallback: show everything immediately
    document.querySelectorAll('.m-reveal, .m-reveal-fade, .m-reveal-left, .m-reveal-right, .m-reveal-scale, .m-reveal-image, .m-reveal-image-up, .m-stagger, .m-stagger-sm')
      .forEach(function (el) { el.classList.add('m-visible'); });
    return;
  }

  if (REDUCED_MOTION) {
    document.querySelectorAll('[class*="m-reveal"], .m-stagger, .m-stagger-sm')
      .forEach(function (el) { el.classList.add('m-visible'); });
    return;
  }

  /* Auto-assign reveal classes to common elements */
  const autoMap = [
    // [selector, class-to-add, observe-parent?]
    ['.page-banner .section-label',  'm-reveal',       false],
    ['.page-banner h1',               'm-reveal',       false],
    ['.page-banner-sub',              'm-reveal',       false],
    ['.section-header',               'm-reveal',       false],
    ['.about-text h2',                'm-reveal-left',  false],
    ['.about-text .about-lead',       'm-reveal',       false],
    ['.about-text p',                 'm-reveal',       false],
    ['.about-text .btn',              'm-reveal',       false],
    ['.about-image',                  'm-reveal-scale', false],
    ['.about-teaser-image',           'm-reveal-image', false],
    ['.about-teaser-text',            'm-reveal-right', false],
    ['.featured-grid',                'm-stagger',      false],
    ['.approach-grid',                'm-stagger',      false],
    ['.gear-grid',                    'm-stagger',      false],
    ['.skills-list',                  'm-stagger-sm',   false],
    ['.vision-content h2',            'm-reveal',       false],
    ['.vision-columns',               'm-stagger',      false],
    ['.contact-info',                 'm-reveal-left',  false],
    ['.contact-form-wrap',            'm-reveal-right', false],
    ['.footer-brand',                 'm-reveal',       false],
    ['.footer-nav',                   'm-reveal',       false],
    ['.footer-copy',                  'm-reveal',       false],
  ];

  autoMap.forEach(function (entry) {
    document.querySelectorAll(entry[0]).forEach(function (el) {
      if (!el.classList.contains('m-reveal') &&
          !el.classList.contains('m-reveal-fade') &&
          !el.classList.contains('m-reveal-left') &&
          !el.classList.contains('m-reveal-right') &&
          !el.classList.contains('m-reveal-scale') &&
          !el.classList.contains('m-reveal-image') &&
          !el.classList.contains('m-reveal-image-up') &&
          !el.classList.contains('m-stagger') &&
          !el.classList.contains('m-stagger-sm')) {
        el.classList.add(entry[1]);
      }
    });
  });

  /* Gallery items get image-reveal */
  document.querySelectorAll('.gallery-item').forEach(function (el) {
    el.classList.add('m-reveal-scale');
  });

  /* Observe everything */
  const revealClasses = [
    '.m-reveal',
    '.m-reveal-fade',
    '.m-reveal-left',
    '.m-reveal-right',
    '.m-reveal-scale',
    '.m-reveal-image',
    '.m-reveal-image-up',
    '.m-stagger',
    '.m-stagger-sm',
    '.intro-strip',
    '.cta-strip',
    '.timeline',
  ];

  const targets = document.querySelectorAll(revealClasses.join(', '));

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('m-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -48px 0px' }
  );

  targets.forEach(function (el) { observer.observe(el); });
})();


/* ─────────────────────────────────────────────────────────
   8.  Parallax
   Hero image parallax on scroll + mouse.
   Light parallax on sections.
   ───────────────────────────────────────────────────────── */
(function initParallax() {
  if (REDUCED_MOTION) return;

  const heroFrame = document.querySelector('.hero-image-frame');
  if (!heroFrame) return;

  /* ── Scroll parallax on hero image ── */
  let scrollTicking = false;

  function updateHeroParallax() {
    const scrollY  = window.scrollY;
    const offset   = scrollY * 0.18; // intensity — keep subtle
    heroFrame.style.setProperty('--parallax-offset', offset + 'px');

    // Also translate the inner image or video
    const img = heroFrame.querySelector('img, video, .img-placeholder');
    if (img) img.style.transform = `translateY(${offset * 0.4}px) scale(1.08)`;

    scrollTicking = false;
  }

  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      requestAnimationFrame(updateHeroParallax);
      scrollTicking = true;
    }
  }, { passive: true });

  /* ── Mouse parallax on hero (subtle depth shift) ── */
  const hero = document.querySelector('.hero');
  if (!hero) return;

  let mouseParallaxRaf = null;
  let targetMX = 0, targetMY = 0;
  let currentMX = 0, currentMY = 0;

  hero.addEventListener('mousemove', function (e) {
    const rect = hero.getBoundingClientRect();
    // Normalize -0.5 to 0.5
    targetMX = (e.clientX - rect.left) / rect.width  - 0.5;
    targetMY = (e.clientY - rect.top)  / rect.height - 0.5;

    if (!mouseParallaxRaf) {
      mouseParallaxRaf = requestAnimationFrame(animateMouseParallax);
    }
  });

  hero.addEventListener('mouseleave', function () {
    // Spring back to center
    targetMX = 0;
    targetMY = 0;
  });

  function animateMouseParallax() {
    currentMX += (targetMX - currentMX) * 0.06;
    currentMY += (targetMY - currentMY) * 0.06;

    const heroText = hero.querySelector('.hero-text');
    if (heroText) {
      /* Subtle shift — less than before because text now fills the whole viewport */
      heroText.style.transform = `translate(${currentMX * -4}px, ${currentMY * -3}px)`;
    }

    const img = heroFrame.querySelector('img, video, .img-placeholder');
    if (img) {
      const baseScale = window.scrollY > 0 ? 1.08 : 1.06;
      img.style.transform = `translate(${currentMX * 14}px, ${currentMY * 10}px) scale(${baseScale})`;
    }

    const accent = document.querySelector('.hero-image-accent');
    if (accent) {
      accent.style.transform = `translate(${currentMX * -20}px, ${currentMY * -16}px)`;
    }

    // Keep animating while there's delta
    const dist = Math.abs(targetMX - currentMX) + Math.abs(targetMY - currentMY);
    if (dist > 0.001) {
      mouseParallaxRaf = requestAnimationFrame(animateMouseParallax);
    } else {
      mouseParallaxRaf = null;
    }
  }
})();


/* ─────────────────────────────────────────────────────────
   9.  Gallery Filter Animation
   Overrides the basic filter in main.js with animated version.
   ───────────────────────────────────────────────────────── */
(function initAnimatedFilter() {
  const btns    = document.querySelectorAll('.filter-btn');
  const grid    = document.getElementById('gallery-grid');
  const emptyEl = document.getElementById('gallery-empty');
  if (!btns.length || !grid) return;

  function applyFilter(filter) {
    const items   = Array.from(grid.querySelectorAll('.gallery-item'));
    const toHide  = items.filter(function (i) { return filter !== 'all' && i.dataset.category !== filter; });
    const toShow  = items.filter(function (i) { return filter === 'all' || i.dataset.category === filter; });

    if (REDUCED_MOTION) {
      toHide.forEach(function (i) { i.style.display = 'none'; });
      toShow.forEach(function (i) { i.style.display = ''; });
      updateEmpty(toShow.length);
      return;
    }

    // 1. Animate out items that don't match
    toHide.forEach(function (item) {
      item.classList.add('is-hiding');
      setTimeout(function () {
        item.style.display = 'none';
        item.classList.remove('is-hiding');
      }, 200);
    });

    // 2. Animate in matching items (after hide completes)
    setTimeout(function () {
      toShow.forEach(function (item, i) {
        item.style.display = '';
        item.classList.remove('is-hiding');
        item.classList.add('is-showing');
        item.style.animationDelay = (i * 0.04) + 's';
        setTimeout(function () {
          item.classList.remove('is-showing');
          item.style.animationDelay = '';
        }, 500);
      });
      updateEmpty(toShow.length);
    }, REDUCED_MOTION ? 0 : 220);
  }

  function updateEmpty(visibleCount) {
    if (!emptyEl) return;
    if (visibleCount === 0) {
      emptyEl.classList.add('visible');
      emptyEl.classList.remove('visually-hidden');
    } else {
      emptyEl.classList.remove('visible');
      emptyEl.classList.add('visually-hidden');
    }
  }

  btns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      btns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      applyFilter(btn.dataset.filter);
    });
  });

  applyFilter('all');
})();


/* ─────────────────────────────────────────────────────────
   10.  Timeline Stagger
   ───────────────────────────────────────────────────────── */
(function initTimelineReveal() {
  const items = document.querySelectorAll('.timeline-item');
  if (!items.length) return;

  items.forEach(function (item, i) {
    item.style.setProperty('--timeline-delay', (i * 0.12) + 's');
  });

  if (REDUCED_MOTION) {
    items.forEach(function (item) { item.classList.add('m-visible'); });
    return;
  }

  if (!('IntersectionObserver' in window)) {
    items.forEach(function (item) { item.classList.add('m-visible'); });
    return;
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('m-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  items.forEach(function (item) { observer.observe(item); });
})();


/* ─────────────────────────────────────────────────────────
   11.  Form Micro-interactions
   ───────────────────────────────────────────────────────── */
(function initFormMotion() {
  const form = document.querySelector('.contact-form');
  if (!form) return;

  /* Shake animation on invalid fields */
  // We hook into the existing validation in main.js by observing
  // aria-invalid attribute mutations
  const observer = new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      if (mutation.attributeName === 'aria-invalid') {
        const field  = mutation.target;
        const group  = field.closest('.form-group');
        if (!group) return;

        if (field.getAttribute('aria-invalid') === 'true') {
          group.classList.add('has-error');
          // Remove after animation
          setTimeout(function () { group.classList.remove('has-error'); }, 500);
        }
      }
    });
  });

  form.querySelectorAll('input, textarea').forEach(function (field) {
    observer.observe(field, { attributes: true });
  });

  /* Floating label — input line expand on focus */
  form.querySelectorAll('.form-group input, .form-group textarea').forEach(function (field) {
    field.addEventListener('focus', function () {
      field.closest('.form-group').classList.add('is-focused');
    });
    field.addEventListener('blur', function () {
      field.closest('.form-group').classList.remove('is-focused');
    });
  });
})();


/* ─────────────────────────────────────────────────────────
   12.  Intro Strip & CTA Strip
   (covered by the general scroll-reveal observer in §7,
    but we also handle the timeline line draw here)
   ───────────────────────────────────────────────────────── */
(function initTimelineLine() {
  const timeline = document.querySelector('.timeline');
  if (!timeline || REDUCED_MOTION) return;

  if (!('IntersectionObserver' in window)) {
    timeline.classList.add('m-visible');
    return;
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          timeline.classList.add('m-visible');
          observer.unobserve(timeline);
        }
      });
    },
    { threshold: 0.05 }
  );

  observer.observe(timeline);
})();
