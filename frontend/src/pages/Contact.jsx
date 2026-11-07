function Contact() {
  return (
    <section className="sk-section">
      <div className="sk-container" style={{ maxWidth: '40rem' }}>
        <p className="sk-eyebrow mb-2">Contact</p>
        <h1 className="sk-section-title">Talk to Seedora</h1>
        <p className="sk-section-subtitle mb-4">
          Questions about seeds, protein bars, or your order? Reach out anytime.
        </p>
        <ul className="list-unstyled vstack gap-3 mb-0">
          <li>
            <strong>Email</strong>
            <div className="text-muted">support@seedora.com</div>
          </li>
          <li>
            <strong>Phone</strong>
            <div className="text-muted">+91 98765 43210</div>
          </li>
          <li>
            <strong>Support hours</strong>
            <div className="text-muted">Mon–Sat, 10:00 AM – 6:00 PM</div>
          </li>
        </ul>
      </div>
    </section>
  );
}

export default Contact;
