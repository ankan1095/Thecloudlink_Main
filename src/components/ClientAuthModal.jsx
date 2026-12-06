import React, { useState } from 'react';
import { getProjectByCode } from '../data/projectsStore';

export default function ClientAuthModal({ isOpen, onClose, onLoginSuccess, onOpenAdmin }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const cleanCode = code.trim();
    if (!cleanCode) {
      setError('Please enter your assigned Client Code.');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const found = getProjectByCode(cleanCode);
      if (found) {
        // Save to localStorage for session persistence
        try {
          localStorage.setItem('tcl_active_client_code', found.clientCode);
        } catch (err) {
          console.warn('Session storage write skipped:', err);
        }
        setLoading(false);
        setCode('');
        setError('');
        onLoginSuccess(found);
      } else {
        setLoading(false);
        setError(`No active project found with code "${cleanCode}". Please verify your code or contact Supriyo Naskar.`);
      }
    }, 250);
  };

  const handleFillDemo = () => {
    setCode('DEMO-TCL-2026');
    setError('');
  };

  return (
    <div 
      className="ovs-modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(16px, 4vw, 32px)'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-auth-title"
    >
      <div 
        className="ovs-auth-card"
        style={{
          width: '100%',
          maxWidth: '480px',
          background: 'var(--ovs-card)',
          border: '1px solid var(--ovs-line)',
          borderRadius: '24px',
          boxShadow: '0 32px 80px -16px rgba(0, 0, 0, 0.35)',
          overflow: 'hidden',
          backdropFilter: 'blur(20px)',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Header Bar */}
        <div 
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--ovs-line)',
            background: 'color-mix(in oklab, var(--ovs-paper) 70%, transparent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div 
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #00C6FF 0%, #0072FF 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                fontWeight: 800
              }}
            >
              CL
            </div>
            <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--ovs-ink)' }}>
              Client Portal Access
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'var(--ovs-paper)',
              border: '1px solid var(--ovs-line)',
              color: 'var(--ovs-ink)',
              fontSize: '14px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            ✕
          </button>
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSubmit} style={{ padding: '28px 24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
              <span style={{ fontSize: '10.5px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#0284c7', background: 'rgba(2, 132, 199, 0.12)', padding: '2px 8px', borderRadius: '6px' }}>
                Frontend Prototype Mode
              </span>
            </div>
            <h3 id="client-auth-title" style={{ fontSize: '20px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '0 0 6px 0', letterSpacing: '-0.02em' }}>
              Sign In to Your Project
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.5 }}>
              Enter your individual project code to view live deliverables, milestone status (40/40/20), staging demo links, and daily engineering activity logs.
            </p>
          </div>

          {/* Client Code Input */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label 
              htmlFor="tcl-client-code-input"
              style={{ fontSize: '12.5px', fontWeight: 650, color: 'var(--ovs-ink)', letterSpacing: '0.02em' }}
            >
              Authorized Client Code
            </label>
            <input
              id="tcl-client-code-input"
              type="text"
              autoFocus
              placeholder="e.g. DEMO-TCL-2026"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (error) setError('');
              }}
              style={{
                height: '46px',
                padding: '0 16px',
                borderRadius: '12px',
                border: error ? '1px solid #ef4444' : '1px solid var(--ovs-line)',
                background: 'var(--ovs-paper)',
                color: 'var(--ovs-ink)',
                fontSize: '14px',
                fontFamily: 'monospace',
                outline: 'none',
                transition: 'border-color 0.2s'
              }}
            />

            {error && (
              <span style={{ fontSize: '12px', color: '#ef4444', lineHeight: 1.4 }}>
                {error}
              </span>
            )}
          </div>

          {/* Quick Demo Code Suggestion */}
          <div 
            style={{
              padding: '12px 14px',
              borderRadius: '10px',
              background: 'color-mix(in oklab, var(--ovs-paper) 60%, transparent)',
              border: '1px dashed var(--ovs-line)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '14px' }}>💡</span>
              <span style={{ fontSize: '12px', color: 'var(--ovs-ink2)' }}>
                Exploring? Try our sample demo:
              </span>
            </div>
            <button
              type="button"
              onClick={handleFillDemo}
              style={{
                background: 'rgba(0, 114, 255, 0.12)',
                color: '#0072FF',
                border: 'none',
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'monospace'
              }}
            >
              DEMO-TCL-2026
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="ovs-btn"
            style={{
              height: '46px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #00C6FF 0%, #0072FF 100%)',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.4)',
              fontSize: '14px',
              fontWeight: 650,
              cursor: loading ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 8px 24px -4px rgba(0, 114, 255, 0.45)',
              transition: 'transform 0.2s, box-shadow 0.2s'
            }}
          >
            {loading ? (
              <span>Verifying Client Code...</span>
            ) : (
              <>
                <span>Access Project Dashboard</span>
                <span>→</span>
              </>
            )}
          </button>

          {/* Help & Support Link */}
          <div 
            style={{
              paddingTop: '12px',
              borderTop: '1px solid var(--ovs-line)',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              fontSize: '12px',
              color: 'var(--ovs-ink2)',
              lineHeight: 1.45
            }}
          >
            <span>
              <strong>Need your Client Code?</strong> All active clients receive their credentials upon signed project agreement confirmation.
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
              <span>Lost code?</span>
              <a
                href="https://wa.me/919547110730?text=Hello%20Supriyo,%20I%20need%20assistance%20accessing%20my%20Client%20Portal%20code."
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#0284c7', textDecoration: 'underline', fontWeight: 600 }}
              >
                Contact Supriyo Naskar via WhatsApp
              </a>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed var(--ovs-line)' }}>
              <span style={{ fontSize: '11px', color: 'var(--ovs-ink2)' }}>The Cloud Link Engineering</span>
              {onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--ovs-ink2)',
                    fontSize: '11px',
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Team Member? Admin Login ⚙
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

