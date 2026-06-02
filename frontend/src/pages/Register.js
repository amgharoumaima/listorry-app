import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const INITIAL_FORM = {
  nom: '',
  prenom: '',
  email: '',
  password: '',
  confirmPassword: '',
  langue: 'fr',
};

// Minimum password length requirement
const MIN_PASSWORD_LENGTH = 8;

export default function Register() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleChange = (e) => {
    // Clear error on every keystroke so user gets instant feedback reset
    setError('');
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    if (!form.nom.trim() || !form.prenom.trim()) {
      return t('fill_all_fields') || 'Veuillez remplir tous les champs.';
    }
    if (!form.email.trim()) {
      return t('fill_all_fields') || 'Veuillez remplir tous les champs.';
    }
    if (form.password.length < MIN_PASSWORD_LENGTH) {
      return (
        t('password_too_short') ||
        `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`
      );
    }
    if (form.password !== form.confirmPassword) {
      return t('passwords_do_not_match') || 'Les mots de passe ne correspondent pas.';
    }
    return null; // null = no error
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Run all validations before touching the API
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      await register({
        nom: form.nom.trim(),
        prenom: form.prenom.trim(),
        email: form.email.trim(),
        password: form.password,
        langue: form.langue,
      });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || t('error_generic') || 'Erreur lors de l\'inscription.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 500, marginTop: '2rem' }}>
      <div className="card">
        <h2>{t('register')}</h2>

        {/* Error banner announced to screen readers */}
        {error && (
          <p role="alert" style={{ color: 'red' }}>
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate>

          {/* Last name */}
          <label htmlFor="nom">{t('nom')}</label>
          <input
            id="nom"
            name="nom"
            type="text"
            value={form.nom}
            onChange={handleChange}
            autoComplete="family-name"
            required
          />

          {/* First name */}
          <label htmlFor="prenom">{t('prenom')}</label>
          <input
            id="prenom"
            name="prenom"
            type="text"
            value={form.prenom}
            onChange={handleChange}
            autoComplete="given-name"
            required
          />

          {/* Email */}
          <label htmlFor="email">{t('email')}</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />

          {/* Password */}
          <label htmlFor="password">{t('password')}</label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            required
          />

          {/* Confirm password */}
          <label htmlFor="confirmPassword">{t('confirm_password')}</label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
            autoComplete="new-password"
            required
          />

          {/* Language selector — label linked via htmlFor */}
          <label htmlFor="langue">{t('language') || 'Langue'}</label>
          <select
            id="langue"
            name="langue"
            value={form.langue}
            onChange={handleChange}
          >
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>

          {/* Disabled while request is in flight to prevent duplicate submissions */}
          <button type="submit" disabled={loading}>
            {loading ? t('loading') || 'Chargement…' : t('register')}
          </button>
        </form>

        <p style={{ marginTop: '1rem' }}>
          {t('already_account') || 'Déjà un compte ?'}{' '}
          <Link to="/login">{t('login')}</Link>
        </p>
      </div>
    </div>
  );
}