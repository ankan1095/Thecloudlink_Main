import React, { useState, useEffect } from 'react';
import { COMPANY_INFO } from '../data/companyData';
import { smoothScrollTo } from '../utils/smoothScroll';

export default function Navbar({ isDarkMode, setIsDarkMode, isMenuOpen, setIsMenuOpen, onOpenPortal }) {
  const [activeSection, setActiveSection] = useState('');
  const [showShield, setShowShield] = useState(false);

  // Dynamically measure navbar height and set CSS variable
  useEffect(() => {
    const nav = document.querySelector('.ovs-nav');
    if (!nav) return;

    const updateNavHeight = () => {
      const h = nav.offsetHeight;
      document.documentElement.style.setProperty('--nav-h', `${h}px`);
    };

    updateNavHeight();
    const ro = new ResizeObserver(updateNavHeight);
    ro.observe(nav);
    return () => ro.disconnect();
  }, []);

  // Scroll-spy tracking: cached measurements via ResizeObserver, zero getBoundingClientRect in scroll loop
  useEffect(() => {
    let heroH = 0;
    let navH = 84;
    let sectionCache = [];
    const navEl = document.querySelector('.ovs-nav');
    const heroEl = document.querySelector('.ovs-hero');

    const updateMeasurements = () => {
      navH = navEl ? navEl.offsetHeight : 84;
      heroH = heroEl ? heroEl.offsetHeight : window.innerHeight;

      const rawSections = [
        { el: document.querySelector('.ovs-foot'), name: '' },
        { el: document.querySelector('.ovs-fin'), name: '' },
        { el: document.getElementById('contact'), name: '' },
        { el: document.getElementById('faq'), name: 'faq' },
        { el: document.getElementById('pricing'), name: 'pricing' },
        { el: document.getElementById('process'), name: 'process' },
        { el: document.getElementById('work'), name: 'work' },
        { el: document.getElementById('services'), name: 'services' },
      ];

      sectionCache = rawSections
        .filter(s => s.el)
        .map(s => {
          let top = 0;
          let curr = s.el;
          while (curr) {
            top += curr.offsetTop || 0;
            curr = curr.offsetParent;
          }
          return {
            name: s.name,
            top,
            bottom: top + (s.el.offsetHeight || 0)
          };
        });
    };

    updateMeasurements();

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => updateMeasurements());
      if (heroEl) ro.observe(heroEl);
      if (navEl) ro.observe(navEl);
      document.querySelectorAll('.stack-card, #process, .ovs-foot').forEach(c => ro.observe(c));
    }

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          // Step 3C: Navbar shield completely hidden while hero is on screen
          setShowShield(scrollY > heroH - navH - 20);

          const probeY = scrollY + navH + 80;
          let foundName = '';
          for (const s of sectionCache) {
            if (s.top <= probeY && s.bottom > probeY) {
              foundName = s.name;
              break;
            }
          }
          setActiveSection(foundName);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateMeasurements, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateMeasurements);
      if (ro) ro.disconnect();
    };
  }, []);

  const scrollToContact = () => {
    smoothScrollTo('#contact', 80, 1.5);
  };

  const handleNavClick = (e, target) => {
    e.preventDefault();
    smoothScrollTo(target, 80, 1.5);
  };

  return (
    <>
      <div className={`ovs-nav-shield ${showShield ? 'is-visible' : ''}`} aria-hidden="true" />
      <header className="ovs-nav">
      <div className="ovs-nav-in">
        {/* Brand Logo & Name */}
        <a 
          className="ovs-brand" 
          href="#top" 
          title="The Cloud Link Home"
          onClick={(e) => handleNavClick(e, '#top')}
        >
          <img 
            src="./logo-badge.jpg" 
            alt="The Cloud Link" 
            style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} 
          />
          <span className="glass-bounce" style={{ fontWeight: 650, letterSpacing: '-0.02em' }}>
            The Cloud Link
          </span>
        </a>

        {/* Desktop Navigation Links with Scroll-Spy */}
        <nav className="ovs-links" aria-label="Main Navigation">
          <a 
            href="#services" 
            className="glass-bounce" 
            data-on={activeSection === 'services' ? "" : undefined}
            onClick={(e) => handleNavClick(e, '#services')}
          >
            Services
          </a>
          <a 
            href="#work" 
            className="glass-bounce" 
            data-on={activeSection === 'work' ? "" : undefined}
            onClick={(e) => handleNavClick(e, '#work')}
          >
            Our Work
          </a>
          <a 
            href="#process" 
            className="glass-bounce" 
            data-on={activeSection === 'process' ? "" : undefined}
            onClick={(e) => handleNavClick(e, '#process')}
          >
            Our Process
          </a>
          <a 
            href="#pricing" 
            className="glass-bounce" 
            data-on={activeSection === 'pricing' ? "" : undefined}
            onClick={(e) => handleNavClick(e, '#pricing')}
          >
            Pricing
          </a>
          <a 
            href="#faq" 
            className="glass-bounce" 
            data-on={activeSection === 'faq' ? "" : undefined}
            onClick={(e) => handleNavClick(e, '#faq')}
          >
            FAQ
          </a>

          {/* Client Portal Button - Liquid Glass Pill */}
          <button 
            type="button"
            className="ovs-nav-portal-btn liquid-glass lg-pill" 
            onClick={(e) => { 
              e.preventDefault(); 
              if (onOpenPortal) onOpenPortal(); 
            }}
          >
            <span>Client Portal</span>
            <span style={{ fontSize: '11px', opacity: 0.6 }}>⚡</span>
          </button>
        </nav>

        {/* Action Controls */}
        <div className="ovs-nav-end">
          {/* Theme Switcher Toggle */}
          <button 
            type="button" 
            className="ovs-icon-btn" 
            aria-label={isDarkMode ? "Switch to Day Mode" : "Switch to Dusk/Dark Mode"}
            onClick={() => setIsDarkMode(!isDarkMode)}
            title={isDarkMode ? "Switch to Day" : "Switch to Dusk"}
          >
            {isDarkMode ? (
              <svg className="ovs-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="5" fill="currentColor" fillOpacity="0.2" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg className="ovs-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="currentColor" fillOpacity="0.2" />
              </svg>
            )}
          </button>
          
          {/* Discuss Your Project CTA Button */}
          <button 
            type="button" 
            onClick={scrollToContact} 
            className="ovs-btn ovs-btn-glass ovs-nav-cta"
            aria-label="Discuss Your Project"
          >
            <span>Discuss Your Project</span>
            <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {/* Mobile Hamburger Button */}
          <button 
            type="button" 
            className="ovs-icon-btn ovs-burger" 
            aria-expanded={isMenuOpen} 
            aria-controls="ovsr0menu" 
            aria-label="Toggle Navigation Menu"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>
    </>
  );
}
