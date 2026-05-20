import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import FloatingWhatsApp from './FloatingWhatsApp';
import ErrorBoundary from '../shared/ErrorBoundary';

const MainLayout = () => (
  <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
    {/* Skip to content */}
    <a
      href="#main-content"
      style={{
        position: 'absolute', top: '-60px', left: '1rem',
        background: 'var(--brand)', color: 'white',
        padding: '0.6rem 1.25rem', zIndex: 9999,
        fontFamily: 'var(--font-caps)', fontSize: '0.65rem',
        letterSpacing: '0.14em', textTransform: 'uppercase',
        transition: 'top 0.2s', textDecoration: 'none',
      }}
      onFocus={e => { e.currentTarget.style.top = '1rem'; }}
      onBlur={e => { e.currentTarget.style.top = '-60px'; }}
    >
      Skip to content
    </a>

    <Navbar />

    <main id="main-content" style={{ flex: 1 }}>
      <ErrorBoundary>
        <Outlet />
      </ErrorBoundary>
    </main>

    <Footer />
    <FloatingWhatsApp />
  </div>
);

export default MainLayout;
