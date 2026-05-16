import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const styles = {
  nav: {
    height: 56,
    background: '#161820',
    borderBottom: '1px solid #1e2130',
    display: 'flex',
    alignItems: 'center',
    padding: '0 24px',
    gap: 0,
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  brand: {
    display: 'flex', alignItems: 'center', gap: 10, marginRight: 32,
    textDecoration: 'none',
  },
  brandDot: {
    width: 8, height: 8, borderRadius: '50%', background: '#6366f1',
  },
  brandText: {
    fontSize: 15, fontWeight: 600, color: '#e8e9ed', letterSpacing: '-0.02em',
  },
  links: { display: 'flex', gap: 2, flex: 1 },
  link: (active) => ({
    fontSize: 13,
    padding: '6px 14px',
    borderRadius: 8,
    textDecoration: 'none',
    color: active ? '#e8e9ed' : '#6b7280',
    background: active ? '#1e2130' : 'transparent',
    fontWeight: active ? 500 : 400,
    transition: 'all 0.15s',
  }),
  user: {
    display: 'flex', alignItems: 'center', gap: 10, marginLeft: 'auto',
  },
  avatar: {
    width: 30, height: 30, borderRadius: '50%',
    background: '#3730a3', color: '#a5b4fc',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 11, fontWeight: 600,
  },
  userName: { fontSize: 13, color: '#9ca3af' },
  logoutBtn: {
    fontSize: 12, padding: '5px 12px',
    background: 'transparent', border: '1px solid #2a2d3a',
    borderRadius: 6, color: '#6b7280', cursor: 'pointer',
  },
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <Link to="/dashboard" style={styles.brand}>
        <span style={styles.brandDot} />
        <span style={styles.brandText}>Sprint Dashboard</span>
      </Link>

      <div style={styles.links}>
        <Link to="/dashboard" style={styles.link(location.pathname === '/dashboard' || location.pathname === '/')}>
          Dashboard
        </Link>
        <Link to="/report" style={styles.link(location.pathname === '/report')}>
          Status Report
        </Link>
      </div>

      <div style={styles.user}>
        <div style={styles.avatar}>{user?.avatar || user?.name?.[0] || 'U'}</div>
        <span style={styles.userName}>{user?.name}</span>
        <button style={styles.logoutBtn} onClick={handleLogout}>Sign out</button>
      </div>
    </nav>
  );
}
