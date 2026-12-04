// ===== MaxSolving — éléments d'interface communs =====
(function () {
  'use strict';

  function addSkipLink() {
    if (document.querySelector('.skip-link')) return;
    const link = document.createElement('a');
    link.className = 'skip-link';
    link.href = '#main-content';
    link.textContent = 'Aller au contenu principal';
    document.body.insertBefore(link, document.body.firstChild);
  }

  function addMobileCta() {
    if (document.querySelector('.mobile-cta-bar')) return;
    const bar = document.createElement('div');
    bar.className = 'mobile-cta-bar';
    bar.innerHTML = `
      <a href="/devis/" class="mobile-cta-bar__primary">Devis gratuit</a>
      <a href="https://wa.me/21626067067" target="_blank" rel="noopener noreferrer" class="mobile-cta-bar__secondary" aria-label="Discuter sur WhatsApp">
        WhatsApp
      </a>
    `;
    document.body.appendChild(bar);
  }

  function markCurrentNav() {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    document.querySelectorAll('nav a[href]').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('http') || href.startsWith('#') || href.startsWith('mailto') || href.startsWith('tel')) return;
      const target = href.replace(/\/+$/, '') || '/';
      if (target === path || (target !== '/' && path.startsWith(target + '/'))) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('nav-current');
      }
    });
  }

  // Fermer le menu mobile avec Échap.
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    const menu = document.getElementById('mobile-menu');
    if (menu && menu.classList.contains('open') && typeof window.toggleMobileMenu === 'function') {
      window.toggleMobileMenu();
    }
  });

  // Fermer les modales avec Échap.
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (typeof window.closeProjectModal === 'function') {
      const modal = document.getElementById('project-modal');
      if (modal && !modal.classList.contains('hidden')) window.closeProjectModal();
    }
    if (typeof window.closeSarahModal === 'function') {
      const sarah = document.getElementById('sarah-modal');
      if (sarah && !sarah.classList.contains('hidden')) window.closeSarahModal();
    }
  });

  function init() {
    addSkipLink();
    addMobileCta();
    markCurrentNav();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
