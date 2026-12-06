import React, { useState } from 'react';
import { COMPANY_INFO } from '../data/companyData';

export default function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    scope: '01 - Custom CRM Development',
    budget: '₹35,000 to ₹75,000 (Website / Design Sprint)',
    notes: ''
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);

    const message = `*New Project Scope — The Cloud Link*%0A%0A*Name:* ${formData.name}%0A*Email:* ${formData.email}%0A*Project Scope:* ${formData.scope}%0A*Estimated Budget:* ${formData.budget}%0A*Notes:* ${formData.notes || 'N/A'}`;
    const waUrl = `https://wa.me/${COMPANY_INFO.whatsapp}?text=${message}`;

    setTimeout(() => {
      window.open(waUrl, '_blank');
      setSubmitted(false);
    }, 600);
  };

  const whatsappDirectUrl = `https://wa.me/${COMPANY_INFO.whatsapp}?text=${encodeURIComponent('Hello The Cloud Link team, I would like to chat regarding a new project enquiry.')}`;

  return (
    <div 
      className="ovs-contact-section-inner" 
      style={{ 
        position: 'relative', 
        padding: 'clamp(18px, 2.2vw, 32px) 0 clamp(36px, 4.5vw, 64px)',
        background: 'transparent',
        width: '100%',
        overflow: 'hidden'
      }}
    >
      {/* ═══ LUMINOUS AMBIENT GLOW ORBS (Provides Fluid Refraction for Frosted Glass) ═══ */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        {/* Orb 1: Electric Cyan & Sky Blue (Behind right form card) */}
        <div 
          style={{
            position: 'absolute',
            right: '-4%',
            top: '5%',
            width: 'clamp(280px, 60vw, 780px)',
            height: 'clamp(280px, 60vw, 780px)',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(56, 189, 248, 0.35) 0%, rgba(14, 165, 233, 0.18) 45%, transparent 70%)',
            filter: 'blur(75px)',
            pointerEvents: 'none'
          }}
        />

        {/* Orb 2: Deep Sky / Azure Blue (Behind bottom-right of form card) */}
        <div 
          style={{
            position: 'absolute',
            right: '8%',
            bottom: '0%',
            width: 'clamp(240px, 50vw, 640px)',
            height: 'clamp(240px, 50vw, 640px)',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(0, 198, 255, 0.24) 0%, rgba(2, 132, 199, 0.14) 42%, transparent 70%)',
            filter: 'blur(80px)',
            pointerEvents: 'none'
          }}
        />

        {/* Orb 3: Mint Aqua & Cyan (Behind left info column) */}
        <div 
          style={{
            position: 'absolute',
            left: '-6%',
            top: '15%',
            width: 'clamp(260px, 55vw, 680px)',
            height: 'clamp(260px, 55vw, 680px)',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(6, 182, 212, 0.26) 0%, rgba(56, 189, 248, 0.14) 45%, transparent 70%)',
            filter: 'blur(75px)',
            pointerEvents: 'none'
          }}
        />
      </div>

      {/* ═══ MAIN RESPONSIVE CONTAINER (FULL WIDTH & PROPORTIONAL) ═══ */}
      <div style={{ width: '100%', maxWidth: 'min(96vw, 1560px)', margin: '0 auto', padding: '0 clamp(16px, 3vw, 44px)', position: 'relative', zIndex: 2 }}>
        <div className="ovs-contact-grid">
          {/* Left Column: Direct Communication */}
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between', gap: '24px' }}>
            <div>
              <h2 
                style={{
                  fontFamily: 'var(--ovs-serif)',
                  fontSize: 'clamp(44px, 4.6vw, 68px)',
                  fontWeight: 500,
                  letterSpacing: '-0.035em',
                  lineHeight: 1.05,
                  color: 'var(--ovs-ink)',
                  margin: '0 0 10px 0'
                }}
              >
                Start a Conversation
              </h2>

              {/* Crisp solid horizontal blue accent bar matching reference screenshot */}
              <div 
                style={{ 
                  width: '105px', 
                  height: '4px', 
                  background: '#0284c7', 
                  borderRadius: '2px', 
                  marginBottom: '22px' 
                }} 
              />

              <p 
                style={{
                  fontSize: 'clamp(16px, 1.2vw, 19px)',
                  lineHeight: 1.65,
                  color: 'var(--ovs-ink2)',
                  maxWidth: '680px',
                  marginBottom: '26px'
                }}
              >
                We respond to every serious project inquiry within 24 hours. For rapid answers, free initial scoping, or a quick technical discussion, message us directly on WhatsApp.
              </p>

              {/* Green WhatsApp Pill Button (Exact Target Match) */}
              <div style={{ marginBottom: '12px' }}>
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '14px',
                    height: '52px',
                    padding: '0 32px',
                    borderRadius: '999px',
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    border: '1px solid rgba(255, 255, 255, 0.65)',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: '15px',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    boxShadow: '0 8px 24px -4px rgba(16, 185, 129, 0.45), inset 0 1px 2px rgba(255, 255, 255, 0.7)',
                    transition: 'all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)',
                    textDecoration: 'none'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
                    e.currentTarget.style.boxShadow = '0 14px 28px -4px rgba(16, 185, 129, 0.6), inset 0 1px 2.5px #ffffff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.boxShadow = '0 8px 24px -4px rgba(16, 185, 129, 0.45), inset 0 1px 2px rgba(255, 255, 255, 0.7)';
                  }}
                >
                  <svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  <span>CHAT ON WHATSAPP</span>
                </a>
              </div>
            </div>

            {/* Direct Metadata Liquid Frosted Glass Card */}
            <div 
              className="ovs-contact-info-card"
              style={{
                padding: 'clamp(28px, 3vw, 36px)',
                display: 'flex',
                flexDirection: 'column',
                gap: '18px',
                flex: 1,
                justifyContent: 'center'
              }}
            >
              <div>
                <p style={{ fontSize: '11.5px', fontWeight: 800, letterSpacing: '0.14em', color: '#0284c7', textTransform: 'uppercase', marginBottom: '5px', fontFamily: 'monospace' }}>
                  DIRECT CONTACT & LEAD
                </p>
                <p style={{ fontSize: '15.5px', color: 'var(--ovs-ink)', margin: 0, fontWeight: 600 }}>
                  {COMPANY_INFO.contactPerson} <span style={{ fontWeight: 400, opacity: 0.75, fontSize: '14px' }}>(Founder & Lead Engineer)</span>
                </p>
              </div>

              <div style={{ borderTop: '1px solid rgba(0, 114, 255, 0.08)', paddingTop: '15px' }}>
                <p style={{ fontSize: '11.5px', fontWeight: 800, letterSpacing: '0.14em', color: '#0284c7', textTransform: 'uppercase', marginBottom: '5px', fontFamily: 'monospace' }}>
                  OFFICIAL EMAIL
                </p>
                <p style={{ fontSize: '15.5px', color: 'var(--ovs-ink)', margin: 0 }}>
                  <a 
                    href={`mailto:${COMPANY_INFO.email}`} 
                    style={{ textDecoration: 'none', fontWeight: 550, color: '#0284c7', transition: 'color 0.2s' }}
                  >
                    {COMPANY_INFO.email}
                  </a>
                </p>
              </div>

              <div style={{ borderTop: '1px solid rgba(0, 114, 255, 0.08)', paddingTop: '15px' }}>
                <p style={{ fontSize: '11.5px', fontWeight: 800, letterSpacing: '0.14em', color: '#0284c7', textTransform: 'uppercase', marginBottom: '5px', fontFamily: 'monospace' }}>
                  DIRECT PHONE & WHATSAPP
                </p>
                <p style={{ fontSize: '15.5px', color: 'var(--ovs-ink)', margin: 0, display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <a 
                    href={`tel:+91${COMPANY_INFO.rawPhone}`} 
                    style={{ fontFamily: 'monospace', fontWeight: 650, color: 'var(--ovs-ink)', textDecoration: 'none' }}
                  >
                    {COMPANY_INFO.phone}
                  </a>
                  <span style={{ opacity: 0.4 }}>•</span>
                  <a 
                    href={`https://wa.me/${COMPANY_INFO.whatsapp}?text=Hello%20Supriyo,%20I%20would%20like%20to%20discuss%20a%20new%20project.`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={{ fontSize: '14px', color: '#16a34a', fontWeight: 700, textDecoration: 'none' }}
                  >
                    WhatsApp Chat ↗
                  </a>
                </p>
              </div>

              <div style={{ borderTop: '1px solid rgba(0, 114, 255, 0.08)', paddingTop: '15px' }}>
                <p style={{ fontSize: '11.5px', fontWeight: 800, letterSpacing: '0.14em', color: '#0284c7', textTransform: 'uppercase', marginBottom: '5px', fontFamily: 'monospace' }}>
                  SERVICE REACH & MEETING TIMINGS
                </p>
                <p style={{ fontSize: '15px', color: 'var(--ovs-ink)', margin: '0 0 6px 0', fontWeight: 650 }}>
                  Pan-India Digital Engineering • Remote Studio
                </p>
                <div style={{ fontSize: '13.5px', color: 'var(--ovs-ink2)', lineHeight: 1.6, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span>• <b>Call / Message:</b> Anytime (we coordinate a suitable meeting time)</span>
                  <span>• <b>Preferred Discussion Window:</b> 7:00 PM – 4:00 AM IST (Next Day)</span>
                  <span>• <b>Initial Consultation:</b> 100% Free (no obligation)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Elevated Liquid Frosted Glass Form Card */}
          <div 
            className="ovs-contact-card"
            style={{
              padding: 'clamp(32px, 4vw, 54px)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              height: '100%'
            }}
          >
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '22px', width: '100%' }}>
              {/* Row 1: Name & Email */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '18px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 750, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ovs-ink)', marginBottom: '8px' }}>
                    YOUR NAME *
                  </label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Ankan Roy"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    style={{
                      height: '52px',
                      padding: '0 18px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 750, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ovs-ink)', marginBottom: '8px' }}>
                    EMAIL ADDRESS *
                  </label>
                  <input 
                    type="email" 
                    required 
                    placeholder="e.g. rahul@yourcompany.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    style={{
                      height: '52px',
                      padding: '0 18px'
                    }}
                  />
                </div>
              </div>

              {/* Row 2: Project Scope */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 750, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ovs-ink)', marginBottom: '8px' }}>
                  PROJECT SCOPE *
                </label>
                <select
                  value={formData.scope}
                  onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
                  style={{
                    height: '52px',
                    padding: '0 36px 0 14px'
                  }}
                >
                  <option value="01 - Custom CRM Systems">01 - Custom CRM Systems</option>
                  <option value="02 - Android & iOS Apps">02 - Android & iOS Apps</option>
                  <option value="03 - Web Apps & E-Commerce">03 - Web Apps & E-Commerce</option>
                  <option value="04 - Business Websites">04 - Business Websites</option>
                  <option value="05 - UI/UX & Brand Design">05 - UI/UX & Brand Design</option>
                  <option value="06 - WhatsApp Automation">06 - WhatsApp Automation</option>
                  <option value="07 - FinTech Dashboards">07 - FinTech Dashboards</option>
                  <option value="08 - Hosting & Tech Support">08 - Hosting & Tech Support</option>
                  <option value="09 - Custom Architecture">09 - Custom Architecture</option>
                </select>
              </div>

              {/* Row 3: Estimated Budget */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 750, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ovs-ink)', marginBottom: '8px' }}>
                  ESTIMATED BUDGET *
                </label>
                <select
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                  style={{
                    height: '52px',
                    padding: '0 36px 0 14px'
                  }}
                >
                  <option value="₹35,000 – ₹75,000 (Website Sprint)">₹35,000 – ₹75,000 (Website Sprint)</option>
                  <option value="₹75,000 – ₹1,50,000 (Web App / CRM)">₹75,000 – ₹1,50,000 (Web App / CRM)</option>
                  <option value="₹1,50,000 – ₹3,00,000 (Mobile / Full System)">₹1,50,000 – ₹3,00,000 (Mobile / Full System)</option>
                  <option value="₹3,00,000+ (Custom Architecture)">₹3,00,000+ (Custom Architecture)</option>
                </select>
              </div>

              {/* Row 4: Notes & Objectives */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 750, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ovs-ink)', marginBottom: '8px' }}>
                  PROJECT NOTES & OBJECTIVES
                </label>
                <textarea
                  rows={4}
                  placeholder="Share a brief overview of your business, timeline targets, or reference architectures..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  style={{
                    minHeight: '116px',
                    padding: '16px 18px',
                    resize: 'vertical'
                  }}
                />
              </div>

              {/* ═══ EXACT REFERENCE TARGET: VIBRANT BLUE GRADIENT PILL BUTTON ═══ */}
              <button
                type="submit"
                className="ovs-contact-submit-btn"
              >
                <span>{submitted ? 'Opening WhatsApp...' : 'SEND PROJECT SCOPE'}</span>
                <span style={{ fontSize: '18px', transition: 'transform 0.3s ease' }}>→</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
