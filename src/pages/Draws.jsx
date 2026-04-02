import { useState } from 'react';
import { FiCalendar, FiAward, FiUsers, FiDollarSign } from 'react-icons/fi';
import { formatCurrency } from '../utils/prizeCalculator';

const DEMO_DRAWS = [
  {
    id: 'draw-003',
    month: 3, year: 2026,
    status: 'published',
    draw_type: 'random',
    winning_numbers: [12, 27, 33, 38, 41],
    total_pool: 285000,
    five_match_pool: 114000,
    four_match_pool: 99750,
    three_match_pool: 71250,
    published_at: '2026-03-30',
    user_entry: [38, 32, 41, 27, 35],
    user_matched: [27, 38, 41],
    user_match_count: 3,
    user_prize: 2375,
  },
  {
    id: 'draw-002',
    month: 2, year: 2026,
    status: 'published',
    draw_type: 'algorithmic',
    winning_numbers: [8, 15, 22, 35, 44],
    total_pool: 267500,
    five_match_pool: 107000,
    four_match_pool: 93625,
    three_match_pool: 66875,
    published_at: '2026-02-28',
    user_entry: [30, 35, 28, 42, 19],
    user_matched: [35],
    user_match_count: 1,
    user_prize: 0,
  },
  {
    id: 'draw-001',
    month: 1, year: 2026,
    status: 'published',
    draw_type: 'random',
    winning_numbers: [3, 17, 29, 36, 42],
    total_pool: 245000,
    five_match_pool: 98000,
    four_match_pool: 85750,
    three_match_pool: 61250,
    published_at: '2026-01-31',
    user_entry: [29, 36, 42, 33, 17],
    user_matched: [17, 29, 36, 42],
    user_match_count: 4,
    user_prize: 28583,
  },
];

const MONTHS = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function Draws() {
  const [selectedDraw, setSelectedDraw] = useState(DEMO_DRAWS[0]);

  return (
    <div className="draws-page" id="draws-page">
      <div className="page-header">
        <h1 className="page-title">Monthly Draws</h1>
        <p className="page-description">View past draw results and check your matches.</p>
      </div>

      {/* Upcoming Draw Banner */}
      <div className="glass-card no-hover upcoming-draw-banner mb-8">
        <div className="upcoming-inner">
          <div>
            <span className="badge badge-gold mb-2">UPCOMING</span>
            <h2 className="text-2xl font-bold">April 2026 Draw</h2>
            <p className="text-muted mt-1">Draw date: 30 April 2026</p>
          </div>
          <div className="upcoming-stats">
            <div className="upcoming-stat">
              <FiUsers />
              <div>
                <span className="font-bold">312</span>
                <span className="text-xs text-muted"> entries</span>
              </div>
            </div>
            <div className="upcoming-stat">
              <FiDollarSign />
              <div>
                <span className="font-bold">{formatCurrency(295000)}</span>
                <span className="text-xs text-muted"> est. pool</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Draw Results */}
      <div className="draws-list">
        {DEMO_DRAWS.map((draw, idx) => (
          <div 
            key={draw.id} 
            className={`draw-result-card glass-card ${selectedDraw?.id === draw.id ? 'selected' : ''}`}
            onClick={() => setSelectedDraw(draw)}
            id={`draw-card-${draw.id}`}
          >
            <div className="draw-header">
              <div>
                <h3 className="text-xl font-bold">{MONTHS[draw.month]} {draw.year}</h3>
                <p className="text-xs text-muted flex items-center gap-1 mt-1">
                  <FiCalendar /> Published: {draw.published_at}
                  <span className="badge badge-primary" style={{ marginLeft: 'var(--space-2)' }}>{draw.draw_type}</span>
                </p>
              </div>
              <div className="draw-pool text-right">
                <span className="text-xs text-muted uppercase">Total Pool</span>
                <p className="font-bold text-lg" style={{ color: 'var(--color-gold)' }}>{formatCurrency(draw.total_pool)}</p>
              </div>
            </div>

            {/* Winning Numbers */}
            <div className="winning-numbers-section mt-4">
              <p className="text-xs text-muted uppercase tracking-wide mb-2">Winning Numbers</p>
              <div className="flex gap-2 flex-wrap">
                {draw.winning_numbers.map((num, i) => (
                  <div key={i} className="number-ball">{num}</div>
                ))}
              </div>
            </div>

            {/* User's Entry & Match */}
            <div className="user-match-section mt-4">
              <p className="text-xs text-muted uppercase tracking-wide mb-2">Your Entry</p>
              <div className="flex gap-2 flex-wrap">
                {draw.user_entry.map((num, i) => {
                  const isMatched = draw.user_matched.includes(num);
                  return (
                    <div key={i} className={`number-ball ${isMatched ? 'matched' : 'unmatched'}`}>
                      {num}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Match Result */}
            <div className="match-result mt-4">
              {draw.user_match_count >= 3 ? (
                <div className="win-banner">
                  <FiAward style={{ color: 'var(--color-gold)' }} />
                  <span className="font-bold" style={{ color: 'var(--color-gold)' }}>
                    {draw.user_match_count}-Number Match — Won {formatCurrency(draw.user_prize)}!
                  </span>
                </div>
              ) : (
                <p className="text-sm text-muted">
                  {draw.user_match_count} number{draw.user_match_count !== 1 ? 's' : ''} matched — No prize this round
                </p>
              )}
            </div>

            {/* Pool Breakdown */}
            <div className="pool-breakdown mt-4">
              <div className="pool-tier">
                <span className="text-xs">5-Match (40%)</span>
                <span className="text-xs font-bold">{formatCurrency(draw.five_match_pool)}</span>
              </div>
              <div className="pool-tier">
                <span className="text-xs">4-Match (35%)</span>
                <span className="text-xs font-bold">{formatCurrency(draw.four_match_pool)}</span>
              </div>
              <div className="pool-tier">
                <span className="text-xs">3-Match (25%)</span>
                <span className="text-xs font-bold">{formatCurrency(draw.three_match_pool)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .draws-page { animation: fadeIn 0.4s ease; }
        .upcoming-draw-banner {
          background: linear-gradient(135deg, rgba(255,217,61,0.08), rgba(108,99,255,0.05));
          border-color: rgba(255,217,61,0.2);
        }
        .upcoming-inner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: var(--space-4);
        }
        .upcoming-stats {
          display: flex;
          gap: var(--space-6);
        }
        .upcoming-stat {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          color: var(--color-text-secondary);
        }
        .draws-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
        }
        .draw-result-card {
          cursor: pointer;
        }
        .draw-result-card.selected {
          border-color: var(--color-primary);
          box-shadow: var(--shadow-glow-primary);
        }
        .draw-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }
        .win-banner {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-3) var(--space-4);
          background: rgba(255,217,61,0.08);
          border: 1px solid rgba(255,217,61,0.2);
          border-radius: var(--radius-md);
        }
        .pool-breakdown {
          display: flex;
          gap: var(--space-4);
          padding-top: var(--space-3);
          border-top: 1px solid var(--color-border);
        }
        .pool-tier {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
          color: var(--color-text-muted);
        }
        @media (max-width: 768px) {
          .draw-header { flex-direction: column; gap: var(--space-2); }
          .draw-pool { text-align: left; }
          .pool-breakdown { flex-direction: column; }
        }
      `}</style>
    </div>
  );
}
