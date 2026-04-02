import { Link } from 'react-router-dom';
import { FiHeart, FiMail, FiTwitter, FiInstagram } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="footer" id="main-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <span>⛳</span>
              <span className="footer-logo-text">GolfCharity</span>
            </Link>
            <p className="footer-tagline">
              Play golf. Win prizes. Change lives. A subscription platform that combines your love for golf with meaningful charity impact.
            </p>
            <div className="footer-socials">
              <a href="#" className="social-link" aria-label="Twitter"><FiTwitter /></a>
              <a href="#" className="social-link" aria-label="Instagram"><FiInstagram /></a>
              <a href="#" className="social-link" aria-label="Email"><FiMail /></a>
            </div>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Platform</h4>
            <Link to="/subscribe" className="footer-link">Subscribe</Link>
            <Link to="/charities" className="footer-link">Charities</Link>
            <Link to="/draws" className="footer-link">Monthly Draws</Link>
            <Link to="/winners" className="footer-link">Winners</Link>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Account</h4>
            <Link to="/dashboard" className="footer-link">Dashboard</Link>
            <Link to="/scores" className="footer-link">My Scores</Link>
            <Link to="/profile" className="footer-link">Settings</Link>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Company</h4>
            <a href="#" className="footer-link">About Us</a>
            <a href="#" className="footer-link">Privacy Policy</a>
            <a href="#" className="footer-link">Terms of Service</a>
            <a href="#" className="footer-link">Contact</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} GolfCharity Platform. All rights reserved.</p>
          <p className="footer-love">
            Made with <FiHeart className="heart-icon" /> for charity
          </p>
        </div>
      </div>

      <style>{`
        .footer {
          background: var(--color-bg-secondary);
          border-top: 1px solid var(--color-border);
          padding: var(--space-16) 0 var(--space-8);
          margin-top: auto;
        }
        .footer-grid {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr;
          gap: var(--space-10);
          margin-bottom: var(--space-10);
        }
        .footer-logo {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--font-size-xl);
          font-weight: 800;
          color: var(--color-text);
          text-decoration: none;
          margin-bottom: var(--space-4);
        }
        .footer-logo-text {
          background: var(--gradient-primary);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .footer-tagline {
          color: var(--color-text-muted);
          font-size: var(--font-size-sm);
          line-height: 1.7;
          max-width: 320px;
        }
        .footer-socials {
          display: flex;
          gap: var(--space-3);
          margin-top: var(--space-4);
        }
        .social-link {
          width: 40px;
          height: 40px;
          border-radius: var(--radius-full);
          background: rgba(255,255,255,0.05);
          border: 1px solid var(--color-border);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--color-text-secondary);
          transition: all var(--transition-fast);
        }
        .social-link:hover {
          background: rgba(108,99,255,0.1);
          border-color: var(--color-primary);
          color: var(--color-primary-light);
          transform: translateY(-2px);
        }
        .footer-heading {
          font-size: var(--font-size-sm);
          font-weight: 700;
          color: var(--color-text);
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-bottom: var(--space-4);
        }
        .footer-col {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }
        .footer-link {
          color: var(--color-text-muted);
          font-size: var(--font-size-sm);
          transition: all var(--transition-fast);
          text-decoration: none;
        }
        .footer-link:hover {
          color: var(--color-primary-light);
          transform: translateX(4px);
        }
        .footer-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: var(--space-8);
          border-top: 1px solid var(--color-border);
          font-size: var(--font-size-sm);
          color: var(--color-text-muted);
        }
        .footer-love {
          display: flex;
          align-items: center;
          gap: var(--space-1);
        }
        .heart-icon {
          color: var(--color-accent);
          animation: pulse 2s ease infinite;
        }
        @media (max-width: 768px) {
          .footer-grid {
            grid-template-columns: 1fr 1fr;
            gap: var(--space-8);
          }
          .footer-brand {
            grid-column: 1 / -1;
          }
          .footer-bottom {
            flex-direction: column;
            gap: var(--space-2);
            text-align: center;
          }
        }
        @media (max-width: 480px) {
          .footer-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </footer>
  );
}
