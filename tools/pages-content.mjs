import {
  SITE,
  BRAND,
  EMAIL,
  PHONE_DISPLAY,
  WHATSAPP,
  ORG,
  OG_IMAGE,
  UPDATED,
  layout,
  breadcrumbs,
  breadcrumbSchema,
  faqBlock,
  faqSchema,
  ctaBand,
  url
} from './layout.mjs';
import { services } from './services.mjs';
import { projects } from './projects.mjs';
import { articles } from './articles.mjs';

const AREA = [
  { '@type': 'Country', name: 'Tunisie' },
  { '@type': 'Country', name: 'France' },
  { '@type': 'Country', name: 'Belgique' }
];

function webPageSchema(pathname, name, description, type = 'WebPage') {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': url(pathname) + '#webpage',
    url: url(pathname),
    name,
    description,
    isPartOf: { '@id': `${SITE}/#website` },
    about: { '@id': `${SITE}/#organization` },
    inLanguage: 'fr'
  };
}

function hero({ eyebrow, h1, lead, actions = '', points = [], crumbs }) {
  return `
  <section class="page-hero">
    <div class="container">
      ${crumbs ? breadcrumbs(crumbs) : ''}
      <span class="eyebrow">${eyebrow}</span>
      <h1>${h1}</h1>
      <p class="lead">${lead}</p>
      ${actions ? `<div class="hero-actions">${actions}</div>` : ''}
      ${points.length ? `<ul class="hero-points">${points.map((point) => `<li>${point}</li>`).join('')}</ul>` : ''}
    </div>
  </section>`;
}

function asideCta(title = 'Parlons de votre projet', text = 'Décrivez votre besoin en quelques lignes. Nous vous répondons sous 24h ouvrées avec une première estimation.') {
  return `
  <aside class="aside-card">
    <h2>${title}</h2>
    <p>${text}</p>
    <a class="btn btn--primary" href="/devis/">Demander un devis</a>
    <a class="btn btn--ghost" href="${WHATSAPP}" target="_blank" rel="noopener noreferrer">WhatsApp direct</a>
    <ul class="aside-list">
      <li><span>Réponse</span><strong>sous 24h</strong></li>
      <li><span>Zone</span><strong>Tunisie · France · Belgique</strong></li>
      <li><span>Langues</span><strong>FR · EN · AR</strong></li>
    </ul>
  </aside>`;
}

function serviceCard(service) {
  return `
  <a class="card card--link" href="/services/${service.slug}/">
    <span class="card__icon">${service.icon}</span>
    <h3>${service.name}</h3>
    <p>${service.lead}</p>
    <span class="card__link">Découvrir →</span>
  </a>`;
}

export function servicesPage() {
  const pathname = '/services/';
  const title = 'Services web & automation IA en Tunisie | MaxSolving';
  const description =
    'Services MaxSolving : création de sites web, e-commerce, automatisation IA, SEO et applications sur-mesure en Tunisie, France et Belgique. Devis gratuit sous 24h.';

  const body = `
  ${hero({
    crumbs: [{ name: 'Accueil', href: '/' }, { name: 'Services' }],
    eyebrow: 'Nos expertises',
    h1: 'Services web et automation IA pour les entreprises en <span class="grad">Tunisie</span>',
    lead:
      'Création de sites, boutiques en ligne, applications métier, SEO et automatisation : nous couvrons les besoins digitaux des PME, artisans, startups et indépendants.',
    actions: `
      <a class="btn btn--primary" href="/devis/">Demander un devis gratuit</a>
      <a class="btn btn--ghost" href="/portfolio/">Voir nos réalisations</a>`,
    points: ['Devis gratuit sous 24h', 'Accompagnement à distance', 'Tunisie · France · Belgique']
  })}

  <section class="section">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Cinq expertises complémentaires</span>
        <h2>Un interlocuteur unique pour votre présence digitale</h2>
        <p>Chaque mission peut être indépendante ou combinée : site web, acquisition, automatisation et application métier.</p>
        <div class="rule"></div>
      </div>
      <div class="grid grid--3">
        ${services.map(serviceCard).join('\n')}
        <a class="card card--link" href="/portfolio/">
          <span class="card__icon">PORT</span>
          <h3>Réalisations</h3>
          <p>Découvrez des sites vitrines, boutiques et applications livrés pour des clients en Tunisie et en Europe.</p>
          <span class="card__link">Voir le portfolio →</span>
        </a>
      </div>
    </div>
  </section>

  <section class="section section--alt">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Méthode</span>
        <h2>Un processus simple, sans jargon</h2>
        <p>Nous avançons par étapes courtes, avec des livrables clairs et des validations régulières.</p>
        <div class="rule"></div>
      </div>
      <div class="steps">
        <div class="step"><div><h3>Échange de cadrage</h3><p>Nous clarifions le besoin, les objectifs, les contraintes et le budget.</p></div></div>
        <div class="step"><div><h3>Proposition</h3><p>Vous recevez un périmètre détaillé, un planning et un devis lisible.</p></div></div>
        <div class="step"><div><h3>Production</h3><p>Design, développement et contenus avancent par itérations validées.</p></div></div>
        <div class="step"><div><h3>Mise en ligne</h3><p>Tests, SEO technique, analytics, sauvegardes et formation.</p></div></div>
        <div class="step"><div><h3>Suivi</h3><p>Maintenance, amélioration continue et nouvelles fonctionnalités si besoin.</p></div></div>
      </div>
    </div>
  </section>

  ${ctaBand()}`;

  return layout({
    pathname,
    title,
    description,
    body,
    schemas: [
      webPageSchema(pathname, title, description, 'CollectionPage'),
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Services MaxSolving',
        itemListElement: services.map((service, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: service.name,
          url: url(`/services/${service.slug}/`)
        }))
      },
      breadcrumbSchema([{ name: 'Accueil', href: '/' }, { name: 'Services', href: pathname }])
    ]
  });
}

export function servicePage(service) {
  const pathname = `/services/${service.slug}/`;
  const title = service.metaTitle;
  const description = service.description;
  const crumbs = [
    { name: 'Accueil', href: '/' },
    { name: 'Services', href: '/services/' },
    { name: service.name }
  ];

  const body = `
  ${hero({
    crumbs,
    eyebrow: service.eyebrow,
    h1: service.h1,
    lead: service.lead,
    actions: `
      <a class="btn btn--primary" href="/devis/">Demander un devis gratuit</a>
      <a class="btn btn--ghost" href="/portfolio/">Voir des exemples</a>`,
    points: ['Réponse sous 24h ouvrées', 'Devis détaillé et sans engagement', 'Accompagnement en Tunisie et à l’international']
  })}

  <section class="section">
    <div class="container split">
      <div class="prose">
        ${service.intro}
        ${service.sections.map((section) => `<h2>${section.title}</h2>${section.html}`).join('\n')}
      </div>
      ${asideCta()}
    </div>
  </section>

  <section class="section section--alt">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Ce que nous proposons</span>
        <h2>Des formules adaptées à votre stade de développement</h2>
        <p>Le périmètre est ajusté après l’échange de cadrage. Vous ne payez pas pour des fonctionnalités inutiles.</p>
        <div class="rule"></div>
      </div>
      <div class="grid grid--3">
        ${service.offers
          .map(
            (offer) => `<article class="card">
          <h3>${offer.title}</h3>
          <p>${offer.text}</p>
          <ul>${offer.points.map((point) => `<li>${point}</li>`).join('')}</ul>
        </article>`
          )
          .join('\n')}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Déroulé</span>
        <h2>Comment se passe la mission</h2>
        <div class="rule"></div>
      </div>
      <div class="steps">
        ${service.process
          .map((step) => `<div class="step"><div><h3>${step.title}</h3><p>${step.text}</p></div></div>`)
          .join('\n')}
      </div>
    </div>
  </section>

  <section class="section section--alt">
    <div class="container split">
      <div class="prose">
        <h2>Budget et délais</h2>
        <p>${service.pricing.intro}</p>
        <table>
          <tbody>
            ${service.pricing.rows.map((row) => `<tr><th>${row[0]}</th><td>${row[1]}</td></tr>`).join('')}
          </tbody>
        </table>
        <p class="small muted">Les montants sont indicatifs et exprimés en euros. Un devis personnalisé est établi après cadrage. Les délais dépendent de la disponibilité des contenus et des validations.</p>
      </div>
      ${asideCta('Besoin d’un budget précis ?', 'Nous établissons un devis détaillé après un échange de 20 à 30 minutes. Pas d’engagement, pas de frais cachés.')}
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">FAQ</span>
        <h2>Questions fréquentes</h2>
        <div class="rule"></div>
      </div>
      ${faqBlock(service.faq)}
    </div>
  </section>

  <section class="section section--alt">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Pour aller plus loin</span>
        <h2>Services et ressources associés</h2>
        <div class="rule"></div>
      </div>
      <div class="grid grid--3">
        ${service.related
          .map(
            (item) => `<a class="card card--link" href="${item.href}">
          <h3>${item.label}</h3>
          <span class="card__link">Consulter →</span>
        </a>`
          )
          .join('\n')}
      </div>
    </div>
  </section>

  ${ctaBand(
    'Prêt à avancer sur votre projet ?',
    'Environ 20 minutes suffisent pour comprendre votre besoin et vous proposer la prochaine étape.',
    'Obtenir mon devis'
  )}`;

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.serviceType,
    serviceType: service.serviceType,
    description: service.schemaDescription,
    url: url(pathname),
    provider: { '@id': `${SITE}/#organization` },
    areaServed: AREA
  };

  return layout({
    pathname,
    title,
    description,
    body,
    schemas: [
      webPageSchema(pathname, title, description),
      serviceSchema,
      faqSchema(service.faq),
      breadcrumbSchema(crumbs.map((item, index) => ({ ...item, href: index === 2 ? pathname : item.href })))
    ]
  });
}

function projectCard(project) {
  const detailHref = project.detail ? `/portfolio/${project.id}/` : null;
  return `
  <article class="project-card" data-category="${project.category}">
    <div class="project-card__media">
      <img src="${project.image}" alt="${project.name} — ${project.description}" loading="lazy" decoding="async" width="640" height="400" />
    </div>
    <div class="project-card__body">
      <span class="project-card__badge">${project.badge}</span>
      <h2>${project.name}</h2>
      <p>${project.description}</p>
      <div class="project-card__tags">${project.tech.map((tech) => `<span class="tag">${tech}</span>`).join('')}</div>
      <div class="project-card__actions">
        ${detailHref ? `<a href="${detailHref}">Étude de cas →</a>` : ''}
        <a href="${project.link}" target="_blank" rel="noopener noreferrer">Voir le site ↗</a>
      </div>
    </div>
  </article>`;
}

export function portfolioPage() {
  const pathname = '/portfolio/';
  const title = 'Portfolio | Sites web, e-commerce et applications — MaxSolving';
  const description =
    'Découvrez les réalisations de MaxSolving : sites vitrines, boutiques e-commerce, applications web et projets sur-mesure en Tunisie, France et Belgique.';

  const body = `
  ${hero({
    crumbs: [{ name: 'Accueil', href: '/' }, { name: 'Portfolio' }],
    eyebrow: 'Réalisations',
    h1: 'Des sites pensés pour <span class="grad">résoudre un problème</span>, pas juste pour remplir une page',
    lead:
      'Sites vitrines, boutiques en ligne et applications : chaque projet répond à un objectif concret. Parcourez une sélection de réalisations livrées pour des clients en Tunisie et en Europe.',
    actions: `
      <a class="btn btn--primary" href="/devis/">Lancer mon projet</a>
      <a class="btn btn--ghost" href="/services/">Découvrir nos services</a>`,
    points: ['20+ projets livrés', 'Sites vitrines & e-commerce', 'Clients en Tunisie et à l’international']
  })}

  <section class="section">
    <div class="container">
      <div class="filters" role="group" aria-label="Filtrer les réalisations">
        <button class="filter-btn is-active" type="button" data-filter="all" aria-pressed="true">Tout</button>
        <button class="filter-btn" type="button" data-filter="vitrine" aria-pressed="false">Sites vitrines</button>
        <button class="filter-btn" type="button" data-filter="ecommerce" aria-pressed="false">E-commerce</button>
      </div>
      <div class="project-grid">
        ${projects.map(projectCard).join('\n')}
      </div>
    </div>
  </section>

  ${ctaBand(
    'Votre projet peut être le prochain',
    'Décrivez votre activité et vos objectifs. Nous vous dirons ce qui est réaliste, utile et prioritaire.',
    'Demander un devis'
  )}`;

  return layout({
    pathname,
    title,
    description,
    body,
    schemas: [
      webPageSchema(pathname, title, description, 'CollectionPage'),
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Réalisations MaxSolving',
        itemListElement: projects.map((project, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: project.name,
          url: project.detail ? url(`/portfolio/${project.id}/`) : project.link
        }))
      },
      breadcrumbSchema([{ name: 'Accueil', href: '/' }, { name: 'Portfolio', href: pathname }])
    ]
  });
}

export function projectPage(project) {
  const pathname = `/portfolio/${project.id}/`;
  const title = `${project.name} — étude de cas | MaxSolving`;
  const description = project.description;
  const crumbs = [
    { name: 'Accueil', href: '/' },
    { name: 'Portfolio', href: '/portfolio/' },
    { name: project.name }
  ];

  const body = `
  ${hero({
    crumbs,
    eyebrow: `${project.badge} · ${project.sector}`,
    h1: project.h1,
    lead: project.lead,
    actions: `
      <a class="btn btn--primary" href="${project.link}" target="_blank" rel="noopener noreferrer">Voir le site ↗</a>
      <a class="btn btn--ghost" href="/devis/">Un projet similaire ?</a>`,
    points: project.tech
  })}

  <section class="section">
    <div class="container split">
      <div class="prose">
        <h2>Le contexte</h2>
        <p>${project.context}</p>
        <h2>Notre approche</h2>
        <p>${project.approach}</p>
        <h2>Fonctionnalités livrées</h2>
        <ul>${project.features.map((feature) => `<li>${feature}</li>`).join('')}</ul>
        <h2>Résultat</h2>
        <p>${project.result}</p>
        <p><a href="${project.link}" target="_blank" rel="noopener noreferrer">Consulter le site ${project.name} ↗</a></p>
      </div>
      <aside class="aside-card">
        <h2>Fiche projet</h2>
        <ul class="aside-list">
          <li><span>Secteur</span><strong>${project.sector}</strong></li>
          <li><span>Type</span><strong>${project.category === 'ecommerce' ? 'E-commerce' : 'Site vitrine'}</strong></li>
          <li><span>Technologies</span><strong>${project.tech.join(', ')}</strong></li>
        </ul>
        <a class="btn btn--primary" href="/devis/">Demander un devis</a>
        <a class="btn btn--ghost" href="/portfolio/">Tout le portfolio</a>
      </aside>
    </div>
  </section>

  <section class="section section--alt">
    <div class="container">
      <div class="project-shot">
        <img src="${project.image}" alt="Aperçu du site ${project.name}" loading="lazy" decoding="async" width="1200" height="750" />
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container split">
      <div class="prose">
        <h2>Ce type de projet vous intéresse ?</h2>
        <p>Chaque projet part d’un besoin réel. Si vous vous reconnaissez dans ce contexte, nous pouvons adapter l’approche à votre activité, votre budget et vos délais.</p>
        <p>Découvrez le service associé : <a href="${project.related}">en savoir plus</a>.</p>
      </div>
      ${asideCta('Parlons de votre projet', 'Un échange de 20 minutes suffit pour clarifier le périmètre et les prochaines étapes.')}
    </div>
  </section>

  ${ctaBand()}`;

  return layout({
    pathname,
    title,
    description,
    body,
    schemas: [
      webPageSchema(pathname, title, description),
      {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        name: project.name,
        description: project.description,
        url: url(pathname),
        image: SITE + project.image,
        creator: { '@id': `${SITE}/#organization` },
        about: project.sector,
        keywords: project.tech.join(', ')
      },
      breadcrumbSchema(crumbs.map((item, index) => ({ ...item, href: index === 2 ? pathname : item.href })))
    ]
  });
}

export function agencePage() {
  const pathname = '/agence/';
  const title = 'Agence web à Tunis | MaxSolving — équipe, méthode et valeurs';
  const description =
    'MaxSolving est une agence web et automation IA à Tunis. Découvrez notre méthode, nos valeurs et notre approche des projets digitaux en Tunisie, France et Belgique.';

  const faq = [
    {
      q: 'Où est basée l’agence MaxSolving ?',
      a: 'MaxSolving est basée à Tunis, en Tunisie. Nous travaillons à distance avec des clients en Tunisie, en France et en Belgique, avec des échanges par email, WhatsApp et visioconférence.'
    },
    {
      q: 'Travaillez-vous uniquement avec des entreprises tunisiennes ?',
      a: 'Non. Une grande partie de nos projets concerne des clients en France et en Belgique, notamment des sites vitrines, des boutiques en ligne et des automatisations.'
    },
    {
      q: 'Quelles technologies utilisez-vous ?',
      a: 'Nous choisissons selon le besoin : WordPress et WooCommerce pour les sites et boutiques, PHP/Laravel, React et Next.js pour les applications, et n8n pour les automatisations.'
    },
    {
      q: 'Comment se passe un projet à distance ?',
      a: 'Nous commençons par un échange de cadrage, puis nous envoyons une proposition détaillée. Les validations se font par visioconférence ou par écrit, avec des points réguliers et un accès aux versions de test.'
    }
  ];

  const body = `
  ${hero({
    crumbs: [{ name: 'Accueil', href: '/' }, { name: 'À propos' }],
    eyebrow: 'L’agence',
    h1: 'Une agence web à Tunis, proche de vos enjeux et exigeante sur l’exécution',
    lead:
      'MaxSolving conçoit des sites, des boutiques et des automatisations pour les entreprises qui veulent une présence digitale utile, mesurable et durable. Nous privilégions la clarté, la technique propre et les résultats concrets.',
    actions: `
      <a class="btn btn--primary" href="/devis/">Travailler avec nous</a>
      <a class="btn btn--ghost" href="/portfolio/">Voir nos projets</a>`
  })}

  <section class="section">
    <div class="container">
      <div class="stats">
        <div class="stat"><strong>20+</strong><span>projets livrés</span></div>
        <div class="stat"><strong>3</strong><span>marchés : Tunisie, France, Belgique</span></div>
        <div class="stat"><strong>24h</strong><span>délai de réponse ouvré</span></div>
        <div class="stat"><strong>100%</strong><span>sur-mesure selon le besoin</span></div>
      </div>
    </div>
  </section>

  <section class="section section--alt">
    <div class="container split">
      <div class="prose">
        <h2>Notre histoire</h2>
        <p>MaxSolving est née d’un constat simple : beaucoup d’entreprises ont un site, mais peu ont un site qui travaille réellement pour elles. Trop de pages généralistes, trop de lenteur, trop de formulaires qui ne fonctionnent pas, trop de promesses sans mesure.</p>
        <p>Nous avons construit une approche plus directe : comprendre l’activité, identifier les priorités, livrer une base solide, puis améliorer ce qui produit des résultats. Nous travaillons avec des artisans, des PME, des startups et des indépendants qui veulent avancer sans jargon inutile.</p>

        <h2>Nos valeurs</h2>
        <ul>
          <li><strong>Clarté :</strong> un devis lisible, un périmètre explicite, des choix techniques justifiés.</li>
          <li><strong>Utilité :</strong> chaque page, chaque fonctionnalité doit servir un objectif.</li>
          <li><strong>Fiabilité :</strong> un site rapide, sécurisé, sauvegardé et maintenu.</li>
          <li><strong>Transparence :</strong> nous disons ce qui est inclus, ce qui ne l’est pas et ce qui prendra du temps.</li>
        </ul>
      </div>
      ${asideCta('Envie de travailler avec nous ?', 'Racontez-nous votre projet. Nous vous dirons honnêtement si nous sommes le bon partenaire.')}
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">Méthode</span>
        <h2>Une exécution simple, du premier échange à la mise en ligne</h2>
        <div class="rule"></div>
      </div>
      <div class="steps">
        <div class="step"><div><h3>Comprendre</h3><p>Activité, clients, concurrents, objectifs et contraintes.</p></div></div>
        <div class="step"><div><h3>Proposer</h3><p>Périmètre, planning, budget et critères de réussite.</p></div></div>
        <div class="step"><div><h3>Construire</h3><p>Design, développement, contenus et tests par itérations.</p></div></div>
        <div class="step"><div><h3>Lancer</h3><p>Mise en ligne, SEO technique, analytics et formation.</p></div></div>
        <div class="step"><div><h3>Améliorer</h3><p>Suivi, maintenance et évolutions selon les résultats.</p></div></div>
      </div>
    </div>
  </section>

  <section class="section section--alt">
    <div class="container">
      <div class="section-head">
        <span class="section-kicker">FAQ</span>
        <h2>Questions sur l’agence</h2>
        <div class="rule"></div>
      </div>
      ${faqBlock(faq)}
    </div>
  </section>

  ${ctaBand()}`;

  return layout({
    pathname,
    title,
    description,
    body,
    schemas: [
      webPageSchema(pathname, title, description, 'AboutPage'),
      faqSchema(faq),
      breadcrumbSchema([{ name: 'Accueil', href: '/' }, { name: 'À propos', href: pathname }])
    ]
  });
}

export function contactPage() {
  const pathname = '/contact/';
  const title = 'Contact MaxSolving | Agence web à Tunis — réponse sous 24h';
  const description =
    'Contactez MaxSolving : email, téléphone, WhatsApp ou formulaire. Agence web et automation IA à Tunis, disponible pour la Tunisie, la France et la Belgique.';

  const body = `
  ${hero({
    crumbs: [{ name: 'Accueil', href: '/' }, { name: 'Contact' }],
    eyebrow: 'Parlons de votre projet',
    h1: 'Contactez MaxSolving',
    lead:
      'Une question, un projet, un besoin d’automatisation ? Écrivez-nous. Nous répondons sous 24h ouvrées, du lundi au samedi.',
    points: ['Réponse sous 24h ouvrées', 'Devis gratuit et sans engagement', 'Tunisie · France · Belgique']
  })}

  <section class="section">
    <div class="container contact-grid">
      <div>
        <h2 class="font-tech" style="color:#fff;font-size:1.2rem;">Coordonnées</h2>
        <p class="muted">Choisissez le canal qui vous convient. Pour une réponse rapide, WhatsApp est souvent le plus efficace.</p>
        <ul class="contact-list">
          <li><span>Email</span><a href="mailto:${EMAIL}">${EMAIL}</a></li>
          <li><span>Téléphone</span><a href="tel:+21626067067">${PHONE_DISPLAY}</a></li>
          <li><span>WhatsApp</span><a href="${WHATSAPP}" target="_blank" rel="noopener noreferrer">Discuter maintenant</a></li>
          <li><span>Localisation</span><strong>Tunis, Tunisie</strong></li>
          <li><span>Horaires</span><strong>Lun–Sam, 9h–19h (GMT+1)</strong></li>
        </ul>
        <p class="form-note">Nous intervenons à distance en Tunisie, en France et en Belgique. Les rendez-vous se font par visioconférence ou par téléphone.</p>
      </div>

      <form class="form-card" id="contact-page-form" novalidate>
        <div class="form-grid">
          <div class="form-field">
            <label for="contact-page-nom">Nom et prénom *</label>
            <input type="text" id="contact-page-nom" name="nom" autocomplete="name" placeholder="Votre nom" required />
          </div>
          <div class="form-field">
            <label for="contact-page-email">Email *</label>
            <input type="email" id="contact-page-email" name="email" autocomplete="email" placeholder="vous@entreprise.com" required />
          </div>
          <div class="form-field">
            <label for="contact-page-tel">Téléphone</label>
            <input type="tel" id="contact-page-tel" name="telephone" autocomplete="tel" placeholder="+216 ..." />
          </div>
          <div class="form-field">
            <label for="contact-page-entreprise">Entreprise</label>
            <input type="text" id="contact-page-entreprise" name="entreprise" autocomplete="organization" placeholder="Nom de votre entreprise" />
          </div>
          <div class="form-field form-field--full">
            <label for="contact-page-sujet">Sujet</label>
            <select id="contact-page-sujet" name="sujet">
              <option value="Création de site web">Création de site web</option>
              <option value="Site e-commerce">Site e-commerce</option>
              <option value="Automatisation & IA">Automatisation &amp; IA</option>
              <option value="SEO & référencement">SEO &amp; référencement</option>
              <option value="Application web">Application web</option>
              <option value="Autre demande">Autre demande</option>
            </select>
          </div>
          <div class="form-field form-field--full">
            <label for="contact-page-message">Message *</label>
            <textarea id="contact-page-message" name="message" placeholder="Décrivez votre projet, votre besoin ou votre question." required></textarea>
          </div>
        </div>
        <label class="check" for="contact-page-consent">
          <input type="checkbox" id="contact-page-consent" name="consentement" required />
          <span>J’accepte que mes informations soient utilisées pour répondre à ma demande. Voir la <a href="/politique-confidentialite/">politique de confidentialité</a>.</span>
        </label>
        <div class="hp" aria-hidden="true">
          <label for="contact-page-website">Site web</label>
          <input type="text" id="contact-page-website" name="website" tabindex="-1" autocomplete="off" />
        </div>
        <p id="contact-page-status" class="form-status" hidden></p>
        <button class="btn btn--primary" type="submit">Envoyer le message</button>
        <p class="form-note">Vos données restent confidentielles. Nous ne les revendons jamais.</p>
      </form>
    </div>
  </section>

  ${ctaBand(
    'Vous préférez un échange direct ?',
    'Réservez un créneau ou écrivez-nous sur WhatsApp. Nous vous répondons rapidement.',
    'Demander un devis'
  )}`;

  return layout({
    pathname,
    title,
    description,
    body,
    extraScripts: '<script src="/js/contact-page.js?v=2026.12"></script>',
    schemas: [
      webPageSchema(pathname, title, description, 'ContactPage'),
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPoint',
        '@id': `${SITE}/#contactpoint`,
        telephone: '+216-26-067-067',
        email: EMAIL,
        contactType: 'customer service',
        areaServed: AREA,
        availableLanguage: ['fr', 'ar', 'en'],
        hoursAvailable: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          opens: '09:00',
          closes: '19:00'
        }
      },
      breadcrumbSchema([{ name: 'Accueil', href: '/' }, { name: 'Contact', href: pathname }])
    ]
  });
}

export function devisPage() {
  const pathname = '/devis/';
  const title = 'Devis gratuit | Création de site web & automation — MaxSolving';
  const description =
    'Demandez un devis gratuit pour votre site web, boutique en ligne ou projet d’automatisation IA. Réponse sous 24h ouvrées. Tunisie, France et Belgique.';

  const body = `
  ${hero({
    crumbs: [{ name: 'Accueil', href: '/' }, { name: 'Devis' }],
    eyebrow: 'Devis gratuit',
    h1: 'Obtenez votre devis en <span class="grad">2 minutes</span>',
    lead:
      'Décrivez votre projet en trois étapes. Nous revenons vers vous sous 24h ouvrées avec une première estimation, les questions restantes et la prochaine étape.',
    points: ['Sans engagement', 'Réponse sous 24h ouvrées', 'Données confidentielles']
  })}

  <section class="section">
    <div class="container split">
      <form class="form-card" id="devis-form" novalidate>
        <div class="devis-progress">
          <div class="devis-progress__bar"><span id="devis-progress-bar"></span></div>
          <div class="devis-progress__items">
            <span class="devis-progress__item is-active">1. Projet</span>
            <span class="devis-progress__item">2. Besoins</span>
            <span class="devis-progress__item">3. Coordonnées</span>
          </div>
        </div>
        <p class="small muted" id="devis-step-title">Votre projet</p>

        <div class="form-step" data-step="1">
          <h2>Quel est votre projet ?</h2>
          <p>Quelques informations suffisent pour cadrer votre demande.</p>
          <div class="form-grid">
            <div class="form-field">
              <label for="devis-type">Type de projet *</label>
              <select id="devis-type" name="type_projet" required>
                <option value="">Sélectionner…</option>
                <option>Site vitrine</option>
                <option>Site e-commerce</option>
                <option>Application web</option>
                <option>Automatisation / IA</option>
                <option>Refonte de site</option>
                <option>SEO / référencement</option>
                <option>Autre</option>
              </select>
            </div>
            <div class="form-field">
              <label for="devis-budget">Budget envisagé *</label>
              <select id="devis-budget" name="budget" required>
                <option value="">Sélectionner…</option>
                <option>Moins de 500 €</option>
                <option>500 € – 1 000 €</option>
                <option>1 000 € – 2 500 €</option>
                <option>2 500 € – 5 000 €</option>
                <option>Plus de 5 000 €</option>
                <option>À définir</option>
              </select>
            </div>
            <div class="form-field form-field--full">
              <label for="devis-delai">Délai souhaité</label>
              <select id="devis-delai" name="delai">
                <option>Flexible</option>
                <option>Urgent (moins de 2 semaines)</option>
                <option>1 mois</option>
                <option>2 à 3 mois</option>
                <option>Plus de 3 mois</option>
              </select>
            </div>
          </div>
          <p class="small muted" style="margin-top:20px;">Modèle de service</p>
          <div class="radio-grid">
            <label class="check"><input type="radio" name="modele_service" value="developpement_unique" checked /><span><strong>Développement unique</strong><br />Vous payez la conception, puis vous êtes propriétaire du site.</span></label>
            <label class="check"><input type="radio" name="modele_service" value="abonnement_tout_inclus" /><span><strong>Abonnement tout-inclus</strong><br />Site, hébergement, maintenance et support dans un forfait mensuel.</span></label>
          </div>
          <div class="form-actions">
            <button class="btn btn--primary" type="button" data-next>Continuer</button>
          </div>
        </div>

        <div class="form-step" data-step="2" hidden>
          <h2>Vos besoins</h2>
          <p>Plus vous êtes précis, plus notre estimation sera utile.</p>
          <div class="form-field form-field--full">
            <label for="devis-description">Décrivez votre projet *</label>
            <textarea id="devis-description" name="description" placeholder="Activité, objectif, pages ou fonctionnalités souhaitées…" required></textarea>
          </div>
          <div class="form-field form-field--full">
            <label>Fonctionnalités souhaitées</label>
            <div class="radio-grid" style="margin-top:8px;">
              <label class="check"><input type="checkbox" name="fonctionnalites" value="Formulaire de contact" /><span>Formulaire de contact</span></label>
              <label class="check"><input type="checkbox" name="fonctionnalites" value="Paiement en ligne" /><span>Paiement en ligne</span></label>
              <label class="check"><input type="checkbox" name="fonctionnalites" value="Chatbot WhatsApp" /><span>Chatbot WhatsApp</span></label>
              <label class="check"><input type="checkbox" name="fonctionnalites" value="Réservation" /><span>Réservation / RDV</span></label>
              <label class="check"><input type="checkbox" name="fonctionnalites" value="SEO avancé" /><span>SEO avancé</span></label>
              <label class="check"><input type="checkbox" name="fonctionnalites" value="Multilingue" /><span>Multilingue</span></label>
              <label class="check"><input type="checkbox" name="fonctionnalites" value="Espace client" /><span>Espace client</span></label>
              <label class="check"><input type="checkbox" name="fonctionnalites" value="Autre" /><span>Autre</span></label>
            </div>
          </div>
          <div class="form-field form-field--full">
            <label for="devis-objectif">Objectif principal</label>
            <input type="text" id="devis-objectif" name="objectif" placeholder="Ex. générer plus de demandes de devis, vendre en ligne, automatiser les relances…" />
          </div>
          <div class="form-actions">
            <button class="btn btn--ghost" type="button" data-prev>Retour</button>
            <button class="btn btn--primary" type="button" data-next>Continuer</button>
          </div>
        </div>

        <div class="form-step" data-step="3" hidden>
          <h2>Vos coordonnées</h2>
          <p>Nous utilisons ces informations uniquement pour répondre à votre demande.</p>
          <div class="form-grid">
            <div class="form-field">
              <label for="devis-nom">Nom et prénom *</label>
              <input type="text" id="devis-nom" name="nom" autocomplete="name" placeholder="Votre nom" required />
            </div>
            <div class="form-field">
              <label for="devis-entreprise">Entreprise</label>
              <input type="text" id="devis-entreprise" name="entreprise" autocomplete="organization" placeholder="Nom de l’entreprise" />
            </div>
            <div class="form-field">
              <label for="devis-email">Email *</label>
              <input type="email" id="devis-email" name="email" autocomplete="email" placeholder="vous@entreprise.com" required />
            </div>
            <div class="form-field">
              <label for="devis-telephone">Téléphone / WhatsApp</label>
              <input type="tel" id="devis-telephone" name="telephone" autocomplete="tel" placeholder="+216 ..." />
            </div>
            <div class="form-field form-field--full">
              <label for="devis-site">Site actuel (optionnel)</label>
              <input type="url" id="devis-site" name="site_actuel" placeholder="https://…" />
            </div>
          </div>
          <label class="check" for="devis-consent">
            <input type="checkbox" id="devis-consent" name="consentement" required />
            <span>J’accepte que MaxSolving utilise ces informations pour répondre à ma demande. Voir la <a href="/politique-confidentialite/">politique de confidentialité</a>.</span>
          </label>
          <div class="hp" aria-hidden="true">
            <label for="devis-website">Site web</label>
            <input type="text" id="devis-website" name="website" tabindex="-1" autocomplete="off" />
          </div>
          <p id="devis-page-status" class="form-status" hidden></p>
          <div class="form-actions">
            <button class="btn btn--ghost" type="button" data-prev>Retour</button>
            <button class="btn btn--primary" type="submit">Envoyer ma demande</button>
          </div>
          <p class="form-note">En envoyant ce formulaire, vous ne vous engagez à rien. Nous vous répondons sous 24h ouvrées.</p>
        </div>
      </form>

      <aside class="aside-card">
        <h2>Ce qui est inclus dans le devis</h2>
        <ul class="aside-list">
          <li><span>Cadrage</span><strong>inclus</strong></li>
          <li><span>Périmètre détaillé</span><strong>inclus</strong></li>
          <li><span>Planning</span><strong>inclus</strong></li>
          <li><span>Estimation budgétaire</span><strong>incluse</strong></li>
        </ul>
        <p>Pas de frais cachés. Si un besoin sort du périmètre, nous le chiffrons séparément.</p>
        <a class="btn btn--ghost" href="${WHATSAPP}" target="_blank" rel="noopener noreferrer">Discuter sur WhatsApp</a>
      </aside>
    </div>
  </section>

  ${ctaBand(
    'Vous hésitez encore ?',
    'Parcourez nos services ou nos réalisations avant de remplir le formulaire.',
    'Voir les services'
  )}`;

  return layout({
    pathname,
    title,
    description,
    body,
    extraScripts: '<script src="/js/devis-page.js?v=2026.12"></script>',
    schemas: [
      webPageSchema(pathname, title, description),
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'Devis création de site web et automation',
        serviceType: 'Création de site web, e-commerce et automatisation IA',
        provider: { '@id': `${SITE}/#organization` },
        areaServed: AREA,
        url: url(pathname)
      },
      breadcrumbSchema([{ name: 'Accueil', href: '/' }, { name: 'Devis', href: pathname }])
    ]
  });
}

export function blogPage() {
  const pathname = '/blog/';
  const title = 'Blog MaxSolving | Conseils web, e-commerce et automatisation IA';
  const description =
    'Guides pratiques sur la création de site web, le e-commerce, le SEO et l’automatisation IA en Tunisie. Conseils concrets pour les PME et indépendants.';

  const categories = [...new Set(articles.map((a) => a.category))];

  const body = `
  ${hero({
    crumbs: [{ name: 'Accueil', href: '/' }, { name: 'Blog' }],
    eyebrow: 'Ressources',
    h1: 'Conseils web, e-commerce et <span class="grad">automatisation IA</span>',
    lead:
      'Des guides pratiques pour comprendre les coûts, améliorer votre référencement Google, choisir la bonne solution et éviter les erreurs qui coûtent du temps et de l’argent.',
    actions: `<a class="btn btn--primary" href="/devis/">Passer à l’action</a>`,
    points: [`${articles.length} guides pratiques`, 'Conseils concrets', 'Pour PME et indépendants']
  })}

  <section class="section">
    <div class="container">
      <div class="filters" role="group" aria-label="Filtrer les articles par thème">
        <button type="button" class="filter-btn is-active" data-filter="all" aria-pressed="true">Tous (${articles.length})</button>
        ${categories
          .map(
            (cat) =>
              `<button type="button" class="filter-btn" data-filter="${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}" aria-pressed="false">${cat}</button>`
          )
          .join('\n        ')}
      </div>
      <div class="blog-grid">
        ${articles
          .map(
            (article) => `<article class="article-card" data-category="${article.category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}">
          <div class="article-card__meta"><span>${article.category}</span><span>${article.reading} de lecture</span><span>${article.date}</span></div>
          <h2>${article.title}</h2>
          <p>${article.excerpt}</p>
          <a class="article-card__link" href="/blog/${article.slug}/">Lire l’article →</a>
        </article>`
          )
          .join('\n')}
      </div>
    </div>
  </section>

  ${ctaBand(
    'Une question qui n’est pas traitée ici ?',
    'Écrivez-nous. Nous répondons aux questions concrètes, sans discours commercial inutile.',
    'Poser ma question'
  )}`;

  return layout({
    pathname,
    title,
    description,
    body,
    schemas: [
      webPageSchema(pathname, title, description, 'CollectionPage'),
      {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Blog MaxSolving',
        url: url(pathname),
        publisher: { '@id': `${SITE}/#organization` },
        blogPost: articles.map((article) => ({
          '@type': 'BlogPosting',
          headline: article.title,
          description: article.description,
          datePublished: article.date,
          url: url(`/blog/${article.slug}/`)
        }))
      },
      breadcrumbSchema([{ name: 'Accueil', href: '/' }, { name: 'Blog', href: pathname }])
    ]
  });
}

export function articlePage(article) {
  const pathname = `/blog/${article.slug}/`;
  const title = article.metaTitle;
  const description = article.description;
  const crumbs = [
    { name: 'Accueil', href: '/' },
    { name: 'Blog', href: '/blog/' },
    { name: article.title }
  ];

  const relatedArticles = articles.filter((item) => item.slug !== article.slug).slice(0, 2);
  const shareUrl = encodeURIComponent(url(pathname));
  const shareTitle = encodeURIComponent(article.title);

  const body = `
  <section class="page-hero">
    <div class="container">
      ${breadcrumbs(crumbs)}
      <span class="eyebrow">${article.category}</span>
      <h1>${article.title}</h1>
      <p class="lead">${article.excerpt}</p>
      <div class="article-meta">
        <span>Par MaxSolving</span>
        <span>Publié le ${article.date}</span>
        <span>${article.reading} de lecture</span>
      </div>
    </div>
  </section>

  <article class="section">
    <div class="container">
      <div class="article-body prose">
        ${article.body}
        <h2>Questions fréquentes</h2>
        ${faqBlock(article.faq)}
        <div class="share-bar" aria-label="Partager cet article">
          <span class="share-bar__label">Partager ce guide :</span>
          <a class="share-bar__btn" href="https://wa.me/?text=${shareTitle}%20${shareUrl}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a class="share-bar__btn" href="https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <button type="button" class="share-bar__btn" data-copy-url="${url(pathname)}">Copier le lien</button>
        </div>
        ${
          relatedArticles.length
            ? `<div class="related-articles">
          <h2>À lire aussi</h2>
          <div class="grid grid--2">
            ${relatedArticles
              .map(
                (rel) => `<a class="card card--link" href="/blog/${rel.slug}/">
              <span class="badge badge--primary">${rel.category}</span>
              <h3>${rel.title}</h3>
              <p>${rel.excerpt}</p>
              <span class="card__link">Lire le guide →</span>
            </a>`
              )
              .join('\n            ')}
          </div>
        </div>`
            : ''
        }
        <div class="article-footer">
          <div class="cta-band">
            <h2>Un projet en tête ?</h2>
            <p>Décrivez votre besoin et recevez une première estimation sous 24h ouvrées.</p>
            <div class="hero-actions">
              <a class="btn btn--primary" href="/devis/">Demander un devis</a>
              <a class="btn btn--ghost" href="${WHATSAPP}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </article>`;

  return layout({
    pathname,
    title,
    description,
    type: 'article',
    body,
    schemas: [
      webPageSchema(pathname, title, description, 'Article'),
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: article.title,
        description: article.description,
        datePublished: article.date,
        dateModified: article.date,
        inLanguage: 'fr',
        articleSection: article.category,
        author: { '@type': 'Organization', name: BRAND, url: `${SITE}/` },
        publisher: { '@id': `${SITE}/#organization` },
        image: OG_IMAGE,
        mainEntityOfPage: url(pathname)
      },
      faqSchema(article.faq),
      breadcrumbSchema(crumbs.map((item, index) => ({ ...item, href: index === 2 ? pathname : item.href })))
    ]
  });
}

function legalPage({ pathname, title, metaTitle, description, h1, lead, html, extraScripts = '' }) {
  const body = `
  ${hero({
    crumbs: [{ name: 'Accueil', href: '/' }, { name: title }],
    eyebrow: 'Informations légales',
    h1,
    lead
  })}
  <section class="section">
    <div class="container">
      <div class="legal prose">
        ${html}
        <p class="small muted">Dernière mise à jour : ${UPDATED}.</p>
      </div>
    </div>
  </section>`;

  return layout({
    pathname,
    title: metaTitle,
    description,
    body,
    extraScripts,
    schemas: [
      webPageSchema(pathname, metaTitle, description),
      breadcrumbSchema([{ name: 'Accueil', href: '/' }, { name: title, href: pathname }])
    ]
  });
}

export function legalPages() {
  return [
    legalPage({
      pathname: '/mentions-legales/',
      title: 'Mentions légales',
      metaTitle: 'Mentions légales | MaxSolving',
      description:
        'Mentions légales du site maxsolving.com : éditeur, hébergement, propriété intellectuelle, responsabilité et droit applicable.',
      h1: 'Mentions légales',
      lead: 'Informations relatives à l’éditeur du site, à son hébergement et aux conditions d’utilisation.',
      html: `
        <h2>Éditeur du site</h2>
        <p><strong>MaxSolving</strong><br />Agence web et automation IA<br />Tunis, Tunisie<br />Email : <a href="mailto:${EMAIL}">${EMAIL}</a><br />Téléphone : <a href="tel:+21626067067">${PHONE_DISPLAY}</a></p>
        <p>Le responsable de la publication est MaxSolving.</p>

        <h2>Hébergement</h2>
        <p>Le site est hébergé sur un serveur privé virtuel (VPS) exploité par MaxSolving. Les coordonnées complètes de l’hébergeur peuvent être obtenues sur demande à l’adresse <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>

        <h2>Propriété intellectuelle</h2>
        <p>L’ensemble des contenus présents sur ce site (textes, visuels, logos, éléments graphiques, code) est protégé par le droit de la propriété intellectuelle. Toute reproduction, représentation ou adaptation, totale ou partielle, sans autorisation écrite préalable est interdite.</p>
        <p>Les marques et logos des clients présentés dans le portfolio appartiennent à leurs propriétaires respectifs.</p>

        <h2>Responsabilité</h2>
        <p>Les informations publiées sur ce site sont fournies à titre indicatif. MaxSolving s’efforce de les maintenir à jour, mais ne peut garantir l’exactitude, l’exhaustivité ou l’actualité de chaque contenu. Les liens externes ne sauraient engager la responsabilité de MaxSolving quant à leur contenu.</p>

        <h2>Liens externes</h2>
        <p>Le site peut contenir des liens vers des sites tiers. Ces sites disposent de leurs propres conditions d’utilisation et politiques de confidentialité. MaxSolving n’exerce aucun contrôle sur leur contenu.</p>

        <h2>Droit applicable</h2>
        <p>Le présent site est soumis au droit tunisien. En cas de litige, les tribunaux compétents seront ceux du ressort de Tunis, sous réserve des règles impératives applicables aux consommateurs.</p>

        <h2>Contact</h2>
        <p>Pour toute question relative aux présentes mentions légales, écrivez à <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
      `
    }),
    legalPage({
      pathname: '/politique-confidentialite/',
      title: 'Politique de confidentialité',
      metaTitle: 'Politique de confidentialité | MaxSolving',
      description:
        'Politique de confidentialité de MaxSolving : données collectées, finalités, bases légales, durées de conservation, destinataires et droits des personnes.',
      h1: 'Politique de confidentialité',
      lead: 'Comment nous collectons, utilisons et protégeons vos données personnelles.',
      html: `
        <h2>Responsable du traitement</h2>
        <p>Le responsable du traitement est <strong>MaxSolving</strong>, Tunis, Tunisie. Contact : <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>

        <h2>Données collectées</h2>
        <p>Nous pouvons collecter les données suivantes lorsque vous remplissez un formulaire ou nous contactez :</p>
        <ul>
          <li>Nom et prénom</li>
          <li>Adresse email</li>
          <li>Numéro de téléphone</li>
          <li>Nom de l’entreprise</li>
          <li>Contenu de votre message et informations sur votre projet</li>
          <li>Données de navigation (pages consultées, durée, appareil) via Google Analytics 4</li>
        </ul>

        <h2>Finalités</h2>
        <ul>
          <li>Répondre à vos demandes et établir des devis</li>
          <li>Assurer le suivi de la relation commerciale et l’exécution des prestations</li>
          <li>Améliorer le site et comprendre son utilisation</li>
          <li>Envoyer des informations si vous y avez consenti</li>
        </ul>

        <h2>Bases légales</h2>
        <p>Selon le cas, le traitement repose sur votre consentement (formulaires, cookies de mesure), l’exécution d’un contrat ou de mesures précontractuelles, ou l’intérêt légitime de MaxSolving à développer son activité.</p>

        <h2>Durées de conservation</h2>
        <ul>
          <li>Demandes de contact et prospects : 3 ans à compter du dernier échange.</li>
          <li>Clients et prestations : durée nécessaire à la relation contractuelle, puis durées légales de conservation.</li>
          <li>Données de mesure d’audience : 14 mois maximum.</li>
        </ul>

        <h2>Destinataires</h2>
        <p>Vos données peuvent être traitées par les outils nécessaires à notre activité : hébergement, messagerie, automatisation (n8n), Google Analytics et prestataires de paiement le cas échéant. Nous ne revendons pas vos données.</p>
        <p>Certains prestataires peuvent être situés hors de l’Union européenne. Dans ce cas, nous veillons à encadrer les transferts par des garanties appropriées.</p>

        <h2>Vos droits</h2>
        <p>Vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité de vos données. Pour exercer ces droits, écrivez à <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>
        <p>Vous pouvez également introduire une réclamation auprès de l’autorité de contrôle compétente : l’INPDP en Tunisie, la CNIL en France ou l’APD en Belgique.</p>

        <h2>Cookies</h2>
        <p>Le site utilise Google Analytics 4 pour mesurer l’audience. Aucun cookie de mesure n’est posé avant votre consentement. Vous pouvez modifier votre choix à tout moment depuis la <a href="/cookies/">page cookies</a>.</p>

        <h2>Sécurité</h2>
        <p>Nous mettons en œuvre des mesures techniques et organisationnelles raisonnables pour protéger vos données : HTTPS, limitation des accès, sauvegardes et mises à jour. Aucun système n’étant infaillible, nous vous invitons à ne pas transmettre d’informations sensibles par formulaire.</p>
      `
    }),
    legalPage({
      pathname: '/cookies/',
      title: 'Cookies',
      metaTitle: 'Gestion des cookies | MaxSolving',
      description:
        'Gestion des cookies sur maxsolving.com : mesure d’audience Google Analytics, consentement, durée de conservation et modification de vos préférences.',
      h1: 'Cookies et mesure d’audience',
      lead: 'Ce site utilise uniquement des cookies de mesure d’audience, et seulement après votre accord.',
      extraScripts: '<script src="/js/cookies-page.js?v=2026.12"></script>',
      html: `
        <h2>Qu’est-ce qu’un cookie ?</h2>
        <p>Un cookie est un petit fichier stocké par votre navigateur. Il permet de reconnaître un visiteur, de mémoriser des préférences ou de mesurer l’utilisation d’un site.</p>

        <h2>Cookies utilisés</h2>
        <p>Nous utilisons Google Analytics 4 pour comprendre quelles pages sont consultées et améliorer le site. Les cookies concernés sont notamment <code>_ga</code> et <code>_ga_*</code>, avec une durée de conservation pouvant aller jusqu’à 14 mois.</p>
        <p>Nous n’utilisons pas de cookies publicitaires ni de revendeurs de données.</p>

        <h2>Votre consentement</h2>
        <p>Par défaut, les cookies de mesure sont désactivés (Consent Mode v2). Ils ne sont activés qu’après votre acceptation via le bandeau cookies. Vous pouvez refuser sans perdre l’accès au site.</p>

        <h2>Modifier votre choix</h2>
        <p>Vous pouvez revenir sur votre décision à tout moment :</p>
        <p><button class="btn btn--primary" type="button" id="open-cookie-settings">Modifier mes préférences cookies</button></p>
        <p>Vous pouvez également supprimer ou bloquer les cookies depuis les paramètres de votre navigateur. Le blocage de certains cookies peut affecter la mesure d’audience, mais pas l’accès au contenu.</p>

        <h2>Plus d’informations</h2>
        <p>Pour toute question, écrivez à <a href="mailto:${EMAIL}">${EMAIL}</a>. Consultez également notre <a href="/politique-confidentialite/">politique de confidentialité</a>.</p>
      `
    })
  ];
}

function errorPage({ pathname, code, title, lead, description }) {
  const body = `
  ${hero({
    crumbs: [{ name: 'Accueil', href: '/' }, { name: `${code} — ${title}` }],
    eyebrow: `Erreur ${code}`,
    h1: `${code} — ${title}`,
    lead,
    actions: `
      <a class="btn btn--primary" href="/">Retour à l’accueil</a>
      <a class="btn btn--ghost" href="/contact/">Nous contacter</a>`
  })}
  <section class="section">
    <div class="container">
      <div class="grid grid--3">
        <a class="card card--link" href="/services/"><h3>Nos services</h3><p>Sites web, e-commerce, SEO, automatisation et applications.</p><span class="card__link">Découvrir →</span></a>
        <a class="card card--link" href="/portfolio/"><h3>Nos réalisations</h3><p>Des exemples concrets de sites et boutiques livrés.</p><span class="card__link">Voir le portfolio →</span></a>
        <a class="card card--link" href="/devis/"><h3>Demander un devis</h3><p>Décrivez votre projet et recevez une estimation sous 24h.</p><span class="card__link">Demander un devis →</span></a>
      </div>
    </div>
  </section>`;

  return layout({
    pathname,
    title: `${code} — ${title} | MaxSolving`,
    description,
    body,
    robots: 'noindex, follow',
    schemas: [webPageSchema(pathname, `${code} — ${title}`, description)]
  });
}

export function errorPages() {
  return [
    errorPage({
      pathname: '/404.html',
      code: '404',
      title: 'Page introuvable',
      lead: 'La page que vous cherchez n’existe pas, a été déplacée ou son adresse a changé. Voici quelques liens utiles pour continuer.',
      description: 'La page demandée n’existe pas sur maxsolving.com.'
    }),
    errorPage({
      pathname: '/403.html',
      code: '403',
      title: 'Accès refusé',
      lead: 'Vous n’avez pas l’autorisation d’accéder à cette ressource. Si vous pensez qu’il s’agit d’une erreur, contactez-nous.',
      description: 'Accès refusé à la ressource demandée sur maxsolving.com.'
    }),
    errorPage({
      pathname: '/500.html',
      code: '500',
      title: 'Erreur serveur',
      lead: 'Une erreur interne est survenue. Nous travaillons à la résoudre. Réessayez dans quelques instants ou contactez-nous directement.',
      description: 'Erreur interne du serveur sur maxsolving.com.'
    })
  ];
}

export function merciPage() {
  const pathname = '/merci/';
  const title = 'Merci — Demande bien reçue | MaxSolving';
  const description = 'Votre demande a bien été envoyée à MaxSolving. Nous vous répondons sous 24h ouvrées.';
  const body = `
  ${hero({
    crumbs: [{ name: 'Accueil', href: '/' }, { name: 'Merci' }],
    eyebrow: 'Demande envoyée',
    h1: 'Merci, votre demande est bien arrivée',
    lead:
      'Nous avons reçu vos informations. Un membre de l’équipe vous répond sous 24h ouvrées, du lundi au samedi.',
    actions: `
      <a class="btn btn--primary" href="/portfolio/">Voir nos réalisations</a>
      <a class="btn btn--ghost" href="${WHATSAPP}" target="_blank" rel="noopener noreferrer">Discuter sur WhatsApp</a>`,
    points: ['Réponse sous 24h ouvrées', 'Aucun engagement', 'Données confidentielles']
  })}
  <section class="section">
    <div class="container">
      <div class="grid grid--3">
        <a class="card card--link" href="/services/"><h3>Explorer nos services</h3><p>Sites web, e-commerce, SEO, automatisation et applications.</p><span class="card__link">Découvrir →</span></a>
        <a class="card card--link" href="/blog/"><h3>Lire nos guides</h3><p>Budget, choix de plateforme et automatisation pour les PME.</p><span class="card__link">Lire le blog →</span></a>
        <a class="card card--link" href="/agence/"><h3>Découvrir l’agence</h3><p>Notre méthode, nos valeurs et notre approche des projets.</p><span class="card__link">À propos →</span></a>
      </div>
    </div>
  </section>`;

  return layout({
    pathname,
    title,
    description,
    body,
    robots: 'noindex, follow',
    schemas: [webPageSchema(pathname, title, description)]
  });
}
