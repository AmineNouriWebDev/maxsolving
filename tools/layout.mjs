import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const ROOT = process.cwd();
export const SITE = 'https://maxsolving.com';
export const BRAND = 'MaxSolving';
export const EMAIL = 'contact@maxsolving.com';
export const PHONE_DISPLAY = '+216 26 067 067';
export const PHONE = '+21626067067';
export const WHATSAPP = 'https://wa.me/21626067067';
export const OG_IMAGE = `${SITE}/img/og-image-1200x630.png`;
export const UPDATED = '2026-12-05';

export const ORG = {
  '@type': ['Organization', 'ProfessionalService'],
  '@id': `${SITE}/#organization`,
  name: BRAND,
  url: `${SITE}/`,
  logo: `${SITE}/img/logo2.png`,
  image: OG_IMAGE,
  email: EMAIL,
  telephone: '+216-26-067-067',
  priceRange: '€€',
  description:
    'Agence web et automation IA à Tunis. Sites WordPress, e-commerce, applications sur-mesure, chatbots WhatsApp, workflows n8n et SEO.',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Tunis',
    addressRegion: 'Tunis',
    addressCountry: 'TN'
  },
  geo: { '@type': 'GeoCoordinates', latitude: 36.8065, longitude: 10.1815 },
  areaServed: [
    { '@type': 'Country', name: 'Tunisie' },
    { '@type': 'Country', name: 'France' },
    { '@type': 'Country', name: 'Belgique' }
  ],
  sameAs: [
    'https://www.instagram.com/maxsolving/',
    'https://www.facebook.com/61585848775267/'
  ],
  slogan: 'Des sites et des automatisations qui travaillent pour vous.',
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: '+216-26-067-067',
      email: EMAIL,
      contactType: 'customer service',
      areaServed: ['TN', 'FR', 'BE'],
      availableLanguage: ['fr', 'ar', 'en']
    }
  ],
  knowsAbout: [
    'Création de site web',
    'WordPress',
    'WooCommerce',
    'E-commerce',
    'SEO',
    'Automatisation IA',
    'Chatbots WhatsApp',
    'n8n',
    'Applications web sur mesure'
  ]
};

export const WEBSITE = {
  '@type': 'WebSite',
  '@id': `${SITE}/#website`,
  url: `${SITE}/`,
  name: BRAND,
  description:
    'Agence web et automation IA à Tunis : sites WordPress, e-commerce, applications sur-mesure, chatbots WhatsApp, workflows n8n et SEO.',
  inLanguage: 'fr',
  publisher: { '@id': `${SITE}/#organization` }
};

/**
 * Ajoute les entités globales (Organization + WebSite) à chaque page.
 * Cela permet aux schémas Service, BlogPosting, ContactPage, etc. de
 * référencer des @id réellement définis sur la page.
 */
function withGlobalSchemas(schemas) {
  const list = (schemas || []).filter(Boolean);
  const hasOrganization = list.some((schema) => schema['@id'] === ORG['@id']);
  const hasWebsite = list.some((schema) => schema['@id'] === WEBSITE['@id']);

  return [
    ...(hasOrganization ? [] : [{ '@context': 'https://schema.org', ...ORG }]),
    ...(hasWebsite ? [] : [{ '@context': 'https://schema.org', ...WEBSITE }]),
    ...list
  ];
}

const NAV = [
  { href: '/', label: 'Accueil', match: '/' },
  { href: '/services/', label: 'Services', match: '/services' },
  { href: '/portfolio/', label: 'Portfolio', match: '/portfolio' },
  { href: '/agence/', label: 'À propos', match: '/agence' },
  { href: '/contact/', label: 'Contact', match: '/contact' },
  { href: '/blog/', label: 'Blog', match: '/blog' }
];

function isCurrent(pathname, item) {
  if (item.match === '/') return pathname === '/';
  return pathname === item.match || pathname.startsWith(item.match + '/');
}

function navLinks(pathname) {
  return NAV.map((item) => {
    const current = isCurrent(pathname, item);
    return `<a href="${item.href}"${current ? ' class="nav-current" aria-current="page"' : ''}>${item.label}</a>`;
  }).join('\n          ');
}

export function header(pathname) {
  return `
  <header class="site-header">
    <div class="container site-header__inner">
      <a class="site-logo" href="/" aria-label="MaxSolving — Accueil">
        <img src="/img/logo2.png" alt="MaxSolving — agence web et automation IA à Tunis" width="194" height="40" />
      </a>
      <nav class="site-nav" aria-label="Navigation principale">
          ${navLinks(pathname)}
          <a class="nav-cta" href="/devis/">Devis gratuit</a>
      </nav>
      <button class="menu-toggle" id="menu-toggle" type="button" aria-label="Ouvrir le menu" aria-controls="mobile-nav" aria-expanded="false">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
    </div>
  </header>
  <nav class="mobile-nav" id="mobile-nav" aria-label="Navigation mobile">
    ${NAV.map((item) => `<a href="${item.href}"${isCurrent(pathname, item) ? ' class="nav-current" aria-current="page"' : ''}>${item.label}</a>`).join('\n    ')}
    <div class="mobile-nav__actions">
      <a class="nav-cta" href="/devis/">Demander un devis gratuit</a>
      <a class="nav-whatsapp" href="https://wa.me/21626067067" target="_blank" rel="noopener noreferrer">Discuter sur WhatsApp</a>
    </div>
  </nav>`;
}

export function footer() {
  return `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a href="/" aria-label="MaxSolving — Accueil">
            <img src="/img/logo2.png" alt="MaxSolving" width="194" height="40" loading="lazy" />
          </a>
          <p>Agence web et automation IA à Tunis. Sites WordPress, e-commerce, applications sur-mesure, chatbots WhatsApp et workflows n8n pour les PME, startups et indépendants en Tunisie, France et Belgique.</p>
          <div class="socials">
            <a href="https://www.facebook.com/61585848775267/" target="_blank" rel="noopener noreferrer" aria-label="Facebook MaxSolving">f</a>
            <a href="https://www.instagram.com/maxsolving/" target="_blank" rel="noopener noreferrer" aria-label="Instagram MaxSolving">ig</a>
            <a href="https://wa.me/21626067067" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp MaxSolving">wa</a>
          </div>
        </div>
        <div class="footer-col">
          <h2>Services</h2>
          <ul>
            <li><a href="/services/creation-site-web-tunisie/">Création de site web</a></li>
            <li><a href="/services/ecommerce-tunisie/">Site e-commerce</a></li>
            <li><a href="/services/automatisation-ia-tunisie/">Automatisation &amp; IA</a></li>
            <li><a href="/services/seo-referencement-tunisie/">SEO &amp; référencement</a></li>
            <li><a href="/services/application-web-sur-mesure/">Application web</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h2>Entreprise</h2>
          <ul>
            <li><a href="/agence/">À propos</a></li>
            <li><a href="/portfolio/">Portfolio</a></li>
            <li><a href="/blog/">Blog &amp; guides</a></li>
            <li><a href="/devis/">Demander un devis</a></li>
            <li><a href="/contact/">Contact</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h2>Contact</h2>
          <ul>
            <li><a href="mailto:contact@maxsolving.com">contact@maxsolving.com</a></li>
            <li><a href="tel:+21626067067">+216 26 067 067</a></li>
            <li><a href="https://wa.me/21626067067" target="_blank" rel="noopener noreferrer">WhatsApp — réponse rapide</a></li>
            <li>Tunis, Tunisie</li>
            <li>Lun–Sam, 9h–19h (GMT+1)</li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <p>© <span data-year>2026</span> MaxSolving. Tous droits réservés.</p>
        <nav aria-label="Informations légales">
          <a href="/mentions-legales/">Mentions légales</a>
          <a href="/politique-confidentialite/">Confidentialité</a>
          <a href="/cookies/">Cookies</a>
          <a href="/sitemap.xml">Plan du site</a>
        </nav>
      </div>
    </div>
  </footer>`;
}

export function breadcrumbs(items) {
  const list = items
    .map((item, index) => {
      const last = index === items.length - 1;
      const content = last
        ? `<span aria-current="page">${item.name}</span>`
        : `<a href="${item.href}">${item.name}</a>`;
      return `<li>${content}</li>`;
    })
    .join('');
  return `<nav class="breadcrumbs" aria-label="Fil d'Ariane"><ol>${list}</ol></nav>`;
}

export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.href ? SITE + item.href : undefined
    }))
  };
}

export function faqBlock(items, title = 'Questions fréquentes') {
  return `
  <div class="faq">
    ${items
      .map(
        (item) => `<details>
      <summary>${item.q}</summary>
      <div><p>${item.a}</p></div>
    </details>`
      )
      .join('\n    ')}
  </div>`;
}

export function faqSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a }
    }))
  };
}

export function ctaBand(
  title = 'Un projet web ou une automatisation à lancer ?',
  text = 'Décrivez votre besoin en 2 minutes. Nous revenons vers vous sous 24h ouvrées avec une première estimation et les prochaines étapes.',
  primary = 'Demander un devis gratuit'
) {
  return `
  <section class="section section--tight">
    <div class="container">
      <div class="cta-band">
        <h2>${title}</h2>
        <p>${text}</p>
        <div class="hero-actions">
          <a class="btn btn--primary" href="/devis/">${primary}</a>
          <a class="btn btn--ghost" href="https://wa.me/21626067067" target="_blank" rel="noopener noreferrer">Discuter sur WhatsApp</a>
        </div>
      </div>
    </div>
  </section>`;
}

export function layout({
  pathname,
  title,
  description,
  body,
  schemas = [],
  type = 'website',
  robots = 'index, follow, max-snippet:-1, max-image-preview:large',
  image = OG_IMAGE,
  bodyClass = 'site-page',
  extraHead = '',
  extraScripts = ''
}) {
  const url = SITE + pathname;
  const schemaTags = withGlobalSchemas(schemas)
    .map((schema) => `    <script type="application/ld+json">${JSON.stringify(schema)}</script>`)
    .join('\n');

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <meta name="robots" content="${robots}" />
  <meta name="author" content="MaxSolving" />
  <meta name="theme-color" content="#030014" />
  <meta name="color-scheme" content="dark" />
  <meta name="application-name" content="MaxSolving" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="MaxSolving" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="format-detection" content="telephone=no" />
  <link rel="canonical" href="${url}" />
  <meta property="og:locale" content="fr_FR" />
  <meta property="og:type" content="${type}" />
  <meta property="og:site_name" content="${BRAND}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@maxsolving" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${image}" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/img/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&family=Orbitron:wght@400;500;700;900&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/css/pages.css?v=2026.12.05c" />
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied'
    });
    gtag('js', new Date());
    gtag('config', 'G-2SQ2J1C0BY', { anonymize_ip: true });
  </script>
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-2SQ2J1C0BY"></script>
  <meta name="google-site-verification" content="Is87FvPgYYeKAlwJX4Z438uNIpkyxUDU4s50rtTf1go" />
  ${extraHead}
  ${schemaTags}
</head>
<body class="${bodyClass}">
  <a class="skip-link" href="#main-content">Aller au contenu principal</a>
  ${header(pathname)}
  <main id="main-content" class="site-main">
${body}
  </main>
  ${footer()}
  <script src="/js/analytics.js?v=2026.12.05"></script>
  <script src="/js/consent.js?v=2026.12.05"></script>
  <script src="/js/site-ui.js?v=2026.12.05"></script>
  <script src="/js/pages.js?v=2026.12.05"></script>
  <script src="/js/pwa.js?v=2026.12.05"></script>
  ${extraScripts}
</body>
</html>
`;
}

export async function writePage(pathname, html) {
  const clean = pathname.replace(/^\/+|\/+$/g, '');
  const isFile = clean.endsWith('.html');
  const file = isFile
    ? path.join(ROOT, clean)
    : path.join(ROOT, clean, 'index.html');

  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html, 'utf8');
  return file;
}

export function url(pathname) {
  return SITE + pathname;
}
