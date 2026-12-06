import React from 'react';
import { PRIVACY_CONFIDENTIALITY_POLICY } from '../data/companyData';

export default function PrivacyPolicy() {
  const policy = PRIVACY_CONFIDENTIALITY_POLICY;
  return (
    <div className="ovs-privacy-section">
      <div className="ovs-wrap">
        <div style={{ marginBottom: '32px' }}>
          <div 
            className="ovs-privacy-kicker liquid-glass lg-pill"
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px', 
              padding: '6px 14px', 
              fontSize: '12px', 
              fontWeight: 700, 
              letterSpacing: '0.08em', 
              textTransform: 'uppercase', 
              marginBottom: '12px' 
            }}
          >
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></span>
            {policy.kicker}
          </div>
          <h3 style={{ fontSize: 'clamp(24px, 3.2vw, 40px)', fontWeight: 650, color: 'var(--ovs-ink)', margin: '0 0 12px 0', letterSpacing: '-0.02em', lineHeight: 1.15 }}>
            {policy.heading}
          </h3>
          <p style={{ fontSize: '15.5px', color: 'var(--ovs-ink2)', margin: 0, maxWidth: '780px', lineHeight: 1.6 }}>
            {policy.subtitle}
          </p>
        </div>

        <div 
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
            gap: '20px'
          }}
        >
          {policy.rules.map((rule, rIdx) => (
            <div 
              key={rIdx}
              className="liquid-glass lg-r-sm"
              style={{
                padding: '24px 26px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '18px' }}>
                  {rIdx === 0 ? '🔒' : rIdx === 1 ? '🔑' : rIdx === 2 ? '🛡️' : rIdx === 3 ? '👁️' : rIdx === 4 ? '👤' : '⚖️'}
                </span>
                <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                  {rule.title}
                </h4>
              </div>
              <p style={{ fontSize: '13.5px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.6 }}>
                {rule.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

