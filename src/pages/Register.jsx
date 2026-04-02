import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock, FiUser, FiEye, FiEyeOff, FiHeart } from 'react-icons/fi';
import toast from 'react-hot-toast';

const DEMO_CHARITIES = [
  { id: 'charity-001', name: 'Golf for Youth' },
  { id: 'charity-002', name: 'Green Earth Foundation' },
  { id: 'charity-003', name: 'Veterans on the Green' },
  { id: 'charity-004', name: 'Community Golf Trust' },
  { id: 'charity-005', name: 'Swing for Hope' },
];

export default function Register() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    charityId: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signUp, isDemo } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { fullName, email, password, confirmPassword, charityId } = formData;

    if (!fullName || !email || !password) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const { error } = await signUp({ email, password, fullName, charityId });
      if (error) {
        toast.error(error.message);
      } else {
        toast.success('Account created successfully!');
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" id="register-page">
      <div className="auth-card" style={{ maxWidth: '480px' }}>
        <div className="auth-logo">
          <h1>⛳ GolfCharity</h1>
          <p>Create your account and start making an impact.</p>
        </div>

        <form onSubmit={handleSubmit} id="register-form">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div className="input-with-icon">
              <FiUser className="input-icon" />
              <input
                type="text"
                className="form-input"
                name="fullName"
                placeholder="John Smith"
                value={formData.fullName}
                onChange={handleChange}
                id="register-name"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-with-icon">
              <FiMail className="input-icon" />
              <input
                type="email"
                className="form-input"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                id="register-email"
                autoComplete="email"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-with-icon">
              <FiLock className="input-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                name="password"
                placeholder="Min. 6 characters"
                value={formData.password}
                onChange={handleChange}
                id="register-password"
              />
              <button type="button" className="input-toggle" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <div className="input-with-icon">
              <FiLock className="input-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                name="confirmPassword"
                placeholder="Re-enter password"
                value={formData.confirmPassword}
                onChange={handleChange}
                id="register-confirm-password"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label"><FiHeart style={{ display: 'inline', verticalAlign: 'middle' }} /> Select Your Charity</label>
            <select
              className="form-select"
              name="charityId"
              value={formData.charityId}
              onChange={handleChange}
              id="register-charity"
            >
              <option value="">Choose a charity to support...</option>
              {DEMO_CHARITIES.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <p className="text-xs text-muted mt-1">You can change this later. Min 10% of your subscription goes to this charity.</p>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading} id="register-submit">
            {loading ? <div className="spinner spinner-sm" /> : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>

      <style>{`
        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }
        .input-icon {
          position: absolute;
          left: var(--space-4);
          color: var(--color-text-muted);
          font-size: var(--font-size-lg);
          pointer-events: none;
        }
        .input-with-icon .form-input {
          padding-left: calc(var(--space-4) + 24px + var(--space-2));
        }
        .input-toggle {
          position: absolute;
          right: var(--space-3);
          color: var(--color-text-muted);
          background: none;
          border: none;
          cursor: pointer;
          padding: var(--space-2);
          display: flex;
          align-items: center;
        }
      `}</style>
    </div>
  );
}
