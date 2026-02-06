import prisma from '../lib/prisma.js';

// Liste des sujets de blog sur la gestion de budget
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
    'https://images.unsplash.com/photo-1556741533-f6acd647b8bf?w=1200&h=630&fit=crop',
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
- Avoir une structure claire pour les featured snippets Google
- Se terminer par une FAQ de 3-4 questions courantes`;

  try {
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
        max_tokens: 4000,
        response_format: { type: 'json_object' }
      })
    });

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

// ============================================
// CONTRÔLEURS
// ============================================

// Récupérer tous les articles publiés
export const getAllPosts = async (req, res) => {
  try {
    const { category, limit = 20, offset = 0 } = req.query;
    
    const where = { published: true };
    if (category) {
      where.category = category;
    }

    const posts = await prisma.blogPost.findMany({
      where,
      orderBy: { publishedAt: 'desc' },
      take: parseInt(limit),
      skip: parseInt(offset),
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

    res.json({
      success: true,
      data: { posts, total, hasMore: offset + posts.length < total }
    });
  } catch (error) {
    console.error('Get all posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des articles',
      error: error.message
    });
  }
};

// Récupérer un article par son slug
export const getPostBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const post = await prisma.blogPost.findUnique({
      where: { slug }
    });

    if (!post || !post.published) {
      return res.status(404).json({
        success: false,
        message: 'Article non trouvé'
      });
    }

    res.json({
      success: true,
      data: { post }
    });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'article',
      error: error.message
    });
  }
};

// Récupérer les articles par catégorie
export const getPostsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 10, offset = 0 } = req.query;

    const posts = await prisma.blogPost.findMany({
      where: { 
        category,
        published: true 
      },
      orderBy: { publishedAt: 'desc' },
      take: parseInt(limit),
      skip: parseInt(offset),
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
      error: error.message
    });
  }
};

// Générer et publier un nouvel article (endpoint CRON)
export const generateDailyPost = async (req, res) => {
  try {
    // Vérifier la clé secrète pour le cron
    const cronSecret = req.headers['x-cron-secret'] || req.query.secret;
    if (cronSecret !== process.env.CRON_SECRET) {
      return res.status(401).json({
        success: false,
        message: 'Non autorisé'
      });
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

    // Sélectionner un sujet
    const { category, topic } = await selectUnusedTopic();
    console.log(`Génération d'article: ${topic} (${category})`);

    // Générer l'article avec l'IA
    const articleData = await generateArticleWithAI(topic, category);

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
        publishedAt: new Date()
      }
    });

    console.log(`Article publié: ${post.title}`);

    res.json({
      success: true,
      message: 'Article généré et publié avec succès',
      data: { post }
    });
  } catch (error) {
    console.error('Generate daily post error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la génération de l\'article',
      error: error.message
    });
  }
};

// Récupérer les catégories disponibles
export const getCategories = async (req, res) => {
  try {
    const categories = await prisma.blogPost.groupBy({
      by: ['category'],
      _count: { category: true },
      where: { published: true }
    });

    const categoryLabels = {
      epargne: 'Épargne',
      budget: 'Budget',
      astuces: 'Astuces',
      investissement: 'Investissement',
      dettes: 'Dettes & Crédits',
      revenus: 'Revenus',
      fiscalite: 'Fiscalité',
      organisation: 'Organisation'
    };

    const result = categories.map(c => ({
      id: c.category,
      name: categoryLabels[c.category] || c.category,
      count: c._count.category
    }));

    res.json({
      success: true,
      data: { categories: result }
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des catégories',
      error: error.message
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
      error: error.message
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
      error: error.message
    });
  }
};

// Ajouter des images aux articles qui n'en ont pas
export const addMissingImages = async (req, res) => {
  try {
    // Vérifier l'authentification CRON
    const secret = req.query.secret || req.headers['x-cron-secret'];
    if (secret !== process.env.CRON_SECRET) {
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
      error: error.message
    });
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
  addMissingImages
};
