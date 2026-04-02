import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiTarget, FiHeart, FiAward, FiDollarSign, FiTrendingUp, FiCalendar, FiArrowRight, FiClock } from 'react-icons/fi';
import { formatDate, getScoreColor, getScoreLabel } from '../utils/formatters';
import { formatCurrency } from '../utils/prizeCalculator';

// Demo data
const DEMO_SCORES = [
  { id: 1, score: 38, played_date: '2026-03-28', created_at: '2026-03-28' },
  { id: 2, score: 32, played_date: '2026-03-21', created_at: '2026-03-21' },
  { id: 3, score: 41, played_date: '2026-03-14', created_at: '2026-03-14' },
  { id: 4, score: 27, played_date: '2026-03-07', created_at: '2026-03-07' },
  { id: 5, score: 35, played_date: '2026-02-28', created_at: '2026-02-28' },
];

const DEMO_SUBSCRIPTION = {
  plan_type: 'monthly',
  status: 'active',
  current_period_end: '2026-04-28',
  monthly_amount: 999,
};

export default function Dashboard() {
  const { profile } = useAuth();
  const [scores] = useState(DEMO_SCORES);
  const [subscription] = useState(DEMO_SUBSCRIPTION);

  const avgScore = scores.length > 0
    ? Math.round(scores.reduce((sum, s) => sum + s.score, 0) / scores.length)
    : 0;

  return (
    <div className="dashboard-page" id="user-dashboard">
      <div className="page-header">
        <h1 className="page-title">Welcome back, {profile?.full_name?.split(' ')[0] || 'Golfer'} 👋</h1>
        <p className="page-description">Track your scores, view draws, and manage your subscription.</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid mb-8">
        <div className="stat-card" style={{ '--stat-accent': 'var(--gradient-primary)' }}>
          <div className="stat-icon" style={{ background: 'rgba(108,99,255,0.15)', color: 'var(--color-primary-light)' }}>
            <FiTrendingUp />
          </div>
          <div className="stat-value" style={{ color: 'var(--color-primary-light)' }}>{avgScore}</div>
          <div className="stat-label">Average Score</div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': 'linear-gradient(135deg, #00D9A6, #00B88A)' }}>
          <div className="stat-icon" style={{ background: 'rgba(0,217,166,0.15)', color: 'var(--color-secondary)' }}>
            <FiHeart />
          </div>
          <div className="stat-value" style={{ color: 'var(--color-secondary)' }}>{profile?.charity_percentage || 10}%</div>
          <div className="stat-label">Charity Contribution</div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': 'var(--gradient-gold)' }}>
          <div className="stat-icon" style={{ background: 'rgba(255,217,61,0.15)', color: 'var(--color-gold)' }}>
            <FiAward />
          </div>
          <div className="stat-value" style={{ color: 'var(--color-gold)' }}>3</div>
          <div className="stat-label">Draws Entered</div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': 'linear-gradient(135deg, #FF6B6B, #E05555)' }}>
          <div className="stat-icon" style={{ background: 'rgba(255,107,107,0.15)', color: 'var(--color-accent)' }}>
            <FiDollarSign />
          </div>
          <div className="stat-value" style={{ color: 'var(--color-accent)' }}>£49.50</div>
          <div className="stat-label">Total Won</div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Subscription Status */}
        <div className="glass-card no-hover" id="subscription-status-card">
          <div className="card-header flex justify-between items-center mb-4">
            <h3 className="card-title">Subscription Status</h3>
            <span className={`badge badge-${subscription.status === 'active' ? 'success' : 'warning'}`}>
              {subscription.status === 'active' ? 'Active' : 'Inactive'}
            </span>
          </div>
          <div className="sub-details">
            <div className="sub-detail-row">
              <span className="text-muted">Plan</span>
              <span className="font-semibold" style={{ textTransform: 'capitalize' }}>{subscription.plan_type}</span>
            </div>
            <div className="sub-detail-row">
              <span className="text-muted">Amount</span>
              <span className="font-semibold">{formatCurrency(subscription.monthly_amount)}/mo</span>
            </div>
            <div className="sub-detail-row">
              <span className="text-muted">Renewal</span>
              <span className="font-semibold">{formatDate(subscription.current_period_end)}</span>
            </div>
          </div>
          <Link to="/subscribe" className="btn btn-outline btn-sm mt-4" style={{ width: '100%' }}>Manage Subscription</Link>
        </div>

        {/* Recent Scores */}
        <div className="glass-card no-hover" id="recent-scores-card">
          <div className="card-header flex justify-between items-center mb-4">
            <h3 className="card-title">Latest Scores</h3>
            <Link to="/scores" className="btn btn-secondary btn-sm">View All <FiArrowRight /></Link>
          </div>
          <div className="scores-list">
            {scores.slice(0, 5).map((s, i) => (
              <div key={s.id} className="score-row" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="score-ball" style={{ background: getScoreColor(s.score), color: s.score >= 28 ? '#0A0A14' : '#fff' }}>
                  {s.score}
                </div>
                <div className="score-info">
                  <span className="score-label-text">{getScoreLabel(s.score)}</span>
                  <span className="score-date text-xs text-muted">{formatDate(s.played_date)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Next Draw */}
        <div className="glass-card no-hover" id="next-draw-card">
          <div className="card-header mb-4">
            <h3 className="card-title">Next Draw</h3>
          </div>
          <div className="next-draw-info text-center">
            <div className="draw-countdown">
              <FiClock style={{ fontSize: '2rem', color: 'var(--color-gold)', marginBottom: 'var(--space-2)' }} />
              <p className="text-2xl font-bold" style={{ color: 'var(--color-gold)' }}>April 2026</p>
              <p className="text-sm text-muted mt-1">Draw date: 30 Apr 2026</p>
            </div>
            <div className="draw-entry-numbers mt-6">
              <p className="text-xs text-muted uppercase tracking-wide mb-2">Your Entry Numbers</p>
              <div className="flex justify-center gap-2">
                {scores.slice(0, 5).map((s, i) => (
                  <div key={i} className="number-ball">{s.score}</div>
                ))}
              </div>
            </div>
            <p className="text-xs text-muted mt-4">Based on your 5 most recent Stableford scores</p>
          </div>
        </div>

        {/* Charity Info */}
        <div className="glass-card no-hover" id="charity-info-card">
          <div className="card-header mb-4">
            <h3 className="card-title">Your Charity</h3>
          </div>
          <div className="charity-dashboard-info">
            <div className="charity-name-row flex items-center gap-3 mb-4">
              <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-lg)', background: 'rgba(0,217,166,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-secondary)', fontSize: 'var(--font-size-xl)' }}>
                <FiHeart />
              </div>
              <div>
                <p className="font-bold">Golf for Youth</p>
                <p className="text-xs text-muted">Contributing {profile?.charity_percentage || 10}% of subscription</p>
              </div>
            </div>
            <div className="sub-detail-row">
              <span className="text-muted">Total Contributed</span>
              <span className="font-bold text-success">£24.75</span>
            </div>
            <div className="sub-detail-row">
              <span className="text-muted">This Month</span>
              <span className="font-bold text-success">£1.00</span>
            </div>
            <Link to="/charities" className="btn btn-outline btn-sm mt-4" style={{ width: '100%' }}>Change Charity</Link>
          </div>
        </div>

        {/* Winnings Overview */}
        <div className="glass-card no-hover" id="winnings-card" style={{ gridColumn: '1 / -1' }}>
          <div className="card-header flex justify-between items-center mb-4">
            <h3 className="card-title">Winnings Overview</h3>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Draw</th>
                  <th>Match</th>
                  <th>Prize</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>March 2026</td>
                  <td><span className="badge badge-primary">3-Number Match</span></td>
                  <td className="font-bold">£24.50</td>
                  <td><span className="badge badge-success">Paid</span></td>
                </tr>
                <tr>
                  <td>February 2026</td>
                  <td><span className="badge badge-primary">3-Number Match</span></td>
                  <td className="font-bold">£25.00</td>
                  <td><span className="badge badge-warning">Pending</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <style>{`
        .dashboard-page { animation: fadeIn 0.4s ease; }
        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-6);
        }
        .card-title {
          font-size: var(--font-size-lg);
          font-weight: 700;
        }
        .sub-details {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }
        .sub-detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-2) 0;
          border-bottom: 1px solid var(--color-border);
          font-size: var(--font-size-sm);
        }
        .sub-detail-row:last-child { border-bottom: none; }
        .scores-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }
        .score-row {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-2) 0;
          animation: fadeInUp 0.3s ease forwards;
        }
        .score-ball {
          width: 42px;
          height: 42px;
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: var(--font-size-sm);
          flex-shrink: 0;
        }
        .score-info {
          display: flex;
          flex-direction: column;
        }
        .score-label-text {
          font-size: var(--font-size-sm);
          font-weight: 600;
        }
        .draw-countdown {
          padding: var(--space-6);
          background: rgba(255, 217, 61, 0.05);
          border: 1px solid rgba(255, 217, 61, 0.15);
          border-radius: var(--radius-lg);
        }
        @media (max-width: 768px) {
          .dashboard-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
