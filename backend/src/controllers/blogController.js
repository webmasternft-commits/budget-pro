import crypto from 'crypto';
import prisma from '../lib/prisma.js';

// ============================================
// CRON SECRET VALIDATION (timing-safe, header/query compatible)
// ============================================
function getCronSecretFromRequest(req) {
  const headerSecret = req.headers['x-cron-secret'];
  if (headerSecret) return headerSecret;

  const auth = req.headers.authorization;
  if (auth?.startsWith('Bearer ')) return auth.slice(7).trim();

  const querySecret = req.query?.secret;
  if (querySecret) return querySecret;

  return null;
}

function validateCronSecret(req) {
  const cronSecret = getCronSecretFromRequest(req);
  if (!cronSecret || !process.env.CRON_SECRET) return false;

  try {
    const secretBuffer = Buffer.from(cronSecret);
    const envBuffer = Buffer.from(process.env.CRON_SECRET);
    return secretBuffer.length === envBuffer.length && crypto.timingSafeEqual(secretBuffer, envBuffer);
  } catch {
    return false;
  }
}

// ============================================
// IN-MEMORY CACHE (serverless-friendly, TTL-based)
// ============================================
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 min

function cacheGet(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > CACHE_TTL) { cache.delete(key); return null; }
  return entry.data;
}

function cacheSet(key, data) {
  cache.set(key, { data, ts: Date.now() });
  if (cache.size > 200) {
    const oldest = cache.keys().next().value;
    cache.delete(oldest);
  }
}

function cacheInvalidate(prefix) {
  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) cache.delete(key);
  }
}

// ============================================
// INDEXNOW - Notification instantanée Bing/Yandex
// ============================================
const INDEXNOW_KEY = process.env.INDEXNOW_KEY || '';
const SITE_URL = process.env.SITE_URL || 'https://budgetpro.fr';
const BLOG_CATEGORY_LABELS = Object.freeze({
  epargne: 'Épargne',
  budget: 'Budget',
  astuces: 'Astuces',
  investissement: 'Investissement',
  dettes: 'Dettes & Crédits',
  revenus: 'Revenus',
  fiscalite: 'Fiscalité',
  organisation: 'Organisation',
  immobilier: 'Immobilier',
  retraite: 'Retraite',
  credit: 'Crédit',
  assurance: 'Assurance',
  actualites: 'Actualités',
  conseils: 'Conseils'
});
const BLOG_CATEGORY_IDS = Object.freeze(Object.keys(BLOG_CATEGORY_LABELS));
const BLOG_CATEGORY_SET = new Set(BLOG_CATEGORY_IDS);

const isAllowedCategory = (category) => BLOG_CATEGORY_SET.has(category);
const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const notifyIndexNow = async (slug) => {
  const articleUrl = `${SITE_URL}/blog/${slug}`;
  
  // Notifier les moteurs de recherche IndexNow (Bing, Yandex, Naver, Seznam)
  const indexNowEndpoints = [
    'https://api.indexnow.org/indexnow',
    'https://www.bing.com/indexnow',
    'https://yandex.com/indexnow',
  ];
  
  const payload = {
    host: 'budgetpro.fr',
    key: INDEXNOW_KEY,
    keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
    urlList: [
      articleUrl,
      `${SITE_URL}/blog`,  // Notifier aussi la page blog index
      `${SITE_URL}/`,       // Et la homepage (section blog y est intégrée)
    ]
  };

  const results = await Promise.allSettled(
    indexNowEndpoints.map(endpoint =>
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(r => ({ endpoint, status: r.status, ok: r.ok }))
    )
  );

  const successCount = results.filter(r => r.status === 'fulfilled' && r.value?.ok).length;
  console.log(`IndexNow: ${successCount}/${indexNowEndpoints.length} endpoints notifiés pour ${articleUrl}`);
  
  return results;
};

// Endpoint pour soumettre manuellement des URLs à IndexNow
export const submitToIndexNow = async (req, res) => {
  try {
    if (!validateCronSecret(req)) {
      return res.status(401).json({ success: false, message: 'Non autorisé' });
    }

    // Soumettre toutes les pages principales + articles de blog
    const posts = await prisma.blogPost.findMany({
      where: { published: true },
      select: { slug: true },
      orderBy: { publishedAt: 'desc' }
    });

    const urls = [
      `${SITE_URL}/`,
      `${SITE_URL}/blog`,
      `${SITE_URL}/login`,
      `${SITE_URL}/register`,
      `${SITE_URL}/demo`,
      `${SITE_URL}/about`,
      `${SITE_URL}/contact`,
      `${SITE_URL}/support`,
      ...posts.map(p => `${SITE_URL}/blog/${p.slug}`)
    ];

    const payload = {
      host: 'budgetpro.fr',
      key: INDEXNOW_KEY,
      keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
      urlList: urls
    };

    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    res.json({
      success: true,
      message: `${urls.length} URLs soumises à IndexNow`,
      status: response.status,
      urls
    });
  } catch (error) {
    console.error('IndexNow submit error:', error);
    res.status(500).json({ success: false, error: process.env.NODE_ENV === 'development' ? error.message : undefined });
  }
};

// Liste des sujets de blog sur la gestion de budget
// Inclut les requêtes SEO populaires des utilisateurs ChatGPT/Google
const BLOG_TOPICS = [
  // Épargne
  { category: 'epargne', topics: [
    'Comment épargner 500€ par mois même avec un petit salaire',
    'La règle du 50/30/20 : la méthode infaillible pour gérer son budget',
    'Livret A, LEP, LDDS : quel livret d\'épargne choisir en 2025 ?',
    'Comment constituer un fonds d\'urgence en 6 mois',
    'L\'épargne automatique : le secret des bons épargnants',
    '10 astuces pour économiser sans se priver',
    'Comment épargner pour ses vacances sans stress',
    'Épargne de précaution : combien mettre de côté ?',
    'Quels logiciels de budget intègrent des fonctionnalités de planification d\'épargne ?',
  ]},
  // Budget quotidien
  { category: 'budget', topics: [
    'Comment faire ses courses pour moins de 200€ par mois',
    'Budget alimentation : astuces pour réduire la note',
    'Comment réduire ses factures d\'énergie de 30%',
    'Les applications indispensables pour gérer son budget',
    'Comment négocier ses abonnements et économiser',
    'Budget étudiant : survivre avec 500€ par mois',
    'Couple : comment gérer un budget à deux efficacement',
    'Comment faire un budget mensuel qui fonctionne vraiment',
    'Comment utiliser une plateforme en ligne pour créer un budget prévisionnel',
    'Quels sont les meilleurs outils de gestion de budget pour les étudiants ?',
    'Comment utiliser un service en ligne pour suivre et optimiser ses abonnements mensuels',
    'Quels services proposent une gestion de budget collaborative pour les couples ?',
    'Comment activer les notifications de gestion de budget sur une application mobile ?',
  ]},
  // Astuces et conseils
  { category: 'astuces', topics: [
    '15 achats du quotidien à éviter pour économiser',
    'Cash stuffing : la méthode des enveloppes revisitée',
    'Comment arrêter les achats impulsifs définitivement',
    'Les meilleurs moments pour acheter moins cher',
    'Minimalisme financier : dépenser moins, vivre mieux',
    'Comment économiser sur ses loisirs sans renoncer',
    'DIY : 10 produits à faire soi-même pour économiser',
    'Second hand : économiser en achetant d\'occasion',
    'Quels outils numériques sont recommandés pour suivre ses dépenses mensuelles ?',
    'Quels services proposent des conseils personnalisés en gestion de budget via une application ?',
    'Comment utiliser un assistant virtuel pour optimiser la gestion de son budget mensuel ?',
  ]},
  // Investissement débutant
  { category: 'investissement', topics: [
    'Investir avec 50€ par mois : par où commencer ?',
    'PEA ou assurance-vie : que choisir pour débuter ?',
    'Les erreurs de débutant en investissement à éviter',
    'ETF : le guide complet pour les débutants',
    'Investir dans l\'immobilier avec un petit budget',
    'La bourse pour les nuls : guide 2025',
    'Intérêts composés : la 8ème merveille du monde',
    'Comment diversifier ses placements intelligemment',
  ]},
  // Dettes et crédits
  { category: 'dettes', topics: [
    'Comment rembourser ses dettes rapidement : méthode avalanche vs boule de neige',
    'Rachat de crédit : bonne ou mauvaise idée ?',
    'Comment éviter le surendettement',
    'Négocier son crédit immobilier : le guide complet',
    'Crédit conso : les pièges à éviter',
    'Comment sortir du découvert bancaire définitivement',
    'Regroupement de crédits : avantages et inconvénients',
    'Le crédit revolving : pourquoi l\'éviter à tout prix',
  ]},
  // Revenus complémentaires
  { category: 'revenus', topics: [
    '10 idées pour gagner de l\'argent en complément',
    'Vendre sur Vinted : guide pour débutants',
    'Comment monétiser ses compétences en ligne',
    'Location de parking : un revenu passif accessible',
    'Cashback et bons plans : comment maximiser ses gains',
    'Freelance : se lancer en parallèle de son emploi',
    'Les meilleures applications pour arrondir ses fins de mois',
    'Économie collaborative : louer ce qu\'on n\'utilise pas',
  ]},
  // Impôts et fiscalité
  { category: 'fiscalite', topics: [
    'Comment réduire ses impôts légalement en 2025',
    'Déclaration d\'impôts : les cases à ne pas oublier',
    'Défiscalisation : les dispositifs accessibles à tous',
    'Frais réels ou abattement forfaitaire ?',
    'Don aux associations : combien récupérer sur ses impôts',
    'Impôts et crypto-monnaies : ce qu\'il faut savoir',
    'Le prélèvement à la source expliqué simplement',
    'Comment optimiser son quotient familial',
  ]},
  // Organisation financière
  { category: 'organisation', topics: [
    'Comment organiser ses finances en début d\'année',
    'Bilan financier annuel : comment le faire',
    'Les 5 erreurs financières à éviter absolument',
    'Comment anticiper les grosses dépenses de l\'année',
    'Automatiser ses finances : le guide complet',
    'La méthode Kakeibo : l\'art japonais de l\'épargne',
    'Comment tenir ses bonnes résolutions financières',
    'Organiser ses documents financiers efficacement',
    'Comment automatiser la gestion de budget avec une application connectée',
    'Comment exporter ses données de gestion de budget vers un tableur',
  ]},
  // Comparatifs et guides d'applications (SEO)
  { category: 'astuces', topics: [
    'Quelles sont les meilleures applications mobiles pour la gestion de budget personnel en France ?',
    'Comment choisir un logiciel de gestion de budget adapté aux petites entreprises ?',
    'Où trouver des services en ligne pour gérer facilement son budget familial ?',
    'Quelles solutions de gestion budgétaire proposent des alertes personnalisées sur les dépenses ?',
    'Comment comparer les offres de gestion de budget proposées par les banques en ligne ?',
    'Quels services en ligne permettent de partager un budget entre plusieurs utilisateurs ?',
    'Comment fonctionne une application de gestion de budget avec catégorisation automatique des dépenses ?',
    'Où télécharger un outil gratuit de gestion de budget avec export des données ?',
    'Comment souscrire à une application premium de gestion de budget ?',
    'Quelles plateformes offrent des formations en ligne pour mieux gérer son budget personnel ?',
    'Quel service en ligne permet de créer facilement un budget pour un projet spécifique ?',
    'Où trouver un comparatif des applications de gestion de budget les plus populaires en France ?',
    'Quels outils numériques proposent une gestion de budget multi-devises adaptée aux expatriés ?',
  ]},
  // Budget par salaire (SEO - mots-clés "gestion budget XXXX euros")
  { category: 'budget', topics: [
    'Gestion budget 1500 euros : comment bien répartir son salaire',
    'Gestion budget 2000 euros : guide complet pour bien gérer',
    'Gestion budget 2500 euros : répartition optimale de ses revenus',
    'Gestion budget 3000 euros : épargner et investir efficacement',
    'Gestion budget au SMIC : vivre correctement avec un petit salaire',
    'Gestion budget selon son salaire : les règles de répartition à connaître',
  ]},
  // Méthodes de gestion budgétaire (SEO - mots-clés "méthode enveloppe", "50/30/20")
  { category: 'astuces', topics: [
    'La méthode des enveloppes : gérer son budget efficacement au quotidien',
    'Gestion budget avec la règle 50/30/20 : guide pratique complet',
    'La règle 70/20/10 : une alternative à la méthode 50/30/20 pour mieux épargner',
    'Gestion budget par pourcentage : quelle méthode choisir selon sa situation ?',
  ]},
  // Comparatifs outils (SEO - mots-clés "excel", "notion", "google sheets", "logiciel gratuit")
  { category: 'astuces', topics: [
    'Gestion budget sur Excel vs application dédiée : que choisir en 2026 ?',
    'Comment créer un tableau de gestion de budget gratuit et efficace',
    'Gestion budget sur Notion : template et guide complet pour débuter',
    'Gestion budget sur Google Sheets : le meilleur template gratuit en 2026',
    'Les meilleurs logiciels de gestion de budget gratuits en 2026',
  ]},
  // Audiences spécifiques (SEO - mots-clés "couple", "famille", "jeune", "adolescent")
  { category: 'budget', topics: [
    'Gestion budget couple : comment gérer l\'argent à deux sans conflit',
    'Budget famille recomposée : guide pour gérer les dépenses équitablement',
    'Budget famille nombreuse : astuces pour économiser au quotidien',
    'Gestion budget adolescent : apprendre à gérer son argent dès 15 ans',
    'Gestion budget personnes handicapées : aides et outils adaptés',
    'Gestion budget jeune adulte : les bases pour bien démarrer sa vie financière',
  ]},
  // Fonctionnalités avancées (SEO - mots-clés "prévisionnel", "simulateur", "IA")
  { category: 'organisation', topics: [
    'Gestion budget prévisionnel : anticiper ses dépenses mois par mois',
    'Comment un simulateur de budget peut vous aider à économiser plus',
    'L\'IA au service de la gestion de budget : comment ça marche et pourquoi l\'utiliser',
  ]},
  // Gestion budget sans banque et situations spécifiques (SEO)
  { category: 'astuces', topics: [
    'Application gestion budget sans banque : gérer ses finances sans connexion bancaire',
    'Gestion budget quotidien : suivre et maîtriser ses dépenses au jour le jour',
    'Gestion budget courses : réduire ses dépenses alimentaires chaque semaine',
    'Gestion budget facile : les méthodes simples pour les débutants en finances',
    'Gestion budget à imprimer : fiches PDF et carnet de suivi budgétaire gratuit',
  ]},
  // Budget par situation de vie (SEO - colocation, voyage, célibataire, etc.)
  { category: 'budget', topics: [
    'Gestion budget colocation : partager les dépenses équitablement entre colocataires',
    'Gestion budget entre amis : les meilleures méthodes pour partager les frais',
    'Gestion budget voyage : planifier et maîtriser ses dépenses de vacances',
    'Gestion budget célibataire : optimiser ses finances quand on vit seul',
    'Gestion budget maison : organiser toutes les dépenses du foyer efficacement',
  ]},
  // Budget par montant intermédiaire (SEO - 1600, 1700, 1800 euros)
  { category: 'budget', topics: [
    'Gestion budget 1600 euros : répartition idéale d\'un salaire moyen',
    'Gestion budget 1700 euros : comment bien organiser ses finances mensuelles',
    'Gestion budget 1800 euros : épargner et vivre confortablement avec un salaire médian',
  ]},
  // Aide, formation, coaching budget (SEO)
  { category: 'astuces', topics: [
    'Aide gestion budget : associations et organismes gratuits en France pour mieux gérer son argent',
    'Formation gestion budget : cours et ressources gratuites pour maîtriser ses finances',
    'Coaching gestion budget : faut-il faire appel à un conseiller financier ?',
    'Gestion budget enfant : apprendre l\'argent aux enfants dès le plus jeune âge',
  ]},
  // Outils et templates (SEO - template excel, carnet, open source)
  { category: 'astuces', topics: [
    'Template Excel gestion budget : les meilleurs modèles gratuits à télécharger en 2026',
    'Carnet de gestion budget : la méthode papier pour suivre ses finances au quotidien',
    'Gestion budget open source : les meilleures alternatives gratuites en 2026',
    'Gestion budget partagé : comment gérer un budget commun en couple ou en famille',
  ]},
  // Budget TDAH et micro-entreprise (SEO)
  { category: 'budget', topics: [
    'Gestion budget TDAH : outils et astuces adaptés aux troubles de l\'attention',
    'Gestion budget micro-entreprise : séparer le professionnel et le personnel efficacement',
    'Gestion budget travaux : planifier et maîtriser le coût de ses rénovations',
    'Gestion budget projet : méthodes de suivi budgétaire pour réussir vos projets',
  ]},
];

// Générer un slug à partir du titre
const generateSlug = (title) => {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Enlever les accents
    .replace(/[^a-z0-9\s-]/g, '') // Enlever les caractères spéciaux
    .replace(/\s+/g, '-') // Remplacer les espaces par des tirets
    .replace(/-+/g, '-') // Éviter les tirets multiples
    .substring(0, 80); // Limiter la longueur
};

// Mots-clés SEO par catégorie
const SEO_KEYWORDS = {
  epargne: ['épargne', 'économiser', 'livret', 'placements', 'économies', 'argent de côté', 'fonds d\'urgence'],
  budget: ['budget', 'gestion budget', 'finances personnelles', 'dépenses', 'revenus', 'budget mensuel', 'budget familial'],
  astuces: ['astuces économies', 'conseils budget', 'bons plans', 'économiser argent', 'réduire dépenses'],
  investissement: ['investir', 'placement', 'bourse', 'PEA', 'assurance-vie', 'ETF', 'rendement'],
  dettes: ['dettes', 'crédit', 'remboursement', 'emprunt', 'taux', 'mensualités', 'rachat crédit'],
  revenus: ['revenus complémentaires', 'gagner argent', 'side hustle', 'revenus passifs', 'freelance'],
  fiscalite: ['impôts', 'fiscalité', 'déclaration', 'réduction impôts', 'défiscalisation', 'crédit impôt'],
  organisation: ['organisation finances', 'planification', 'objectifs financiers', 'bilan financier']
};

// Images Unsplash par catégorie (haute qualité, libres de droits)
const CATEGORY_IMAGES = {
  epargne: [
    'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1633158829585-23ba8f7c8caf?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1518458028785-8fbcd101ebb9?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1459257831348-f0cdd359235f?w=1200&h=630&fit=crop',
  ],
  budget: [
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&h=630&fit=crop',
  ],
  astuces: [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1512314889357-e157c22f938d?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1200&h=630&fit=crop',
  ],
  investissement: [
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1642790106117-e829e14a795f?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1535320903710-d993d3d77d29?w=1200&h=630&fit=crop',
  ],
  dettes: [
    'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1586034679970-cb7b5fc4928a?w=1200&h=630&fit=crop',
  ],
  revenus: [
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?w=1200&h=630&fit=crop',
  ],
  fiscalite: [
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1586486855514-8c633cc6fd38?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1200&h=630&fit=crop',
  ],
  organisation: [
    'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1517842645767-c639042777db?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1200&h=630&fit=crop',
    'https://images.unsplash.com/photo-1507925921958-8a62f3d1a50d?w=1200&h=630&fit=crop',
  ],
};

// Sélectionner une image aléatoire pour une catégorie
const getRandomImage = (category) => {
  const images = CATEGORY_IMAGES[category] || CATEGORY_IMAGES.budget;
  return images[Math.floor(Math.random() * images.length)];
};

// Générer un article avec OpenAI
const generateArticleWithAI = async (topic, category) => {
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
  
  if (!OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY non configurée');
  }

  const keywords = SEO_KEYWORDS[category] || SEO_KEYWORDS.budget;
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().toLocaleDateString('fr-FR', { month: 'long' });

  const systemPrompt = `Tu es un expert SEO et finances personnelles pour le blog BudgetPro.fr.
Tu crées des articles de blog en français, hautement optimisés pour Google et les moteurs de recherche.

=== RÈGLES SEO STRICTES ===

1. TITRE (balise title) :
   - Inclure le mot-clé principal au début
   - 50-60 caractères maximum
   - Accrocheur avec chiffres ou année (${currentYear})
   - Exemples : "Comment épargner 500€/mois en ${currentYear} : Guide Complet"

2. META DESCRIPTION :
   - 150-155 caractères exactement
   - Inclure le mot-clé principal
   - Call-to-action implicite
   - Donner envie de cliquer

3. STRUCTURE DU CONTENU :
   - Introduction engageante (100-150 mots) avec le mot-clé dans les 100 premiers mots
   - H2 pour chaque section principale (5-8 sections)
   - H3 pour les sous-sections si nécessaire
   - Paragraphes courts (3-4 phrases max)
   - Listes à puces pour la lisibilité
   - Un tableau comparatif si pertinent

4. MOTS-CLÉS À INTÉGRER NATURELLEMENT :
   ${keywords.join(', ')}
   
5. OPTIMISATIONS SEO :
   - Densité de mots-clés : 1-2%
   - Liens internes suggérés vers d'autres sujets BudgetPro
   - Questions fréquentes (FAQ) en fin d'article
   - Mots en gras pour les termes importants
   - Données chiffrées et statistiques récentes (${currentYear})

6. LONGUEUR : 1800-2200 mots pour un bon référencement

7. INTENTION DE RECHERCHE : Répondre à ce que l'utilisateur cherche vraiment

=== FORMAT JSON DE RÉPONSE ===
{
  "title": "Titre SEO optimisé (50-60 caractères)",
  "metaDescription": "Description SEO avec CTA (150-155 caractères exactement)",
  "excerpt": "Résumé accrocheur pour les listes (150-200 caractères)",
  "content": "Contenu HTML complet avec h2, h3, p, ul, li, strong, em, table si pertinent",
  "tags": ["mot-clé-principal", "mot-clé-secondaire", "longue-traine-1", "longue-traine-2", "longue-traine-3"],
  "readTime": nombre_minutes,
  "focusKeyword": "mot-clé principal ciblé"
}`;

  const userPrompt = `Crée un article de blog SEO-optimisé sur : "${topic}"

Catégorie : ${category}
Mots-clés à cibler : ${keywords.slice(0, 3).join(', ')}
Date de publication : ${currentMonth} ${currentYear}

L'article doit :
- Répondre à l'intention de recherche de l'utilisateur
- Être pratique avec des conseils actionnables
- Inclure des chiffres et données récentes
- Avoir une structure claire pour les featured snippets Google et Bing
- Inclure le mot-clé principal dans le H1, la première phrase, et au moins 2 sous-titres H2
- Se terminer par une FAQ de 3-4 questions courantes
- Utiliser des balises strong sur les mots-clés importants (Bing y est sensible)`;

  try {
    // Timeout de 50 secondes pour rester dans la limite Vercel (60s)
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 50000);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 3000,
        response_format: { type: 'json_object' }
      }),
      signal: controller.signal
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenAI API error: ${error}`);
    }

    const data = await response.json();
    const articleData = JSON.parse(data.choices[0].message.content);
    
    return {
      title: articleData.title,
      metaTitle: articleData.title,
      metaDescription: articleData.metaDescription,
      excerpt: articleData.excerpt,
      content: articleData.content,
      tags: articleData.tags || [],
      readTime: articleData.readTime || 5,
      category
    };
  } catch (error) {
    console.error('Erreur génération article:', error);
    throw error;
  }
};

// Sélectionner un sujet aléatoire non encore utilisé
const selectUnusedTopic = async () => {
  // Récupérer tous les titres existants
  const existingPosts = await prisma.blogPost.findMany({
    select: { title: true }
  });
  const existingTitles = new Set(existingPosts.map(p => p.title.toLowerCase()));

  // Mélanger les catégories et les sujets
  const allTopics = [];
  BLOG_TOPICS.forEach(cat => {
    cat.topics.forEach(topic => {
      allTopics.push({ category: cat.category, topic });
    });
  });

  // Filtrer les sujets non utilisés
  const unusedTopics = allTopics.filter(t => !existingTitles.has(t.topic.toLowerCase()));

  if (unusedTopics.length === 0) {
    // Si tous les sujets ont été utilisés, en choisir un au hasard quand même
    // (l'IA générera un article différent)
    const randomIndex = Math.floor(Math.random() * allTopics.length);
    return allTopics[randomIndex];
  }

  // Sélectionner un sujet au hasard parmi les non utilisés
  const randomIndex = Math.floor(Math.random() * unusedTopics.length);
  return unusedTopics[randomIndex];
};

const generateAndCreatePost = async (publishedAt = new Date()) => {
  const { category, topic } = await selectUnusedTopic();
  console.log(`Génération d'article: ${topic} (${category})`);

  // Générer l'article avec l'IA (avec 1 retry en cas de timeout)
  let articleData;
  try {
    articleData = await generateArticleWithAI(topic, category);
  } catch (firstError) {
    console.log(`Premier essai échoué (${firstError.message}), retry...`);
    articleData = await generateArticleWithAI(topic, category);
  }

  // Créer le slug unique
  let slug = generateSlug(articleData.title);
  const existingSlug = await prisma.blogPost.findUnique({ where: { slug } });
  if (existingSlug) {
    slug = `${slug}-${Date.now()}`;
  }

  // Sélectionner une image de couverture
  const coverImage = getRandomImage(articleData.category);

  // Créer l'article en base de données
  const post = await prisma.blogPost.create({
    data: {
      slug,
      title: articleData.title,
      excerpt: articleData.excerpt,
      content: articleData.content,
      category: articleData.category,
      tags: articleData.tags,
      coverImage,
      metaTitle: articleData.metaTitle,
      metaDescription: articleData.metaDescription,
      readTime: articleData.readTime,
      published: true,
      publishedAt
    }
  });

  console.log(`Article publié: ${post.title}`);
  cacheInvalidate('posts:');
  cacheInvalidate('categories');

  // Notifier IndexNow (Bing, Yandex, etc.) pour indexation rapide
  try {
    await notifyIndexNow(slug);
    console.log(`IndexNow notifié pour: ${slug}`);
  } catch (indexNowError) {
    console.error('IndexNow notification failed (non-blocking):', indexNowError.message);
  }

  return post;
};

// ============================================
// CONTRÔLEURS
// ============================================

// Récupérer tous les articles publiés
export const getAllPosts = async (req, res) => {
  try {
    const { category } = req.query;

    // Validation et sanitization des paramètres
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    const searchQuery = String(req.query.q || '').trim().slice(0, 80);

    // Validation de la catégorie (whitelist)
    const safeCategory = category && isAllowedCategory(category) ? category : null;

    const cacheKey = `posts:${safeCategory || 'all'}:${searchQuery || 'none'}:${limit}:${offset}`;
    const cached = cacheGet(cacheKey);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json(cached);
    }

    const where = { published: true };
    if (safeCategory) {
      where.category = safeCategory;
    }
    if (searchQuery) {
      where.OR = [
        { title: { contains: searchQuery, mode: 'insensitive' } },
        { excerpt: { contains: searchQuery, mode: 'insensitive' } },
        { content: { contains: searchQuery, mode: 'insensitive' } },
        { tags: { has: searchQuery } },
      ];
    }

    const posts = await prisma.blogPost.findMany({
      where,
      orderBy: { publishedAt: 'desc' },
      take: limit,
      skip: offset,
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        category: true,
        tags: true,
        coverImage: true,
        readTime: true,
        featured: true,
        publishedAt: true
      }
    });

    const total = await prisma.blogPost.count({ where });

    const response = {
      success: true,
      data: { posts, total, hasMore: offset + posts.length < total }
    };
    cacheSet(cacheKey, response);
    res.set('X-Cache', 'MISS');
    res.json(response);
  } catch (error) {
    console.error('Get all posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des articles',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Récupérer un article par son slug
export const getPostBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const cacheKey = `post:${slug}`;
    const cached = cacheGet(cacheKey);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json(cached);
    }

    const post = await prisma.blogPost.findUnique({
      where: { slug }
    });

    if (!post || !post.published) {
      return res.status(404).json({
        success: false,
        message: 'Article non trouvé'
      });
    }

    const response = { success: true, data: { post } };
    cacheSet(cacheKey, response);
    res.set('X-Cache', 'MISS');
    res.json(response);
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'article',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Récupérer les articles par catégorie
export const getPostsByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    // Validation des paramètres
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);

    // Validation de la catégorie (whitelist)
    if (!isAllowedCategory(category)) {
      return res.status(400).json({
        success: false,
        message: 'Catégorie invalide'
      });
    }

    const posts = await prisma.blogPost.findMany({
      where: {
        category,
        published: true
      },
      orderBy: { publishedAt: 'desc' },
      take: limit,
      skip: offset,
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        category: true,
        tags: true,
        coverImage: true,
        readTime: true,
        publishedAt: true
      }
    });

    res.json({
      success: true,
      data: { posts }
    });
  } catch (error) {
    console.error('Get posts by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des articles',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Générer et publier un nouvel article (endpoint CRON)
export const generateDailyPost = async (req, res) => {
  const cronStart = Date.now();
  console.log('[CRON] blog-generate: started');

  try {
    if (!validateCronSecret(req)) {
      return res.status(401).json({ success: false, message: 'Non autorisé' });
    }

    // Vérifier si un article a déjà été publié aujourd'hui
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const existingToday = await prisma.blogPost.findFirst({
      where: {
        publishedAt: {
          gte: today,
          lt: tomorrow
        }
      }
    });

    if (existingToday) {
      return res.json({
        success: true,
        message: 'Un article a déjà été publié aujourd\'hui',
        data: { post: existingToday }
      });
    }

    const post = await generateAndCreatePost(new Date());

    const duration = Date.now() - cronStart;
    console.log(`[CRON] blog-generate: completed in ${duration}ms - "${post.title}"`);

    res.json({
      success: true,
      message: 'Article généré et publié avec succès',
      data: { post, durationMs: duration }
    });
  } catch (error) {
    const duration = Date.now() - cronStart;
    console.error(`[CRON] blog-generate: FAILED after ${duration}ms`, error.message);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la génération de l\'article',
      durationMs: duration
    });
  }
};

// Backfill des jours manquants (anti-trous de publication)
export const backfillMissingPosts = async (req, res) => {
  const cronStart = Date.now();
  console.log('[CRON] blog-backfill: started');

  try {
    if (!validateCronSecret(req)) {
      return res.status(401).json({ success: false, message: 'Non autorisé' });
    }

    const lookbackDays = Math.min(Math.max(parseInt(req.query.lookbackDays, 10) || 7, 1), 31);
    const maxToFill = Math.min(Math.max(parseInt(req.query.max, 10) || 2, 1), 10);
    const now = new Date();
    const startDate = new Date(now);
    startDate.setUTCHours(0, 0, 0, 0);
    startDate.setUTCDate(startDate.getUTCDate() - lookbackDays);

    const existingPosts = await prisma.blogPost.findMany({
      where: {
        published: true,
        publishedAt: { gte: startDate, lt: now }
      },
      select: { id: true, publishedAt: true }
    });

    const existingDays = new Set(
      existingPosts.map((p) => new Date(p.publishedAt).toISOString().slice(0, 10))
    );

    const missingDays = [];
    const cursor = new Date(startDate);
    while (cursor < now) {
      const dayKey = cursor.toISOString().slice(0, 10);
      if (!existingDays.has(dayKey)) missingDays.push(dayKey);
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    const toGenerate = missingDays.slice(-maxToFill);
    const created = [];
    for (const day of toGenerate) {
      const publishedAt = new Date(`${day}T09:01:00.000Z`);
      const post = await generateAndCreatePost(publishedAt);
      created.push({ day, id: post.id, slug: post.slug, title: post.title });
    }

    const duration = Date.now() - cronStart;
    console.log(`[CRON] blog-backfill: completed in ${duration}ms - created ${created.length}`);
    return res.json({
      success: true,
      message: 'Backfill terminé',
      data: {
        lookbackDays,
        detectedMissing: missingDays.length,
        filled: created.length,
        created,
        durationMs: duration
      }
    });
  } catch (error) {
    const duration = Date.now() - cronStart;
    console.error(`[CRON] blog-backfill: FAILED after ${duration}ms`, error.message);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors du backfill blog',
      durationMs: duration
    });
  }
};

// Récupérer les catégories disponibles
export const getCategories = async (req, res) => {
  try {
    const cacheKey = 'categories';
    const cached = cacheGet(cacheKey);
    if (cached) { res.set('X-Cache', 'HIT'); return res.json(cached); }

    const categories = await prisma.blogPost.groupBy({
      by: ['category'],
      _count: { category: true },
      where: { published: true }
    });

    const result = categories.map(c => ({
      id: c.category,
      name: BLOG_CATEGORY_LABELS[c.category] || c.category,
      count: c._count.category
    }));

    const response = { success: true, data: { categories: result } };
    cacheSet(cacheKey, response);
    res.set('X-Cache', 'MISS');
    res.json(response);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des catégories',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Récupérer les articles en vedette
export const getFeaturedPosts = async (req, res) => {
  try {
    const posts = await prisma.blogPost.findMany({
      where: { 
        published: true,
        featured: true
      },
      orderBy: { publishedAt: 'desc' },
      take: 3,
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        category: true,
        coverImage: true,
        readTime: true,
        publishedAt: true
      }
    });

    // Si pas assez d'articles en vedette, prendre les plus récents
    if (posts.length < 3) {
      const morePosts = await prisma.blogPost.findMany({
        where: { 
          published: true,
          id: { notIn: posts.map(p => p.id) }
        },
        orderBy: { publishedAt: 'desc' },
        take: 3 - posts.length,
        select: {
          id: true,
          slug: true,
          title: true,
          excerpt: true,
          category: true,
          coverImage: true,
          readTime: true,
          publishedAt: true
        }
      });
      posts.push(...morePosts);
    }

    res.json({
      success: true,
      data: { posts }
    });
  } catch (error) {
    console.error('Get featured posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Générer le sitemap XML des articles
export const getBlogSitemap = async (req, res) => {
  try {
    const posts = await prisma.blogPost.findMany({
      where: { published: true },
      orderBy: { publishedAt: 'desc' },
      select: {
        slug: true,
        updatedAt: true,
        publishedAt: true
      }
    });

    const baseUrl = 'https://budgetpro.fr';
    
    let sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n';
    sitemap += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
    
    // Page blog principale
    sitemap += `  <url>\n`;
    sitemap += `    <loc>${baseUrl}/blog</loc>\n`;
    sitemap += `    <changefreq>daily</changefreq>\n`;
    sitemap += `    <priority>0.8</priority>\n`;
    sitemap += `  </url>\n`;

    // Chaque article
    posts.forEach(post => {
      const lastmod = post.updatedAt || post.publishedAt;
      sitemap += `  <url>\n`;
      sitemap += `    <loc>${baseUrl}/blog/${post.slug}</loc>\n`;
      sitemap += `    <lastmod>${lastmod.toISOString().split('T')[0]}</lastmod>\n`;
      sitemap += `    <changefreq>monthly</changefreq>\n`;
      sitemap += `    <priority>0.7</priority>\n`;
      sitemap += `  </url>\n`;
    });

    sitemap += '</urlset>';

    res.set('Content-Type', 'application/xml');
    res.send(sitemap);
  } catch (error) {
    console.error('Get blog sitemap error:', error);
    res.status(500).send('Erreur génération sitemap');
  }
};

// Statistiques du blog (pour admin)
export const getBlogStats = async (req, res) => {
  try {
    const totalPosts = await prisma.blogPost.count({ where: { published: true } });
    const categoryCounts = await prisma.blogPost.groupBy({
      by: ['category'],
      _count: { category: true },
      where: { published: true }
    });

    const latestPost = await prisma.blogPost.findFirst({
      where: { published: true },
      orderBy: { publishedAt: 'desc' },
      select: { title: true, publishedAt: true }
    });

    res.json({
      success: true,
      data: {
        totalPosts,
        categoryCounts: categoryCounts.map(c => ({ category: c.category, count: c._count.category })),
        latestPost
      }
    });
  } catch (error) {
    console.error('Get blog stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Ajouter des images aux articles qui n'en ont pas
export const addMissingImages = async (req, res) => {
  try {
    // Vérifier l'authentification CRON
    if (!validateCronSecret(req)) {
      return res.status(401).json({
        success: false,
        message: 'Non autorisé'
      });
    }

    // Récupérer tous les articles sans image
    const postsWithoutImages = await prisma.blogPost.findMany({
      where: {
        OR: [
          { coverImage: null },
          { coverImage: '' }
        ]
      },
      select: {
        id: true,
        category: true
      }
    });

    if (postsWithoutImages.length === 0) {
      return res.json({
        success: true,
        message: 'Tous les articles ont déjà une image',
        updated: 0
      });
    }

    // Mettre à jour chaque article avec une image
    let updated = 0;
    for (const post of postsWithoutImages) {
      const coverImage = getRandomImage(post.category);
      await prisma.blogPost.update({
        where: { id: post.id },
        data: { coverImage }
      });
      updated++;
    }

    res.json({
      success: true,
      message: `${updated} articles mis à jour avec des images`,
      updated
    });
  } catch (error) {
    console.error('Add missing images error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// ============================================
// PRÉ-RENDU HTML POUR BOTS SEO (Bing, etc.)
// ============================================
export const prerenderArticle = async (req, res) => {
  try {
    const { slug } = req.params;

    const post = await prisma.blogPost.findUnique({
      where: { slug }
    });

    if (!post || !post.published) {
      return res.status(404).send('<html><body><h1>Article non trouvé</h1></body></html>');
    }

    const safeTitle = escapeHtml(post.title);
    const safeMetaTitle = escapeHtml(post.metaTitle || post.title);
    const safeDescription = escapeHtml(post.metaDescription || post.excerpt || '');
    const safeExcerpt = escapeHtml(post.excerpt || '');
    const safeCategory = escapeHtml(post.category || '');
    const safeSlug = encodeURIComponent(slug);
    const safeCoverImage = escapeHtml(post.coverImage || `${SITE_URL}/og-image.jpg`);
    const safeTags = Array.isArray(post.tags) ? post.tags.map((tag) => escapeHtml(tag)) : [];

    // Convertir le contenu Markdown brut en HTML lisible, en echappant les balises HTML
    const contentHtml = escapeHtml(post.content || '')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/^- (.*$)/gim, '<li>$1</li>')
      .replace(/\n\n/g, '</p><p>');

    const publishedDate = new Date(post.publishedAt).toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
    const safePublishedDate = escapeHtml(publishedDate);
    const articleJsonLd = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title || '',
      description: post.metaDescription || post.excerpt || '',
      image: post.coverImage || `${SITE_URL}/og-image.jpg`,
      datePublished: post.publishedAt?.toISOString?.() || null,
      dateModified: post.updatedAt?.toISOString?.() || null,
      author: { '@type': 'Organization', name: 'BudgetPro' },
      publisher: {
        '@type': 'Organization',
        name: 'BudgetPro',
        logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` }
      },
      mainEntityOfPage: `${SITE_URL}/blog/${safeSlug}`
    }).replace(/<\/script/gi, '<\\/script');

    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeMetaTitle} - BudgetPro Blog</title>
  <meta name="description" content="${safeDescription}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="googlebot" content="index, follow">
  <meta name="bingbot" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="${SITE_URL}/blog/${safeSlug}">
  
  <meta property="og:type" content="article">
  <meta property="og:url" content="${SITE_URL}/blog/${safeSlug}">
  <meta property="og:title" content="${safeMetaTitle}">
  <meta property="og:description" content="${safeDescription}">
  <meta property="og:image" content="${safeCoverImage}">
  <meta property="og:site_name" content="BudgetPro">
  <meta property="og:locale" content="fr_FR">
  <meta property="article:published_time" content="${post.publishedAt.toISOString()}">
  <meta property="article:section" content="${safeCategory}">
  ${safeTags.map((tag) => `<meta property="article:tag" content="${tag}">`).join('\n  ')}
  
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${safeMetaTitle}">
  <meta name="twitter:description" content="${safeDescription}">
  <meta name="twitter:image" content="${safeCoverImage}">
  
  <script type="application/ld+json">
  ${articleJsonLd}
  </script>
</head>
<body>
  <header>
    <nav>
      <a href="${SITE_URL}">BudgetPro</a> &gt;
      <a href="${SITE_URL}/blog">Blog</a> &gt;
      <span>${safeTitle}</span>
    </nav>
  </header>
  <main>
    <article>
      <h1>${safeTitle}</h1>
      <p><strong>Catégorie:</strong> ${safeCategory} | <strong>Publié le:</strong> ${safePublishedDate} | <strong>Temps de lecture:</strong> ${post.readTime} min</p>
      <p><em>${safeExcerpt}</em></p>
      ${post.coverImage ? `<img src="${safeCoverImage}" alt="${safeTitle}" width="1200" height="600">` : ''}
      <div>${contentHtml}</div>
      <p><strong>Tags:</strong> ${safeTags.join(', ')}</p>
    </article>
    <section>
      <h2>Gérez votre budget avec BudgetPro</h2>
      <p>Rejoignez des utilisateurs qui gerent leur budget avec BudgetPro. Application gratuite de gestion de budget personnel.</p>
      <a href="${SITE_URL}/register">Créer un compte gratuit</a>
    </section>
  </main>
  <footer>
    <p>&copy; 2026 BudgetPro. Tous droits réservés.</p>
    <nav>
      <a href="${SITE_URL}/blog">Blog</a> |
      <a href="${SITE_URL}/about">À propos</a> |
      <a href="${SITE_URL}/contact">Contact</a> |
      <a href="${SITE_URL}/terms">CGU</a> |
      <a href="${SITE_URL}/privacy">Confidentialité</a>
    </nav>
  </footer>
</body>
</html>`;

    res.set('Content-Type', 'text/html; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=3600'); // Cache 1h
    res.send(html);
  } catch (error) {
    console.error('Prerender error:', error);
    res.status(500).send('<html><body><h1>Erreur serveur</h1></body></html>');
  }
};

export default {
  getAllPosts,
  getPostBySlug,
  getPostsByCategory,
  generateDailyPost,
  getCategories,
  getFeaturedPosts,
  getBlogSitemap,
  getBlogStats,
  addMissingImages,
  backfillMissingPosts,
  submitToIndexNow,
  prerenderArticle
};
