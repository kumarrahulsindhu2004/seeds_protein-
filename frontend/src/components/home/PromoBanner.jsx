import { Link } from 'react-router-dom';

function PromoBanner() {
  return (
    <section className="sk-promo-section sk-section" aria-labelledby="promo-heading">
      <div className="sk-container">
        <div className="sk-promo">
          <div className="sk-promo-content">
            <span className="sk-promo-badge">Daily Wellness</span>
            <h2 id="promo-heading">
              Small Choices.
              <span>Better Everyday.</span>
            </h2>
            <p>
              Make nutrition a simple part of your daily routine with a thoughtful selection of
              seeds and protein bars.
            </p>
            <div className="sk-promo-rating" aria-label="Promotional highlight: customer favourite">
              <span className="sk-promo-stars" aria-hidden="true">
                ★★★★★
              </span>
              <span>4.8 · Customer favourite</span>
            </div>
            <div>
              <Link className="btn sk-promo-cta" to="/products">
                Explore Our Collection →
              </Link>
            </div>
          </div>

          <div className="sk-promo-media">
            <video
              className="sk-promo-video"
              src="/seedsDrop.mp4"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="Seeds dropping into a bowl"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default PromoBanner;
