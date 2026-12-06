import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { FAQ_DATA } from '../data/companyData';
import { revealElement, scrubElement, scrubStagger } from '../utils/scrollReveal';

export default function FAQ({ onBookCall }) {
  const [openFaqIndex, setOpenFaqIndex] = useState(-1);
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      // 1. Left column elements reveal
      const leftCol = el.querySelector('.ovs-faq-grid > div:first-child');
      if (leftCol) {
        const kicker = leftCol.querySelector('.ovs-kicker');
        const heading = leftCol.querySelector('.ovs-h2');
        const card = leftCol.querySelector('.ovs-faq-card');
        if (kicker) revealElement(kicker, { y: 20, duration: 0.6 });
        if (heading) revealElement(heading, { y: 30, duration: 0.7 });
        if (card) {
          scrubElement(card, {
            yFrom: 30,
            yTo: 0,
            opacityFrom: 1,
            scaleFrom: 0.98,
            scaleTo: 1,
            start: 'top 85%',
            end: 'top 55%',
            scrub: 0.8
          });
        }
      }

      // 2. Right column accordion items scrub-linked wave (Kotak Neo 1:1 scroll)
      const faqList = el.querySelector('.ovs-faq-list');
      if (faqList) {
        scrubStagger(faqList, '.ovs-acc-item', {
          yFrom: 25,
          opacityFrom: 1,
          scaleFrom: 0.98,
          start: 'top 85%',
          end: 'bottom 55%',
          scrub: 0.8,
          stagger: 0.1
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const toggleFaq = (idx) => {
    setOpenFaqIndex(openFaqIndex === idx ? -1 : idx);
  };

  return (
    <section ref={sectionRef} className="ovs-sec ovs-faq ovs-card-sheet" id="faq" data-sec="faq" aria-labelledby="ovsr0fq">
      <div className="ovs-wrap">
        <div className="ovs-faq-grid">
          {/* Left Column */}
          <div>
            <p className="ovs-kicker" data-rv="true">
              <span className="ovs-kicker-n">( 08 )</span>
              <span>Clear answers</span>
            </p>
            <h2 id="ovsr0fq" className="ovs-h2">
              Everything you need to know about working with The Cloud Link.
            </h2>

            <div className="ovs-faq-card liquid-glass lg-r-lg">
              <p>
                Have a specialized inquiry or custom NDA requirement before sharing project specs?
              </p>
              <button
                type="button"
                className="ovs-btn ovs-btn-book-cta liquid-glass lg-pill"
                onClick={onBookCall}
              >
                <span>Talk to Engineering Lead</span>
                <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>

          {/* Right Column: Accordion */}
          <div className="ovs-faq-list">
            {FAQ_DATA.map((faq, i) => {
              const isOpen = openFaqIndex === i;
              return (
                <div key={i} className={`ovs-acc-item ${isOpen ? 'is-open' : ''}`}>
                  <h3>
                    <button
                      type="button"
                      onClick={() => toggleFaq(i)}
                      aria-expanded={isOpen}
                    >
                      <span>{faq.question}</span>
                      <span className="ovs-plus" aria-hidden="true"></span>
                    </button>
                  </h3>
                  {isOpen && (
                    <p style={{ animation: 'ovs-in 0.4s ease' }}>
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

