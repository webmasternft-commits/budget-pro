import { Router } from 'express';
import {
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
} from '../controllers/blogController.js';

const router = Router();

// Routes publiques (pas d'authentification requise)

// GET /api/blog - Récupérer tous les articles
router.get('/', getAllPosts);

// GET /api/blog/sitemap.xml - Sitemap des articles pour SEO
router.get('/sitemap.xml', getBlogSitemap);

// GET /api/blog/stats - Statistiques du blog
router.get('/stats', getBlogStats);

// GET /api/blog/categories - Récupérer les catégories
router.get('/categories', getCategories);

// GET /api/blog/featured - Récupérer les articles en vedette
router.get('/featured', getFeaturedPosts);

// GET /api/blog/category/:category - Récupérer les articles par catégorie
router.get('/category/:category', getPostsByCategory);

// Routes CRON (protégées par secret)
// POST /api/blog/cron/generate - Générer un article quotidien
router.post('/cron/generate', generateDailyPost);
router.get('/cron/generate', generateDailyPost); // Support GET pour certains services CRON

// GET /api/blog/cron/add-images - Ajouter des images aux articles existants
router.get('/cron/add-images', addMissingImages);

// GET /api/blog/cron/backfill-missing - Combler les jours manquants
router.get('/cron/backfill-missing', backfillMissingPosts);

// GET /api/blog/cron/indexnow - Soumettre toutes les URLs à IndexNow (Bing)
router.get('/cron/indexnow', submitToIndexNow);

// GET /api/blog/render/:slug - Pré-rendu HTML pour les bots SEO (Bing, etc.)
router.get('/render/:slug', prerenderArticle);

// GET /api/blog/:slug - Récupérer un article par son slug (doit être en dernier car :slug capture tout)
router.get('/:slug', getPostBySlug);

export default router;
