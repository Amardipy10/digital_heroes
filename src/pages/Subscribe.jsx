import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiCheck, FiArrowRight, FiShield, FiHeart, FiAward } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function Subscribe() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleSubscribe = (plan) => {
    if (!isAuthenticated) {
      toast('Please create an account first', { icon: '👋' });
      navigate('/register');
      return;
    }
    // In real app, this would create a Stripe checkout session
    toast.success(`${plan} plan selected! Redirecting to payment...`);
    setTimeout(() => {
      toast.success('Demo: Subscription activated!');
      navigate('/dashboard');
    }, 1500);
  };

  return (
    <div className="page-wrapper subscribe-page" id="subscribe-page">
      <div className="container">
        <div className="section text-center">
          <span className="badge badge-primary mb-4" style={{ display: 'inline-flex' }}>PRICING</span>
          <h1 className="page-title" style={{ fontSize: 'var(--font-size-4xl)' }}>
            Choose Your Plan
          </h1>
          <p className="page-description" style={{ margin: '0 auto', maxWidth: '560px' }}>
            Subscribe to enter monthly draws, track your scores, and support the charity you care about.
          </p>

          <div className="pricing-grid mt-8">
            {/* Monthly Plan */}
            <div className="pricing-card">
              <h3 className="text-xl font-bold text-muted">Monthly</h3>
              <div className="price">
                £9<span className="price-period">.99/mo</span>
              </div>
              <div className="pricing-features">
                <div className="pricing-feature"><FiCheck className="check" /> Monthly draw entry</div>
                <div className="pricing-feature"><FiCheck className="check" /> Score tracking (5 scores)</div>
                <div className="pricing-feature"><FiCheck className="check" /> 10%+ to your charity</div>
                <div className="pricing-feature"><FiCheck className="check" /> Full dashboard access</div>
                <div className="pricing-feature"><FiCheck className="check" /> Cancel anytime</div>
              </div>
              <button className="btn btn-outline btn-lg" style={{ width: '100%' }} onClick={() => handleSubscribe('Monthly')} id="subscribe-monthly-btn">
                Get Started
              </button>
            </div>

            {/* Yearly Plan */}
            <div className="pricing-card featured">
              <h3 className="text-xl font-bold" style={{ color: 'var(--color-primary-light)' }}>Yearly</h3>
              <div className="price">
                £99<span className="price-period">/year</span>
              </div>
              <p className="text-sm" style={{ color: 'var(--color-secondary)', marginTop: '-8px' }}>
                Save £20.88 — just £8.25/mo
              </p>
              <div className="pricing-features">
                <div className="pricing-feature"><FiCheck className="check" /> Everything in Monthly</div>
                <div className="pricing-feature"><FiCheck className="check" /> 2 months free</div>
                <div className="pricing-feature"><FiCheck className="check" /> Priority support</div>
                <div className="pricing-feature"><FiCheck className="check" /> Annual bonus draw entry</div>
                <div className="pricing-feature"><FiCheck className="check" /> Higher charity impact</div>
              </div>
              <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={() => handleSubscribe('Yearly')} id="subscribe-yearly-btn">
                Subscribe & Save <FiArrowRight />
              </button>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="trust-section mt-8">
            <div className="trust-items">
              <div className="trust-item">
                <FiShield style={{ color: 'var(--color-secondary)' }} />
                <span>Secure Stripe Payments</span>
              </div>
              <div className="trust-item">
                <FiHeart style={{ color: 'var(--color-accent)' }} />
                <span>10%+ Goes to Charity</span>
              </div>
              <div className="trust-item">
                <FiAward style={{ color: 'var(--color-gold)' }} />
                <span>Real Monthly Prizes</span>
              </div>
            </div>
          </div>

          {/* FAQ */}
          <div className="faq-section mt-8">
            <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
            <div className="faq-grid">
              {[
                { q: 'How do the draws work?', a: 'Enter your 5 latest Stableford scores. Each month, 5 winning numbers are drawn. Match 3, 4, or all 5 to win a share of the prize pool.' },
                { q: 'How much goes to charity?', a: 'A minimum of 10% of your subscription goes to your chosen charity. You can increase this percentage at any time.' },
                { q: 'Can I change my charity?', a: 'Yes! You can switch your selected charity at any time from your profile settings.' },
                { q: 'What happens if I cancel?', a: 'You keep access until the end of your billing period. You can resubscribe anytime.' },
              ].map((faq, i) => (
                <div key={i} className="glass-card no-hover text-left">
                  <h4 className="font-bold mb-2">{faq.q}</h4>
                  <p className="text-sm text-muted">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .subscribe-page { padding-top: var(--navbar-height); }
        .trust-section {
          padding: var(--space-6);
          background: rgba(255,255,255,0.02);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
        }
        .trust-items {
          display: flex;
          justify-content: center;
          gap: var(--space-8);
          flex-wrap: wrap;
        }
        .trust-item {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--font-size-sm);
          color: var(--color-text-secondary);
        }
        .faq-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-4);
          max-width: 800px;
          margin: 0 auto;
        }
        @media (max-width: 768px) {
          .faq-grid { grid-template-columns: 1fr; }
          .trust-items { gap: var(--space-4); }
        }
      `}</style>
    </div>
  );
}
