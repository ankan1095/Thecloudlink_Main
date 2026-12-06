import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { SERVICES_DATA } from '../data/companyData';
import { scrubStagger } from '../utils/scrollReveal';

export default function Services() {
  const [openIndex, setOpenIndex] = useState(-1);
  const [hoverIndex, setHoverIndex] = useState(0);
  const sectionRef = useRef(null);

  const toggleAccordion = (idx) => {
    setOpenIndex(openIndex === idx ? -1 : idx);
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      // 1. Services list rows scrub-linked wave (Kotak Neo 1:1 scroll, 100% opaque)
      const svcList = el.querySelector('.ovs-svc-list');
      if (svcList) {
        scrubStagger(svcList, '.ovs-svc-row', {
          yFrom: 16,
          opacityFrom: 1,
          scaleFrom: 0.99,
          start: 'top 85%',
          end: 'bottom 60%',
          scrub: 0.8,
          stagger: 0.08
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="ovs-sec ovs-services ovs-card-sheet" id="services" data-sec="services" aria-labelledby="ovsr0svc">
      <div className="ovs-wrap">
        <div className="ovs-head">
          <div>
            <h2 id="ovsr0svc" className="ovs-h2">
              End-to-End Digital Services Tailored Around Your Business and Budget.
            </h2>
          </div>
          <p className="ovs-lede" data-rv="true">
            From custom CRM systems and Android and iOS applications to high-performing websites, e-commerce stores, WhatsApp automations and specialized FinTech platforms, we build practical, budget-friendly digital solutions backed by dedicated post-launch support across India.
          </p>
        </div>

        {/* Services Accordion List */}
        <div className="ovs-svc-list">
          {SERVICES_DATA.map((svc, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div 
                key={idx} 
                className="ovs-svc-row liquid-glass lg-r-md"
                data-open={isOpen ? "" : undefined}
                onMouseEnter={() => setHoverIndex(idx)}
              >
                <div className="ovs-svc-h">
                  <button 
                    type="button" 
                    onClick={() => toggleAccordion(idx)}
                    aria-expanded={isOpen}
                    aria-label={`Toggle details for ${svc.title}`}
                  >
                    <span className="ovs-svc-n">({svc.number})</span>
                    <span className="ovs-svc-t">{svc.title}</span>
                    <span className="ovs-svc-time">{svc.deliveryTime}</span>
                    <span className="ovs-plus" aria-hidden="true"></span>
                  </button>
                </div>

                {/* Collapsible Content */}
                <div 
                  className="ovs-fold"
                  style={{
                    display: 'grid',
                    gridTemplateRows: isOpen ? '1fr' : '0fr',
                    transition: 'grid-template-rows 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)'
                  }}
                >
                  <div style={{ overflow: 'hidden' }}>
                    <div className="ovs-svc-body">
                      <p>{svc.summary}</p>
                      <ul>
                        {svc.tags.map((tag, tIdx) => (
                          <li key={tIdx} className="liquid-glass lg-pill">{tag}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

