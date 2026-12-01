/**
 * hero-video-switch.js
 * Assigns the correct video source to #hero-video based on viewport width,
 * then loads and plays it. Swaps the source if the breakpoint changes
 * (e.g. browser window is resized across the 768 px threshold).
 *
 * Rules:
 *  - Desktop (> 768 px) : video/compressed/hero-desktop.mp4   — compressed, ~18 MB
 *  - Mobile  (≤ 768 px) : video/compressed/hero-mobile.mp4    — compressed, ~8 MB
 *  - Only one source is loaded at a time.
 *  - When prefers-reduced-motion is active: no source is loaded and no
 *    playback occurs. If the preference is later removed, the correct
 *    source is applied immediately.
 */

'use strict';

(function initHeroVideo() {

  /* ── 1. Guard: element must exist on this page ── */
  var video = document.getElementById('hero-video');
  if (!video) return;

  /* ── 2. Live motion-preference query ── */
  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ── 3. Breakpoint query ── */
  var mobileQuery = window.matchMedia('(max-width: 768px)');

  /* ── 4. Source map ── */
  var SRC_DESKTOP = 'video/compressed/hero-desktop.mp4';
  var SRC_MOBILE  = 'video/compressed/hero-mobile.mp4';

  /* ── 5. Core: assign source, load, play ── */
  function applySource() {
    /* If the user currently prefers reduced motion: stop any playback,
       clear the source so no data is fetched, and bail out. */
    if (motionQuery.matches) {
      video.pause();
      video.removeAttribute('src');
      video.load(); /* abort any in-progress fetch */
      return;
    }

    var newSrc = mobileQuery.matches ? SRC_MOBILE : SRC_DESKTOP;

    /* Skip reload when the correct source is already set */
    if (video.getAttribute('src') === newSrc) return;

    video.setAttribute('src', newSrc);
    video.load();

    /* Attempt autoplay; browsers may silently block it */
    var playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(function () {
        /* Autoplay was prevented (browser policy or user gesture required).
           The video stays paused; it will play once the user interacts. */
      });
    }
  }

  /* ── 6. Initial assignment ── */
  applySource();

  /* ── 7. Re-evaluate when viewport crosses the 768 px breakpoint ── */
  function addListener(mql, fn) {
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', fn); /* modern browsers */
    } else if (typeof mql.addListener === 'function') {
      mql.addListener(fn);               /* Safari < 14 fallback */
    }
  }

  addListener(mobileQuery,  applySource);

  /* ── 8. Re-evaluate when the motion preference changes at the OS level ── */
  addListener(motionQuery, applySource);

})();
