import { useId, useState } from 'react';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Newsletter subscription UI.
 * No backend newsletter endpoint exists yet — keep submitNewsletter() ready for future API wiring.
 */
async function submitNewsletter(/* email */) {
  // Future: return apiRequest('/api/newsletter', { method: 'POST', body: JSON.stringify({ email }) });
  throw new Error('Newsletter signup is not available yet. Please check back soon.');
}

function Newsletter() {
  const inputId = useId();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    const value = email.trim();
    if (!value) {
      setError('Please enter your email address.');
      return;
    }
    if (!EMAIL_PATTERN.test(value)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await submitNewsletter(value);
      setMessage('You are subscribed. Thank you!');
      setEmail('');
    } catch (err) {
      setError(err.message || 'Could not subscribe right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="sk-newsletter" aria-labelledby="newsletter-heading">
      <div className="sk-container">
        <div className="sk-newsletter-banner">
          <div className="sk-newsletter-deco" aria-hidden="true">
            <span className="sk-newsletter-blob sk-newsletter-blob-a" />
            <span className="sk-newsletter-blob sk-newsletter-blob-b" />
            <svg className="sk-newsletter-leaf sk-newsletter-leaf-a" viewBox="0 0 64 64" fill="none">
              <path
                d="M12 44C20 28 36 18 52 14C48 30 38 42 22 50C18 48 14 46 12 44Z"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path d="M22 50C30 38 40 28 52 14" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            <svg className="sk-newsletter-leaf sk-newsletter-leaf-b" viewBox="0 0 48 48" fill="none">
              <circle cx="12" cy="18" r="2.2" fill="currentColor" />
              <circle cx="22" cy="12" r="1.6" fill="currentColor" />
              <circle cx="30" cy="22" r="2" fill="currentColor" />
              <circle cx="18" cy="28" r="1.4" fill="currentColor" />
            </svg>
          </div>

          <div className="sk-newsletter-grid">
            <div className="sk-newsletter-copy-col">
              <p className="sk-newsletter-label">Intellimart community</p>
              <h2 id="newsletter-heading" className="sk-newsletter-title">
                A little goodness,
                <span>straight to your inbox.</span>
              </h2>
              <p className="sk-newsletter-copy">
                Discover new products, everyday nutrition ideas and exclusive updates from Intellimart.
              </p>
              <p className="sk-newsletter-pillars">
                Good food · Better habits · Everyday wellness
              </p>
            </div>

            <div className="sk-newsletter-panel">
              <h3 className="sk-newsletter-panel-title">Stay connected with Intellimart</h3>
              <p className="sk-newsletter-panel-copy">
                Be the first to hear about new arrivals and special updates.
              </p>

              <form className="sk-newsletter-form" onSubmit={handleSubmit} noValidate>
                <label className="visually-hidden" htmlFor={inputId}>
                  Enter your email address
                </label>
                <input
                  id={inputId}
                  type="email"
                  name="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (error) {
                      setError('');
                    }
                    if (message) {
                      setMessage('');
                    }
                  }}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  disabled={submitting}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error || message ? 'newsletter-feedback' : undefined}
                />
                <button type="submit" className="sk-newsletter-btn" disabled={submitting}>
                  {submitting ? 'Please wait…' : (
                    <>
                      Subscribe
                      <i className="bi bi-arrow-right" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>

              {error || message ? (
                <p
                  id="newsletter-feedback"
                  className={`sk-newsletter-feedback${error ? ' is-error' : ' is-success'}`}
                  role="status"
                >
                  {error || message}
                </p>
              ) : (
                <p className="sk-newsletter-note">Occasional updates. No unnecessary emails.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Newsletter;
