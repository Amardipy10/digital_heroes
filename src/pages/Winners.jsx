import { FiAward, FiCalendar, FiTrendingUp } from 'react-icons/fi';
import { formatCurrency } from '../utils/prizeCalculator';

const DEMO_WINNERS = [
  { id: 1, name: 'James W.', month: 'March 2026', matchType: '4-Number Match', prize: 28583, verified: true },
  { id: 2, name: 'Sarah K.', month: 'March 2026', matchType: '3-Number Match', prize: 2375, verified: true },
  { id: 3, name: 'Michael T.', month: 'March 2026', matchType: '3-Number Match', prize: 2375, verified: true },
  { id: 4, name: 'Emma R.', month: 'February 2026', matchType: '5-Number Match', prize: 107000, verified: true },
  { id: 5, name: 'David P.', month: 'February 2026', matchType: '4-Number Match', prize: 31208, verified: true },
  { id: 6, name: 'Lucy H.', month: 'February 2026', matchType: '3-Number Match', prize: 3350, verified: true },
  { id: 7, name: 'Tom B.', month: 'January 2026', matchType: '4-Number Match', prize: 28583, verified: true },
  { id: 8, name: 'Anna M.', month: 'January 2026', matchType: '3-Number Match', prize: 2041, verified: true },
];

export default function Winners() {
  return (
    <div className="winners-page" id="winners-page">
      <div className="container" style={{ paddingTop: 'calc(var(--navbar-height) + var(--space-8))', paddingBottom: 'var(--space-16)' }}>
        <div className="text-center mb-8">
          <span className="badge badge-gold mb-4" style={{ display: 'inline-flex' }}>🏆 WINNERS</span>
          <h1 className="page-title" style={{ fontSize: 'var(--font-size-4xl)' }}>Winners Showcase</h1>
          <p className="page-description" style={{ margin: '0 auto', maxWidth: '560px' }}>
            Real people. Real prizes. Every month, our members win from the community prize pool.
          </p>
        </div>

        {/* Jackpot Winner Highlight */}
        <div className="jackpot-highlight glass-card no-hover mb-8 animate-fadeInUp">
          <div className="jackpot-badge">
            <FiAward style={{ fontSize: '2rem' }} />
          </div>
          <div>
            <p className="text-xs text-muted uppercase tracking-wide">Latest Jackpot Winner</p>
            <h2 className="text-2xl font-bold mt-1">Emma R.</h2>
            <p className="text-muted text-sm">February 2026 — 5-Number Match</p>
          </div>
          <div className="jackpot-amount">
            <span className="text-3xl font-bold" style={{ color: 'var(--color-gold)' }}>{formatCurrency(107000)}</span>
          </div>
        </div>

        {/* Winners List */}
        <div className="table-wrapper glass-card no-hover" style={{ padding: 0 }}>
          <table className="data-table" id="winners-table">
            <thead>
              <tr>
                <th>Winner</th>
                <th>Draw</th>
                <th>Match Type</th>
                <th>Prize</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_WINNERS.map((w, i) => (
                <tr key={w.id} className="animate-fadeInUp" style={{ animationDelay: `${i * 0.05}s` }}>
                  <td className="font-semibold">{w.name}</td>
                  <td className="text-muted flex items-center gap-1"><FiCalendar /> {w.month}</td>
                  <td>
                    <span className={`badge ${w.matchType.includes('5') ? 'badge-gold' : w.matchType.includes('4') ? 'badge-primary' : 'badge-success'}`}>
                      {w.matchType}
                    </span>
                  </td>
                  <td className="font-bold" style={{ color: 'var(--color-gold)' }}>{formatCurrency(w.prize)}</td>
                  <td>
                    <span className="badge badge-success">Verified & Paid</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Total Stats */}
        <div className="stats-grid mt-8">
          <div className="stat-card" style={{ '--stat-accent': 'var(--gradient-gold)' }}>
            <div className="stat-value" style={{ color: 'var(--color-gold)' }}>{formatCurrency(385000)}</div>
            <div className="stat-label">Total Prizes Awarded</div>
          </div>
          <div className="stat-card" style={{ '--stat-accent': 'var(--gradient-primary)' }}>
            <div className="stat-value" style={{ color: 'var(--color-primary-light)' }}>42</div>
            <div className="stat-label">Total Winners</div>
          </div>
          <div className="stat-card" style={{ '--stat-accent': 'linear-gradient(135deg, #00D9A6, #00B88A)' }}>
            <div className="stat-value" style={{ color: 'var(--color-secondary)' }}>1</div>
            <div className="stat-label">Jackpot Winners</div>
          </div>
        </div>
      </div>

      <style>{`
        .winners-page { min-height: 100vh; }
        .jackpot-highlight {
          display: flex;
          align-items: center;
          gap: var(--space-6);
          background: linear-gradient(135deg, rgba(255,217,61,0.08), rgba(108,99,255,0.05));
          border-color: rgba(255,217,61,0.25);
          padding: var(--space-8);
        }
        .jackpot-badge {
          width: 72px;
          height: 72px;
          border-radius: var(--radius-full);
          background: rgba(255,217,61,0.15);
          border: 2px solid rgba(255,217,61,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--color-gold);
          flex-shrink: 0;
          animation: glow 3s ease-in-out infinite;
          --shadow-glow: var(--shadow-glow-gold);
        }
        .jackpot-amount {
          margin-left: auto;
        }
        @media (max-width: 768px) {
          .jackpot-highlight { flex-direction: column; text-align: center; }
          .jackpot-amount { margin-left: 0; }
        }
      `}</style>
    </div>
  );
}
