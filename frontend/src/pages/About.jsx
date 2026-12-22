import { Link } from 'react-router-dom';
import '../styles/about.css';

const range = [
  {
    slug: 'seeds',
    name: 'Seeds',
    image: '/Seeds.png',
    text: 'Whole seeds packed for the pantry. Add them to breakfast, salads or your own recipes.',
    cta: 'Shop seeds',
  },
  {
    slug: 'protein-bars',
    name: 'Protein bars',
    image: '/Protain_bar.png',
    text: 'A convenient option for busy mornings, work breaks and active days.',
    cta: 'Shop protein bars',
  },
  {
    slug: 'snacks',
    name: 'Snacks',
    image: '/Snacks.png',
    text: 'Savoury and sweet choices for the times between meals.',
    cta: 'Shop snacks',
  },
];

const promises = [
  {
    icon: 'bi-box-seam',
    title: 'Clear pack sizes',
    text: 'You see how much you are buying before you add it to your cart.',
  },
  {
    icon: 'bi-tag',
    title: 'Transparent pricing',
    text: 'Prices are shown in rupees on every product.',
  },
  {
    icon: 'bi-cash-coin',
    title: 'Cash on delivery',
    text: 'Pay when your order arrives at your door.',
  },
  {
    icon: 'bi-chat-dots',
    title: 'Help when you need it',
    text: 'Contact us with questions about products or orders.',
  },
];

function About() {
  return (
    <div className="sk-about">
      <section className="sk-about-hero" aria-labelledby="about-heading">
        <div className="sk-container">
          <div className="sk-about-hero-grid">
            <div className="sk-about-hero-copy">
              <span className="sk-badge">ABOUT INTELLIMART</span>
              <h1 id="about-heading">
                Good food for
                <span>ordinary, busy days.</span>
              </h1>
              <p>
                Intellimart is a focused store for premium seeds and protein bars:
                simple products for better daily energy.
              </p>
              <div className="sk-about-hero-actions">
                <Link className="btn btn-sk-primary" to="/products">
                  Shop products
                </Link>
                <Link className="btn btn-sk-outline" to="/contact">
                  Contact us
                </Link>
              </div>
            </div>

            <div className="sk-about-hero-visual">
              <div className="sk-about-hero-frame">
                <img
                  src="/Hero_Img.png"
                  alt="Intellimart seeds and protein bars"
                />
              </div>
              <aside className="sk-about-quote">
                <span className="sk-about-quote-mark" aria-hidden="true" />
                <p>We keep the catalogue small on purpose, so choosing stays easy.</p>
              </aside>
            </div>
          </div>
        </div>
      </section>

      <section className="sk-about-story sk-section" aria-labelledby="about-story-heading">
        <div className="sk-container">
          <div className="sk-about-story-grid">
            <div className="sk-about-story-media">
              <img src="/Seeds.png" alt="Packed seeds from the Intellimart range" />
            </div>
            <div className="sk-about-story-copy">
              <p className="sk-eyebrow mb-0">Our approach</p>
              <h2 id="about-story-heading" className="sk-section-title">
                A small catalogue, chosen with care.
              </h2>
              <p>
                We keep the range intentional: nutrient-rich seeds for the pantry,
                convenient protein bars for active days, and snacks for the hours
                between meals.
              </p>
              <p className="mb-0">
                Every product is presented with clear pack sizes, transparent pricing,
                and local cash-on-delivery checkout.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sk-about-range sk-section" aria-labelledby="about-range-heading">
        <div className="sk-container">
          <header className="sk-section-header text-center mx-auto">
            <p className="sk-eyebrow mb-0">What we sell</p>
            <h2 id="about-range-heading" className="sk-section-title">
              Three simple ways to shop
            </h2>
            <p className="sk-section-subtitle mx-auto">
              Start with the category that fits your routine.
            </p>
          </header>

          <div className="sk-about-range-grid">
            {range.map((item) => (
              <article className="sk-about-range-card" key={item.slug}>
                <div className="sk-about-range-media">
                  <img src={item.image} alt={item.name} loading="lazy" />
                </div>
                <div className="sk-about-range-body">
                  <h3>{item.name}</h3>
                  <p>{item.text}</p>
                  <Link className="btn btn-sk-primary" to={`/products?category=${item.slug}`}>
                    {item.cta}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sk-about-promises sk-section" aria-labelledby="about-promises-heading">
        <div className="sk-container">
          <div className="sk-about-promises-intro">
            <p className="sk-eyebrow mb-0">What you can expect</p>
            <h2 id="about-promises-heading" className="sk-section-title">
              Shopping that stays clear
            </h2>
            <p className="sk-section-subtitle">
              Our goal is to make healthy shopping feel trustworthy and easy, on desktop and mobile.
            </p>
          </div>

          <div className="sk-about-promise-grid">
            {promises.map((item) => (
              <article className="sk-about-promise-card" key={item.title}>
                <span className="sk-about-promise-icon" aria-hidden="true">
                  <i className={`bi ${item.icon}`} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sk-about-cta-section sk-section" aria-labelledby="about-cta-heading">
        <div className="sk-container">
          <div className="sk-about-cta">
            <p className="sk-eyebrow mb-0">Ready when you are</p>
            <h2 id="about-cta-heading">Start with one small choice</h2>
            <p>Find the seeds or bars that fit your routine.</p>
            <Link className="btn btn-sk-primary" to="/products">
              View all products
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;
