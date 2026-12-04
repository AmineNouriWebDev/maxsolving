// ===== MaxSolving — formulaire de devis en 3 étapes =====
(function () {
  'use strict';

  const WEBHOOK = 'https://n8n.deposark.com/webhook/devis-maxsolving';
  let currentStep = 1;

  function stepNode(number) {
    return document.querySelector(`.form-step[data-step="${number}"]`);
  }

  function setStep(number) {
    currentStep = number;

    document.querySelectorAll('.form-step').forEach(function (node) {
      node.hidden = Number(node.getAttribute('data-step')) !== number;
    });

    document.querySelectorAll('.devis-progress__item').forEach(function (item, index) {
      item.classList.toggle('is-active', index + 1 <= number);
    });

    const bar = document.getElementById('devis-progress-bar');
    if (bar) bar.style.width = (number / 3) * 100 + '%';

    const title = document.getElementById('devis-step-title');
    const titles = {
      1: 'Votre projet',
      2: 'Vos besoins',
      3: 'Vos coordonnées'
    };
    if (title) title.textContent = titles[number];

    const current = stepNode(number);
    current?.querySelector('input, select, textarea, button')?.focus({ preventScroll: true });
    document.getElementById('devis-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function markInvalid(field, invalid) {
    if (!field) return;
    field.classList.toggle('is-invalid', invalid);
    field.setAttribute('aria-invalid', invalid ? 'true' : 'false');
  }

  function validateStep(number) {
    let valid = true;

    if (number === 1) {
      const type = document.getElementById('devis-type');
      const budget = document.getElementById('devis-budget');
      const modele = document.querySelector('input[name="modele_service"]:checked');

      markInvalid(type, !type?.value);
      markInvalid(budget, !budget?.value);
      if (!type?.value || !budget?.value || !modele) valid = false;
    }

    if (number === 2) {
      const description = document.getElementById('devis-description');
      markInvalid(description, !description?.value.trim());
      if (!description?.value.trim()) valid = false;
    }

    if (number === 3) {
      const nom = document.getElementById('devis-nom');
      const email = document.getElementById('devis-email');
      const consent = document.getElementById('devis-consent');
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email?.value.trim() || '');

      markInvalid(nom, !nom?.value.trim());
      markInvalid(email, !emailOk);
      if (!nom?.value.trim() || !emailOk || !consent?.checked) valid = false;
    }

    if (!valid) {
      const status = document.getElementById('devis-page-status');
      if (status) {
        status.textContent = 'Merci de compléter les champs obligatoires avant de continuer.';
        status.className = 'form-status is-error';
        status.hidden = false;
      }
    }

    return valid;
  }

  function prefill() {
    let preset = null;
    try {
      preset = JSON.parse(sessionStorage.getItem('maxsolving_devis_preset') || 'null');
    } catch (error) {
      preset = null;
    }

    const params = new URLSearchParams(window.location.search);
    const modele = params.get('modele') || preset?.modele_service;
    if (modele) {
      const radio = document.querySelector(`input[name="modele_service"][value="${CSS.escape(modele)}"]`);
      if (radio) radio.checked = true;
    }

    if (preset?.coordonnees?.nom) {
      const nom = document.getElementById('devis-nom');
      if (nom) nom.value = preset.coordonnees.nom;
    }
    if (preset?.coordonnees?.email) {
      const email = document.getElementById('devis-email');
      if (email) email.value = preset.coordonnees.email;
    }
  }

  function collect() {
    return {
      form_type: 'devis',
      source: 'page-devis-maxsolving',
      type_projet: document.getElementById('devis-type')?.value || '',
      budget: document.getElementById('devis-budget')?.value || '',
      delai: document.getElementById('devis-delai')?.value || '',
      modele_service: document.querySelector('input[name="modele_service"]:checked')?.value || '',
      fonctionnalites: Array.from(document.querySelectorAll('input[name="fonctionnalites"]:checked')).map(function (input) {
        return input.value;
      }),
      description: document.getElementById('devis-description')?.value.trim() || '',
      objectif: document.getElementById('devis-objectif')?.value.trim() || '',
      nom: document.getElementById('devis-nom')?.value.trim() || '',
      entreprise: document.getElementById('devis-entreprise')?.value.trim() || '',
      email: document.getElementById('devis-email')?.value.trim() || '',
      telephone: document.getElementById('devis-telephone')?.value.trim() || '',
      site_actuel: document.getElementById('devis-site')?.value.trim() || '',
      consentement: document.getElementById('devis-consent')?.checked ? 'Oui' : 'Non',
      url_page: window.location.href,
      date_soumission: new Date().toISOString()
    };
  }

  function init() {
    const form = document.getElementById('devis-form');
    if (!form) return;

    prefill();

    form.querySelectorAll('[data-next]').forEach(function (button) {
      button.addEventListener('click', function () {
        if (validateStep(currentStep)) setStep(Math.min(3, currentStep + 1));
      });
    });

    form.querySelectorAll('[data-prev]').forEach(function (button) {
      button.addEventListener('click', function () {
        setStep(Math.max(1, currentStep - 1));
      });
    });

    form.addEventListener('submit', async function (event) {
      event.preventDefault();

      if (document.getElementById('devis-website')?.value) return;
      if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;

      const submit = form.querySelector('button[type="submit"]');
      const status = document.getElementById('devis-page-status');
      const original = submit.textContent;

      submit.disabled = true;
      submit.textContent = 'Envoi en cours…';
      if (status) status.hidden = true;

      try {
        const response = await fetch(WEBHOOK, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(collect())
        });

        if (!response.ok) throw new Error('HTTP ' + response.status);

        try {
          sessionStorage.removeItem('maxsolving_devis_preset');
        } catch (error) {
          // ignoré
        }

        if (window.trackEvent) {
          window.trackEvent('devis_submit', {
            budget: document.getElementById('devis-budget')?.value || '',
            type_projet: document.getElementById('devis-type')?.value || ''
          });
        }

        window.location.href = '/merci/?type=devis';
      } catch (error) {
        console.error('Devis:', error);
        if (status) {
          status.innerHTML =
            'Envoi impossible pour le moment. Réessayez ou contactez-nous directement : ' +
            '<a href="mailto:contact@maxsolving.com">contact@maxsolving.com</a> · ' +
            '<a href="https://wa.me/21626067067" target="_blank" rel="noopener noreferrer">WhatsApp</a>.';
          status.className = 'form-status is-error';
          status.hidden = false;
        }
      } finally {
        submit.disabled = false;
        submit.textContent = original;
      }
    });

    // Retire l'état d'erreur dès que l'utilisateur corrige.
    form.addEventListener('input', function (event) {
      markInvalid(event.target, false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
