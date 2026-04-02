import { FiUsers, FiDollarSign, FiHeart, FiAward, FiTrendingUp, FiBarChart2, FiTarget, FiShuffle } from 'react-icons/fi';
import { formatCurrency } from '../../utils/prizeCalculator';

export default function AdminDashboard() {
  return (
    <div className="admin-dashboard" id="admin-dashboard">
      <div className="page-header">
        <h1 className="page-title">Admin Overview</h1>
        <p className="page-description">Platform statistics and management at a glance.</p>
      </div>

      {/* Key Metrics */}
      <div className="stats-grid mb-8">
        <div className="stat-card" style={{ '--stat-accent': 'var(--gradient-primary)' }}>
          <div className="stat-icon" style={{ background: 'rgba(108,99,255,0.15)', color: 'var(--color-primary-light)' }}>
            <FiUsers />
          </div>
          <div className="stat-value" style={{ color: 'var(--color-primary-light)' }}>2,847</div>
          <div className="stat-label">Total Users</div>
          <p className="text-xs text-success mt-1">↑ 12% this month</p>
        </div>

        <div className="stat-card" style={{ '--stat-accent': 'linear-gradient(135deg, #00D9A6, #00B88A)' }}>
          <div className="stat-icon" style={{ background: 'rgba(0,217,166,0.15)', color: 'var(--color-secondary)' }}>
            <FiDollarSign />
          </div>
          <div className="stat-value" style={{ color: 'var(--color-secondary)' }}>£28,410</div>
          <div className="stat-label">Monthly Revenue</div>
          <p className="text-xs text-success mt-1">↑ 8% vs last month</p>
        </div>

        <div className="stat-card" style={{ '--stat-accent': 'var(--gradient-gold)' }}>
          <div className="stat-icon" style={{ background: 'rgba(255,217,61,0.15)', color: 'var(--color-gold)' }}>
            <FiAward />
          </div>
          <div className="stat-value" style={{ color: 'var(--color-gold)' }}>{formatCurrency(295000)}</div>
          <div className="stat-label">Prize Pool (Apr)</div>
        </div>

        <div className="stat-card" style={{ '--stat-accent': 'linear-gradient(135deg, #FF6B6B, #E05555)' }}>
          <div className="stat-icon" style={{ background: 'rgba(255,107,107,0.15)', color: 'var(--color-accent)' }}>
            <FiHeart />
          </div>
          <div className="stat-value" style={{ color: 'var(--color-accent)' }}>£89,420</div>
          <div className="stat-label">Total Charity Donations</div>
        </div>
      </div>

      <div className="admin-grid">
        {/* Recent Activity */}
        <div className="glass-card no-hover">
          <h3 className="card-title mb-4">Recent Activity</h3>
          <div className="activity-list">
            {[
              { text: 'New user registered: Emma R.', time: '2 min ago', icon: <FiUsers />, color: 'var(--color-primary-light)' },
              { text: 'Score submitted by James W.', time: '15 min ago', icon: <FiTarget />, color: 'var(--color-secondary)' },
              { text: 'Winner verification pending', time: '1 hour ago', icon: <FiAward />, color: 'var(--color-gold)' },
              { text: 'Monthly subscription: David P.', time: '2 hours ago', icon: <FiDollarSign />, color: 'var(--color-secondary)' },
              { text: 'Charity updated: Golf for Youth', time: '3 hours ago', icon: <FiHeart />, color: 'var(--color-accent)' },
            ].map((activity, i) => (
              <div key={i} className="activity-item">
                <div className="activity-icon" style={{ color: activity.color, background: `${activity.color}15` }}>
                  {activity.icon}
                </div>
                <div className="activity-content">
                  <p className="text-sm">{activity.text}</p>
                  <p className="text-xs text-muted">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="glass-card no-hover">
          <h3 className="card-title mb-4">Quick Actions</h3>
          <div className="quick-actions">
            <a href="/admin/draws" className="quick-action-card">
              <FiShuffle style={{ fontSize: '1.5rem', color: 'var(--color-primary-light)' }} />
              <span>Run Draw</span>
            </a>
            <a href="/admin/users" className="quick-action-card">
              <FiUsers style={{ fontSize: '1.5rem', color: 'var(--color-secondary)' }} />
              <span>Manage Users</span>
            </a>
            <a href="/admin/charities" className="quick-action-card">
              <FiHeart style={{ fontSize: '1.5rem', color: 'var(--color-accent)' }} />
              <span>Add Charity</span>
            </a>
            <a href="/admin/winners" className="quick-action-card">
              <FiAward style={{ fontSize: '1.5rem', color: 'var(--color-gold)' }} />
              <span>Verify Winners</span>
            </a>
            <a href="/admin/reports" className="quick-action-card">
              <FiBarChart2 style={{ fontSize: '1.5rem', color: 'var(--color-primary-light)' }} />
              <span>View Reports</span>
            </a>
            <a href="/admin/draws" className="quick-action-card">
              <FiTrendingUp style={{ fontSize: '1.5rem', color: 'var(--color-secondary)' }} />
              <span>Simulate Draw</span>
            </a>
          </div>
        </div>

        {/* Draw Statistics */}
        <div className="glass-card no-hover" style={{ gridColumn: '1 / -1' }}>
          <h3 className="card-title mb-4">Draw Statistics</h3>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Entries</th>
                  <th>Pool Size</th>
                  <th>5-Match Winners</th>
                  <th>4-Match Winners</th>
                  <th>3-Match Winners</th>
                  <th>Type</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="font-semibold">April 2026</td>
                  <td>312</td>
                  <td className="font-bold">{formatCurrency(295000)}</td>
                  <td>—</td><td>—</td><td>—</td>
                  <td><span className="badge badge-primary">pending</span></td>
                  <td><span className="badge badge-warning">Upcoming</span></td>
                </tr>
                <tr>
                  <td className="font-semibold">March 2026</td>
                  <td>298</td>
                  <td className="font-bold">{formatCurrency(285000)}</td>
                  <td>0</td><td>1</td><td>2</td>
                  <td><span className="badge badge-primary">random</span></td>
                  <td><span className="badge badge-success">Published</span></td>
                </tr>
                <tr>
                  <td className="font-semibold">February 2026</td>
                  <td>281</td>
                  <td className="font-bold">{formatCurrency(267500)}</td>
                  <td>1</td><td>1</td><td>1</td>
                  <td><span className="badge badge-primary">algorithmic</span></td>
                  <td><span className="badge badge-success">Published</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <style>{`
        .admin-dashboard { animation: fadeIn 0.4s ease; }
        .card-title { font-size: var(--font-size-lg); font-weight: 700; }
        .admin-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-6);
        }
        .activity-list { display: flex; flex-direction: column; gap: var(--space-3); }
        .activity-item {
          display: flex;
          align-items: flex-start;
          gap: var(--space-3);
          padding: var(--space-3) 0;
          border-bottom: 1px solid var(--color-border);
        }
        .activity-item:last-child { border-bottom: none; }
        .activity-icon {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .quick-actions {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-3);
        }
        .quick-action-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-4);
          background: rgba(255,255,255,0.03);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          text-decoration: none;
          color: var(--color-text-secondary);
          font-size: var(--font-size-xs);
          font-weight: 500;
          transition: all var(--transition-fast);
        }
        .quick-action-card:hover {
          background: rgba(255,255,255,0.06);
          border-color: var(--color-border-light);
          transform: translateY(-2px);
          color: var(--color-text);
        }
        @media (max-width: 768px) {
          .admin-grid { grid-template-columns: 1fr; }
          .quick-actions { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </div>
  );
}
