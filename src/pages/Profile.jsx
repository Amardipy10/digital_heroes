import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiMail, FiHeart, FiSave, FiSliders } from 'react-icons/fi';
import toast from 'react-hot-toast';

const CHARITIES = [
  { id: 'charity-001', name: 'Golf for Youth' },
  { id: 'charity-002', name: 'Green Earth Foundation' },
  { id: 'charity-003', name: 'Veterans on the Green' },
  { id: 'charity-004', name: 'Community Golf Trust' },
  { id: 'charity-005', name: 'Swing for Hope' },
  { id: 'charity-006', name: 'Fairway Future' },
];

export default function Profile() {
  const { profile, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    email: profile?.email || '',
    charity_percentage: profile?.charity_percentage || 10,
    selected_charity_id: profile?.selected_charity_id || '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.charity_percentage < 10 || formData.charity_percentage > 100) {
      toast.error('Charity percentage must be between 10% and 100%');
      return;
    }
    setLoading(true);
    try {
      const { error } = await updateProfile(formData);
      if (error) toast.error(error.message);
      else toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page" id="profile-page">
      <div className="page-header">
        <h1 className="page-title">Profile Settings</h1>
        <p className="page-description">Manage your account details and charity preferences.</p>
      </div>

      <div className="profile-grid">
        {/* Personal Info */}
        <div className="glass-card no-hover">
          <h3 className="card-title flex items-center gap-2 mb-6">
            <FiUser /> Personal Information
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                id="profile-name"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                value={formData.email}
                disabled
                style={{ opacity: 0.6 }}
                id="profile-email"
              />
              <p className="text-xs text-muted mt-1">Email cannot be changed</p>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading} id="profile-save-btn">
              <FiSave /> {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Charity Preferences */}
        <div className="glass-card no-hover">
          <h3 className="card-title flex items-center gap-2 mb-6">
            <FiHeart /> Charity Preferences
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Selected Charity</label>
              <select
                className="form-select"
                value={formData.selected_charity_id}
                onChange={(e) => setFormData({ ...formData, selected_charity_id: e.target.value })}
                id="profile-charity"
              >
                <option value="">Choose a charity...</option>
                {CHARITIES.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">
                Contribution Percentage: <span className="text-primary font-bold">{formData.charity_percentage}%</span>
              </label>
              <div className="range-wrapper">
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={formData.charity_percentage}
                  onChange={(e) => setFormData({ ...formData, charity_percentage: parseInt(e.target.value) })}
                  className="range-input"
                  id="profile-charity-percentage"
                />
                <div className="range-labels">
                  <span className="text-xs text-muted">10% (minimum)</span>
                  <span className="text-xs text-muted">100%</span>
                </div>
              </div>
              <p className="text-xs text-muted mt-2">
                This percentage of your subscription fee goes directly to your chosen charity.
              </p>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <FiSave /> Update Preferences
            </button>
          </form>
        </div>

        {/* Subscription */}
        <div className="glass-card no-hover" style={{ gridColumn: '1 / -1' }}>
          <h3 className="card-title flex items-center gap-2 mb-6">
            <FiSliders /> Subscription Management
          </h3>
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <p className="font-semibold">Monthly Plan — <span className="text-success">Active</span></p>
              <p className="text-sm text-muted">Next billing: 28 April 2026 — £9.99</p>
            </div>
            <div className="flex gap-2">
              <button className="btn btn-secondary btn-sm">Change Plan</button>
              <button className="btn btn-danger btn-sm">Cancel Subscription</button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .profile-page { animation: fadeIn 0.4s ease; }
        .card-title { font-size: var(--font-size-lg); font-weight: 700; }
        .profile-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-6);
        }
        .range-wrapper { padding: var(--space-2) 0; }
        .range-input {
          width: 100%;
          height: 6px;
          -webkit-appearance: none;
          appearance: none;
          background: var(--color-border);
          border-radius: 3px;
          outline: none;
        }
        .range-input::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 20px;
          height: 20px;
          background: var(--color-primary);
          border-radius: 50%;
          cursor: pointer;
          box-shadow: var(--shadow-glow-primary);
        }
        .range-labels {
          display: flex;
          justify-content: space-between;
          margin-top: var(--space-1);
        }
        @media (max-width: 768px) {
          .profile-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
