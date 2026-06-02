import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [form, setForm]     = useState({ username: '', password: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const { login }   = useAuth();
  const navigate    = useNavigate();
  const location    = useLocation();

  // Message passed from RequireAuth / game pages
  const redirectMessage = location.state?.message || '';
  // Where to go after login (default: games hub)
  const from = location.state?.from?.pathname || '/games';

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.username, form.password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content" style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh' }}>
      <div style={{ width:'100%', maxWidth:420, padding:24 }}>
        <div className="card" style={{ padding:40 }}>

          <div style={{ textAlign:'center', marginBottom:32 }}>
            <div style={{ fontSize:'3rem', marginBottom:12 }}>🎮</div>
            <h1 style={{ fontFamily:'Orbitron', fontSize:'1.5rem', color:'var(--neon-blue)', marginBottom:8 }}>
              Player Login
            </h1>
            <p style={{ color:'var(--text-muted)', fontSize:'0.9rem' }}>
              Sign in to play games and track your scores
            </p>
          </div>

          {/* Redirect message from game pages */}
          {redirectMessage && (
            <div className="alert" style={{
              background:'rgba(255,215,0,0.10)', border:'1px solid rgba(255,215,0,0.35)',
              color:'var(--solar-yellow)', borderRadius:8, padding:'10px 14px',
              marginBottom:18, fontSize:'0.88rem', display:'flex', gap:8, alignItems:'center',
            }}>
              <span>🔐</span> {redirectMessage}
            </div>
          )}

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Username</label>
              <input className="form-input" type="text" name="username"
                value={form.username} onChange={handleChange}
                placeholder="Enter your username" required autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" name="password"
                value={form.password} onChange={handleChange}
                placeholder="Enter your password" required />
            </div>
            <button type="submit" className="btn btn-primary"
              style={{ width:'100%', marginTop:8 }} disabled={loading}>
              {loading ? 'Logging in…' : '🚀 Login'}
            </button>
          </form>

          {/* Demo credentials */}
          <div style={{
            marginTop:20, padding:'12px 14px',
            background:'rgba(0,207,255,0.05)', borderRadius:8,
            border:'1px solid rgba(0,207,255,0.12)',
          }}>
            <p style={{ color:'var(--text-muted)', fontSize:'0.82rem', textAlign:'center' }}>
              Demo: <strong style={{ color:'var(--neon-blue)' }}>demo_student</strong>
              {' / '}
              <strong style={{ color:'var(--neon-blue)' }}>demo123</strong>
            </p>
          </div>

          <p style={{ textAlign:'center', marginTop:22, color:'var(--text-muted)', fontSize:'0.9rem' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color:'var(--neon-green)', textDecoration:'none', fontWeight:600 }}>
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
