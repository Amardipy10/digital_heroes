import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiFilter, FiHeart, FiExternalLink, FiDollarSign } from 'react-icons/fi';

const DEMO_CHARITIES = [
  { id: 'charity-001', name: 'Golf for Youth', description: 'Introducing underprivileged children to golf through free coaching, equipment donations, and mentorship programs across the UK.', category: 'Youth', is_featured: true, total_received: 1245000, website_url: '#', upcoming_events: 'Youth Golf Day — 15 May 2026' },
  { id: 'charity-002', name: 'Green Earth Foundation', description: 'Preserving and protecting golf course ecosystems and surrounding natural habitats through sustainable land management.', category: 'Environment', is_featured: false, total_received: 890000, website_url: '#', upcoming_events: 'Tree Planting Event — 22 Apr 2026' },
  { id: 'charity-003', name: 'Veterans on the Green', description: 'Providing therapeutic golf experiences for military veterans recovering from PTSD and physical injuries.', category: 'Veterans', is_featured: true, total_received: 1520000, website_url: '#', upcoming_events: 'Veterans Golf Tournament — 8 Jun 2026' },
  { id: 'charity-004', name: 'Community Golf Trust', description: 'Building accessible golf facilities in underserved communities, making golf available to everyone regardless of background.', category: 'Community', is_featured: false, total_received: 675000, website_url: '#', upcoming_events: 'Community Open Day — 1 May 2026' },
  { id: 'charity-005', name: 'Swing for Hope', description: 'Using golf as therapy for individuals dealing with mental health challenges. Peer-supported group sessions on the green.', category: 'Mental Health', is_featured: true, total_received: 950000, website_url: '#', upcoming_events: 'Charity Gala — 20 May 2026' },
  { id: 'charity-006', name: 'Fairway Future', description: 'Scholarships for talented young golfers from disadvantaged backgrounds to pursue professional training and education.', category: 'Education', is_featured: false, total_received: 430000, website_url: '#', upcoming_events: 'Scholarship Applications Open — Apr 2026' },
];

const CATEGORIES = ['All', 'Youth', 'Environment', 'Veterans', 'Community', 'Mental Health', 'Education'];

export default function Charities() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [viewCharity, setViewCharity] = useState(null);

  const filtered = DEMO_CHARITIES.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === 'All' || c.category === category;
    return matchSearch && matchCategory;
  });

  const featured = DEMO_CHARITIES.filter(c => c.is_featured);

  return (
    <div className="charities-page" id="charities-page">
      <div className="page-header">
        <h1 className="page-title">Charity Directory</h1>
        <p className="page-description">Every subscription makes a real impact. Explore and choose the charity you want to support.</p>
      </div>

      {/* Featured Charities */}
      <div className="featured-section mb-8">
        <h2 className="text-xl font-bold mb-4">⭐ Featured Charities</h2>
        <div className="featured-scroll">
          {featured.map(c => (
            <div key={c.id} className="featured-card glass-card" onClick={() => setViewCharity(c)}>
              <div className="featured-icon">
                <FiHeart />
              </div>
              <h3 className="font-bold">{c.name}</h3>
              <p className="text-xs text-muted mt-1">{c.category}</p>
              <p className="text-sm font-bold mt-2" style={{ color: 'var(--color-secondary)' }}>
                £{(c.total_received / 100).toLocaleString()} raised
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Search & Filter */}
      <div className="search-filter-row mb-6">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input
            type="text"
            className="form-input"
            placeholder="Search charities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            id="charity-search"
            style={{ paddingLeft: '40px' }}
          />
        </div>
        <div className="filter-tabs">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`tab ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Charity Grid */}
      <div className="charity-grid">
        {filtered.map((c, i) => (
          <div 
            key={c.id} 
            className="charity-card glass-card animate-fadeInUp" 
            style={{ animationDelay: `${i * 0.1}s` }}
            onClick={() => setViewCharity(c)}
            id={`charity-card-${c.id}`}
          >
            <div className="charity-card-icon">
              <FiHeart />
            </div>
            {c.is_featured && <span className="badge badge-gold charity-featured-badge">Featured</span>}
            <h3 className="charity-card-name">{c.name}</h3>
            <span className="badge badge-primary mt-1">{c.category}</span>
            <p className="charity-card-desc">{c.description}</p>
            <div className="charity-card-footer">
              <div className="charity-amount">
                <FiDollarSign />
                <span className="font-bold text-success">£{(c.total_received / 100).toLocaleString()}</span>
                <span className="text-xs text-muted">raised</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3 className="empty-title">No charities found</h3>
          <p className="empty-text">Try adjusting your search or filter.</p>
        </div>
      )}

      {/* Charity Detail Modal */}
      {viewCharity && (
        <div className="modal-overlay" onClick={() => setViewCharity(null)}>
          <div className="modal-content" style={{ maxWidth: '560px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{viewCharity.name}</h3>
              <button className="btn btn-icon btn-secondary" onClick={() => setViewCharity(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="flex gap-2 mb-4">
                <span className="badge badge-primary">{viewCharity.category}</span>
                {viewCharity.is_featured && <span className="badge badge-gold">Featured</span>}
              </div>
              <p className="text-secondary mb-4" style={{ lineHeight: 1.7 }}>{viewCharity.description}</p>
              
              <div className="glass-card no-hover mb-4" style={{ padding: 'var(--space-4)' }}>
                <div className="flex justify-between items-center">
                  <span className="text-muted text-sm">Total Received</span>
                  <span className="font-bold text-lg text-success">£{(viewCharity.total_received / 100).toLocaleString()}</span>
                </div>
              </div>

              {viewCharity.upcoming_events && (
                <div className="glass-card no-hover mb-4" style={{ padding: 'var(--space-4)', borderColor: 'rgba(255,217,61,0.2)', background: 'rgba(255,217,61,0.03)' }}>
                  <p className="text-xs text-muted uppercase tracking-wide mb-1">Upcoming Event</p>
                  <p className="font-semibold text-sm">{viewCharity.upcoming_events}</p>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setViewCharity(null)}>Close</button>
              <button className="btn btn-primary">Select This Charity</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .charities-page { animation: fadeIn 0.4s ease; }
        .featured-scroll {
          display: flex;
          gap: var(--space-4);
          overflow-x: auto;
          padding-bottom: var(--space-2);
          -webkit-overflow-scrolling: touch;
        }
        .featured-card {
          min-width: 220px;
          cursor: pointer;
          text-align: center;
          padding: var(--space-6) var(--space-4);
        }
        .featured-icon {
          width: 56px;
          height: 56px;
          border-radius: var(--radius-full);
          background: rgba(0,217,166,0.1);
          border: 1px solid rgba(0,217,166,0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto var(--space-3);
          font-size: var(--font-size-xl);
          color: var(--color-secondary);
        }
        .search-filter-row {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .search-box {
          position: relative;
        }
        .search-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-text-muted);
        }
        .filter-tabs {
          display: flex;
          gap: var(--space-1);
          flex-wrap: wrap;
        }
        .charity-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: var(--space-6);
        }
        .charity-card {
          cursor: pointer;
          position: relative;
        }
        .charity-card-icon {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-lg);
          background: rgba(0,217,166,0.1);
          border: 1px solid rgba(0,217,166,0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: var(--font-size-xl);
          color: var(--color-secondary);
          margin-bottom: var(--space-3);
        }
        .charity-featured-badge {
          position: absolute;
          top: var(--space-4);
          right: var(--space-4);
        }
        .charity-card-name {
          font-size: var(--font-size-lg);
          font-weight: 700;
        }
        .charity-card-desc {
          font-size: var(--font-size-sm);
          color: var(--color-text-muted);
          margin: var(--space-3) 0;
          line-height: 1.6;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .charity-card-footer {
          padding-top: var(--space-3);
          border-top: 1px solid var(--color-border);
        }
        .charity-amount {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--font-size-sm);
        }
      `}</style>
    </div>
  );
}
