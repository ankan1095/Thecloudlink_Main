import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, useScroll, useSpring, useReducedMotion } from 'framer-motion';

/* ────────────────────────────────────────────────────────
   METHODOLOGY — 3D Spinning Ring Carousel (Exact Reference)
   6 round cards (195px) on an elliptical orbit in perspective.
   Front cards are larger/sharper, rear cards smaller/softer.
   Spins in the same direction the mouse moves with inertia
   and friction. Drag, hover pause, click to snap, keyboard
   arrows. Smooth ring bloom from center on scroll entrance.
   ──────────────────────────────────────────────────────── */

export interface ProcessStage {
  step: string;
  title: string;
  tagline: string;
  description: string;
}

export const METHODOLOGY_STEPS: ProcessStage[] = [
  {
    step: '01',
    title: 'Discover',
    tagline: 'Scope & Architecture',
    description: 'We discuss your business needs, understand your daily workflows, and define a clear milestone roadmap.',
  },
  {
    step: '02',
    title: 'Design',
    tagline: 'UI/UX & Interactive Prototypes',
    description: 'Wireframes, responsive layouts and clickable Figma prototypes so you can experience your software before we write code.',
  },
  {
    step: '03',
    title: 'Develop',
    tagline: 'Crafting Clean Code',
    description: 'Modular, maintainable code built with React, modern Node backends and mobile stacks with complete transparency.',
  },
  {
    step: '04',
    title: 'Test',
    tagline: 'Rigorous Verification & QA',
    description: 'Cross-device audits, browser testing, form checks and edge-case handling to ensure rock-solid stability.',
  },
  {
    step: '05',
    title: 'Deploy',
    tagline: 'Launch & Server Setup',
    description: 'Domain configuration, SSL certificate installation, database provisioning and smooth deployment on your preferred server.',
  },
  {
    step: '06',
    title: 'Support',
    tagline: 'Post-Launch Care',
    description: 'Minimum 3 months included bug fixing and technical assistance, with up to 12 months for eligible complex systems.',
  },
];

const STEP_COUNT = METHODOLOGY_STEPS.length; // 6
const TWO_PI = Math.PI * 2;
const CARD_SIZE = 210; // Enlarged +15px (was 195px, now 210px) as requested

// Tuning constants: AUTO_DIRECTION & AUTO_SPEED_DEG_PER_SEC
export const AUTO_DIRECTION = -1; // -1 for right-to-left, 1 for left-to-right
export const AUTO_SPEED_DEG_PER_SEC = 40; // 40 deg/s (~9s per full rev)
const AUTO_SPEED_RAD_PER_SEC = (AUTO_SPEED_DEG_PER_SEC * Math.PI) / 180;

export default function ProcessRing() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const reduced = useReducedMotion();

  const [activeStep, setActiveStep] = useState(1);
  const activeStepRef = useRef(1);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  // Responsive mobile check
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  // Theme check
  const [isLight, setIsLight] = useState(true);
  useEffect(() => {
    const updateTheme = () => {
      const root = document.querySelector('.ovs-root');
      const isDark = document.documentElement.classList.contains('dark') || 
                     document.documentElement.getAttribute('data-scheme') === 'dark' ||
                     root?.getAttribute('data-scheme') === 'dark';
      setIsLight(!isDark);
    };
    updateTheme();
    const obs = new MutationObserver(updateTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-scheme'] });
    const root = document.querySelector('.ovs-root');
    if (root) {
      obs.observe(root, { attributes: true, attributeFilter: ['data-scheme'] });
    }
    return () => obs.disconnect();
  }, []);

  // Scroll Entrance Bloom (starts scale 0.2 in center and blooms out to 1.0 on scroll into view)
  const { scrollYProgress: entranceRaw } = useScroll({
    target: sectionRef,
    offset: ['start 0.92', 'start 0.40'],
  });

  const smoothProgress = useSpring(entranceRaw, {
    stiffness: 140,
    damping: 28,
    mass: 0.8,
    restDelta: 0.0005,
  });

  const { scrollYProgress: viewportRaw } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothViewportProgress = useSpring(viewportRaw, {
    stiffness: 120,
    damping: 26,
    mass: 0.8,
    restDelta: 0.0005,
  });

  const bloomRef = useRef({ scale: 1, opacity: 1, scrollRot: 0 });

  useEffect(() => {
    if (reduced) return;
    const unsub1 = smoothProgress.on('change', (v) => {
      bloomRef.current.scale = 0.2 + 0.8 * v;
      bloomRef.current.opacity = Math.min(1, v * 1.5);
    });
    const unsub2 = smoothViewportProgress.on('change', (v) => {
      bloomRef.current.scrollRot = v * (Math.PI / 3);
    });
    return () => {
      unsub1();
      unsub2();
    };
  }, [smoothProgress, smoothViewportProgress, reduced]);

  // Mutable animation state
  const angleRef = useRef(-1 * (TWO_PI / STEP_COUNT)); // Initial stage 1 (Design)
  const velRef = useRef(0);
  const idleFactorRef = useRef(1.0);
  const isHoveredRef = useRef(false);
  const snapRef = useRef<number | null>(null);
  const dragRef = useRef<{ startX: number; startAngle: number; history: { x: number; time: number }[] } | null>(null);
  const targetTiltXRef = useRef(0);
  const currentTiltXRef = useRef(0);
  const lastFrameTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const getCardAngle = useCallback((i: number, baseAngle: number) => {
    return baseAngle + (i / STEP_COUNT) * TWO_PI;
  }, []);

  const layoutCards = useCallback((dt: number = 1 / 60) => {
    const container = containerRef.current;
    if (!container || reduced) return;

    // Time-based smooth easing of tiltX towards target
    currentTiltXRef.current += (targetTiltXRef.current - currentTiltXRef.current) * (1 - Math.exp(-dt / 0.15));
    container.style.transform = `rotateX(${currentTiltXRef.current.toFixed(2)}deg)`;

    const cw = container.clientWidth;
    const ch = container.clientHeight;
    const cx = cw / 2;
    const cy = ch / 2;
    const bScale = bloomRef.current.scale;

    // Ellipse radius tuned for larger 210px cards on desktop, compact within mobile width
    const rx = Math.min(cw * (isMobile ? 0.30 : 0.43), 445) * bScale;
    const ry = Math.min(ch * (isMobile ? 0.18 : 0.24), 135) * bScale;

    let maxDepth = -999;
    let frontIdx = 0;

    for (let i = 0; i < STEP_COUNT; i++) {
      const card = cardsRef.current[i];
      if (!card) continue;

      const a = getCardAngle(i, angleRef.current + bloomRef.current.scrollRot);
      const x = cx + Math.sin(a) * rx;
      const y = cy + Math.cos(a) * ry * 0.65;
      const depth = Math.cos(a);

      if (depth > maxDepth) {
        maxDepth = depth;
        frontIdx = i;
      }

      // Front card keeps slightly larger scale (~1.16 vs 0.88 back)
      const scale = (0.88 + 0.28 * ((depth + 1) / 2)) * bScale;
      const z = Math.round((depth + 1) * 50);
      const blur = depth < -0.2 ? (isLight ? 0.35 : 0.75) : 0;
      const brightness = isLight ? (0.95 + 0.05 * ((depth + 1) / 2)) : (0.76 + 0.24 * ((depth + 1) / 2));

      card.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      card.style.zIndex = String(z);
      if (isMobile) {
        // Mobile Chromium optimization: avoid dynamic filter:blur() which forces low-res rasterization and blocky artifacts!
        card.style.filter = 'none';
        card.style.opacity = String((0.75 + 0.25 * ((depth + 1) / 2)).toFixed(2));
      } else {
        card.style.opacity = '1';
        card.style.filter = blur > 0 ? `blur(${blur}px) brightness(${brightness.toFixed(2)})` : `brightness(${brightness.toFixed(2)})`;
      }
    }

    if (activeStepRef.current !== frontIdx) {
      activeStepRef.current = frontIdx;
      setActiveStep(frontIdx);
    }
  }, [getCardAngle, reduced, isLight, isMobile]);

  const tick = useCallback((now?: number) => {
    rafRef.current = null;
    if (reduced) return;

    const nowTime = typeof now === 'number' ? now : performance.now();
    if (lastFrameTimeRef.current === null) {
      lastFrameTimeRef.current = nowTime;
    }
    const rawDt = (nowTime - lastFrameTimeRef.current) / 1000;
    lastFrameTimeRef.current = nowTime;
    const dt = Math.min(1 / 30, Math.max(0.001, rawDt));

    // Hover eases IDLE rotation to a stop over ~300ms; leaving eases back to idle over ~600ms
    const targetIdleFactor = isHoveredRef.current ? 0 : 1;
    const idleTau = isHoveredRef.current ? 0.09 : 0.18;
    idleFactorRef.current += (targetIdleFactor - idleFactorRef.current) * (1 - Math.exp(-dt / idleTau));

    const snap = snapRef.current;

    if (snap !== null) {
      // Snap animation
      const diff = snap - angleRef.current;
      const snapSpeed = 6;
      velRef.current = 0;
      angleRef.current += diff * snapSpeed * dt;
      if (Math.abs(diff) < 0.002) {
        angleRef.current = snap;
        snapRef.current = null;
      }
    } else if (dragRef.current) {
      // Dragging directly updates angle in onMove
    } else {
      // Inertia with friction: decay exponentially with time constant ~1.9s
      if (Math.abs(velRef.current) > 0.02) {
        angleRef.current += velRef.current * dt;
        velRef.current *= Math.exp(-dt / 1.9);
      } else {
        velRef.current = 0;
      }

      // Blend smoothly into idle right-to-left rotation
      const idleVel = AUTO_DIRECTION * AUTO_SPEED_RAD_PER_SEC * idleFactorRef.current;
      angleRef.current += idleVel * dt;
    }

    layoutCards(dt);
    rafRef.current = requestAnimationFrame(tick);
  }, [layoutCards, reduced]);

  // Start animation loop with IntersectionObserver
  useEffect(() => {
    if (reduced) return;
    const container = containerRef.current;
    if (!container) return;

    let visible = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && rafRef.current === null) {
          rafRef.current = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(container);
    layoutCards();

    return () => {
      observer.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [tick, layoutCards, reduced]);

  // Resize handler
  useEffect(() => {
    if (reduced) return;
    const onResize = () => layoutCards();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [layoutCards, reduced]);

  // Pointer drag handling with smooth inertia
  useEffect(() => {
    if (reduced) return;
    const container = containerRef.current;
    if (!container) return;

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      container.setPointerCapture(e.pointerId);
      snapRef.current = null;
      velRef.current = 0;
      dragRef.current = {
        startX: e.clientX,
        startAngle: angleRef.current,
        history: [{ x: e.clientX, time: performance.now() }],
      };
    };

    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const now = performance.now();
      const dx = e.clientX - d.startX;
      const sensitivity = 0.005;
      angleRef.current = d.startAngle + dx * sensitivity;

      d.history.push({ x: e.clientX, time: now });
      d.history = d.history.filter((h) => now - h.time <= 80);
    };

    const onUp = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      if (container.hasPointerCapture(e.pointerId)) {
        container.releasePointerCapture(e.pointerId);
      }
      const history = d.history;
      if (history.length >= 2) {
        const oldest = history[0];
        const latest = history[history.length - 1];
        const dtSec = Math.max(0.001, (latest.time - oldest.time) / 1000);
        const dx = latest.x - oldest.x;
        const sensitivity = 0.005;
        const calculatedVel = (dx * sensitivity) / dtSec;
        const maxVel = (720 * Math.PI) / 180;
        velRef.current = Math.max(-maxVel, Math.min(maxVel, calculatedVel));
      }
      dragRef.current = null;
    };

    container.addEventListener('pointerdown', onDown);
    container.addEventListener('pointermove', onMove);
    container.addEventListener('pointerup', onUp);
    container.addEventListener('pointercancel', onUp);

    return () => {
      container.removeEventListener('pointerdown', onDown);
      container.removeEventListener('pointermove', onMove);
      container.removeEventListener('pointerup', onUp);
      container.removeEventListener('pointercancel', onUp);
    };
  }, [reduced]);

  // Click to snap
  const handleCardClick = useCallback((idx: number) => {
    if (reduced) return;
    velRef.current = 0;
    const targetAngle = -(idx / STEP_COUNT) * TWO_PI;
    const current = angleRef.current % TWO_PI;
    let diff = targetAngle - current;
    while (diff > Math.PI) diff -= TWO_PI;
    while (diff < -Math.PI) diff += TWO_PI;
    snapRef.current = angleRef.current + diff;
    setFocusedIndex(idx);
    setActiveStep(idx);
    activeStepRef.current = idx;
  }, [reduced]);

  // Hover pause
  const handleHover = useCallback((enter: boolean) => {
    if (reduced) return;
    isHoveredRef.current = enter;
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      id="methodology"
      className="relative pt-10 md:pt-16 pb-4 md:pb-6 w-full overflow-hidden select-none transition-colors duration-500"
      style={{
        scrollMarginTop: '84px',
        position: 'relative',
        zIndex: 15,
        background: 'var(--ovs-paper)',
        isolation: 'isolate',
      }}
      aria-label="Our Methodology — From First Sketch to Live Production"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 md:px-12 relative z-10">
        {/* ( 04 ) How your product grows kicker in top-left corner */}
        <div className="text-left mb-3">
          <p className="ovs-kicker" data-rv="true">
            <span className="ovs-kicker-n">( 04 )</span>
            <span>How your product grows</span>
          </p>
        </div>

        {/* Section Header */}
        <div className="text-center mb-5 md:mb-8 max-w-3xl mx-auto px-2">
          {/* Luminous Pill Eyebrow */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-mono font-bold tracking-[0.16em] uppercase text-[#0284c7] dark:text-[#38bdf8] bg-sky-500/10 border border-sky-500/20 mb-3 shadow-[0_2px_10px_rgba(14,165,233,0.12)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0091ff] animate-pulse" />
            OUR METHODOLOGY
          </div>

          {/* Modern Bold Geometric Sans Heading */}
          <h2
            className="text-2xl sm:text-3xl md:text-4xl lg:text-[44px] font-sans font-bold tracking-tight text-slate-900 dark:text-white leading-[1.18] max-w-2xl mx-auto"
            style={{ 
              color: 'var(--ovs-ink)',
              scrollMarginTop: 'calc(var(--nav-h) + 16px)'
            }}
          >
            From First Conversation to{' '}
            <span className="bg-gradient-to-r from-[#00C6FF] via-[#0091FF] to-[#0072FF] bg-clip-text text-transparent">
              Live Production.
            </span>
          </h2>

          {/* Clean Modern Gradient Accent Line */}
          <div className="flex items-center justify-center gap-2 my-3">
            <div className="h-[2px] w-10 sm:w-16 bg-gradient-to-r from-transparent to-[#0091ff] rounded-full" />
            <div className="w-1.5 h-1.5 rounded-full bg-[#00C6FF] shadow-[0_0_8px_#00C6FF]" />
            <div className="h-[2px] w-10 sm:w-16 bg-gradient-to-l from-transparent to-[#0091ff] rounded-full" />
          </div>

          <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 font-normal max-w-xl mx-auto leading-relaxed">
            A transparent, six-stage engineering cycle that keeps you in full control without technical complexity.
          </p>
        </div>

        {/* 3D Ring Container */}
        <div
          ref={containerRef}
          className="relative mx-auto select-none cursor-grab active:cursor-grabbing focus:outline-none"
          style={{
            width: '100%',
            maxWidth: '1100px',
            height: isMobile ? '350px' : '480px',
            perspective: '1400px',
            perspectiveOrigin: '50% 45%',
          }}
          tabIndex={0}
          role="region"
          aria-label="Process steps carousel"
          onPointerEnter={() => handleHover(true)}
          onPointerLeave={() => {
            handleHover(false);
            targetTiltXRef.current = 0;
          }}
          onPointerMove={(e) => {
            const container = containerRef.current;
            if (!container) return;
            const rect = container.getBoundingClientRect();
            const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
            targetTiltXRef.current = Math.max(-12, Math.min(12, -relY * 12));
          }}
        >
          {METHODOLOGY_STEPS.map((step, idx) => {
            const isCurrentActive = activeStep === idx;
            const isFocused = focusedIndex === idx;
            const isHighlighted = isFocused || (focusedIndex === null && isCurrentActive);

            return (
              <div
                key={step.step}
                ref={(el) => { cardsRef.current[idx] = el; }}
                className="absolute top-0 left-0 transition-[box-shadow] duration-200"
                style={{
                  width: `${isMobile ? 140 : CARD_SIZE}px`,
                  height: `${isMobile ? 140 : CARD_SIZE}px`,
                  willChange: 'transform, opacity, filter',
                }}
                onClick={() => handleCardClick(idx)}
                onPointerEnter={() => {
                  handleHover(true);
                  setFocusedIndex(idx);
                }}
                onPointerLeave={() => {
                  handleHover(false);
                  setFocusedIndex(null);
                }}
              >
                <div
                  className={`process-ring-card w-full h-full rounded-full bg-white dark:bg-[#0c142b] border-2 flex flex-col items-center justify-center text-center p-3 sm:p-5 transition-all duration-300 cursor-pointer backdrop-blur-md ${
                    isHighlighted
                      ? 'is-highlighted border-[#00C6FF] shadow-[0_12px_36px_rgba(0,198,255,0.28),0_0_24px_rgba(0,198,255,0.2)] scale-105 ring-2 ring-[#00C6FF]/40'
                      : 'border-slate-200/90 dark:border-slate-700/60 shadow-[0_4px_16px_rgba(16,27,53,0.06)] hover:border-[#00C6FF]/60 hover:shadow-md'
                  }`}
                >
                  {/* Step number badge */}
                  <span
                    className={`process-ring-badge w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-mono font-bold mb-1 transition-colors duration-200 ${
                      isHighlighted
                        ? 'is-highlighted bg-gradient-to-r from-[#00C6FF] to-[#0072FF] text-white shadow-md ring-2 ring-[#00C6FF]/40'
                        : 'bg-[#F0F5FA] text-[#00799E] border border-slate-200 dark:bg-slate-800 dark:text-cyan-400'
                    }`}
                  >
                    {step.step}
                  </span>

                  {/* Title */}
                  <h3
                    className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-tight mb-1 tracking-tight"
                    style={{ fontFamily: 'var(--ovs-sans)' }}
                  >
                    {step.title}
                  </h3>

                  {/* Tagline */}
                  <p className="process-ring-tagline text-[9.5px] sm:text-[11px] text-[#0091ff] dark:text-[#00E5FF] font-medium italic mb-1 leading-tight">
                    {step.tagline}
                  </p>

                  {/* Description */}
                  <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 leading-snug line-clamp-2 px-1 font-light">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Animated Connected Process Timeline */}
        <div className="process-stepper-container relative max-w-xl mx-auto mt-6 sm:mt-8 mb-2 px-4 z-10">
          <div className="relative flex items-start justify-between">
            {/* Connecting baseline aligned to center of 28px circle (top = 14px) */}
            <div className="process-stepper-baseline absolute top-[14px] left-0 right-0 h-[2px] -translate-y-1/2" />
            <motion.div
              className="process-stepper-progress absolute top-[14px] left-0 h-[2px] -translate-y-1/2"
              style={{
                width: `${(activeStep / (STEP_COUNT - 1)) * 100}%`,
                transition: 'width 300ms ease-out',
              }}
            />
            {METHODOLOGY_STEPS.map((s, idx) => {
              const isPassed = idx <= activeStep;
              const isCurrent = idx === activeStep;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => handleCardClick(idx)}
                  className="process-stepper-btn relative z-10 flex flex-col items-center group focus:outline-none cursor-pointer"
                  aria-label={`Jump to methodology step ${s.step}: ${s.title}`}
                >
                  <span
                    className={`process-stepper-dot w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-mono font-bold transition-all duration-300 ${
                      isCurrent ? 'is-current' : isPassed ? 'is-passed' : 'is-upcoming'
                    }`}
                  >
                    {s.step}
                  </span>
                  <span
                    className={`process-stepper-label mt-2.5 text-[9.5px] sm:text-[10.5px] font-mono tracking-wider transition-colors duration-200 whitespace-nowrap ${
                      isCurrent ? 'is-current' : ''
                    }`}
                  >
                    {s.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Instruction hint with clear separation */}
        <p className="process-stepper-hint text-center mt-4 sm:mt-6 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] font-mono">
          Drag to spin • Click to focus • Arrow keys to step
        </p>
      </div>
    </section>
  );
}
