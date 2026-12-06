import React from 'react';
import { TECHNOLOGY_SELECTION_POLICY } from '../data/companyData';

export default function TechnologySelectionPolicy() {
  const policy = TECHNOLOGY_SELECTION_POLICY;

  return (
    <div className="ovs-tech-policy-section">
      <div className="ovs-wrap">
        {/* Header */}
        <div style={{ marginBottom: '28px' }}>
          <div 
            className="liquid-glass lg-pill" 
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px', 
              padding: '6px 14px', 
              color: '#0072FF', 
              fontSize: '12px', 
              fontWeight: 700, 
              letterSpacing: '0.08em', 
              textTransform: 'uppercase', 
              marginBottom: '10px' 
            }}
          >
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0072FF' }}></span>
            {policy.kicker}
          </div>
          <h3 style={{ fontSize: 'clamp(24px, 2.6vw, 36px)', fontWeight: 650, color: 'var(--ovs-ink)', margin: '0 0 10px 0', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
            {policy.heading}
          </h3>
          <p style={{ fontSize: '15.5px', color: 'var(--ovs-ink2)', margin: 0, maxWidth: '760px', lineHeight: 1.6 }}>
            {policy.subtitle}
          </p>
        </div>

        {/* 3 Core Selection Principles */}
        <div 
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
            gap: '16px',
            marginBottom: '28px'
          }}
        >
          {policy.principles.map((pr, pIdx) => (
            <div 
              key={pIdx}
              className="liquid-glass lg-r-sm"
              style={{
                padding: '20px 22px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '16px' }}>{pIdx === 1 ? '🎯' : pIdx === 2 ? '🔒' : '⚙️'}</span>
                <h4 style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                  {pr.title}
                </h4>
              </div>
              <p style={{ fontSize: '14px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.6 }}>
                {pr.desc}
              </p>
            </div>
          ))}
        </div>

        {/* 4 Supported Technology Domains */}
        <div>
          <p style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ovs-ink2)', marginBottom: '14px' }}>
            Proven & Verified Engineering Capabilities:
          </p>
          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: '14px'
            }}
          >
            {policy.supportedDomains.map((dom, dIdx) => (
              <div 
                key={dIdx}
                className="liquid-glass lg-r-sm"
                style={{
                  padding: '18px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h4 style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                    {dom.domain}
                  </h4>
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#0072FF', fontFamily: 'monospace', lineHeight: 1.45 }}>
                  {dom.stack}
                </div>
                <p style={{ fontSize: '13.5px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.55 }}>
                  {dom.focus}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

