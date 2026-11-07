const points = [
  {
    icon: 'bi-basket',
    title: 'Easy Ordering',
    text: 'Browse products, choose your pack size and checkout with clarity.',
  },
  {
    icon: 'bi-wallet2',
    title: 'COD Available',
    text: 'Pay when your order arrives — simple and familiar.',
  },
  {
    icon: 'bi-headset',
    title: 'Responsive Support',
    text: 'Reach us when you need help with products or orders.',
  },
  {
    icon: 'bi-patch-check',
    title: 'Focused Catalogue',
    text: 'A considered selection of seeds and protein bars.',
  },
];

function CustomerTrust() {
  return (
    <section className="sk-customer-trust" aria-labelledby="trust-heading">
      <div className="sk-container sk-shop-wrap">
        <header className="sk-shop-header text-center mx-auto">
          <p className="sk-eyebrow mb-0">A better way to shop</p>
          <h2 id="trust-heading" className="sk-section-title">
            Good Nutrition. Simple Shopping.
          </h2>
          <p className="sk-section-subtitle mx-auto">
            From browsing to delivery, we keep the experience straightforward.
          </p>
        </header>

        <div className="row g-4 sk-shop-grid">
          {points.map((point) => (
            <div className="col-6 col-xl-3" key={point.title}>
              <article className="sk-customer-trust-item">
                <span className="sk-shop-icon" aria-hidden="true">
                  <i className={`bi ${point.icon}`} />
                </span>
                <h3>{point.title}</h3>
                <p>{point.text}</p>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CustomerTrust;
