import { Link } from 'react-router-dom';
import './Home.css';

export default function Home() {
  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-background">
          <div className="animated-truck">🚚</div>
          <div className="animated-package">📦</div>
        </div>
        <div className="hero-content">
          <div className="hero-badge">⭐ Premium Logistics Solution</div>
          <h1 className="hero-title">K&J Logistics</h1>
          <p className="hero-subtitle">
            Lightning-fast delivery. Real-time tracking. Worry-free shipping.
          </p>
          <div className="hero-buttons">
            <Link to="/track" className="btn btn-hero-primary">
              <span>🔍</span> Track Package
            </Link>
            <Link to="/inquiry" className="btn btn-hero-secondary">
              <span>📋</span> Inquiry
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats">
        <div className="stat-card">
          <div className="stat-number">10K+</div>
          <div className="stat-label">Packages Delivered</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">99.9%</div>
          <div className="stat-label">On-Time Rate</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">200+</div>
          <div className="stat-label">Countries Served</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">24/7</div>
          <div className="stat-label">Customer Support</div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <h2>How It Works</h2>
        <div className="process-flow">
          <div className="process-step">
            <div className="process-icon">📍</div>
            <h3>Pick Up</h3>
            <p>Schedule a pickup from your location</p>
          </div>
          <div className="process-arrow">→</div>
          <div className="process-step">
            <div className="process-icon">📦</div>
            <h3>Package</h3>
            <p>We handle packaging with care</p>
          </div>
          <div className="process-arrow">→</div>
          <div className="process-step">
            <div className="process-icon">🚚</div>
            <h3>Transport</h3>
            <p>Track in real-time during transit</p>
          </div>
          <div className="process-arrow">→</div>
          <div className="process-step">
            <div className="process-icon">✅</div>
            <h3>Deliver</h3>
            <p>Delivered on time, every time</p>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="services">
        <h2>Our Premium Services</h2>
        <div className="services-grid">
          <div className="service-card">
            <div className="service-icon-container">
              <img src="/images/services/express.png" alt="Express Shipping" className="service-image" />
              <div className="service-icon-fallback">⚡</div>
            </div>
            <h3>Express Shipping</h3>
            <p>
              Lightning-fast delivery guaranteed within 24-48 hours. Perfect for urgent shipments.
            </p>
            <div className="service-badge">Fastest</div>
          </div>

          <div className="service-card">
            <div className="service-icon-container">
              <img src="/images/services/tracking.png" alt="Real-time Tracking" className="service-image" />
              <div className="service-icon-fallback">🔍</div>
            </div>
            <h3>Real-time Tracking</h3>
            <p>
              Track your shipment live with GPS updates. Know exactly where your package is.
            </p>
            <div className="service-badge">Live Updates</div>
          </div>

          <div className="service-card">
            <div className="service-icon-container">
              <img src="/images/services/secure.png" alt="Secure Delivery" className="service-image" />
              <div className="service-icon-fallback">🔒</div>
            </div>
            <h3>Secure Delivery</h3>
            <p>
              Insured packages with signature confirmation. Your items are in safe hands.
            </p>
            <div className="service-badge">Protected</div>
          </div>

          <div className="service-card">
            <div className="service-icon-container">
              <img src="/images/services/worldwide.png" alt="Worldwide Coverage" className="service-image" />
              <div className="service-icon-fallback">🌍</div>
            </div>
            <h3>Worldwide Coverage</h3>
            <p>
              Ship to 200+ countries globally. International shipping made simple.
            </p>
            <div className="service-badge">Global</div>
          </div>

          <div className="service-card">
            <div className="service-icon-container">
              <img src="/images/services/pricing.png" alt="Competitive Pricing" className="service-image" />
              <div className="service-icon-fallback">💰</div>
            </div>
            <h3>Competitive Pricing</h3>
            <p>
              Best rates with discounts for bulk shipments. Transparent pricing always.
            </p>
            <div className="service-badge">Affordable</div>
          </div>

          <div className="service-card">
            <div className="service-icon-container">
              <img src="/images/services/support.png" alt="24/7 Support" className="service-image" />
              <div className="service-icon-fallback">📞</div>
            </div>
            <h3>24/7 Support</h3>
            <p>
              Our expert team is always available to help. Quick response times guaranteed.
            </p>
            <div className="service-badge">Always On</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="features-container">
          <div className="features-content">
            <h2>Why Choose K&J Logistics?</h2>
            <ul className="features-list">
              <li>
                <span className="feature-icon">✓</span>
                <span>10+ years of trusted delivery experience</span>
              </li>
              <li>
                <span className="feature-icon">✓</span>
                <span>99.9% on-time delivery guarantee</span>
              </li>
              <li>
                <span className="feature-icon">✓</span>
                <span>Eco-friendly sustainable packaging</span>
              </li>
              <li>
                <span className="feature-icon">✓</span>
                <span>Advanced AI tracking technology</span>
              </li>
              <li>
                <span className="feature-icon">✓</span>
                <span>Flexible delivery options</span>
              </li>
              <li>
                <span className="feature-icon">✓</span>
                <span>Professional certified team</span>
              </li>
            </ul>
          </div>
          <div className="features-image">
            <img src="/images/features/logistics.png" alt="K&J Logistics Team" className="features-img" />
            <div className="features-img-fallback">📦</div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Experience Premium Logistics?</h2>
          <p>Join thousands of satisfied customers worldwide</p>
          <div className="cta-buttons">
            <Link to="/track" className="btn btn-cta-primary">
              Start Tracking
            </Link>
            <Link to="/inquiry" className="btn btn-cta-secondary">
              Send Inquiry
            </Link>
          </div>
        </div>
      </section>

      {/* Footer Newsletter */}
      <section className="newsletter">
        <h3>Get Exclusive Offers</h3>
        <p>Subscribe to our newsletter for special discounts and updates</p>
        <div className="newsletter-form">
          <input type="email" placeholder="Enter your email" />
          <button className="btn btn-newsletter">Subscribe</button>
        </div>
      </section>
    </div>
  );
}
