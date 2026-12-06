import React from 'react';
import { PRE_DEVELOPMENT_PROCESS } from '../data/companyData';

export default function PreDevelopmentProcess() {
  const policy = PRE_DEVELOPMENT_PROCESS;
  const initialSteps = policy.steps.slice(0, 4);

  return (
    <section className="ovs-sec ovs-predev-section" style={{ padding: 'clamp(18px, 2.5vw, 40px) 0' }}>
      <div className="ovs-wrap">
        <div 
          className="ovs-predev-process liquid-glass lg-r-lg"
          style={{
            padding: 'clamp(20px, 3.5vw, 36px)'
          }}
        >
          {/* Header */}
          <div style={{ marginBottom: '20px' }}>
            <div className="liquid-glass lg-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', color: '#0072FF', fontSize: '12px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '10px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00C6FF' }}></span>
              {policy.kicker}
            </div>
            <h3 style={{ fontSize: 'clamp(22px, 2.2vw, 30px)', fontWeight: 650, color: 'var(--ovs-ink)', margin: '0 0 8px 0', letterSpacing: '-0.02em' }}>
              {policy.heading}
            </h3>
            <p style={{ fontSize: '15px', color: 'var(--ovs-ink2)', margin: 0, maxWidth: '720px', lineHeight: 1.6 }}>
              Steps 01 to 04: Initial dialogue, exploratory consultation, requirements scoping, and transparent cost estimation.
            </p>
          </div>

          {/* Initial 4-Step Sequence Grid (Steps 01 to 04) */}
          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: '14px'
            }}
          >
            {initialSteps.map((st, sIdx) => (
              <div 
                key={sIdx}
                className="liquid-glass lg-r-sm"
                style={{
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span 
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: 'rgba(0, 114, 255, 0.12)',
                      color: '#0072FF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '13px',
                      fontWeight: 800,
                      fontFamily: 'monospace'
                    }}
                  >
                    {st.step}
                  </span>
                  <span 
                    className="liquid-glass lg-pill"
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '2px 8px',
                      color: 'var(--ovs-ink2)'
                    }}
                  >
                    {st.tagline}
                  </span>
                </div>

                <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '4px 0 0 0' }}>
                  {st.title}
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.5 }}>
                  {st.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
