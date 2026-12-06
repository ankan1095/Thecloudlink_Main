import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { PRICING_PLANS } from '../data/companyData';
import { revealElement, scrubCardStack } from '../utils/scrollReveal';

export default function Pricing({ onBookCall }) {
  const [billingPeriod, setBillingPeriod] = useState('monthly');
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      // 1. Header kicker and headline reveal
      const head = el.querySelector('.ovs-head');
      if (head) {
        revealElement(head, { y: 25, duration: 0.65 });
      }

      // Responsive Scroll Animations
      const mm = gsap.matchMedia();

      // Mobile (<=820px): Kotak Neo-inspired Sticky Stacking Cards
      // When Card 1 scrolls up and stacks over Card 0, Card 0 scales & peeks smoothly
      // When Card 2 scrolls up and stacks over Card 1, Card 1 scales & peeks smoothly
      mm.add("(max-width: 820px)", () => {
        const cards = el.querySelectorAll('.ovs-plan');
        if (cards.length >= 2) {
          gsap.to(cards[0], {
            scale: 0.97,
            y: -6,
            opacity: 0.9,
            transformOrigin: 'top center',
            ease: 'none',
            scrollTrigger: {
              trigger: cards[1],
              start: 'top 80%',
              end: 'top 20%',
              scrub: 0.4,
              invalidateOnRefresh: true
            }
          });

          if (cards[2]) {
            gsap.to(cards[1], {
              scale: 0.97,
              y: -6,
              opacity: 0.9,
              transformOrigin: 'top center',
              ease: 'none',
              scrollTrigger: {
                trigger: cards[2],
                start: 'top 80%',
                end: 'top 20%',
                scrub: 0.4,
                invalidateOnRefresh: true
              }
            });
          }
        }
      });

      // Desktop (>820px): Staggered entrance scrub
      mm.add("(min-width: 821px)", () => {
        const plansContainer = el.querySelector('.ovs-plans');
        if (plansContainer) {
          scrubCardStack(plansContainer, '.ovs-plan', {
            start: 'top 85%',
            end: 'bottom 45%',
            scrub: 0.8,
            offsetY: 40,
            stagger: 0.15
          });
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="ovs-sec ovs-pricing ovs-card-sheet" id="pricing" data-sec="pricing" aria-labelledby="ovsr0pc">
      <div className="ovs-wrap">
        <div className="ovs-head">
          <div>
            <p className="ovs-kicker" data-rv="true">
              <span className="ovs-kicker-n">( 06 )</span>
              <span>Transparent engagement models</span>
            </p>
            <h2 id="ovsr0pc" className="ovs-h2">
              Predictable pricing for high-impact software delivery.
            </h2>
          </div>

          {/* Billing Switcher Pill */}
          <div className="ovs-seg liquid-glass lg-pill" data-q={billingPeriod === 'quarterly' ? "" : undefined}>
            <div className="ovs-seg-pill" aria-hidden="true"></div>
            <button
              type="button"
              aria-pressed={billingPeriod === 'monthly'}
              onClick={() => setBillingPeriod('monthly')}
            >
              Sprint / Monthly
            </button>
            <button
              type="button"
              aria-pressed={billingPeriod === 'quarterly'}
              onClick={() => setBillingPeriod('quarterly')}
            >
              Quarterly <em>Save 15%</em>
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid with equal heights */}
        <div className="ovs-plans">
          {PRICING_PLANS.map((plan) => {
            const price = billingPeriod === 'monthly' ? plan.monthlyPrice : plan.quarterlyPrice;
            const isFeat = !!plan.featured;
            return (
              <div
                key={plan.id}
                className={`ovs-plan ${isFeat ? 'ovs-plan-featured' : 'liquid-glass'} lg-r-lg`}
                data-featured={isFeat ? "" : undefined}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  opacity: 1,
                  background: isFeat ? '#0b1324' : undefined,
                  borderColor: isFeat ? 'rgba(56, 189, 248, 0.6)' : undefined,
                  boxShadow: isFeat ? '0 16px 40px -8px rgba(0, 0, 0, 0.5), 0 0 24px rgba(56, 189, 248, 0.2)' : undefined
                }}
              >
                {/* Rotating glow ring on featured plan */}
                {isFeat && <div className="ovs-plan-ring" aria-hidden="true"></div>}

                <div className="ovs-plan-in" style={{ display: 'flex', flexDirection: 'column', height: '100%', flex: 1, background: 'transparent' }}>
                  <div className="ovs-plan-name" style={{ color: isFeat ? '#ffffff' : undefined }}>
                    <span style={{ color: isFeat ? '#ffffff' : undefined, fontWeight: 700 }}>{plan.name}</span>
                    {plan.badge && (
                      <span style={{
                        background: isFeat ? 'rgba(0, 229, 255, 0.2)' : undefined,
                        color: isFeat ? '#00E5FF' : undefined,
                        borderColor: isFeat ? 'rgba(0, 229, 255, 0.5)' : undefined
                      }}>
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <div className="ovs-plan-price" style={{ color: isFeat ? '#ffffff' : undefined }}>
                    {price}
                    <small style={{ color: isFeat ? '#94a3b8' : undefined }}>/{plan.period}</small>
                  </div>

                  <p className="ovs-plan-text" style={{ color: isFeat ? '#e2e8f0' : undefined, fontWeight: isFeat ? 450 : undefined }}>
                    {plan.description}
                  </p>

                  <ul style={{ flex: 1, borderColor: isFeat ? 'rgba(255, 255, 255, 0.18)' : undefined }}>
                    {plan.features.map((feat, fIdx) => (
                      <li key={fIdx} style={{ color: isFeat ? '#f8fafc' : undefined, fontWeight: isFeat ? 500 : undefined }}>
                        <svg
                          className="ovs-svg"
                          viewBox="0 0 16 16"
                          fill="currentColor"
                          aria-hidden="true"
                          style={{ color: isFeat ? '#00E5FF' : '#0091ff' }}
                        >
                          <path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z" />
                        </svg>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    className={`ovs-btn ${isFeat ? 'ovs-btn-book-cta' : 'liquid-glass lg-pill ovs-btn-line'}`}
                    onClick={onBookCall}
                    style={{ marginTop: 'auto' }}
                  >
                    <span>{plan.ctaText}</span>
                    <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
