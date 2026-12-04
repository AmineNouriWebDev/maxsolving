// ===== MaxSolving — formulaire de contact =====
(function () {
  'use strict';

  const WEBHOOK = 'https://n8n.deposark.com/webhook/contact-maxsolving';

  function setStatus(node, message, type) {
    if (!node) return;
    node.textContent = message;
    node.className = 'form-status ' + (type === 'success' ? 'is-success' : 'is-error');
    node.hidden = false;
  }

  function init() {
    const form = document.getElementById('contact-page-form');
    if (!form) return;

    const status = document.getElementById('contact-page-status');
    const subject = document.getElementById('contact-page-sujet');
    const params = new URLSearchParams(window.location.search);
    const requestedSubject = params.get('sujet') || params.get('service');

    if (requestedSubject && subject && !subject.value) {
      const match = Array.from(subject.options).find(function (option) {
        return option.value.toLowerCase() === requestedSubject.toLowerCase();
      });
      if (match) subject.value = match.value;
    }

    form.addEventListener('submit', async function (event) {
      event.preventDefault();

      if (document.getElementById('contact-page-website')?.value) return;

      const submit = form.querySelector('button[type="submit"]');
      const original = submit.textContent;
      const data = {
        form_type: 'contact',
        source: 'page-contact-maxsolving',
        nom: document.getElementById('contact-page-nom')?.value.trim() || '',
        email: document.getElementById('contact-page-email')?.value.trim() || '',
        telephone: document.getElementById('contact-page-tel')?.value.trim() || '',
        entreprise: document.getElementById('contact-page-entreprise')?.value.trim() || '',
        sujet: subject?.value || '',
        message: document.getElementById('contact-page-message')?.value.trim() || '',
        consentement: document.getElementById('contact-page-consent')?.checked ? 'Oui' : 'Non',
        url_page: window.location.href,
        date_soumission: new Date().toISOString()
      };

      // Champs de compatibilité avec le pipeline n8n existant (email + CRM).
      data.description = data.message;
      data.objectif = data.sujet;
      data.modele_service_label = 'Contact — ' + data.sujet;
      data.types_projet = ['Contact'];
      data.budget = 'Non applicable';
      data.delai = 'Non applicable';

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);

      if (!data.nom || !emailOk || !data.message) {
        setStatus(status, 'Merci de renseigner votre nom, un email valide et votre message.', 'error');
        return;
      }

      if (data.consentement !== 'Oui') {
        setStatus(status, 'Merci d’accepter l’utilisation de vos informations pour répondre à votre demande.', 'error');
        return;
      }

      submit.disabled = true;
      submit.textContent = 'Envoi en cours…';
      if (status) status.hidden = true;

      try {
        const response = await fetch(WEBHOOK, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });

        if (!response.ok) throw new Error('HTTP ' + response.status);

        if (window.trackEvent) window.trackEvent('contact_submit', { source: 'page-contact' });
        window.location.href = '/merci/?type=contact';
      } catch (error) {
        console.error('Contact:', error);
        setStatus(
          status,
          'Envoi impossible pour le moment. Écrivez-nous à contact@maxsolving.com ou sur WhatsApp au +216 26 067 067.',
          'error'
        );
      } finally {
        submit.disabled = false;
        submit.textContent = original;
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
