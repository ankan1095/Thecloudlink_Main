import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollToPlugin, ScrollTrigger);

let activeScrollTween = null;

/**
 * Smoothly scrolls the window to the target element using GSAP ScrollToPlugin.
 * @param {string|HTMLElement} target - CSS selector (e.g. '#services') or DOM element.
 * @param {number} [offset=80] - Top offset in px to account for the sticky capsule navbar.
 * @param {number} [duration=1.5] - Duration in seconds (exact 1.5s requirement).
 */
export function smoothScrollTo(target, offset = 80, duration = 1.5) {
  let targetY = 0;

  if (target && target !== '#top') {
    let el = null;
    if (typeof target === 'string') {
      if (target === '#process') {
        el = document.getElementById('methodology') || document.getElementById('process');
      } else if (target === '#services') {
        el = document.getElementById('services') || document.querySelector('.fl-stage');
      } else {
        el = document.querySelector(target);
      }
    } else if (target instanceof HTMLElement) {
      el = target;
    }

    if (!el) return;

    const rect = el.getBoundingClientRect();
    targetY = window.pageYOffset + rect.top - offset;
  }

  // If a smooth scroll is already running, kill it to prevent conflicting animations
  if (activeScrollTween) {
    activeScrollTween.kill();
    activeScrollTween = null;
  }

  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const clampedY = Math.max(0, Math.min(targetY, maxScroll));

  // Perform smooth 1.5s scroll with power2.inOut easing
  activeScrollTween = gsap.to(window, {
    scrollTo: {
      y: clampedY,
      autoKill: true, // Allows user to interrupt with mousewheel/touch
    },
    duration: duration,
    ease: 'power2.inOut',
    overwrite: 'auto',
    onUpdate: () => {
      ScrollTrigger.update();
    },
    onComplete: () => {
      activeScrollTween = null;
      ScrollTrigger.refresh();
    },
    onInterrupt: () => {
      activeScrollTween = null;
    }
  });

  return activeScrollTween;
}

