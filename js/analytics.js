// ===== MaxSolving — suivi des conversions (GA4) =====
// Léger, sans dépendance. Les événements respectent le Consent Mode v2.
(function () {
  'use strict';

  window.trackEvent = function (name, params) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', name, params || {});
      } else if (window.dataLayer) {
        window.dataLayer.push({ event: name, ...(params || {}) });
      }
    } catch (error) {
      // Le tracking ne doit jamais casser le parcours utilisateur.
      console.warn('Analytics:', error);
    }
  };

  function closestLink(target) {
    return target && target.closest ? target.closest('a') : null;
  }

  document.addEventListener('click', function (event) {
    const link = closestLink(event.target);
    if (!link) return;

    const href = link.getAttribute('href') || '';
    const label = (link.getAttribute('aria-label') || link.textContent || '')
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 80);

    if (href.startsWith('tel:')) {
      window.trackEvent('phone_click', { link_text: label });
    } else if (href.includes('wa.me')) {
      window.trackEvent('whatsapp_click', { link_text: label });
    } else if (href.startsWith('mailto:')) {
      window.trackEvent('email_click', { link_text: label });
    } else if (/\.pdf($|\?)/i.test(href)) {
      window.trackEvent('pdf_download', { file_name: href.split('/').pop() });
    } else if (href === '/devis/' || href.startsWith('/devis/?')) {
      window.trackEvent('devis_cta_click', { link_text: label });
    } else if (href === '/contact/') {
      window.trackEvent('contact_cta_click', { link_text: label });
    }
  }, { passive: true });

  // Ouverture de Sarah
  document.addEventListener('click', function (event) {
    if (event.target.closest && event.target.closest('#sarah-bubble')) {
      window.trackEvent('sarah_open', { page: window.location.pathname });
    }
  }, { passive: true });
})();
