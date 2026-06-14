import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Briefcase, User, LogOut, Menu, X, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <BookOpen size={28} style={{ color: 'var(--color-primary)' }} />
        <span>SmartLearn</span>
      </Link>

      {/* Hamburger Menu Icon for Mobile */}
      <div className="mobile-toggle" style={{ display: 'none', cursor: 'pointer' }} onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </div>

      <div className={`nav-links ${isOpen ? 'open' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        {user ? (
          <>
            <Link to="/" className={`btn btn-secondary ${isActive('/')}`} style={{ border: 'none', padding: '6px 12px' }}>
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </Link>
            
            {user.role === 'student' && (
              <Link to="/jobs" className={`btn btn-secondary ${isActive('/jobs')}`} style={{ border: 'none', padding: '6px 12px' }}>
                <Briefcase size={18} />
                <span>Job Portal</span>
              </Link>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderLeft: '1px solid var(--border-color)', paddingLeft: '24px' }}>
              <span className={`badge badge-${user.role}`}>
                {user.role}
              </span>
              <Link to="/profile" className="flex-center" style={{ gap: '8px', color: 'var(--text-primary)' }}>
                <img 
                  src={user.profile?.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6366f1&color=fff&size=48`} 
                  alt="Avatar" 
                  style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--color-primary)' }}
                  onError={(e) => { 
                    e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6366f1&color=fff&size=48`; 
                  }}
                />
                <span style={{ fontWeight: 500 }}>{user.name}</span>
              </Link>
              <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '6px 10px', border: 'none', color: 'var(--color-error)' }} title="Logout">
                <LogOut size={18} />
              </button>
            </div>
          </>
        ) : (
          <>
            <Link to="/login" style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-primary)', marginRight: '8px' }}>Login</Link>
            <Link to="/register" className="btn btn-primary" style={{ padding: '8px 16px' }}>Get Started</Link>
          </>
        )}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .mobile-toggle {
            display: block !important;
          }
          .nav-links {
            display: ${isOpen ? 'flex' : 'none'} !important;
            flex-direction: column;
            position: absolute;
            top: 60px;
            left: 0;
            right: 0;
            background-color: var(--bg-secondary);
            border-bottom: 1px solid var(--border-color);
            padding: 20px;
            align-items: flex-start !important;
            gap: 16px !important;
          }
          .nav-links div {
            border-left: none !important;
            padding-left: 0 !important;
            flex-direction: column;
            align-items: flex-start !important;
            width: 100%;
            gap: 16px !important;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
