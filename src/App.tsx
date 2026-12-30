import React, { useEffect, useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { Layout } from '@/components/Layout';
import { LoginPage, RegisterPage } from '@/pages/Auth';
import { Dashboard } from '@/pages/Dashboard';
import { ContactsPage } from '@/pages/Contacts';
import { LeadsPage } from '@/pages/Leads';
import { OpportunitiesPage } from '@/pages/Opportunities';
import { OrdersPage } from '@/pages/Orders';
import { InvoicesPage } from '@/pages/Invoices';
import { ProductsPage } from '@/pages/Products';
import { ServicesPage } from '@/pages/Services';
import { InventoryPage } from '@/pages/Inventory';
import { SuppliersPage } from '@/pages/Suppliers';
import { UsersPage } from '@/pages/Users';
import { AnalyticsPage } from '@/pages/Analytics';
import './App.css';

type PageType = 'login' | 'register' | 'dashboard' | 'contacts' | 'leads' | 'opportunities' | 'orders' | 'invoices' | 'products' | 'services' | 'inventory' | 'suppliers' | 'users' | 'analytics';

const App: React.FC = () => {
  const { user, accessToken } = useAuth();
  const [currentPage, setCurrentPage] = useState<PageType>('dashboard');

  // Route based on URL
  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/login') setCurrentPage('login');
    else if (path === '/register') setCurrentPage('register');
    else if (path === '/contacts') setCurrentPage('contacts');
    else if (path === '/leads') setCurrentPage('leads');
    else if (path === '/opportunities') setCurrentPage('opportunities');
    else if (path === '/orders') setCurrentPage('orders');
    else if (path === '/invoices') setCurrentPage('invoices');
    else if (path === '/products') setCurrentPage('products');
    else if (path === '/services') setCurrentPage('services');
    else if (path === '/inventory') setCurrentPage('inventory');
    else if (path === '/suppliers') setCurrentPage('suppliers');
    else if (path === '/users') setCurrentPage('users');
    else if (path === '/analytics') setCurrentPage('analytics');
    else setCurrentPage('dashboard');
  }, []);

  // Redirect logic
  if (!accessToken || !user) {
    if (currentPage === 'register') {
      return <RegisterPage />;
    }
    return <LoginPage />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'contacts':
        return <ContactsPage />;
      case 'leads':
        return <LeadsPage />;
      case 'opportunities':
        return <OpportunitiesPage />;
      case 'orders':
        return <OrdersPage />;
      case 'invoices':
        return <InvoicesPage />;
      case 'products':
        return <ProductsPage />;
      case 'services':
        return <ServicesPage />;
      case 'inventory':
        return <InventoryPage />;
      case 'suppliers':
        return <SuppliersPage />;
      case 'users':
        return <UsersPage />;
      case 'analytics':
        return <AnalyticsPage />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout>
      {renderPage()}
    </Layout>
  );
};

export default App;
