/**
 * Laith Abu Tafsh – Photography Portfolio
 * theme.js  ·  Dark / Light Mode Controller
 * ─────────────────────────────────────────────────────────
 * Flow:
 *   1. A tiny inline <script> in each page's <head> reads
 *      localStorage and adds class="dark" to <html> BEFORE
 *      first paint → zero flash of wrong theme.
 *   2. This file runs after the DOM is ready, wires the
 *      toggle button, and syncs aria attributes + icons.
 *   3. prefers-color-scheme is checked only as the initial
 *      default when no localStorage value exists yet.
 *
 * Key:  localStorage  'lat-theme'  →  'dark' | 'light'
 * Root: class "dark" on <html>  →  dark-mode.css overrides fire
 * ─────────────────────────────────────────────────────────
 */

(function () {
  'use strict';

  /* ── Constants ── */
  var STORAGE_KEY = 'lat-theme';
  var DARK_CLASS = 'dark';
  var ANIM_CLASS = 'theme-anim';
  var ANIM_DURATION = 400; /* ms – must match dark-mode.css transition */

  var root = document.documentElement;
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var animTimer = null;

  /* ── Helpers ── */
  function isDark() {
    return root.classList.contains(DARK_CLASS);
  }

  function persist(dark) {
    try {
      localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light');
    } catch (e) {
      /* Private-browsing mode: preference won't survive reload, but
         the toggle still works for the current session. */
    }
  }

  /**
   * Apply theme, optionally animate the colour transition.
   * @param {boolean} dark
   * @param {boolean} [animate=false]
   */
  function setTheme(dark, animate) {
    if (animate && !REDUCED) {
      /* Add animation class then remove it after the transition ends */
      root.classList.add(ANIM_CLASS);
      if (animTimer) clearTimeout(animTimer);
      animTimer = setTimeout(function () {
        root.classList.remove(ANIM_CLASS);
        animTimer = null;
      }, ANIM_DURATION);
    }

    if (dark) {
      root.classList.add(DARK_CLASS);
    } else {
      root.classList.remove(DARK_CLASS);
    }

    persist(dark);
    syncAllButtons();
  }

  /**
   * Sync every #theme-toggle on the page (there is only one,
   * but guard against future duplicates).
   */
  function syncAllButtons() {
    var btns = document.querySelectorAll('#theme-toggle');
    var dark = isDark();

    btns.forEach(function (btn) {
      /* aria-pressed = true means "dark mode is currently active" */
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');

      if (dark) {
        btn.setAttribute('aria-label', 'Switch to light mode');
        btn.title = 'Switch to light mode';
      } else {
        btn.setAttribute('aria-label', 'Switch to dark mode');
        btn.title = 'Switch to dark mode';
      }
    });
  }

  /* ── Initialise ── */

  /*
   * The inline head script already set class="dark" if needed.
   * If no preference was saved AND the OS prefers dark, apply dark
   * now (first-visit default respects system preference).
   */
  (function applyInitialTheme() {
    var saved = '';
    try { saved = localStorage.getItem(STORAGE_KEY) || ''; } catch (e) { }

    if (!saved) {
      var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) {
        root.classList.add(DARK_CLASS);
        /* Don't persist yet – user hasn't expressed explicit intent */
      }
    }
    /* If saved === 'dark' the head script already added the class.
       If saved === 'light' the head script did nothing (class absent). */
  })();

  /* Sync button state to whatever the head script already applied */
  syncAllButtons();

  /* ── Wire the toggle button ── */
  var btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.addEventListener('click', function () {
      setTheme(!isDark(), true /* animate */);
    });

    /* Keyboard support: Space is already handled by click on <button>,
       but Enter is not on Firefox for <button type="button">, guard: */
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setTheme(!isDark(), true);
      }
    });
  }

  /*
   * Listen for OS-level preference changes (e.g. user switches
   * system to dark while the tab is open).  Only react when the
   * user has not explicitly set a preference via the button.
   */
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
    var saved = '';
    try { saved = localStorage.getItem(STORAGE_KEY) || ''; } catch (err) { }
    if (!saved) {
      /* No explicit user choice – follow OS */
      setTheme(e.matches, false);
    }
  });

})();
