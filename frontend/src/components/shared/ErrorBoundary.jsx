import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[Vibhinta ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '4rem 2rem',
          textAlign: 'center',
          background: 'var(--ivory-warm)',
          border: '1px solid var(--border)',
          borderRadius: '4px',
          margin: '2rem 0',
        }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🌸</div>
          <h3 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.5rem',
            color: 'var(--brand)',
            fontStyle: 'italic',
            marginBottom: '0.75rem',
          }}>
            Something went wrong
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            This section could not be loaded. Please refresh the page.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="btn btn-brand"
          >
            Refresh Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
