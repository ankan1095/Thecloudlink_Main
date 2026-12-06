import React from 'react';
import { FUTURE_UPGRADES_POLICY } from '../data/companyData';

export default function FutureUpgradesPolicy({ onBookCall }) {
  const futureUpgrades = FUTURE_UPGRADES_POLICY;

  return (
    <section className="ovs-sec ovs-upgrades-section" style={{ padding: 'clamp(50px, 6vw, 80px) 0' }}>
      <div className="ovs-wrap">
        <div 
          className="ovs-future-upgrades liquid-glass lg-r-lg"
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
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0072FF' }}></span>
                {futureUpgrades.kicker}
              </div>
              <h3 style={{ fontSize: 'clamp(22px, 2.2vw, 28px)', fontWeight: 650, color: 'var(--ovs-ink)', margin: '0 0 8px 0', letterSpacing: '-0.02em' }}>
                {futureUpgrades.heading}
              </h3>
              <p style={{ fontSize: '15px', color: 'var(--ovs-ink2)', margin: 0, maxWidth: '720px', lineHeight: 1.6 }}>
                {futureUpgrades.subtitle}
              </p>
            </div>

            <button
              type="button"
              className="ovs-btn ovs-btn-line liquid-glass lg-pill"
              onClick={onBookCall}
              style={{ height: '46px', padding: '0 22px' }}
            >
              <span>Request Upgrade Quote</span>
              <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          {/* 7 Services Grid */}
          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))',
              gap: '16px'
            }}
          >
            {futureUpgrades.services.map((svc, sIdx) => (
              <div 
                key={sIdx}
                className="liquid-glass lg-r-sm"
                style={{
                  padding: '18px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '14px' }}>✨</span>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                    {svc.title}
                  </h4>
                </div>
                <p style={{ fontSize: '12.5px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.5 }}>
                  {svc.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Request Workflow & No Fixed Prices Banner */}
          <div 
            className="liquid-glass lg-r-sm"
            style={{
              padding: '18px 22px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
              gap: '16px'
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ovs-ink)' }}>
                💬 {futureUpgrades.workflow.title}
              </span>
              <span style={{ fontSize: '12.5px', color: 'var(--ovs-ink2)', lineHeight: 1.5 }}>
                {futureUpgrades.workflow.steps}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#0072FF' }}>
                ⚖️ Scope-Based Transparent Pricing
              </span>
              <span style={{ fontSize: '12.5px', color: 'var(--ovs-ink2)', lineHeight: 1.5 }}>
                {futureUpgrades.workflow.pricingRule}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

