import React from 'react';
import { HANDOVER_AND_OWNERSHIP_POLICY } from '../data/companyData';

export default function HandoverOwnershipPolicy({ onBookCall }) {
  const handover = HANDOVER_AND_OWNERSHIP_POLICY;

  return (
    <section className="ovs-sec ovs-handover-section" style={{ padding: 'clamp(50px, 6vw, 80px) 0' }}>
      <div className="ovs-wrap">
        <div 
          className="ovs-handover-policy liquid-glass lg-r-lg"
          style={{
            padding: 'clamp(28px, 4vw, 44px)',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px'
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div className="liquid-glass lg-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', color: '#0072FF', fontSize: '12px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '10px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00C6FF' }}></span>
                {handover.kicker}
              </div>
              <h3 style={{ fontSize: 'clamp(22px, 2.2vw, 28px)', fontWeight: 650, color: 'var(--ovs-ink)', margin: '0 0 8px 0', letterSpacing: '-0.02em' }}>
                {handover.heading}
              </h3>
              <p style={{ fontSize: '15px', color: 'var(--ovs-ink2)', margin: 0, maxWidth: '720px', lineHeight: 1.6 }}>
                {handover.subtitle}
              </p>
            </div>

            <button
              type="button"
              className="ovs-btn ovs-btn-line liquid-glass lg-pill"
              onClick={onBookCall}
              style={{ height: '46px', padding: '0 22px' }}
            >
              <span>Discuss Handover Terms</span>
              <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          {/* 4 Pillars Grid */}
          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
              gap: '18px'
            }}
          >
            {handover.pillars.map((pillar, pIdx) => (
              <div 
                key={pIdx}
                className="liquid-glass lg-r-sm"
                style={{
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span 
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '8px',
                      background: 'rgba(0, 114, 255, 0.12)',
                      color: '#0072FF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      fontWeight: 800,
                      fontFamily: 'monospace'
                    }}
                  >
                    {pillar.number}
                  </span>
                  <span style={{ fontSize: '11px', fontWeight: 700, padding: '2px 8px', borderRadius: '999px', background: 'rgba(0, 198, 255, 0.12)', color: '#0072FF' }}>
                    {pillar.tagline}
                  </span>
                </div>
                <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '4px 0 0 0' }}>
                  {pillar.title}
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.55 }}>
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Third-Party Licensing Clarification Notice */}
          <div 
            className="liquid-glass lg-r-sm"
            style={{
              padding: '18px 22px',
              display: 'flex',
              gap: '14px',
              alignItems: 'flex-start'
            }}
          >
            <span style={{ fontSize: '20px', lineHeight: 1, marginTop: '2px' }}>⚖️</span>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#0072FF' }}>
                  {handover.licensingNotice.badge}
                </span>
              </div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '0 0 4px 0' }}>
                {handover.licensingNotice.title}
              </h4>
              <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.6 }}>
                {handover.licensingNotice.desc}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

