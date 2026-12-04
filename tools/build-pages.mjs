#!/usr/bin/env node
/**
 * Génère les pages statiques de MaxSolving + le sitemap.
 *
 * Usage : node tools/build-pages.mjs
 *
 * Le script centralise le header, le footer, les métadonnées SEO,
 * les données structurées et le maillage interne. Les pages générées
 * sont des fichiers HTML autonomes, servis directement par Nginx.
 */

import { writeFile } from 'node:fs/promises';
import path from 'node:path';

import { SITE, UPDATED, writePage } from './layout.mjs';
import { services } from './services.mjs';
import { projects } from './projects.mjs';
import { articles } from './articles.mjs';
import {
  servicesPage,
  servicePage,
  portfolioPage,
  projectPage,
  agencePage,
  contactPage,
  devisPage,
  blogPage,
  articlePage,
  legalPages,
  errorPages,
  merciPage
} from './pages-content.mjs';

const ROOT = process.cwd();

/** @type {{pathname: string, priority: string, changefreq: string}[]} */
const indexable = [];

function add(pathname, priority = '0.6', changefreq = 'monthly') {
  const clean = pathname.endsWith('/') ? pathname : pathname + '/';
  indexable.push({ pathname: clean, priority, changefreq });
}

const jobs = [];

jobs.push({ pathname: '/services/', html: servicesPage() });
add('/services/', '0.9', 'monthly');

for (const service of services) {
  const pathname = `/services/${service.slug}/`;
  jobs.push({ pathname, html: servicePage(service) });
  add(pathname, '0.8', 'monthly');
}

jobs.push({ pathname: '/portfolio/', html: portfolioPage() });
add('/portfolio/', '0.9', 'monthly');

for (const project of projects.filter((item) => item.detail)) {
  const pathname = `/portfolio/${project.id}/`;
  jobs.push({ pathname, html: projectPage(project) });
  add(pathname, '0.6', 'yearly');
}

jobs.push({ pathname: '/agence/', html: agencePage() });
add('/agence/', '0.7', 'monthly');

jobs.push({ pathname: '/contact/', html: contactPage() });
add('/contact/', '0.8', 'yearly');

jobs.push({ pathname: '/devis/', html: devisPage() });
add('/devis/', '0.9', 'yearly');

jobs.push({ pathname: '/blog/', html: blogPage() });
add('/blog/', '0.8', 'weekly');

for (const article of articles) {
  const pathname = `/blog/${article.slug}/`;
  jobs.push({ pathname, html: articlePage(article) });
  add(pathname, '0.7', 'monthly');
}

for (const html of legalPages()) {
  const match = html.match(/<link rel="canonical" href="([^"]+)"/);
  if (!match) continue;
  const pathname = match[1].replace(SITE, '');
  jobs.push({ pathname, html });
  add(pathname, '0.3', 'yearly');
}

for (const html of errorPages()) {
  const match = html.match(/<link rel="canonical" href="([^"]+)"/);
  if (!match) continue;
  jobs.push({ pathname: match[1].replace(SITE, ''), html });
}

jobs.push({ pathname: '/merci/', html: merciPage() });

/* ------------------------------------------------------------------ */
/* Écriture des pages                                                   */
/* ------------------------------------------------------------------ */

let written = 0;
for (const job of jobs) {
  await writePage(job.pathname, job.html);
  written += 1;
}

/* ------------------------------------------------------------------ */
/* Sitemap                                                              */
/* ------------------------------------------------------------------ */

const urls = [
  { pathname: '/', priority: '1.0', changefreq: 'weekly' },
  ...indexable
]
  .filter((item, index, all) => all.findIndex((other) => other.pathname === item.pathname) === index)
  .map(
    (item) => `  <url>
    <loc>${SITE}${item.pathname}</loc>
    <lastmod>${UPDATED}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`
  )
  .join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

await writeFile(path.join(ROOT, 'sitemap.xml'), sitemap, 'utf8');

console.log(`✓ ${written} pages générées`);
console.log(`✓ sitemap.xml mis à jour (${indexable.length + 1} URLs)`);
