import React, { useRef, useState, useCallback, useEffect } from 'react';
import { WORK_PROJECTS } from '../data/companyData';

export default function Work({ onBookCall }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [activeCard, setActiveCard] = useState(0);

  // Drag-and-move state
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);

  // Mouse drag handlers
  const handleMouseDown = (e) => {
    // Only drag with primary mouse button
    if (e.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;
    setIsMouseDown(true);
    setIsDragging(false);
    startXRef.current = e.pageX - track.offsetLeft;
    scrollLeftRef.current = track.scrollLeft;
  };

  const handleMouseMove = (e) => {
    if (!isMouseDown) return;
    const track = trackRef.current;
    if (!track) return;
    const x = e.pageX - track.offsetLeft;
    const walk = (x - startXRef.current) * 1.35; // smooth drag speed
    if (Math.abs(walk) > 4) {
      setIsDragging(true);
    }
    track.scrollLeft = scrollLeftRef.current - walk;
  };

  const handleMouseUp = () => {
    setIsMouseDown(false);
    setTimeout(() => setIsDragging(false), 50);
  };

  const handleMouseLeave = () => {
    setIsMouseDown(false);
    setTimeout(() => setIsDragging(false), 50);
  };

  // Track scroll update for active card indicator
  const handleTrackScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const cards = track.querySelectorAll('.ovs-card');
    if (!cards || cards.length === 0) return;

    const trackRect = track.getBoundingClientRect();
    const trackCenter = trackRect.left + trackRect.width / 2;

    let closestIndex = 0;
    let minDiff = Infinity;

    cards.forEach((card, idx) => {
      const cardRect = card.getBoundingClientRect();
      const cardCenter = cardRect.left + cardRect.width / 2;
      const diff = Math.abs(cardCenter - trackCenter);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = idx;
      }
    });

    setActiveCard(closestIndex);
  }, []);

  // Arrow button click to slide
  const slideCards = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const cardEl = track.querySelector('.ovs-card');
    const step = cardEl ? cardEl.offsetWidth + 24 : 420;
    track.scrollBy({
      left: direction * step,
      behavior: 'smooth'
    });
  };

  const scrollToCard = (index) => {
    const track = trackRef.current;
    if (!track) return;
    const cards = track.querySelectorAll('.ovs-card');
    if (cards[index]) {
      cards[index].scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest'
      });
      setActiveCard(index);
    }
  };

  return (
    <section 
      ref={sectionRef}
      className="ovs-work ovs-work-card" 
      data-work="true" 
      data-sec="work" 
      aria-labelledby="ovsr0wk"
    >
      <div className="ovs-work-stage">
        <div className="ovs-work-head-wrap">
          <div className="ovs-wrap">
            <div className="ovs-work-head">
              <div>
                <p className="ovs-kicker">
                  <span className="ovs-kicker-n">( 03 )</span>
                  <span>What we engineer</span>
                </p>
                <h2 id="ovsr0wk" className="ovs-h2">
                  Practical software solutions built for real-world business growth.
                </h2>
              </div>
            </div>
          </div>
        </div>

        {/* Drag & Move Horizontal Track */}
        <div 
          ref={trackRef}
          className={`ovs-track ${isMouseDown ? 'is-dragging' : ''}`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          onScroll={handleTrackScroll}
        >
          {WORK_PROJECTS.map((proj) => (
            <div 
              key={proj.id} 
              className="ovs-card liquid-glass lg-r-lg"
              style={{
                borderRadius: '26px',
                overflow: 'hidden'
              }}
            >
              <div 
                className="ovs-card-art"
                style={{
                  height: '240px',
                  background: `linear-gradient(135deg, ${proj.accent1}, ${proj.accent2})`,
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '24px'
                }}
              >
                <div 
                  className="ovs-mock"
                  style={{
                    width: '90%',
                    maxWidth: '460px',
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.18)',
                    padding: '16px',
                    color: '#ffffff'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ff5f56' }}></span>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ffbd2e' }}></span>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#27c93f' }}></span>
                    <span style={{ fontSize: '11px', opacity: 0.7, marginLeft: '10px' }}>{proj.category}</span>
                  </div>
                  <div style={{ height: '70px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', display: 'grid', placeItems: 'center' }}>
                    <span style={{ fontSize: '13px', fontWeight: 550, letterSpacing: '0.04em', opacity: 0.9 }}>
                      {proj.tag2}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Meta */}
              <div className="ovs-card-meta">
                <div className="ovs-card-client">
                  <span>{proj.client}</span>
                  <span style={{ opacity: 0.6 }}>• {proj.tag1}</span>
                </div>
                <h3 className="ovs-card-title">{proj.title}</h3>
                <div className="ovs-card-metric">
                  <b>{proj.metricValue}</b>
                  <span>{proj.metricLabel}</span>
                </div>
              </div>
            </div>
          ))}

          {/* Final Callout Card */}
          <div 
            className="ovs-card ovs-card-next liquid-glass lg-r-lg"
            style={{
              borderRadius: '26px',
              color: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '36px'
            }}
          >
            <div>
              <img 
                src="./logo-badge.jpg" 
                alt="The Cloud Link" 
                style={{ width: '56px', height: '56px', borderRadius: '50%', marginBottom: '24px', border: '2px solid rgba(255, 255, 255, 0.4)' }} 
              />
              <h3 className="ovs-card-next-t" style={{ color: '#ffffff' }}>
                Have a project idea or business workflow to digitize?
              </h3>
            </div>
            
            <button 
              type="button"
              className="ovs-btn ovs-btn-dark lg-pill"
              onClick={onBookCall}
              style={{ 
                marginTop: '30px',
                background: '#ffffff',
                color: '#0f172a',
                border: 'none',
                boxShadow: '0 4px 16px rgba(0,0,0,0.15)'
              }}
            >
              <span>Discuss Your Project</span>
              <svg className="ovs-svg ovs-arrow" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          {/* End Buffer Spacer */}
          <div 
            className="ovs-track-end-spacer"
            aria-hidden="true"
            style={{
              flex: '0 0 48px',
              width: '48px',
              minWidth: '48px',
              height: '1px'
            }}
          />
        </div>

        {/* Interactive Indicator & Drag Hint */}
        <div 
          className="ovs-work-controls"
          aria-label="Project cards navigation"
        >
          <div className="ovs-work-pill-indicator lg-pill">
            <span className="ovs-work-pill-label">
              Project {activeCard + 1} of 4
            </span>
            <div className="ovs-work-dots" role="tablist" aria-label="Projects">
              {[0, 1, 2, 3].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={activeCard === idx}
                  aria-label={`View project ${idx + 1}`}
                  onClick={() => scrollToCard(idx)}
                  className={`ovs-work-dot ${activeCard === idx ? 'active' : ''}`}
                />
              ))}
            </div>
          </div>
          <p className="ovs-work-swipe-hint text-xs opacity-75">
            <span aria-hidden="true">←</span> Drag or swipe cards to explore <span aria-hidden="true">→</span>
          </p>
        </div>
      </div>
    </section>
  );
}
