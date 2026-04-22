import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="glass-nav sticky top-0 z-50">
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '8px',
            background: 'linear-gradient(135deg, #f4a261, #e07b2a)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '16px'
          }}>⚡</div>
          <span style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', fontWeight: '700', color: '#f0ece4' }}>
            WebCraft<span style={{ color: '#f4a261' }}>.</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {user ? (
            <>
              {user.role === 'vendor' && (
                <>
                  <NavLink to="/vendor/dashboard" active={isActive('/vendor/dashboard')}>Dashboard</NavLink>
                  <NavLink to="/vendor/post-project" active={isActive('/vendor/post-project')}>Post Project</NavLink>
                </>
              )}
              {user.role === 'developer' && (
                <>
                  <NavLink to="/developer/marketplace" active={isActive('/developer/marketplace')}>Marketplace</NavLink>
                  <NavLink to="/developer/profile" active={isActive('/developer/profile')}>My Profile</NavLink>
                </>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: '0.5rem' }}>
                <div style={{
                  padding: '0.3rem 0.85rem',
                  background: 'rgba(244,162,97,0.1)',
                  border: '1px solid rgba(244,162,97,0.2)',
                  borderRadius: '20px',
                  fontSize: '0.8rem',
                  color: '#f4a261',
                  fontWeight: '600',
                  textTransform: 'capitalize'
                }}>
                  {user.name?.split(' ')[0]}
                </div>
                <button onClick={handleLogout} className="btn-ghost" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <>
              <NavLink to="/login" active={isActive('/login')}>Sign In</NavLink>
              <Link to="/register">
                <button className="btn-accent" style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}>
                  Get Started
                </button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

const NavLink = ({ to, children, active }) => (
  <Link to={to} style={{ textDecoration: 'none' }}>
    <span style={{
      padding: '0.4rem 0.85rem',
      borderRadius: '8px',
      fontSize: '0.9rem',
      fontWeight: '500',
      color: active ? '#f4a261' : 'rgba(240,236,228,0.7)',
      background: active ? 'rgba(244,162,97,0.1)' : 'transparent',
      transition: 'all 0.2s',
      cursor: 'pointer',
      display: 'inline-block',
    }}
    onMouseEnter={e => { if (!active) e.target.style.color = '#f0ece4'; }}
    onMouseLeave={e => { if (!active) e.target.style.color = 'rgba(240,236,228,0.7)'; }}
    >
      {children}
    </span>
  </Link>
);

export default Navbar;
