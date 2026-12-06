import React, { useState, useEffect } from 'react';
import {
  getProjectsStore,
  getProjectById,
  saveProject,
  updateProjectStatus,
  addDailyLog,
  updateMilestone,
  addCompletedTask,
  addInProgressTask,
  createNewProject,
  resetStoreToDemo
} from '../data/projectsStore';

const ADMIN_PASSKEY = 'TCL-ADMIN-2026';

export default function AdminProjectManager({ isOpen, onClose, onProjectUpdated }) {
  const [isAdminAuth, setIsAdminAuth] = useState(false);
  const [passkeyInput, setPasskeyInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [activeTab, setActiveTab] = useState('status'); // status | milestones | log | tasks | newproject

  // Form states
  const [newLogTag, setNewLogTag] = useState('Frontend & API');
  const [newLogAuthor, setNewLogAuthor] = useState('Supriyo Naskar');
  const [newLogMessage, setNewLogMessage] = useState('');

  const [newCompletedTitle, setNewCompletedTitle] = useState('');
  const [newCompletedDetail, setNewCompletedDetail] = useState('');

  const [newInProgressTitle, setNewInProgressTitle] = useState('');
  const [newInProgressDetail, setNewInProgressDetail] = useState('');
  const [newInProgressLead, setNewInProgressLead] = useState('Supriyo Naskar');

  const [newProjClientName, setNewProjClientName] = useState('');
  const [newProjCode, setNewProjCode] = useState('');
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjType, setNewProjType] = useState('Custom Business Software');
  const [newProjDelivery, setNewProjDelivery] = useState('');

  const [statusMessage, setStatusMessage] = useState('');

  const refreshProjects = () => {
    const list = getProjectsStore();
    setProjects(list);
    if (!selectedProjectId && list.length > 0) {
      setSelectedProjectId(list[0].id);
    }
  };

  useEffect(() => {
    if (isOpen) {
      refreshProjects();
    }
  }, [isOpen]);

  const currentProject = projects.find(p => p.id === selectedProjectId) || projects[0] || null;

  if (!isOpen) return null;

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (passkeyInput.trim() === ADMIN_PASSKEY) {
      setIsAdminAuth(true);
      setAuthError('');
      setPasskeyInput('');
      refreshProjects();
    } else {
      setAuthError('Invalid Admin Passkey. Please try again.');
    }
  };

  const handleStatusChange = (newStatus) => {
    if (!currentProject) return;
    const updated = updateProjectStatus(currentProject.id, newStatus);
    refreshProjects();
    if (onProjectUpdated) onProjectUpdated(updated);
    showNotice(`Project status updated to "${newStatus}"`);
  };

  const handleStagingUrlSave = (e) => {
    e.preventDefault();
    if (!currentProject) return;
    const form = e.target;
    const url = form.elements.stagingUrl.value.trim();
    currentProject.stagingUrl = url;
    saveProject(currentProject);
    refreshProjects();
    if (onProjectUpdated) onProjectUpdated(currentProject);
    showNotice('Staging Preview URL updated successfully');
  };

  const handleMilestoneUpdate = (milestoneId, newStatus, newNote, newDate) => {
    if (!currentProject) return;
    const updated = updateMilestone(currentProject.id, milestoneId, {
      status: newStatus,
      note: newNote,
      date: newDate
    });
    refreshProjects();
    if (onProjectUpdated) onProjectUpdated(updated);
    showNotice('Milestone updated');
  };

  const handleAddLog = (e) => {
    e.preventDefault();
    if (!currentProject || !newLogMessage.trim()) return;
    const updated = addDailyLog(currentProject.id, {
      author: newLogAuthor,
      tag: newLogTag,
      message: newLogMessage.trim(),
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) + ' IST'
    });
    setNewLogMessage('');
    refreshProjects();
    if (onProjectUpdated) onProjectUpdated(updated);
    showNotice('Daily engineering log published to client portal');
  };

  const handleAddCompletedTask = (e) => {
    e.preventDefault();
    if (!currentProject || !newCompletedTitle.trim()) return;
    const updated = addCompletedTask(currentProject.id, {
      title: newCompletedTitle.trim(),
      detail: newCompletedDetail.trim(),
      date: new Date().toISOString().split('T')[0]
    });
    setNewCompletedTitle('');
    setNewCompletedDetail('');
    refreshProjects();
    if (onProjectUpdated) onProjectUpdated(updated);
    showNotice('Completed deliverable added');
  };

  const handleAddInProgressTask = (e) => {
    e.preventDefault();
    if (!currentProject || !newInProgressTitle.trim()) return;
    const updated = addInProgressTask(currentProject.id, {
      title: newInProgressTitle.trim(),
      detail: newInProgressDetail.trim(),
      engineer: newInProgressLead
    });
    setNewInProgressTitle('');
    setNewInProgressDetail('');
    refreshProjects();
    if (onProjectUpdated) onProjectUpdated(updated);
    showNotice('Active sprint task added');
  };

  const handleCreateProject = (e) => {
    e.preventDefault();
    if (!newProjClientName.trim() || !newProjCode.trim() || !newProjTitle.trim()) {
      showNotice('Please fill all required project fields');
      return;
    }
    const created = createNewProject({
      clientName: newProjClientName,
      clientCode: newProjCode,
      projectTitle: newProjTitle,
      projectType: newProjType,
      targetDelivery: newProjDelivery || 'TBD'
    });
    setNewProjClientName('');
    setNewProjCode('');
    setNewProjTitle('');
    setNewProjDelivery('');
    refreshProjects();
    setSelectedProjectId(created.id);
    setActiveTab('status');
    if (onProjectUpdated) onProjectUpdated(created);
    showNotice(`New project "${created.projectTitle}" created!`);
  };

  const handleResetDemo = () => {
    if (window.confirm('Reset project store to default demo project?')) {
      const reset = resetStoreToDemo();
      setProjects(reset);
      setSelectedProjectId(reset[0].id);
      if (onProjectUpdated) onProjectUpdated(reset[0]);
      showNotice('Store reset to verified demo project');
    }
  };

  const showNotice = (msg) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 3500);
  };

  return (
    <div
      className="ovs-modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        background: 'rgba(15, 23, 42, 0.7)',
        backdropFilter: 'blur(14px)',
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
      aria-labelledby="admin-manager-title"
    >
      <div
        className="ovs-admin-card"
        style={{
          width: '100%',
          maxWidth: '1050px',
          maxHeight: '92vh',
          background: 'var(--ovs-card)',
          border: '1px solid var(--ovs-line)',
          borderRadius: '26px',
          boxShadow: '0 32px 80px -16px rgba(0, 0, 0, 0.4)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          backdropFilter: 'blur(20px)'
        }}
      >
        {/* Top Bar */}
        <div
          style={{
            padding: '18px 24px',
            borderBottom: '1px solid var(--ovs-line)',
            background: 'color-mix(in oklab, var(--ovs-paper) 75%, transparent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: '#0284c7',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '13px'
              }}
            >
              ⚙
            </span>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#0284c7' }}>
                  Engineering Admin Console
                </span>
                <span style={{ fontSize: '11px', color: 'var(--ovs-ink2)' }}>
                  Led by Supriyo Naskar
                </span>
              </div>
              <h2 id="admin-manager-title" style={{ fontSize: '17px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                Live Project & Transparency Manager
              </h2>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {isAdminAuth && (
              <button
                type="button"
                onClick={() => setIsAdminAuth(false)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  background: 'none',
                  border: '1px solid var(--ovs-line)',
                  color: 'var(--ovs-ink2)',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                Lock Admin
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'var(--ovs-paper)',
                border: '1px solid var(--ovs-line)',
                color: 'var(--ovs-ink)',
                fontSize: '15px',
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

        {/* Notice toast */}
        {statusMessage && (
          <div
            style={{
              padding: '10px 24px',
              background: 'rgba(16, 185, 129, 0.15)',
              borderBottom: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#059669',
              fontSize: '13px',
              fontWeight: 650,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <span>✓</span>
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Prototype Transparency Notice */}
        <div 
          style={{
            padding: '8px 24px',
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
            <span style={{ fontSize: '12px' }}>⚙</span>
            <span>
              <strong>Frontend Prototype Console:</strong> Demonstrates local admin workflows using browser LocalStorage. Multi-tenant cloud database synchronization will be integrated in future backend phases.
            </span>
          </div>
          <span style={{ fontSize: '11px', fontFamily: 'monospace', opacity: 0.85 }}>
            Gate: Temporary Passkey Mode
          </span>
        </div>

        {/* Auth Gate Screen */}
        {!isAdminAuth ? (
          <div style={{ padding: 'clamp(32px, 6vw, 64px) 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <form onSubmit={handleAdminLogin} style={{ maxWidth: '380px', width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '36px' }}>🔒</span>
                <h3 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '12px 0 6px 0' }}>
                  Admin Passkey Required
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: 0 }}>
                  Enter the administrative passkey to manage active client projects, update daily logs, and set milestone progress.
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <input
                  type="password"
                  placeholder="Admin Passkey (e.g. TCL-ADMIN-2026)"
                  value={passkeyInput}
                  onChange={(e) => {
                    setPasskeyInput(e.target.value);
                    if (authError) setAuthError('');
                  }}
                  autoFocus
                  style={{
                    height: '44px',
                    padding: '0 14px',
                    borderRadius: '10px',
                    border: authError ? '1px solid #ef4444' : '1px solid var(--ovs-line)',
                    background: 'var(--ovs-paper)',
                    color: 'var(--ovs-ink)',
                    fontSize: '14px',
                    fontFamily: 'monospace'
                  }}
                />
                {authError && (
                  <span style={{ fontSize: '12px', color: '#ef4444' }}>{authError}</span>
                )}
              </div>

              <button
                type="submit"
                className="ovs-btn"
                style={{
                  height: '44px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #00C6FF 0%, #0072FF 100%)',
                  color: '#ffffff',
                  border: '1px solid rgba(255, 255, 255, 0.4)',
                  fontSize: '14px',
                  fontWeight: 650,
                  cursor: 'pointer'
                }}
              >
                Authenticate & Access Console
              </button>

              <button
                type="button"
                onClick={() => setPasskeyInput('TCL-ADMIN-2026')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#0284c7',
                  fontSize: '12px',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                Fill Key: TCL-ADMIN-2026
              </button>
            </form>
          </div>
        ) : (
          /* Authenticated Admin Console Body */
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
            {/* Project Selector Bar */}
            <div
              style={{
                padding: '14px 24px',
                borderBottom: '1px solid var(--ovs-line)',
                background: 'color-mix(in oklab, var(--ovs-paper) 45%, transparent)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '13px', fontWeight: 650, color: 'var(--ovs-ink)' }}>
                  Active Project:
                </span>
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  style={{
                    height: '36px',
                    padding: '0 12px',
                    borderRadius: '8px',
                    border: '1px solid var(--ovs-line)',
                    background: 'var(--ovs-card)',
                    color: 'var(--ovs-ink)',
                    fontSize: '13px',
                    fontWeight: 600
                  }}
                >
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.clientCode} — {p.projectTitle} {p.isDemo ? '(DEMO)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('newproject')}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    background: 'rgba(0, 114, 255, 0.12)',
                    color: '#0072FF',
                    border: '1px solid rgba(0, 114, 255, 0.3)',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  + New Project
                </button>

                <button
                  type="button"
                  onClick={handleResetDemo}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    background: 'none',
                    border: '1px solid var(--ovs-line)',
                    color: 'var(--ovs-ink2)',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  Reset Demo
                </button>
              </div>
            </div>

            {/* Admin Tabs */}
            <div 
              className="ovs-tab-strip"
              style={{
                borderBottom: '1px solid var(--ovs-line)',
                background: 'color-mix(in oklab, var(--ovs-paper) 60%, transparent)',
                padding: '8px 24px',
                gap: '8px',
                alignItems: 'center'
              }}
            >
              {[
                { id: 'status', label: '1. Status & Staging URL' },
                { id: 'milestones', label: '2. 40/40/20 Milestones' },
                { id: 'log', label: '3. Publish Daily Log' },
                { id: 'tasks', label: '4. Tasks & Deliverables' },
                { id: 'newproject', label: '5. Create Project' }
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className="ovs-tab-btn"
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    background: activeTab === tab.id ? 'rgba(0, 114, 255, 0.14)' : 'transparent',
                    border: activeTab === tab.id ? '1px solid rgba(0, 114, 255, 0.35)' : '1px solid transparent',
                    color: activeTab === tab.id ? '#0072FF' : 'var(--ovs-ink2)',
                    fontSize: '13px',
                    fontWeight: activeTab === tab.id ? 700 : 500,
                    cursor: 'pointer'
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Admin Content Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
              {currentProject ? (
                <>
                  {/* TAB 1: Status & Staging URL */}
                  {activeTab === 'status' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                      <div>
                        <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '0 0 12px 0' }}>
                          Current Project Lifecycle Status
                        </h4>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                          {['Planning', 'In Progress', 'In Review / Staging', 'Deployed & Completed'].map(st => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => handleStatusChange(st)}
                              style={{
                                padding: '10px 18px',
                                borderRadius: '10px',
                                background: currentProject.currentStatus === st ? 'rgba(0, 114, 255, 0.15)' : 'var(--ovs-paper)',
                                border: currentProject.currentStatus === st ? '2px solid #0072FF' : '1px solid var(--ovs-line)',
                                color: currentProject.currentStatus === st ? '#0072FF' : 'var(--ovs-ink)',
                                fontSize: '13.5px',
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                            >
                              {currentProject.currentStatus === st ? '✓ ' : ''}{st}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div style={{ paddingTop: '20px', borderTop: '1px solid var(--ovs-line)' }}>
                        <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '0 0 8px 0' }}>
                          Live Staging Preview URL
                        </h4>
                        <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: '0 0 12px 0' }}>
                          This URL is rendered as the interactive "Open Staging" link in the client's dashboard.
                        </p>
                        <form onSubmit={handleStagingUrlSave} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', maxWidth: '600px' }}>
                          <input
                            name="stagingUrl"
                            type="url"
                            defaultValue={currentProject.stagingUrl || ''}
                            placeholder="https://staging.thecloudlink.in/your-client-preview"
                            style={{
                              flex: 1,
                              minWidth: '280px',
                              height: '40px',
                              padding: '0 14px',
                              borderRadius: '8px',
                              border: '1px solid var(--ovs-line)',
                              background: 'var(--ovs-paper)',
                              color: 'var(--ovs-ink)',
                              fontSize: '13px'
                            }}
                          />
                          <button
                            type="submit"
                            className="ovs-btn"
                            style={{
                              height: '40px',
                              padding: '0 18px',
                              borderRadius: '8px',
                              background: 'var(--ovs-card)',
                              color: 'var(--ovs-ink)',
                              border: '1px solid var(--ovs-line)',
                              fontSize: '13px',
                              fontWeight: 650,
                              cursor: 'pointer'
                            }}
                          >
                            Save Staging URL
                          </button>
                        </form>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: 40/40/20 Milestones */}
                  {activeTab === 'milestones' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      <div>
                        <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '0 0 6px 0' }}>
                          Milestone Progression Management (40% + 40% + 20%)
                        </h4>
                        <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: 0 }}>
                          Update milestone stages, completion status, and delivery notes.
                        </p>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {currentProject.milestones.map((m) => (
                          <div
                            key={m.id}
                            style={{
                              padding: '18px 20px',
                              borderRadius: '14px',
                              background: 'var(--ovs-paper)',
                              border: '1px solid var(--ovs-line)',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '10px'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                              <h5 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0 }}>
                                Stage {m.number} ({m.percentage}) — {m.title}
                              </h5>
                              <div style={{ display: 'flex', gap: '6px' }}>
                                {['pending', 'in_progress', 'completed'].map(st => (
                                  <button
                                    key={st}
                                    type="button"
                                    onClick={() => handleMilestoneUpdate(m.id, st, m.note, m.date)}
                                    style={{
                                      padding: '4px 10px',
                                      borderRadius: '6px',
                                      fontSize: '11px',
                                      fontWeight: 700,
                                      cursor: 'pointer',
                                      textTransform: 'uppercase',
                                      background: m.status === st ? (st === 'completed' ? '#059669' : '#0284c7') : 'var(--ovs-card)',
                                      color: m.status === st ? '#ffffff' : 'var(--ovs-ink2)',
                                      border: '1px solid var(--ovs-line)'
                                    }}
                                  >
                                    {st === 'completed' ? '✓ Completed' : st === 'in_progress' ? '● In Progress' : '○ Pending'}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: 0 }}>
                              {m.description}
                            </p>

                            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '12px' }}>
                              <span style={{ color: 'var(--ovs-ink2)' }}>
                                Target Date: <strong>{m.date}</strong>
                              </span>
                              <span style={{ color: 'var(--ovs-ink2)' }}>
                                Note: <em>{m.note}</em>
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 3: Publish Daily Log */}
                  {activeTab === 'log' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                      <div>
                        <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '0 0 6px 0' }}>
                          Publish Daily Engineering Log
                        </h4>
                        <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: 0 }}>
                          Add a timestamped work update visible directly in the client's dashboard and live transparency stream.
                        </p>
                      </div>

                      <form onSubmit={handleAddLog} style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '640px' }}>
                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                          <div style={{ flex: 1, minWidth: '180px' }}>
                            <label style={{ fontSize: '12px', fontWeight: 650, color: 'var(--ovs-ink)', display: 'block', marginBottom: '4px' }}>
                              Author
                            </label>
                            <input
                              type="text"
                              value={newLogAuthor}
                              onChange={(e) => setNewLogAuthor(e.target.value)}
                              style={{
                                width: '100%',
                                height: '38px',
                                padding: '0 12px',
                                borderRadius: '8px',
                                border: '1px solid var(--ovs-line)',
                                background: 'var(--ovs-paper)',
                                color: 'var(--ovs-ink)',
                                fontSize: '13px'
                              }}
                            />
                          </div>

                          <div style={{ flex: 1, minWidth: '180px' }}>
                            <label style={{ fontSize: '12px', fontWeight: 650, color: 'var(--ovs-ink)', display: 'block', marginBottom: '4px' }}>
                              Category Tag
                            </label>
                            <select
                              value={newLogTag}
                              onChange={(e) => setNewLogTag(e.target.value)}
                              style={{
                                width: '100%',
                                height: '38px',
                                padding: '0 10px',
                                borderRadius: '8px',
                                border: '1px solid var(--ovs-line)',
                                background: 'var(--ovs-paper)',
                                color: 'var(--ovs-ink)',
                                fontSize: '13px'
                              }}
                            >
                              <option>Frontend & API</option>
                              <option>Backend</option>
                              <option>Database</option>
                              <option>UI/UX</option>
                              <option>DevOps & Staging</option>
                              <option>QA & Testing</option>
                              <option>Kickoff</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label style={{ fontSize: '12px', fontWeight: 650, color: 'var(--ovs-ink)', display: 'block', marginBottom: '4px' }}>
                            Update Description / Accomplishment
                          </label>
                          <textarea
                            rows={3}
                            placeholder="Detail the exact features built, bugs resolved, schema configured, or staging builds deployed today..."
                            value={newLogMessage}
                            onChange={(e) => setNewLogMessage(e.target.value)}
                            required
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              borderRadius: '8px',
                              border: '1px solid var(--ovs-line)',
                              background: 'var(--ovs-paper)',
                              color: 'var(--ovs-ink)',
                              fontSize: '13px',
                              lineHeight: 1.5,
                              fontFamily: 'inherit'
                            }}
                          />
                        </div>

                        <button
                          type="submit"
                          className="ovs-btn"
                          style={{
                            height: '42px',
                            borderRadius: '8px',
                            background: 'linear-gradient(135deg, #00C6FF 0%, #0072FF 100%)',
                            color: '#ffffff',
                            border: '1px solid rgba(255, 255, 255, 0.4)',
                            fontSize: '13.5px',
                            fontWeight: 650,
                            cursor: 'pointer'
                          }}
                        >
                          Publish Log Entry ➔
                        </button>
                      </form>
                    </div>
                  )}

                  {/* TAB 4: Tasks & Deliverables */}
                  {activeTab === 'tasks' && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))', gap: '24px' }}>
                      {/* Add Completed Deliverable */}
                      <form onSubmit={handleAddCompletedTask} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ color: '#059669' }}>✓</span>
                          Add Verified Deliverable
                        </h4>
                        <input
                          type="text"
                          placeholder="Deliverable Title (e.g. Stripe Webhook Integration)"
                          value={newCompletedTitle}
                          onChange={(e) => setNewCompletedTitle(e.target.value)}
                          required
                          style={{
                            height: '38px',
                            padding: '0 12px',
                            borderRadius: '8px',
                            border: '1px solid var(--ovs-line)',
                            background: 'var(--ovs-paper)',
                            color: 'var(--ovs-ink)',
                            fontSize: '13px'
                          }}
                        />
                        <textarea
                          rows={2}
                          placeholder="Verification details or feature capabilities..."
                          value={newCompletedDetail}
                          onChange={(e) => setNewCompletedDetail(e.target.value)}
                          style={{
                            padding: '8px 12px',
                            borderRadius: '8px',
                            border: '1px solid var(--ovs-line)',
                            background: 'var(--ovs-paper)',
                            color: 'var(--ovs-ink)',
                            fontSize: '13px',
                            fontFamily: 'inherit'
                          }}
                        />
                        <button
                          type="submit"
                          className="ovs-btn"
                          style={{
                            height: '38px',
                            borderRadius: '8px',
                            background: 'var(--ovs-paper)',
                            color: 'var(--ovs-ink)',
                            border: '1px solid var(--ovs-line)',
                            fontSize: '13px',
                            fontWeight: 650,
                            cursor: 'pointer'
                          }}
                        >
                          + Add Deliverable
                        </button>
                      </form>

                      {/* Add In-Progress Sprint Task */}
                      <form onSubmit={handleAddInProgressTask} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--ovs-ink)', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ color: '#0284c7' }}>●</span>
                          Add Active Sprint Task
                        </h4>
                        <input
                          type="text"
                          placeholder="Task Title (e.g. Real-Time Chat WebSocket Sync)"
                          value={newInProgressTitle}
                          onChange={(e) => setNewInProgressTitle(e.target.value)}
                          required
                          style={{
                            height: '38px',
                            padding: '0 12px',
                            borderRadius: '8px',
                            border: '1px solid var(--ovs-line)',
                            background: 'var(--ovs-paper)',
                            color: 'var(--ovs-ink)',
                            fontSize: '13px'
                          }}
                        />
                        <textarea
                          rows={2}
                          placeholder="Current task objectives or active branch..."
                          value={newInProgressDetail}
                          onChange={(e) => setNewInProgressDetail(e.target.value)}
                          style={{
                            padding: '8px 12px',
                            borderRadius: '8px',
                            border: '1px solid var(--ovs-line)',
                            background: 'var(--ovs-paper)',
                            color: 'var(--ovs-ink)',
                            fontSize: '13px',
                            fontFamily: 'inherit'
                          }}
                        />
                        <input
                          type="text"
                          placeholder="Assigned Engineer (defaults to Supriyo Naskar)"
                          value={newInProgressLead}
                          onChange={(e) => setNewInProgressLead(e.target.value)}
                          style={{
                            height: '38px',
                            padding: '0 12px',
                            borderRadius: '8px',
                            border: '1px solid var(--ovs-line)',
                            background: 'var(--ovs-paper)',
                            color: 'var(--ovs-ink)',
                            fontSize: '13px'
                          }}
                        />
                        <button
                          type="submit"
                          className="ovs-btn"
                          style={{
                            height: '38px',
                            borderRadius: '8px',
                            background: 'var(--ovs-paper)',
                            color: 'var(--ovs-ink)',
                            border: '1px solid var(--ovs-line)',
                            fontSize: '13px',
                            fontWeight: 650,
                            cursor: 'pointer'
                          }}
                        >
                          + Add Active Task
                        </button>
                      </form>
                    </div>
                  )}
                </>
              ) : null}

              {/* TAB 5: Create New Client Project */}
              {activeTab === 'newproject' && (
                <div style={{ maxWidth: '600px' }}>
                  <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--ovs-ink)', margin: '0 0 6px 0' }}>
                    Initialize New Client Project
                  </h4>
                  <p style={{ fontSize: '13px', color: 'var(--ovs-ink2)', margin: '0 0 16px 0' }}>
                    Creates a dedicated record with 40/40/20 milestones, client code access, and private progress tracking.
                  </p>

                  <form onSubmit={handleCreateProject} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 650, color: 'var(--ovs-ink)', display: 'block', marginBottom: '4px' }}>
                        Client Name / Company
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Apex Logistics India"
                        value={newProjClientName}
                        onChange={(e) => setNewProjClientName(e.target.value)}
                        required
                        style={{
                          width: '100%',
                          height: '38px',
                          padding: '0 12px',
                          borderRadius: '8px',
                          border: '1px solid var(--ovs-line)',
                          background: 'var(--ovs-paper)',
                          color: 'var(--ovs-ink)',
                          fontSize: '13px'
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: '180px' }}>
                        <label style={{ fontSize: '12px', fontWeight: 650, color: 'var(--ovs-ink)', display: 'block', marginBottom: '4px' }}>
                          Client Code (for Portal Login)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. APEX-TCL-2026"
                          value={newProjCode}
                          onChange={(e) => setNewProjCode(e.target.value)}
                          required
                          style={{
                            width: '100%',
                            height: '38px',
                            padding: '0 12px',
                            borderRadius: '8px',
                            border: '1px solid var(--ovs-line)',
                            background: 'var(--ovs-paper)',
                            color: 'var(--ovs-ink)',
                            fontSize: '13px',
                            fontFamily: 'monospace'
                          }}
                        />
                      </div>

                      <div style={{ flex: 1, minWidth: '180px' }}>
                        <label style={{ fontSize: '12px', fontWeight: 650, color: 'var(--ovs-ink)', display: 'block', marginBottom: '4px' }}>
                          Target Delivery Date
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. 2026-12-15"
                          value={newProjDelivery}
                          onChange={(e) => setNewProjDelivery(e.target.value)}
                          style={{
                            width: '100%',
                            height: '38px',
                            padding: '0 12px',
                            borderRadius: '8px',
                            border: '1px solid var(--ovs-line)',
                            background: 'var(--ovs-paper)',
                            color: 'var(--ovs-ink)',
                            fontSize: '13px'
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 650, color: 'var(--ovs-ink)', display: 'block', marginBottom: '4px' }}>
                        Project Title
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Fleet Management & Route Optimization Dashboard"
                        value={newProjTitle}
                        onChange={(e) => setNewProjTitle(e.target.value)}
                        required
                        style={{
                          width: '100%',
                          height: '38px',
                          padding: '0 12px',
                          borderRadius: '8px',
                          border: '1px solid var(--ovs-line)',
                          background: 'var(--ovs-paper)',
                          color: 'var(--ovs-ink)',
                          fontSize: '13px'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 650, color: 'var(--ovs-ink)', display: 'block', marginBottom: '4px' }}>
                        Project Type
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Custom CRM, Web Application, Mobile App"
                        value={newProjType}
                        onChange={(e) => setNewProjType(e.target.value)}
                        style={{
                          width: '100%',
                          height: '38px',
                          padding: '0 12px',
                          borderRadius: '8px',
                          border: '1px solid var(--ovs-line)',
                          background: 'var(--ovs-paper)',
                          color: 'var(--ovs-ink)',
                          fontSize: '13px'
                        }}
                      />
                    </div>

                    <button
                      type="submit"
                      className="ovs-btn"
                      style={{
                        height: '42px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #00C6FF 0%, #0072FF 100%)',
                        color: '#ffffff',
                        border: '1px solid rgba(255, 255, 255, 0.4)',
                        fontSize: '13.5px',
                        fontWeight: 650,
                        cursor: 'pointer',
                        marginTop: '8px'
                      }}
                    >
                      Initialize Project in Portal ➔
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

