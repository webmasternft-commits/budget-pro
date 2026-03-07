import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import StaticHeader from '../components/StaticHeader';
import SEOHead from '../components/SEOHead';
import { blogArticles as staticArticles } from './BlogArticle';
import blogService from '../services/blogService';
import './StaticPages.css';
import './Blog.css';

const Blog = () => {
  const { t, i18n } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [posts, setPosts] = useState([]);
  const [featuredPost, setFeaturedPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);
  const LIMIT = 12;

  const categories = [
    { id: 'all', name: t('blog.categories.all'), icon: 'fa-th-large' },
    { id: 'budget', name: t('blog.categories.budget'), icon: 'fa-wallet' },
    { id: 'epargne', name: t('blog.categories.epargne'), icon: 'fa-piggy-bank' },
    { id: 'astuces', name: t('blog.categories.astuces'), icon: 'fa-lightbulb' },
    { id: 'investissement', name: t('blog.categories.investissement'), icon: 'fa-chart-line' },
    { id: 'dettes', name: i18n.language === 'en' ? 'Debt' : 'Dettes', icon: 'fa-credit-card' },
    { id: 'revenus', name: i18n.language === 'en' ? 'Income' : 'Revenus', icon: 'fa-coins' },
    { id: 'fiscalite', name: i18n.language === 'en' ? 'Taxes' : 'Fiscalité', icon: 'fa-file-invoice-dollar' },
    { id: 'organisation', name: i18n.language === 'en' ? 'Organization' : 'Organisation', icon: 'fa-tasks' }
  ];

  const loadPosts = useCallback(async (reset = false) => {
    try {
      if (reset) {
        setLoading(true);
        setOffset(0);
      } else {
        setLoadingMore(true);
      }

      const currentOffset = reset ? 0 : offset;
      const params = {
        limit: LIMIT,
        offset: currentOffset,
        ...(selectedCategory !== 'all' && { category: selectedCategory })
      };

      const response = await blogService.getAllPosts(params);
      const postsPayload = response?.data?.posts || [];
      
      if (response.success && postsPayload.length > 0) {
        const newPosts = postsPayload;
        
        if (reset) {
          const featured = newPosts.find(p => p.featured) || newPosts[0];
          setFeaturedPost(featured);
          setPosts(newPosts.filter(p => p.id !== featured.id));
        } else {
          setPosts(prev => [...prev, ...newPosts]);
        }
        
        setHasMore(Boolean(response?.data?.hasMore));
        setOffset(currentOffset + newPosts.length);
      } else {
        // Fallback vers les articles statiques
        const staticFeatured = staticArticles.find(a => a.featured) || staticArticles[0];
        setFeaturedPost(staticFeatured);
        setPosts(staticArticles.filter(a => a.id !== staticFeatured.id));
        setHasMore(false);
      }
    } catch (error) {
      console.error('Erreur chargement articles:', error);
      const staticFeatured = staticArticles.find(a => a.featured) || staticArticles[0];
      setFeaturedPost(staticFeatured);
      setPosts(staticArticles.filter(a => a.id !== staticFeatured.id));
      setHasMore(false);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [selectedCategory, offset]);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Blog - BudgetPro | Conseils Finance et Budget';
    loadPosts(true);
  }, [selectedCategory]);

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      loadPosts(false);
    }
  };

  const filteredPosts = posts.filter(post => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return post.title?.toLowerCase().includes(query) ||
           post.excerpt?.toLowerCase().includes(query);
  });

  const getCategoryName = (categoryId) => {
    const cat = categories.find(c => c.id === categoryId);
    return cat ? cat.name : categoryId;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('fr-FR', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
      });
    } catch {
      return dateStr;
    }
  };

  const getImage = (post) => post.coverImage || post.image;

  return (
    <div className="static-page blog-page">
      <SEOHead
        title={i18n.language === 'en' ? 'Blog - Budget Tips & Personal Finance' : 'Blog - Conseils Budget & Finances Personnelles'}
        description={i18n.language === 'en' ? 'Discover our expert articles on budget management, savings, investing, and personal finance tips.' : 'Découvrez nos articles d\'experts sur la gestion de budget, l\'épargne, l\'investissement et les finances personnelles.'}
        path="/blog"
      />
      <StaticHeader />

      {/* Hero Section */}
      <section className="blog-hero">
        <div className="container">
          <div className="blog-hero-content">
            <span className="hero-badge">
              <i className="fas fa-blog"></i> Blog BudgetPro
            </span>
            <h1>{t('blog.title')}</h1>
            <p>{t('blog.subtitle')}</p>
            <div className="blog-search">
              <i className="fas fa-search"></i>
              <input 
                type="text" 
                placeholder={t('blog.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Article */}
      <section className="featured-section">
        <div className="container">
          {loading ? (
            <div className="skeleton skeleton-featured"></div>
          ) : featuredPost && (
            <Link to={`/blog/${featuredPost.slug}`} className="featured-article">
              <div className="featured-image">
                {getImage(featuredPost) ? (
                  <img src={getImage(featuredPost)} alt={featuredPost.title} />
                ) : (
                  <div className="placeholder-img">
                    <i className="fas fa-newspaper"></i>
                  </div>
                )}
                <span className="featured-label">{i18n.language === 'en' ? 'Featured' : 'À la une'}</span>
              </div>
              <div className="featured-content">
                <span className="featured-category">
                  <i className={`fas ${categories.find(c => c.id === featuredPost.category)?.icon || 'fa-tag'}`}></i>
                  {getCategoryName(featuredPost.category)}
                </span>
                <h2>{featuredPost.title}</h2>
                <p>{featuredPost.excerpt}</p>
                <div className="featured-meta">
                  <div className="featured-author">
                    <div className="featured-author-avatar">
                      <i className="fas fa-feather-alt"></i>
                    </div>
                    <div className="featured-author-info">
                      <span className="featured-author-name">{featuredPost.author || 'BudgetPro'}</span>
                      <span className="featured-author-role">{i18n.language === 'en' ? 'Editorial Team' : 'Équipe éditoriale'}</span>
                    </div>
                  </div>
                  <div className="featured-stats">
                    <span><i className="fas fa-calendar-alt"></i> {formatDate(featuredPost.publishedAt || featuredPost.date)}</span>
                    <span><i className="fas fa-clock"></i> {featuredPost.readTime || 5} min</span>
                  </div>
                </div>
                <span className="featured-cta">
                  {t('blog.read')} <i className="fas fa-arrow-right"></i>
                </span>
              </div>
            </Link>
          )}
        </div>
      </section>

      {/* Categories Filter */}
      <section className="categories-section">
        <div className="container">
          <div className="categories-wrapper">
            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`category-chip ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                <i className={`fas ${cat.icon}`}></i>
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="articles-section">
        <div className="container">
          {loading ? (
            <div className="articles-grid">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div className="skeleton skeleton-card" key={i}></div>
              ))}
            </div>
          ) : (
            <>
              {filteredPosts.length > 0 ? (
                <div className="articles-grid">
                  {filteredPosts.map((post) => (
                    <Link to={`/blog/${post.slug}`} className="article-card" key={post.id}>
                      <div className="article-card-image">
                        {getImage(post) ? (
                          <img src={getImage(post)} alt={post.title} />
                        ) : (
                          <div className="placeholder-img">
                            <i className="fas fa-file-alt"></i>
                          </div>
                        )}
                        <span className="article-card-category">{getCategoryName(post.category)}</span>
                      </div>
                      <div className="article-card-body">
                        <h3 className="article-card-title">{post.title}</h3>
                        <p className="article-card-excerpt">{post.excerpt}</p>
                        <div className="article-card-footer">
                          <span className="article-card-author">
                            <i className="fas fa-feather-alt"></i> {post.author || 'BudgetPro'}
                          </span>
                          <span className="article-card-read">
                            <i className="fas fa-clock"></i> {post.readTime || 5} min
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <i className="fas fa-search"></i>
                  <h3>{t('blog.noArticles')}</h3>
                  <p>{i18n.language === 'en' ? 'Try changing your search criteria or selecting another category.' : 'Essayez de modifier vos critères de recherche ou de sélectionner une autre catégorie.'}</p>
                </div>
              )}

              {hasMore && !searchQuery && filteredPosts.length > 0 && (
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
                        <i className="fas fa-plus"></i> {t('blog.allArticles')}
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
            <i className="fas fa-envelope-open-text"></i>
            <h3>{i18n.language === 'en' ? "Don't miss any tips" : 'Ne manquez aucun conseil'}</h3>
            <p>{i18n.language === 'en' ? 'Receive our best articles directly in your inbox.' : 'Recevez nos meilleurs articles directement dans votre boîte mail.'}</p>
            <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder={i18n.language === 'en' ? 'Your email' : 'Votre email'} required />
              <button type="submit">
                <i className="fas fa-paper-plane"></i> {i18n.language === 'en' ? 'Subscribe' : "S'abonner"}
              </button>
            </form>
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
              <Link to="/about">À propos</Link>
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
