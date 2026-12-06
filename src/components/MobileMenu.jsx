import React, { useEffect } from 'react';
import { smoothScrollTo } from '../utils/smoothScroll';

export default function MobileMenu({ isMenuOpen, setIsMenuOpen, onOpenPortal }) {
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
      document.documentElement.setAttribute('data-menu', '');
    } else {
      document.body.style.overflow = '';
      document.documentElement.removeAttribute('data-menu');
    }
    return () => {
      document.body.style.overflow = '';
      document.documentElement.removeAttribute('data-menu');
    };
  }, [isMenuOpen]);

  if (!isMenuOpen) return null;
  
  const handleNavClick = (href) => {
    setIsMenuOpen(false);
    smoothScrollTo(href, 80, 1.5);
  };

  return (
    <div id="ovsr0menu" className="ovs-sheet" role="dialog" aria-modal="true" aria-label="Mobile Navigation Menu">
      <a href="#services" style={{ '--i': 0 }} onClick={(e) => { e.preventDefault(); handleNavClick('#services'); }}>
        <span>01</span>Services
      </a>
      <a href="#work" style={{ '--i': 1 }} onClick={(e) => { e.preventDefault(); handleNavClick('#work'); }}>
        <span>02</span>Our Work
      </a>
      <a href="#process" style={{ '--i': 2 }} onClick={(e) => { e.preventDefault(); handleNavClick('#process'); }}>
        <span>03</span>Our Process
      </a>
      <a href="#pricing" style={{ '--i': 3 }} onClick={(e) => { e.preventDefault(); handleNavClick('#pricing'); }}>
        <span>04</span>Pricing
      </a>
      <a href="#faq" style={{ '--i': 4 }} onClick={(e) => { e.preventDefault(); handleNavClick('#faq'); }}>
        <span>05</span>FAQ
      </a>
      <a 
        href="#portal" 
        style={{ '--i': 5, color: '#0284c7' }} 
        onClick={(e) => { 
          e.preventDefault(); 
          setIsMenuOpen(false); 
          if (onOpenPortal) onOpenPortal(); 
        }}
      >
        <span>06</span>Client Portal ↗
      </a>
      
      <button 
        type="button" 
        className="ovs-btn ovs-btn-dark" 
        style={{ '--i': 6, marginTop: '24px' }}
        onClick={() => handleNavClick('#contact')}
      >
        <span>Discuss Your Project</span>
        <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}
