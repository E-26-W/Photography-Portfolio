/**
 * branding.js
 * Expand/collapse brand detail panels on branding.html.
 *
 * DOM structure (each card is immediately followed by its own panel):
 *   [card-plntd]   [panel-plntd  ← grid-column:1/-1]
 *   [card-ppremium][panel-ppremium ← grid-column:1/-1]
 *   [card-darco]   [panel-darco  ← grid-column:1/-1]
 *   [card-samiha]  [panel-samiha ← grid-column:1/-1]
 *
 * On desktop (2-col grid) each panel spans both columns and renders
 * below the row that contains its card — naturally correct thanks to
 * CSS Grid auto-placement.
 *
 * On mobile (1-col) each panel appears directly below its card because
 * it immediately follows it in DOM order.
 *
 * No JS repositioning required for either layout.
 */

(function () {
  'use strict';

  /* ── Project data ─────────────────────────────────── */
  const DATA = {
    'card-plntd': {
      wordmark: 'PLNTD',
      tagline:  'Healthy Food',
      sector:   'Food &amp; Wellness',
      service:  'Brand Photography &amp; Visual Identity',
      scope: [
        'Brand photography for packaging and marketing materials',
        'Product hero shots for digital and print campaigns',
        'Lifestyle imagery aligned with the healthy-living concept',
        'Art direction and visual tone development',
      ],
    },
    'card-ppremium': {
      wordmark: 'P PREMIUM',
      tagline:  'Gym',
      sector:   'Fitness &amp; Wellness',
      service:  'Brand Photography &amp; Gym Visual Identity',
      scope: [
        'Gym facility and equipment photography',
        'Athlete and trainer portrait sessions',
        'Social media and campaign content creation',
        'Premium brand positioning through imagery',
      ],
    },
    'card-darco': {
      wordmark: 'Darco',
      tagline:  'Real Estate L.L.C',
      sector:   'Real Estate &amp; Property',
      service:  'Brand Photography &amp; Corporate Identity',
      scope: [
        'Architectural and property photography',
        'Corporate portraits and team photography',
        'Visual content for marketing collateral',
        'Consistent brand imagery across print and digital',
      ],
    },
    'card-samiha': {
      wordmark: 'S',
      tagline:  'Dr. Samiha Lutfi Medical Centers',
      sector:   'Healthcare &amp; Medical',
      service:  'Medical Brand Photography &amp; Visual Identity',
      scope: [
        'Medical center interior and facility photography',
        'Professional portrait photography for medical staff',
        'Patient-facing marketing and communications imagery',
        'Brand visual language development',
      ],
    },
  };

  /* ── Map card id → panel id ───────────────────────── */
  const PANEL_OF = {
    'card-plntd':    'panel-plntd',
    'card-ppremium': 'panel-ppremium',
    'card-darco':    'panel-darco',
    'card-samiha':   'panel-samiha',
  };

  /* ── DOM refs ─────────────────────────────────────── */
  const cards = Array.from(document.querySelectorAll('.brand-card'));
  if (!cards.length) return;

  /* ── State ────────────────────────────────────────── */
  let openCardId = null;

  /* ── Build panel inner HTML ───────────────────────── */
  function buildHTML(cardId) {
    const d = DATA[cardId];
    if (!d) return '';
    const items = d.scope.map(s => `<li>${s}</li>`).join('');
    return `
      <div class="brand-detail__identity">
        <p class="brand-detail__wordmark">${d.wordmark}</p>
        <p class="brand-detail__tagline">${d.tagline}</p>
        <div class="brand-detail__meta">
          <div class="brand-detail__meta-row">
            <span class="brand-detail__meta-label">Sector</span>
            <span class="brand-detail__meta-value">${d.sector}</span>
          </div>
          <div class="brand-detail__meta-row">
            <span class="brand-detail__meta-label">Service</span>
            <span class="brand-detail__meta-value">${d.service}</span>
          </div>
        </div>
      </div>
      <div class="brand-detail__scope">
        <p class="brand-detail__scope-title">Scope of Work</p>
        <ul class="brand-detail__scope-items">${items}</ul>
      </div>
      <p class="brand-detail__ready-note">
        Project assets are in preparation. The full case study — including campaign
        photography and brand visuals — will be published here when available.
      </p>`;
  }

  /* ── Arrow icon toggle ────────────────────────────── */
  function setArrow(card, open) {
    const arrowOpen  = card.querySelector('.cta-arrow-open');
    const arrowClose = card.querySelector('.cta-arrow-close');
    if (arrowOpen)  arrowOpen.style.display  = open ? 'none'   : '';
    if (arrowClose) arrowClose.style.display = open ? ''       : 'none';
  }

  /* ── Open a panel ─────────────────────────────────── */
  function openPanel(cardId) {
    const panelId = PANEL_OF[cardId];
    const panel   = document.getElementById(panelId);
    const content = document.getElementById(panelId + '-content');
    const card    = document.getElementById(cardId);
    if (!panel || !content || !card) return;

    content.innerHTML = buildHTML(cardId);
    panel.classList.add('is-visible');
    panel.setAttribute('aria-hidden', 'false');
    card.classList.add('is-open');
    card.setAttribute('aria-expanded', 'true');
    setArrow(card, true);

    openCardId = cardId;

    // Scroll into view after transition starts
    requestAnimationFrame(() => {
      setTimeout(() => panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
    });
  }

  /* ── Close a panel ────────────────────────────────── */
  function closePanel(cardId) {
    const panelId = PANEL_OF[cardId];
    const panel   = document.getElementById(panelId);
    const card    = document.getElementById(cardId);
    if (panel) {
      panel.classList.remove('is-visible');
      panel.setAttribute('aria-hidden', 'true');
    }
    if (card) {
      card.classList.remove('is-open');
      card.setAttribute('aria-expanded', 'false');
      setArrow(card, false);
    }
  }

  /* ── Close all open panels ────────────────────────── */
  function closeAll() {
    if (openCardId) closePanel(openCardId);
    openCardId = null;
  }

  /* ── Handle card activation ───────────────────────── */
  function activate(card) {
    const cardId = card.id;
    const isOpen = openCardId === cardId;

    if (isOpen) {
      closeAll();
      return;
    }

    closeAll();
    openPanel(cardId);
  }

  /* ── Init: set initial arrow state (close arrow hidden) */
  cards.forEach(card => {
    setArrow(card, false);

    card.addEventListener('click', () => activate(card));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate(card);
      }
    });
  });

})();
