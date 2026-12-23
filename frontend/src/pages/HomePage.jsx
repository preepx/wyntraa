import { useMemo, useState } from 'react';
import heroBanner from '../assets/hero-banner.jpg';
import LeafLogo from '../components/LeafLogo';

const TRUST_FEATURES = [
  {
    id: 'money',
    title: 'Save Money',
    subtitle: 'Affordable prices',
  },
  {
    id: 'waste',
    title: 'Reduce Waste',
    subtitle: 'Help the environment',
  },
  {
    id: 'community',
    title: 'Trusted Community',
    subtitle: 'Verified users',
  },
  {
    id: 'future',
    title: 'Sustainable Future',
    subtitle: 'Together for a better planet',
  },
];

const CATEGORIES = [
  { id: 'electronics', label: 'Electronics', icon: '/icons/Category%20image.svg' },
  { id: 'furniture', label: 'Furniture', icon: '/icons/Category%20image-1.svg' },
  { id: 'fashion', label: 'Fashion', icon: '/icons/Category%20image-2.svg' },
  { id: 'home-kitchen', label: 'Home & Kitchen', icon: '/icons/Category%20image-3.svg' },
  { id: 'sports', label: 'Sports', icon: '/icons/Category%20image-4.svg' },
  { id: 'books', label: 'Books', icon: '/icons/Category%20image-5.svg' },
  { id: 'toys-hobbies', label: 'Toys & Hobbies', icon: '/icons/Category%20image-6.svg' },
  { id: 'vehicles', label: 'Vehicles', icon: '/icons/Category%20image-7.svg' },
];

function TrustIcon({ id }) {
  const props = {
    width: 24,
    height: 24,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: '#4A7C63',
    strokeWidth: '1.65',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  if (id === 'money') {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="9.5" />
        <path d="M9 8h6M9 11.5h6M12.5 8a2.5 2.5 0 0 1 0 5H9.5l4 4" />
      </svg>
    );
  }
  if (id === 'waste') {
    return (
      <svg {...props}>
        <path d="M7 19H4.8a1.8 1.8 0 0 1-1.5-2.7L6 11.5" />
        <path d="M11.5 5l1.5-2.6a1.8 1.8 0 0 1 3 0L19 7.5" />
        <path d="M19.2 13l1.5 2.7a1.8 1.8 0 0 1-1.5 2.7H13" />
        <path d="M14 16.5L12 18.5l2 2" />
        <path d="M4.5 13l1.5-1.5L7.5 13" />
        <path d="M17.5 6.5l1.5 1 1-1.5" />
      </svg>
    );
  }
  if (id === 'community') {
    return (
      <svg {...props}>
        <path d="M12 2.5l7.5 3v6c0 5-3.2 8.7-7.5 10-4.3-1.3-7.5-5-7.5-10v-6l7.5-3z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M12 3l-4.5 6.5h3L7 15h10l-3.5-5.5h3L12 3z" />
      <path d="M12 15v6" />
      <path d="M6.5 21h11" />
    </svg>
  );
}

export default function HomePage({ user, onOpenAuth, onLogout }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [notice, setNotice] = useState('');

  const visibleCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return CATEGORIES;
    return CATEGORIES.filter((cat) => cat.label.toLowerCase().includes(q));
  }, [searchQuery]);

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleStartSelling = () => {
    if (!user) {
      onOpenAuth('login');
      return;
    }
    setNotice(`Welcome ${user.name}! Your account is verified and ready to list items.`);
  };

  return (
    <div className="home-shell">
      <header className="navbar">
        <div className="navbar-inner">
          <a
            href="#top"
            className="nav-brand-link"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <LeafLogo />
          </a>

          <nav className="nav-links" aria-label="Main navigation">
            <button type="button" className="nav-link" onClick={() => scrollToSection('categories')}>
              Buy
            </button>
            <button type="button" className="nav-link" onClick={handleStartSelling}>
              Sell
            </button>
            <button type="button" className="nav-link" onClick={() => scrollToSection('categories')}>
              Categories
            </button>
            <button type="button" className="nav-link" onClick={() => scrollToSection('how-it-works')}>
              How It Works
            </button>
          </nav>

          <div className="nav-actions">
            {user ? (
              <>
                <span className="user-pill" title={user.email}>
                  <span className="user-dot" />
                  {user.name}
                </span>
                <button type="button" className="btn-nav btn-nav-outline" onClick={onLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn-nav btn-nav-outline"
                  onClick={() => onOpenAuth('login')}
                >
                  Login
                </button>
                <button
                  type="button"
                  className="btn-nav btn-nav-solid"
                  onClick={() => onOpenAuth('signup')}
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="home-main" id="top">
        {notice && (
          <div className="home-notice">
            <span>{notice}</span>
            <button type="button" className="notice-close" onClick={() => setNotice('')}>
              &times;
            </button>
          </div>
        )}

        <section className="hero-banner">
          <img
            src={heroBanner}
            alt="Sunlit living room with green sofa, indoor plants, and moving boxes"
            className="hero-bg-img"
          />
          <div className="hero-scrim" />

          <div className="hero-content">
            <form
              className="hero-search"
              onSubmit={(e) => {
                e.preventDefault();
                scrollToSection('categories');
              }}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#6B7280"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for items (e.g. iPhone, sofa, bike...)"
                aria-label="Search for items"
              />
            </form>

            <h1 className="hero-title">
              Give Things
              <br />a Second Life
            </h1>
            <p className="hero-subtitle">
              Buy, sell and share pre-loved items for a cleaner, greener tomorrow.
            </p>

            <div className="hero-ctas">
              <button
                type="button"
                className="btn-hero btn-hero-solid"
                onClick={() => scrollToSection('categories')}
              >
                Explore Items
              </button>
              <button
                type="button"
                className="btn-hero btn-hero-outline"
                onClick={handleStartSelling}
              >
                Start Selling
              </button>
            </div>
          </div>
        </section>

        <section className="trust-strip" id="how-it-works">
          {TRUST_FEATURES.map((item) => (
            <div key={item.id} className="trust-item">
              <div className="trust-icon">
                <TrustIcon id={item.id} />
              </div>
              <div>
                <h2 className="trust-title">{item.title}</h2>
                <p className="trust-subtitle">{item.subtitle}</p>
              </div>
            </div>
          ))}
        </section>

        <section className="categories-section" id="categories">
          <div className="section-header">
            <h2 className="section-title">Popular Categories</h2>
            <button
              type="button"
              className="view-all-btn"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory(null);
              }}
            >
              View All &rarr;
            </button>
          </div>

          {visibleCategories.length === 0 ? (
            <p className="empty-categories">
              No categories match &ldquo;{searchQuery}&rdquo;.{' '}
              <button
                type="button"
                className="text-link"
                onClick={() => setSearchQuery('')}
              >
                Reset search
              </button>
            </p>
          ) : (
            <div className="categories-grid">
              {visibleCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`category-card${selectedCategory === cat.id ? ' selected' : ''}`}
                  onClick={() =>
                    setSelectedCategory((prev) => (prev === cat.id ? null : cat.id))
                  }
                >
                  <div className="category-thumb">
                    <img src={cat.icon} alt={cat.label} className="category-img" />
                  </div>
                  <span className="category-label">{cat.label}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
