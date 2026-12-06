import React from 'react';
import { PROJECT_AGREEMENT_POLICY } from '../data/companyData';

export default function ProjectAgreementPolicy() {
  const policy = PROJECT_AGREEMENT_POLICY;

  return (
    <section className="ovs-sec ovs-agreement-section" style={{ padding: 'clamp(18px, 2.5vw, 36px) 0' }}>
      <div className="ovs-wrap">
        <div 
          className="ovs-project-agreement"
          style={{
            padding: 0,
            width: '100%'
          }}
        >
          {/* Header row matching upper cards */}
          <div style={{ marginBottom: '20px' }}>
            <p className="ovs-kicker" data-rv="true" style={{ marginBottom: '8px' }}>
              <span className="ovs-kicker-n">(&nbsp;06&nbsp;)</span>
              <span>{policy.kicker}</span>
            </p>
            <h2 className="ovs-h2 glass-bounce" style={{ margin: '0 0 10px 0' }}>
              {policy.heading}
            </h2>
            <p style={{ fontSize: 'clamp(15px, 1.15vw, 17.5px)', color: 'var(--ovs-ink2)', margin: 0, maxWidth: '740px', lineHeight: 1.62 }}>
              {policy.subtitle}
            </p>
          </div>

          {/* 8 Core Terms Grid - Full Width Spanning */}
          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
              gap: '12px',
              marginBottom: '16px',
              width: '100%'
            }}
          >
            {policy.terms.map((term, tIdx) => (
              <div 
                key={tIdx}
                className="liquid-glass lg-r-sm"
                style={{
                  padding: 'clamp(14px, 2.5vw, 18px)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  width: '100%',
                  boxSizing: 'border-box'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span 
                    style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '8px',
                      background: 'rgba(16, 185, 129, 0.12)',
                      color: '#059669',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '11px',
                      fontWeight: 800,
                      fontFamily: 'monospace',
                      flexShrink: 0
                    }}
                  >
                    {term.number}
                  </span>
                  <h4 style={{ fontFamily: 'var(--ovs-serif)', fontSize: '15px', fontWeight: 600, color: 'var(--ovs-ink)', margin: 0 }}>
                    {term.title}
                  </h4>
                </div>
                <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: '4px 0 0 0', lineHeight: 1.55 }}>
                  {term.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Agreement Workflow & Authenticity Banner - Full Fill Width */}
          <div 
            className="liquid-glass lg-r-sm"
            style={{
              padding: 'clamp(14px, 2.8vw, 20px)',
              display: 'flex',
              gap: '14px',
              alignItems: 'flex-start',
              width: '100%',
              boxSizing: 'border-box'
            }}
          >
            <span style={{ fontSize: '24px', lineHeight: 1, marginTop: '2px', flexShrink: 0 }}>📝</span>
            <div style={{ flex: 1, minWidth: 0, width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#059669' }}>
                  {policy.workflow.badge}
                </span>
              </div>
              <h4 style={{ fontFamily: 'var(--ovs-serif)', fontSize: 'clamp(16px, 1.8vw, 19px)', fontWeight: 600, color: 'var(--ovs-ink)', margin: '0 0 6px 0', letterSpacing: '-0.015em' }}>
                {policy.workflow.title}
              </h4>
              <p style={{ fontSize: 'clamp(13px, 1.1vw, 14px)', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.62, width: '100%' }}>
                {policy.workflow.description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
