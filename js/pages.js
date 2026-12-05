// ===== MaxSolving — interactions des pages internes =====
(function () {
  'use strict';

  function menuElements() {
    return {
      menu: document.getElementById('mobile-nav'),
      button: document.getElementById('menu-toggle')
    };
  }

  const ICON_OPEN = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>';
  const ICON_CLOSE = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>';

  function setMenu(open) {
    const { menu, button } = menuElements();
    if (!menu || !button) return;

    menu.classList.toggle('is-open', open);
    button.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    button.innerHTML = open ? ICON_CLOSE : ICON_OPEN;

    if (open) {
      menu.querySelector('a')?.focus();
    }
  }

  window.toggleMobileMenu = function () {
    const { menu } = menuElements();
    if (!menu) return;
    setMenu(!menu.classList.contains('is-open'));
  };

  function initMenu() {
    const { menu, button } = menuElements();
    if (!menu || !button) return;

    button.addEventListener('click', function () {
      setMenu(!menu.classList.contains('is-open'));
    });

    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menu.classList.contains('is-open')) {
        setMenu(false);
        button.focus();
      }
    });

    window.matchMedia('(min-width: 901px)').addEventListener('change', function (event) {
      if (event.matches) setMenu(false);
    });
  }

  function initPortfolioFilters() {
    const buttons = document.querySelectorAll('[data-filter]');
    const cards = document.querySelectorAll('[data-category]');
    if (!buttons.length || !cards.length) return;

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        const filter = button.getAttribute('data-filter');

        buttons.forEach(function (item) {
          item.classList.toggle('is-active', item === button);
          item.setAttribute('aria-pressed', String(item === button));
        });

        cards.forEach(function (card) {
          const categories = (card.getAttribute('data-category') || '').split(/\s+/);
          const visible = filter === 'all' || categories.includes(filter);
          card.hidden = !visible;
        });
      });
    });
  }

  function initYears() {
    document.querySelectorAll('[data-year]').forEach(function (node) {
      node.textContent = new Date().getFullYear();
    });
  }

  function initShareButtons() {
    document.querySelectorAll('[data-copy-url]').forEach(function (button) {
      button.addEventListener('click', async function () {
        const url = button.getAttribute('data-copy-url') || window.location.href;
        const original = button.textContent;
        try {
          await navigator.clipboard.writeText(url);
          button.textContent = 'Lien copié ✓';
          setTimeout(function () {
            button.textContent = original;
          }, 2200);
        } catch (error) {
          /* presse-papiers indisponible */
        }
      });
    });
  }

  function init() {
    initMenu();
    initPortfolioFilters();
    initYears();
    initShareButtons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
