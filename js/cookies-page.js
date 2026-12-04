// ===== MaxSolving — page cookies =====
(function () {
  'use strict';

  const button = document.getElementById('open-cookie-settings');
  if (!button) return;

  button.addEventListener('click', function () {
    if (typeof window.openCookieSettings === 'function') {
      window.openCookieSettings();
    }
  });
})();
