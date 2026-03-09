import { Helmet } from 'react-helmet-async';

const SITE_URL = 'https://budgetpro.fr';
const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;

/**
 * Composant SEO Head - Injecte les meta tags dynamiques par page
 * @param {string} title - Titre de la page
 * @param {string} description - Description meta
 * @param {string} path - Chemin de la page (ex: /blog/mon-article)
 * @param {string} image - URL de l'image OG
 * @param {string} type - Type OG (website, article)
 * @param {object} article - Données article (author, publishedTime, tags)
 * @param {object} jsonLd - Schema.org JSON-LD data
 */
const SEOHead = ({
  title = 'BudgetPro - Gestion de Budget Gratuite',
  description = 'Application de gestion de budget personnel et familial. Gérez votre budget mensuel, suivez vos dépenses et atteignez vos objectifs financiers.',
  path = '',
  image = DEFAULT_IMAGE,
  type = 'website',
  article = null,
  jsonLd = null,
  noindex = false,
  canonicalPath = null,
  locale = 'fr_FR',
}) => {
  const fullUrl = `${SITE_URL}${path}`;
  const canonicalUrl = `${SITE_URL}${canonicalPath ?? path}`;
  const fullTitle = title.includes('BudgetPro') ? title : `${title} - BudgetPro`;

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}

      {/* Canonical URL */}
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:locale" content={locale} />
      <meta property="og:site_name" content="BudgetPro" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={fullUrl} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* Article-specific meta tags */}
      {article && (
        <>
          <meta property="article:author" content={article.author || 'BudgetPro'} />
          <meta property="article:published_time" content={article.publishedTime} />
          {article.modifiedTime && (
            <meta property="article:modified_time" content={article.modifiedTime} />
          )}
          <meta property="article:section" content={article.section || 'Finance'} />
          {article.tags && article.tags.map((tag, i) => (
            <meta property="article:tag" content={tag} key={i} />
          ))}
        </>
      )}

      {/* JSON-LD Structured Data */}
      {jsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      )}
    </Helmet>
  );
};

export default SEOHead;
