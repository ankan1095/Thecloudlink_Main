import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COMPANY_INFO } from '../data/companyData';
import { desktopCanopySrc, mobileCanopySrc } from '../utils/canopyAssets';
import { FINALE_ZOOM_CONFIG } from '../config/finaleConfig';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export default function Finale({ onBookCall }) {
  const finRef = useRef(null);
  const stageRef = useRef(null);
  const windowRef = useRef(null);
  const zoomRef = useRef(null);
  const copyRef = useRef(null);
  const hudRef = useRef(null);

  // Debug HUD state (?fx=hud)
  const [showHud, setShowHud] = useState(false);

  // Smooth photo opacity crossfade (~0.5s) over the solid sky gradient once fully loaded & decoded
  const [canopyLoaded, setCanopyLoaded] = useState(false);
  const canopyImgRef = useRef(null);

  useEffect(() => {
    const img = canopyImgRef.current;
    if (img) {
      if (img.complete && img.naturalWidth > 0) {
        setCanopyLoaded(true);
      } else if (img.decode) {
        img.decode()
          .then(() => setCanopyLoaded(true))
          .catch(() => setCanopyLoaded(true));
      }
    }
  }, []);

  const handleCanopyLoad = (e) => {
    const img = e.currentTarget;
    if (img.decode) {
      img.decode()
        .then(() => setCanopyLoaded(true))
        .catch(() => setCanopyLoaded(true));
    } else {
      setCanopyLoaded(true);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('fx=hud')) {
      setShowHud(true);
    }
  }, []);

  useEffect(() => {
    const finEl = finRef.current;
    const stageEl = stageRef.current;
    const windowEl = windowRef.current;
    const zoomEl = zoomRef.current;
    const copyEl = copyRef.current;

    if (!finEl || !stageEl || !windowEl || !zoomEl || !copyEl) return;

    const ctx = gsap.context(() => {
      const isMobile = window.innerWidth < 1024;
      const isOriginalTimeline = typeof window !== 'undefined' && window.location.search.includes('finale=orig');
      const isOldScale = typeof window !== 'undefined' && window.location.search.includes('scale=old');
      const baseCfg = isMobile ? FINALE_ZOOM_CONFIG.mobile : FINALE_ZOOM_CONFIG.desktop;
      const cfg = isOldScale 
        ? { ...baseCfg, peakScale: isMobile ? 2.6 : 2.8 }
        : baseCfg;

      // CINEMATIC SKY-ZOOM OUT, THEN DELAYED TEXT REVEAL TIMELINE
      // Total scroll track: 240svh on mobile, 250vh on desktop.
      // Phase 1 (0.00 -> 0.65): Camera starts zoomed-in on sky opening and zooms OUT to reveal full canopy trees.
      // Phase 2 (0.65 -> 0.88): ONLY AFTER zoom motion finishes, headline, paragraph & buttons fade in and rise.
      // Phase 3 (0.88 -> 1.00): Hold state with full composition settled, then footer attaches seamlessly.
      // Reverse scroll cleanly reverses everything: text hides first, then camera zooms back into the sky opening.
      // Temporary ?finale=orig flag restores the historical desktop timeline (scale 2.6, rotate -6deg, copy from 0.2s).
      const finTl = gsap.timeline({
        scrollTrigger: {
          trigger: finEl,
          start: isOriginalTimeline ? 'top 75%' : 'top top',
          end: 'bottom bottom',
          scrub: isOriginalTimeline ? 0.9 : 0.8,
          invalidateOnRefresh: true,
          onEnter: () => {
            if (zoomEl) zoomEl.style.willChange = 'transform';
          },
          onLeave: () => {
            if (zoomEl) zoomEl.style.willChange = 'auto';
          },
          onEnterBack: () => {
            if (zoomEl) zoomEl.style.willChange = 'transform';
          },
          onLeaveBack: () => {
            if (zoomEl) zoomEl.style.willChange = 'auto';
          }
        },
        onUpdate: () => {
          if (hudRef.current) {
            const stageRect = stageEl.getBoundingClientRect();
            const progress = finTl.progress();
            const curScale = progress <= 0.65 
              ? (cfg.peakScale - (cfg.peakScale - 1.0) * (progress / 0.65)).toFixed(3)
              : '1.000';
            const curRotate = progress <= 0.65 
              ? (cfg.rotate * (1 - progress / 0.65)).toFixed(2) + '°'
              : '0.00°';
            const copyOpacity = window.getComputedStyle(copyEl).opacity;
            const isPinned = Math.abs(stageRect.top) < 2;

            hudRef.current.innerHTML = `
              <div style="font-weight:700;margin-bottom:4px;border-bottom:1px solid rgba(255,255,255,0.25);padding-bottom:2px;color:#38bdf8;">
                FINALE DEBUG HUD (?fx=hud${isOriginalTimeline ? '&finale=orig' : ''})
              </div>
              <div>ST Progress: <span style="color:#38bdf8;font-weight:600">${progress.toFixed(3)}</span></div>
              <div>Sky Scale: <span style="color:#4ade80;font-weight:600">${curScale}</span></div>
              <div>Sky Rotate: <span style="color:#fbbf24">${curRotate}</span></div>
              <div>Copy Opacity: <span style="color:#f472b6;font-weight:600">${parseFloat(copyOpacity).toFixed(3)}</span></div>
              <div>Stage Top: <span style="color:${isPinned ? '#4ade80' : '#f87171'};font-weight:600">${Math.round(stageRect.top)}px</span> (${isPinned ? 'PINNED' : 'FLOW'})</div>
              <div>Scroll Y: <span style="color:#94a3b8">${Math.round(window.scrollY)}px</span></div>
            `;
          }
        }
      });

      if (isOriginalTimeline) {
        // Original historical desktop timeline (?finale=orig)
        finTl.fromTo(windowEl, {
          '--ovs-wi': '0%',
          '--ovs-wr': '0px'
        }, {
          '--ovs-wi': '0%',
          '--ovs-wr': '0px',
          ease: 'none',
          duration: 0.6
        }, 0);

        finTl.fromTo(zoomEl, {
          scale: 2.6,
          rotate: -6
        }, {
          scale: 1,
          rotate: 0,
          ease: 'power3.out',
          duration: 0.9
        }, 0);

        finTl.fromTo(copyEl, {
          y: 24,
          autoAlpha: 1
        }, {
          y: 0,
          autoAlpha: 1,
          duration: 0.4,
          ease: 'power2.out'
        }, 0.2);

      } else {
        // Production Tuned Timeline (Scale 2.6 mob / 2.8 desk, rotate -2.2 / -2.5, delayed text reveal)
        finTl.fromTo(windowEl, {
          '--ovs-wi': isMobile ? '0%' : '3%',
          '--ovs-wr': isMobile ? '0px' : '24px'
        }, {
          '--ovs-wi': '0%',
          '--ovs-wr': '0px',
          ease: 'power1.inOut',
          duration: 0.35
        }, 0);

        finTl.fromTo(zoomEl, {
          scale: cfg.peakScale,
          rotate: cfg.rotate
        }, {
          scale: 1.0,
          rotate: 0,
          ease: 'power1.inOut',
          duration: 0.65
        }, 0);

        finTl.fromTo(copyEl, {
          autoAlpha: 0,
          y: 40,
          scale: 0.96
        }, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.23,
          ease: 'power2.out'
        }, 0.65);
      }

    }, finEl);

    // Refresh ScrollTrigger when fonts and images are ready
    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    const img = finEl.querySelector('img');
    if (img && !img.complete) {
      img.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    }

    // Debounced ResizeObserver on the Contact Section directly above Finale
    const contactEl = document.querySelector('#contact, [data-sec="contact"]');
    let resizeTimer;
    let ro;
    if (contactEl && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          ScrollTrigger.refresh();
        }, 150);
      });
      ro.observe(contactEl);
    }

    const initialTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 300);

    return () => {
      clearTimeout(initialTimer);
      clearTimeout(resizeTimer);
      if (ro) ro.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section 
      id="finale"
      ref={finRef}
      className="ovs-fin" 
      data-fin="true" 
      data-sec="finale" 
      aria-labelledby="ovsr0cta"
    >
      <div ref={stageRef} className="ovs-fin-stage">
        {/* Animated Window with Inset Clip-Path and Reverse Canopy Zoom */}
        <div 
          ref={windowRef}
          className="ovs-fin-card ovs-window" 
          style={{ 
            '--ovs-wi': '0%', 
            '--ovs-wr': '0px' 
          }}
        >
          {/* Canopy Photo Layer: Starts zoomed into sky, progressively reveals full forest */}
          <div 
            className="ovs-canopy ovs-photo" 
            data-photo="true" 
            aria-hidden="true" 
            data-drawn=""
          >
            <div className="ovs-layer" data-layer="0">
              <div 
                ref={zoomRef}
                className="ovs-zoom" 
                data-zoom="0"
                style={{
                  transform: typeof window !== 'undefined' && window.innerWidth < 1024 
                    ? `scale(${FINALE_ZOOM_CONFIG.mobile.peakScale}) rotate(${FINALE_ZOOM_CONFIG.mobile.rotate}deg)` 
                    : `scale(${FINALE_ZOOM_CONFIG.desktop.peakScale}) rotate(${FINALE_ZOOM_CONFIG.desktop.rotate}deg)`,
                  transformOrigin: typeof window !== 'undefined' && window.innerWidth < 1024 
                    ? FINALE_ZOOM_CONFIG.mobile.transformOrigin 
                    : FINALE_ZOOM_CONFIG.desktop.transformOrigin
                }}
              >
                <div className="ovs-sway ovs-sway-p">
                  <picture className="ovs-canopy-picture w-full h-full block">
                    <source media="(max-width: 1023px)" srcSet={mobileCanopySrc} />
                    <img 
                      ref={canopyImgRef}
                      src={desktopCanopySrc} 
                      alt="Canopy Forest Full View" 
                      loading="lazy"
                      decoding="async"
                      className="ovs-cv ovs-pcv"
                      onLoad={handleCanopyLoad}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: typeof window !== 'undefined' && window.innerWidth < 1024 
                          ? FINALE_ZOOM_CONFIG.mobile.objectPosition 
                          : FINALE_ZOOM_CONFIG.desktop.objectPosition,
                        display: 'block',
                        opacity: canopyLoaded ? 1 : 0,
                        transition: 'opacity 0.5s ease-out'
                      }}
                    />
                  </picture>
                </div>
              </div>
            </div>
          </div>

          {/* Finale Call to Action Content - Starts HIDDEN, reveals after zoom-out */}
          <div 
            ref={copyRef}
            className="ovs-fin-copy"
            style={{
              opacity: 0,
              visibility: 'hidden',
              transform: 'translateY(40px) scale(0.96)'
            }}
          >
            <h2 id="ovsr0cta" className="ovs-fin-h font-serif">
              Let's Build Something Meaningful for Your Business.
            </h2>
            <p>
              Tell us about your project, idea or business challenge. You will hear back directly from our team within 24 hours with a practical milestone roadmap, transparent pricing, and free initial scoping.
            </p>
            <div className="ovs-fin-actions">
              <button
                type="button"
                className="ovs-btn ovs-btn-book-cta ovs-btn-xl shadow-lg transition-transform hover:scale-105"
                onClick={onBookCall}
              >
                <span>Discuss Your Project</span>
                <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <a
                href={`mailto:${COMPANY_INFO.email}`}
                className="ovs-btn ovs-btn-fin-secondary ovs-btn-xl shadow-md transition-all hover:scale-105"
              >
                <span aria-live="polite">{COMPANY_INFO.email}</span>
                <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M5.5 5.5V3.5h7v7h-2M3.5 5.5h7v7h-7z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Temporary Debug HUD (?fx=hud) */}
      {showHud && (
        <div 
          ref={hudRef}
          id="finale-debug-hud"
          style={{
            position: 'fixed',
            bottom: '16px',
            left: '16px',
            zIndex: 999999,
            background: 'rgba(15, 23, 42, 0.94)',
            color: '#f8fafc',
            padding: '12px 16px',
            borderRadius: '10px',
            fontSize: '12px',
            fontFamily: 'monospace',
            lineHeight: '1.6',
            boxShadow: '0 8px 30px rgba(0,0,0,0.6)',
            border: '1px solid rgba(56, 189, 248, 0.5)',
            pointerEvents: 'none'
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: '4px', color: '#38bdf8' }}>FINALE DEBUG HUD (?fx=hud)</div>
          <div>Scroll into section to activate HUD telemetry...</div>
        </div>
      )}
    </section>
  );
}
