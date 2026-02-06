// Configuration Metricool (à remplir avec tes identifiants)
const METRICOOL_CONFIG = {
  baseUrl: 'https://app.metricool.com/api',
  userToken: process.env.METRICOOL_USER_TOKEN,
  userId: process.env.METRICOOL_USER_ID,
  blogId: process.env.METRICOOL_BLOG_ID
};

// Thèmes pour les posts sociaux sur la gestion de budget
const SOCIAL_THEMES = [
  { theme: 'astuce_epargne', emoji: '💰', hashtags: '#épargne #budget #argentfacile' },
  { theme: 'erreur_budget', emoji: '⚠️', hashtags: '#erreurs #budget #finances' },
  { theme: 'motivation', emoji: '🚀', hashtags: '#motivation #objectifs #finances' },
  { theme: 'conseil_pratique', emoji: '💡', hashtags: '#conseil #astuce #budget' },
  { theme: 'statistique', emoji: '📊', hashtags: '#stats #argent #economie' },
  { theme: 'defi_epargne', emoji: '🎯', hashtags: '#defi #epargne #30jours' },
  { theme: 'myth_buster', emoji: '🔍', hashtags: '#mythes #argent #verite' },
  { theme: 'habitude_riche', emoji: '✨', hashtags: '#habitudes #richesse #succes' }
];

// Générer un post social avec GPT
const generateSocialPost = async (theme = null, articleData = null) => {
  const selectedTheme = theme || SOCIAL_THEMES[Math.floor(Math.random() * SOCIAL_THEMES.length)];
  
  let prompt;
  
  if (articleData) {
    // Post basé sur un article de blog
    prompt = `Tu es un community manager expert en finances personnelles.
    
Crée un post Instagram/Facebook accrocheur basé sur cet article de blog :
Titre: ${articleData.title}
Résumé: ${articleData.excerpt}

Le post doit :
- Commencer par un hook accrocheur (question ou statistique choc)
- Être court (max 150 mots)
- Inclure 2-3 emojis pertinents
- Terminer par un call-to-action vers le blog
- Être en français

Format JSON:
{
  "caption": "Le texte du post",
  "hashtags": "5-8 hashtags pertinents séparés par des espaces",
  "imagePrompt": "Description en anglais pour générer une image attractive (style moderne, couleurs vives)"
}`;
  } else {
    // Post indépendant sur un thème
    prompt = `Tu es un community manager expert en finances personnelles.

Crée un post Instagram/Facebook viral sur le thème: ${selectedTheme.theme}
Emoji principal: ${selectedTheme.emoji}

Le post doit :
- Commencer par un hook accrocheur (question ou statistique choc)
- Donner 1-2 conseils pratiques et actionnables
- Être court (max 150 mots)
- Utiliser des emojis de manière stratégique
- Terminer par une question pour engager la communauté
- Être en français, ton accessible et motivant

Format JSON:
{
  "caption": "Le texte du post avec emojis",
  "hashtags": "${selectedTheme.hashtags} + 3-4 autres hashtags pertinents",
  "imagePrompt": "Description en anglais pour générer une image attractive et moderne pour Instagram"
}`;
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.8,
        max_tokens: 500
      })
    });

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    // Parser le JSON
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    throw new Error('Format de réponse invalide');
  } catch (error) {
    console.error('Erreur génération post social:', error);
    throw error;
  }
};

// Générer une image avec DALL-E
const generateImage = async (imagePrompt) => {
  try {
    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'dall-e-3',
        prompt: `${imagePrompt}. Style: modern, clean, Instagram-worthy, bright colors, professional financial theme, no text in image.`,
        n: 1,
        size: '1024x1024',
        quality: 'standard'
      })
    });

    const data = await response.json();
    return data.data[0].url;
  } catch (error) {
    console.error('Erreur génération image:', error);
    // Retourner une image par défaut si erreur
    return null;
  }
};

// Publier sur Metricool
const publishToMetricool = async (caption, hashtags, imageUrl, scheduledTime = null) => {
  if (!METRICOOL_CONFIG.userToken || !METRICOOL_CONFIG.userId || !METRICOOL_CONFIG.blogId) {
    throw new Error('Configuration Metricool manquante. Ajoutez METRICOOL_USER_TOKEN, METRICOOL_USER_ID et METRICOOL_BLOG_ID dans les variables d\'environnement.');
  }

  const fullCaption = `${caption}\n\n${hashtags}`;
  
  const postData = {
    userId: METRICOOL_CONFIG.userId,
    blogId: METRICOOL_CONFIG.blogId,
    text: fullCaption,
    networks: ['instagram', 'facebook'], // Publier sur les deux
    mediaUrls: imageUrl ? [imageUrl] : [],
    publishNow: !scheduledTime,
    scheduledDate: scheduledTime || null
  };

  try {
    const response = await fetch(`${METRICOOL_CONFIG.baseUrl}/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Mc-Auth': METRICOOL_CONFIG.userToken
      },
      body: JSON.stringify(postData)
    });

    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.message || 'Erreur Metricool');
    }
    
    return result;
  } catch (error) {
    console.error('Erreur publication Metricool:', error);
    throw error;
  }
};

// Endpoint: Générer et publier un post (appelé par CRON)
export const generateAndPublishPost = async (req, res) => {
  try {
    // Vérifier le secret CRON
    const secret = req.query.secret;
    if (secret !== process.env.CRON_SECRET) {
      return res.status(401).json({ success: false, message: 'Non autorisé' });
    }

    const { theme, articleId } = req.query;
    let articleData = null;

    // Si un articleId est fourni, récupérer l'article
    if (articleId) {
      const { PrismaClient } = await import('@prisma/client');
      const prisma = new PrismaClient();
      const article = await prisma.blogPost.findUnique({ where: { id: articleId } });
      await prisma.$disconnect();
      
      if (article) {
        articleData = {
          title: article.title,
          excerpt: article.excerpt,
          slug: article.slug,
          coverImage: article.coverImage
        };
      }
    }

    // 1. Générer le contenu du post
    console.log('Génération du contenu social...');
    const postContent = await generateSocialPost(theme ? { theme, emoji: '💰', hashtags: '#budget' } : null, articleData);
    
    // 2. Générer l'image (ou utiliser celle de l'article)
    let imageUrl = articleData?.coverImage;
    if (!imageUrl && postContent.imagePrompt) {
      console.log('Génération de l\'image...');
      imageUrl = await generateImage(postContent.imagePrompt);
    }
    
    // 3. Ajouter le lien vers l'article si disponible
    let caption = postContent.caption;
    if (articleData?.slug) {
      caption += `\n\n📖 Lire l'article complet : https://budgetpro.fr/blog/${articleData.slug}`;
    }
    
    // 4. Publier sur Metricool
    console.log('Publication sur Metricool...');
    const result = await publishToMetricool(caption, postContent.hashtags, imageUrl);
    
    res.json({
      success: true,
      message: 'Post social généré et publié',
      data: {
        caption: caption,
        hashtags: postContent.hashtags,
        imageUrl: imageUrl,
        metricoolResponse: result
      }
    });
  } catch (error) {
    console.error('Erreur génération/publication post:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la génération du post'
    });
  }
};

// Endpoint: Publier automatiquement un article de blog sur les réseaux
export const publishBlogToSocial = async (req, res) => {
  try {
    const secret = req.query.secret;
    if (secret !== process.env.CRON_SECRET) {
      return res.status(401).json({ success: false, message: 'Non autorisé' });
    }

    // Récupérer le dernier article publié
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();
    
    const latestArticle = await prisma.blogPost.findFirst({
      where: { published: true },
      orderBy: { publishedAt: 'desc' }
    });
    
    await prisma.$disconnect();

    if (!latestArticle) {
      return res.json({ success: true, message: 'Aucun article à publier' });
    }

    // Vérifier si l'article a été publié aujourd'hui
    const today = new Date();
    const articleDate = new Date(latestArticle.publishedAt);
    const isToday = articleDate.toDateString() === today.toDateString();

    if (!isToday) {
      return res.json({ success: true, message: 'Pas de nouvel article aujourd\'hui' });
    }

    // Générer le post social basé sur l'article
    const articleData = {
      title: latestArticle.title,
      excerpt: latestArticle.excerpt,
      slug: latestArticle.slug,
      coverImage: latestArticle.coverImage
    };

    const postContent = await generateSocialPost(null, articleData);
    
    // Utiliser l'image de l'article ou en générer une
    let imageUrl = latestArticle.coverImage;
    if (!imageUrl && postContent.imagePrompt) {
      imageUrl = await generateImage(postContent.imagePrompt);
    }
    
    // Ajouter le lien vers l'article
    const caption = `${postContent.caption}\n\n📖 Lire l'article complet : https://budgetpro.fr/blog/${latestArticle.slug}`;
    
    // Publier sur Metricool
    const result = await publishToMetricool(caption, postContent.hashtags, imageUrl);
    
    res.json({
      success: true,
      message: 'Article publié sur les réseaux sociaux',
      data: {
        articleTitle: latestArticle.title,
        caption: caption,
        hashtags: postContent.hashtags,
        metricoolResponse: result
      }
    });
  } catch (error) {
    console.error('Erreur publication article sur social:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la publication'
    });
  }
};

// Endpoint: Vérifier la configuration Metricool
export const checkMetricoolConfig = async (req, res) => {
  const hasToken = !!process.env.METRICOOL_USER_TOKEN;
  const hasUserId = !!process.env.METRICOOL_USER_ID;
  const hasBlogId = !!process.env.METRICOOL_BLOG_ID;
  
  res.json({
    success: true,
    configured: hasToken && hasUserId && hasBlogId,
    details: {
      userToken: hasToken ? '✓ Configuré' : '✗ Manquant',
      userId: hasUserId ? '✓ Configuré' : '✗ Manquant',
      blogId: hasBlogId ? '✓ Configuré' : '✗ Manquant'
    },
    instructions: !hasToken || !hasUserId || !hasBlogId ? 
      'Ajoutez METRICOOL_USER_TOKEN, METRICOOL_USER_ID et METRICOOL_BLOG_ID dans vos variables d\'environnement Vercel' : null
  });
};

export default {
  generateAndPublishPost,
  publishBlogToSocial,
  checkMetricoolConfig
};
