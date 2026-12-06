import React from 'react';
import { LIVE_PROGRESS_POLICY } from '../data/companyData';

export default function DailyProgressPillars() {
  const policy = LIVE_PROGRESS_POLICY;

  return (
    <section className="ovs-sec ovs-pillars-section" style={{ padding: 'clamp(50px, 6vw, 80px) 0' }}>
      <div className="ovs-wrap">
        <div 
          className="ovs-pillars-panel liquid-glass lg-r-lg"
          style={{
            padding: 'clamp(28px, 4vw, 44px)'
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '24px', marginBottom: '32px' }}>
            <div>
              <p className="ovs-kicker" data-rv="true" style={{ marginBottom: '8px' }}>
                <span className="ovs-kicker-n" style={{ whiteSpace: 'nowrap' }}>(&nbsp;04&nbsp;)</span>
                <span>{policy.kicker}</span>
              </p>
              <h2 className="ovs-h2 glass-bounce" style={{ margin: '0 0 12px 0' }}>
                {policy.heading}
              </h2>
              <p 
                style={{ 
                  fontSize: 'clamp(15px, 1.2vw, 17px)', 
                  color: 'var(--ovs-ink2)', 
                  maxWidth: '740px', 
                  margin: 0,
                  lineHeight: 1.6 
                }}
              >
                {policy.subtitle}
              </p>
            </div>

            {/* Zero Fake Metrics Commitment Badge */}
            <div 
              className="liquid-glass lg-r-sm"
              style={{
                padding: '16px 20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                maxWidth: '360px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0284c7' }}></span>
                <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#0284c7' }}>
                  Transparency Standard
                </span>
              </div>
              <p style={{ fontSize: '14.5px', fontWeight: 650, color: 'var(--ovs-ink)', margin: 0 }}>
                Zero Fake Counters Guarantee
              </p>
              <p style={{ fontSize: '12.5px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.45 }}>
                We never show fake progress meters or artificial code tickers. All updates reflect actual engineering milestones and verifiable staging builds.
              </p>
            </div>
          </div>

          {/* 4 Pillars Grid */}
          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
              gap: '20px'
            }}
          >
            {policy.pillars.map((pillar, idx) => (
              <div 
                key={idx}
                className="liquid-glass lg-r-sm"
                style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span 
                    style={{
                      fontSize: '12px',
                      fontWeight: 800,
                      fontFamily: 'monospace',
                      color: '#0284c7',
                      background: 'rgba(2, 132, 199, 0.12)',
                      padding: '4px 10px',
                      borderRadius: '8px'
                    }}
                  >
                    {pillar.number}
                  </span>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#0284c7' }}></span>
                </div>
                <h3 style={{ fontSize: '16.5px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0, lineHeight: 1.35 }}>
                  {pillar.title}
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.55 }}>
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

