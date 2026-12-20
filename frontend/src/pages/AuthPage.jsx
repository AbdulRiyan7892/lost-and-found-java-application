import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Compass, ArrowRight, Eye, EyeOff, ShieldCheck, MapPin, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthPage({ initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({
    username: '',
    fullName: '',
    password: '',
    contact: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleDemoFill = () => {
    setMode('login');
    setForm((prev) => ({ ...prev, username: 'demo', password: 'demo123' }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register' && !/^\d{10}$/.test(form.contact.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const user = await login({
          username: form.username.trim(),
          password: form.password,
        });
        showToast(`Welcome back, ${user.fullName || user.username}!`, 'success');
      } else {
        const user = await register({
          username: form.username.trim(),
          fullName: form.fullName.trim() || form.username.trim(),
          password: form.password,
          contact: form.contact.trim(),
        });
        showToast(`Account created! Welcome, ${user.fullName}.`, 'success');
      }
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <section className="auth-visual" aria-label="Campus Portal Overview">
        <div className="auth-visual-inner">
          <Link to="/" className="brand-mark brand-mark--light">
            <span className="brand-icon brand-icon--light">
              <Compass size={20} strokeWidth={2.2} />
            </span>
            <span className="brand-text">
              <span className="brand-title">MCE Lost &amp; Found</span>
              <span className="brand-subtitle">Malnad College of Engineering, Hassan</span>
            </span>
          </Link>

          <div className="auth-hero-copy">
            <h1>Reuniting campus belongings with their owners.</h1>
            <p>
              Lost a watch, ID card, or notebook on campus? Found someone’s keys near the library?
              Post a report in under a minute and connect directly over call or WhatsApp.
            </p>
          </div>

          <div className="auth-campus-card">
            <img src="/mce-hassan.jpeg" alt="Malnad College of Engineering Hassan main gate" />
            <div className="auth-campus-caption">
              <MapPin size={15} />
              <span>MCE Campus, Salagame Road, Hassan</span>
            </div>
          </div>

          <ul className="auth-points">
            <li><ShieldCheck size={16} /> Verified student reporting with JWT security</li>
            <li><Phone size={16} /> Instant direct call &amp; WhatsApp contact links</li>
          </ul>
        </div>
      </section>

      <section className="auth-form-pane">
        <div className="auth-card">
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab${mode === 'login' ? ' auth-tab--active' : ''}`}
              onClick={() => switchMode('login')}
              id="tab-login"
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab${mode === 'register' ? ' auth-tab--active' : ''}`}
              onClick={() => switchMode('register')}
              id="tab-register"
            >
              Create Account
            </button>
          </div>

          <div className="auth-heading">
            <h2>{mode === 'login' ? 'Welcome back' : 'Join the campus portal'}</h2>
            <p>
              {mode === 'login'
                ? 'Sign in to report lost or found items and manage your posts.'
                : 'Register once so students can reach you when an item turns up.'}
            </p>
          </div>

          {error && (
            <div className="form-alert" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="field">
              <label htmlFor="auth-username">Username</label>
              <input
                id="auth-username"
                name="username"
                type="text"
                autoComplete="username"
                placeholder="e.g. riyan.ahmed"
                value={form.username}
                onChange={handleChange}
                required
              />
            </div>

            {mode === 'register' && (
              <div className="field">
                <label htmlFor="auth-fullname">Full Name</label>
                <input
                  id="auth-fullname"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Your display name"
                  value={form.fullName}
                  onChange={handleChange}
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="auth-password">Password</label>
              <div className="input-with-action">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder={mode === 'login' ? 'Enter your password' : 'At least 6 characters'}
                  value={form.password}
                  onChange={handleChange}
                  required
                  minLength={mode === 'register' ? 6 : 1}
                />
                <button
                  type="button"
                  className="input-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div className="field">
                <label htmlFor="auth-contact">Mobile Number (10 digits)</label>
                <div className="phone-input">
                  <span className="phone-prefix">+91</span>
                  <input
                    id="auth-contact"
                    name="contact"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="9845012345"
                    value={form.contact}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        contact: e.target.value.replace(/\D/g, '').slice(0, 10),
                      }))
                    }
                    required
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn btn--primary btn--full btn--lg"
              disabled={submitting}
              id="auth-submit-btn"
            >
              <span>{submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
              {!submitting && <ArrowRight size={17} />}
            </button>
          </form>

          {mode === 'login' && (
            <div className="demo-hint">
              <span>Want to explore quickly?</span>
              <button type="button" className="text-link-btn" onClick={handleDemoFill} id="demo-fill-btn">
                Use demo account (demo / demo123)
              </button>
            </div>
          )}

          <div className="auth-back-link">
            <Link to="/">Browse reported items without signing in</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
