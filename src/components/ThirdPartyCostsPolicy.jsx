import React from 'react';
import { THIRD_PARTY_COSTS_POLICY } from '../data/companyData';

export default function ThirdPartyCostsPolicy({ onBookCall }) {
  return (
    <section className="ovs-sec ovs-third-party-section" style={{ padding: 'clamp(18px, 2.5vw, 36px) 0' }}>
      <div className="ovs-wrap">
        <div 
          className="ovs-third-party-costs liquid-glass lg-r-lg"
          style={{
            padding: 'clamp(20px, 3.5vw, 36px)'
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
            <div>
              <div className="liquid-glass lg-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', color: '#d97706', fontSize: '12px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '10px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b' }}></span>
                {THIRD_PARTY_COSTS_POLICY.kicker}
              </div>
              <h3 style={{ fontSize: 'clamp(22px, 2.2vw, 30px)', fontWeight: 650, color: 'var(--ovs-ink)', margin: '0 0 8px 0', letterSpacing: '-0.02em' }}>
                {THIRD_PARTY_COSTS_POLICY.heading}
              </h3>
              <p style={{ fontSize: '15px', color: 'var(--ovs-ink2)', margin: 0, maxWidth: '720px', lineHeight: 1.6 }}>
                {THIRD_PARTY_COSTS_POLICY.subtitle}
              </p>
            </div>

            <button
              type="button"
              className="ovs-btn ovs-btn-line liquid-glass lg-pill"
              onClick={onBookCall}
              style={{ height: '46px', padding: '0 22px' }}
            >
              <span>Ask Infrastructure Advice</span>
              <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          {/* 7 Client Expense Items Grid */}
          <div style={{ marginBottom: '20px' }}>
            <p style={{ fontSize: '12.5px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ovs-ink2)', marginBottom: '12px' }}>
              Expenses Paid Directly by the Client:
            </p>
            <div 
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                gap: '12px'
              }}
            >
              {THIRD_PARTY_COSTS_POLICY.clientResponsibilities.map((item, idx) => (
                <div 
                  key={idx}
                  className="liquid-glass lg-r-sm"
                  style={{
                    padding: '16px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '15px' }}>💳</span>
                    <h4 style={{ fontSize: '14.5px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                      {item.title}
                    </h4>
                  </div>
                  <p style={{ fontSize: '13.5px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.55 }}>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Our Role vs Provider Distinction (Policy Disclosures) */}
          <div 
            className="liquid-glass lg-r-sm"
            style={{
              padding: '22px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '20px' }}>🛠️</span>
              <div>
                <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                  {THIRD_PARTY_COSTS_POLICY.cloudLinkRole.title}
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: '2px 0 0 0' }}>
                  {THIRD_PARTY_COSTS_POLICY.cloudLinkRole.desc}
                </p>
              </div>
            </div>

            <div 
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
                gap: '14px',
                paddingTop: '16px',
                borderTop: '1px solid var(--ovs-line)'
              }}
            >
              {THIRD_PARTY_COSTS_POLICY.importantNotice.rules.map((rule, rIdx) => (
                <div key={rIdx} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: rIdx === 0 ? '#d97706' : 'var(--ovs-ink)' }}>
                    {rIdx === 0 ? '⚠️ ' : '✓ '}
                    {rule.heading}
                  </span>
                  <span style={{ fontSize: '12.5px', color: 'var(--ovs-ink2)', lineHeight: 1.5 }}>
                    {rule.detail}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
