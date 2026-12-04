// ===== MaxSolving — interactions des pages internes =====
(function () {
  'use strict';

  function menuElements() {
    return {
      menu: document.getElementById('mobile-nav'),
      button: document.getElementById('menu-toggle')
    };
  }

  function setMenu(open) {
    const { menu, button } = menuElements();
    if (!menu || !button) return;

    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');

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

    window.matchMedia('(min-width: 861px)').addEventListener('change', function (event) {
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

  function init() {
    initMenu();
    initPortfolioFilters();
    initYears();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
