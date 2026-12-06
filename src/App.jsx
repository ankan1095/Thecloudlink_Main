import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import MobileMenu from './components/MobileMenu';
import Hero from './components/Hero';
import Manifesto from './components/Manifesto';
import FlagshipBooksSection from './sections/FlagshipBooksSection';
import Services from './components/Services';
import TechnologySelectionPolicy from './components/TechnologySelectionPolicy';
import Work from './components/Work';
import PrivacyPolicy from './components/PrivacyPolicy';
import ProcessRing from './components/ProcessRing';
import Process from './components/Process';
import PreDevelopmentProcess from './components/PreDevelopmentProcess';
import PreDevelopmentKickoff from './components/PreDevelopmentKickoff';
import ProjectAgreementPolicy from './components/ProjectAgreementPolicy';
import DailyProgressPillars from './components/DailyProgressPillars';
import LiveProjectProgress from './components/LiveProjectProgress';
import Quotes from './components/Quotes';
import Pricing from './components/Pricing';
import PaymentStructurePolicy from './components/PaymentStructurePolicy';
import DeliveryTimelinePolicy from './components/DeliveryTimelinePolicy';
import ThirdPartyCostsPolicy from './components/ThirdPartyCostsPolicy';
import PostLaunchSupport from './components/PostLaunchSupport';
import HandoverOwnershipPolicy from './components/HandoverOwnershipPolicy';
import FutureUpgradesPolicy from './components/FutureUpgradesPolicy';
import EmergencySupportPolicy from './components/EmergencySupportPolicy';
import FAQ from './components/FAQ';
import ContactSection from './components/ContactSection';
import Finale from './components/Finale';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import { smoothScrollTo } from './utils/smoothScroll';
import StackCard from './components/StackCard';
import ClientDashboard from './components/ClientDashboard';
import ClientAuthModal from './components/ClientAuthModal';
import AdminProjectManager from './components/AdminProjectManager';
import DevFpsMeter from './components/DevFpsMeter';
import { getProjectByCode } from './data/projectsStore';

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('the_cloud_link_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDashboardProject, setActiveDashboardProject] = useState(null);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Temporary debug switch: ?stack=flat and ?fx=off-backdrop,off-hero-bg,off-tree-bg,off-carousel,off-backdrop-filter,off-clip,off-willchange,off-sticky,off-parallax
  const fxClasses = React.useMemo(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams(window.location.search);
    const classes = [];
    if (params.get('stack') === 'flat') {
      classes.push('fx-stack-flat');
    }
    const fx = (params.get('fx') || '').split(',').map(s => s.trim().toLowerCase());
    fx.filter(Boolean).forEach(f => classes.push(`fx-${f}`));
    return classes.join(' ');
  }, []);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Restore active client session on mount if available
  useEffect(() => {
    try {
      const savedCode = localStorage.getItem('tcl_active_client_code');
      if (savedCode) {
        const found = getProjectByCode(savedCode);
        if (found) {
          setActiveDashboardProject(found);
        }
      }
    } catch (err) {
      console.warn('Session retrieval skipped:', err);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('the_cloud_link_theme', isDarkMode ? 'dark' : 'light');
    document.documentElement.style.colorScheme = isDarkMode ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark', isDarkMode);
    document.documentElement.setAttribute('data-scheme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const scrollToContact = () => {
    smoothScrollTo('#contact', 80, 1.5);
  };

  const handleOpenPortal = () => {
    if (activeDashboardProject) {
      setIsDashboardOpen(true);
    } else {
      setIsAuthModalOpen(true);
    }
  };

  const handleLoginSuccess = (project) => {
    setActiveDashboardProject(project);
    setIsAuthModalOpen(false);
    setIsDashboardOpen(true);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('tcl_active_client_code');
    } catch (err) {
      console.warn('Session clearance skipped:', err);
    }
    setActiveDashboardProject(null);
    setIsDashboardOpen(false);
  };

  return (
    <div 
      className={`ovs-root ${fxClasses}`.trim()} 
      data-scheme={isDarkMode ? 'dark' : 'light'} 
      data-season="autumn" 
      data-solid=""
      style={{ '--ovs-h': '100svh', '--ovs-accent': '#0072FF', '--ovs-soft': '#f1b24a' }}
    >
      {/* Fixed Ambient Background Canvas - Remains stationary while cards slide over it */}
      <div className="ovs-fixed-backdrop" aria-hidden="true" />

      <a className="ovs-skip" href="#ovsr0main">Skip to content</a>

      {/* Sticky Navigation Header with Dynamic Measure & Scroll-Spy */}
      <Navbar 
        isDarkMode={isDarkMode} 
        setIsDarkMode={setIsDarkMode} 
        isMenuOpen={isMenuOpen} 
        setIsMenuOpen={setIsMenuOpen} 
        onOpenPortal={handleOpenPortal}
      />

      {/* Full-screen Mobile Menu Sheet */}
      <MobileMenu 
        isMenuOpen={isMenuOpen} 
        setIsMenuOpen={setIsMenuOpen} 
        onOpenPortal={handleOpenPortal}
      />

      {/* Main Page Content Landmark */}
      <main id="ovsr0main">
        {/* EXCLUSION 1: Top landing/hero section (100% untouched) */}
        <Hero onBookCall={scrollToContact} />

        {/* ========================================================
            STICKY STACK GROUP 1: Sections between Hero and Process
            ======================================================== */}
        <StackCard cardIndex={1} id="about">
          <Manifesto />
        </StackCard>

        <StackCard cardIndex={2} id="craft">
          <FlagshipBooksSection onViewPlate={scrollToContact} />
        </StackCard>

        <StackCard cardIndex={3} id="services">
          <Services />
        </StackCard>

        {/* TECHNOLOGY SELECTION POLICY: Separated into its own dedicated card with identical stack animation */}
        <StackCard cardIndex={4} id="technology-selection">
          <TechnologySelectionPolicy />
        </StackCard>

        {/* WORK SECTION: Wrapped cleanly in StackCard 5 with 100% solid background guard */}
        <StackCard cardIndex={5} id="work" className="ovs-work-card-wrapper">
          <Work onBookCall={scrollToContact} />
        </StackCard>

        <StackCard cardIndex={6} id="privacy">
          <PrivacyPolicy />
        </StackCard>

        {/* ========================================================
            EXCLUSION 2: Process section (tree pinned animation) (100% untouched)
            ======================================================== */}
        <div id="process" data-fin="true" style={{ position: 'relative', zIndex: 20, background: 'var(--ovs-paper)', isolation: 'isolate' }}>
          <ProcessRing />
          <Process />
        </div>

        {/* ========================================================
            STICKY STACK GROUP 2: Post-Process Milestone Policies
            ======================================================== */}
        <StackCard cardIndex={11} id="project-confirmation">
          <PreDevelopmentProcess />
        </StackCard>

        <StackCard cardIndex={12} id="predev-kickoff">
          <PreDevelopmentKickoff />
        </StackCard>

        <StackCard cardIndex={13} id="written-agreement">
          <ProjectAgreementPolicy />
        </StackCard>

        <StackCard cardIndex={14} id="daily-progress">
          <DailyProgressPillars />
        </StackCard>

        <StackCard cardIndex={15} id="progress">
          <LiveProjectProgress 
            onBookCall={scrollToContact} 
            onOpenDashboard={(proj) => {
              setActiveDashboardProject(proj);
              setIsDashboardOpen(true);
            }}
          />
        </StackCard>

        <StackCard cardIndex={16} id="quotes">
          <Quotes />
        </StackCard>

        <StackCard cardIndex={17} id="pricing">
          <Pricing onBookCall={scrollToContact} />
        </StackCard>

        <StackCard cardIndex={18} id="payment-structure">
          <PaymentStructurePolicy onBookCall={scrollToContact} />
        </StackCard>

        <StackCard cardIndex={19} id="delivery-timeline">
          <DeliveryTimelinePolicy onBookCall={scrollToContact} />
        </StackCard>

        <StackCard cardIndex={20} id="third-party-costs">
          <ThirdPartyCostsPolicy onBookCall={scrollToContact} />
        </StackCard>

        <StackCard cardIndex={21} id="support">
          <PostLaunchSupport onBookCall={scrollToContact} />
        </StackCard>

        <StackCard cardIndex={22} id="handover">
          <HandoverOwnershipPolicy onBookCall={scrollToContact} />
        </StackCard>

        <StackCard cardIndex={23} id="future-upgrades">
          <FutureUpgradesPolicy onBookCall={scrollToContact} />
        </StackCard>

        <StackCard cardIndex={24} id="emergency">
          <EmergencySupportPolicy />
        </StackCard>

        <StackCard cardIndex={25} id="faq">
          <FAQ onBookCall={scrollToContact} />
        </StackCard>

        <StackCard cardIndex={26} id="contact">
          <ContactSection />
        </StackCard>

        {/* ========================================================
            EXCLUSION 3: The LAST TWO sections at the bottom (100% untouched)
            ======================================================== */}
        <div data-fin="true" style={{ position: 'relative', zIndex: 100, background: 'var(--ovs-paper)', isolation: 'isolate' }}>
          <Finale onBookCall={scrollToContact} />
        </div>
      </main>

      {/* Repaired Overstory Footer */}
      <div style={{ position: 'relative', zIndex: 101, background: 'var(--ovs-paper)', isolation: 'isolate' }}>
        <Footer />
      </div>

      {/* Floating Action WhatsApp Button */}
      <WhatsAppButton />

      {/* Individual Client Dashboard Modal */}
      <ClientDashboard 
        isOpen={isDashboardOpen}
        project={activeDashboardProject}
        onClose={() => setIsDashboardOpen(false)}
        onLogout={handleLogout}
      />

      {/* Client Authentication Login Modal */}
      <ClientAuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        onOpenAdmin={() => {
          setIsAuthModalOpen(false);
          setIsAdminOpen(true);
        }}
      />

      {/* Admin Project & Transparency Manager */}
      <AdminProjectManager 
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onProjectUpdated={(proj) => {
          if (activeDashboardProject && activeDashboardProject.id === proj.id) {
            setActiveDashboardProject(proj);
          }
        }}
      />

      {/* Zero-overhead Mobile Performance HUD: only active when ?fps=1 */}
      <DevFpsMeter />
    </div>
  );
}
