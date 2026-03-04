import prisma from '../lib/prisma.js';

// Récupérer les commentaires d'un article
export const getComments = async (req, res) => {
  try {
    const { postId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const skip = (page - 1) * limit;

    const [comments, total] = await Promise.all([
      prisma.blogComment.findMany({
        where: {
          postId,
          approved: true
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.blogComment.count({
        where: { postId, approved: true }
      })
    ]);

    res.json({
      success: true,
      data: {
        comments: comments.map(c => ({
          id: c.id,
          content: c.content,
          createdAt: c.createdAt,
          userId: c.userId,
          author: c.user ? {
            firstName: c.user.firstName || 'Utilisateur',
            lastName: c.user.lastName ? c.user.lastName.charAt(0) + '.' : ''
          } : {
            firstName: 'Utilisateur',
            lastName: 'supprimé'
          }
        })),
        total,
        page,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des commentaires'
    });
  }
};

// Ajouter un commentaire (authentifié)
export const addComment = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.userId;
    const content = (req.body.content || '').trim();

    if (!content || content.length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Le commentaire doit contenir au moins 3 caractères'
      });
    }

    if (content.length > 2000) {
      return res.status(400).json({
        success: false,
        message: 'Le commentaire ne doit pas dépasser 2000 caractères'
      });
    }

    // Vérifier que l'article existe
    const post = await prisma.blogPost.findUnique({
      where: { id: postId }
    });

    if (!post || !post.published) {
      return res.status(404).json({
        success: false,
        message: 'Article non trouvé'
      });
    }

    // Limiter : max 5 commentaires par utilisateur par article
    const userCommentCount = await prisma.blogComment.count({
      where: { postId, userId }
    });

    if (userCommentCount >= 5) {
      return res.status(429).json({
        success: false,
        message: 'Vous avez atteint le nombre maximum de commentaires pour cet article'
      });
    }

    const comment = await prisma.blogComment.create({
      data: {
        postId,
        userId,
        content
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      data: {
        comment: {
          id: comment.id,
          content: comment.content,
          createdAt: comment.createdAt,
          userId: comment.userId,
          author: comment.user ? {
            firstName: comment.user.firstName || 'Utilisateur',
            lastName: comment.user.lastName ? comment.user.lastName.charAt(0) + '.' : ''
          } : {
            firstName: 'Utilisateur',
            lastName: ''
          }
        }
      }
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'ajout du commentaire'
    });
  }
};

// Signaler un commentaire
export const reportComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await prisma.blogComment.findUnique({
      where: { id: commentId }
    });

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Commentaire non trouvé'
      });
    }

    await prisma.blogComment.update({
      where: { id: commentId },
      data: { reported: true }
    });

    res.json({
      success: true,
      message: 'Commentaire signalé. Merci pour votre vigilance.'
    });
  } catch (error) {
    console.error('Report comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du signalement'
    });
  }
};

// Supprimer un commentaire (propriétaire ou admin)
export const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.userId;

    const comment = await prisma.blogComment.findUnique({
      where: { id: commentId }
    });

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Commentaire non trouvé'
      });
    }

    // Seul l'auteur peut supprimer son propre commentaire
    if (comment.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé'
      });
    }

    await prisma.blogComment.delete({
      where: { id: commentId }
    });

    res.json({
      success: true,
      message: 'Commentaire supprimé'
    });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression'
    });
  }
};
