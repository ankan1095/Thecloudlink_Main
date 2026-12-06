import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COMPANY_INFO, CLIENT_LOGOS } from '../data/companyData';
import { desktopCanopySrc, mobileCanopySrc } from '../utils/canopyAssets';
import { HERO_ZOOM_CONFIG } from '../config/heroConfig';
import InteractiveText from './InteractiveText';

// Natural green canopy leaf colors matching the lush tree foliage in the hero photo (Images 1 & 2)
const CANOPY_LEAF_COLORS = [
  '#4e9127', // medium forest leaf green
  '#63a830', // sunlit vibrant leaf green
  '#3d781e', // deep canopy emerald green
  '#74bd39', // fresh bright spring leaf green
  '#438021', // rich organic tree green
  '#599c2b'  // natural foliage green
];

gsap.registerPlugin(ScrollTrigger);

export default function Hero({ onBookCall }) {
  const [activeWordIndex, setActiveWordIndex] = useState(0);
  const words = COMPANY_INFO.hero.words;
  const [slotWidths, setSlotWidths] = useState({});
  const phraseRefs = useRef([]);

  const heroRef = useRef(null);
  const stageRef = useRef(null);
  const layerRef = useRef(null);
  const zoomRef = useRef(null);
  const swayRef = useRef(null);
  const copyRef = useRef(null);
  const burstLeavesRef = useRef([]);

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

  // Dynamic measurement of rotating slot widths to perfectly fit each phrase and animate width
  useEffect(() => {
    const measurePhrases = () => {
      const nextWidths = {};
      words.forEach((_, idx) => {
        const el = phraseRefs.current[idx];
        if (el) {
          const w = el.getBoundingClientRect().width;
          if (w > 0) {
            nextWidths[idx] = Math.ceil(w);
          }
        }
      });
      if (Object.keys(nextWidths).length === words.length) {
        setSlotWidths(nextWidths);
      }
    };

    measurePhrases();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measurePhrases);
    }

    window.addEventListener('resize', measurePhrases);
    return () => window.removeEventListener('resize', measurePhrases);
  }, [words]);

  // Cycling 3D word morphing
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveWordIndex((prev) => (prev + 1) % words.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [words.length]);

  // GSAP Cinematic Scroll-Driven Camera Zoom + Mouse Parallax + Elastic Sway
  useEffect(() => {
    const heroEl = heroRef.current;
    const stageEl = stageRef.current;
    const zoomEl = zoomRef.current;
    const layerEl = layerRef.current;
    const swayEl = swayRef.current;
    const copyEl = copyRef.current;

    if (!heroEl || !stageEl || !zoomEl || !copyEl) return;

    const ctx = gsap.context(() => {
      // 1. Initial Entrance Animation on Page Load
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .fromTo(copyEl.querySelector('.ovs-status'), { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1 }, 0.2)
        .fromTo(copyEl.querySelectorAll('.ovs-line > span'), { yPercent: 110, rotate: 2 }, { yPercent: 0, rotate: 0, duration: 1.4, stagger: 0.1 }, 0.25)
        .fromTo(copyEl.querySelector('.ovs-trusted'), { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1 }, 0.8)
        .fromTo(copyEl.querySelectorAll('.ovs-logo'), { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.06 }, 0.9);

      // 2. Cinematic Scroll-Driven Camera Zoom & Canopy Expansion:
      // Desktop: 0 to 100vh zooms, then 100 to 200vh StackCard slides over it.
      // Mobile (<768px): smooth 45svh scrub so camera zooms into sky without blank sky dead zone
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
      const nextCard = heroEl.nextElementSibling;
      const heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: heroEl,
          start: 'top top',
          end: () => '+=' + (isMobile ? Math.round(window.innerHeight * 0.45) : window.innerHeight),
          scrub: 0.8,
          invalidateOnRefresh: true,
        }
      });

      // Camera zooms smoothly forward and upward into the sky opening (capped to safe scale on mobile)
      heroTl.to(zoomEl, {
        scale: isMobile ? HERO_ZOOM_CONFIG.mobile.peakScale : HERO_ZOOM_CONFIG.desktop.peakScale,
        yPercent: isMobile ? HERO_ZOOM_CONFIG.mobile.yPercent : HERO_ZOOM_CONFIG.desktop.yPercent,
        rotate: isMobile ? HERO_ZOOM_CONFIG.mobile.rotate : HERO_ZOOM_CONFIG.desktop.rotate,
        transformOrigin: isMobile ? HERO_ZOOM_CONFIG.mobile.transformOrigin : HERO_ZOOM_CONFIG.desktop.transformOrigin,
        ease: 'none',
        duration: 1
      }, 0);

      // Hero text moves upward, scales slightly, and fades out cleanly into the sky as next card approaches
      // On mobile, fade starts at 0.45 so text fades smoothly to 0 right at 1.0 as the first card docks at the viewport bottom, preventing a blank-sky gap
      heroTl.to(copyEl, {
        y: () => -window.innerHeight * 0.18,
        scale: 0.92,
        autoAlpha: 0,
        ease: 'power1.inOut',
        duration: 0.55
      }, isMobile ? 0.45 : 0.25);

      // Canopy tree layer smoothly cross-fades into open sky
      heroTl.to('.ovs-photo .ovs-layer[data-layer="0"]', {
        opacity: 0.35,
        ease: 'none',
        duration: 0.9
      }, 0.1);

      heroTl.to('.ovs-falls', {
        autoAlpha: 0,
        duration: 0.45
      }, 0.15);

      // Blur the fixed global background when next card reaches 40%
      ScrollTrigger.create({
        trigger: nextCard || heroEl,
        start: 'top 40%',
        onEnter: () => {
          const bg = document.querySelector('.ovs-fixed-backdrop');
          if (bg) bg.classList.add('is-blurred');
        },
        onLeaveBack: () => {
          const bg = document.querySelector('.ovs-fixed-backdrop');
          if (bg) bg.classList.remove('is-blurred');
        }
      });

      // 3. Subtle Smooth Mouse Parallax
      const quickX = gsap.quickTo(layerEl, 'x', { duration: 1.4, ease: 'power3.out' });
      const quickY = gsap.quickTo(layerEl, 'y', { duration: 1.4, ease: 'power3.out' });
      const quickCopyX = gsap.quickTo(copyEl, 'x', { duration: 1.6, ease: 'power3.out' });

      const handlePointerMove = (e) => {
        const rect = stageEl.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        quickX(-nx * 24);
        quickY(-ny * 16);
        quickCopyX(nx * 8);
      };

      stageEl.addEventListener('pointermove', handlePointerMove, { passive: true });

      return () => {
        stageEl.removeEventListener('pointermove', handlePointerMove);
      };
    }, heroEl);

    return () => ctx.revert();
  }, []);

  // 4. Side Click / Stage Click Elastic Camera Sway & Leaf Burst Vibration
  const handleStageClick = (e) => {
    if (e.target.closest('a, button')) return;
    const stageEl = stageRef.current;
    const swayEl = swayRef.current;
    if (!stageEl || !swayEl) return;

    const rect = stageEl.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / rect.width;
    const dir = clickX < 0.5 ? 1 : -1;

    // Camera elastic sway vibration
    gsap.timeline()
      .to(swayEl, {
        rotate: dir * 1.8,
        scale: 1.025,
        duration: 0.28,
        ease: 'power2.out'
      })
      .to(swayEl, {
        rotate: 0,
        scale: 1,
        duration: 1.6,
        ease: 'elastic.out(1, 0.35)'
      });

    // Burst falling leaves
    burstLeavesRef.current.forEach((leaf, idx) => {
      if (!leaf) return;
      gsap.killTweensOf(leaf);
      gsap.fromTo(leaf, {
        x: rect.width * (0.15 + Math.random() * 0.7),
        y: -40,
        rotate: Math.random() * 360,
        autoAlpha: 1
      }, {
        x: `+=${dir * (90 + Math.random() * 220)}`,
        y: window.innerHeight * (0.75 + Math.random() * 0.4),
        rotate: `+=${200 + Math.random() * 320}`,
        duration: 3 + Math.random() * 2,
        delay: idx * 0.05,
        ease: 'power1.in',
        onComplete: () => {
          gsap.set(leaf, { autoAlpha: 0 });
        }
      });
    });
  };

  const currentWord = words[activeWordIndex];

  return (
    <section 
      ref={heroRef}
      className="ovs-hero" 
      data-hero="true" 
      data-sec="top" 
      aria-label="Introduction"
    >
      <div 
        ref={stageRef}
        className="ovs-stage cursor-pointer relative"
        onClick={handleStageClick}
      >
        {/* Canopy Photo Layer with 3D Parallax & Camera Zoom Engine */}
        <div 
          className="ovs-canopy ovs-photo" 
          data-photo="true" 
          aria-hidden="true" 
          data-drawn=""
        >
          <div className="ovs-layer" ref={layerRef} data-layer="0">
            <div className="ovs-zoom" ref={zoomRef} data-zoom="0">
              <div className="ovs-sway ovs-sway-p" ref={swayRef}>
                <picture className="ovs-canopy-picture w-full h-full block">
                  <source media="(max-width: 1023px)" srcSet={mobileCanopySrc} />
                  <img 
                    ref={canopyImgRef}
                    src={desktopCanopySrc} 
                    alt="Forest Canopy View" 
                    className="ovs-cv ovs-pcv"
                    fetchpriority="high"
                    loading="eager"
                    decoding="async"
                    onLoad={handleCanopyLoad}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'center 42%',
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

        {/* 14 Floating Autumn Leaves (Idle Drift & Click Burst) */}
        <div className="ovs-falls" aria-hidden="true">
          {Array.from({ length: 14 }).map((_, i) => (
            <span
              key={i}
              ref={el => { if (i >= 5) burstLeavesRef.current[i - 5] = el; }}
              className={`ovs-fall ${i < 5 ? 'ovs-leaf-anim' : ''}`}
              data-fall={i < 5 ? 'idle' : 'burst'}
              style={{
                position: 'absolute',
                left: `${10 + (i * 6.5)}%`,
                top: `${14 + (i * 5.2)}%`,
                opacity: i < 5 ? 0.9 : 0,
                visibility: 'visible',
                transform: `rotate(${(i * 47) % 360}deg)`
              }}
            >
              <svg 
                className="ovs-svg" 
                viewBox="0 0 24 24" 
                style={{ 
                  color: CANOPY_LEAF_COLORS[i % CANOPY_LEAF_COLORS.length], 
                  width: '24px', 
                  height: '24px', 
                  filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.25))' 
                }}
              >
                <path fill="currentColor" d="M2 12C6 5 14 3.5 22 12c-8 8.5-16 7-20 0z" />
                <path d="M3 12h17" stroke="rgba(0,0,0,.25)" strokeWidth="0.8" />
              </svg>
            </span>
          ))}
        </div>

        {/* Hero Editorial Content Landmark */}
        <div ref={copyRef} className="ovs-copy">
          {/* Live Status Beacon */}
          <p 
            className="ovs-status cursor-pointer" 
            onClick={onBookCall}
          >
            <i></i>
            <InteractiveText text={COMPANY_INFO.statusBadge} />
          </p>

          {/* Morphing 3D Editorial Headline with Real Transparent Optical Magnifier & Bounce */}
          <h1 className="ovs-h1 font-serif">
            <span className="ovs-line block">
              <InteractiveText 
                text={COMPANY_INFO.hero.lead} 
                className="inline-block"
              />
            </span>

            <span 
              className="ovs-line ovs-line-morph"
              style={{ 
                display: 'flex', 
                alignItems: 'baseline', 
                justifyContent: 'center', 
                overflow: 'visible',
                gap: '0.25em'
              }}
            >
              <span 
                className="ovs-morph-slot" 
                style={{ 
                  fontFamily: 'var(--ovs-serif)', 
                  position: 'relative',
                  display: 'inline-flex',
                  alignItems: 'baseline',
                  verticalAlign: 'baseline',
                  whiteSpace: 'nowrap',
                  textAlign: 'center',
                  overflow: 'visible'
                }}
              >
                {/* Physical spacer: guarantees slot is strictly as wide as the widest phrase */}
                <span 
                  aria-hidden="true" 
                  style={{ 
                    visibility: 'hidden', 
                    opacity: 0, 
                    pointerEvents: 'none', 
                    userSelect: 'none',
                    display: 'inline-grid',
                    gridTemplateAreas: '"slot"',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {words.map((w) => (
                    <span 
                      key={w} 
                      className="ovs-morph-phrase font-semibold"
                      style={{ 
                        gridArea: 'slot', 
                        whiteSpace: 'nowrap', 
                        textAlign: 'center',
                        fontFamily: 'var(--ovs-serif)',
                        letterSpacing: '0'
                      }}
                    >
                      {w}
                    </span>
                  ))}
                </span>

                {/* Rotating phrases cross-fading cleanly with centered alignment */}
                {words.map((w, idx) => (
                  <span
                    key={w}
                    ref={(el) => (phraseRefs.current[idx] = el)}
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: 0,
                      bottom: 0,
                      display: 'inline-flex',
                      alignItems: 'baseline',
                      justifyContent: 'center',
                      whiteSpace: 'nowrap',
                      opacity: activeWordIndex === idx ? 1 : 0,
                      transform: activeWordIndex === idx ? 'translateY(0)' : 'translateY(6px)',
                      transition: 'opacity 0.4s ease, transform 0.4s ease',
                      pointerEvents: activeWordIndex === idx ? 'auto' : 'none',
                      letterSpacing: '0'
                    }}
                    className="ovs-morph-phrase font-semibold"
                  >
                    {w}
                  </span>
                ))}
              </span>
              <span 
                className="ovs-hero-tail" 
                style={{ 
                  whiteSpace: 'nowrap', 
                  display: 'inline-block',
                  marginLeft: '0.25em'
                }}
              >
                <InteractiveText 
                  text={COMPANY_INFO.hero.tail} 
                  className="inline-block"
                />
              </span>
            </span>
          </h1>

          {/* Hero Editorial Sub-Description (High-Contrast Frosted Glass Card) */}
          <p className="ovs-hero-desc text-center mx-auto">
            <span className="hidden sm:inline">
              {COMPANY_INFO.hero.description}
            </span>
            <span className="inline sm:hidden font-medium">
              Practical digital solutions engineered for your goals and budget.
            </span>
          </p>

          {/* Action CTAs (Responsive Stack on Mobile, Row on Desktop) */}
          <div className="ovs-hero-actions flex flex-col sm:flex-row items-center justify-center gap-3 mt-4 sm:mt-7 w-full max-w-xs sm:max-w-none mx-auto px-4 sm:px-0">
            <button
              type="button"
              onClick={onBookCall}
              className="ovs-btn ovs-btn-book-cta w-full sm:w-auto px-7 py-3 rounded-full text-sm font-semibold tracking-wide shadow-md transition-all hover:scale-105 flex items-center justify-center gap-2"
            >
              <InteractiveText text="Discuss Your Project" enableMagnify={false} />
              <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <a
              href="#services"
              className="ovs-btn ovs-btn-line w-full sm:w-auto px-6 py-3 rounded-full text-sm font-medium tracking-wide border transition-all flex items-center justify-center text-center"
            >
              <InteractiveText text="Explore Our Services ↓" enableMagnify={false} />
            </a>
          </div>

          {/* Genuine Capabilities Buttons (Cleanly visible on tablet & desktop, hidden on mobile to remove clutter) */}
          <div className="ovs-trusted mt-8 hidden sm:block">
            <p className="opacity-90 text-xs uppercase tracking-wider font-semibold mb-3 text-sky-800 dark:text-sky-300">
              Core Capabilities & Solutions
            </p>
            <div className="ovs-logos">
              <div className="ovs-logo-row flex items-center justify-center gap-2.5 sm:gap-3 flex-wrap">
                {CLIENT_LOGOS.map((tag, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={onBookCall}
                    className="ovs-capability-btn inline-flex items-center justify-center px-4 py-1.5 sm:px-4.5 sm:py-2 rounded-full text-[11.5px] sm:text-xs font-bold tracking-wider uppercase transition-all duration-200 cursor-pointer shadow-xs select-none bg-[#e0f2fe] text-[#0284c7] border border-[#bae6fd] hover:bg-[#bae6fd] hover:text-[#0369a1] hover:border-[#7dd3fc] hover:-translate-y-0.5 dark:bg-[#0c4a6e]/40 dark:text-[#38bdf8] dark:border-[#0284c7]/40 dark:hover:bg-[#0c4a6e]/70"
                    style={{
                      boxShadow: '0 2px 10px rgba(14, 165, 233, 0.12)',
                    }}
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
