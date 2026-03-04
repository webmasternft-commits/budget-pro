import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './BlogComments.css';

const BlogComments = ({ postId }) => {
  const { isAuthenticated, user } = useAuth();
  const [comments, setComments] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!postId) return;

    // AbortController to cancel previous request if postId changes
    const abortController = new AbortController();
    let isCancelled = false;

    const loadComments = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await api.get(`/comments/${postId}`, {
          signal: abortController.signal
        });
        // Only update state if request wasn't cancelled
        if (!isCancelled && res.data?.success) {
          setComments(res.data.data.comments);
          setTotal(res.data.data.total);
        }
      } catch (err) {
        // Ignore abort errors, show others
        if (!isCancelled && err.name !== 'AbortError' && err.code !== 'ERR_CANCELED') {
          setError('Erreur lors du chargement des commentaires');
          console.error('Load comments error:', err);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    loadComments();

    // Cleanup: cancel request on unmount or postId change
    return () => {
      isCancelled = true;
      abortController.abort();
    };
  }, [postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || submitting) return;

    setSubmitting(true);
    setError('');

    try {
      const res = await api.post(`/comments/${postId}`, { content: newComment.trim() });
      if (res.data?.success) {
        setComments([res.data.data.comment, ...comments]);
        setTotal(total + 1);
        setNewComment('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'envoi du commentaire');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReport = async (commentId) => {
    try {
      await api.post(`/comments/report/${commentId}`);
      alert('Commentaire signalé. Merci.');
    } catch {
      // Silencieux
    }
  };

  const handleDelete = async (commentId) => {
    if (!confirm('Supprimer ce commentaire ?')) return;
    try {
      await api.delete(`/comments/${commentId}`);
      setComments(comments.filter(c => c.id !== commentId));
      setTotal(total - 1);
    } catch {
      // Silencieux
    }
  };

  const formatDate = (dateStr) => {
    try {
      return new Date(dateStr).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  };

  return (
    <div className="blog-comments">
      <h3 className="blog-comments__title">
        <i className="fas fa-comments"></i>
        Commentaires ({total})
      </h3>

      {/* Formulaire de commentaire */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="blog-comments__form">
          <div className="blog-comments__form-header">
            <div className="blog-comments__avatar">
              {user?.firstName?.charAt(0) || 'U'}
            </div>
            <span className="blog-comments__user-name">
              {user?.firstName} {user?.lastName?.charAt(0)}.
            </span>
          </div>
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Partagez votre avis sur cet article..."
            maxLength={2000}
            rows={3}
            disabled={submitting}
            className="blog-comments__textarea"
          />
          {error && <p className="blog-comments__error">{error}</p>}
          <div className="blog-comments__form-footer">
            <span className="blog-comments__char-count">
              {newComment.length}/2000
            </span>
            <button
              type="submit"
              disabled={submitting || !newComment.trim()}
              className="blog-comments__submit"
            >
              {submitting ? (
                <i className="fas fa-spinner fa-spin"></i>
              ) : (
                <>
                  <i className="fas fa-paper-plane"></i>
                  Publier
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        <div className="blog-comments__login-prompt">
          <i className="fas fa-comment-dots"></i>
          <p>
            <Link to="/login">Connectez-vous</Link> pour laisser un commentaire
          </p>
        </div>
      )}

      {/* Liste des commentaires */}
      {loading ? (
        <div className="blog-comments__loading">
          <i className="fas fa-spinner fa-spin"></i>
          Chargement des commentaires...
        </div>
      ) : error && comments.length === 0 ? (
        <div className="blog-comments__error-state">
          <i className="fas fa-exclamation-circle"></i>
          <p>{error}</p>
        </div>
      ) : comments.length === 0 ? (
        <div className="blog-comments__empty">
          <i className="fas fa-comment-slash"></i>
          <p>Aucun commentaire pour le moment. Soyez le premier !</p>
        </div>
      ) : (
        <div className="blog-comments__list">
          {comments.map((comment) => (
            <div key={comment.id} className="blog-comments__item">
              <div className="blog-comments__item-header">
                <div className="blog-comments__avatar">
                  {comment.author?.firstName?.charAt(0) || '?'}
                </div>
                <div className="blog-comments__item-meta">
                  <span className="blog-comments__author">
                    {comment.author?.firstName} {comment.author?.lastName}
                  </span>
                  <span className="blog-comments__date">
                    {formatDate(comment.createdAt)}
                  </span>
                </div>
                <div className="blog-comments__item-actions">
                  {isAuthenticated && (
                    <button
                      onClick={() => handleReport(comment.id)}
                      className="blog-comments__action-btn"
                      title="Signaler"
                    >
                      <i className="fas fa-flag"></i>
                    </button>
                  )}
                  {isAuthenticated && user?.id === comment.userId && (
                    <button
                      onClick={() => handleDelete(comment.id)}
                      className="blog-comments__action-btn blog-comments__action-btn--delete"
                      title="Supprimer"
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  )}
                </div>
              </div>
              <p className="blog-comments__content">{comment.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BlogComments;
