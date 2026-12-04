// ===== MaxSolving — PWA (service worker + installation) =====
(function () {
  'use strict';

  const isSecure =
    window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  if (!('serviceWorker' in navigator) || !isSecure) return;

  let deferredPrompt = null;
  let installButton = null;

  function track(name, params) {
    if (typeof window.trackEvent === 'function') {
      window.trackEvent(name, params || {});
    }
  }

  function isStandalone() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  }

  function ensureInstallButton() {
    if (installButton) return installButton;
    if (isStandalone()) return null;

    installButton = document.createElement('button');
    installButton.type = 'button';
    installButton.id = 'pwa-install';
    installButton.className = 'pwa-install';
    installButton.innerHTML =
      '<span aria-hidden="true">↓</span><span>Installer l’application</span>';
    installButton.setAttribute('aria-label', 'Installer l’application MaxSolving');
    installButton.hidden = true;

    const footer = document.querySelector('.footer-bottom');
    if (footer) {
      footer.appendChild(installButton);
    } else {
      document.body.appendChild(installButton);
    }

    installButton.addEventListener('click', async function () {
      if (!deferredPrompt) return;

      track('pwa_install_prompt', { page: window.location.pathname });
      deferredPrompt.prompt();

      try {
        const choice = await deferredPrompt.userChoice;
        track('pwa_install', { outcome: choice.outcome });
      } catch (error) {
        /* ignoré */
      }

      deferredPrompt = null;
      installButton.hidden = true;
    });

    return installButton;
  }

  const registrationPromise = navigator.serviceWorker
    .register('/sw.js', { scope: '/' })
    .then(function (registration) {
      registration.addEventListener('updatefound', function () {
        const worker = registration.installing;
        if (!worker) return;

        worker.addEventListener('statechange', function () {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            track('pwa_update_available', { page: window.location.pathname });
            if (typeof window.showToast === 'function') {
              window.showToast('Mise à jour disponible. Rechargez la page.', 'info', 6000);
            }
          }
        });
      });

      return registration;
    })
    .catch(function (error) {
      console.warn('PWA: service worker non enregistré.', error);
    });

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    const button = ensureInstallButton();
    if (button) button.hidden = false;
    track('pwa_installable', { page: window.location.pathname });
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    if (installButton) installButton.hidden = true;
    track('pwa_installed', { page: window.location.pathname });
  });

  if (isStandalone()) {
    document.documentElement.classList.add('pwa-standalone');
  }

  window.maxsolvingPWA = {
    registration: registrationPromise,
    isStandalone: isStandalone
  };
})();
