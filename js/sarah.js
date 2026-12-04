// ===== SARAH AI ASSISTANT — MaxSolving =====
// Moteur NLU local 100% gratuit (zéro modèle payant) + Base de connaissances dynamique + Mode Devis guidé + n8n + PDF

const SARAH_CONFIG = {
  n8nWebhookUrl: 'https://n8n.deposark.com/webhook/devis-maxsolving',
  agencyEmail: 'contact@maxsolving.com',
  whatsappNumber: '+216 26 067 067',
  whatsappUrl: 'https://wa.me/21626067067',
  siteUrl: 'https://maxsolving.com'
};

// État global
let sarahConversation = [];
let sarahMode = 'chat'; // 'chat' | 'devis'
let devisData = {};
let devisStep = 0;
let lastDevisEst = {};
let sarahContext = {
  lastIntent: null,
  lastService: null,
  lastProject: null
};

// Questions guidées pour le devis
const DEVIS_STEPS = [
  { key: 'prenom', q: '👤 Pour commencer, quel est votre **prénom** ?' },
  { key: 'email', q: '📧 Quelle est votre **adresse email** pour recevoir le devis ?' },
  {
    key: 'type',
    q: '🎯 Quel type de projet vous intéresse ?\n\n**1.** Site vitrine\n**2.** E-commerce\n**3.** Application web\n**4.** Automation / Chatbot IA\n**5.** Refonte de site\n\n_(Tapez le numéro ou le nom, ou "annuler" pour quitter le devis)_'
  },
  { key: 'details', q: '📝 Décrivez brièvement votre projet en quelques mots (secteur, fonctionnalités souhaitées...) :' },
  {
    key: 'budget',
    q: '💰 Quel est votre budget approximatif ?\n\n**1.** Moins de 500€\n**2.** 500€ - 1 000€\n**3.** 1 000€ - 3 000€\n**4.** 3 000€ - 5 000€\n**5.** Plus de 5 000€'
  },
  {
    key: 'delai',
    q: '⏱️ Quel est votre délai souhaité ?\n\n**1.** Urgent (moins de 2 semaines)\n**2.** 1 mois\n**3.** 2 à 3 mois\n**4.** Pas de contrainte particulière'
  }
];

const TYPE_MAP = {
  '1': 'Site vitrine',
  '2': 'E-commerce',
  '3': 'Application web',
  '4': 'Automation / Chatbot IA',
  '5': 'Refonte de site'
};
const BUDGET_MAP = {
  '1': 'Moins de 500€',
  '2': '500€ - 1 000€',
  '3': '1 000€ - 3 000€',
  '4': '3 000€ - 5 000€',
  '5': 'Plus de 5 000€'
};
const DELAI_MAP = {
  '1': 'Urgent (< 2 semaines)',
  '2': '1 mois',
  '3': '2 à 3 mois',
  '4': 'Pas de contrainte'
};

// ====================== MODAL ======================

function openSarahModal() {
  const modal = document.getElementById('sarah-modal');
  const bubble = document.getElementById('sarah-bubble');
  if (!modal) return;

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  if (bubble) bubble.classList.add('hidden');

  setTimeout(() => {
    const input = document.getElementById('sarah-input');
    if (input) input.focus();
    scrollMessagesToBottom();
  }, 150);
}

function closeSarahModal() {
  const modal = document.getElementById('sarah-modal');
  const bubble = document.getElementById('sarah-bubble');
  if (!modal) return;

  modal.classList.add('hidden');
  modal.classList.remove('flex');
  if (bubble) bubble.classList.remove('hidden');
}

function askSarah(question) {
  const input = document.getElementById('sarah-input');
  if (!input) return;
  if (sarahMode === 'devis') {
    sarahMode = 'chat';
  }
  input.value = question;
  sendToSarah();
}

// ====================== ENVOI MESSAGE ======================

async function sendToSarah() {
  const input = document.getElementById('sarah-input');
  if (!input) return;
  const message = input.value.trim();
  if (!message) return;

  addMessageToSarah(message, 'user');
  input.value = '';
  showTypingIndicator();

  try {
    // Délai léger pour fluidité visuelle sans latence API
    await new Promise((resolve) => setTimeout(resolve, 260));

    let response;
    if (sarahMode === 'devis') {
      response = await handleDevisStep(message);
    } else {
      response = generateSmartSarahResponse(message);
    }

    hideTypingIndicator();
    addMessageToSarah(response, 'ai');
  } catch (err) {
    console.error('[Sarah] Erreur interne:', err);
    hideTypingIndicator();
    addMessageToSarah(
      'Désolé, une erreur inattendue est survenue. Vous pouvez nous contacter directement à **contact@maxsolving.com** ou sur WhatsApp au **+216 26 067 067**.',
      'ai'
    );
  }
}

// ====================== NLU & MOTEUR INTELLIGENT LOCAL ======================

function normalizeText(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/maxsolsving|max solving|max-solving/g, 'maxsolving')
    .replace(/whatsap+/g, 'whatsapp')
    .replace(/wordpres+/g, 'wordpress')
    .replace(/e-?commerce/g, 'ecommerce')
    .replace(/next\.?js/g, 'nextjs')
    .replace(/node\.?js/g, 'nodejs')
    .replace(/['’`]/g, ' ')
    .replace(/[^a-z0-9€$+\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeText(normalized) {
  return normalized.split(' ').filter((w) => w.length > 1);
}

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const matrix = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[a.length][b.length];
}

function fuzzyHasWord(tokens, target) {
  const maxDist = target.length >= 7 ? 2 : target.length >= 4 ? 1 : 0;
  for (const token of tokens) {
    if (token === target) return true;
    if (token.length >= 4 && target.length >= 4 && token.includes(target)) return true;
    if (maxDist > 0 && Math.abs(token.length - target.length) <= maxDist) {
      if (levenshtein(token, target) <= maxDist) return true;
    }
  }
  return false;
}

function matchScore(normalized, tokens, { phrases = [], keywords = [] }) {
  let score = 0;
  for (const phrase of phrases) {
    if (normalized.includes(phrase)) score += 6;
  }
  for (const kw of keywords) {
    if (kw.includes(' ')) {
      if (normalized.includes(kw)) score += 4;
    } else if (fuzzyHasWord(tokens, kw)) {
      score += 3;
    }
  }
  return score;
}

function getProjectsList() {
  return Array.isArray(window.projectsData) ? window.projectsData : [];
}

function findMatchingProjects(normalized, tokens) {
  const projects = getProjectsList();
  if (!projects.length) return { exact: null, related: [], filterType: null };

  // 1. Recherche d'un projet précis par nom / id
  let bestProject = null;
  let bestScore = 0;
  for (const p of projects) {
    const pTitle = normalizeText(p.title);
    const pId = normalizeText(p.id);
    const titleWords = tokenizeText(pTitle).filter((w) => w.length >= 3);
    let score = 0;

    if (pTitle.length >= 3 && normalized.includes(pTitle)) score += 20;
    if (pId.length >= 3 && normalized.includes(pId)) score += 18;
    for (const tw of titleWords) {
      if (fuzzyHasWord(tokens, tw)) score += 8;
    }

    if (score > bestScore) {
      bestScore = score;
      bestProject = p;
    }
  }

  if (bestProject && bestScore >= 8) {
    return { exact: bestProject, related: [], filterType: 'project' };
  }

  // 2. Recherche par technologie ou secteur dans les projets
  const filterKeywords = [
    'wordpress', 'woocommerce', 'shopify', 'nextjs', 'react', 'php', 'laravel',
    'tailwind', 'bootstrap', 'gsap', 'supabase', 'ecommerce', 'moto', 'motos',
    'boxe', 'sport', 'dj', 'mariage', 'industrie', 'excel', 'formation', 'chat',
    'chats', 'chien', 'chiens', 'animaux', 'serrurier', 'serrure', 'restaurant',
    'medical', 'climatisation', 'electrique', 'voyance', 'bpo', 'informatique'
  ];

  const matchedFilters = filterKeywords.filter((fk) => fuzzyHasWord(tokens, fk));
  if (matchedFilters.length > 0) {
    const related = projects.filter((p) => {
      const haystack = normalizeText(
        [
          p.title,
          p.subtitle,
          p.description,
          ...(p.technologies || []),
          ...(p.category || []),
          p.modalData?.description || ''
        ].join(' ')
      );
      return matchedFilters.some((fk) => haystack.includes(fk));
    });
    if (related.length > 0) {
      return { exact: null, related, filterType: matchedFilters[0] };
    }
  }

  return { exact: null, related: [], filterType: null };
}

function formatProjectSummary(p) {
  const techs = (p.technologies || []).join(', ');
  const features = (p.modalData?.features || []).slice(0, 3).map((f) => `• ${f}`).join('\n');
  const results = p.modalData?.results ? `\n📈 **Résultat :** ${p.modalData.results}` : '';
  return `📁 **${p.title}** — ${p.subtitle}\n\n${p.description}\n\n⚙️ **Technologies :** ${techs}${features ? `\n\n✨ **Points clés :**\n${features}` : ''}${results}\n\n🔗 **Lien :** ${p.link}`;
}

const SERVICE_PROFILES = {
  vitrine: {
    label: 'Site Vitrine',
    prix: 'À partir de **399€** (en Développement Unique, typiquement 399€ - 1 499€) ou dès **69€/mois** en Abonnement Tout-Inclus',
    delai: '**2 à 10 jours** (moyenne 5-10 jours ouvrables)',
    details: 'Design moderne responsive, optimisation SEO, formulaire de contact, performances rapides (HTML5/Tailwind, WordPress ou Next.js).',
    examples: 'Moora Motors, UST Boxe, DJ Ali, Nova Prestige, EFCVC'
  },
  ecommerce: {
    label: 'E-commerce',
    prix: 'À partir de **799€** (typiquement 799€ - 3 499€ selon catalogue et paiements) ou en formule **Abonnement Tout-Inclus**',
    delai: '**10 à 20 jours ouvrables**',
    details: 'Boutique WooCommerce, Shopify ou PHP sur-mesure avec catalogue produits, panier, paiement en ligne sécurisé, gestion des stocks et SEO technique.',
    examples: 'Offipro, Technoplus, Workman, Direct Serrure, BF Pet Food'
  },
  webapp: {
    label: 'Application Web Sur-Mesure',
    prix: 'À partir de **1 499€** (1 499€ - 5 000€+ selon fonctionnalités)',
    delai: '**1 à 3 mois** selon la complexité',
    details: 'Architecture évolutive en React, Next.js, Node.js, PHP/Laravel ou Supabase avec espace utilisateur, tableau de bord et API.',
    examples: 'Excel du Zéro (Next.js + Supabase), Nova Prestige (PHP/Laravel)'
  },
  automation: {
    label: 'Automation IA & Chatbots',
    prix: '**299€ - 999€** selon les workflows et intégrations',
    delai: '**3 à 7 jours**',
    details: 'Chatbots WhatsApp & Web 24/7, qualification de leads vers Google Sheets/CRM, prise de RDV WhatsApp + Google Calendar, suivi commandes en direct et rapports PDF hebdomadaires automatisés via n8n.',
    examples: 'Workflows n8n, chatbots WhatsApp, automatisation CRM'
  },
  refonte: {
    label: 'Refonte de Site Existant',
    prix: '**399€ - 1 999€** selon la taille du site',
    delai: '**1 à 2 semaines**',
    details: 'Modernisation du design, amélioration vitesse (Core Web Vitals), responsive mobile et reprise/optimisation du SEO existant.',
    examples: 'Sites vitrines & e-commerce modernisés'
  }
};

function detectServiceContext(normalized, tokens) {
  if (matchScore(normalized, tokens, { keywords: ['ecommerce', 'boutique', 'magasin', 'vendre', 'woocommerce', 'shopify', 'panier', 'produit'] }) >= 3) {
    return 'ecommerce';
  }
  if (matchScore(normalized, tokens, { keywords: ['automation', 'automatisation', 'automatiser', 'chatbot', 'n8n', 'workflow', 'whatsapp', 'bot', 'crm', 'ia'] }) >= 3 &&
      !fuzzyHasWord(tokens, 'sarah')) {
    return 'automation';
  }
  if (matchScore(normalized, tokens, { phrases: ['application web', 'app web', 'sur mesure', 'plateforme'], keywords: ['application', 'saas', 'nextjs', 'react', 'supabase', 'laravel', 'dashboard'] }) >= 3) {
    return 'webapp';
  }
  if (matchScore(normalized, tokens, { keywords: ['refonte', 'refaire', 'moderniser', 'ameliorer', 'ancien'] }) >= 3) {
    return 'refonte';
  }
  if (matchScore(normalized, tokens, { phrases: ['site vitrine', 'site internet', 'site web', 'creer un site'], keywords: ['vitrine', 'corporate', 'presentation', 'wordpress', 'blog'] }) >= 3) {
    return 'vitrine';
  }
  return null;
}

function generateSmartSarahResponse(message) {
  const normalized = normalizeText(message);
  const tokens = tokenizeText(normalized);

  // 0. Déclenchement explicite du mode Devis
  const explicitDevisTrigger =
    normalized === 'devis' ||
    /^(je veux|faire|generer|creer|demander|lancer|obtenir|commencer)\s+(un\s+)?devis/.test(normalized) ||
    matchScore(normalized, tokens, {
      phrases: ['generer un devis', 'faire un devis', 'demander un devis', 'devis gratuit', 'devis personnalise', 'estimer mon projet']
    }) >= 6;

  if (explicitDevisTrigger) {
    setTimeout(() => startDevisMode(), 80);
    return null;
  }

  // 1. Vérifier si la question porte sur un projet précis ou un filtre portfolio
  const projectSearch = findMatchingProjects(normalized, tokens);
  if (projectSearch.exact) {
    sarahContext.lastProject = projectSearch.exact;
    sarahContext.lastIntent = 'project_detail';
    return formatProjectSummary(projectSearch.exact);
  }

  // 2. Détection du service éventuellement mentionné (ou hérité du contexte pour les questions de suivi)
  const detectedService = detectServiceContext(normalized, tokens);
  const hasWeatherOrOffTopic = normalized.includes('temps fait') || fuzzyHasWord(tokens, 'meteo');
  const isGeneralPluralQuestion = normalized.includes('vos ') || normalized.includes('tous ') || normalized.includes('toutes ');
  const isFollowUp =
    !hasWeatherOrOffTopic &&
    !isGeneralPluralQuestion &&
    tokens.length <= 5 &&
    (fuzzyHasWord(tokens, 'combien') ||
      fuzzyHasWord(tokens, 'prix') ||
      fuzzyHasWord(tokens, 'tarif') ||
      fuzzyHasWord(tokens, 'delai') ||
      fuzzyHasWord(tokens, 'lien') ||
      fuzzyHasWord(tokens, 'technologie') ||
      fuzzyHasWord(tokens, 'exemple'));

  if (detectedService) {
    sarahContext.lastService = detectedService;
  } else if (!isFollowUp) {
    // Réinitialiser le service mémorisé si l'utilisateur change de sujet
    sarahContext.lastService = null;
  }

  if (isFollowUp && sarahContext.lastProject && (fuzzyHasWord(tokens, 'lien') || fuzzyHasWord(tokens, 'technologie'))) {
    return formatProjectSummary(sarahContext.lastProject);
  }

  // 3. Scoring des intentions MaxSolving
  const intents = [
    {
      id: 'greeting',
      score: matchScore(normalized, tokens, {
        phrases: ['ca va', 'comment allez vous', 'comment vas tu'],
        keywords: ['bonjour', 'salut', 'hello', 'hey', 'coucou', 'bonsoir', 'salam', 'marhaba']
      })
    },
    {
      id: 'thanks',
      score: matchScore(normalized, tokens, {
        phrases: ['au revoir', 'a bientot', 'bonne journee'],
        keywords: ['merci', 'super', 'parfait', 'genial', 'top', 'cool', 'bye']
      })
    },
    {
      id: 'sarah_identity',
      score: matchScore(normalized, tokens, {
        phrases: ['qui es tu', 'tu es qui', 'comment tu t appelles', 'tu fonctionnes comment', 'quel modele', 'ia payante'],
        keywords: ['sarah', 'assistante', 'modele', 'gpt', 'gemini', 'payant']
      })
    },
    {
      id: 'about',
      score: matchScore(normalized, tokens, {
        phrases: ['qui etes vous', 'c est quoi maxsolving', 'parle moi de maxsolving', 'a propos', 'qui est le fondateur', 'pourquoi maxsolving'],
        keywords: ['maxsolving', 'agence', 'fondateur', 'amine', 'nouri', 'histoire', 'philosophie', 'equipe', 'mission', 'vision', 'garantie', 'fiable']
      })
    },
    {
      id: 'location',
      score: matchScore(normalized, tokens, {
        phrases: ['ou etes vous', 'ou se trouve', 'quel pays', 'travaillez vous en', 'clients internationaux'],
        keywords: ['tunisie', 'tunis', 'france', 'belgique', 'canada', 'maroc', 'europe', 'international', 'distance', 'adresse', 'localisation', 'pays', 'langue']
      })
    },
    {
      id: 'pricing',
      score: matchScore(normalized, tokens, {
        phrases: ['combien coute', 'quel est le prix', 'quels sont vos tarifs', 'abonnement tout inclus', 'developpement unique', 'coute un site'],
        keywords: ['tarif', 'tarifs', 'prix', 'cout', 'coûte', 'combien', 'budget', 'formule', 'formules', 'abonnement', 'mensuel', 'cher', 'euro', 'devis']
      })
    },
    {
      id: 'delai',
      score: hasWeatherOrOffTopic ? 0 : matchScore(normalized, tokens, {
        phrases: ['combien de temps', 'quel delai', 'quels delais', 'en combien de jours', 'delai de livraison', 'temps de realisation'],
        keywords: ['delai', 'delais', 'rapide', 'urgence', 'urgent', 'livraison', 'jours', 'semaine', 'duree']
      })
    },
    {
      id: 'services_all',
      score: matchScore(normalized, tokens, {
        phrases: ['que faites vous', 'quels sont vos services', 'que proposez vous', 'vos expertises'],
        keywords: ['service', 'services', 'prestation', 'prestations', 'expertise', 'expertises', 'offre', 'offres']
      })
    },
    {
      id: 'automation_n8n',
      score: matchScore(normalized, tokens, {
        phrases: ['chatbot whatsapp', 'automatisation ia', 'workflow n8n'],
        keywords: ['n8n', 'automation', 'automatisation', 'automatiser', 'chatbot', 'whatsapp', 'workflow', 'crm', 'calendrier', 'rapport']
      })
    },
    {
      id: 'seo_branding',
      score: matchScore(normalized, tokens, {
        phrases: ['identite visuelle', 'referencement naturel', 'reseaux sociaux', 'charte graphique'],
        keywords: ['seo', 'referencement', 'google', 'logo', 'branding', 'design', 'charte', 'visuel', 'banniere', 'yoast', 'rank']
      })
    },
    {
      id: 'hosting_infra',
      score: matchScore(normalized, tokens, {
        phrases: ['nom de domaine', 'email professionnel', 'emails professionnels', 'email pro', 'emails pro', 'hebergement web'],
        keywords: ['hebergement', 'heberger', 'domaine', 'serveur', 'vps', 'ovh', 'aws', 'docker', 'nginx', 'traefik', 'securite', 'ssl', 'rgpd', 'sauvegarde', 'backup']
      })
    },
    {
      id: 'maintenance_support',
      score: matchScore(normalized, tokens, {
        phrases: ['apres la livraison', 'politique de revision', 'support technique'],
        keywords: ['maintenance', 'support', 'revision', 'revisions', 'modification', 'modifications', 'formation', 'suivi', 'sav', 'apres']
      })
    },
    {
      id: 'consultation',
      score: matchScore(normalized, tokens, {
        phrases: ['je ne sais pas', 'besoin de conseil', 'prendre rendez vous', 'cahier des charges'],
        keywords: ['conseil', 'consultation', 'accompagner', 'accompagnement', 'cahier', 'rdv', 'rendez', 'gratuite', 'audit']
      })
    },
    {
      id: 'payment',
      score: matchScore(normalized, tokens, {
        phrases: ['moyen de paiement', 'comment payer', 'mode de paiement', 'payer en plusieurs fois'],
        keywords: ['paiement', 'payer', 'flouci', 'd17', 'amen', 'virement', 'western', 'union', 'paypal', 'crypto', 'bitcoin', 'usdt', 'tranche', 'echeancier']
      })
    },
    {
      id: 'technologies',
      score: matchScore(normalized, tokens, {
        phrases: ['quelles technologies', 'stack technique', 'quel langage'],
        keywords: ['technologie', 'technologies', 'stack', 'wordpress', 'shopify', 'react', 'nextjs', 'php', 'laravel', 'tailwind', 'bootstrap', 'supabase', 'mysql', 'nodejs', 'python', 'strapi']
      })
    },
    {
      id: 'portfolio',
      score: matchScore(normalized, tokens, {
        phrases: ['vos realisations', 'vos projets', 'exemples de sites', 'voir le portfolio'],
        keywords: ['portfolio', 'realisation', 'realisations', 'projet', 'projets', 'exemple', 'exemples', 'reference', 'references', 'client', 'clients']
      })
    },
    {
      id: 'contact',
      score: matchScore(normalized, tokens, {
        phrases: ['comment vous contacter', 'vous joindre', 'numero de telephone', 'adresse email'],
        keywords: ['contact', 'contacter', 'joindre', 'telephone', 'numero', 'email', 'mail', 'whatsapp', 'appeler', 'linkedin', 'github', 'instagram']
      })
    }
  ];

  intents.sort((a, b) => b.score - a.score);
  const top = intents[0];
  const second = intents[1];

  // Si un filtre portfolio correspond (ex: "projets wordpress", "sites ecommerce")
  if (projectSearch.related.length > 0 && (top.id === 'portfolio' || top.id === 'technologies' || top.score <= 6)) {
    const list = projectSearch.related
      .slice(0, 5)
      .map((p) => `• **${p.title}** (${p.subtitle}) — ${p.link}`)
      .join('\n');
    const extra = projectSearch.related.length > 5 ? `\n_(+ ${projectSearch.related.length - 5} autre(s) projet(s) sur la page Portfolio)_` : '';
    sarahContext.lastIntent = 'portfolio';
    return `📁 **Projets MaxSolving correspondants (${projectSearch.related.length}) :**\n\n${list}${extra}\n\n💬 Demandez-moi les détails de l'un de ces projets par son nom !`;
  }

  // Question combinée Tarifs + Délais (générale)
  if (top.id === 'pricing' && second?.id === 'delai' && second.score >= 3 && !detectedService) {
    sarahContext.lastIntent = 'pricing';
    return `💰 **Tarifs & ⏱️ Délais MaxSolving :**\n\n• **Site vitrine :** dès **399€** (399€ - 1 499€) • *2 à 10 jours*\n• **E-commerce :** dès **799€** (799€ - 3 499€) • *10 à 20 jours*\n• **Application web :** dès **1 499€** (1 499€ - 5 000€+) • *1 à 3 mois*\n• **Automation IA / n8n :** **299€ - 999€** • *3 à 7 jours*\n• **Abonnement Tout-Inclus :** dès **69€/mois** (hébergement + maintenance + SEO + support 24/7)\n\n📋 Tapez **"devis"** pour recevoir votre estimation personnalisée !`;
  }

  // Question combinée Service spécifique + Prix / Délai (ou suivi contextuel)
  const effectiveService = detectedService || (isFollowUp ? sarahContext.lastService : null);
  if (effectiveService && (top.id === 'pricing' || top.id === 'delai' || top.score < 5)) {
    const profile = SERVICE_PROFILES[effectiveService];
    sarahContext.lastIntent = top.id;
    return `🎯 **${profile.label} — MaxSolving**\n\n💰 **Tarif :** ${profile.prix}\n⏱️ **Délai :** ${profile.delai}\n🛠️ **Inclus :** ${profile.details}\n📁 **Exemples :** ${profile.examples}\n\n📋 Tapez **"devis"** pour obtenir une estimation personnalisée en 1 minute !`;
  }

  if (top.score >= 3) {
    sarahContext.lastIntent = top.id;
    return buildIntentResponse(top.id, message);
  }

  // Fallback intelligent et honnête si la question est hors-sujet ou trop vague
  return `Je suis spécialisée sur tout ce qui concerne **MaxSolving** (services, tarifs, délais, technologies, portfolio, hébergement, paiement et devis).\n\nVoici ce que je peux vous expliquer immédiatement :\n• 💰 **Tarifs & formules** (Développement Unique dès 399€ ou Tout-Inclus dès 69€/mois)\n• ⏱️ **Délais de réalisation** et révisions illimitées\n• 🛠️ **Services** (Sites web, E-commerce, Apps Next.js/PHP, Automation IA & n8n)\n• 📁 **Nos ${getProjectsList().length || '20+'} réalisations** (Moora Motors, UST Boxe, DJ Ali, Nova Prestige, Offipro...)\n• 📋 **Devis gratuit** : tapez **"devis"** pour le générer ici en 1 minute\n\n📞 Besoin d'un échange direct ? **contact@maxsolving.com** ou WhatsApp **+216 26 067 067**.`;
}

function buildIntentResponse(intentId) {
  const projects = getProjectsList();
  const projectCount = projects.length || 23;

  switch (intentId) {
    case 'greeting':
      return `👋 Bonjour ! Je suis **Sarah**, l'assistante de **MaxSolving**.\n\nJe peux répondre à toutes vos questions sur nos **services**, **tarifs**, **délais**, **projets réalisés** ou vous aider à créer un **devis gratuit** en 1 minute.\n\nComment puis-je vous aider aujourd'hui ?`;

    case 'thanks':
      return `Avec grand plaisir ! 😊 N'hésitez pas si vous avez d'autres questions sur **MaxSolving**, ou tapez **"devis"** pour lancer votre projet.\n\n📞 Contact direct : **contact@maxsolving.com** | WhatsApp : **+216 26 067 067**`;

    case 'sarah_identity':
      return `🤖 Je suis **Sarah**, l'assistante interactive intégrée de **MaxSolving**.\n\nJe fonctionne localement avec la **base de connaissances officielle MaxSolving** (sans aucun modèle payant ni latence) pour vous renseigner sur nos offres, nos ${projectCount} réalisations et générer votre **devis PDF** envoyé directement à notre équipe !`;

    case 'about':
      return `🚀 **À propos de MaxSolving :**\n\nFondée en **2025** par **Amine Nouri** (développeur web full-stack), MaxSolving est une agence digitale basée à **Tunis (Tunisie)** qui accompagne des entreprises en **Tunisie, France, Belgique, Canada, Maroc** et à l'international.\n\n💡 **Notre philosophie :** être un **partenaire, pas un simple prestataire**, avec transparence totale, révisions illimitées pendant le développement et **${projectCount} projets** livrés.`;

    case 'location':
      return `🌍 **Localisation & Zone d'intervention :**\n\nNous sommes basés à **Tunis (Tunisie)** et travaillons 100% à distance avec des clients en **Tunisie, France, Belgique, Canada, Maroc** et dans toute la francophonie.\n\n🗣️ Services disponibles en **Français, Arabe et Anglais**, avec des moyens de paiement adaptés localement et à l'international.`;

    case 'pricing':
      return `💰 **Nos 2 formules MaxSolving :**\n\n**1. Développement Unique — dès 399€**\n• Paiement après validation client (ou en 2 tranches)\n• Site sur-mesure, formation incluse, support **12 mois** et propriété totale\n\n**2. Abonnement Tout-Inclus — dès 69€/mois** *(engagement 1 an)*\n• Site sur-mesure + hébergement haute performance + maintenance & mises à jour illimitées + SEO + sauvegardes quotidiennes + support 24/7\n\n📊 **Fourchettes par projet :** Vitrine (399€-1 499€) • E-commerce (799€-3 499€) • App Web (1 499€+) • Automation IA (299€-999€).\n\n📋 Tapez **"devis"** pour un devis personnalisé en 1 minute !`;

    case 'delai':
      return `⏱️ **Délais moyens de réalisation :**\n\n• **Site vitrine :** 2 à 10 jours\n• **E-commerce :** 10 à 20 jours\n• **Refonte de site :** 1 à 2 semaines\n• **Automation IA / Chatbot :** 3 à 7 jours\n• **Application web sur-mesure :** 1 à 3 mois\n\n⚡ *Une accélération urgente est possible sur demande.*`;

    case 'services_all':
      return `🛠️ **Nos 3 pôles d'expertise MaxSolving :**\n\n1️⃣ **Développement Web :** Sites vitrines, E-commerce (WooCommerce, Shopify, PHP), Blogs/CMS (WordPress, Strapi) et Applications Web (React, Next.js, Node.js, Laravel).\n2️⃣ **Automation & IA :** Chatbots WhatsApp/Web 24/7, workflows **n8n**, synchronisation CRM, prise de RDV et rapports automatisés.\n3️⃣ **Conseil, Design & Infrastructure :** Transformation digitale, identité visuelle, SEO complet, serveurs VPS/Docker, hébergement et emails pro.\n\nSur quel service souhaitez-vous plus de détails ?`;

    case 'automation_n8n':
      return `🤖 **Automation IA & Workflows n8n :**\n\nNous automatisons vos tâches répétitives (**299€ - 999€**, livré en **3 à 7 jours**) :\n• **Qualification de leads :** Chatbot → fiche client automatique dans Google Sheets / CRM\n• **Rendez-vous auto :** Choix de créneau → notification WhatsApp + Google Calendar\n• **Suivi commandes :** Statut en direct sur WhatsApp\n• **Rapports auto :** PDF hebdomadaire envoyé par email\n\n📋 Tapez **"devis"** pour automatiser votre activité !`;

    case 'seo_branding':
      return `🎨 **SEO & Identité Visuelle :**\n\n• **SEO technique & local :** Audit SEO complet, Core Web Vitals, données structurées JSON-LD, Yoast SEO / Rank Math (Tunisie, France, Belgique).\n• **Branding & Design :** Création de logos, chartes graphiques et visuels pour les réseaux sociaux (bannières, posts, couvertures).`;

    case 'hosting_infra':
      return `🖥️ **Hébergement, Domaines & Serveurs :**\n\nNous proposons 2 options :\n1. **Option DIY :** Nous vous aidons à acheter et configurer votre propre hébergement (OVH Cloud recommandé pour débuter, AWS pour les projets lourds).\n2. **Option Tout-Inclus (dès 69€/mois) :** Hébergement haute performance, SSL, sauvegardes quotidiennes et gestion serveur (VPS, Docker, Nginx, Traefik) gérés par nous.\n\n📧 Nous créons aussi vos **emails professionnels** \`@votreentreprise.com\`.`;

    case 'maintenance_support':
      return `🛡️ **Révisions, Support & Après-livraison :**\n\n• **Pendant le projet :** Révisions illimitées avec cycles de feedback et corrections sous **24-48h**.\n• **Après livraison :** **Formation gratuite (1h)** pour gérer votre site + support technique inclus (12 mois en Développement Unique, 24/7 en Tout-Inclus).\n• **Option maintenance :** Mises à jour, sécurité et sauvegardes quotidiennes.`;

    case 'consultation':
      return `🧭 **Accompagnement & Consultation Gratuite :**\n\n80% de nos clients démarrent sans cahier des charges précis ! Nous offrons une **consultation gratuite de 45 minutes** pour analyser vos besoins, votre marché et vos concurrents.\n\n📋 Vous pouvez aussi générer un **devis express** ici en tapant **"devis"** ou utiliser le formulaire complet sur la page Devis.`;

    case 'payment':
      return `💳 **Moyens de paiement flexibles :**\n\n🇹🇳 **Tunisie :** Virement bancaire (Amen Bank), **Flouci**, **D17**\n🌍 **International :** **Western Union**, virement international, **Crypto-monnaies** (Bitcoin, USDT sur demande), PayPal *(bientôt disponible)*\n\n✅ **Échéancier :** Paiement **après validation client** (recommandé) ou en **2 tranches** selon le projet.`;

    case 'technologies':
      return `⚙️ **Stack technique MaxSolving :**\n\n• **Frontend :** HTML5, CSS3, JavaScript, Tailwind CSS, Bootstrap, GSAP, Three.js, React, Next.js\n• **CMS & E-commerce :** WordPress, WooCommerce, Elementor, Divi, Shopify, Strapi\n• **Backend & BDD :** PHP, Laravel, Node.js, Python, MySQL, PostgreSQL, Supabase, MongoDB\n• **Automation & Infra :** n8n, Make, Zapier, Docker, Nginx, Traefik`;

    case 'portfolio': {
      const recent = projects
        .slice(0, 6)
        .map((p) => `• **${p.title}** — ${p.subtitle} (${p.link})`)
        .join('\n');
      return `📁 **Nos ${projectCount} réalisations (aperçu des plus récentes) :**\n\n${recent}\n\n🔍 Demandez-moi des détails sur un projet précis (ex: *"Moora Motors"*, *"UST Boxe"*, *"DJ Ali"*, *"Nova Prestige"*) ou filtrez par techno (*"projets WordPress"*, *"projets e-commerce"*).`;
    }

    case 'contact':
      return `📞 **Contacter MaxSolving :**\n\n• 📧 **Email :** contact@maxsolving.com *(réponse sous 24h)*\n• 💬 **WhatsApp :** +216 26 067 067 *(réponse immédiate — ${SARAH_CONFIG.whatsappUrl})*\n• 📋 **Devis interactif :** Tapez **"devis"** ici même pour recevoir votre estimation PDF !\n\n🌍 Basés à Tunis, disponibles 7j/7 pour vos projets.`;

    default:
      return `🤖 Comment puis-je vous aider sur **MaxSolving** ? Posez-moi une question sur nos tarifs, délais, services, réalisations ou tapez **"devis"** !`;
  }
}

// ====================== MODE DEVIS GUIDÉ ======================

function startDevisMode() {
  sarahMode = 'devis';
  devisData = {};
  devisStep = 0;
  const intro = `📋 **Génération de devis personnalisé**\n\nJe vais vous poser quelques questions rapides (environ 1 minute) pour établir votre devis.\n\n${DEVIS_STEPS[0].q}`;
  addMessageToSarah(intro, 'ai');
}

async function handleDevisStep(answer) {
  const step = DEVIS_STEPS[devisStep];
  const raw = answer.trim();
  const norm = normalizeText(raw);

  if (['annuler', 'stop', 'quitter', 'retour', 'exit', 'cancel'].includes(norm)) {
    sarahMode = 'chat';
    devisData = {};
    devisStep = 0;
    return '✅ Mode devis annulé. Vous pouvez me poser n\'importe quelle autre question sur **MaxSolving** !';
  }

  let value = raw;
  if (step.key === 'type') value = TYPE_MAP[value] || value;
  if (step.key === 'budget') value = BUDGET_MAP[value] || value;
  if (step.key === 'delai') value = DELAI_MAP[value] || value;

  if (step.key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return '⚠️ Cette adresse email semble invalide. Pouvez-vous la vérifier ? *(ou tapez "annuler")*';
  }

  devisData[step.key] = value;
  devisStep++;

  if (devisStep < DEVIS_STEPS.length) {
    return DEVIS_STEPS[devisStep].q;
  }
  return await generateAndSendDevis();
}

// ====================== GÉNÉRATION DEVIS ======================

async function generateAndSendDevis() {
  sarahMode = 'chat';

  const estimates = {
    'Site vitrine': { prix: '399€ - 1 499€', delai: '2 - 10 jours' },
    'E-commerce': { prix: '799€ - 3 499€', delai: '10 - 20 jours' },
    'Application web': { prix: '1 499€ - 5 000€+', delai: '1 - 3 mois' },
    'Automation / Chatbot IA': { prix: '299€ - 999€', delai: '3 - 7 jours' },
    'Refonte de site': { prix: '399€ - 1 999€', delai: '1 - 2 semaines' }
  };
  const est = estimates[devisData.type] || { prix: 'Sur devis (dès 399€)', delai: 'À définir' };
  lastDevisEst = est;

  const devisRef = 'MS-' + Date.now().toString().slice(-6);

  injectDevisCard(est, devisRef);
  await sendToN8n(est, devisRef);

  return `✅ Votre devis **#${devisRef}** a été généré !\n\n📧 Un email de confirmation sera envoyé à **${escapeHtml(devisData.email)}**.\n\nNous vous contacterons dans les **24h** pour affiner ce devis ensemble.\n\n💬 Avez-vous d'autres questions ?`;
}

function buildDevisHTML(est, ref) {
  const safeRef = escapeHtml(ref || 'MS-' + Date.now().toString().slice(-6));
  return `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#0a0a0a;color:#fff;padding:30px;border-radius:12px;">
      <h2 style="color:#00F0FF;margin-bottom:5px;">📋 Devis MaxSolving</h2>
      <p style="color:#aaa;margin-top:0;">Référence : ${safeRef}</p>
      <hr style="border-color:#ffffff20;margin:20px 0;">
      <table style="width:100%;border-collapse:collapse;">
        <tr><td style="padding:8px 0;color:#aaa;">Nom</td><td style="padding:8px 0;color:#fff;">${escapeHtml(devisData.prenom || '')}</td></tr>
        <tr><td style="padding:8px 0;color:#aaa;">Email</td><td style="padding:8px 0;color:#fff;">${escapeHtml(devisData.email || '')}</td></tr>
        <tr><td style="padding:8px 0;color:#aaa;">Type de projet</td><td style="padding:8px 0;color:#fff;">${escapeHtml(devisData.type || '')}</td></tr>
        <tr><td style="padding:8px 0;color:#aaa;">Description</td><td style="padding:8px 0;color:#fff;">${escapeHtml(devisData.details || '')}</td></tr>
        <tr><td style="padding:8px 0;color:#aaa;">Budget client</td><td style="padding:8px 0;color:#fff;">${escapeHtml(devisData.budget || '')}</td></tr>
        <tr><td style="padding:8px 0;color:#aaa;">Délai souhaité</td><td style="padding:8px 0;color:#fff;">${escapeHtml(devisData.delai || '')}</td></tr>
        <tr style="border-top:1px solid #ffffff20;">
          <td style="padding:12px 0;color:#00F0FF;font-weight:bold;">💰 Estimation prix</td>
          <td style="padding:12px 0;color:#00F0FF;font-weight:bold;">${escapeHtml(est.prix || '')}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#00F0FF;font-weight:bold;">⏱️ Délai estimé</td>
          <td style="padding:8px 0;color:#00F0FF;font-weight:bold;">${escapeHtml(est.delai || '')}</td>
        </tr>
      </table>
      <hr style="border-color:#ffffff20;margin:20px 0;">
      <p style="color:#aaa;font-size:12px;">MaxSolving • contact@maxsolving.com • +216 26 067 067</p>
    </div>
  `;
}

function injectDevisCard(est, ref) {
  const messagesDiv = document.getElementById('sarah-messages');
  if (!messagesDiv) return;
  const card = document.createElement('div');
  card.className = 'flex gap-3 animate-fade-in';
  card.innerHTML = `
    <div class="flex-shrink-0">
      <div class="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
        <span class="text-xs text-primary font-bold">S</span>
      </div>
    </div>
    <div class="flex-1 max-w-[90%]">
      <div class="bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/30 rounded-2xl rounded-tl-none p-4 space-y-2">
        <p class="text-primary font-bold text-sm">📋 Devis #${escapeHtml(ref)}</p>
        <div class="text-xs text-gray-300 space-y-1">
          <div class="flex justify-between"><span class="text-gray-500">Client</span><span>${escapeHtml(devisData.prenom || '')}</span></div>
          <div class="flex justify-between"><span class="text-gray-500">Projet</span><span>${escapeHtml(devisData.type || '')}</span></div>
          <div class="flex justify-between"><span class="text-gray-500">Budget</span><span>${escapeHtml(devisData.budget || '')}</span></div>
          <div class="flex justify-between"><span class="text-gray-500">Délai souhaité</span><span>${escapeHtml(devisData.delai || '')}</span></div>
          <hr class="border-white/10 my-2">
          <div class="flex justify-between text-primary font-bold"><span>💰 Estimation</span><span>${escapeHtml(est.prix || '')}</span></div>
          <div class="flex justify-between text-primary font-bold"><span>⏱️ Délai</span><span>${escapeHtml(est.delai || '')}</span></div>
        </div>
        <button onclick="downloadDevisPDF('${escapeHtml(ref)}')"
          class="w-full mt-3 py-2 rounded-lg bg-primary/20 hover:bg-primary/40 text-primary text-xs font-bold transition-colors border border-primary/30">
          ⬇️ Télécharger le devis PDF
        </button>
      </div>
      <p class="text-xs text-gray-500 mt-1 ml-2">Sarah • Devis généré</p>
    </div>
  `;
  messagesDiv.appendChild(card);
  scrollMessagesToBottom();
}

// ====================== PDF DOWNLOAD ======================

function downloadDevisPDF(ref) {
  if (window.jspdf && window.jspdf.jsPDF) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFont('helvetica');
    doc.setFontSize(20);
    doc.setTextColor(0, 240, 255);
    doc.text('Devis MaxSolving', 20, 25);
    doc.setFontSize(11);
    doc.setTextColor(150, 150, 150);
    doc.text(`Référence : ${ref}`, 20, 35);
    doc.setFontSize(12);
    const lines = [
      ['Client', devisData.prenom || ''],
      ['Email', devisData.email || ''],
      ['Type de projet', devisData.type || ''],
      ['Description', devisData.details || ''],
      ['Budget client', devisData.budget || ''],
      ['Délai souhaité', devisData.delai || ''],
      ['', ''],
      ['Estimation prix', lastDevisEst?.prix || ''],
      ['Délai estimé', lastDevisEst?.delai || '']
    ];
    let y = 55;
    lines.forEach(([k, v]) => {
      if (k) {
        doc.setTextColor(120, 120, 120);
        doc.text(k + ' :', 20, y);
        doc.setTextColor(30, 30, 30);
        const wrapped = doc.splitTextToSize(String(v), 110);
        doc.text(wrapped, 80, y);
        y += Math.max(10, wrapped.length * 7);
      } else {
        y += 6;
      }
    });
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text('MaxSolving • contact@maxsolving.com • +216 26 067 067', 20, 270);
    doc.save(`Devis-MaxSolving-${ref}.pdf`);
  } else {
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(buildDevisHTML({ prix: lastDevisEst?.prix || '', delai: lastDevisEst?.delai || '' }, ref));
      win.document.close();
      win.print();
    }
  }
}

// ====================== ENVOI N8N ======================

async function sendToN8n(est, ref) {
  if (!SARAH_CONFIG.n8nWebhookUrl || SARAH_CONFIG.n8nWebhookUrl === 'VOTRE_WEBHOOK_N8N_ICI') {
    return;
  }

  const payload = {
    nom: devisData.prenom || '',
    email: devisData.email || '',
    telephone: '',
    entreprise: '',
    modele_service_label: 'Devis Sarah IA',
    types_projet: [devisData.type || 'Non spécifié'],
    budget: devisData.budget || 'Non spécifié',
    message: `Description: ${devisData.details || ''}\n\nDélai souhaité: ${devisData.delai || ''}\n\n[Estimation Sarah IA]\nPrix: ${est.prix}\nDélai: ${est.delai}\nRéférence: #${ref}`,
    source: 'sarah-ia',
    date_soumission: new Date().toLocaleString('fr-FR'),
    url_page: window.location.href
  };

  try {
    await fetch(SARAH_CONFIG.n8nWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (e) {
    console.warn('⚠️ n8n webhook non joignable:', e);
  }
}

// ====================== UI HELPERS ======================

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function addMessageToSarah(text, sender) {
  if (text === null || text === undefined) return;
  const messagesDiv = document.getElementById('sarah-messages');
  if (!messagesDiv) return;

  const div = document.createElement('div');
  div.className = `flex gap-3 animate-fade-in ${sender === 'user' ? 'justify-end' : ''}`;

  if (sender === 'ai') {
    div.innerHTML = `
      <div class="flex-shrink-0">
        <div class="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
          <span class="text-xs text-primary font-bold">S</span>
        </div>
      </div>
      <div class="flex-1 max-w-[85%]">
        <div class="message-bubble-ai rounded-2xl rounded-tl-none p-4">
          <p class="text-white whitespace-pre-line">${formatSarahMessage(text)}</p>
        </div>
        <p class="text-xs text-gray-500 mt-1 ml-2">Sarah • Maintenant</p>
      </div>`;
  } else {
    div.innerHTML = `
      <div class="flex-1 max-w-[85%]">
        <div class="message-bubble-user rounded-2xl rounded-tr-none p-4 ml-auto">
          <p class="text-white whitespace-pre-line">${escapeHtml(text)}</p>
        </div>
        <p class="text-xs text-gray-500 mt-1 mr-2 text-right">Vous • Maintenant</p>
      </div>
      <div class="flex-shrink-0">
        <div class="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center">
          <span class="text-xs text-gray-400 font-bold">👤</span>
        </div>
      </div>`;
  }

  messagesDiv.appendChild(div);
  scrollMessagesToBottom();
  sarahConversation.push({ sender, text, timestamp: new Date() });
}

function formatSarahMessage(text) {
  return escapeHtml(text)
    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-primary">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em class="text-gray-300">$1</em>')
    .replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 bg-white/10 rounded text-primary text-xs">$1</code>')
    .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-primary underline">$1</a>')
    .replace(/\n/g, '<br>');
}

function showTypingIndicator() {
  const el = document.getElementById('sarah-typing');
  if (el) {
    el.classList.remove('hidden');
    scrollMessagesToBottom();
  }
}

function hideTypingIndicator() {
  const el = document.getElementById('sarah-typing');
  if (el) el.classList.add('hidden');
}

function scrollMessagesToBottom() {
  const div = document.getElementById('sarah-messages');
  if (div) {
    setTimeout(() => {
      div.scrollTop = div.scrollHeight;
    }, 80);
  }
}

// ====================== INIT ======================

document.addEventListener('DOMContentLoaded', function () {
  console.log('✅ Sarah AI (Base de connaissances MaxSolving + Devis) initialisée');

  // Support clavier (Entrée / Espace) sur la bulle Sarah
  const bubble = document.getElementById('sarah-bubble');
  if (bubble) {
    bubble.setAttribute('role', 'button');
    bubble.setAttribute('tabindex', '0');
    bubble.setAttribute('aria-label', 'Ouvrir le chat avec Sarah');
    bubble.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openSarahModal();
      }
    });
  }

  // Bouton devis rapide dans les suggestions
  const suggestionsBar = document.querySelector('#sarah-modal .flex.flex-wrap.gap-2');
  if (suggestionsBar && !suggestionsBar.querySelector('[data-sarah-devis]')) {
    const btn = document.createElement('button');
    btn.setAttribute('data-sarah-devis', '1');
    btn.onclick = () => {
      openSarahModal();
      startDevisMode();
    };
    btn.className = 'text-xs px-3 py-1.5 rounded-full bg-white/5 hover:bg-yellow-500/20 text-gray-300 hover:text-yellow-400 transition-all';
    btn.innerHTML = '📋 Devis gratuit';
    suggestionsBar.appendChild(btn);
  }

  // Animation bulle après 3s
  setTimeout(() => {
    const modal = document.getElementById('sarah-modal');
    if (modal && !modal.classList.contains('flex') && bubble) {
      bubble.classList.add('animate-bounce');
      setTimeout(() => bubble.classList.remove('animate-bounce'), 1000);
    }
  }, 3000);
});

// Export pour tests éventuels (Node)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    generateSmartSarahResponse,
    normalizeText,
    findMatchingProjects,
    openSarahModal,
    closeSarahModal
  };
}
