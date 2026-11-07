const items = [
  {
    icon: 'bi-award',
    title: 'Premium Quality',
    text: 'Carefully selected ingredients.',
  },
  {
    icon: 'bi-truck',
    title: 'Fast & Reliable',
    text: 'Convenient local delivery.',
  },
  {
    icon: 'bi-shield-check',
    title: 'Secure Shopping',
    text: 'Safe and simple checkout.',
  },
  {
    icon: 'bi-cash-coin',
    title: 'COD Available',
    text: 'Pay when your order arrives.',
  },
];

function TrustStrip() {
  return (
    <section className="sk-trust-strip sk-section-sm" aria-label="Shopping benefits">
      <div className="sk-container">
        <div className="row g-3 g-lg-4">
          {items.map((item) => (
            <div className="col-6 col-lg-3" key={item.title}>
              <div className="sk-trust-item">
                <span className="sk-trust-icon" aria-hidden="true">
                  <i className={`bi ${item.icon}`} />
                </span>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.text}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TrustStrip;
