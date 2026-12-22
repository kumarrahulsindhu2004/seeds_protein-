import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const title = useMemo(
    () => (mode === 'register' ? 'Create your Intellimart account' : 'Welcome back to Intellimart'),
    [mode],
  );

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        await apiRequest('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            name: form.name,
            email: form.email,
            password: form.password,
            phone: form.phone || undefined,
          }),
        });
      }
      const nextUser = await login(form.email, form.password);
      const from = location.state?.from;
      navigate(from || (nextUser.role === 'ADMIN' ? '/admin' : '/user/profile'));
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="sk-section">
      <div className="sk-container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="card border-0 shadow-sm" style={{ borderRadius: '1rem' }}>
              <div className="card-body p-4 p-md-5">
                <p className="sk-eyebrow mb-2">Intellimart</p>
                <h1 className="h3 mb-2">{title}</h1>
                <p className="text-muted mb-4">
                  Seeds and protein bars for everyday nutrition.
                </p>

                {error ? (
                  <div className="alert alert-danger py-2" role="alert">
                    {error}
                  </div>
                ) : null}

                <form onSubmit={handleSubmit} className="vstack gap-3">
                  {mode === 'register' ? (
                    <div>
                      <label className="form-label" htmlFor="name">
                        Full name
                      </label>
                      <input
                        id="name"
                        name="name"
                        className="form-control"
                        value={form.name}
                        onChange={updateField}
                        required
                      />
                    </div>
                  ) : null}

                  <div>
                    <label className="form-label" htmlFor="email">
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      className="form-control"
                      value={form.email}
                      onChange={updateField}
                      required
                      autoComplete="email"
                    />
                  </div>

                  <div>
                    <label className="form-label" htmlFor="password">
                      Password
                    </label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      className="form-control"
                      value={form.password}
                      onChange={updateField}
                      required
                      minLength={6}
                      autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    />
                  </div>

                  {mode === 'register' ? (
                    <div>
                      <label className="form-label" htmlFor="phone">
                        Phone (optional)
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        className="form-control"
                        value={form.phone}
                        onChange={updateField}
                      />
                    </div>
                  ) : null}

                  <button className="btn btn-sk-primary w-100" type="submit" disabled={loading}>
                    {loading ? 'Please wait…' : mode === 'register' ? 'Register' : 'Login'}
                  </button>
                </form>

                <p className="mt-4 mb-0 text-center small">
                  {mode === 'register' ? (
                    <>
                      Already have an account?{' '}
                      <button type="button" className="btn btn-link p-0 align-baseline" onClick={() => setMode('login')}>
                        Login
                      </button>
                    </>
                  ) : (
                    <>
                      New here?{' '}
                      <button
                        type="button"
                        className="btn btn-link p-0 align-baseline"
                        onClick={() => setMode('register')}
                      >
                        Create account
                      </button>
                    </>
                  )}
                </p>

                <p className="mt-3 mb-0 text-center">
                  <Link to="/">Back to Home</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Login;
