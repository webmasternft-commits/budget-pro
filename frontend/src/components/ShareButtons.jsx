import { useState } from 'react';
import './ShareButtons.css';
import { getTigerShareCardAsset } from '../lib/mascot/shareCardAsset';

const SITE_URL = 'https://budgetpro.fr';

const ShareButtons = ({ title, slug, levelName = 'Saver' }) => {
  const [copied, setCopied] = useState(false);
  const articleUrl = `${SITE_URL}/blog/${slug}`;
  const encodedUrl = encodeURIComponent(articleUrl);
  const encodedTitle = encodeURIComponent(title);
  const tigerAsset = getTigerShareCardAsset(levelName);

  const shareLinks = {
    twitter: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}&via=budgetpro`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    whatsapp: `https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`
  };

  const handleShare = (platform) => {
    const url = shareLinks[platform];
    window.open(url, '_blank', 'width=600,height=400,noopener,noreferrer');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(articleUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback pour les anciens navigateurs
      const textarea = document.createElement('textarea');
      textarea.value = articleUrl;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: title,
          text: `${title} - BudgetPro Blog`,
          url: articleUrl
        });
      } catch {
        // L'utilisateur a annulé le partage
      }
    }
  };

  return (
    <div className="share-article" data-share-card-tiger={tigerAsset.src}>
      <span>Partager cet article :</span>
      <div className="share-buttons">
        <button
          className="share-btn twitter"
          onClick={() => handleShare('twitter')}
          title="Partager sur X (Twitter)"
          aria-label="Partager sur Twitter"
        >
          <i className="fab fa-x-twitter"></i>
        </button>
        <button
          className="share-btn facebook"
          onClick={() => handleShare('facebook')}
          title="Partager sur Facebook"
          aria-label="Partager sur Facebook"
        >
          <i className="fab fa-facebook-f"></i>
        </button>
        <button
          className="share-btn linkedin"
          onClick={() => handleShare('linkedin')}
          title="Partager sur LinkedIn"
          aria-label="Partager sur LinkedIn"
        >
          <i className="fab fa-linkedin-in"></i>
        </button>
        <button
          className="share-btn whatsapp"
          onClick={() => handleShare('whatsapp')}
          title="Partager sur WhatsApp"
          aria-label="Partager sur WhatsApp"
        >
          <i className="fab fa-whatsapp"></i>
        </button>
        <button
          className={`share-btn copy ${copied ? 'copied' : ''}`}
          onClick={handleCopyLink}
          title={copied ? 'Lien copié !' : 'Copier le lien'}
          aria-label="Copier le lien"
        >
          <i className={`fas fa-${copied ? 'check' : 'link'}`}></i>
        </button>
        {typeof navigator !== 'undefined' && navigator.share && (
          <button
            className="share-btn native"
            onClick={handleNativeShare}
            title="Plus d'options de partage"
            aria-label="Partager"
          >
            <i className="fas fa-share-alt"></i>
          </button>
        )}
      </div>
    </div>
  );
};

export default ShareButtons;
