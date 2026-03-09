import { Link } from 'react-router-dom';
import { Suspense } from 'react';
import SEOHead from '../SEOHead';
import TigerMascot from '../TigerMascot';
import FEATURE_FLAGS from '../../config/featureFlags';
import { trackToolEvent } from '../../lib/analytics';
import './ToolPage.css';
import './ToolPage-aurora.css';

const siteUrl = 'https://budgetpro.fr';

const buildJsonLd = ({
  title,
  slug,
  metaDescription,
  faqItems,
}) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: title,
      url: `${siteUrl}/outils/${slug}`,
      description: metaDescription,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
      isPartOf: {
        '@type': 'WebSite',
        name: 'BudgetPro',
        url: siteUrl,
      },
    },
    {
      '@type': 'FAQPage',
      mainEntity: faqItems.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'Outils', item: `${siteUrl}/outils` },
        { '@type': 'ListItem', position: 3, name: title, item: `${siteUrl}/outils/${slug}` },
      ],
    },
  ],
});

const ToolPage = ({
  slug,
  title,
  metaTitle,
  metaDescription,
  canonical,
  ogImage,
  heroSubtitle,
  heroBenefits = [],
  editorialTop,
  editorialBottom,
  faqItems,
  relatedTools,
  widgetComponent: WidgetComponent,
  widgetTitle,
  toolEventName,
  ctaTitle = 'Conservez vos simulations et comparez vos scenarios',
  ctaDescription = 'Commencez sans compte, puis creez-en un pour synchroniser vos donnees sur tous vos appareils.',
  ctaPrimaryLabel = 'Creer mon compte pour synchroniser',
  ctaSecondaryLabel = 'Sauvegarder sur cet appareil',
  featureEnabled = FEATURE_FLAGS.SCORE_MODULE_ENABLED,
}) => (
  <div className="tool-page">
    <SEOHead
      title={metaTitle}
      description={metaDescription}
      path={canonical.replace(siteUrl, '')}
      image={ogImage}
      jsonLd={buildJsonLd({ title, slug, metaDescription, faqItems })}
    />

    <main className="tool-main">
      <nav className="tool-breadcrumb" aria-label="Fil d'ariane">
        <Link to="/">Accueil</Link> <span>›</span> <Link to="/outils">Outils</Link> <span>›</span> <span>{title}</span>
      </nav>

      <header className="tool-hero">
        <h1>{title}</h1>
        <p>{heroSubtitle}</p>
        {heroBenefits.length > 0 && (
          <ul className="tool-hero-benefits" aria-label="Benefices du simulateur">
            {heroBenefits.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </header>

      <section className="tool-editorial">{editorialTop}</section>

      <section className="tool-widget-block">
        <h2>{widgetTitle}</h2>
        {featureEnabled ? (
          <Suspense fallback={<p>Chargement du simulateur... vos parametres arrivent.</p>}>
            <WidgetComponent />
          </Suspense>
        ) : (
          <div className="tool-widget-disabled">
            <p>Le simulateur est temporairement indisponible.</p>
            <Link to="/outils/simulateur-budget">Acceder au simulateur de budget</Link>
          </div>
        )}
      </section>

      <section className="tool-editorial">{editorialBottom}</section>

      <section className="tool-related">
        <h2>Outils complémentaires</h2>
        <div className="tool-related-grid">
          {relatedTools.map((tool) => (
            <Link
              key={tool.href}
              to={tool.href}
              className="tool-related-card"
              onClick={() => trackToolEvent('related_tool_clicked', { from_tool: slug, to_tool: tool.href.replace('/outils/', '') })}
            >
              <h3>{tool.title}</h3>
              <p>{tool.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="tool-faq">
        <h2>Questions fréquentes</h2>
        <div>
          {faqItems.map((item, index) => (
            <details key={index}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="tool-cta">
        <TigerMascot level="strategist" emotion="motivation" size="md" />
        <h3>{ctaTitle}</h3>
        <p>{ctaDescription}</p>
        <Link
          to={`/login?from=outils&tool=${slug}`}
          className="btn-secondary"
          onClick={() => trackToolEvent('local_save_prompt_clicked', { tool_slug: slug, placement: 'cta_final' })}
        >
          {ctaSecondaryLabel}
        </Link>
        <Link
          to={`/signup?from=outils&tool=${slug}`}
          className="btn-primary"
          onClick={() => trackToolEvent('signup_clicked', { tool_slug: slug, placement: 'cta_final', from: 'outils' })}
        >
          {ctaPrimaryLabel}
        </Link>
        <p className="tool-event-name" aria-hidden="true">{toolEventName}</p>
      </section>
    </main>
  </div>
);

export default ToolPage;
