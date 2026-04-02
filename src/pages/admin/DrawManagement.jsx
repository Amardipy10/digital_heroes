import { useState } from 'react';
import { FiPlay, FiEye, FiSend, FiSettings, FiRefreshCw } from 'react-icons/fi';
import { generateRandomDraw, generateAlgorithmicDraw, calculateMatches } from '../../utils/drawEngine';
import { calculatePrizePool, calculatePrizesPerWinner, formatCurrency } from '../../utils/prizeCalculator';
import toast from 'react-hot-toast';

const DEMO_ENTRIES = [
  { user_id: 'u1', name: 'James Wilson', scores: [38, 32, 41, 27, 35] },
  { user_id: 'u2', name: 'Sarah Knight', scores: [22, 15, 33, 41, 29] },
  { user_id: 'u3', name: 'Michael Turner', scores: [12, 27, 38, 44, 19] },
  { user_id: 'u4', name: 'David Palmer', scores: [33, 18, 41, 27, 36] },
  { user_id: 'u5', name: 'Lucy Harris', scores: [27, 9, 35, 42, 15] },
  { user_id: 'u6', name: 'Tom Brown', scores: [41, 33, 12, 28, 38] },
];

export default function DrawManagement() {
  const [drawType, setDrawType] = useState('random');
  const [winningNumbers, setWinningNumbers] = useState(null);
  const [results, setResults] = useState(null);
  const [isSimulation, setIsSimulation] = useState(true);
  const [published, setPublished] = useState(false);

  const runDraw = (simulate = true) => {
    const numbers = drawType === 'random'
      ? generateRandomDraw()
      : generateAlgorithmicDraw(DEMO_ENTRIES.flatMap(e => e.scores));
    setWinningNumbers(numbers);
    setIsSimulation(simulate);

    // Calculate results
    const userResults = DEMO_ENTRIES.map(entry => {
      const { matchCount, matchedNumbers } = calculateMatches(entry.scores, numbers);
      return { ...entry, matchCount, matchedNumbers };
    }).sort((a, b) => b.matchCount - a.matchCount);

    // Prize pool calculation
    const mockSubs = Array(312).fill({ plan_type: 'monthly' });
    const pool = calculatePrizePool(mockSubs, 0);
    const winnersPerTier = {
      fiveMatch: userResults.filter(r => r.matchCount === 5).length,
      fourMatch: userResults.filter(r => r.matchCount === 4).length,
      threeMatch: userResults.filter(r => r.matchCount === 3).length,
    };
    const prizes = calculatePrizesPerWinner(pool, winnersPerTier);

    setResults({ userResults, pool, prizes, winnersPerTier });
    toast.success(simulate ? 'Simulation complete!' : 'Draw executed!');
    setPublished(false);
  };

  const publishResults = () => {
    setPublished(true);
    toast.success('Draw results published to all users!');
  };

  return (
    <div className="draw-mgmt" id="draw-management-page">
      <div className="page-header">
        <h1 className="page-title">Draw Management</h1>
        <p className="page-description">Configure, simulate, execute, and publish monthly draws.</p>
      </div>

      {/* Draw Configuration */}
      <div className="glass-card no-hover mb-6">
        <h3 className="card-title flex items-center gap-2 mb-4">
          <FiSettings /> Draw Configuration
        </h3>
        <div className="flex gap-4 flex-wrap items-end">
          <div className="form-group" style={{ marginBottom: 0, minWidth: '200px' }}>
            <label className="form-label">Draw Type</label>
            <select className="form-select" value={drawType} onChange={(e) => setDrawType(e.target.value)} id="draw-type-select">
              <option value="random">Random (Lottery-style)</option>
              <option value="algorithmic">Algorithmic (Weighted)</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Month</label>
            <input type="month" className="form-input" defaultValue="2026-04" id="draw-month" />
          </div>
          <div className="flex gap-2">
            <button className="btn btn-secondary" onClick={() => runDraw(true)} id="simulate-draw-btn">
              <FiEye /> Simulate
            </button>
            <button className="btn btn-primary" onClick={() => runDraw(false)} id="execute-draw-btn">
              <FiPlay /> Execute Draw
            </button>
          </div>
        </div>
        <p className="text-xs text-muted mt-3">
          <strong>Random:</strong> Pure lottery-style number generation. <strong>Algorithmic:</strong> Weighted by least frequent user scores.
        </p>
      </div>

      {/* Results */}
      {winningNumbers && (
        <>
          {/* Winning Numbers */}
          <div className="glass-card no-hover mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="card-title">
                {isSimulation ? '🔍 Simulation Results' : '🎯 Draw Results'}
              </h3>
              <div className="flex gap-2">
                {!isSimulation && !published && (
                  <button className="btn btn-gold" onClick={publishResults} id="publish-draw-btn">
                    <FiSend /> Publish Results
                  </button>
                )}
                {published && <span className="badge badge-success">Published ✓</span>}
                <button className="btn btn-secondary btn-sm" onClick={() => runDraw(isSimulation)}>
                  <FiRefreshCw /> Re-roll
                </button>
              </div>
            </div>

            {isSimulation && (
              <div className="text-sm" style={{ padding: 'var(--space-3) var(--space-4)', background: 'rgba(255,217,61,0.05)', border: '1px solid rgba(255,217,61,0.15)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-4)' }}>
                ⚠️ This is a <strong>simulation</strong>. No data has been saved. Execute the draw to finalize.
              </div>
            )}

            <div className="text-center mb-4">
              <p className="text-xs text-muted uppercase tracking-wide mb-3">Winning Numbers</p>
              <div className="flex justify-center gap-3">
                {winningNumbers.map((num, i) => (
                  <div key={i} className="number-ball number-ball-lg" style={{ animation: `ballReveal 0.5s ease ${i * 0.15}s both` }}>
                    {num}
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted mt-2">Draw type: {drawType}</p>
            </div>
          </div>

          {/* Pool Breakdown */}
          {results && (
            <div className="grid-3 mb-6">
              <div className="glass-card no-hover text-center">
                <p className="text-xs text-muted uppercase">5-Match Pool (40%)</p>
                <p className="text-2xl font-bold mt-1" style={{ color: 'var(--color-gold)' }}>{formatCurrency(results.pool.fiveMatchPool)}</p>
                <p className="text-sm text-muted">{results.winnersPerTier.fiveMatch} winner(s) — {results.winnersPerTier.fiveMatch > 0 ? formatCurrency(results.prizes.fiveMatchPrize) + ' each' : 'Jackpot rolls over!'}</p>
              </div>
              <div className="glass-card no-hover text-center">
                <p className="text-xs text-muted uppercase">4-Match Pool (35%)</p>
                <p className="text-2xl font-bold mt-1" style={{ color: 'var(--color-primary-light)' }}>{formatCurrency(results.pool.fourMatchPool)}</p>
                <p className="text-sm text-muted">{results.winnersPerTier.fourMatch} winner(s) {results.winnersPerTier.fourMatch > 0 ? '— ' + formatCurrency(results.prizes.fourMatchPrize) + ' each' : ''}</p>
              </div>
              <div className="glass-card no-hover text-center">
                <p className="text-xs text-muted uppercase">3-Match Pool (25%)</p>
                <p className="text-2xl font-bold mt-1" style={{ color: 'var(--color-secondary)' }}>{formatCurrency(results.pool.threeMatchPool)}</p>
                <p className="text-sm text-muted">{results.winnersPerTier.threeMatch} winner(s) {results.winnersPerTier.threeMatch > 0 ? '— ' + formatCurrency(results.prizes.threeMatchPrize) + ' each' : ''}</p>
              </div>
            </div>
          )}

          {/* User Results Table */}
          {results && (
            <div className="glass-card no-hover" style={{ padding: 0 }}>
              <div style={{ padding: 'var(--space-4) var(--space-6)' }}>
                <h3 className="card-title">Participant Results</h3>
              </div>
              <table className="data-table" id="draw-results-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Entry Numbers</th>
                    <th>Matched</th>
                    <th>Match Count</th>
                    <th>Prize</th>
                  </tr>
                </thead>
                <tbody>
                  {results.userResults.map(r => {
                    let prize = 0;
                    if (r.matchCount === 5) prize = results.prizes.fiveMatchPrize;
                    else if (r.matchCount === 4) prize = results.prizes.fourMatchPrize;
                    else if (r.matchCount === 3) prize = results.prizes.threeMatchPrize;
                    return (
                      <tr key={r.user_id}>
                        <td className="font-semibold">{r.name}</td>
                        <td>
                          <div className="flex gap-1">
                            {r.scores.map((s, i) => (
                              <span key={i} className={`number-ball ${r.matchedNumbers.includes(s) ? 'matched' : 'unmatched'}`} style={{ width: 32, height: 32, fontSize: '0.75rem' }}>
                                {s}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td>
                          <div className="flex gap-1">
                            {r.matchedNumbers.map((n, i) => (
                              <span key={i} className="number-ball matched" style={{ width: 28, height: 28, fontSize: '0.7rem' }}>{n}</span>
                            ))}
                            {r.matchedNumbers.length === 0 && <span className="text-muted text-sm">None</span>}
                          </div>
                        </td>
                        <td>
                          {r.matchCount >= 3 ? (
                            <span className={`badge ${r.matchCount === 5 ? 'badge-gold' : r.matchCount === 4 ? 'badge-primary' : 'badge-success'}`}>
                              {r.matchCount}-Match
                            </span>
                          ) : (
                            <span className="text-muted text-sm">{r.matchCount}</span>
                          )}
                        </td>
                        <td className={prize > 0 ? 'font-bold' : 'text-muted'} style={prize > 0 ? { color: 'var(--color-gold)' } : {}}>
                          {prize > 0 ? formatCurrency(prize) : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <style>{`
        .draw-mgmt { animation: fadeIn 0.4s ease; }
        .card-title { font-size: var(--font-size-lg); font-weight: 700; }
      `}</style>
    </div>
  );
}
