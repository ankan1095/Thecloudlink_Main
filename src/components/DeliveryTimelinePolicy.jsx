import React from 'react';
import { DELIVERY_TIMELINE_POLICY } from '../data/companyData';

export default function DeliveryTimelinePolicy({ onBookCall }) {
  return (
    <section className="ovs-sec ovs-delivery-section" style={{ padding: 'clamp(36px, 4.5vw, 64px) 0' }}>
      <div className="ovs-wrap">
        <div 
          className="ovs-delivery-policy"
          style={{
            padding: 0,
            width: '100%'
          }}
        >
          {/* Header row matching upper cards */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
            <div>
              <p className="ovs-kicker" data-rv="true" style={{ marginBottom: '8px' }}>
                <span className="ovs-kicker-n">(&nbsp;08&nbsp;)</span>
                <span>{DELIVERY_TIMELINE_POLICY.kicker}</span>
              </p>
              <h2 className="ovs-h2 glass-bounce" style={{ margin: '0 0 10px 0' }}>
                {DELIVERY_TIMELINE_POLICY.heading}
              </h2>
              <p style={{ fontSize: 'clamp(15px, 1.15vw, 17.5px)', color: 'var(--ovs-ink2)', margin: 0, maxWidth: '740px', lineHeight: 1.62 }}>
                {DELIVERY_TIMELINE_POLICY.subtitle}
              </p>
            </div>

            <button
              type="button"
              className="ovs-btn ovs-btn-line liquid-glass lg-pill"
              onClick={onBookCall}
              style={{ height: '46px', padding: '0 24px' }}
            >
              <span>Confirm Your Timeline</span>
              <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          {/* Dual Benchmark Cards: Smaller Projects vs Larger / Complex Projects */}
          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
              gap: '18px',
              marginBottom: '24px',
              width: '100%'
            }}
          >
            {DELIVERY_TIMELINE_POLICY.benchmarks.map((bench, idx) => (
              <div 
                key={idx}
                className="liquid-glass lg-r-md"
                style={{
                  padding: 'clamp(18px, 3vw, 24px)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  position: 'relative',
                  width: '100%',
                  boxSizing: 'border-box'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ovs-ink)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {bench.type}
                  </span>
                  <span 
                    className="liquid-glass lg-pill"
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '3px 10px',
                      color: idx === 0 ? '#0072FF' : 'var(--ovs-ink2)'
                    }}
                  >
                    {bench.highlight}
                  </span>
                </div>
                <div style={{ fontFamily: 'var(--ovs-serif)', fontSize: 'clamp(22px, 2.2vw, 26px)', fontWeight: 600, color: idx === 0 ? '#0072FF' : 'var(--ovs-ink)', letterSpacing: '-0.02em' }}>
                  {bench.timeframe}
                </div>
                <p style={{ fontSize: '13.5px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.55 }}>
                  {bench.description}
                </p>
              </div>
            ))}
          </div>

          {/* 5 Determining Factors Grid - Full Width Spanning */}
          <div style={{ marginBottom: '24px', width: '100%' }}>
            <p style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ovs-ink2)', marginBottom: '12px' }}>
              Key Factors That Determine Delivery Speed:
            </p>
            <div 
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))',
                gap: '12px',
                width: '100%'
              }}
            >
              {DELIVERY_TIMELINE_POLICY.factors.map((factor, fIdx) => (
                <div 
                  key={fIdx}
                  className="liquid-glass lg-r-sm"
                  style={{
                    padding: '14px 16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    boxSizing: 'border-box'
                  }}
                >
                  <span style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--ovs-ink)' }}>
                    {factor.title}
                  </span>
                  <span style={{ fontSize: '12.5px', color: 'var(--ovs-ink2)', lineHeight: 1.5 }}>
                    {factor.desc}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Policy Notice Box: No Universal Guarantees (Full Fill Width) */}
          <div 
            className="liquid-glass lg-r-sm"
            style={{
              padding: 'clamp(16px, 2.8vw, 22px)',
              display: 'flex',
              gap: '14px',
              alignItems: 'flex-start',
              width: '100%',
              boxSizing: 'border-box'
            }}
          >
            <span style={{ fontSize: '22px', lineHeight: 1, marginTop: '2px', flexShrink: 0 }}>⚠️</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h4 style={{ fontFamily: 'var(--ovs-serif)', fontSize: '17px', fontWeight: 600, color: '#d97706', margin: '0 0 6px 0', letterSpacing: '-0.015em' }}>
                {DELIVERY_TIMELINE_POLICY.notice.title}
              </h4>
              <p style={{ fontSize: '14px', lineHeight: 1.6, color: 'var(--ovs-ink2)', margin: 0 }}>
                {DELIVERY_TIMELINE_POLICY.notice.text}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
