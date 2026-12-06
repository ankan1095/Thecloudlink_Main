import React, { useState } from 'react';
import { COMPANY_INFO, SERVICES_DATA } from '../data/companyData';

export default function ConsultationModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    service: SERVICES_DATA[0].title,
    details: ''
  });
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);

    // Formulate WhatsApp message text
    const message = `*New Project Enquiry — The Cloud Link*%0A%0A*Name:* ${formData.name}%0A*Contact:* ${formData.contact}%0A*Service Required:* ${formData.service}%0A*Project Details:* ${formData.details}`;
    const waUrl = `https://wa.me/${COMPANY_INFO.whatsapp}?text=${message}`;

    setTimeout(() => {
      window.open(waUrl, '_blank');
      setSubmitted(false);
      onClose();
    }, 800);
  };

  return (
    <div 
      className="ovs-modal-backdrop" 
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        backgroundColor: 'rgba(8, 14, 20, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'grid',
        placeItems: 'center',
        padding: '20px'
      }}
      onClick={onClose}
    >
      <div 
        className="ovs-modal-content"
        style={{
          width: '100%',
          maxWidth: '540px',
          background: 'var(--ovs-card)',
          color: 'var(--ovs-ink)',
          borderRadius: '24px',
          padding: 'clamp(24px, 4vw, 36px)',
          border: '1px solid var(--ovs-line)',
          boxShadow: '0 24px 60px -12px rgba(0,0,0,0.3)',
          position: 'relative'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Modal"
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            border: '1px solid var(--ovs-line)',
            background: 'transparent',
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
            fontSize: '18px'
          }}
        >
          ✕
        </button>

        <h3 style={{ fontSize: 'clamp(22px, 2.4vw, 28px)', fontWeight: 600, letterSpacing: '-0.03em', marginBottom: '8px' }}>
          Book a Project Consultation
        </h3>
        <p style={{ color: 'var(--ovs-ink2)', fontSize: '14.5px', marginBottom: '24px', lineHeight: 1.5 }}>
          Tell us about your digital product goals. Our senior technical lead will connect with you within 24 hours.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 550, marginBottom: '6px' }}>
              Your Name *
            </label>
            <input 
              type="text" 
              required
              placeholder="e.g. Ankan Mukherjee"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              style={{
                width: '100%',
                height: '46px',
                padding: '0 16px',
                borderRadius: '12px',
                border: '1px solid var(--ovs-line)',
                background: 'var(--ovs-paper)',
                color: 'inherit',
                fontSize: '14.5px',
                outline: 'none'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 550, marginBottom: '6px' }}>
              Email or WhatsApp Number *
            </label>
            <input 
              type="text" 
              required
              placeholder="+91 98765 43210 or yourname@company.com"
              value={formData.contact}
              onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
              style={{
                width: '100%',
                height: '46px',
                padding: '0 16px',
                borderRadius: '12px',
                border: '1px solid var(--ovs-line)',
                background: 'var(--ovs-paper)',
                color: 'inherit',
                fontSize: '14.5px',
                outline: 'none'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 550, marginBottom: '6px' }}>
              Service Required
            </label>
            <select
              value={formData.service}
              onChange={(e) => setFormData({ ...formData, service: e.target.value })}
              style={{
                width: '100%',
                height: '46px',
                padding: '0 14px',
                borderRadius: '12px',
                border: '1px solid var(--ovs-line)',
                background: 'var(--ovs-paper)',
                color: 'inherit',
                fontSize: '14.5px',
                outline: 'none'
              }}
            >
              {SERVICES_DATA.map((s, idx) => (
                <option key={idx} value={s.title}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 550, marginBottom: '6px' }}>
              Project Brief / Requirements
            </label>
            <textarea
              rows={3}
              placeholder="Briefly describe your objectives, timelines, or existing systems..."
              value={formData.details}
              onChange={(e) => setFormData({ ...formData, details: e.target.value })}
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: '12px',
                border: '1px solid var(--ovs-line)',
                background: 'var(--ovs-paper)',
                color: 'inherit',
                fontSize: '14px',
                outline: 'none',
                resize: 'vertical'
              }}
            />
          </div>

          <button
            type="submit"
            className="ovs-btn ovs-btn-dark"
            style={{ width: '100%', height: '50px', marginTop: '10px' }}
          >
            <span>{submitted ? 'Opening WhatsApp...' : 'Submit Enquiry via WhatsApp'}</span>
            <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}

