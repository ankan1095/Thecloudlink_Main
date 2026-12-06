// projectsStore.js - Single Source of Truth for Client Project Records & Live Progress Tracking
// Backed by LocalStorage with zero fake simulation tickers.

const STORAGE_KEY = 'tcl_projects_store_v1';

export const INITIAL_DEMO_PROJECT = {
  id: 'proj-demo-retail-crm',
  isDemo: true,
  clientCode: 'DEMO-TCL-2026',
  clientName: 'Vertex Retail Group',
  clientEmail: 'contact@vertexretail.demo',
  projectTitle: 'Vertex Multi-Store Retail CRM & Inventory Portal',
  projectType: 'Custom Business Software & Cloud Portal',
  assignedLead: 'Supriyo Naskar',
  currentStatus: 'In Progress', // Planning | In Progress | In Review / Staging | Deployed
  startDate: '2026-11-02',
  targetDelivery: '2026-11-28',
  stagingUrl: 'https://staging.thecloudlink.in/demo-retail-portal',
  techStack: ['React', 'Node.js', 'PostgreSQL', 'Tailwind CSS', 'WhatsApp Cloud API'],
  milestones: [
    {
      id: 'm1',
      number: '01',
      percentage: '40%',
      title: 'Advance Milestone & Architecture Kickoff',
      description: 'Requirements finalization, signed agreement, database ERD design, and core authentication scaffold.',
      status: 'completed',
      date: '2026-11-05',
      note: 'Advance payment confirmed & architecture approved.'
    },
    {
      id: 'm2',
      number: '02',
      percentage: '40%',
      title: 'Completion & Staging Submission',
      description: 'Multi-store inventory management, order pipelines, role permissions, and live staging review build.',
      status: 'in_progress',
      date: '2026-11-20',
      note: 'Active engineering phase. Staging demo updated regularly.'
    },
    {
      id: 'm3',
      number: '03',
      percentage: '20%',
      title: 'Deployment & Full Handover',
      description: 'Production server configuration, domain DNS linking, deployment verification, and complete source code repository handover.',
      status: 'pending',
      date: '2026-11-28',
      note: 'Payable after production deployment is completed.'
    }
  ],
  workCompleted: [
    {
      date: '2026-11-12',
      title: 'Inventory Sync Webhook & Barcode Scanner Integration',
      detail: 'Completed real-time inventory count reconciler and camera barcode scanning module for mobile warehouse staff.'
    },
    {
      date: '2026-11-10',
      title: 'Role-Based Access Control (RBAC) Module',
      detail: 'Configured granular permissions for Store Managers, Cashiers, and Executive Directors with encrypted session JWTs.'
    },
    {
      date: '2026-11-07',
      title: 'Database Schema & Multi-Tenant Data Migration',
      detail: 'Provisioned PostgreSQL database schema, indexing for stock ledger queries, and migrated legacy spreadsheet data.'
    },
    {
      date: '2026-11-05',
      title: 'Interactive High-Fidelity UI Wireframes & Layout Review',
      detail: 'Figma interactive component prototypes reviewed and signed off by client stakeholders.'
    }
  ],
  inProgress: [
    {
      title: 'Automated Daily Sales Reconciliation Report',
      detail: 'Generating end-of-day PDF summaries and automated WhatsApp message alerts for executive team.',
      engineer: 'Supriyo Naskar & Team'
    },
    {
      title: 'Payment Gateway Webhook Handling',
      detail: 'Wiring asynchronous payment status confirmations and receipt dispatch for counter sales.',
      engineer: 'Engineering Team'
    }
  ],
  upcomingTasks: [
    {
      title: 'Staging Environment Full Client Walkthrough Demo',
      targetDate: '2026-11-20'
    },
    {
      title: 'Client User Acceptance Testing (UAT) Feedback Window',
      targetDate: '2026-11-23'
    },
    {
      title: 'Production Server Deployment & Domain DNS Activation',
      targetDate: '2026-11-27'
    },
    {
      title: 'Source Code Handover & Production Documentation Sign-Off',
      targetDate: '2026-11-28'
    }
  ],
  dailyLogs: [
    {
      id: 'log-005',
      date: '2026-11-12',
      time: '18:30 IST',
      author: 'Supriyo Naskar',
      tag: 'Frontend & API',
      message: 'Integrated live barcode reader camera stream with inventory reconciliation endpoint. Staging build updated with latest bundle.'
    },
    {
      id: 'log-004',
      date: '2026-11-11',
      time: '19:15 IST',
      author: 'Supriyo Naskar',
      tag: 'Backend',
      message: 'Completed RBAC middleware testing for store cashiers vs store managers. Verified restricted stock modification endpoints.'
    },
    {
      id: 'log-003',
      date: '2026-11-09',
      time: '21:00 IST',
      author: 'Supriyo Naskar',
      tag: 'Database',
      message: 'Executed test spreadsheet migration scripts with 12,400 SKU records. Reconciled SKU variants and barcode unique indices.'
    },
    {
      id: 'log-002',
      date: '2026-11-07',
      time: '20:45 IST',
      author: 'Engineering Team',
      tag: 'UI/UX',
      message: 'Desktop and tablet responsive dashboard navigation finalized. Client review notes incorporated on dark mode contrast.'
    },
    {
      id: 'log-001',
      date: '2026-11-05',
      time: '17:00 IST',
      author: 'Supriyo Naskar',
      tag: 'Kickoff',
      message: 'Initial project agreement executed. Advance milestone acknowledged, GitHub private repository provisioned.'
    }
  ],
  documents: [
    {
      name: 'Project Agreement & Specifications (TCL-2026-VRG.pdf)',
      type: 'Agreement',
      status: 'Reviewed & Accepted',
      date: '2026-11-02'
    },
    {
      name: 'System Architecture & Database ERD Diagram (v1.2)',
      type: 'Technical Specification',
      status: 'Approved',
      date: '2026-11-05'
    }
  ]
};

// LocalStorage helpers
export function getProjectsStore() {
  if (typeof window === 'undefined') {
    return [INITIAL_DEMO_PROJECT];
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([INITIAL_DEMO_PROJECT]));
      return [INITIAL_DEMO_PROJECT];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([INITIAL_DEMO_PROJECT]));
      return [INITIAL_DEMO_PROJECT];
    }
    return parsed;
  } catch (err) {
    console.warn('Failed to read projects store, using demo fallback:', err);
    return [INITIAL_DEMO_PROJECT];
  }
}

export function saveProjectsStore(projects) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch (err) {
    console.error('Failed to save projects store:', err);
  }
}

export function getProjectByCode(code) {
  if (!code) return null;
  const cleanCode = code.trim().toUpperCase();
  const projects = getProjectsStore();
  return projects.find(p => p.clientCode && p.clientCode.toUpperCase() === cleanCode) || null;
}

export function getProjectById(id) {
  if (!id) return null;
  const projects = getProjectsStore();
  return projects.find(p => p.id === id) || null;
}

export function saveProject(project) {
  const projects = getProjectsStore();
  const existingIdx = projects.findIndex(p => p.id === project.id);
  let updated;
  if (existingIdx >= 0) {
    updated = [...projects];
    updated[existingIdx] = project;
  } else {
    updated = [...projects, project];
  }
  saveProjectsStore(updated);
  return project;
}

export function updateProjectStatus(projectId, newStatus) {
  const projects = getProjectsStore();
  const target = projects.find(p => p.id === projectId);
  if (!target) return null;
  target.currentStatus = newStatus;
  saveProjectsStore(projects);
  return target;
}

export function addDailyLog(projectId, logEntry) {
  const projects = getProjectsStore();
  const target = projects.find(p => p.id === projectId);
  if (!target) return null;
  const newLog = {
    id: `log-${Date.now()}`,
    date: logEntry.date || new Date().toISOString().split('T')[0],
    time: logEntry.time || 'IST',
    author: logEntry.author || 'Supriyo Naskar',
    tag: logEntry.tag || 'Development',
    message: logEntry.message || ''
  };
  target.dailyLogs = [newLog, ...(target.dailyLogs || [])];
  saveProjectsStore(projects);
  return target;
}

export function updateMilestone(projectId, milestoneId, updates) {
  const projects = getProjectsStore();
  const target = projects.find(p => p.id === projectId);
  if (!target || !target.milestones) return null;
  target.milestones = target.milestones.map(m => {
    if (m.id === milestoneId) {
      return { ...m, ...updates };
    }
    return m;
  });
  saveProjectsStore(projects);
  return target;
}

export function addCompletedTask(projectId, task) {
  const projects = getProjectsStore();
  const target = projects.find(p => p.id === projectId);
  if (!target) return null;
  target.workCompleted = [
    {
      date: task.date || new Date().toISOString().split('T')[0],
      title: task.title,
      detail: task.detail
    },
    ...(target.workCompleted || [])
  ];
  saveProjectsStore(projects);
  return target;
}

export function addInProgressTask(projectId, task) {
  const projects = getProjectsStore();
  const target = projects.find(p => p.id === projectId);
  if (!target) return null;
  target.inProgress = [
    {
      title: task.title,
      detail: task.detail,
      engineer: task.engineer || 'Supriyo Naskar'
    },
    ...(target.inProgress || [])
  ];
  saveProjectsStore(projects);
  return target;
}

export function addUpcomingTask(projectId, task) {
  const projects = getProjectsStore();
  const target = projects.find(p => p.id === projectId);
  if (!target) return null;
  target.upcomingTasks = [
    ...(target.upcomingTasks || []),
    {
      title: task.title,
      targetDate: task.targetDate || 'TBD'
    }
  ];
  saveProjectsStore(projects);
  return target;
}

export function createNewProject(data) {
  const projects = getProjectsStore();
  const newId = `proj-${Date.now()}`;
  const newProject = {
    id: newId,
    isDemo: false,
    clientCode: data.clientCode.trim().toUpperCase(),
    clientName: data.clientName.trim(),
    clientEmail: data.clientEmail ? data.clientEmail.trim() : '',
    projectTitle: data.projectTitle.trim(),
    projectType: data.projectType.trim() || 'Custom Business Software',
    assignedLead: data.assignedLead || 'Supriyo Naskar',
    currentStatus: data.currentStatus || 'Planning',
    startDate: data.startDate || new Date().toISOString().split('T')[0],
    targetDelivery: data.targetDelivery || 'To Be Confirmed',
    stagingUrl: data.stagingUrl ? data.stagingUrl.trim() : '',
    techStack: data.techStack || ['React', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
    milestones: [
      {
        id: 'm1',
        number: '01',
        percentage: '40%',
        title: 'Advance Milestone & Architecture Kickoff',
        description: 'Requirements finalization, signed agreement, database schema design, and core project setup.',
        status: 'in_progress',
        date: data.startDate || new Date().toISOString().split('T')[0],
        note: 'Advance payment & architecture kickoff.'
      },
      {
        id: 'm2',
        number: '02',
        percentage: '40%',
        title: 'Completion & Staging Submission',
        description: 'Feature development, integrations, and live staging review build submission.',
        status: 'pending',
        date: data.targetDelivery || 'Mid-Sprint',
        note: 'Staging demo review and client walkthrough.'
      },
      {
        id: 'm3',
        number: '03',
        percentage: '20%',
        title: 'Deployment & Full Handover',
        description: 'Live server setup, domain linking, deployment verification, and full source code handover.',
        status: 'pending',
        date: data.targetDelivery || 'Final Handover',
        note: 'Payable after production deployment is completed.'
      }
    ],
    workCompleted: [],
    inProgress: [
      {
        title: 'Initial Architecture & Environment Setup',
        detail: 'Configuring repository, database entities, and baseline application structure.',
        engineer: 'Supriyo Naskar'
      }
    ],
    upcomingTasks: [
      { title: 'Core Feature Modules Sprint', targetDate: 'Sprint 1' },
      { title: 'Staging Environment Preview Deployment', targetDate: 'Sprint 2' },
      { title: 'Production Deployment & DNS Linking', targetDate: data.targetDelivery || 'Final' }
    ],
    dailyLogs: [
      {
        id: `log-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        time: 'IST',
        author: 'Supriyo Naskar',
        tag: 'Kickoff',
        message: 'Project created in client portal. Architecture initialization in progress.'
      }
    ],
    documents: [
      {
        name: 'Project Agreement & Specifications',
        type: 'Agreement',
        status: 'Pending Client Acceptance',
        date: new Date().toISOString().split('T')[0]
      }
    ]
  };

  const updated = [newProject, ...projects];
  saveProjectsStore(updated);
  return newProject;
}

export function resetStoreToDemo() {
  if (typeof window === 'undefined') return [INITIAL_DEMO_PROJECT];
  localStorage.setItem(STORAGE_KEY, JSON.stringify([INITIAL_DEMO_PROJECT]));
  return [INITIAL_DEMO_PROJECT];
}

