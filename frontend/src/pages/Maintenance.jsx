import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import NewsletterForm from '../components/NewsletterForm';

const Maintenance = ({
  title = 'Page en maintenance',
  description = 'Nous reconstruisons actuellement l interface publique pour une meilleure experience.',
  path = '/',
}) => {
  return (
    <main
      className="maintenance-page"
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '2rem 1rem',
      }}
    >
      <SEOHead
        title="BudgetPro | Maintenance en cours"
        description={description}
        path={path}
        noindex
      />

      <section
        style={{
          width: 'min(680px, 100%)',
          border: '1px solid var(--aurora-border-subtle)',
          borderRadius: '16px',
          background: 'rgba(15, 23, 42, 0.82)',
          padding: '2rem',
          textAlign: 'center',
          boxShadow: '0 16px 34px rgba(2, 6, 23, 0.34)',
        }}
      >
        <p style={{ margin: 0, color: 'var(--aurora-electric-blue)', fontWeight: 700 }}>
          BudgetPro
        </p>
        <h1 style={{ margin: '0.6rem 0 0', color: 'var(--aurora-text-primary)' }}>
          {title}
        </h1>
        <p style={{ margin: '0.9rem 0 0', color: 'var(--aurora-text-secondary)', lineHeight: 1.6 }}>
          {description}
          <br />
          Merci pour votre patience.
        </p>

        <div style={{ marginTop: '1.2rem', textAlign: 'left' }}>
          <NewsletterForm source="maintenance_page" variant="compact" />
        </div>

        <div
          style={{
            marginTop: '1.3rem',
            display: 'flex',
            justifyContent: 'center',
            gap: '0.6rem',
            flexWrap: 'wrap',
          }}
        >
          <Link to="/login" className="btn-primary">
            Connexion
          </Link>
          <Link to="/register" className="btn-secondary">
            Inscription
          </Link>
          <Link to="/support" className="btn-secondary">
            Support
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Maintenance;
