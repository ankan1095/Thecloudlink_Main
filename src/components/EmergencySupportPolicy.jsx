import React from 'react';
import { EMERGENCY_SUPPORT_POLICY } from '../data/companyData';

export default function EmergencySupportPolicy() {
  const emergency = EMERGENCY_SUPPORT_POLICY;

  return (
    <section className="ovs-sec ovs-emergency-section" style={{ padding: 'clamp(50px, 6vw, 80px) 0' }}>
      <div className="ovs-wrap">
        <div 
          className="ovs-emergency-card liquid-glass lg-r-lg lg-tint-red"
          style={{
            padding: 'clamp(28px, 4vw, 44px)',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div className="liquid-glass lg-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', color: '#ef4444', fontSize: '12px', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '12px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444', animation: 'pulse 1.8s infinite' }}></span>
                {emergency.badge}
              </div>
              <h3 style={{ fontSize: 'clamp(22px, 2.2vw, 28px)', fontWeight: 650, color: 'var(--ovs-ink)', margin: '0 0 8px 0', letterSpacing: '-0.02em' }}>
                {emergency.title}
              </h3>
              <p style={{ fontSize: '15px', color: 'var(--ovs-ink2)', margin: 0, maxWidth: '740px', lineHeight: 1.6 }}>
                {emergency.description}
              </p>
            </div>

            {/* Emergency CTA Buttons */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <a
                href={emergency.contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ovs-btn"
                style={{
                  background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                  color: '#ffffff',
                  border: '1px solid rgba(255, 255, 255, 0.4)',
                  boxShadow: '0 8px 24px -4px rgba(22, 163, 74, 0.45)',
                  padding: '0 24px',
                  height: '48px',
                  fontSize: '14px',
                  fontWeight: 650,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  borderRadius: '999px'
                }}
              >
                <span>Emergency WhatsApp</span>
                <span style={{ fontSize: '16px' }}>⚡</span>
              </a>

              <a
                href={`tel:+91${emergency.contact.phone}`}
                className="ovs-btn liquid-glass lg-pill"
                style={{
                  color: 'var(--ovs-ink)',
                  padding: '0 22px',
                  height: '48px',
                  fontSize: '14px',
                  fontWeight: 600,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span>Call {emergency.contact.phoneDisplay}</span>
              </a>
            </div>
          </div>

          {/* Emergency Policy Directives */}
          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: '16px',
              paddingTop: '20px',
              borderTop: '1px solid rgba(239, 68, 68, 0.2)'
            }}
          >
            {emergency.rules.map((rule, idx) => (
              <div 
                key={idx}
                className="liquid-glass lg-r-sm"
                style={{
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px'
                }}
              >
                <p style={{ fontSize: '14px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                  {idx === 1 ? '⚠️ ' : '⚡ '}
                  {rule.title}
                </p>
                <p style={{ fontSize: '13px', lineHeight: 1.55, color: 'var(--ovs-ink2)', margin: 0 }}>
                  {rule.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

