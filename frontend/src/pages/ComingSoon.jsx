import { Link, useLocation } from 'react-router-dom';

function ComingSoon() {
  const location = useLocation();

  return (
    <section className="sk-section">
      <div className="sk-container text-center py-5">
        <p className="sk-eyebrow mb-2">Intellimart</p>
        <h1 className="sk-section-title">Page coming soon</h1>
        <p className="sk-section-subtitle mx-auto mb-4">
          The <code>{location.pathname}</code> page will be built next. For now,
          explore the Home experience.
        </p>
        <Link className="btn btn-sk-primary" to="/">
          Back to Home
        </Link>
      </div>
    </section>
  );
}

export default ComingSoon;
