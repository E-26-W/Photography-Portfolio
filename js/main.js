/**
 * Laith Abu Tafsh – Photography Portfolio
 * main.js – Shared JavaScript
 * ─────────────────────────────────────────
 * 1.  Dynamic copyright year
 * 2.  Sticky header + scroll class
 * 3.  Mobile navigation toggle
 * 4.  Active nav link (JS fallback)
 * 5.  Portfolio category filter
 * 6.  Scroll-reveal animation
 * 7.  Contact form validation
 * 8.  Utilities
 */

'use strict';

/* ─────────────────────────────────────────────────────────
   1. Dynamic copyright year
   ───────────────────────────────────────────────────────── */
(function setCopyrightYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
})();


/* ─────────────────────────────────────────────────────────
   2. Sticky header – add .scrolled class on scroll
   ───────────────────────────────────────────────────────── */
(function initStickyHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;

  function update() {
    header.classList.toggle('scrolled', window.scrollY > 10);
  }

  window.addEventListener('scroll', update, { passive: true });
  update(); // run once on load
})();


/* ─────────────────────────────────────────────────────────
   3. Mobile navigation toggle
   ───────────────────────────────────────────────────────── */
(function initMobileNav() {
  const header = document.getElementById('site-header');
  const toggle = header && header.querySelector('.nav-toggle');
  const nav = header && header.querySelector('.main-nav');
  if (!header || !toggle || !nav) return;

  function openNav() {
    header.classList.add('nav-open');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden'; // prevent background scroll
  }

  function closeNav() {
    header.classList.remove('nav-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  toggle.addEventListener('click', function () {
    header.classList.contains('nav-open') ? closeNav() : openNav();
  });

  // Close on nav link click
  nav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeNav);
  });

  // Close on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header.classList.contains('nav-open')) closeNav();
  });
})();


/* ─────────────────────────────────────────────────────────
   4. Active nav link – JS fallback
   HTML already sets .active on the right <a>; this ensures
   the class is correct if the user arrives via JS navigation.
   ───────────────────────────────────────────────────────── */
(function setActiveNavLink() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  const links = document.querySelectorAll('.main-nav a');

  links.forEach(function (link) {
    const href = link.getAttribute('href');
    if (href === page) {
      link.classList.add('active');
    } else {
      // Don't remove hard-coded active class set in HTML for other pages;
      // only clean up if the href clearly doesn't match.
      if (href !== page) link.classList.remove('active');
    }
  });
})();


/* ─────────────────────────────────────────────────────────
   5. Portfolio category filter
   Only runs on pages containing .filter-btn elements.
   ───────────────────────────────────────────────────────── */
(function initPortfolioFilter() {
  const btns = document.querySelectorAll('.filter-btn');
  const grid = document.getElementById('gallery-grid');
  const emptyEl = document.getElementById('gallery-empty');
  if (!btns.length || !grid) return;

  function getItems() {
    return grid.querySelectorAll('.gallery-item');
  }

  function applyFilter(filter) {
    const items = getItems();
    let visible = 0;

    items.forEach(function (item) {
      const match = filter === 'all' || item.dataset.category === filter;
      item.style.display = match ? '' : 'none';
      if (match) visible++;
    });

    // Show / hide empty state
    if (emptyEl) {
      if (visible === 0) {
        emptyEl.classList.add('visible');
        emptyEl.classList.remove('visually-hidden');
      } else {
        emptyEl.classList.remove('visible');
        emptyEl.classList.add('visually-hidden');
      }
    }
  }

  btns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      btns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      applyFilter(btn.dataset.filter);
    });
  });

  // Run once to handle the default "All" state
  applyFilter('all');
})();


/* ─────────────────────────────────────────────────────────
   6. Scroll-reveal
   Adds .is-visible to elements with class .reveal when
   they enter the viewport.
   ───────────────────────────────────────────────────────── */
(function initReveal() {
  const targets = document.querySelectorAll('.reveal');
  if (!targets.length) return;

  // Add .reveal to common section elements automatically
  const autoRevealSelectors = [
    '.section-header',
    '.feature-item',
    '.about-teaser-image',
    '.about-teaser-text',
    '.timeline-item',
    '.approach-item',
    '.gear-category',
    '.skill-item',
    '.gallery-item',
  ];

  autoRevealSelectors.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el, i) {
      el.classList.add('reveal');
      // Stagger siblings within the same parent
      const delay = Math.min(i % 4, 3); // cap at 3
      if (delay > 0) el.classList.add('reveal-delay-' + delay);
    });
  });

  // Re-collect after auto-add
  const allTargets = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    // Fallback for very old browsers
    allTargets.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
  );

  allTargets.forEach(function (el) { observer.observe(el); });
})();


/* ─────────────────────────────────────────────────────────
   7. Contact form validation
   ───────────────────────────────────────────────────────── */
(function initContactForm() {
  const form = document.querySelector('.contact-form');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearErrors(form);

    const name = form.querySelector('#name');
    const email = form.querySelector('#email');
    const message = form.querySelector('#message');
    let valid = true;

    if (!name || !name.value.trim()) {
      showError(name, 'Please enter your name.');
      valid = false;
    }

    if (!email || !isValidEmail(email.value.trim())) {
      showError(email, 'Please enter a valid email address.');
      valid = false;
    }

    if (!message || !message.value.trim()) {
      showError(message, 'Please enter a message.');
      valid = false;
    }

    if (valid) {
      // TODO: replace with real submission (fetch POST / third-party service)
      showSuccess(form, 'Thank you! Your message has been sent. I\'ll be in touch soon.');
      form.reset();
    }
  });
})();


/* ─────────────────────────────────────────────────────────
   8. Utilities
   ───────────────────────────────────────────────────────── */

/** Basic email format check */
function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/**
 * Show inline error on a form field.
 * @param {HTMLElement} field
 * @param {string}      message
 */
function showError(field, message) {
  if (!field) return;
  field.setAttribute('aria-invalid', 'true');
  field.classList.add('input-error');

  const err = document.createElement('span');
  err.className = 'form-error';
  err.setAttribute('role', 'alert');
  err.textContent = message;
  field.insertAdjacentElement('afterend', err);
}

/**
 * Remove all error states from a form.
 * @param {HTMLFormElement} form
 */
function clearErrors(form) {
  form.querySelectorAll('.form-error').forEach(function (el) { el.remove(); });
  form.querySelectorAll('[aria-invalid]').forEach(function (el) {
    el.removeAttribute('aria-invalid');
    el.classList.remove('input-error');
  });
}

/**
 * Append a success message to the form.
 * @param {HTMLFormElement} form
 * @param {string}          message
 */
function showSuccess(form, message) {
  const existing = form.querySelector('.form-success');
  if (existing) existing.remove();

  const p = document.createElement('p');
  p.className = 'form-success';
  p.setAttribute('role', 'status');
  p.textContent = message;
  form.appendChild(p);

  // Auto-remove after 8 seconds
  setTimeout(function () { if (p.parentNode) p.remove(); }, 8000);
}
