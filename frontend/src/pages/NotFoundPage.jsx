import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';

const NotFoundPage = () => (
  <main className="page-enter" style={{
    minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '8rem 2rem', textAlign: 'center',
  }}>
    <div>
      <p style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(5rem, 15vw, 10rem)', color: 'var(--brand-light)', lineHeight: 1, fontWeight: 300, fontStyle: 'italic' }}>
        404
      </p>
      <div className="brand-rule brand-rule-center" />
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', color: 'var(--charcoal)', fontWeight: 400, margin: '1.5rem 0 1rem' }}>
        This page doesn't exist
      </h1>
      <p style={{ color: 'var(--text-muted)', maxWidth: '380px', margin: '0 auto 2.5rem', lineHeight: 1.8, fontSize: '0.9rem' }}>
        Looks like this page took a day off 🌸 Let's get you back to the good stuff.
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to="/shop" className="btn btn-brand">
          Browse Collections <ArrowRight size={14} />
        </Link>
        <Link to="/" className="btn btn-outline">
          Go Home
        </Link>
      </div>
    </div>
  </main>
);

export default NotFoundPage;
