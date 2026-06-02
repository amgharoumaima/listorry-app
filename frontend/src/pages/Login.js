import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Clear previous error on each new attempt
    setError('');

    // Basic client-side validation before hitting the API
    if (!email || !password) {
      setError(t('fill_all_fields') || 'Veuillez remplir tous les champs.');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de connexion');
    } finally {
      // Always re-enable the button whether login succeeded or failed
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 400, marginTop: '3rem' }}>
      <div className="card">
        <h2>{t('login')}</h2>

        {/* Error banner */}
        {error && (
          <p role="alert" style={{ color: 'red' }}>
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Label linked to input via htmlFor / id for accessibility */}
          <label htmlFor="email">{t('email')}</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="password">{t('password')}</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          {/* Disabled while request is in flight to prevent duplicate submissions */}
          <button type="submit" disabled={loading}>
            {loading ? t('loading') || 'Chargement…' : t('login')}
          </button>
        </form>

        <p style={{ marginTop: '1rem' }}>
          {t('no_account')} <Link to="/register">{t('register')}</Link>
        </p>

        {/*
          Google login button is intentionally commented out until OAuth is implemented.
          To implement: use @react-oauth/google or a Firebase/Auth0 provider.
          Never ship a placeholder alert() to production.

          <button style={{ background: '#db4437', marginTop: '1rem' }} onClick={handleGoogleLogin}>
            {t('google_login')}
          </button>
        */}
      </div>
    </div>
  );
}