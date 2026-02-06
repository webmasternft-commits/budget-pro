import express from 'express';
import {
  generateAndPublishPost,
  publishBlogToSocial,
  checkMetricoolConfig
} from '../controllers/socialController.js';

const router = express.Router();

// Vérifier la configuration Metricool
router.get('/config', checkMetricoolConfig);

// CRON: Générer et publier un post social
router.get('/cron/publish', generateAndPublishPost);

// CRON: Publier le dernier article de blog sur les réseaux
router.get('/cron/publish-blog', publishBlogToSocial);

export default router;
