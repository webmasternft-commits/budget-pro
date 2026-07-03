import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import StaticHeader from '../components/StaticHeader';
import SEOHead from '../components/SEOHead';
import { blogArticles as staticArticles } from './BlogArticle';
import blogService from '../services/blogService';
import api from '../services/api';
import './StaticPages.css';
import './Blog.css';

const CATEGORY_ALIASES = Object.freeze({
  conseils: 'astuces',
  actualites: 'organisation',
  credit: 'dettes',
  immobilier: 'investissement',
  retraite: 'epargne',
  assurance: 'organisation',
});
const BROKEN_IMAGE_MARKERS = ['photo-1556741533-f6acd647b8bf'];

const Blog = () => {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [posts, setPosts] = useState([]);
  const [featuredPost, setFeaturedPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);
  const offsetRef = useRef(0);
  const requestIdRef = useRef(0);
  // Id de l'article en vedette via ref : le mettre dans les deps de loadPosts
  // relançait un second fetch identique (et un scroll haut) après chaque premier chargement
  const featuredIdRef = useRef(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('idle');
  const [newsletterMessage, setNewsletterMessage] = useState('');
  const LIMIT = 12;

  const categories = useMemo(() => [
    { id: 'all', name: t('blog.categories.all'), icon: 'fa-th-large' },
    { id: 'budget', name: t('blog.categories.budget'), icon: 'fa-wallet' },
    { id: 'epargne', name: t('blog.categories.epargne'), icon: 'fa-piggy-bank' },
    { id: 'astuces', name: t('blog.categories.astuces'), icon: 'fa-lightbulb' },
    { id: 'investissement', name: t('blog.categories.investissement'), icon: 'fa-chart-line' },
    { id: 'dettes', name: i18n.language === 'en' ? 'Debt' : 'Dettes', icon: 'fa-credit-card' },
    { id: 'revenus', name: i18n.language === 'en' ? 'Income' : 'Revenus', icon: 'fa-coins' },
    { id: 'fiscalite', name: i18n.language === 'en' ? 'Taxes' : 'Fiscalité', icon: 'fa-file-invoice-dollar' },
    { id: 'organisation', name: i18n.language === 'en' ? 'Organization' : 'Organisation', icon: 'fa-tasks' }
  ], [i18n.language, t]);

  const categoryIds = useMemo(() => new Set(categories.map((category) => category.id)), [categories]);

  const normalizeCategory = useCallback((value) => {
    const raw = String(value || '').trim().toLowerCase();
    if (!raw || raw === 'all') return 'all';
    if (categoryIds.has(raw)) return raw;
    const aliased = CATEGORY_ALIASES[raw];
    return aliased && categoryIds.has(aliased) ? aliased : 'all';
  }, [categoryIds]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery.trim());
      setOffset(0);
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchQuery]);

  const loadPosts = useCallback(async (reset = false) => {
    const requestId = ++requestIdRef.current;
    try {
      if (reset) {
        setLoading(true);
        setOffset(0);
        offsetRef.current = 0;
      } else {
        setLoadingMore(true);
      }

      const currentOffset = reset ? 0 : offsetRef.current;
      const params = {
        limit: LIMIT,
        offset: currentOffset,
        ...(selectedCategory !== 'all' && { category: selectedCategory }),
        ...(debouncedSearchQuery && { q: debouncedSearchQuery }),
      };

      const response = await blogService.getAllPosts(params);
      if (requestId !== requestIdRef.current) return;
      const postsPayload = Array.isArray(response?.data?.posts) ? response.data.posts : [];

      if (response?.success) {
        if (reset) {
          if (postsPayload.length === 0) {
            featuredIdRef.current = null;
            setFeaturedPost(null);
            setPosts([]);
            setHasMore(false);
            setOffset(0);
            return;
          }
          const newPosts = postsPayload;
          const featured = newPosts.find(p => p.featured) || newPosts[0];
          featuredIdRef.current = featured.id;
          setFeaturedPost(featured);
          setPosts(newPosts.filter(p => p.id !== featured.id));
          const nextOffset = newPosts.length;
          offsetRef.current = nextOffset;
          setOffset(nextOffset);
          setHasMore(Boolean(response?.data?.hasMore));
        } else {
          if (postsPayload.length === 0) {
            setHasMore(false);
            return;
          }
          setPosts((prev) => {
            const seen = new Set(prev.map((item) => item.id));
            const featuredId = featuredIdRef.current;
            const nextItems = postsPayload.filter((item) => item.id !== featuredId && !seen.has(item.id));
            return [...prev, ...nextItems];
          });
          const nextOffset = currentOffset + postsPayload.length;
          offsetRef.current = nextOffset;
          setOffset(nextOffset);
          setHasMore(Boolean(response?.data?.hasMore));
        }
      } else {
        if (!reset) {
          setHasMore(false);
          return;
        }
        const staticFeatured = staticArticles.find(a => a.featured) || staticArticles[0];
        featuredIdRef.current = staticFeatured.id;
        setFeaturedPost(staticFeatured);
        setPosts(staticArticles.filter(a => a.id !== staticFeatured.id));
        setHasMore(false);
      }
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      console.error('Erreur chargement articles:', error);
      const staticFeatured = staticArticles.find(a => a.featured) || staticArticles[0];
      featuredIdRef.current = staticFeatured.id;
      setFeaturedPost(staticFeatured);
      setPosts(staticArticles.filter(a => a.id !== staticFeatured.id));
      setHasMore(false);
    } finally {
      if (requestId !== requestIdRef.current) return;
      setLoading(false);
      setLoadingMore(false);
    }
  }, [debouncedSearchQuery, selectedCategory]);

  useEffect(() => {
    const categoryFromQuery = normalizeCategory(searchParams.get('category'));
    if (categoryFromQuery !== selectedCategory) {
      setSelectedCategory(categoryFromQuery);
      setOffset(0);
    }
  }, [normalizeCategory, searchParams, selectedCategory]);

  useEffect(() => {
    const nextParams = new URLSearchParams(searchParams);
    if (selectedCategory === 'all') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', selectedCategory);
    }
    if (nextParams.toString() !== searchParams.toString()) {
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, selectedCategory, setSearchParams]);

  useEffect(() => {
    window.scrollTo(0, 0);
    loadPosts(true);
  }, [selectedCategory, debouncedSearchQuery, loadPosts]);

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      loadPosts(false);
    }
  };

  const filteredPosts = posts;

  const getCategoryName = (categoryId) => {
    const cat = categories.find(c => c.id === categoryId);
    if (cat) return cat.name;
    if (categoryId === 'conseils') return i18n.language === 'en' ? 'Tips' : 'Conseils';
    if (categoryId === 'actualites') return i18n.language === 'en' ? 'News' : 'Actualités';
    return categoryId;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(i18n.language === 'en' ? 'en-US' : 'fr-FR', {
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
      });
    } catch {
      return dateStr;
    }
  };

  const getImage = (post) => {
    const src = post?.coverImage || post?.image || '';
    if (!src) return '';
    if (BROKEN_IMAGE_MARKERS.some((marker) => src.includes(marker))) {
      return '/og-image.jpg';
    }
    return src;
  };
  const handleImageError = (event) => {
    const img = event.currentTarget;
    if (!img || img.dataset.fallbackApplied === '1') return;
    img.dataset.fallbackApplied = '1';
    img.src = '/og-image.jpg';
  };
  const blogPath = selectedCategory === 'all' ? '/blog' : `/blog?category=${selectedCategory}`;
  const visiblePosts = useMemo(
    () => (featuredPost ? [featuredPost, ...filteredPosts] : filteredPosts),
    [featuredPost, filteredPosts]
  );
  const blogJsonLd = useMemo(() => ({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: i18n.language === 'en' ? 'BudgetPro Blog' : 'Blog BudgetPro',
    url: `https://budgetpro.fr${blogPath}`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: visiblePosts.slice(0, 20).map((post, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `https://budgetpro.fr/blog/${post.slug}`,
        name: post.title,
      })),
    },
  }), [blogPath, i18n.language, visiblePosts]);

  const handleNewsletterSubmit = async (event) => {
    event.preventDefault();
    if (!newsletterEmail || newsletterStatus === 'loading') return;
    setNewsletterStatus('loading');
    setNewsletterMessage('');
    try {
      const response = await api.post('/newsletter/subscribe', { email: newsletterEmail, source: 'blog_page' });
      setNewsletterStatus('success');
      setNewsletterMessage(response?.data?.message || (i18n.language === 'en' ? 'Subscription confirmed.' : 'Inscription confirmée.'));
      setNewsletterEmail('');
    } catch (error) {
      setNewsletterStatus('error');
      setNewsletterMessage(error?.response?.data?.message || (i18n.language === 'en'
        ? 'An error occurred. Please try again.'
        : 'Une erreur est survenue. Veuillez réessayer.'));
    }
  };

  return (
    <div className="static-page blog-page">
      <SEOHead
        title={i18n.language === 'en' ? 'Blog - Budget Tips & Personal Finance' : 'Blog - Conseils Budget & Finances Personnelles'}
        description={i18n.language === 'en' ? 'Discover our expert articles on budget management, savings, investing, and personal finance tips.' : 'Découvrez nos articles d\'experts sur la gestion de budget, l\'épargne, l\'investissement et les finances personnelles.'}
        path={blogPath}
        canonicalPath={blogPath}
        locale={i18n.language === 'en' ? 'en_US' : 'fr_FR'}
        jsonLd={blogJsonLd}
      />
      <StaticHeader />

      {/* Hero Section */}
      <section className="blog-hero">
        <div className="container">
          <div className="blog-hero-content">
            <span className="hero-badge">
              <i className="fas fa-blog" aria-hidden="true"></i> {i18n.language === 'en' ? 'BudgetPro Blog' : 'Blog BudgetPro'}
            </span>
            <h1>{i18n.language === 'en'
              ? 'From financial stress to clear decisions.'
              : 'Passez du stress financier a des decisions claires.'}
            </h1>
            <p>{i18n.language === 'en'
              ? 'Practical guides, quick checklists, and proven methods you can apply in under 10 minutes.'
              : 'Des guides concrets, des checklists rapides et des methodes testees a appliquer en moins de 10 minutes.'}
            </p>
            <div className="blog-trust-row">
              <span>{i18n.language === 'en' ? 'Actionable content' : 'Contenu actionnable'}</span>
              <span>{i18n.language === 'en' ? 'Weekly updates' : 'Mise a jour hebdomadaire'}</span>
              <span>{i18n.language === 'en' ? 'No fluff' : 'Sans blabla'}</span>
            </div>
            <div className="blog-search">
              <label htmlFor="blog-search-input" className="sr-only">
                {i18n.language === 'en' ? 'Search blog posts' : 'Rechercher des articles'}
              </label>
              <i className="fas fa-search" aria-hidden="true"></i>
              <input
                id="blog-search-input"
                type="text" 
                aria-label={i18n.language === 'en' ? 'Search blog posts' : 'Rechercher des articles'}
                placeholder={i18n.language === 'en' ? 'Search by topic (budget, savings, debt...)' : 'Rechercher par sujet (budget, epargne, dettes...)'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="blog-hero-actions">
              <Link to="/register" className="hero-btn primary">
                {i18n.language === 'en' ? 'Start free' : 'Demarrer gratuitement'}
              </Link>
              <a href="#blog-results" className="hero-btn secondary">
                {i18n.language === 'en' ? 'Read latest articles' : 'Lire les derniers articles'}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Article */}
      <section className="featured-section">
        <div className="container">
          <div className="blog-section-head">
            <h2>{i18n.language === 'en' ? 'Featured this week' : 'A la une cette semaine'}</h2>
            <p>{i18n.language === 'en' ? 'Start with the most useful article now.' : "Commencez par l'article le plus utile du moment."}</p>
          </div>
          {loading ? (
            <div className="skeleton skeleton-featured"></div>
          ) : featuredPost && (
            <Link to={`/blog/${featuredPost.slug}`} className="featured-article">
              <div className="featured-image">
                {getImage(featuredPost) ? (
                  <img src={getImage(featuredPost)} alt={featuredPost.title} width="1200" height="630" decoding="async" fetchPriority="high" onError={handleImageError} />
                ) : (
                  <div className="placeholder-img">
                    <i className="fas fa-newspaper" aria-hidden="true"></i>
                  </div>
                )}
                <span className="featured-label">{i18n.language === 'en' ? 'Featured' : 'À la une'}</span>
              </div>
              <div className="featured-content">
                <span className="featured-category">
                  <i className={`fas ${categories.find(c => c.id === featuredPost.category)?.icon || 'fa-tag'}`} aria-hidden="true"></i>
                  {getCategoryName(featuredPost.category)}
                </span>
                <h2>{featuredPost.title}</h2>
                <p>{featuredPost.excerpt}</p>
                <div className="featured-meta">
                  <div className="featured-author">
                    <div className="featured-author-avatar">
                      <i className="fas fa-feather-alt" aria-hidden="true"></i>
                    </div>
                    <div className="featured-author-info">
                      <span className="featured-author-name">{featuredPost.author || 'BudgetPro'}</span>
                      <span className="featured-author-role">{i18n.language === 'en' ? 'Editorial Team' : 'Équipe éditoriale'}</span>
                    </div>
                  </div>
                  <div className="featured-stats">
                    <span><i className="fas fa-calendar-alt" aria-hidden="true"></i> {formatDate(featuredPost.publishedAt || featuredPost.date)}</span>
                    <span><i className="fas fa-clock" aria-hidden="true"></i> {featuredPost.readTime || 5} min</span>
                  </div>
                </div>
                <span className="featured-cta">
                  {i18n.language === 'en' ? 'Read article' : "Lire l'article"} <i className="fas fa-arrow-right" aria-hidden="true"></i>
                </span>
              </div>
            </Link>
          )}
        </div>
      </section>

      {/* Categories Filter */}
      <section className="categories-section">
        <div className="container">
          <div className="categories-header">
            <h2>{i18n.language === 'en' ? 'Explore by topic' : 'Explorer par thematique'}</h2>
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
            >
              {i18n.language === 'en' ? 'Reset filters' : 'Reinitialiser les filtres'}
            </button>
          </div>
          <div className="categories-wrapper">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={cat.id === 'all' ? '/blog' : `/blog?category=${cat.id}`}
                className={`category-chip ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
                aria-current={selectedCategory === cat.id ? 'page' : undefined}
              >
                <i className={`fas ${cat.icon}`} aria-hidden="true"></i>
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="articles-section">
        <div className="container" id="blog-results">
          {loading ? (
            <div className="articles-grid">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div className="skeleton skeleton-card" key={i}></div>
              ))}
            </div>
          ) : (
            <>
              <div className="blog-results-bar" aria-live="polite">
                <h2>
                  {i18n.language === 'en'
                    ? `${filteredPosts.length} article${filteredPosts.length > 1 ? 's' : ''} found`
                    : `${filteredPosts.length} article${filteredPosts.length > 1 ? 's' : ''} trouve${filteredPosts.length > 1 ? 's' : ''}`}
                </h2>
                {searchQuery && (
                  <button type="button" className="clear-search-btn" onClick={() => setSearchQuery('')}>
                    {i18n.language === 'en' ? 'Clear search' : 'Effacer la recherche'}
                  </button>
                )}
              </div>
              {filteredPosts.length > 0 ? (
                <div className="articles-grid">
                  {filteredPosts.map((post) => (
                    <Link to={`/blog/${post.slug}`} className="article-card" key={post.id}>
                      <div className="article-card-image">
                        {getImage(post) ? (
                          <img src={getImage(post)} alt={post.title} loading="lazy" decoding="async" width="640" height="360" onError={handleImageError} />
                        ) : (
                          <div className="placeholder-img">
                            <i className="fas fa-file-alt" aria-hidden="true"></i>
                          </div>
                        )}
                        <span className="article-card-category">{getCategoryName(post.category)}</span>
                      </div>
                      <div className="article-card-body">
                        <h3 className="article-card-title">{post.title}</h3>
                        <p className="article-card-excerpt">{post.excerpt}</p>
                        <div className="article-card-footer">
                          <span className="article-card-author">
                            <i className="fas fa-feather-alt" aria-hidden="true"></i> {post.author || 'BudgetPro'}
                          </span>
                          <span className="article-card-read">
                            <i className="fas fa-clock" aria-hidden="true"></i> {post.readTime || 5} min
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <i className="fas fa-search" aria-hidden="true"></i>
                  <h3>{i18n.language === 'en' ? 'No results found' : 'Aucun resultat'}</h3>
                  <p>{i18n.language === 'en' ? 'No article matches your search. Try another keyword or reset filters.' : 'Aucun article ne correspond a votre recherche. Essayez un autre mot-cle ou reinitialisez les filtres.'}</p>
                  <button
                    type="button"
                    className="clear-search-btn"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                    }}
                  >
                    {i18n.language === 'en' ? 'Reset filters' : 'Reinitialiser les filtres'}
                  </button>
                </div>
              )}

              {filteredPosts.length > 0 && (
                <div className="blog-inline-cta">
                  <h3>{i18n.language === 'en' ? 'Need a personalized plan?' : 'Besoin d un plan personnalise ?'}</h3>
                  <p>
                    {i18n.language === 'en'
                      ? 'BudgetPro turns these tips into concrete actions in your dashboard.'
                      : 'BudgetPro transforme ces conseils en actions concretes dans votre dashboard.'}
                  </p>
                  <div className="blog-inline-cta-actions">
                    <Link to="/register" className="hero-btn primary">
                      {i18n.language === 'en' ? 'Try BudgetPro free' : 'Tester BudgetPro gratuitement'}
                    </Link>
                    <Link to="/demo" className="hero-btn secondary">
                      {i18n.language === 'en' ? 'See a real demo' : 'Voir une demo reelle'}
                    </Link>
                  </div>
                </div>
              )}

              {hasMore && filteredPosts.length > 0 && (
                <div className="load-more-section">
                  <button 
                    className="load-more-btn"
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                  >
                    {loadingMore ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i> {t('common.loading')}
                      </>
                    ) : (
                      <>
                        <i className="fas fa-plus" aria-hidden="true"></i> {i18n.language === 'en' ? `Load ${LIMIT} more articles` : `Charger ${LIMIT} articles de plus`}
                      </>
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="newsletter-section">
        <div className="container">
          <div className="newsletter-card">
            <i className="fas fa-envelope-open-text" aria-hidden="true"></i>
            <h3>{i18n.language === 'en' ? 'Get the essentials, once a week.' : "Recevez l essentiel, une fois par semaine."}</h3>
            <p>{i18n.language === 'en' ? '1 short email, 3 actionable ideas, 0 spam.' : '1 email court, 3 idees actionnables, 0 spam.'}</p>
            <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
              <label htmlFor="blog-newsletter-email" className="sr-only">
                {i18n.language === 'en' ? 'Your email address' : 'Votre adresse email'}
              </label>
              <input
                id="blog-newsletter-email"
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                aria-label={i18n.language === 'en' ? 'Your email address' : 'Votre adresse email'}
                placeholder={i18n.language === 'en' ? 'Your email address' : 'Votre adresse email'}
                required
                disabled={newsletterStatus === 'loading'}
              />
              <button type="submit" disabled={newsletterStatus === 'loading'}>
                <i className={`fas ${newsletterStatus === 'loading' ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`} aria-hidden="true"></i> {i18n.language === 'en' ? 'Subscribe for free' : "Je m'abonne gratuitement"}
              </button>
            </form>
            {newsletterMessage && (
              <p className={`newsletter-feedback ${newsletterStatus}`} aria-live="polite">{newsletterMessage}</p>
            )}
            <p className="newsletter-legal">
              {i18n.language === 'en'
                ? 'By subscribing, you agree to receive BudgetPro emails. No third-party ads.'
                : 'En vous inscrivant, vous acceptez de recevoir la newsletter BudgetPro. Pas de publicite tierce.'}
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="static-footer">
        <div className="container">
          <div className="footer-content">
            <Link to="/" className="footer-logo">
              <i className="fas fa-chart-line"></i>
              <span>BudgetPro</span>
            </Link>
            <div className="footer-links">
              <Link to="/blog">Blog</Link>
              <Link to="/guides">Guides</Link>
              <Link to="/about">{i18n.language === 'en' ? 'About' : 'À propos'}</Link>
              <Link to="/contact">Contact</Link>
            </div>
            <p className="footer-copyright">© 2026 BudgetPro. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Blog;
