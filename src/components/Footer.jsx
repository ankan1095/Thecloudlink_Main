import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COMPANY_INFO } from '../data/companyData';

gsap.registerPlugin(ScrollTrigger);

export default function Footer() {
  const [email, setEmail] = useState('');
  const [newsState, setNewsState] = useState('idle');
  const [currentTime, setCurrentTime] = useState('');
  const wordmarkRef = useRef(null);
  const footerRef = useRef(null);

  // Live Clock formatted exactly as original (HH:MM or HH:MM:SS)
  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('en-GB', {
          timeZone: COMPANY_INFO.timezone || 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit'
        });
        setCurrentTime(timeStr);
      } catch (err) {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        setCurrentTime(`${hours}:${minutes}`);
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // GSAP ScrollTrigger Letter-by-Letter Staggered Spring Bounce (T through k)
  // Perfectly reversible on scroll up and replay on scroll down with guaranteed visibility fallback!
  useEffect(() => {
    const wmEl = wordmarkRef.current;
    if (!wmEl) return;

    const chars = wmEl.querySelectorAll('.ovs-wm-char');
    if (!chars.length) return;

    const ctx = gsap.context(() => {
      // Dynamic scroll-to-wave entrance: chars wave into view as user scrolls to footer
      gsap.fromTo(chars, {
        y: 35,
        opacity: 0,
        scale: 0.94
      }, {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.75,
        stagger: 0.035,
        ease: 'back.out(1.5)',
        scrollTrigger: {
          trigger: footerRef.current || wmEl,
          start: 'top 95%',
          toggleActions: 'play none none none'
        },
        onComplete: () => {
          wmEl.classList.add('is-revealed');
        }
      });
    }, footerRef);

    // Guaranteed fallback: ensures wordmark is fully visible and animated on all screen sizes
    const fallbackTimer = setTimeout(() => {
      gsap.to(chars, { y: 0, opacity: 1, scale: 1, duration: 0.4, stagger: 0.02 });
      wmEl.classList.add('is-revealed');
      ScrollTrigger.refresh();
    }, 500);

    return () => {
      clearTimeout(fallbackTimer);
      ctx.revert();
    };
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setNewsState('invalid');
      return;
    }
    setNewsState('done');
    setEmail('');
  };

  const words = ["The", "Cloud", "Link"];

  return (
    <footer ref={footerRef} className="ovs-foot relative select-none" style={{ overflow: 'hidden' }}>
      <div className="ovs-wrap ovs-foot-wrap">
        <div className="ovs-foot-top">
          {/* Left Newsletter Block (~46% width on desktop, 100% on mobile) */}
          <form className="ovs-news liquid-glass lg-r-lg" noValidate onSubmit={handleSubscribe}>
            <div className="ovs-news-inner">
              <div className="ovs-news-header-wrap">
                <label 
                  htmlFor="ovsr0mail"
                  className="ovs-news-label"
                >
                  Field notes, once a month. Practical engineering insights for growing businesses and founders.
                </label>
                <p className="ovs-news-helper">
                  Actionable insights. Zero spam.
                </p>
              </div>

              <div className="ovs-news-action-wrap">
                <div className="ovs-news-row liquid-glass lg-pill">
                  <input 
                    id="ovsr0mail" 
                    type="email" 
                    autoComplete="email" 
                    placeholder="you@startup.com" 
                    aria-invalid={newsState === 'invalid'} 
                    aria-describedby="ovsr0mailmsg" 
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setNewsState('idle');
                    }}
                  />
                  <button 
                    type="submit" 
                    className="ovs-btn ovs-btn-book-cta ovs-news-submit liquid-glass lg-pill"
                  >
                    Subscribe
                  </button>
                </div>
                <p id="ovsr0mailmsg" className="ovs-news-msg" aria-live="polite" data-state={newsState}>
                  {newsState === 'done' && 'Thank you for subscribing to The Cloud Link dispatch.'}
                  {newsState === 'invalid' && 'Please enter a valid email address.'}
                </p>
              </div>
            </div>
          </form>

          {/* Right Navigation Columns (54% width on desktop, 2x2 grid on mobile) */}
          <div className="ovs-foot-cols liquid-glass lg-r-lg">
            <div className="ovs-foot-cols-grid">
              <div>
                <p className="ovs-foot-col-title">
                  Services
                </p>
                <ul className="ovs-foot-links">
                  <li><a href="#services" className="ovs-foot-link">Custom CRM Systems</a></li>
                  <li><a href="#services" className="ovs-foot-link">Android & iOS Apps</a></li>
                  <li><a href="#services" className="ovs-foot-link">Web Apps & E-Commerce</a></li>
                  <li><a href="#services" className="ovs-foot-link">UI/UX & Branding</a></li>
                </ul>
              </div>

              <div>
                <p className="ovs-foot-col-title">
                  Solutions
                </p>
                <ul className="ovs-foot-links">
                  <li><a href="#services" className="ovs-foot-link">Hosting & Deployment</a></li>
                  <li><a href="#services" className="ovs-foot-link">FinTech Dashboards</a></li>
                  <li><a href="#services" className="ovs-foot-link">WhatsApp Automation</a></li>
                  <li><a href="#services" className="ovs-foot-link">Custom Architecture</a></li>
                </ul>
              </div>

              <div>
                <p className="ovs-foot-col-title">
                  Company
                </p>
                <ul className="ovs-foot-links">
                  <li><a href="#top" className="ovs-foot-link">About</a></li>
                  <li><a href="#work" className="ovs-foot-link">Work</a></li>
                  <li><a href="#process" className="ovs-foot-link">Process</a></li>
                  <li><a href="#pricing" className="ovs-foot-link">Pricing</a></li>
                </ul>
              </div>

              <div>
                <p className="ovs-foot-col-title">
                  Pan-India &bull; IST
                </p>
                <ul className="ovs-foot-links">
                  <li className="ovs-clock">
                    <i></i>
                    <time>{currentTime || '17:30'}</time>
                  </li>
                  <li>
                    <a href={`mailto:${COMPANY_INFO.email}`} className="ovs-foot-contact-link" style={{ whiteSpace: 'nowrap' }}>
                      {COMPANY_INFO.email}
                    </a>
                  </li>
                  <li>
                    <a href={`tel:+91${COMPANY_INFO.rawPhone}`} className="ovs-foot-contact-link" style={{ whiteSpace: 'nowrap', opacity: 0.85 }}>
                      {COMPANY_INFO.phone}
                    </a>
                  </li>
                  {/* Clean row of Social Media links */}
                  <li style={{ marginTop: '8px' }}>
                    <div className="ovs-foot-socials">
                      <a 
                        href="https://linkedin.com" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        aria-label="LinkedIn"
                        className="ovs-foot-social-btn"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                        </svg>
                      </a>
                      <a 
                        href="https://x.com" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        aria-label="Twitter / X"
                        className="ovs-foot-social-btn"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                        </svg>
                      </a>
                      <a 
                        href="https://github.com" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        aria-label="GitHub"
                        className="ovs-foot-social-btn"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                          <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                        </svg>
                      </a>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Brand Watermark: Single Line Edge-to-Edge with Blue-Cyan Glow & Wave Effect */}
      <div 
        ref={wordmarkRef}
        className="ovs-wordmark whitespace-nowrap" 
        data-wordmark="true" 
        aria-hidden="true"
      >
        {(() => {
          let charCounter = 0;
          return words.map((word, wIdx) => (
            <span 
              key={wIdx} 
              className="ovs-wm-word" 
              style={{ 
                display: 'inline-flex', 
                overflow: 'visible',
                alignItems: 'baseline',
                padding: '0.15em 0'
              }}
            >
              {word.split('').map((char, cIdx) => {
                const charIdx = charCounter++;
                return (
                  <span 
                    key={cIdx} 
                    className="ovs-wm-char ovs-wm-waving"
                    style={{ 
                      display: 'inline-block',
                      '--char-i': charIdx,
                      willChange: 'transform, opacity, filter',
                      cursor: 'default',
                      padding: '0 0.015em'
                    }}
                    onMouseEnter={(e) => {
                      gsap.to(e.currentTarget, { y: -16, scale: 1.15, duration: 0.2, ease: 'back.out(2)', overwrite: 'auto' });
                      e.currentTarget.style.filter = 'drop-shadow(0 0 28px rgba(56, 189, 248, 0.95)) drop-shadow(0 0 55px rgba(14, 165, 233, 0.7))';
                    }}
                    onMouseLeave={(e) => {
                      gsap.to(e.currentTarget, { y: 0, scale: 1, duration: 0.45, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' });
                      e.currentTarget.style.filter = 'none';
                    }}
                  >
                    {char}
                  </span>
                );
              })}
              {wIdx < words.length - 1 && (
                <span className="ovs-wm-space" style={{ display: 'inline-block', width: '0.28em' }}>
                  &nbsp;
                </span>
              )}
            </span>
          ));
        })()}
      </div>

      {/* Bottom Bar: Copyright on Far Left, Tagline on Far Right */}
      <div className="ovs-wrap ovs-foot-bottom">
        <span className="ovs-foot-copy">
          © {new Date().getFullYear()} {COMPANY_INFO.name}
        </span>
        <span className="ovs-foot-tagline">
          {COMPANY_INFO.tagline}
        </span>
      </div>
    </footer>
  );
}
