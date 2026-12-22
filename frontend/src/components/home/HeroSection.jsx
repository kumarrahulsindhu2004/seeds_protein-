import { Link } from 'react-router-dom';

function HeroSection() {
  function scrollToCategories(event) {
    event.preventDefault();
    document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <section className="sk-hero" aria-labelledby="hero-heading">
      <div className="sk-container">
        <div className="sk-hero-grid">
          <div className="sk-hero-copy">
            <span className="sk-badge">PURE · NUTRITIOUS · EVERYDAY</span>
            <h1 id="hero-heading">
              Fuel Your Body.
              <span>Naturally.</span>
            </h1>
            <p>
              Premium seeds and protein bars crafted for everyday energy, better nutrition and a
              healthier lifestyle.
            </p>
            <div className="sk-hero-actions">
              <Link className="btn btn-sk-primary" to="/products">
                Shop Now
              </Link>
              <a className="btn btn-sk-outline" href="#categories" onClick={scrollToCategories}>
                Explore Products
              </a>
            </div>
          </div>

          <div className="sk-hero-visual">
            <div className="sk-hero-frame">
              <img
                className="sk-hero-banner"
                src="/Hero_Img.png"
                alt="Intellimart seeds and protein bars"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
