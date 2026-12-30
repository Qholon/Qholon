import React, { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { Button } from './ui';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container-fluid">
        <a className="navbar-brand fw-bold" href="/">
          📦 Mattible ERP/CRM
        </a>
        <button
          className="navbar-toggler"
          type="button"
          onClick={() => setShowMenu(!showMenu)}
          aria-expanded={showMenu}
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse ${showMenu ? 'show' : ''}`}>
          <div className="ms-auto d-flex align-items-center gap-3">
            <div className="text-light">
              {user?.fullName} <small className="text-muted">({user?.role})</small>
            </div>
            <Button variant="outline" size="sm" onClick={() => { logout(); window.location.href = '/login'; }}>
              Logout
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

interface SidebarProps {
  collapsed?: boolean;
}

interface NavItem {
  label: string;
  href: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/', icon: '📊' },
  { label: 'Contacts', href: '/contacts', icon: '👥' },
  { label: 'Leads', href: '/leads', icon: '🎯' },
  { label: 'Opportunities', href: '/opportunities', icon: '💼' },
  { label: 'Orders', href: '/orders', icon: '📋' },
  { label: 'Invoices', href: '/invoices', icon: '💰' },
  { label: 'Products', href: '/products', icon: '📦' },
  { label: 'Services', href: '/services', icon: '🛠️' },
  { label: 'Inventory', href: '/inventory', icon: '📊' },
  { label: 'Suppliers', href: '/suppliers', icon: '🚚' },
  { label: 'Users', href: '/users', icon: '👤' },
  { label: 'Analytics', href: '/analytics', icon: '📈' },
];

export const Sidebar: React.FC<SidebarProps> = ({ collapsed = false }) => {
  const [activeNav, setActiveNav] = useState('/');

  return (
    <nav className={`bg-light border-end ${collapsed ? 'compact-sidebar' : ''}`} style={{ minHeight: 'calc(100vh - 56px)' }}>
      <div className="p-3">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className={`nav-link d-flex align-items-center gap-2 mb-2 ${activeNav === item.href ? 'active bg-primary text-white' : 'text-dark'}`}
            onClick={() => setActiveNav(item.href)}
            style={{ borderRadius: '0.25rem', padding: '0.5rem 1rem' }}
          >
            <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </a>
        ))}
      </div>
    </nav>
  );
};

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <div style={{ display: 'flex', flex: 1 }}>
        <Sidebar />
        <main style={{ flex: 1, overflow: 'auto' }}>
          <div className="container-fluid p-4">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
