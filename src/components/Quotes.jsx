import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { TESTIMONIALS_DATA } from '../data/companyData';
import { revealElement, scrubElement } from '../utils/scrollReveal';

export default function Quotes() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const kicker = el.querySelector('.ovs-kicker');
      if (kicker) revealElement(kicker, { y: 20, duration: 0.6 });

      const quote = el.querySelector('.ovs-quote-body, .ovs-quote');
      if (quote) {
        scrubElement(quote, {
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

      const nav = el.querySelector('.ovs-quote-nav');
      if (nav) revealElement(nav, { y: 20, duration: 0.65 });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Auto advance every 7 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % TESTIMONIALS_DATA.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  const current = TESTIMONIALS_DATA[currentIndex];

  const prev = () => {
    setCurrentIndex((currentIndex - 1 + TESTIMONIALS_DATA.length) % TESTIMONIALS_DATA.length);
  };

  const next = () => {
    setCurrentIndex((currentIndex + 1) % TESTIMONIALS_DATA.length);
  };

  return (
    <section ref={sectionRef} className="ovs-sec ovs-quote-section" data-sec="quotes" aria-label="Core collaboration principles and client commitments">
      <div className="ovs-wrap ovs-quote-wrap">
        <p className="ovs-kicker">
          <span className="ovs-kicker-n">( 05 )</span>
          <span>Client Partnerships & Principles</span>
        </p>

        <div className="ovs-quote-body">
          <blockquote>
            <p className="ovs-quote-text">"{current.quote}"</p>
          </blockquote>

          <figcaption className="ovs-quote-author">
            <div className="ovs-avatar liquid-glass lg-pill" aria-hidden="true">
              {current.initials}
            </div>
            <span>
              <b>{current.author}</b>
              <span>{current.role}, {current.company}</span>
            </span>
          </figcaption>
        </div>

        {/* Navigation & Progress Dots */}
        <div className="ovs-quote-nav">
          <button 
            type="button" 
            className="ovs-round liquid-glass lg-pill" 
            onClick={prev}
            aria-label="Previous Testimonial"
          >
            ←
          </button>

          <div className="ovs-dots">
            {TESTIMONIALS_DATA.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to testimonial ${i + 1}`}
                aria-current={currentIndex === i ? 'true' : undefined}
                onClick={() => setCurrentIndex(i)}
              >
                {currentIndex === i && <i />}
              </button>
            ))}
          </div>

          <button 
            type="button" 
            className="ovs-round liquid-glass lg-pill" 
            onClick={next}
            aria-label="Next Testimonial"
          >
            →
          </button>
        </div>
      </div>
    </section>
  );
}

