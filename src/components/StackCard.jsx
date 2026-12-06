import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isReducedMotion } from '../utils/scrollReveal';

gsap.registerPlugin(ScrollTrigger);

if (typeof window !== 'undefined') {
  window.ScrollTrigger = ScrollTrigger;
  window.__stRefreshCount = window.__stRefreshCount || 0;
  if (!window.__stRefreshHooked) {
    window.__stRefreshHooked = true;
    const origRefresh = ScrollTrigger.refresh;
    ScrollTrigger.refresh = function(...args) {
      window.__stRefreshCount = (window.__stRefreshCount || 0) + 1;
      return origRefresh.apply(this, args);
    };
  }
}

/**
 * StackCard - Kotak Neo-inspired stacking card wrapper.
 * 
 * Ultra-High-Performance Architecture:
 * 1. Single shared registry for all cards.
 * 2. Only evaluates geometry for the currently active/docking card and its sibling (strictly 2 rect reads per frame).
 * 3. Skips entirely when scroll position has not changed (lastScrollY === window.scrollY).
 * 4. Preserves Kotak Neo 2-level 8px desktop peek on >= 1024px:
 *    - Desktop card N peeks above card N+1 and is ONLY hidden when card N+2 (secondNextSibling) docks.
 *    - Mobile card N hides when card N+1 docks (0 peek for tight mobile stack).
 * 5. Strict transitionend filtering: ignores hover, colors, borders, and unrelated bubbling.
 */

// Shared card registry: cardEl -> metadata
const cardRegistry = new Map();
let sharedRo = null;
let sharedRefreshTimer = null;
let isScrollListening = false;
let lastScrollY = -1;
let activeDockingMeta = null;

// Strict whitelist of transition properties that affect document layout/height
const RELEVANT_TRANSITION_PROPS = new Set([
  'height',
  'max-height',
  'grid-template-rows',
  'min-height'
]);

function getSharedResizeObserver() {
  if (!sharedRo && typeof ResizeObserver !== 'undefined') {
    sharedRo = new ResizeObserver((entries) => {
      let heightChanged = false;
      for (const entry of entries) {
        const target = entry.target;
        const meta = cardRegistry.get(target);
        if (meta) {
          const newH = Math.round(entry.contentRect.height);
          if (meta.lastH !== undefined && Math.abs(meta.lastH - newH) >= 2) {
            meta.lastH = newH;
            heightChanged = true;
          } else if (meta.lastH === undefined) {
            meta.lastH = newH;
          }
        }
      }
      if (heightChanged) {
        scheduleSharedStackRefresh();
      }
    });
  }
  return sharedRo;
}

export function updateAllSticky() {
  const isFlatMode = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('stack') === 'flat';
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024;
  const rootStyles = typeof document !== 'undefined' ? getComputedStyle(document.documentElement) : null;
  const navH = rootStyles ? (parseFloat(rootStyles.getPropertyValue('--nav-h')) || (isMobile ? 56 : 84)) : (isMobile ? 56 : 84);
  const vh = typeof window !== 'undefined' ? (document.documentElement.clientHeight || window.innerHeight) : 800;
  const bottomMargin = isMobile ? 10 : 20;

  for (const [cardEl, meta] of cardRegistry.entries()) {
    if (!cardEl || !cardEl.isConnected) continue;

    if (isFlatMode) {
      cardEl.style.position = 'relative';
      cardEl.style.top = '0px';
      cardEl.style.transform = 'none';
      cardEl.style.willChange = 'auto';
      cardEl.style.visibility = 'visible';
      continue;
    }

    const cardIndex = meta.cardIndex || 1;
    const peek = isMobile ? 0 : Math.min((cardIndex - 1) * 8, 16);
    const baseTop = isMobile ? (navH + 6) : (navH + 8 + peek);
    const cardH = cardEl.offsetHeight;
    const availableH = vh - baseTop - bottomMargin;

    const nextSibling = cardEl.nextElementSibling;
    meta.nextSibling = nextSibling;
    meta.secondNextSibling = nextSibling ? nextSibling.nextElementSibling : null;

    const nextIsStack = nextSibling && (
      nextSibling.classList?.contains('stack-card') ||
      nextSibling.id === 'process'
    );

    // Terminal card in stack (e.g. #contact before Finale) remains relative for seamless footer attach
    if (!nextIsStack) {
      cardEl.style.position = 'relative';
      cardEl.style.top = '0px';
      continue;
    }

    cardEl.style.position = 'sticky';
    if (cardH <= availableH) {
      cardEl.style.top = `${baseTop}px`;
    } else {
      const targetTop = vh - cardH - bottomMargin;
      cardEl.style.top = `${targetTop}px`;
    }
  }
}

/**
 * Evaluates geometry for ONE single card (strictly 2 getBoundingClientRect calls).
 * Called by GSAP ScrollTrigger onUpdate/onEnter/onLeave, or by the throttled rAF runner.
 */
function evaluateCardGeometry(meta) {
  if (!meta || !meta.cardEl || !meta.cardEl.isConnected) return;
  const cardEl = meta.cardEl;
  const isMobile = window.innerWidth < 1024;
  const rootStyles = getComputedStyle(document.documentElement);
  const navH = parseFloat(rootStyles.getPropertyValue('--nav-h')) || (isMobile ? 56 : 84);
  const cardIndex = meta.cardIndex || 1;
  const peek = isMobile ? 0 : Math.min((cardIndex - 1) * 8, 16);
  const thresholdTop = isMobile ? (navH + 6) : (navH + 8 + peek);

  if (isMobile) {
    // --- MOBILE: 0 PEEK, HIDES WHEN NEXT SIBLING DOCKS OVER IT ---
    const nextSibling = meta.nextSibling || cardEl.nextElementSibling;
    if (!nextSibling) return;

    // Strictly 2 rect reads:
    const nextRect = nextSibling.getBoundingClientRect();
    const cardRect = cardEl.getBoundingClientRect();

    const isCoveredByNext = (nextRect.top <= thresholdTop + 2) && (nextRect.bottom > 0);
    const isScrolledPast = cardRect.bottom <= 0;
    const shouldCover = isCoveredByNext || isScrolledPast;

    if (meta.isCovered !== shouldCover) {
      meta.isCovered = shouldCover;
      if (shouldCover) {
        cardEl.style.visibility = 'hidden';
        cardEl.classList.add('is-covered');
        cardEl.style.willChange = 'auto';
      } else {
        cardEl.style.visibility = 'visible';
        cardEl.classList.remove('is-covered');
      }
    }
  } else {
    // --- DESKTOP (>= 1024px): 2-LEVEL 8PX PEEK PRESERVED ---
    // Card N peeks above Card N+1 and is ONLY hidden when Card N+2 (secondNextSibling) docks!
    const secondNext = meta.secondNextSibling || (meta.nextSibling ? meta.nextSibling.nextElementSibling : null);
    const hideTrigger = secondNext || meta.nextSibling;
    if (!hideTrigger) return;

    // Strictly 2 rect reads:
    const triggerRect = hideTrigger.getBoundingClientRect();
    const cardRect = cardEl.getBoundingClientRect();

    // On desktop, hideTrigger docks at `navH + peek - 40px`
    const isCoveredByDock = (triggerRect.top <= (navH + peek - 40)) && (triggerRect.bottom > 0);
    const isScrolledPast = cardRect.bottom <= 0;
    const shouldCover = isCoveredByDock || isScrolledPast;

    if (meta.isCovered !== shouldCover) {
      meta.isCovered = shouldCover;
      if (shouldCover) {
        cardEl.style.visibility = 'hidden';
        cardEl.style.pointerEvents = 'none';
        cardEl.classList.add('is-covered');
        cardEl.style.willChange = 'auto';
      } else {
        cardEl.style.visibility = 'visible';
        cardEl.style.pointerEvents = 'auto';
        cardEl.classList.remove('is-covered');
      }
    }
  }
}

/**
 * Comprehensive sweep called only after layout changes (book open, resize, etc.)
 */
function sweepAllCardsGeometry() {
  for (const meta of cardRegistry.values()) {
    evaluateCardGeometry(meta);
  }
}

export function scheduleSharedStackRefresh() {
  if (sharedRefreshTimer) clearTimeout(sharedRefreshTimer);
  sharedRefreshTimer = setTimeout(() => {
    updateAllSticky();
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
    sweepAllCardsGeometry();
  }, 120);
}

let isRafPending = false;
function handleGlobalScroll() {
  const curY = window.scrollY;
  // Skip entirely if scroll position did not change
  if (curY === lastScrollY) return;
  lastScrollY = curY;

  if (isRafPending) return;
  isRafPending = true;
  requestAnimationFrame(() => {
    isRafPending = false;
    // Evaluate geometry ONLY for the currently active docking card (2 rects per frame)
    if (activeDockingMeta) {
      evaluateCardGeometry(activeDockingMeta);
    }
  });
}

function handleGlobalResize() {
  scheduleSharedStackRefresh();
}

function ensureGlobalListeners() {
  if (!isScrollListening && typeof window !== 'undefined') {
    isScrollListening = true;
    window.addEventListener('scroll', handleGlobalScroll, { passive: true });
    window.addEventListener('resize', handleGlobalResize, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleSharedStackRefresh);
    }
  }
}

function cleanupGlobalListenersIfEmpty() {
  if (cardRegistry.size === 0 && isScrollListening && typeof window !== 'undefined') {
    isScrollListening = false;
    window.removeEventListener('scroll', handleGlobalScroll);
    window.removeEventListener('resize', handleGlobalResize);
    if (sharedRo) {
      sharedRo.disconnect();
      sharedRo = null;
    }
    if (sharedRefreshTimer) clearTimeout(sharedRefreshTimer);
  }
}

export default function StackCard({
  children,
  cardIndex = 1,
  id,
  className = '',
  style = {},
  innerClassName = '',
  innerStyle = {}
}) {
  const cardRef = useRef(null);

  useEffect(() => {
    const cardEl = cardRef.current;
    if (!cardEl) return;

    if (isReducedMotion()) return;

    const nextSibling = cardEl.nextElementSibling;
    const secondNextSibling = nextSibling ? nextSibling.nextElementSibling : null;

    // Register card in singleton registry
    const meta = {
      cardEl,
      cardIndex,
      id,
      isCovered: false,
      lastH: cardEl.offsetHeight,
      nextSibling,
      secondNextSibling
    };
    cardRegistry.set(cardEl, meta);

    ensureGlobalListeners();

    const ro = getSharedResizeObserver();
    if (ro) ro.observe(cardEl);

    // Initial sticky positioning calculation
    updateAllSticky();

    // Strict transitionend filtering: only triggers on relevant layout-expanding properties
    const handleTransitionEnd = (e) => {
      if (!RELEVANT_TRANSITION_PROPS.has(e.propertyName)) return;
      const isExpander = e.target === cardEl ||
                         e.target.classList?.contains('ovs-fold') ||
                         e.target.classList?.contains('fl-book-modal') ||
                         e.target.hasAttribute('data-book-id');
      if (!isExpander) return;
      scheduleSharedStackRefresh();
    };

    cardEl.addEventListener('transitionend', handleTransitionEnd);

    // GSAP ScrollTrigger linking this card to its subsequent sibling in the stack
    let tween;
    let secondTrigger;

    const timer = setTimeout(() => {
      const isFlatMode = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('stack') === 'flat';
      if (isFlatMode) return;

      const isMobile = window.innerWidth < 1024;
      const nextSibling = cardEl.nextElementSibling;
      meta.nextSibling = nextSibling;
      meta.secondNextSibling = nextSibling ? nextSibling.nextElementSibling : null;
      if (!nextSibling) return;

      if (isMobile) {
        // Mobile Light GPU-Safe Stacking:
        tween = ScrollTrigger.create({
          trigger: nextSibling,
          start: 'top bottom',
          end: () => {
            const rootStyles = getComputedStyle(document.documentElement);
            const navH = parseFloat(rootStyles.getPropertyValue('--nav-h')) || 56;
            return `top ${navH + 6}px`;
          },
          onEnter: () => {
            cardEl.style.willChange = 'transform';
            activeDockingMeta = meta;
            evaluateCardGeometry(meta);
          },
          onEnterBack: () => {
            cardEl.style.visibility = 'visible';
            cardEl.style.willChange = 'transform';
            cardEl.classList.remove('is-covered');
            meta.isCovered = false;
            activeDockingMeta = meta;
            evaluateCardGeometry(meta);
          },
          onUpdate: (self) => {
            const p = self.progress;
            const scale = 1 - (p * 0.02);
            const y = -p * 6;
            cardEl.style.transform = `scale(${scale}) translateY(${y}px)`;
            activeDockingMeta = meta;
            evaluateCardGeometry(meta);
          },
          onLeave: () => {
            cardEl.style.willChange = 'auto';
            evaluateCardGeometry(meta);
            if (activeDockingMeta === meta) activeDockingMeta = null;
          },
          onLeaveBack: () => {
            cardEl.style.willChange = 'auto';
            cardEl.style.transform = 'none';
            cardEl.style.visibility = 'visible';
            cardEl.classList.remove('is-covered');
            meta.isCovered = false;
            evaluateCardGeometry(meta);
            if (activeDockingMeta === meta) activeDockingMeta = null;
          }
        });
      } else {
        // Desktop (>= 1024px): Kotak Neo Stacking with 2-level peek
        tween = gsap.to(cardEl, {
          scale: 0.985,
          y: -8,
          transformOrigin: 'top center',
          ease: 'none',
          scrollTrigger: {
            trigger: nextSibling,
            start: 'top bottom',
            end: () => {
              const rootStyles = getComputedStyle(document.documentElement);
              const navH = parseFloat(rootStyles.getPropertyValue('--nav-h')) || 84;
              const peek = Math.min((cardIndex - 1) * 8, 16);
              const baseTop = navH + 8 + peek;
              return `top ${baseTop}px`;
            },
            scrub: 0.4,
            invalidateOnRefresh: true
          }
        });

        // Desktop Stacking visibility management:
        // Card N peeks above Card N+1 and is ONLY hidden when Card N+2 (secondNextSibling) docks!
        const secondNext = meta.secondNextSibling;
        const hideTrigger = secondNext || nextSibling;
        if (hideTrigger) {
          secondTrigger = ScrollTrigger.create({
            trigger: hideTrigger,
            start: 'top bottom',
            end: () => {
              const rootStyles = getComputedStyle(document.documentElement);
              const navH = parseFloat(rootStyles.getPropertyValue('--nav-h')) || 84;
              const peek = Math.min((cardIndex - 1) * 8, 16);
              return `top ${navH + peek - 40}px`;
            },
            onEnter: () => {
              activeDockingMeta = meta;
              evaluateCardGeometry(meta);
            },
            onUpdate: () => {
              activeDockingMeta = meta;
              evaluateCardGeometry(meta);
            },
            onLeave: () => {
              evaluateCardGeometry(meta);
              if (activeDockingMeta === meta) activeDockingMeta = null;
            },
            onEnterBack: () => {
              cardEl.style.visibility = 'visible';
              cardEl.style.pointerEvents = 'auto';
              cardEl.classList.remove('is-covered');
              meta.isCovered = false;
              activeDockingMeta = meta;
              evaluateCardGeometry(meta);
            },
            onLeaveBack: () => {
              cardEl.style.visibility = 'visible';
              cardEl.style.pointerEvents = 'auto';
              cardEl.classList.remove('is-covered');
              meta.isCovered = false;
              evaluateCardGeometry(meta);
              if (activeDockingMeta === meta) activeDockingMeta = null;
            }
          });
        }
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      cardEl.removeEventListener('transitionend', handleTransitionEnd);
      if (ro) ro.unobserve(cardEl);
      cardRegistry.delete(cardEl);
      cleanupGlobalListenersIfEmpty();
      if (tween) tween.kill();
      if (secondTrigger) secondTrigger.kill();
    };
  }, [cardIndex, id]);

  return (
    <section
      id={id}
      ref={cardRef}
      className={`stack-card ovs-sticky-card ${className}`}
      data-card-index={cardIndex}
      style={{
        zIndex: 10 + cardIndex,
        '--i': cardIndex,
        ...style
      }}
    >
      <div className={`stack-card__inner ${innerClassName}`} style={innerStyle}>
        {children}
      </div>
    </section>
  );
}
