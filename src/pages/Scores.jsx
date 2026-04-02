import { useState } from 'react';
import { FiPlus, FiCalendar, FiTrash2, FiEdit2, FiTarget, FiInfo } from 'react-icons/fi';
import { formatDate, getScoreColor, getScoreLabel } from '../utils/formatters';
import toast from 'react-hot-toast';

const INITIAL_SCORES = [
  { id: 1, score: 38, played_date: '2026-03-28', created_at: '2026-03-28' },
  { id: 2, score: 32, played_date: '2026-03-21', created_at: '2026-03-21' },
  { id: 3, score: 41, played_date: '2026-03-14', created_at: '2026-03-14' },
  { id: 4, score: 27, played_date: '2026-03-07', created_at: '2026-03-07' },
  { id: 5, score: 35, played_date: '2026-02-28', created_at: '2026-02-28' },
];

export default function Scores() {
  const [scores, setScores] = useState(INITIAL_SCORES);
  const [showForm, setShowForm] = useState(false);
  const [editingScore, setEditingScore] = useState(null);
  const [formData, setFormData] = useState({ score: '', played_date: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    const scoreVal = parseInt(formData.score);
    if (isNaN(scoreVal) || scoreVal < 1 || scoreVal > 45) {
      toast.error('Score must be between 1 and 45');
      return;
    }
    if (!formData.played_date) {
      toast.error('Please select a date');
      return;
    }
    if (new Date(formData.played_date) > new Date()) {
      toast.error('Date cannot be in the future');
      return;
    }

    if (editingScore) {
      // Update existing score
      setScores(prev => prev.map(s => s.id === editingScore.id 
        ? { ...s, score: scoreVal, played_date: formData.played_date }
        : s
      ));
      toast.success('Score updated!');
      setEditingScore(null);
    } else {
      // Add new score — rolling 5-score window
      const newScore = {
        id: Date.now(),
        score: scoreVal,
        played_date: formData.played_date,
        created_at: new Date().toISOString(),
      };

      setScores(prev => {
        // Sort by date descending, keep only latest 5
        const updated = [newScore, ...prev].sort((a, b) => 
          new Date(b.played_date) - new Date(a.played_date)
        );
        if (updated.length > 5) {
          toast('Oldest score replaced (5-score limit)', { icon: 'ℹ️' });
        }
        return updated.slice(0, 5);
      });
      toast.success('Score added!');
    }

    setFormData({ score: '', played_date: '' });
    setShowForm(false);
  };

  const handleEdit = (score) => {
    setEditingScore(score);
    setFormData({ score: score.score.toString(), played_date: score.played_date });
    setShowForm(true);
  };

  const handleDelete = (id) => {
    setScores(prev => prev.filter(s => s.id !== id));
    toast.success('Score deleted');
  };

  const avgScore = scores.length > 0
    ? (scores.reduce((sum, s) => sum + s.score, 0) / scores.length).toFixed(1)
    : 0;

  return (
    <div className="scores-page" id="scores-page">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">My Scores</h1>
          <p className="page-description">Enter your latest Stableford scores. Your 5 most recent scores are your draw entry.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowForm(true); setEditingScore(null); setFormData({ score: '', played_date: '' }); }} id="add-score-btn">
          <FiPlus /> Add Score
        </button>
      </div>

      {/* Score Info Banner */}
      <div className="score-info-banner glass-card no-hover mb-6">
        <FiInfo style={{ fontSize: '1.2rem', color: 'var(--color-primary-light)', flexShrink: 0 }} />
        <p className="text-sm text-secondary">
          <strong>Stableford Format:</strong> Scores range from 1-45 points. Only your latest 5 scores are retained. When you add a 6th score, the oldest is automatically replaced.
        </p>
      </div>

      {/* Stats Row */}
      <div className="score-stats-row mb-6">
        <div className="score-stat-mini">
          <span className="text-muted text-xs uppercase tracking-wide">Total Scores</span>
          <span className="font-bold text-xl">{scores.length}/5</span>
        </div>
        <div className="score-stat-mini">
          <span className="text-muted text-xs uppercase tracking-wide">Average</span>
          <span className="font-bold text-xl">{avgScore}</span>
        </div>
        <div className="score-stat-mini">
          <span className="text-muted text-xs uppercase tracking-wide">Best</span>
          <span className="font-bold text-xl" style={{ color: 'var(--color-secondary)' }}>
            {scores.length > 0 ? Math.max(...scores.map(s => s.score)) : '-'}
          </span>
        </div>
        <div className="score-stat-mini">
          <span className="text-muted text-xs uppercase tracking-wide">Draw Entry</span>
          <span className="font-bold text-xl" style={{ color: scores.length === 5 ? 'var(--color-secondary)' : 'var(--color-accent)' }}>
            {scores.length === 5 ? 'Ready' : 'Need ' + (5 - scores.length)}
          </span>
        </div>
      </div>

      {/* Draw Entry Preview */}
      {scores.length > 0 && (
        <div className="glass-card no-hover mb-6" id="draw-entry-preview">
          <h3 className="card-title mb-4">Your Draw Entry Numbers</h3>
          <div className="flex gap-3 flex-wrap justify-center" style={{ padding: 'var(--space-4) 0' }}>
            {scores.sort((a, b) => new Date(b.played_date) - new Date(a.played_date)).map((s, i) => (
              <div key={s.id} className="number-ball number-ball-lg animate-fadeInUp" style={{ animationDelay: `${i * 0.1}s` }}>
                {s.score}
              </div>
            ))}
            {Array.from({ length: 5 - scores.length }).map((_, i) => (
              <div key={`empty-${i}`} className="number-ball number-ball-lg unmatched">?</div>
            ))}
          </div>
        </div>
      )}

      {/* Scores List */}
      <div className="scores-grid">
        {scores.sort((a, b) => new Date(b.played_date) - new Date(a.played_date)).map((s, i) => (
          <div key={s.id} className="score-card-full glass-card animate-fadeInUp" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="score-card-top">
              <div className="score-big" style={{ color: getScoreColor(s.score) }}>
                {s.score}
              </div>
              <div className="score-meta">
                <span className="badge" style={{ background: `${getScoreColor(s.score)}20`, color: getScoreColor(s.score), border: `1px solid ${getScoreColor(s.score)}40` }}>
                  {getScoreLabel(s.score)}
                </span>
                <span className="text-sm text-muted flex items-center gap-1">
                  <FiCalendar /> {formatDate(s.played_date)}
                </span>
              </div>
            </div>
            <div className="score-card-actions">
              <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(s)}>
                <FiEdit2 /> Edit
              </button>
              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>
                <FiTrash2 /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {scores.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon"><FiTarget /></div>
          <h3 className="empty-title">No Scores Yet</h3>
          <p className="empty-text">Start by entering your latest Stableford scores. You need 5 scores to enter the monthly draw.</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <FiPlus /> Add Your First Score
          </button>
        </div>
      )}

      {/* Add/Edit Score Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingScore ? 'Edit Score' : 'Add New Score'}</h3>
              <button className="btn btn-icon btn-secondary" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Stableford Score (1-45)</label>
                  <input
                    type="number"
                    className="form-input"
                    min="1"
                    max="45"
                    value={formData.score}
                    onChange={(e) => setFormData({ ...formData, score: e.target.value })}
                    placeholder="Enter your score"
                    id="score-input"
                    autoFocus
                  />
                  {formData.score && (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="score-ball" style={{ 
                        width: 32, height: 32, borderRadius: '50%', 
                        background: getScoreColor(parseInt(formData.score) || 0),
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 'var(--font-size-xs)', fontWeight: 800,
                        color: parseInt(formData.score) >= 28 ? '#0A0A14' : '#fff'
                      }}>
                        {formData.score}
                      </div>
                      <span className="text-sm" style={{ color: getScoreColor(parseInt(formData.score) || 0) }}>
                        {getScoreLabel(parseInt(formData.score) || 0)}
                      </span>
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label className="form-label">Date Played</label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.played_date}
                    onChange={(e) => setFormData({ ...formData, played_date: e.target.value })}
                    max={new Date().toISOString().split('T')[0]}
                    id="score-date-input"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" id="score-submit-btn">
                  {editingScore ? 'Update Score' : 'Add Score'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .scores-page { animation: fadeIn 0.4s ease; }
        .score-info-banner {
          display: flex;
          align-items: flex-start;
          gap: var(--space-3);
          background: rgba(108,99,255,0.05);
          border-color: rgba(108,99,255,0.15);
        }
        .score-stats-row {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-4);
        }
        .score-stat-mini {
          background: var(--gradient-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: var(--space-4);
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }
        .card-title {
          font-size: var(--font-size-lg);
          font-weight: 700;
        }
        .scores-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: var(--space-4);
        }
        .score-card-full {
          padding: var(--space-5);
        }
        .score-card-top {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          margin-bottom: var(--space-4);
        }
        .score-big {
          font-size: var(--font-size-4xl);
          font-weight: 900;
          line-height: 1;
        }
        .score-meta {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }
        .score-card-actions {
          display: flex;
          gap: var(--space-2);
          padding-top: var(--space-3);
          border-top: 1px solid var(--color-border);
        }
        @media (max-width: 768px) {
          .score-stats-row { grid-template-columns: repeat(2, 1fr); }
          .page-header { flex-direction: column; gap: var(--space-4); align-items: flex-start !important; }
        }
      `}</style>
    </div>
  );
}
