import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { blogArticles } from './BlogArticle';
import './StaticPages.css';
import './ResourcePages.css';

const Blog = () => {
  const { isDark, toggleTheme } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Blog - BudgetPro | Conseils Finance et Budget';
  }, []);

  const categories = [
    { id: 'all', name: 'Tous les articles', icon: 'fa-th-large' },
    { id: 'budget', name: 'Budget', icon: 'fa-wallet' },
    { id: 'epargne', name: 'Épargne', icon: 'fa-piggy-bank' },
    { id: 'investissement', name: 'Investissement', icon: 'fa-chart-line' },
    { id: 'conseils', name: 'Conseils', icon: 'fa-lightbulb' },
    { id: 'actualites', name: 'Actualités', icon: 'fa-newspaper' }
  ];

  // Article à la une
  const featuredPost = blogArticles.find(a => a.featured) || blogArticles[0];
  
  // Autres articles (sans le featured)
  const posts = blogArticles.filter(a => a.id !== featuredPost.id);

  const filteredPosts = posts.filter(post => {
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getCategoryName = (categoryId) => {
    const cat = categories.find(c => c.id === categoryId);
    return cat ? cat.name : categoryId;
  };

  return (
    <div className="static-page resource-page">
      {/* Header */}
      <header className="static-header">
        <div className="container">
          <div className="header-content">
            <Link to="/" className="logo">
              <i className="fas fa-chart-line"></i>
              <span>BudgetPro</span>
            </Link>
            <nav className="nav-menu">
              <Link to="/">Accueil</Link>
              <Link to="/about">À propos</Link>
              <Link to="/contact">Contact</Link>
            </nav>
            <div className="header-actions">
              <button 
                className="btn-icon-landing" 
                onClick={toggleTheme}
                aria-label="Changer le thème"
              >
                <i className={`fas ${isDark ? 'fa-sun' : 'fa-moon'}`}></i>
              </button>
              <Link to="/login" className="btn-secondary">Connexion</Link>
              <Link to="/register" className="btn-primary">S'inscrire</Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="resource-hero">
        <div className="container">
          <div className="resource-hero-content">
            <span className="hero-badge">
              <i className="fas fa-blog"></i> Blog
            </span>
            <h1>Conseils et actualités finance</h1>
            <p>
              Découvrez nos articles pour mieux gérer votre argent, épargner plus 
              et atteindre vos objectifs financiers.
            </p>
            <div className="search-bar">
              <i className="fas fa-search"></i>
              <input 
                type="text" 
                placeholder="Rechercher un article..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Post */}
      <section className="featured-post-section">
        <div className="container">
          <Link to={`/blog/${featuredPost.slug}`} className="featured-post">
            <div className="featured-image">
              <img src={featuredPost.image} alt={featuredPost.title} />
              <span className="featured-badge">À la une</span>
            </div>
            <div className="featured-content">
              <span className="post-category">{getCategoryName(featuredPost.category)}</span>
              <h2>{featuredPost.title}</h2>
              <p>{featuredPost.excerpt}</p>
              <div className="post-meta">
                <div className="author-info">
                  <div className="author-avatar">
                    <i className="fas fa-user"></i>
                  </div>
                  <div>
                    <span className="author-name">{featuredPost.author}</span>
                    <span className="author-role">{featuredPost.authorRole}</span>
                  </div>
                </div>
                <div className="post-stats">
                  <span><i className="fas fa-calendar"></i> {featuredPost.date}</span>
                  <span><i className="fas fa-clock"></i> {featuredPost.readTime}</span>
                </div>
              </div>
              <span className="btn-primary">
                <i className="fas fa-arrow-right"></i> Lire l'article
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section className="categories-section">
        <div className="container">
          <div className="categories-filter">
            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`category-btn ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                <i className={`fas ${cat.icon}`}></i>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Posts Grid */}
      <section className="posts-section">
        <div className="container">
          <div className="posts-grid">
            {filteredPosts.map((post) => (
              <Link to={`/blog/${post.slug}`} className="post-card" key={post.id}>
                <div className="post-image">
                  <img src={post.image} alt={post.title} />
                </div>
                <div className="post-content">
                  <span className="post-category">{getCategoryName(post.category)}</span>
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <div className="post-footer">
                    <span className="post-author">
                      <i className="fas fa-user"></i> {post.author}
                    </span>
                    <span className="post-date">
                      <i className="fas fa-clock"></i> {post.readTime}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {filteredPosts.length === 0 && (
            <div className="no-results">
              <i className="fas fa-search"></i>
              <h3>Aucun article trouvé</h3>
              <p>Essayez de modifier vos critères de recherche.</p>
            </div>
          )}

          <div className="load-more">
            <button className="btn-secondary btn-large">
              <i className="fas fa-plus"></i> Charger plus d'articles
            </button>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="newsletter-section">
        <div className="container">
          <div className="newsletter-card">
            <div className="newsletter-content">
              <i className="fas fa-envelope-open-text"></i>
              <h3>Restez informé</h3>
              <p>Recevez nos meilleurs conseils finance directement dans votre boîte mail.</p>
            </div>
            <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="Votre adresse email" required />
              <button type="submit" className="btn-primary">
                <i className="fas fa-paper-plane"></i> S'abonner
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
              <Link to="/api">API</Link>
              <Link to="/support">Support</Link>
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
