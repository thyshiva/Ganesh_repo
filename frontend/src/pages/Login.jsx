import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const s = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#0f1117',
    padding: 24,
  },
  glow: {
    position: 'fixed', top: -200, left: '50%', transform: 'translateX(-50%)',
    width: 600, height: 600, borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  card: {
    width: '100%', maxWidth: 400,
    background: '#161820',
    border: '1px solid #1e2130',
    borderRadius: 20,
    padding: '36px 32px',
  },
  logoWrap: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 },
  logoDot: { width: 10, height: 10, borderRadius: '50%', background: '#6366f1' },
  logoText: { fontSize: 16, fontWeight: 600, color: '#e8e9ed' },
  heading: { fontSize: 22, fontWeight: 600, color: '#e8e9ed', marginBottom: 6, letterSpacing: '-0.03em' },
  subtext: { fontSize: 13, color: '#4b5563', marginBottom: 28 },
  label: { display: 'block', fontSize: 12, color: '#6b7280', marginBottom: 6, fontWeight: 500 },
  input: {
    width: '100%', padding: '10px 14px',
    background: '#0f1117',
    border: '1px solid #1e2130',
    borderRadius: 10,
    color: '#e8e9ed',
    fontSize: 14,
    fontFamily: 'inherit',
    outline: 'none',
    transition: 'border-color 0.15s',
    marginBottom: 16,
  },
  button: (loading) => ({
    width: '100%', padding: '11px',
    background: loading ? '#3730a3' : '#4f46e5',
    border: 'none', borderRadius: 10,
    color: '#fff', fontSize: 14, fontWeight: 500,
    cursor: loading ? 'not-allowed' : 'pointer',
    marginTop: 4,
    transition: 'background 0.15s',
    fontFamily: 'inherit',
  }),
  error: {
    background: '#ef444411',
    border: '1px solid #ef444433',
    borderRadius: 8,
    padding: '10px 14px',
    fontSize: 13,
    color: '#f87171',
    marginBottom: 16,
  },
  hint: {
    marginTop: 20,
    padding: '12px 14px',
    background: '#0f1117',
    borderRadius: 8,
    fontSize: 12,
    color: '#4b5563',
    lineHeight: 1.7,
  },
  hintTitle: { color: '#6b7280', fontWeight: 500, marginBottom: 4 },
  mono: { fontFamily: "'DM Mono', monospace", color: '#6366f1' },
};

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username.trim(), password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.glow} aria-hidden="true" />
      <div style={s.card}>
        <div style={s.logoWrap}>
          <span style={s.logoDot} />
          <span style={s.logoText}>Sprint Dashboard</span>
        </div>

        <h1 style={s.heading}>Sign in</h1>
        <p style={s.subtext}>Enter your credentials to access the leadership dashboard</p>

        {error && <div style={s.error} role="alert">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <label style={s.label} htmlFor="username">Username</label>
          <input
            id="username"
            style={s.input}
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="Enter username"
            autoComplete="username"
            autoFocus
            required
            onFocus={e => e.target.style.borderColor = '#4f46e5'}
            onBlur={e => e.target.style.borderColor = '#1e2130'}
          />

          <label style={s.label} htmlFor="password">Password</label>
          <input
            id="password"
            style={s.input}
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Enter password"
            autoComplete="current-password"
            required
            onFocus={e => e.target.style.borderColor = '#4f46e5'}
            onBlur={e => e.target.style.borderColor = '#1e2130'}
          />

          <button type="submit" style={s.button(loading)} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in →'}
          </button>
        </form>

        <div style={s.hint}>
          <div style={s.hintTitle}>Demo credentials</div>
          <div><span style={s.mono}>admin</span> / <span style={s.mono}>admin123</span></div>
          <div><span style={s.mono}>leadership</span> / <span style={s.mono}>lead123</span></div>
          <div><span style={s.mono}>pm</span> / <span style={s.mono}>pm123</span></div>
        </div>
      </div>
    </div>
  );
}
