import React, { useState } from 'react';

export default function ClientDashboard({ isOpen, onClose, project, onLogout }) {
  const [activeTab, setActiveTab] = useState('overview'); // overview | milestones | tasks | logs | documents

  if (!isOpen || !project) return null;

  return (
    <div 
      className="ovs-modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(12px, 3vw, 32px)',
        overflowY: 'auto'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-dashboard-title"
    >
      <div 
        className="ovs-dashboard-card"
        style={{
          width: '100%',
          maxWidth: '1100px',
          maxHeight: '92vh',
          background: 'var(--ovs-card)',
          border: '1px solid var(--ovs-line)',
          borderRadius: '28px',
          boxShadow: '0 32px 80px -16px rgba(0, 0, 0, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          backdropFilter: 'blur(20px)'
        }}
      >
        {/* Top Navigation & Status Bar */}
        <div 
          style={{
            padding: '20px clamp(18px, 3vw, 32px)',
            borderBottom: '1px solid var(--ovs-line)',
            background: 'color-mix(in oklab, var(--ovs-paper) 70%, transparent)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div 
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #00C6FF 0%, #0072FF 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '18px',
                fontWeight: 800,
                boxShadow: '0 4px 14px rgba(0, 114, 255, 0.35)'
              }}
            >
              CL
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#0284c7' }}>
                  Client Portal
                </span>
                <span style={{ fontSize: '11px', color: 'var(--ovs-ink2)', fontFamily: 'monospace' }}>
                  ID: {project.clientCode}
                </span>
                {project.isDemo && (
                  <span 
                    style={{
                      fontSize: '10px',
                      fontWeight: 800,
                      background: 'rgba(217, 119, 6, 0.15)',
                      color: '#d97706',
                      padding: '2px 6px',
                      borderRadius: '6px'
                    }}
                  >
                    DEMO
                  </span>
                )}
              </div>
              <h2 id="client-dashboard-title" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                {project.clientName}
              </h2>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                style={{
                  padding: '8px 14px',
                  borderRadius: '10px',
                  background: 'none',
                  border: '1px solid var(--ovs-line)',
                  color: 'var(--ovs-ink2)',
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                Switch Code
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Dashboard"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'var(--ovs-paper)',
                border: '1px solid var(--ovs-line)',
                color: 'var(--ovs-ink)',
                fontSize: '16px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Project Hero Banner */}
        <div 
          style={{
            padding: '24px clamp(18px, 3vw, 32px)',
            borderBottom: '1px solid var(--ovs-line)',
            background: 'color-mix(in oklab, var(--ovs-paper) 40%, transparent)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '20px'
          }}
        >
          <div style={{ flex: '1 1 450px' }}>
            <span style={{ fontSize: '12px', color: '#0284c7', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {project.projectType}
            </span>
            <h3 style={{ fontSize: 'clamp(20px, 2.2vw, 26px)', fontWeight: 700, color: 'var(--ovs-ink)', margin: '4px 0 8px 0', letterSpacing: '-0.02em' }}>
              {project.projectTitle}
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '13px', color: 'var(--ovs-ink2)' }}>
              <span>Assigned Lead: <strong style={{ color: 'var(--ovs-ink)' }}>{project.assignedLead}</strong></span>
              <span>Target Delivery: <strong style={{ color: 'var(--ovs-ink)' }}>{project.targetDelivery}</strong></span>
              <span>Started: <strong style={{ color: 'var(--ovs-ink)' }}>{project.startDate}</strong></span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div 
              style={{
                padding: '10px 18px',
                borderRadius: '14px',
                background: 'rgba(16, 185, 129, 0.12)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></span>
              <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#059669' }}>
                Status: {project.currentStatus}
              </span>
            </div>

            {project.stagingUrl && (
              <a
                href={project.stagingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ovs-btn"
                style={{
                  background: 'linear-gradient(135deg, #00C6FF 0%, #0072FF 100%)',
                  color: '#ffffff',
                  border: '1px solid rgba(255, 255, 255, 0.4)',
                  padding: '0 20px',
                  height: '42px',
                  fontSize: '13px',
                  fontWeight: 650,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  borderRadius: '999px',
                  boxShadow: '0 8px 20px -4px rgba(0, 114, 255, 0.4)'
                }}
              >
                <span>Open Live Staging</span>
                <span style={{ fontSize: '14px' }}>↗</span>
              </a>
            )}
          </div>
        </div>

        {/* Prototype Transparency Notice */}
        <div 
          style={{
            padding: '8px clamp(18px, 3vw, 32px)',
            background: 'color-mix(in oklab, var(--ovs-paper) 60%, transparent)',
            borderBottom: '1px solid var(--ovs-line)',
            fontSize: '11.5px',
            color: 'var(--ovs-ink2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '12px' }}>⚡</span>
            <span>
              <strong>Frontend Prototype:</strong> Browser-stored demonstration data. Production multi-device database isolation will be connected during future backend integration.
            </span>
          </div>
          <span style={{ fontSize: '11px', fontFamily: 'monospace', opacity: 0.85 }}>
            Storage: Local Device
          </span>
        </div>

        {/* Dashboard Tabs Bar (Clean, Zero Scrollbar, High Contrast) */}
        <div 
          className="ovs-tab-strip"
          style={{
            borderBottom: '1px solid var(--ovs-line)',
            background: 'color-mix(in oklab, var(--ovs-paper) 60%, transparent)',
            padding: '10px clamp(18px, 3vw, 32px)',
            gap: '10px',
            alignItems: 'center',
            minHeight: '54px'
          }}
        >
          {[
            { id: 'overview', label: 'Overview & Milestones' },
            { id: 'tasks', label: `Deliverables & Tasks (${project.workCompleted.length + project.inProgress.length})` },
            { id: 'logs', label: `Daily Engineering Logs (${project.dailyLogs.length})` },
            { id: 'documents', label: `Agreements & Files (${project.documents ? project.documents.length : 0})` },
            { id: 'support', label: 'Direct Engineering Help' }
          ].map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className="ovs-tab-btn"
                style={{
                  padding: '9px 18px',
                  borderRadius: '12px',
                  background: isActive ? 'linear-gradient(135deg, #00C6FF 0%, #0072FF 100%)' : 'var(--ovs-card)',
                  border: isActive ? '1px solid rgba(0, 114, 255, 0.5)' : '1px solid var(--ovs-line)',
                  color: isActive ? '#ffffff' : 'var(--ovs-ink)',
                  fontSize: '13.5px',
                  fontWeight: isActive ? 700 : 600,
                  cursor: 'pointer',
                  boxShadow: isActive ? '0 4px 14px rgba(0, 114, 255, 0.35)' : 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  lineHeight: '1.45',
                  flexShrink: 0,
                  transition: 'all 0.2s ease'
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Dashboard Body */}
        <div 
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 'clamp(20px, 3vw, 32px)',
            scrollbarWidth: 'thin',
            scrollbarColor: 'rgba(0, 114, 255, 0.3) transparent'
          }}
        >
          {/* TAB 1: Overview & Milestones */}
          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
              {/* Milestone Progress Cards (40/40/20) */}
              <div>
                <div style={{ marginBottom: '16px' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                    Milestone Framework (40% + 40% + 20%)
                  </h4>
                  <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: '4px 0 0 0' }}>
                    Normal projects follow our transparent milestone schedule. Deployment is separate from bug fixing; the final 20% is payable after deployment is completed.
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '16px' }}>
                  {project.milestones.map((m, idx) => (
                    <div
                      key={m.id || idx}
                      style={{
                        padding: '20px',
                        borderRadius: '18px',
                        background: 'var(--ovs-paper)',
                        border: m.status === 'completed'
                          ? '1px solid rgba(16, 185, 129, 0.4)'
                          : m.status === 'in_progress'
                            ? '1px solid rgba(0, 114, 255, 0.4)'
                            : '1px solid var(--ovs-line)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span 
                          style={{
                            fontSize: '12px',
                            fontWeight: 800,
                            padding: '3px 10px',
                            borderRadius: '8px',
                            background: m.status === 'completed'
                              ? 'rgba(16, 185, 129, 0.15)'
                              : m.status === 'in_progress'
                                ? 'rgba(0, 114, 255, 0.15)'
                                : 'var(--ovs-card)',
                            color: m.status === 'completed' ? '#059669' : m.status === 'in_progress' ? '#0284c7' : 'var(--ovs-ink2)'
                          }}
                        >
                          Stage {m.number} &bull; {m.percentage}
                        </span>
                        <span 
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: m.status === 'completed' ? '#059669' : m.status === 'in_progress' ? '#0284c7' : 'var(--ovs-ink2)',
                            textTransform: 'uppercase'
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
                          fontSize: '12px',
                          color: 'var(--ovs-ink2)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: '8px'
                        }}
                      >
                        <span>Target: <strong>{m.date}</strong></span>
                        <span style={{ fontStyle: 'italic' }}>{m.note}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Staging & Verification Notice */}
              <div 
                style={{
                  padding: '20px 24px',
                  borderRadius: '18px',
                  background: 'color-mix(in oklab, var(--ovs-card) 70%, transparent)',
                  border: '1px solid var(--ovs-line)',
                  display: 'flex',
                  gap: '16px',
                  alignItems: 'flex-start'
                }}
              >
                <span style={{ fontSize: '24px', lineHeight: 1 }}>🌐</span>
                <div>
                  <h5 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '0 0 6px 0' }}>
                    Live Staging Environment Verification
                  </h5>
                  <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.55 }}>
                    Your project is deployed continuously to our staging infrastructure. You can test user journeys, role permissions, and interface responsiveness before authorizing final production deployment.
                  </p>
                </div>
              </div>

              {/* Technologies in Use */}
              {project.techStack && (
                <div>
                  <h5 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '0 0 10px 0' }}>
                    Active Technology Stack
                  </h5>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {project.techStack.map((tech, idx) => (
                      <span 
                        key={idx}
                        style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          padding: '4px 12px',
                          borderRadius: '8px',
                          background: 'var(--ovs-paper)',
                          border: '1px solid var(--ovs-line)',
                          color: 'var(--ovs-ink)'
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Tasks & Deliverables */}
          {activeTab === 'tasks' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
              {/* Work Completed */}
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '0 0 14px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></span>
                  Verified Completed Deliverables ({project.workCompleted.length})
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {project.workCompleted.map((t, idx) => (
                    <div 
                      key={idx}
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
                      <span style={{ color: '#059669', fontSize: '15px', fontWeight: 700 }}>✓</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                          <h5 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                            {t.title}
                          </h5>
                          <span style={{ fontSize: '11.5px', color: 'var(--ovs-ink2)', fontFamily: 'monospace' }}>
                            {t.date}
                          </span>
                        </div>
                        <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: '4px 0 0 0', lineHeight: 1.5 }}>
                          {t.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* In Progress */}
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '0 0 14px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#0284c7' }}></span>
                  Active Sprint Tasks ({project.inProgress.length})
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {project.inProgress.map((p, idx) => (
                    <div 
                      key={idx}
                      style={{
                        padding: '16px 20px',
                        borderRadius: '14px',
                        background: 'var(--ovs-paper)',
                        border: '1px solid rgba(0, 114, 255, 0.3)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px'
                      }}
                    >
                      <h5 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                        {p.title}
                      </h5>
                      <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: 0, lineHeight: 1.5 }}>
                        {p.detail}
                      </p>
                      <span style={{ fontSize: '11.5px', color: '#0284c7', fontWeight: 600, marginTop: '4px' }}>
                        Lead: {p.engineer}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Upcoming Tasks */}
              {project.upcomingTasks && project.upcomingTasks.length > 0 && (
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '0 0 14px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--ovs-line)' }}></span>
                    Upcoming Roadmap ({project.upcomingTasks.length})
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {project.upcomingTasks.map((u, idx) => (
                      <div 
                        key={idx}
                        style={{
                          padding: '14px 18px',
                          borderRadius: '12px',
                          background: 'var(--ovs-paper)',
                          border: '1px solid var(--ovs-line)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '12px'
                        }}
                      >
                        <span style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--ovs-ink)' }}>
                          {u.title}
                        </span>
                        <span style={{ fontSize: '11.5px', color: 'var(--ovs-ink2)', fontFamily: 'monospace' }}>
                          Target: {u.targetDate}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Daily Logs */}
          {activeTab === 'logs' && (
            <div>
              <div style={{ marginBottom: '16px' }}>
                <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                  Daily Engineering Activity Updates
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: '4px 0 0 0' }}>
                  Authentic work logs posted by Supriyo Naskar & the engineering team as development happens.
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {project.dailyLogs.map((log) => (
                  <div 
                    key={log.id}
                    style={{
                      padding: '16px 20px',
                      borderRadius: '16px',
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

          {/* TAB 4: Agreements & Files */}
          {activeTab === 'documents' && (
            <div>
              <div style={{ marginBottom: '16px' }}>
                <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                  Project Documentation & Signed Agreements
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: '4px 0 0 0' }}>
                  Written project agreement, scope specifications, and architecture documents agreed upon before development.
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {project.documents && project.documents.length > 0 ? (
                  project.documents.map((doc, idx) => (
                    <div 
                      key={idx}
                      style={{
                        padding: '18px 22px',
                        borderRadius: '16px',
                        background: 'var(--ovs-paper)',
                        border: '1px solid var(--ovs-line)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '14px'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <span style={{ fontSize: '24px' }}>📄</span>
                        <div>
                          <h5 style={{ fontSize: '14.5px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                            {doc.name}
                          </h5>
                          <span style={{ fontSize: '12px', color: 'var(--ovs-ink2)' }}>
                            Type: {doc.type} &bull; Date: {doc.date}
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span 
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '3px 10px',
                            borderRadius: '999px',
                            background: 'rgba(16, 185, 129, 0.12)',
                            color: '#059669'
                          }}
                        >
                          {doc.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ fontSize: '13.5px', color: 'var(--ovs-ink2)' }}>
                    No documents currently attached.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: Direct Engineering Help */}
          {activeTab === 'support' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                  Direct Contact with Engineering Lead
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: '4px 0 0 0' }}>
                  Have questions about your project, new features, or staging feedback? Reach out directly.
                </p>
              </div>

              <div 
                style={{
                  padding: '24px',
                  borderRadius: '20px',
                  background: 'var(--ovs-paper)',
                  border: '1px solid var(--ovs-line)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '20px'
                }}
              >
                <div>
                  <h5 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                    Supriyo Naskar
                  </h5>
                  <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: '4px 0 0 0' }}>
                    Lead Developer & Founder, The Cloud Link
                  </p>
                  <p style={{ fontSize: '12.5px', color: 'var(--ovs-ink2)', margin: '6px 0 0 0' }}>
                    Preferred Meeting Hours: <strong>7:00 PM – 4:00 AM (Next Day) IST</strong>
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <a
                    href="https://wa.me/919547110730?text=Hello%20Supriyo,%20checking%20in%20regarding%20my%20project."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ovs-btn"
                    style={{
                      background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                      color: '#ffffff',
                      border: '1px solid rgba(255, 255, 255, 0.4)',
                      padding: '0 20px',
                      height: '42px',
                      fontSize: '13px',
                      fontWeight: 650,
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      borderRadius: '999px',
                      boxShadow: '0 6px 16px -2px rgba(22, 163, 74, 0.4)'
                    }}
                  >
                    <span>Direct WhatsApp</span>
                    <span>💬</span>
                  </a>

                  <a
                    href="tel:+919547110730"
                    className="ovs-btn"
                    style={{
                      background: 'var(--ovs-card)',
                      color: 'var(--ovs-ink)',
                      border: '1px solid var(--ovs-line)',
                      padding: '0 20px',
                      height: '42px',
                      fontSize: '13px',
                      fontWeight: 600,
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      borderRadius: '999px'
                    }}
                  >
                    <span>Call +91 95471 10730</span>
                  </a>
                </div>
              </div>

              {/* Data Privacy & Isolation Assurance */}
              <div 
                style={{
                  padding: '16px 20px',
                  borderRadius: '14px',
                  background: 'color-mix(in oklab, var(--ovs-paper) 60%, transparent)',
                  border: '1px solid var(--ovs-line)',
                  fontSize: '12.5px',
                  color: 'var(--ovs-ink2)',
                  lineHeight: 1.55
                }}
              >
                🔒 <strong>Privacy & Data Isolation Commitment:</strong> This dashboard is private to your project. Project source code, operational logic, and credentials are never disclosed or shared with any unauthorized third party.
              </div>
            </div>
          )}
        </div>

        {/* Footer Bar */}
        <div 
          style={{
            padding: '16px clamp(18px, 3vw, 32px)',
            borderTop: '1px solid var(--ovs-line)',
            background: 'color-mix(in oklab, var(--ovs-paper) 80%, transparent)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            fontSize: '12px',
            color: 'var(--ovs-ink2)'
          }}
        >
          <span>The Cloud Link &bull; Connecting Ideas. Creating Technology.</span>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#0284c7',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Close Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

