import prisma from '../lib/prisma.js';
import nodemailer from 'nodemailer';

/**
 * Génère les posts sociaux (Instagram + Facebook) à partir d'un article de blog
 * Génère une image simple avec DALL-E et envoie le tout par email à contact@budgetpro.fr
 */

// Transporteur SMTP
const getTransporter = () => {
  const smtpHost = process.env.SMTP_HOST || 'smtp.hostinger.com';
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpSecure = String(process.env.SMTP_SECURE || (smtpPort === 465)).toLowerCase() === 'true';
  const smtpRequireTls = String(process.env.SMTP_REQUIRE_TLS || (smtpPort === 587)).toLowerCase() === 'true';

  return nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    requireTLS: smtpRequireTls,
    auth: {
      user: process.env.SMTP_USER || 'contact@budgetpro.fr',
      pass: process.env.SMTP_PASSWORD
    }
  });
};

// Générer une image simple et professionnelle avec DALL-E
const generateSocialImage = async (title, category) => {
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
  if (!OPENAI_API_KEY) return null;

  const styleMap = {
    epargne: 'a minimal flat illustration of a piggy bank with a coin, soft pastel colors',
    budget: 'a minimal flat illustration of a pie chart with euro coins, soft blue tones',
    astuces: 'a minimal flat illustration of a lightbulb with a euro sign, warm yellow and white',
    investissement: 'a minimal flat illustration of an upward trending graph with coins, green tones',
    dettes: 'a minimal flat illustration of a broken chain, hopeful blue and white tones',
    revenus: 'a minimal flat illustration of multiple arrows pointing up from a wallet, vibrant but clean',
    fiscalite: 'a minimal flat illustration of a calculator with a checkmark, clean blue tones',
    organisation: 'a minimal flat illustration of a calendar and checklist, soft purple tones',
  };

  const categoryStyle = styleMap[category] || 'a minimal flat illustration of euro coins and a graph, soft blue tones';

  const prompt = `Create a simple, clean, minimalist illustration for a social media post. 
Subject: ${categoryStyle}.
Style: Flat design, 2D, very minimal, like a modern app icon or infographic illustration. 
Maximum 3 simple elements. Large shapes, no fine details, no text, no words, no letters.
Background: solid soft gradient (light purple to light blue).
Colors: soft pastels with purple (#667eea) and blue (#764ba2) accents.
Square format 1:1. Clean white space. Professional and modern.`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);

    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'dall-e-3',
        prompt,
        n: 1,
        size: '1024x1024',
        quality: 'standard',
      }),
      signal: controller.signal
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const error = await response.text();
      console.error('DALL-E API error:', error);
      return null;
    }

    const data = await response.json();
    return data.data[0]?.url || null;
  } catch (error) {
    console.error('Erreur génération image DALL-E:', error.message);
    return null;
  }
};

// Télécharger une image depuis une URL et la convertir en Buffer
const downloadImageAsBuffer = async (imageUrl) => {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(imageUrl, { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  } catch (error) {
    console.error('Erreur téléchargement image:', error.message);
    return null;
  }
};

// Générer les captions Instagram et Facebook avec GPT
const generateSocialCaptions = async (article) => {
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
  
  if (!OPENAI_API_KEY) {
    return {
      instagram: {
        caption: `💰 ${article.title}\n\n${article.excerpt}\n\n👉 Lien en bio`,
        hashtags: '#budgetpro #gestionbudget #financespersonnelles #epargne #budget #economiser #argent #finances'
      },
      facebook: {
        caption: `💰 ${article.title}\n\n${article.excerpt}\n\n📖 Lire l'article complet : https://budgetpro.fr/blog/${article.slug}`,
        hashtags: '#BudgetPro #GestionBudget #FinancesPersonnelles'
      }
    };
  }

  const prompt = `Tu es un expert en social media marketing pour BudgetPro, une app de gestion de budget.

Génère des posts pour Instagram ET Facebook basés sur cet article de blog :

TITRE : ${article.title}
RÉSUMÉ : ${article.excerpt}
CATÉGORIE : ${article.category}
LIEN : https://budgetpro.fr/blog/${article.slug}

=== RÈGLES ===

INSTAGRAM :
- Caption max 2200 caractères
- Commencer par un emoji accrocheur et un hook (question ou stat choc)
- 3-4 paragraphes courts avec emojis
- Finir par un call-to-action (lien en bio)
- Hashtags séparés (20-25 hashtags pertinents)
- Ton : inspirant, accessible, motivant

FACEBOOK :
- Caption plus longue et narrative
- Commencer par une question ou un constat
- Inclure le lien direct vers l'article
- 2-3 hashtags max
- Ton : informatif, engageant, professionnel

=== FORMAT JSON ===
{
  "instagram": {
    "caption": "La caption Instagram complète SANS les hashtags",
    "hashtags": "Les 20-25 hashtags séparés par des espaces"
  },
  "facebook": {
    "caption": "La caption Facebook complète avec le lien de l'article intégré",
    "hashtags": "Les 2-3 hashtags"
  }
}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 40000);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'Tu es un expert en social media marketing spécialisé dans la finance personnelle. Réponds uniquement en JSON valide.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.8,
        max_tokens: 2000,
        response_format: { type: 'json_object' }
      }),
      signal: controller.signal
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const error = await response.text();
      console.error('GPT API error:', error);
      return null;
    }

    const data = await response.json();
    return JSON.parse(data.choices[0].message.content);
  } catch (error) {
    console.error('Erreur génération captions:', error.message);
    return null;
  }
};

// Construire le HTML de l'email avec les posts
const buildEmailHTML = (article, instagramData, facebookData, hasImage) => {
  const date = new Date(article.publishedAt).toLocaleDateString('fr-FR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Posts Sociaux - ${article.title}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background: #f4f4f5; }
    .container { max-width: 700px; margin: 0 auto; padding: 20px; }
    .card { background: white; border-radius: 16px; padding: 32px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); margin-bottom: 24px; }
    .header { text-align: center; margin-bottom: 24px; }
    .logo { font-size: 28px; font-weight: bold; color: #667eea; }
    .date { color: #6b7280; font-size: 14px; margin-top: 8px; }
    .article-info { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 12px; padding: 24px; color: white; margin-bottom: 24px; }
    .article-info h2 { margin: 0 0 8px; font-size: 20px; }
    .article-info p { margin: 0; opacity: 0.9; font-size: 14px; }
    .article-info a { color: white; }
    .platform { margin-bottom: 32px; }
    .platform-header { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 2px solid #f0f0f0; }
    .platform-icon { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; color: white; }
    .instagram-icon { background: linear-gradient(45deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888); }
    .facebook-icon { background: #1877F2; }
    .platform-name { font-size: 18px; font-weight: 700; color: #111827; }
    .caption-box { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 20px; margin-bottom: 12px; }
    .caption-label { font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
    .caption-text { color: #374151; line-height: 1.7; white-space: pre-wrap; font-size: 14px; }
    .hashtags-box { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; padding: 16px; }
    .hashtags-text { color: #1d4ed8; font-size: 13px; line-height: 1.6; word-wrap: break-word; }
    .copy-hint { font-size: 11px; color: #9ca3af; margin-top: 8px; font-style: italic; }
    .image-section { margin-top: 20px; text-align: center; }
    .image-section img { max-width: 100%; border-radius: 12px; border: 1px solid #e5e7eb; }
    .image-label { font-size: 13px; font-weight: 600; color: #374151; margin-bottom: 10px; }
    .image-note { font-size: 11px; color: #9ca3af; margin-top: 8px; font-style: italic; }
    .footer { text-align: center; color: #9ca3af; font-size: 12px; margin-top: 24px; }
    .divider { height: 1px; background: #e5e7eb; margin: 24px 0; }
    .tip { background: #fef3c7; border: 1px solid #fde68a; border-radius: 8px; padding: 12px 16px; font-size: 13px; color: #92400e; margin-top: 16px; }
    .image-badge { display: inline-block; background: #10b981; color: white; font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 20px; margin-bottom: 10px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <div class="header">
        <div class="logo">📊 BudgetPro - Posts Sociaux</div>
        <div class="date">Article publié le ${date}</div>
      </div>

      <!-- Image du post -->
      ${hasImage ? `
      <div class="image-section" style="margin-bottom: 24px;">
        <div class="image-badge">🎨 Image générée par IA</div>
        <div class="image-label">📷 Image à utiliser pour Instagram & Facebook</div>
        <img src="cid:social-image" alt="Image du post social" />
        <div class="image-note">💾 L'image est aussi en pièce jointe pour un téléchargement facile</div>
      </div>
      ` : ''}

      <!-- Article source -->
      <div class="article-info">
        <h2>📝 Article source</h2>
        <p><strong>${article.title}</strong></p>
        <p style="margin-top: 8px;">${article.excerpt}</p>
        <p style="margin-top: 12px;">🔗 <a href="https://budgetpro.fr/blog/${article.slug}">Lire l'article</a> | Catégorie : ${article.category}</p>
      </div>

      <!-- INSTAGRAM -->
      <div class="platform">
        <div class="platform-header">
          <div class="platform-icon instagram-icon">📸</div>
          <div class="platform-name">Instagram</div>
        </div>
        
        <div class="caption-box">
          <div class="caption-label">Caption à copier-coller</div>
          <div class="caption-text">${instagramData.caption}</div>
          <div class="copy-hint">💡 Sélectionner tout le texte ci-dessus et copier-coller dans Instagram</div>
        </div>
        
        <div class="hashtags-box">
          <div class="caption-label">Hashtags (à coller en commentaire ou en fin de caption)</div>
          <div class="hashtags-text">${instagramData.hashtags}</div>
        </div>
      </div>

      <div class="divider"></div>

      <!-- FACEBOOK -->
      <div class="platform">
        <div class="platform-header">
          <div class="platform-icon facebook-icon">👍</div>
          <div class="platform-name">Facebook</div>
        </div>
        
        <div class="caption-box">
          <div class="caption-label">Publication à copier-coller</div>
          <div class="caption-text">${facebookData.caption}</div>
          <div class="copy-hint">💡 Sélectionner tout le texte ci-dessus et copier-coller dans Facebook</div>
        </div>
        
        <div class="hashtags-box">
          <div class="caption-label">Hashtags</div>
          <div class="hashtags-text">${facebookData.hashtags}</div>
        </div>
      </div>

      <div class="tip">
        <strong>💡 Astuce :</strong> Publie le post Instagram entre 11h-13h ou 18h-20h pour un maximum d'engagement. Pour Facebook, privilégie 9h-11h ou 13h-15h.
      </div>
    </div>

    <div class="footer">
      <p>Généré automatiquement par BudgetPro Bot 🤖</p>
    </div>
  </div>
</body>
</html>`;
};

// ============================================
// ENDPOINT PRINCIPAL : Générer pour 1 article (cron ou manuel)
// ============================================

export const generateSocialPosts = async (req, res) => {
  const cronStart = Date.now();
  console.log('[CRON] social-generate: started');

  try {
    const cronSecret = req.query.secret || req.headers['x-cron-secret'];
    if (cronSecret !== process.env.CRON_SECRET) {
      return res.status(401).json({ success: false, message: 'Non autorisé' });
    }

    // Paramètre optionnel : articleId pour cibler un article spécifique
    const articleId = req.query.articleId;

    let article;

    if (articleId) {
      // Article spécifique
      article = await prisma.blogPost.findUnique({ where: { id: articleId } });
    } else {
      // Dernier article du jour (comportement cron normal)
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      article = await prisma.blogPost.findFirst({
        where: {
          published: true,
          publishedAt: { gte: today, lt: tomorrow }
        },
        orderBy: { publishedAt: 'desc' }
      });

      // Si aucun article aujourd'hui, prendre le plus récent
      if (!article) {
        article = await prisma.blogPost.findFirst({
          where: { published: true },
          orderBy: { publishedAt: 'desc' }
        });
      }
    }

    if (!article) {
      return res.json({ success: false, message: 'Article non trouvé' });
    }

    console.log(`Génération de posts sociaux pour: "${article.title}"`);

    // 1. Générer les captions avec GPT + l'image avec DALL-E en parallèle
    console.log('1. Génération des captions et de l\'image en parallèle...');
    const [captions, dalleImageUrl] = await Promise.all([
      generateSocialCaptions(article),
      generateSocialImage(article.title, article.category)
    ]);

    const instagramData = captions?.instagram || {
      caption: `💰 ${article.title}\n\n${article.excerpt}\n\n👉 Lien en bio pour lire l'article complet !\n\n📊 Téléchargez BudgetPro gratuitement sur budgetpro.fr`,
      hashtags: '#budgetpro #gestionbudget #financespersonnelles #epargne #budget #economiser #argent'
    };

    const facebookData = captions?.facebook || {
      caption: `💰 ${article.title}\n\n${article.excerpt}\n\n📖 Lire l'article complet : https://budgetpro.fr/blog/${article.slug}`,
      hashtags: '#BudgetPro #GestionBudget #FinancesPersonnelles'
    };

    // 2. Télécharger l'image générée en tant que Buffer
    console.log('2. Téléchargement de l\'image...');
    let imageBuffer = null;
    let imageSource = 'aucune';

    if (dalleImageUrl) {
      imageBuffer = await downloadImageAsBuffer(dalleImageUrl);
      if (imageBuffer) imageSource = 'DALL-E';
    }

    // Fallback : utiliser l'image de couverture de l'article
    if (!imageBuffer && article.coverImage) {
      imageBuffer = await downloadImageAsBuffer(article.coverImage);
      if (imageBuffer) imageSource = 'couverture article';
    }

    const hasImage = !!imageBuffer;
    console.log(`Image: ${imageSource} (${hasImage ? (imageBuffer.length / 1024).toFixed(0) + ' Ko' : 'aucune'})`);

    // 3. Construire et envoyer l'email
    console.log('3. Envoi de l\'email...');
    const transporter = getTransporter();
    const emailHTML = buildEmailHTML(article, instagramData, facebookData, hasImage);

    const dateStr = new Date(article.publishedAt).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
    const dateFile = new Date(article.publishedAt).toISOString().split('T')[0];

    // Préparer les pièces jointes
    const attachments = [];
    if (imageBuffer) {
      attachments.push({
        filename: `budgetpro-post-${dateFile}.png`,
        content: imageBuffer,
        contentType: 'image/png',
        cid: 'social-image'
      });
    }

    await transporter.sendMail({
      from: `"BudgetPro Bot 🤖" <${process.env.SMTP_FROM || process.env.SMTP_USER || 'contact@budgetpro.fr'}>`,
      to: 'contact@budgetpro.fr',
      subject: `📱 Posts sociaux - ${article.title}`,
      html: emailHTML,
      attachments
    });

    console.log('Email envoyé avec succès !');

    const duration = Date.now() - cronStart;
    console.log(`[CRON] social-generate: completed in ${duration}ms - "${article.title}"`);

    return res.json({
      success: true,
      message: 'Posts sociaux générés et envoyés par email',
      data: {
        article: article.title,
        articleId: article.id,
        instagramCaptionLength: instagramData.caption.length,
        facebookCaptionLength: facebookData.caption.length,
        imageSource,
        imageSizeKo: imageBuffer ? Math.round(imageBuffer.length / 1024) : 0,
        emailSentTo: 'contact@budgetpro.fr',
        durationMs: duration
      }
    });

  } catch (error) {
    const duration = Date.now() - cronStart;
    console.error(`[CRON] social-generate: FAILED after ${duration}ms`, error.message);
    return res.status(500).json({
      success: false,
      message: 'Erreur lors de la génération des posts sociaux',
      durationMs: duration
    });
  }
};

export default {
  generateSocialPosts,
};
