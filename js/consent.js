// ===== MaxSolving — consentement cookies / RGPD =====
// Consent Mode v2 : la mesure reste désactivée tant que l'utilisateur n'a pas accepté.
(function () {
  'use strict';

  const STORAGE_KEY = 'maxsolving_cookie_consent';
  const CONSENT_VERSION = '2026-12';

  function updateConsent(granted) {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: granted ? 'granted' : 'denied'
      });
    }
  }

  function readConsent() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed.version !== CONSENT_VERSION) return null;
      return parsed.value === 'granted' ? 'granted' : 'denied';
    } catch (error) {
      return null;
    }
  }

  function saveConsent(value) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ value: value, version: CONSENT_VERSION, date: new Date().toISOString() })
      );
    } catch (error) {
      // localStorage peut être indisponible en navigation privée.
    }
  }

  function hideBanner() {
    const banner = document.getElementById('cookie-banner');
    if (banner) {
      banner.classList.add('cookie-banner--hidden');
      setTimeout(() => banner.remove(), 250);
    }
  }

  function choose(value) {
    saveConsent(value);
    updateConsent(value === 'granted');
    window.trackEvent?.('consent_update', { consent: value });
    hideBanner();
  }

  function showBanner() {
    if (document.getElementById('cookie-banner')) return;

    const banner = document.createElement('div');
    banner.id = 'cookie-banner';
    banner.className = 'cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-live', 'polite');
    banner.setAttribute('aria-label', 'Gestion des cookies');
    banner.innerHTML = `
      <div class="cookie-banner__content">
        <p class="cookie-banner__title">Cookies et mesure d'audience</p>
        <p class="cookie-banner__text">
          Nous utilisons Google Analytics pour comprendre comment le site est utilisé.
          Aucun cookie de mesure n'est posé sans votre accord.
          <a href="/cookies/">En savoir plus</a>.
        </p>
      </div>
      <div class="cookie-banner__actions">
        <button type="button" class="cookie-banner__btn cookie-banner__btn--ghost" data-consent="denied">Refuser</button>
        <button type="button" class="cookie-banner__btn cookie-banner__btn--primary" data-consent="granted">Tout accepter</button>
      </div>
    `;

    banner.addEventListener('click', function (event) {
      const button = event.target.closest('[data-consent]');
      if (!button) return;
      choose(button.getAttribute('data-consent'));
    });

    document.body.appendChild(banner);
  }

  // Permet de rouvrir le choix depuis la page /cookies/.
  window.openCookieSettings = function () {
    hideBanner();
    setTimeout(showBanner, 200);
  };

  const existing = readConsent();
  if (existing) {
    updateConsent(existing === 'granted');
  } else {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', showBanner, { once: true });
    } else {
      showBanner();
    }
  }
})();
