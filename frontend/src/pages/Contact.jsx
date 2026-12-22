import '../styles/contact.css';

const details = [
  {
    icon: 'bi-envelope',
    label: 'Email',
    value: 'support@intellimart.com',
    href: 'mailto:support@intellimart.com',
  },
  {
    icon: 'bi-telephone',
    label: 'Phone',
    value: '+91 98765 43210',
    href: 'tel:+919876543210',
  },
  {
    icon: 'bi-clock',
    label: 'Support hours',
    value: 'Mon–Sat, 10:00 AM – 6:00 PM',
  },
];

function Contact() {
  return (
    <div className="sk-contact">
      <section className="sk-contact-hero" aria-labelledby="contact-heading">
        <div className="sk-container">
          <div className="sk-contact-hero-grid">
            <div className="sk-contact-hero-copy">
              <span className="sk-badge">CONTACT</span>
              <h1 id="contact-heading">
                Talk to
                <span>Intellimart</span>
              </h1>
              <p>
                Questions about seeds, protein bars, or your order? Reach out anytime.
              </p>
              <div className="sk-contact-hero-actions">
                <a className="btn btn-sk-primary" href="mailto:support@intellimart.com">
                  Email us
                </a>
                <a className="btn btn-sk-outline" href="tel:+919876543210">
                  Call us
                </a>
              </div>
            </div>

            <div className="sk-contact-hero-visual">
              <div className="sk-contact-hero-frame">
                <img
                  src="/contact-hero-support.jpg"
                  alt="Intellimart customer support specialist"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sk-contact-details" aria-label="Contact details">
        <div className="sk-container">
          <ul className="sk-contact-grid">
            {details.map((item) => (
              <li key={item.label}>
                <article className="sk-contact-card">
                  <span className="sk-contact-icon" aria-hidden="true">
                    <i className={`bi ${item.icon}`} />
                  </span>
                  <h2>{item.label}</h2>
                  {item.href ? (
                    <a href={item.href}>{item.value}</a>
                  ) : (
                    <p>{item.value}</p>
                  )}
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

export default Contact;
