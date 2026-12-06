import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Check for reduced motion preference
export const isReducedMotion = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * TYPE 1: Scroll-Triggered Reveal (for headings, kickers, text)
 * Rule: Inside stacked cards, content is 100% opaque as soon as it enters (no grey fade).
 * Only subtle translateY <= 16px is used.
 */
export function revealElement(element, options = {}) {
  if (!element || isReducedMotion()) return null;

  const {
    y = 16,
    duration = 0.6,
    delay = 0,
    ease = 'power2.out',
    start = 'top 88%',
    end = 'bottom 15%',
    toggleActions = 'play none none reverse'
  } = options;

  return gsap.fromTo(
    element,
    { y: Math.min(y, 16), opacity: 1 },
    {
      y: 0,
      opacity: 1,
      duration,
      delay,
      ease,
      scrollTrigger: {
        trigger: element,
        start,
        end,
        toggleActions
      }
    }
  );
}

/**
 * TYPE 1b: Staggered trigger-based wave (100% opaque)
 */
export function revealStagger(container, itemSelector, options = {}) {
  if (!container || isReducedMotion()) return null;

  const items = container.querySelectorAll(itemSelector);
  if (!items || items.length === 0) return null;

  const {
    y = 16,
    duration = 0.6,
    stagger = 0.08,
    ease = 'power2.out',
    start = 'top 88%',
    end = 'bottom 15%',
    toggleActions = 'play none none reverse'
  } = options;

  return gsap.fromTo(
    items,
    { y: Math.min(y, 16), opacity: 1 },
    {
      y: 0,
      opacity: 1,
      duration,
      stagger,
      ease,
      scrollTrigger: {
        trigger: container,
        start,
        end,
        toggleActions
      }
    }
  );
}

/**
 * TYPE 2: Genuine Scroll-Linked / Scroll-Driven Animation (Scrub)
 * Progress is 100% connected to scroll position!
 * 100% opaque: No pale/grey text on incoming cards.
 */
export function scrubElement(element, options = {}) {
  if (!element || isReducedMotion()) return null;

  const {
    yFrom = 16,
    yTo = 0,
    opacityFrom = 1,
    opacityTo = 1,
    scaleFrom = 0.98,
    scaleTo = 1,
    start = 'top 92%',
    end = 'top 35%',
    scrub = 0.8,
    pin = false
  } = options;

  return gsap.fromTo(
    element,
    {
      y: Math.min(yFrom, 16),
      opacity: opacityFrom,
      scale: scaleFrom
    },
    {
      y: yTo,
      opacity: opacityTo,
      scale: scaleTo,
      ease: 'power1.out',
      scrollTrigger: {
        trigger: element,
        start,
        end,
        scrub,
        pin,
        invalidateOnRefresh: true
      }
    }
  );
}

/**
 * TYPE 2b: Scroll-Linked Staggered Wave (Scrub)
 * 100% opaque: Grids and list rows remain crisp.
 */
export function scrubStagger(container, itemSelector, options = {}) {
  if (!container || isReducedMotion()) return null;

  const items = container.querySelectorAll(itemSelector);
  if (!items || items.length === 0) return null;

  const {
    yFrom = 16,
    opacityFrom = 1,
    scaleFrom = 0.98,
    start = 'top 90%',
    end = 'bottom 55%',
    scrub = 0.8,
    stagger = 0.1
  } = options;

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: container,
      start,
      end,
      scrub,
      invalidateOnRefresh: true
    }
  });

  tl.fromTo(
    items,
    {
      y: Math.min(yFrom, 16),
      opacity: opacityFrom,
      scale: scaleFrom
    },
    {
      y: 0,
      opacity: 1,
      scale: 1,
      stagger,
      ease: 'power1.out'
    }
  );

  return tl;
}


export function scrubCardStack(container, cardSelector, options = {}) {
  if (!container || isReducedMotion()) return null;

  const cards = container.querySelectorAll(cardSelector);
  if (!cards || cards.length === 0) return null;

  const {
    start = 'top 85%',
    end = 'bottom 45%',
    scrub = 0.8,
    offsetY = 70,
    stagger = 0.18,
    pin = false
  } = options;

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: container,
      start,
      end,
      scrub,
      pin,
      invalidateOnRefresh: true
    }
  });

  tl.fromTo(
    cards,
    {
      y: (i) => (i === 0 ? 0 : offsetY),
      opacity: 1,
      scale: (i) => (i === 0 ? 1 : 0.98)
    },
    {
      y: 0,
      opacity: 1,
      scale: 1,
      stagger,
      ease: 'power1.out'
    }
  );

  return tl;
}
