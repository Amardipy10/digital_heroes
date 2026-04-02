import { Link } from 'react-router-dom';
import { FiArrowRight, FiCheck, FiTrendingUp, FiHeart, FiAward, FiStar, FiTarget, FiUsers, FiDollarSign } from 'react-icons/fi';
import { useState, useEffect, useRef } from 'react';

/* ── Animated Counter ── */
function AnimatedCounter({ end, duration = 2000, prefix = '', suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setVisible(true);
    }, { threshold: 0.3 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let start = 0;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [visible, end, duration]);

  return <span ref={ref}>{prefix}{count.toLocaleString()}{suffix}</span>;
}

/* ── Hero Section ── */
function Hero() {
  return (
    <section className="hero" id="hero-section">
      <div className="hero-bg">
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="hero-orb hero-orb-3" />
      </div>
      <div className="container hero-content">
        <div className="hero-badge animate-fadeInUp">
          <FiStar /> Monthly Prize Draws Now Live
        </div>
        <h1 className="hero-title animate-fadeInUp stagger-1">
          Play Golf.<br />
          <span className="gradient-text">Win Prizes.</span><br />
          <span className="gradient-text-alt">Change Lives.</span>
        </h1>
        <p className="hero-subtitle animate-fadeInUp stagger-2">
          Subscribe, enter your Stableford scores, and compete in monthly draws while supporting the charity you care about most.
        </p>
        <div className="hero-actions animate-fadeInUp stagger-3">
          <Link to="/subscribe" className="btn btn-gold btn-lg">
            Start Your Journey <FiArrowRight />
          </Link>
          <Link to="/charities" className="btn btn-secondary btn-lg">
            Explore Charities
          </Link>
        </div>
        <div className="hero-stats animate-fadeInUp stagger-4">
          <div className="hero-stat">
            <span className="hero-stat-value"><AnimatedCounter end={2847} prefix="" /></span>
            <span className="hero-stat-label">Active Members</span>
          </div>
          <div className="hero-stat-divider" />
          <div className="hero-stat">
            <span className="hero-stat-value"><AnimatedCounter end={156} prefix="£" suffix="k" /></span>
            <span className="hero-stat-label">Prize Pool</span>
          </div>
          <div className="hero-stat-divider" />
          <div className="hero-stat">
            <span className="hero-stat-value"><AnimatedCounter end={89} prefix="£" suffix="k" /></span>
            <span className="hero-stat-label">Donated to Charity</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── How It Works Section ── */
function HowItWorks() {
  const steps = [
    { icon: <FiUsers />, title: 'Subscribe', desc: 'Choose a monthly or yearly plan that fits you. A portion goes to your chosen charity.' },
    { icon: <FiTarget />, title: 'Enter Scores', desc: 'Submit your latest Stableford scores. Your 5 most recent scores become your draw entry.' },
    { icon: <FiAward />, title: 'Win Prizes', desc: 'Monthly draws match your scores to winning numbers. Match 3, 4, or all 5 to win!' },
    { icon: <FiHeart />, title: 'Support Charity', desc: 'Every subscription contributes to your chosen charity. You decide how much.' },
  ];

  return (
    <section className="section how-it-works" id="how-it-works">
      <div className="container">
        <div className="text-center mb-8">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            Four simple steps to start making an impact while playing the game you love.
          </p>
        </div>
        <div className="steps-grid">
          {steps.map((step, i) => (
            <div key={i} className="step-card glass-card animate-fadeInUp" style={{ animationDelay: `${i * 0.15}s` }}>
              <div className="step-number">{String(i + 1).padStart(2, '0')}</div>
              <div className="step-icon">{step.icon}</div>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-desc">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Prize Showcase ── */
function PrizeShowcase() {
  const tiers = [
    { match: '5 Numbers', pool: '40%', jackpot: true, color: 'var(--color-gold)' },
    { match: '4 Numbers', pool: '35%', jackpot: false, color: 'var(--color-primary-light)' },
    { match: '3 Numbers', pool: '25%', jackpot: false, color: 'var(--color-secondary)' },
  ];

  return (
    <section className="section prize-section" id="prize-showcase">
      <div className="container">
        <div className="text-center mb-8">
          <h2 className="section-title">Monthly Prize Draws</h2>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            Your scores are your ticket. Every month, matched numbers mean real prizes.
          </p>
        </div>

        <div className="prize-balls-demo">
          {[12, 27, 33, 41, 8].map((num, i) => (
            <div key={i} className="number-ball number-ball-lg animate-fadeInUp" style={{ animationDelay: `${i * 0.1 + 0.3}s` }}>
              {num}
            </div>
          ))}
        </div>

        <div className="grid-3 mt-8">
          {tiers.map((tier, i) => (
            <div key={i} className="glass-card text-center" style={{ borderColor: tier.color, borderWidth: tier.jackpot ? '2px' : '1px' }}>
              {tier.jackpot && <div className="badge badge-gold mb-4" style={{ margin: '0 auto var(--space-4)' }}>JACKPOT</div>}
              <h3 style={{ color: tier.color, fontSize: 'var(--font-size-2xl)' }}>{tier.match}</h3>
              <p className="text-muted mt-2">Match</p>
              <p style={{ fontSize: 'var(--font-size-4xl)', fontWeight: 900, color: tier.color, margin: 'var(--space-4) 0' }}>{tier.pool}</p>
              <p className="text-muted text-sm">of Prize Pool</p>
              {tier.jackpot && <p className="text-sm mt-4" style={{ color: 'var(--color-gold)' }}>Rolling jackpot if unclaimed!</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Charity Spotlight ── */
function CharitySpotlight() {
  const charities = [
    { name: 'Golf for Youth', desc: 'Introducing underprivileged children to golf through free coaching and equipment.', raised: 12450 },
    { name: 'Green Earth Foundation', desc: 'Preserving and protecting golf course ecosystems and surrounding natural habitats.', raised: 8900 },
    { name: 'Veterans on the Green', desc: 'Providing therapeutic golf experiences for military veterans recovering from PTSD.', raised: 15200 },
  ];

  return (
    <section className="section charity-spotlight" id="charity-spotlight">
      <div className="container">
        <div className="text-center mb-8">
          <h2 className="section-title">Making a Difference</h2>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            Every subscription directly supports the charities our members care about.
          </p>
        </div>
        <div className="grid-3">
          {charities.map((charity, i) => (
            <div key={i} className="glass-card charity-spotlight-card animate-fadeInUp" style={{ animationDelay: `${i * 0.15}s` }}>
              <div className="charity-icon-wrapper">
                <FiHeart />
              </div>
              <h3 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-2)' }}>{charity.name}</h3>
              <p className="text-muted text-sm" style={{ marginBottom: 'var(--space-4)' }}>{charity.desc}</p>
              <div className="charity-raised">
                <span className="text-success font-bold">£{(charity.raised).toLocaleString()}</span>
                <span className="text-muted text-sm"> raised</span>
              </div>
            </div>
          ))}
        </div>
        <div className="text-center mt-8">
          <Link to="/charities" className="btn btn-outline btn-lg">
            View All Charities <FiArrowRight />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ── CTA Section ── */
function CTASection() {
  return (
    <section className="section cta-section" id="cta-section">
      <div className="container">
        <div className="cta-card">
          <div className="cta-bg-effect" />
          <h2 className="cta-title">Ready to Make an Impact?</h2>
          <p className="cta-text">
            Join thousands of golfers who are winning prizes and changing lives. Subscribe today and be part of the next monthly draw.
          </p>
          <div className="cta-features">
            <div className="cta-feature"><FiCheck /> Cancel anytime</div>
            <div className="cta-feature"><FiCheck /> 10%+ to charity</div>
            <div className="cta-feature"><FiCheck /> Monthly prize draws</div>
            <div className="cta-feature"><FiCheck /> Track your progress</div>
          </div>
          <Link to="/subscribe" className="btn btn-gold btn-lg">
            Subscribe Now — From £9.99/mo <FiArrowRight />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ── Home Page ── */
export default function Home() {
  return (
    <div className="page-wrapper" id="home-page">
      <Hero />
      <HowItWorks />
      <PrizeShowcase />
      <CharitySpotlight />
      <CTASection />

      <style>{`
        /* Hero */
        .hero {
          min-height: 100vh;
          display: flex;
          align-items: center;
          position: relative;
          overflow: hidden;
          padding: calc(var(--navbar-height) + var(--space-8)) 0 var(--space-16);
        }
        .hero-bg {
          position: absolute;
          inset: 0;
          overflow: hidden;
        }
        .hero-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(100px);
          opacity: 0.4;
        }
        .hero-orb-1 {
          width: 600px;
          height: 600px;
          background: rgba(108, 99, 255, 0.3);
          top: -200px;
          right: -100px;
          animation: float 8s ease-in-out infinite;
        }
        .hero-orb-2 {
          width: 400px;
          height: 400px;
          background: rgba(0, 217, 166, 0.2);
          bottom: -100px;
          left: -50px;
          animation: float 10s ease-in-out infinite reverse;
        }
        .hero-orb-3 {
          width: 300px;
          height: 300px;
          background: rgba(255, 217, 61, 0.15);
          top: 50%;
          left: 40%;
          animation: float 12s ease-in-out infinite;
        }
        .hero-content {
          position: relative;
          z-index: 1;
          text-align: center;
        }
        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-2) var(--space-4);
          background: rgba(255, 217, 61, 0.1);
          border: 1px solid rgba(255, 217, 61, 0.3);
          border-radius: var(--radius-xl);
          font-size: var(--font-size-sm);
          font-weight: 600;
          color: var(--color-gold);
          margin-bottom: var(--space-6);
        }
        .hero-title {
          font-size: var(--font-size-hero);
          font-weight: 900;
          line-height: 1.1;
          margin-bottom: var(--space-6);
          letter-spacing: -0.02em;
        }
        .gradient-text {
          background: var(--gradient-primary);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .gradient-text-alt {
          background: var(--gradient-gold);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .hero-subtitle {
          font-size: var(--font-size-xl);
          color: var(--color-text-secondary);
          max-width: 640px;
          margin: 0 auto var(--space-8);
          line-height: 1.6;
        }
        .hero-actions {
          display: flex;
          gap: var(--space-4);
          justify-content: center;
          flex-wrap: wrap;
          margin-bottom: var(--space-12);
        }
        .hero-stats {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-8);
          padding: var(--space-6);
          background: rgba(255,255,255,0.03);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          max-width: 600px;
          margin: 0 auto;
        }
        .hero-stat { text-align: center; }
        .hero-stat-value {
          display: block;
          font-size: var(--font-size-2xl);
          font-weight: 800;
          color: var(--color-text);
        }
        .hero-stat-label {
          font-size: var(--font-size-xs);
          color: var(--color-text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .hero-stat-divider {
          width: 1px;
          height: 40px;
          background: var(--color-border);
        }

        /* How It Works */
        .how-it-works {
          background: var(--color-bg-secondary);
        }
        .steps-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-6);
        }
        .step-card {
          text-align: center;
          padding: var(--space-8) var(--space-6);
          position: relative;
        }
        .step-number {
          position: absolute;
          top: var(--space-4);
          right: var(--space-4);
          font-size: var(--font-size-sm);
          font-weight: 800;
          color: var(--color-text-muted);
          opacity: 0.3;
        }
        .step-icon {
          width: 64px;
          height: 64px;
          border-radius: var(--radius-lg);
          background: rgba(108, 99, 255, 0.1);
          border: 1px solid rgba(108, 99, 255, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto var(--space-4);
          font-size: var(--font-size-2xl);
          color: var(--color-primary-light);
        }
        .step-title {
          font-size: var(--font-size-lg);
          font-weight: 700;
          margin-bottom: var(--space-2);
        }
        .step-desc {
          font-size: var(--font-size-sm);
          color: var(--color-text-muted);
          line-height: 1.6;
        }

        /* Prize Balls */
        .prize-balls-demo {
          display: flex;
          justify-content: center;
          gap: var(--space-4);
          margin-bottom: var(--space-8);
        }

        /* Charity Spotlight */
        .charity-spotlight {
          background: var(--color-bg);
        }
        .charity-icon-wrapper {
          width: 56px;
          height: 56px;
          border-radius: var(--radius-lg);
          background: rgba(0, 217, 166, 0.1);
          border: 1px solid rgba(0, 217, 166, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: var(--font-size-xl);
          color: var(--color-secondary);
          margin-bottom: var(--space-4);
        }
        .charity-raised {
          padding-top: var(--space-4);
          border-top: 1px solid var(--color-border);
        }

        /* CTA */
        .cta-section { padding-bottom: var(--space-20); }
        .cta-card {
          background: var(--gradient-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          padding: var(--space-16) var(--space-10);
          text-align: center;
          position: relative;
          overflow: hidden;
        }
        .cta-bg-effect {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 50% 0%, rgba(108, 99, 255, 0.15) 0%, transparent 60%);
        }
        .cta-title {
          font-size: var(--font-size-4xl);
          font-weight: 900;
          position: relative;
          margin-bottom: var(--space-4);
        }
        .cta-text {
          font-size: var(--font-size-lg);
          color: var(--color-text-secondary);
          max-width: 560px;
          margin: 0 auto var(--space-6);
          position: relative;
        }
        .cta-features {
          display: flex;
          gap: var(--space-6);
          justify-content: center;
          flex-wrap: wrap;
          margin-bottom: var(--space-8);
          position: relative;
        }
        .cta-feature {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--font-size-sm);
          color: var(--color-text-secondary);
        }
        .cta-feature svg {
          color: var(--color-secondary);
        }

        @media (max-width: 768px) {
          .steps-grid { grid-template-columns: repeat(2, 1fr); }
          .hero-stats { flex-direction: column; gap: var(--space-4); }
          .hero-stat-divider { width: 40px; height: 1px; }
          .hero-title { font-size: var(--font-size-4xl); }
          .prize-balls-demo { gap: var(--space-2); }
          .number-ball-lg { width: 52px; height: 52px; font-size: var(--font-size-xl); }
          .cta-card { padding: var(--space-10) var(--space-6); }
          .cta-title { font-size: var(--font-size-2xl); }
        }
        @media (max-width: 480px) {
          .steps-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
