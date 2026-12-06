import React from 'react';
import { PAYMENT_STRUCTURE_POLICY } from '../data/companyData';

export default function PaymentStructurePolicy({ onBookCall }) {
  return (
    <section className="ovs-sec ovs-payment-section" style={{ padding: 'clamp(36px, 4.5vw, 64px) 0' }}>
      <div className="ovs-wrap">
        <div 
          className="ovs-payment-structure"
          style={{
            padding: 0,
            width: '100%'
          }}
        >
          {/* Header row matching upper cards */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
            <div>
              <p className="ovs-kicker" data-rv="true" style={{ marginBottom: '8px' }}>
                <span className="ovs-kicker-n">(&nbsp;07&nbsp;)</span>
                <span>{PAYMENT_STRUCTURE_POLICY.kicker}</span>
              </p>
              <h2 className="ovs-h2 glass-bounce" style={{ margin: '0 0 10px 0' }}>
                {PAYMENT_STRUCTURE_POLICY.heading}
              </h2>
              <p style={{ fontSize: 'clamp(15px, 1.15vw, 17.5px)', color: 'var(--ovs-ink2)', margin: 0, maxWidth: '740px', lineHeight: 1.62 }}>
                {PAYMENT_STRUCTURE_POLICY.subtitle}
              </p>
            </div>

            <button
              type="button"
              className="ovs-btn ovs-btn-line liquid-glass lg-pill"
              onClick={onBookCall}
              style={{ height: '46px', padding: '0 24px' }}
            >
              <span>Request Agreement</span>
              <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          {/* Dual Payment Structure Cards: Normal (40/40/20) vs Urgent (80/20) */}
          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
              gap: '20px',
              marginBottom: '24px',
              width: '100%'
            }}
          >
            {PAYMENT_STRUCTURE_POLICY.structures.map((struct) => (
              <div 
                key={struct.id}
                className="liquid-glass lg-r-md"
                style={{
                  padding: 'clamp(18px, 3vw, 26px)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  width: '100%',
                  boxSizing: 'border-box'
                }}
              >
                {/* Structure Header */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                    <span 
                      className="liquid-glass lg-pill"
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '4px 12px',
                        color: struct.id === 'normal' ? '#0072FF' : '#d97706',
                        display: 'inline-block'
                      }}
                    >
                      {struct.badge}
                    </span>
                    <span style={{ fontSize: '13px', fontWeight: 800, color: struct.id === 'normal' ? '#0072FF' : '#d97706', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                      {struct.formula}
                    </span>
                  </div>
                  <h4 style={{ fontFamily: 'var(--ovs-serif)', fontSize: 'clamp(22px, 2.2vw, 26px)', fontWeight: 550, color: 'var(--ovs-ink)', margin: 0, letterSpacing: '-0.02em' }}>
                    {struct.title}
                  </h4>
                </div>

                {/* Milestone Steps */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
                  {struct.milestones.map((m, mIdx) => (
                    <div 
                      key={mIdx}
                      className="liquid-glass lg-r-sm"
                      style={{
                        padding: '12px 16px',
                        display: 'flex',
                        gap: '14px',
                        alignItems: 'flex-start',
                        width: '100%',
                        boxSizing: 'border-box'
                      }}
                    >
                      <div 
                        style={{
                          minWidth: '46px',
                          height: '42px',
                          borderRadius: '10px',
                          background: struct.id === 'normal' ? 'rgba(0, 198, 255, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                          color: struct.id === 'normal' ? '#0072FF' : '#d97706',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '14px',
                          fontWeight: 800,
                          fontFamily: 'monospace',
                          flexShrink: 0
                        }}
                      >
                        {m.percentage}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', flex: 1, minWidth: 0 }}>
                        <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--ovs-ink)' }}>
                          {m.label}
                        </span>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: struct.id === 'normal' ? '#0284c7' : '#b45309' }}>
                          📅 {m.timing}
                        </span>
                        <p style={{ fontSize: '12.5px', color: 'var(--ovs-ink2)', margin: '2px 0 0 0', lineHeight: 1.5 }}>
                          {m.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Clarification Directives / Rules Box */}
          <div 
            className="liquid-glass lg-r-sm"
            style={{
              padding: '18px 22px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: '16px',
              width: '100%',
              boxSizing: 'border-box'
            }}
          >
            {PAYMENT_STRUCTURE_POLICY.rules.map((rule, rIdx) => (
              <div key={rIdx} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--ovs-ink)' }}>
                  {rIdx === 1 ? '⚠️ ' : '✓ '}
                  {rule.title}
                </span>
                <span style={{ fontSize: '12.5px', color: 'var(--ovs-ink2)', lineHeight: 1.55 }}>
                  {rule.desc}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
