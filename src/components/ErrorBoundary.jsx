import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ERROR STACK:', error?.stack);
    console.error('COMPONENT STACK:', errorInfo?.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          fontFamily: 'Inter, system-ui, sans-serif',
          background: '#0b132b',
          color: '#ffffff',
          textAlign: 'center'
        }}>
          <h2 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 12px 0' }}>
            Application Refresh Notice
          </h2>
          <p style={{ maxWidth: '500px', fontSize: '14px', color: '#94a3b8', margin: '0 0 20px 0', lineHeight: 1.6 }}>
            A temporary display error occurred while rendering. Click below to reload the clean interface.
          </p>
          <button
            onClick={() => {
              this.setState({ hasError: false });
              window.location.reload();
            }}
            style={{
              padding: '12px 24px',
              borderRadius: '999px',
              background: 'linear-gradient(135deg, #00C6FF 0%, #0072FF 100%)',
              color: '#ffffff',
              border: 'none',
              fontSize: '14px',
              fontWeight: 650,
              cursor: 'pointer'
            }}
          >
            Reload Website
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

