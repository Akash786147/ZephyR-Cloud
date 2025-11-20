import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiLogOut, FiGrid, FiPlus, FiActivity } from 'react-icons/fi';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#1a1a1a', color: 'white', fontFamily: "'Montserrat', sans-serif" }}>
      
      {/* Sidebar */}
      <aside style={{ width: '260px', backgroundColor: '#000', borderRight: '1px solid #333', padding: '24px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ marginBottom: '40px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, #03a9f4, #01579b)', borderRadius: '6px' }} />
          <span style={{ fontSize: '20px', fontWeight: 700, letterSpacing: '1px' }}>ZephyR</span>
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <NavLink to="/dashboard" icon={<FiGrid />} label="Dashboard" />
          <NavLink to="/deploy" icon={<FiPlus />} label="New Deployment" />
          <NavLink to="/activity" icon={<FiActivity />} label="Activity" />
        </nav>

        <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid #333' }}>
          <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>
              {(user?.name?.charAt(0) || '?').toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 600 }}>{user?.name}</div>
              <div style={{ fontSize: '12px', opacity: 0.5 }}>{user?.email}</div>
            </div>
          </div>
          <button onClick={logout} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px', backgroundColor: 'transparent', border: 'none', color: '#ff4444', cursor: 'pointer', fontSize: '14px' }}>
            <FiLogOut /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px' }}>
          {children}
        </div>
      </main>
    </div>
  );
}

function NavLink({ to, icon, label }: { to: string, icon: React.ReactNode, label: string }) {
  return (
    <Link to={to} style={{ 
      display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', 
      color: 'rgba(255,255,255,0.8)', textDecoration: 'none', borderRadius: '8px',
      transition: 'all 0.2s'
    }}
    onMouseOver={(e) => { e.currentTarget.style.backgroundColor = 'rgba(3, 169, 244, 0.1)'; e.currentTarget.style.color = '#03a9f4'; }}
    onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.8)'; }}
    >
      {icon}
      <span style={{ fontWeight: 500 }}>{label}</span>
    </Link>
  );
}

