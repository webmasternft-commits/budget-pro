import express from 'express';
import {
  generateAndPublishPost,
  publishBlogToSocial,
  checkMetricoolConfig
} from '../controllers/socialController.js';
import {
  generateSocialPosts,
} from '../controllers/socialPostController.js';
import { sendDailyTip } from '../controllers/newsletterController.js';

const router = express.Router();

// CRON: Générer les posts sociaux et envoyer par email
router.get('/cron/generate-posts', generateSocialPosts);

// CRON: Newsletter "Astuce du Jour" à tous les inscrits
router.get('/cron/daily-tip', sendDailyTip);

// === Ancien système Metricool (désactivé) ===

// Vérifier la configuration Metricool
router.get('/config', checkMetricoolConfig);

// CRON: Générer et publier un post social
router.get('/cron/publish', generateAndPublishPost);

// CRON: Publier le dernier article de blog sur les réseaux
router.get('/cron/publish-blog', publishBlogToSocial);

export default router;
