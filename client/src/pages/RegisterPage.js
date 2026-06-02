import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const [form,    setForm]    = useState({ username: '', password: '', confirmPassword: '', email: '' });
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const u = form.username.trim();
    if (!u)                             return 'Username is required.';
    if (u.length < 3)                   return 'Username must be at least 3 characters.';
    if (u.length > 50)                  return 'Username must be under 50 characters.';
    if (!/^[a-zA-Z0-9_-]+$/.test(u))   return 'Username can only contain letters, numbers, underscores and hyphens.';
    if (!form.password)                 return 'Password is required.';
    if (form.password.length < 6)       return 'Password must be at least 6 characters.';
    if (form.password !== form.confirmPassword) return 'Passwords do not match.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const validationError = validate();
    if (validationError) return setError(validationError);

    setLoading(true);
    try {
      await register(form.username.trim(), form.password, form.email.trim() || undefined);
      setSuccess('Account created! Redirecting…');
      setTimeout(() => navigate('/games'), 1000);
    } catch (err) {
      // Show the actual server message if available
      const msg = err?.response?.data?.message || err?.message || null;
      if (msg) {
        setError(msg);
      } else {
        setError('Registration failed. Please check that the server is running and the database is set up correctly.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div style={{ width: '100%', maxWidth: 460, padding: 24 }}>
        <div className="card" style={{ padding: 40 }}>

          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{ fontSize: '3rem', marginBottom: 10 }}>🌱</div>
            <h1 style={{ fontFamily: 'Orbitron', fontSize: '1.5rem', color: 'var(--neon-green)', marginBottom: 8 }}>
              Create Account
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Join the AgriTech learning platform
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="alert alert-error" style={{ marginBottom: 18, lineHeight: 1.5 }}>
              ⚠️ {error}
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="alert alert-success" style={{ marginBottom: 18 }}>
              ✅ {success}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Username */}
            <div className="form-group">
              <label className="form-label">Username *</label>
              <input
                className="form-input"
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Min 3 chars · letters, numbers, _ -"
                autoComplete="username"
                required
              />
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label">Email (optional)</label>
              <input
                className="form-input"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="your@email.com"
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label">Password *</label>
              <input
                className="form-input"
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                autoComplete="new-password"
                required
              />
            </div>

            {/* Confirm password */}
            <div className="form-group">
              <label className="form-label">Confirm Password *</label>
              <input
                className="form-input"
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Repeat your password"
                autoComplete="new-password"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 10 }}
              disabled={loading}
            >
              {loading ? '⏳ Creating account…' : '🚀 Create Account'}
            </button>
          </form>

          {/* Troubleshooting hint shown only when there is an error */}
          {error && (
            <div style={{
              marginTop: 16, padding: '12px 14px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 8, fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.6,
            }}>
              <strong style={{ color: 'var(--text-bright)' }}>Troubleshooting tips:</strong>
              <ul style={{ margin: '6px 0 0 16px', paddingLeft: 0 }}>
                <li>Make sure the backend server is running on port 5000</li>
                <li>Make sure MySQL is running and <code style={{ color: 'var(--neon-blue)' }}>agritech_db</code> exists</li>
                <li>Run <code style={{ color: 'var(--neon-blue)' }}>database.sql</code> in MySQL Workbench if you haven't already</li>
                <li>Check <code style={{ color: 'var(--neon-blue)' }}>server/.env</code> — DB_PASSWORD must match your MySQL password</li>
              </ul>
            </div>
          )}

          <p style={{ textAlign: 'center', marginTop: 22, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--neon-blue)', textDecoration: 'none', fontWeight: 600 }}>
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
