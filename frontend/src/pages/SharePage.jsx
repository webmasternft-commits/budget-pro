import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import TigerMascot from '../components/TigerMascot';
import { scoreLevelToTigerLevel } from '../lib/mascot/registry';
import { unwrapApiPayload } from '../services/api';
import shareService from '../services/shareService';

const SharePage = () => {
  const { token } = useParams();
  const [loading, setLoading] = useState(true);
  const [payload, setPayload] = useState(null);
  const [error, setError] = useState('');
  const shareUrl = useMemo(() => `https://budgetpro.fr/share/${token}`, [token]);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await shareService.resolve(token);
        const data = unwrapApiPayload(response);
        setPayload(data?.payload || null);
      } catch (err) {
        setError(err.response?.data?.error || 'Lien invalide.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const ogTitle = payload
    ? `Mon score BudgetPro : ${payload.score_total}/100 — Niveau ${payload.level_name}`
    : 'Score BudgetPro partage';
  const ogDescription = payload
    ? `Niveau ${payload.level_name} — Et vous, quel est votre score ? Testez gratuitement.`
    : 'Testez gratuitement votre score de sante financiere.';
  const ogImage = payload
    ? `https://budgetpro.fr/api/share/og?score=${payload.score_total}&level=${encodeURIComponent(payload.level_name)}&emotion=${encodeURIComponent(payload.tiger_emotion)}`
    : 'https://budgetpro.fr/og-image.jpg';
  const shareText = payload
    ? `Mon score BudgetPro: ${payload.score_total}/100 (${payload.level_name})`
    : 'Mon score BudgetPro';
  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
  const xUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
  const whatsAppUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;

  if (loading) return <div className="landing-page"><p>Chargement du partage...</p></div>;

  if (error || !payload) {
    return (
      <div className="landing-page">
        <SEOHead
          title="Lien de partage invalide"
          description="Ce lien de partage est invalide ou expire."
          path={`/share/${token}`}
          noindex
          jsonLd={null}
        />
        <section className="cta-section">
          <div className="container">
            <h1>{error || 'Ce lien a expire.'}</h1>
            <p>Recalculez votre score pour generer un nouveau lien.</p>
            <Link to="/" className="btn-primary">Calculer mon propre score</Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="landing-page">
      <SEOHead
        title={ogTitle}
        description={ogDescription}
        path={`/share/${token}`}
        image={ogImage}
        noindex
        canonicalPath="/"
      />
      <section className="cta-section">
        <div className="container">
          <div className="financial-health">
            <h1>Score de sante financiere</h1>
            <TigerMascot level={scoreLevelToTigerLevel(payload.level_name)} emotion={payload.tiger_emotion} size="lg" />
            <h2>{payload.score_total}/100</h2>
            <p>Niveau : {payload.level_name} ({payload.level_number}/6) 🐯</p>
            <p>Marge d'economie potentielle : ~{payload.potential_savings_monthly} EUR/mois</p>
            <p>Score potentiel : {payload.potential_score}/100</p>
            <div className="demo-cta-actions">
              <Link to="/" className="btn-primary">Calculer mon propre score</Link>
              <button type="button" className="btn-secondary" onClick={() => navigator.clipboard.writeText(shareUrl)}>Copier</button>
              <a href={linkedInUrl} target="_blank" rel="noreferrer" className="btn-secondary">LinkedIn</a>
              <a href={xUrl} target="_blank" rel="noreferrer" className="btn-secondary">X</a>
              <a href={whatsAppUrl} target="_blank" rel="noreferrer" className="btn-secondary">WhatsApp</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SharePage;
