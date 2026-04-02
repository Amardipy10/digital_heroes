import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signIn, isDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await signIn({ email, password });
      if (error) {
        toast.error(error.message);
      } else {
        toast.success('Welcome back!');
        // Check if admin
        if (data?.role === 'admin' || data?.user?.user_metadata?.role === 'admin') {
          navigate('/admin');
        } else {
          navigate(from);
        }
      }
    } catch (err) {
      toast.error('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" id="login-page">
      <div className="auth-card">
        <div className="auth-logo">
          <h1>⛳ GolfCharity</h1>
          <p>Welcome back! Sign in to your account.</p>
        </div>

        {isDemo && (
          <div className="demo-notice">
            <p className="demo-title">🎮 Demo Mode Active</p>
            <p className="demo-text">
              <strong>User:</strong> user@golfcharity.com / Demo123!<br />
              <strong>Admin:</strong> admin@golfcharity.com / Admin123!
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} id="login-form">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-with-icon">
              <FiMail className="input-icon" />
              <input
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                id="login-email"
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
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                id="login-password"
                autoComplete="current-password"
              />
              <button type="button" className="input-toggle" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading} id="login-submit">
            {loading ? <div className="spinner spinner-sm" /> : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          Don't have an account? <Link to="/register">Sign up</Link>
        </div>
      </div>

      <style>{`
        .demo-notice {
          background: rgba(108, 99, 255, 0.08);
          border: 1px solid rgba(108, 99, 255, 0.2);
          border-radius: var(--radius-md);
          padding: var(--space-4);
          margin-bottom: var(--space-6);
        }
        .demo-title {
          font-weight: 700;
          font-size: var(--font-size-sm);
          margin-bottom: var(--space-2);
          color: var(--color-primary-light);
        }
        .demo-text {
          font-size: var(--font-size-xs);
          color: var(--color-text-secondary);
          line-height: 1.6;
        }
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
        .input-toggle:hover {
          color: var(--color-text);
        }
      `}</style>
    </div>
  );
}
