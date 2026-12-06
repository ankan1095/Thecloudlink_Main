import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { POST_LAUNCH_SUPPORT_POLICY } from '../data/companyData';
import { revealElement, scrubElement, scrubStagger } from '../utils/scrollReveal';

export default function PostLaunchSupport({ onBookCall }) {
  const policy = POST_LAUNCH_SUPPORT_POLICY;
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      // 1. Section Header reveal
      const head = el.querySelector('.ovs-head');
      if (head) {
        revealElement(head, { y: 25, duration: 0.65 });
      }

      // 2. Included Support cards scrub-linked staggered wave (1:1 with scroll)
      const supportCardsGrid = el.querySelector('.ovs-support-cards-grid');
      if (supportCardsGrid) {
        scrubStagger(supportCardsGrid, '.ovs-support-card', {
          yFrom: 30,
          opacityFrom: 1,
          scaleFrom: 0.98,
          start: 'top 85%',
          end: 'bottom 60%',
          scrub: 0.8,
          stagger: 0.1
        });
      }

      // 3. Scope notice scrub reveal
      const scopeNotice = el.querySelector('.ovs-scope-notice');
      if (scopeNotice) {
        scrubElement(scopeNotice, {
          yFrom: 30,
          yTo: 0,
          opacityFrom: 1,
          start: 'top 90%',
          end: 'top 50%',
          scrub: 0.8
        });
      }

      // 4. Support expiry & paid maintenance section scrub reveal
      const expirySec = el.querySelector('.ovs-expiry-card');
      if (expirySec) {
        scrubElement(expirySec, {
          yFrom: 35,
          yTo: 0,
          opacityFrom: 1,
          scaleFrom: 0.98,
          scaleTo: 1,
          start: 'top 90%',
          end: 'top 55%',
          scrub: 0.8
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section 
      ref={sectionRef} 
      className="ovs-sec ovs-support ovs-card-sheet" 
      id="support" 
      data-sec="support" 
      aria-labelledby="ovsr0support"
      style={{
        position: 'relative',
        zIndex: 10,
        background: 'var(--ovs-paper)',
        isolation: 'isolate'
      }}
    >
      <div className="ovs-wrap">
        {/* Section Header */}
        <div className="ovs-head" style={{ marginBottom: 'clamp(36px, 4vw, 56px)' }}>
          <div>
            <p className="ovs-kicker" data-rv="true">
              <span className="ovs-kicker-n">( 07 )</span>
              <span>Post-Launch Assurance</span>
            </p>
            <h2 id="ovsr0support" className="ovs-h2 glass-bounce">
              {policy.heading}
            </h2>
            <p 
              style={{ 
                fontSize: 'clamp(15px, 1.2vw, 18px)', 
                color: 'var(--ovs-ink2)', 
                maxWidth: '720px', 
                marginTop: '12px',
                lineHeight: 1.6 
              }}
            >
              {policy.subtitle}
            </p>
          </div>

          {/* Support Duration Badge */}
          <div 
            className="liquid-glass lg-r-md"
            style={{
              padding: '16px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              maxWidth: '360px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></span>
              <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#0284c7' }}>
                Included Coverage
              </span>
            </div>
            <p style={{ fontSize: '16px', fontWeight: 650, color: 'var(--ovs-ink)', margin: 0 }}>
              {policy.duration.minimum} &bull; {policy.duration.maximum}
            </p>
            <p style={{ fontSize: '12.5px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.45 }}>
              {policy.duration.note}
            </p>
          </div>
        </div>

        {/* Included Support Items Grid */}
        <div 
          className="ovs-support-cards-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
            gap: '20px',
            marginBottom: '36px'
          }}
        >
          {policy.included.map((item, idx) => (
            <div 
              key={idx}
              className="ovs-support-card liquid-glass lg-r-sm"
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                transition: 'transform 0.3s ease, border-color 0.3s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span 
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'rgba(2, 132, 199, 0.12)',
                    color: '#0284c7',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '12px',
                    fontWeight: 700
                  }}
                >
                  0{idx + 1}
                </span>
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--ovs-ink)', margin: 0 }}>
                  {item.title}
                </h3>
              </div>
              <p style={{ fontSize: '14px', lineHeight: 1.55, color: 'var(--ovs-ink2)', margin: 0 }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Scope Boundary Callout Card */}
        <div 
          className="ovs-scope-notice liquid-glass lg-r-lg"
          style={{
            padding: 'clamp(24px, 3vw, 36px)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            position: 'relative',
            marginBottom: '36px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '18px' }}>⚠️</span>
            <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
              {policy.scopeNotice.title}
            </h4>
          </div>
          <p style={{ fontSize: '14.5px', lineHeight: 1.65, color: 'var(--ovs-ink2)', margin: 0 }}>
            {policy.scopeNotice.text}
          </p>
          <p style={{ fontSize: '13.5px', color: 'var(--ovs-ink2)', margin: 0, fontStyle: 'italic', opacity: 0.9 }}>
            {policy.scopeNotice.noLifetime}
          </p>
        </div>

        {/* Support Expiry & Paid Maintenance Section */}
        {policy.expiryAndPaidMaintenance && (
          <div 
            className="ovs-expiry-card liquid-glass lg-r-lg"
            style={{
              padding: 'clamp(28px, 4vw, 40px)',
              display: 'flex',
              flexDirection: 'column',
              gap: '24px'
            }}
          >
            {/* Header */}
            <div>
              <div className="liquid-glass lg-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', color: '#0284c7', fontSize: '12px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '10px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0284c7' }}></span>
                {policy.expiryAndPaidMaintenance.badge}
              </div>
              <h3 style={{ fontSize: 'clamp(20px, 2vw, 26px)', fontWeight: 650, color: 'var(--ovs-ink)', margin: '0 0 8px 0', letterSpacing: '-0.02em' }}>
                {policy.expiryAndPaidMaintenance.title}
              </h3>
              <p style={{ fontSize: '14.5px', color: 'var(--ovs-ink2)', margin: 0, maxWidth: '720px', lineHeight: 1.6 }}>
                {policy.expiryAndPaidMaintenance.subtitle}
              </p>
            </div>

            {/* Comparison Cards: Included Support vs Paid Maintenance */}
            <div 
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
                gap: '20px'
              }}
            >
              {/* Card A: Included Support */}
              <div 
                className="liquid-glass lg-r-md"
                style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></span>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    During Agreed Period
                  </span>
                </div>
                <h4 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                  {policy.expiryAndPaidMaintenance.comparison.includedTitle}
                </h4>
                <p style={{ fontSize: '13.5px', fontWeight: 600, color: '#0284c7', margin: 0 }}>
                  {policy.expiryAndPaidMaintenance.comparison.includedDuration}
                </p>
                <p style={{ fontSize: '14px', lineHeight: 1.55, color: 'var(--ovs-ink2)', margin: 0 }}>
                  {policy.expiryAndPaidMaintenance.comparison.includedTerms}
                </p>
              </div>

              {/* Card B: Paid Maintenance */}
              <div 
                className="liquid-glass lg-r-md"
                style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0284c7' }}></span>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    After Support Expiry
                  </span>
                </div>
                <h4 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                  {policy.expiryAndPaidMaintenance.comparison.paidTitle}
                </h4>
                <p style={{ fontSize: '13.5px', fontWeight: 600, color: '#f59e0b', margin: 0 }}>
                  {policy.expiryAndPaidMaintenance.comparison.paidDuration}
                </p>
                <p style={{ fontSize: '14px', lineHeight: 1.55, color: 'var(--ovs-ink2)', margin: 0 }}>
                  {policy.expiryAndPaidMaintenance.comparison.paidTerms}
                </p>
              </div>
            </div>

            {/* Confirmed Maintenance Rules */}
            <div 
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                gap: '16px',
                paddingTop: '16px',
                borderTop: '1px solid var(--ovs-line)'
              }}
            >
              {policy.expiryAndPaidMaintenance.rules.map((rule, rIdx) => (
                <div key={rIdx} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <p style={{ fontSize: '14.5px', fontWeight: 650, color: 'var(--ovs-ink)', margin: 0 }}>
                    &bull; {rule.heading}
                  </p>
                  <p style={{ fontSize: '13.5px', lineHeight: 1.5, color: 'var(--ovs-ink2)', margin: 0 }}>
                    {rule.detail}
                  </p>
                </div>
              ))}
            </div>

            {/* Action Bar */}
            <div style={{ display: 'flex', justifyContent: 'flex-start', paddingTop: '8px' }}>
              <button
                type="button"
                className="ovs-btn ovs-btn-book-cta liquid-glass lg-pill"
                onClick={onBookCall}
                style={{ padding: '0 28px', height: '48px', fontSize: '14.5px' }}
              >
                <span>Request Maintenance Consultation</span>
                <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
