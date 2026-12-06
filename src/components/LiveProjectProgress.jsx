import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { LIVE_PROGRESS_POLICY } from '../data/companyData';
import { INITIAL_DEMO_PROJECT, getProjectByCode } from '../data/projectsStore';
import { revealElement, scrubElement, scrubStagger } from '../utils/scrollReveal';

export default function LiveProjectProgress({ onBookCall, onOpenDashboard }) {
  const policy = LIVE_PROGRESS_POLICY;
  const [activeTab, setActiveTab] = useState('milestones'); // milestones | completed | inprogress | dailylog
  const [clientCodeInput, setClientCodeInput] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState('');
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      // 1. Header reveal
      const head = el.querySelector('.ovs-head');
      if (head) {
        revealElement(head, { y: 25, duration: 0.65 });
      }

      // 2. Live Project Progress Console card scrub reveal
      const consoleCard = el.querySelector('.ovs-console-card');
      if (consoleCard) {
        scrubElement(consoleCard, {
          yFrom: 35,
          yTo: 0,
          opacityFrom: 1,
          scaleFrom: 0.98,
          scaleTo: 1,
          start: 'top 90%',
          end: 'top 55%',
          scrub: 0.8
        });
      }

      // 4. 3 Transparency channels scrub staggered reveal
      const channelsGrid = el.querySelector('.ovs-channels-grid');
      if (channelsGrid) {
        scrubStagger(channelsGrid, '.ovs-channel-card', {
          yFrom: 30,
          opacityFrom: 1,
          scaleFrom: 0.98,
          start: 'top 88%',
          end: 'bottom 65%',
          scrub: 0.8,
          stagger: 0.1
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Use the demo project by default for display
  const currentProject = lookupResult || INITIAL_DEMO_PROJECT;

  const handleLookup = (e) => {
    e.preventDefault();
    if (!clientCodeInput.trim()) {
      setLookupError('Please enter a valid Client Code (e.g. DEMO-TCL-2026)');
      return;
    }
    const found = getProjectByCode(clientCodeInput);
    if (found) {
      setLookupResult(found);
      setLookupError('');
      if (onOpenDashboard) {
        onOpenDashboard(found);
      }
    } else {
      setLookupError(`No active project found with code "${clientCodeInput.trim()}". Try "DEMO-TCL-2026" or contact us.`);
    }
  };

  const handleResetToDemo = () => {
    setLookupResult(null);
    setClientCodeInput('');
    setLookupError('');
  };

  return (
    <section 
      ref={sectionRef}
      id="progress" 
      className="ovs-sec ovs-progress ovs-card-sheet" 
      data-sec="progress"
      aria-labelledby="ovsr0progress"
      style={{
        position: 'relative',
        padding: 'clamp(70px, 8vw, 120px) 0',
        overflow: 'hidden'
      }}
    >
      <div className="ovs-wrap">
        {/* Section Header */}
        <div className="ovs-head" style={{ marginBottom: 'clamp(36px, 4vw, 56px)' }}>
          <div>
            <p className="ovs-kicker" data-rv="true">
              <span className="ovs-kicker-n">( 05.5 )</span>
              <span>Live Development Transparency</span>
            </p>
            <h2 id="ovsr0progress" className="ovs-h2 glass-bounce">
              {policy.heading}
            </h2>
            <p 
              style={{ 
                fontSize: 'clamp(15px, 1.2vw, 18px)', 
                color: 'var(--ovs-ink2)', 
                maxWidth: '740px', 
                marginTop: '12px',
                lineHeight: 1.6 
              }}
            >
              {policy.subtitle}
            </p>
          </div>

          {/* Zero Fake Metrics Commitment Badge */}
          <div 
            className="liquid-glass lg-r-sm"
            style={{
              padding: '16px 22px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              maxWidth: '380px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0284c7' }}></span>
              <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#0284c7' }}>
                Transparency Standard
              </span>
            </div>
            <p style={{ fontSize: '15px', fontWeight: 650, color: 'var(--ovs-ink)', margin: 0 }}>
              Zero Fake Counters Guarantee
            </p>
            <p style={{ fontSize: '12.5px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.45 }}>
              We never show fake progress meters or artificial code tickers. All updates reflect actual engineering milestones and verifiable staging builds.
            </p>
          </div>
        </div>

        {/* Live Project Progress Showcase Console */}
        <div 
          className="ovs-console-card liquid-glass lg-r-lg"
          style={{
            borderRadius: '28px',
            overflow: 'hidden',
            marginBottom: '40px'
          }}
        >
          {/* Console Header Bar */}
          <div 
            style={{
              padding: '24px 28px',
              borderBottom: '1px solid var(--ovs-line)',
              background: 'color-mix(in oklab, var(--ovs-paper) 60%, transparent)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px'
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                <span 
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: currentProject.isDemo ? '#d97706' : '#059669',
                    background: currentProject.isDemo ? 'rgba(217, 119, 6, 0.12)' : 'rgba(5, 150, 105, 0.12)',
                    padding: '3px 10px',
                    borderRadius: '999px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: currentProject.isDemo ? '#d97706' : '#059669' }}></span>
                  {currentProject.isDemo ? 'DEMO PROJECT: REAL WORKFLOW SHOWCASE' : 'ACTIVE CLIENT PROJECT'}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--ovs-ink2)', fontFamily: 'monospace' }}>
                  CODE: {currentProject.clientCode}
                </span>
              </div>
              <h3 style={{ fontSize: 'clamp(18px, 1.8vw, 24px)', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                {currentProject.projectTitle}
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: '4px 0 0 0' }}>
                Client: <strong>{currentProject.clientName}</strong> &bull; Lead: <strong>{currentProject.assignedLead}</strong> &bull; Type: {currentProject.projectType}
              </p>
            </div>

            {/* Status & Staging Action */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <div 
                style={{
                  padding: '8px 16px',
                  borderRadius: '12px',
                  background: 'color-mix(in oklab, var(--ovs-card) 90%, transparent)',
                  border: '1px solid var(--ovs-line)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></span>
                <span style={{ fontSize: '13px', fontWeight: 650, color: 'var(--ovs-ink)' }}>
                  Status: {currentProject.currentStatus}
                </span>
              </div>

              {currentProject.stagingUrl && (
                <a
                  href={currentProject.stagingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ovs-btn liquid-glass lg-pill"
                  style={{
                    background: 'linear-gradient(135deg, #00C6FF 0%, #0072FF 100%)',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.4)',
                    padding: '0 18px',
                    height: '40px',
                    fontSize: '13px',
                    fontWeight: 650,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    boxShadow: '0 6px 16px -2px rgba(0, 114, 255, 0.35)'
                  }}
                  title="Staging environment for client verification"
                >
                  <span>Staging Preview</span>
                  <span style={{ fontSize: '14px' }}>↗</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => onOpenDashboard && onOpenDashboard(currentProject)}
                className="ovs-btn liquid-glass lg-pill"
                style={{
                  color: 'var(--ovs-ink)',
                  padding: '0 18px',
                  height: '40px',
                  fontSize: '13px',
                  fontWeight: 650,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                title="Open comprehensive client dashboard modal"
              >
                <span>Full Client Dashboard</span>
                <span>📊</span>
              </button>
            </div>
          </div>

          {/* Interactive Navigation Tabs (Clean, Zero Scrollbar, High Contrast) */}
          <div 
            className="ovs-tab-strip"
            style={{
              borderBottom: '1px solid var(--ovs-line)',
              background: 'color-mix(in oklab, var(--ovs-paper) 40%, transparent)',
              padding: '8px 20px',
              gap: '6px',
              alignItems: 'center'
            }}
          >
            {[
              { id: 'milestones', label: '1. Payment & Delivery Milestones', badge: `${currentProject.milestones.length}` },
              { id: 'completed', label: '2. Work Completed', badge: `${currentProject.workCompleted.length}` },
              { id: 'inprogress', label: '3. In Progress & Upcoming', badge: `${currentProject.inProgress.length + currentProject.upcomingTasks.length}` },
              { id: 'dailylog', label: '4. Daily Engineering Logs', badge: `${currentProject.dailyLogs.length}` }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className="ovs-tab-btn"
                style={{
                  padding: '9px 16px',
                  borderRadius: '10px',
                  background: activeTab === tab.id ? 'rgba(0, 114, 255, 0.14)' : 'transparent',
                  border: activeTab === tab.id ? '1px solid rgba(0, 114, 255, 0.35)' : '1px solid transparent',
                  color: activeTab === tab.id ? '#0072FF' : 'var(--ovs-ink2)',
                  fontSize: '13.5px',
                  fontWeight: activeTab === tab.id ? 700 : 500,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span>{tab.label}</span>
                <span 
                  style={{
                    fontSize: '11px',
                    padding: '2px 8px',
                    borderRadius: '999px',
                    background: activeTab === tab.id ? 'rgba(0, 114, 255, 0.18)' : 'var(--ovs-line)',
                    color: activeTab === tab.id ? '#0072FF' : 'var(--ovs-ink2)',
                    fontWeight: 700
                  }}
                >
                  {tab.badge}
                </span>
              </button>
            ))}
          </div>

          {/* Tab Content Display Area */}
          <div className="ovs-console-content" style={{ padding: 'clamp(12px, 2.8vw, 32px)' }}>
            {/* TAB 1: Milestones */}
            {activeTab === 'milestones' && (
              <div>
                <div style={{ marginBottom: '16px' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                    Milestone Progress Tracking (40% + 40% + 20% Framework)
                  </h4>
                  <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: '4px 0 0 0' }}>
                    Payment and delivery milestones are strictly synchronized. Bug fixing and deployment are separate activities.
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '14px', width: '100%' }}>
                  {currentProject.milestones.map((m, mIdx) => (
                    <div
                      key={m.id || mIdx}
                      className="ovs-milestone-card liquid-glass lg-r-sm"
                      style={{
                        padding: '18px 16px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                        position: 'relative'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span 
                          style={{
                            fontSize: '13px',
                            fontWeight: 800,
                            padding: '3px 10px',
                            borderRadius: '8px',
                            background: m.status === 'completed' 
                              ? 'rgba(16, 185, 129, 0.15)' 
                              : m.status === 'in_progress' 
                                ? 'rgba(0, 114, 255, 0.15)' 
                                : 'var(--ovs-card)',
                            color: m.status === 'completed' 
                              ? '#059669' 
                              : m.status === 'in_progress' 
                                ? '#0284c7' 
                                : 'var(--ovs-ink2)'
                          }}
                        >
                          {m.percentage} &bull; Stage {m.number}
                        </span>
                        <span 
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.04em',
                            color: m.status === 'completed' ? '#059669' : m.status === 'in_progress' ? '#0284c7' : 'var(--ovs-ink2)'
                          }}
                        >
                          {m.status === 'completed' ? '✓ Completed' : m.status === 'in_progress' ? '● In Progress' : '○ Pending'}
                        </span>
                      </div>

                      <h5 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                        {m.title}
                      </h5>
                      <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.5 }}>
                        {m.description}
                      </p>

                      <div 
                        style={{
                          marginTop: 'auto',
                          paddingTop: '10px',
                          borderTop: '1px solid var(--ovs-line)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '6px',
                          fontSize: '11.5px',
                          color: 'var(--ovs-ink2)'
                        }}
                      >
                        <span>Target: <strong>{m.date}</strong></span>
                        <span style={{ fontStyle: 'italic' }}>{m.note}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: Work Completed */}
            {activeTab === 'completed' && (
              <div>
                <div style={{ marginBottom: '20px' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                    Verified Deliverables & Completed Tasks ({currentProject.workCompleted.length})
                  </h4>
                  <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: '4px 0 0 0' }}>
                    Itemized list of functional modules and engineering achievements delivered and verified.
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {currentProject.workCompleted.map((task, tIdx) => (
                    <div 
                      key={tIdx}
                      style={{
                        padding: '16px 20px',
                        borderRadius: '14px',
                        background: 'var(--ovs-paper)',
                        border: '1px solid var(--ovs-line)',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '14px'
                      }}
                    >
                      <div 
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          background: 'rgba(16, 185, 129, 0.15)',
                          color: '#059669',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '14px',
                          fontWeight: 700,
                          flexShrink: 0
                        }}
                      >
                        ✓
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                          <h5 style={{ fontSize: '14.5px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                            {task.title}
                          </h5>
                          <span style={{ fontSize: '11.5px', color: 'var(--ovs-ink2)', fontFamily: 'monospace' }}>
                            {task.date}
                          </span>
                        </div>
                        <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: '4px 0 0 0', lineHeight: 1.5 }}>
                          {task.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: In Progress & Upcoming */}
            {activeTab === 'inprogress' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '24px' }}>
                {/* Active in progress */}
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '0 0 14px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0284c7' }}></span>
                    Currently Under Active Development
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {currentProject.inProgress.map((item, pIdx) => (
                      <div 
                        key={pIdx}
                        style={{
                          padding: '16px 18px',
                          borderRadius: '14px',
                          background: 'var(--ovs-paper)',
                          border: '1px solid rgba(0, 114, 255, 0.3)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px'
                        }}
                      >
                        <h5 style={{ fontSize: '14.5px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                          {item.title}
                        </h5>
                        <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.5 }}>
                          {item.detail}
                        </p>
                        <span style={{ fontSize: '11.5px', color: '#0284c7', fontWeight: 600, marginTop: '4px' }}>
                          Assigned: {item.engineer}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Upcoming Roadmap */}
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '0 0 14px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--ovs-line)' }}></span>
                    Next Upcoming Deliverables
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {currentProject.upcomingTasks.map((item, uIdx) => (
                      <div 
                        key={uIdx}
                        style={{
                          padding: '16px 18px',
                          borderRadius: '14px',
                          background: 'var(--ovs-paper)',
                          border: '1px solid var(--ovs-line)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '12px'
                        }}
                      >
                        <span style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--ovs-ink)' }}>
                          {item.title}
                        </span>
                        <span style={{ fontSize: '11.5px', color: 'var(--ovs-ink2)', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                          Target: {item.targetDate}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: Daily Engineering Logs */}
            {activeTab === 'dailylog' && (
              <div>
                <div style={{ marginBottom: '20px' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                    Timestamped Engineering Activity Log ({currentProject.dailyLogs.length})
                  </h4>
                  <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: '4px 0 0 0' }}>
                    Authentic daily entries posted directly by Supriyo Naskar & the engineering team.
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {currentProject.dailyLogs.map((log) => (
                    <div 
                      key={log.id}
                      style={{
                        padding: '16px 20px',
                        borderRadius: '14px',
                        background: 'var(--ovs-paper)',
                        border: '1px solid var(--ovs-line)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px'
                      }}
                    >
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span 
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: '6px',
                              background: 'rgba(2, 132, 199, 0.12)',
                              color: '#0284c7'
                            }}
                          >
                            {log.tag}
                          </span>
                          <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ovs-ink)' }}>
                            {log.author}
                          </span>
                        </div>
                        <span style={{ fontSize: '12px', color: 'var(--ovs-ink2)', fontFamily: 'monospace' }}>
                          {log.date} &bull; {log.time}
                        </span>
                      </div>
                      <p style={{ fontSize: '13.5px', color: 'var(--ovs-ink2)', margin: '4px 0 0 0', lineHeight: 1.55 }}>
                        {log.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Client Code Lookup Bar & Portal Gateway */}
          <div 
            style={{
              padding: '20px 28px',
              borderTop: '1px solid var(--ovs-line)',
              background: 'color-mix(in oklab, var(--ovs-paper) 70%, transparent)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px'
            }}
          >
            <form onSubmit={handleLookup} style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', flex: 1 }}>
              <span style={{ fontSize: '13px', fontWeight: 650, color: 'var(--ovs-ink)' }}>
                Track Your Project:
              </span>
              <input
                type="text"
                placeholder="Enter Client Code (e.g. DEMO-TCL-2026)"
                value={clientCodeInput}
                onChange={(e) => setClientCodeInput(e.target.value)}
                style={{
                  height: '38px',
                  padding: '0 14px',
                  borderRadius: '10px',
                  border: '1px solid var(--ovs-line)',
                  background: 'var(--ovs-card)',
                  color: 'var(--ovs-ink)',
                  fontSize: '13px',
                  fontFamily: 'monospace',
                  minWidth: '220px'
                }}
              />
              <button
                type="submit"
                className="ovs-btn"
                style={{
                  height: '38px',
                  padding: '0 18px',
                  borderRadius: '10px',
                  background: 'var(--ovs-card)',
                  color: 'var(--ovs-ink)',
                  border: '1px solid var(--ovs-line)',
                  fontSize: '13px',
                  fontWeight: 650,
                  cursor: 'pointer'
                }}
              >
                Track Status
              </button>
              {lookupResult && (
                <button
                  type="button"
                  onClick={handleResetToDemo}
                  style={{
                    height: '38px',
                    padding: '0 12px',
                    background: 'none',
                    border: 'none',
                    color: '#0284c7',
                    fontSize: '12px',
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Reset to Demo View
                </button>
              )}
            </form>

            {lookupError && (
              <span style={{ width: '100%', fontSize: '12px', color: '#ef4444' }}>
                {lookupError}
              </span>
            )}
          </div>
        </div>

        {/* 3 Direct Transparency Channels */}
        <div 
          className="ovs-channels-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: '20px'
          }}
        >
          {policy.channels.map((chan, idx) => (
            <div 
              key={idx}
              className="ovs-channel-card liquid-glass lg-r-sm"
              style={{
                padding: '22px',
                display: 'flex',
                gap: '14px',
                alignItems: 'flex-start'
              }}
            >
              <span style={{ fontSize: '24px', lineHeight: 1 }}>{chan.icon}</span>
              <div>
                <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '0 0 6px 0' }}>
                  {chan.title}
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.55 }}>
                  {chan.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

