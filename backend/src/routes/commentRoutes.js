import { Router } from 'express';
import { getComments, addComment, reportComment, deleteComment } from '../controllers/commentController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// GET /api/comments/:postId - Récupérer les commentaires (public)
router.get('/:postId', getComments);

// POST /api/comments/:postId - Ajouter un commentaire (authentifié)
router.post('/:postId', authMiddleware, addComment);

// POST /api/comments/report/:commentId - Signaler un commentaire (authentifié)
router.post('/report/:commentId', authMiddleware, reportComment);

// DELETE /api/comments/:commentId - Supprimer un commentaire (authentifié, propriétaire)
router.delete('/:commentId', authMiddleware, deleteComment);

export default router;
