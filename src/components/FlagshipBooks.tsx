import { useState, useRef, useEffect, useCallback, type FC } from 'react';
import { useScroll, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import AnimatedHeading from './AnimatedHeading';
import { useTheme } from '../context/ThemeContext';

/* ═══════════════════════════════════════════════════════════
   FlagshipBooks — "Flagship Craft: what we do best"
   Three precision-engineered books in a fanned gallery.
   Selecting one opens into the Flagship Reader in CLOSED state.
   User manual turn (drag edge, click edge, arrow key) turns
   pages with rock-steady frame and full 3D leaf turn engine.
   ═══════════════════════════════════════════════════════════ */

export interface FlagshipBookData {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  footer: string;
  plateIndex: number;
  emblem: string;
  description: string;
  steps: Array<{ title: string; body: string }>;
  brief: string;
  preLaunch: string;
}

const FLAGSHIP_BOOKS: FlagshipBookData[] = [
  {
    id: 'websites',
    kicker: 'The Cloud Link · I',
    title: 'Websites & Web Apps',
    subtitle: 'Crafted for every screen',
    footer: 'Design · Build · Launch',
    plateIndex: 0,
    emblem: 'M12 3L2 8v8l10 5 10-5V8L12 3zM12 21V11M2 8l10 3 10-3',
    description:
      'From business websites and high-converting landing pages to e-commerce stores and custom web platforms, we build fast, mobile-friendly websites tailored to your goals and budget.',
    steps: [
      { title: 'Requirement & Goal Discovery', body: 'We understand your target audience, required features, branding and budget before starting design.' },
      { title: 'Custom UI/UX & Responsive Layouts', body: 'Modern, clean layouts crafted for mobile, tablet and desktop without rigid cookie-cutter templates.' },
      { title: 'Clean Frontend & Backend Coding', body: 'Fast, secure development using modern web technologies like React, Tailwind CSS and robust backends.' },
      { title: 'Testing, Deployment & Handover', body: 'Cross-browser testing, SEO optimization, domain/hosting setup and complete source code handover.' },
    ],
    brief:
      'Deliver an affordable, fast-loading, mobile-first website or web application with clean design, SEO readiness, and easy inquiry or e-commerce flows.',
    preLaunch:
      'Verify mobile responsiveness, form submissions, SEO meta tags, fast loading speeds, and domain/SSL deployment.',
  },
  {
    id: 'mobile',
    kicker: 'The Cloud Link · II',
    title: 'Android & iOS Apps',
    subtitle: 'Built for performance & usability',
    footer: 'Android · iOS · Flutter',
    plateIndex: 3,
    emblem: 'M7 2h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V4a2 2 0 012-2zm5 18h.01',
    description:
      'Practical, fast and reliable Android and iOS applications built to deliver a smooth user experience, offline capabilities, secure data sync and seamless deployment to Google Play Store and Apple App Store.',
    steps: [
      { title: 'User Flow & Architecture Planning', body: 'We map user journeys, screen layouts, authentication and backend data sync requirements.' },
      { title: 'Modern Mobile UI/UX Design', body: 'Clean, touch-friendly interfaces crafted with platform-specific interaction standards for Android and iOS.' },
      { title: 'High-Performance Development', body: 'Built with Flutter / modern cross-platform technologies to ensure smooth animations, fast load times and clean code.' },
      { title: 'Device Testing & Store Submission', body: 'Rigorous testing on real Android and iOS devices, followed by Google Play Store and Apple App Store publishing assistance.' },
    ],
    brief:
      'Design and engineer an affordable, user-friendly mobile application for Android and iOS with secure authentication, real-time sync and store deployment assistance.',
    preLaunch:
      'Verify touch responsiveness, offline data caching, push notifications, camera/storage permissions, and Google Play & Apple App Store guideline compliance.',
  },
  {
    id: 'crm',
    kicker: 'The Cloud Link · III',
    title: 'Custom CRM Systems',
    subtitle: 'Built around your workflow',
    footer: 'Leads · Pipelines · Automation',
    plateIndex: 4,
    emblem: 'M12 2a4 4 0 014 4c0 2-2 3-4 3s-4-1-4-3a4 4 0 014-4zM6 12a4 4 0 014 4c0 2-2 3-4 3M18 12a4 4 0 00-4 4c0 2 2 3 4 3',
    description:
      'Tailored Customer Relationship Management software and internal business tools designed around your exact sales process, customer tracking, automated notifications, role-based access and actionable business reports.',
    steps: [
      { title: 'Workflow & Pipeline Mapping', body: 'We analyze your daily sales operations, customer handoffs and reporting needs to model an intuitive system.' },
      { title: 'Database & Role-Based Security', body: 'Secure data schemas with user roles, staff permissions and row-level access control.' },
      { title: 'Interactive Dashboards & Integrations', body: 'Fast visual pipelines, customer activity history, WhatsApp/email alerts and payment tracking.' },
      { title: 'Staff Training & System Handover', body: 'Guided team onboarding, data migration from spreadsheets, deployment and full source code handover.' },
    ],
    brief:
      'Develop a practical custom CRM system with visual lead pipelines, role-based staff access, automated alerts and clear business reporting.',
    preLaunch:
      'Verify role permissions, lead capture flows, automated WhatsApp/email notifications, data backup routines, and server security.',
  },
];

export interface SpreadCopyData {
  s1: { whatWeBuild: string; bullets: string[] };
  s2: { whoItIsFor: string; whatYouGet: string[] };
  s3: { typicalTimeline: string; toolsWeUse: string[] };
  s4: { afterLaunch: string };
}

export const BOOK_SPREAD_COPY: Record<string, SpreadCopyData> = {
  websites: {
    s1: {
      whatWeBuild:
        'Business websites, e-commerce platforms, landing pages and web applications that load quickly, look great on every device and are easy to maintain.',
      bullets: [
        'Custom design tailored to your brand, no rigid templates',
        '100% responsive across phones, tablets and desktops',
        'Clean, search-friendly structure and fast performance',
      ],
    },
    s2: {
      whoItIsFor:
        'Founders, small and medium businesses, startups and enterprises across India looking for reliable, budget-friendly digital solutions.',
      whatYouGet: [
        '100% full source code ownership',
        'Working contact/lead forms delivering directly to your email or WhatsApp',
        'Domain connection, SSL setup and hosting deployment assistance',
        'Minimum 3 months post-launch bug fixing & technical support',
      ],
    },
    s3: {
      typicalTimeline:
        'Standard websites take 2 to 4 weeks. Larger web applications take 4 to 8 weeks, delivered in transparent project milestones.',
      toolsWeUse: [
        'React and Modern Web Technologies',
        'Tailwind CSS for responsive UI',
        'Node.js / Express or Firebase / Supabase backend',
        'Deployment on Hostinger, Vercel, cPanel or your preferred host',
      ],
    },
    s4: {
      afterLaunch:
        'Minimum 3 months of post-launch support is included for bug fixes and maintenance, with up to 12 months available for complex projects.',
    },
  },
  mobile: {
    s1: {
      whatWeBuild:
        'Android and iOS mobile applications built for customers, business operations or internal field teams, engineered for smooth performance and daily reliability.',
      bullets: [
        'High-performance apps for both Android and iOS from a single maintainable codebase',
        'Touch-optimized, modern interfaces that feel fast and responsive',
        'Google Play Store & Apple App Store submission and approval guidance',
      ],
    },
    s2: {
      whoItIsFor:
        'Startups, businesses, service providers and enterprises across India looking to launch an app without the high cost of separate native teams.',
      whatYouGet: [
        '100% full source code ownership',
        'Secure user authentication and backend database integration (Firebase, Supabase or REST API)',
        'Direct test APK / TestFlight builds to test on your own devices during development',
        'Google Play Console & Apple App Store submission assistance',
      ],
    },
    s3: {
      typicalTimeline:
        'Standard mobile applications take 6 to 10 weeks, delivered in regular milestone updates with testable builds.',
      toolsWeUse: [
        'Flutter and Dart',
        'Firebase / Supabase / Node.js backend',
        'Android Studio and Xcode',
        'Google Play Console and Apple App Store Connect',
      ],
    },
    s4: {
      afterLaunch:
        'Minimum 3 months of post-launch maintenance and bug-fixing support included, with up to 12 months available for complex or enterprise projects.',
    },
  },
  crm: {
    s1: {
      whatWeBuild:
        'Custom CRM software and internal business dashboards that bring leads, customer histories, sales pipelines and follow-ups into one unified, easy-to-use platform.',
      bullets: [
        'Structured lead capture, stage tracking and automated reminders',
        'Multi-user access with customizable role and manager permissions',
        'Clear, actionable sales reports and revenue tracking dashboards',
      ],
    },
    s2: {
      whoItIsFor:
        'Growing businesses, sales teams and agencies across India that have outgrown manual spreadsheets and need a dedicated tool without costly recurring per-user SaaS licenses.',
      whatYouGet: [
        '100% full source code ownership with zero recurring per-user software fees',
        'Migration assistance to import existing contacts and data from Excel or Google Sheets',
        'Staff onboarding training session and detailed admin handover guide',
        'Minimum 3 months of post-launch maintenance, bug fixing and technical support',
      ],
    },
    s3: {
      typicalTimeline:
        'Standard CRM systems take 6 to 10 weeks, delivered in transparent milestone releases so your team can test each module early.',
      toolsWeUse: [
        'React and TypeScript',
        'Node.js / Express backend',
        'PostgreSQL / Supabase or Firebase',
        'Secure JWT authentication and automated backups',
      ],
    },
    s4: {
      afterLaunch:
        'Minimum 3 months of post-launch technical support and maintenance included with every project, with up to 12 months available for complex enterprise CRM deployments.',
    },
  },
};

/* ─── Corner Ornaments: Night Mode Classic Line ─── */
const CornerOrnament: FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} width="20" height="20" fill="none" stroke="var(--book-accent-cyan)" strokeWidth="1.2">
    <path d="M2 2C2 12 12 22 22 22" />
    <path d="M2 6C6 6 18 18 18 22" opacity="0.5" />
  </svg>
);

/* ─── Corner Ornaments: Day Mode Smooth Liquid Waves (Ref Image) ─── */
const DayWaveTopRight: FC<{ isMobile?: boolean }> = ({ isMobile }) => (
  <svg
    viewBox="0 0 140 140"
    className={`absolute top-0 right-0 ${isMobile ? 'w-16 h-16' : 'w-28 h-28'} pointer-events-none rounded-tr-xl overflow-hidden z-0`}
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="waveGradTR" x1="100%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="var(--blue)" stopOpacity="0.75" />
        <stop offset="45%" stopColor="var(--book-wave-stop1)" stopOpacity="0.55" />
        <stop offset="100%" stopColor="var(--book-wave-stop2)" stopOpacity="0.2" />
      </linearGradient>
    </defs>
    <path
      d="M140 0 L140 95 C115 88 92 68 70 52 C48 36 22 38 0 20 L0 0 Z"
      fill="url(#waveGradTR)"
    />
  </svg>
);

const DayWaveBottomLeft: FC<{ isMobile?: boolean }> = ({ isMobile }) => (
  <svg
    viewBox="0 0 140 140"
    className={`absolute bottom-0 left-0 ${isMobile ? 'w-16 h-16' : 'w-28 h-28'} pointer-events-none rounded-bl-xl overflow-hidden z-0`}
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="waveGradBL" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="var(--cyan)" stopOpacity="0.7" />
        <stop offset="50%" stopColor="var(--blue)" stopOpacity="0.45" />
        <stop offset="100%" stopColor="var(--book-wave-stop2)" stopOpacity="0.15" />
      </linearGradient>
    </defs>
    <path
      d="M0 140 L0 42 C28 48 52 72 75 88 C98 102 122 96 140 115 L140 140 Z"
      fill="url(#waveGradBL)"
    />
  </svg>
);

const DayWaveBottomRight: FC<{ isMobile?: boolean }> = ({ isMobile }) => (
  <svg
    viewBox="0 0 100 100"
    className={`absolute bottom-0 right-0 ${isMobile ? 'w-12 h-12' : 'w-20 h-20'} pointer-events-none rounded-br-xl overflow-hidden z-0`}
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="waveGradBR" x1="100%" y1="100%" x2="0%" y2="0%">
        <stop offset="0%" stopColor="var(--book-wave-stop1)" stopOpacity="0.5" />
        <stop offset="100%" stopColor="var(--book-wave-stop2)" stopOpacity="0.1" />
      </linearGradient>
    </defs>
    <path
      d="M100 100 L100 55 C85 62 68 75 52 85 C38 92 20 95 0 100 Z"
      fill="url(#waveGradBR)"
    />
  </svg>
);

/* ─── Day Mode Three Pillar Footer with SVG Icons (Ref Image 1) ─── */
const DayCoverFooter: FC<{ bookIndex: number; isMobile?: boolean }> = ({ bookIndex, isMobile }) => {
  const iconSize = isMobile ? 10 : 13;
  const paddingClass = isMobile ? "pt-1 gap-0.5" : "pt-2.5 gap-1";
  const textClass = isMobile ? "text-[7.5px]" : "text-[9px]";

  if (bookIndex === 0) {
    return (
      <div className={`grid grid-cols-3 ${paddingClass} border-t border-[var(--line)] text-center relative z-10`}>
        <div className="flex flex-col items-center gap-0.5">
          <svg viewBox="0 0 24 24" width={iconSize} height={iconSize} fill="none" stroke="var(--blue-text)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
          <span className={`${textClass} uppercase tracking-wider text-[var(--ink)] font-sans font-medium`}>Design</span>
        </div>
        <div className="flex flex-col items-center gap-0.5 border-x border-[var(--line)]">
          <svg viewBox="0 0 24 24" width={iconSize} height={iconSize} fill="none" stroke="var(--blue-text)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
          </svg>
          <span className={`${textClass} uppercase tracking-wider text-[var(--ink)] font-sans font-medium`}>Build</span>
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <svg viewBox="0 0 24 24" width={iconSize} height={iconSize} fill="none" stroke="var(--blue-text)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
          <span className={`${textClass} uppercase tracking-wider text-[var(--ink)] font-sans font-medium`}>Launch</span>
        </div>
      </div>
    );
  }
  if (bookIndex === 1) {
    return (
      <div className={`grid grid-cols-3 ${paddingClass} border-t border-[var(--line)] text-center relative z-10`}>
        <div className="flex flex-col items-center gap-0.5">
          <svg viewBox="0 0 24 24" width={iconSize} height={iconSize} fill="var(--blue-text)">
            <path d="M14.314 0L2.3 12 6 15.7 21.686 0h-7.372zm.006 11.088L7.697 17.712 14.32 24h7.38l-6.623-6.288 6.623-6.624h-7.38z" />
          </svg>
          <span className={`${textClass} uppercase tracking-wider text-[var(--ink)] font-sans font-medium`}>Flutter</span>
        </div>
        <div className="flex flex-col items-center gap-0.5 border-x border-[var(--line)]">
          <svg viewBox="0 0 24 24" width={iconSize} height={iconSize} fill="#3DDC84">
            <path d="M17.523 15.3414c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.551 0 .9993.4482.9993.9993.0001.5511-.4483.9997-.9993.9997m-11.046 0c-.5511 0-.9993-.4486-.9993-.9997s.4482-.9993.9993-.9993c.5511 0 .9993.4482.9993.9993 0 .5511-.4482.9997-.9993.9997m11.4045-6.02l1.996-3.4572a.416.416 0 0 0-.1522-.5676.416.416 0 0 0-.5676.1522l-2.0223 3.503C15.5902 8.2439 13.8533 7.8508 12 7.8508s-3.5902.3931-5.1354 1.101L4.8423 5.4488a.416.416 0 0 0-.5676-.1522.416.416 0 0 0-.1522.5676l1.996 3.4572C2.6889 11.1867.3432 14.6589 0 18.761h24c-.3432-4.1021-2.6889-7.5743-6.1185-9.4396" />
          </svg>
          <span className={`${textClass} uppercase tracking-wider text-[var(--ink)] font-sans font-medium`}>Android</span>
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <svg viewBox="0 0 24 24" width={iconSize} height={iconSize} fill="var(--ink)">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.89c.66-.82 1.11-1.96.99-3.1-.96.04-2.11.64-2.8 1.44-.6.69-1.13 1.83-1 2.96 1.07.08 2.16-.54 2.81-1.3" />
          </svg>
          <span className={`${textClass} uppercase tracking-wider text-[var(--ink)] font-sans font-medium`}>iOS</span>
        </div>
      </div>
    );
  }
  return (
    <div className={`grid grid-cols-3 ${paddingClass} border-t border-[var(--line)] text-center relative z-10`}>
      <div className="flex flex-col items-center gap-0.5">
        <svg viewBox="0 0 24 24" width={iconSize} height={iconSize} fill="none" stroke="var(--blue-text)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
        <span className={`${textClass} uppercase tracking-wider text-[var(--ink)] font-sans font-medium`}>Leads</span>
      </div>
      <div className="flex flex-col items-center gap-0.5 border-x border-[var(--line)]">
        <svg viewBox="0 0 24 24" width={iconSize} height={iconSize} fill="none" stroke="var(--blue-text)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="3" width="6" height="4" rx="1" />
          <rect x="4" y="17" width="6" height="4" rx="1" />
          <rect x="14" y="17" width="6" height="4" rx="1" />
          <path d="M12 7v5m-5 5v-2a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v2" />
        </svg>
        <span className={`${textClass} uppercase tracking-wider text-[var(--ink)] font-sans font-medium`}>Pipeline</span>
      </div>
      <div className="flex flex-col items-center gap-0.5">
        <svg viewBox="0 0 24 24" width={iconSize} height={iconSize} fill="none" stroke="var(--blue-text)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
          <polyline points="17 6 23 6 23 12" />
        </svg>
        <span className={`${textClass} uppercase tracking-wider text-[var(--ink)] font-sans font-medium`}>Growth</span>
      </div>
    </div>
  );
};

/* ─── Day Mode High-Fidelity 3D Vector Emblems (Ref Image 1) ─── */
const DayBookCoverEmblem: FC<{ bookIndex: number; isMobile?: boolean }> = ({ bookIndex, isMobile }) => {
  const size = isMobile ? 54 : 96;
  return (
    <div className={`relative ${isMobile ? 'w-14 h-14 my-0.5' : 'w-24 h-24 my-1'} flex items-center justify-center select-none pointer-events-none`}>
      <svg viewBox="0 0 64 64" width={size} height={size} fill="none" className="overflow-visible">
        <defs>
          <linearGradient id={`emblemOrbitGrad-${bookIndex}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22B8FD" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#22B8FD" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id={`cardGradWeb-${bookIndex}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0B72E8" />
            <stop offset="100%" stopColor="#168BFF" />
          </linearGradient>
          <linearGradient id={`phoneGrad-${bookIndex}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0B72E8" />
            <stop offset="100%" stopColor="#168BFF" />
          </linearGradient>
          <linearGradient id={`avatarGrad-${bookIndex}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0B72E8" />
            <stop offset="100%" stopColor="#7B48FB" />
          </linearGradient>
        </defs>

        {/* Dynamic 3D Orbital Ring */}
        <ellipse
          cx="32"
          cy="34"
          rx="27"
          ry="10"
          stroke={`url(#emblemOrbitGrad-${bookIndex})`}
          strokeWidth="1.8"
          strokeDasharray="4 2"
          transform="rotate(-15 32 34)"
          className="animate-[spin_24s_linear_infinite]"
        />

        {/* Orbiting Satellite Spheres */}
        <circle cx="8" cy="28" r="2.2" fill="#22B8FD" />
        <circle cx="56" cy="38" r="2" fill="#8B5CF6" />
        <circle cx="48" cy="18" r="1.5" fill="#5ACAFD" />

        {/* Book I: Websites (Glossy Browser Window with WWW and 3D Cursor) */}
        {bookIndex === 0 && (
          <g>
            <rect
              x="14"
              y="16"
              width="36"
              height="28"
              rx="5"
              fill={`url(#cardGradWeb-${bookIndex})`}
              stroke="#FFFFFF"
              strokeWidth="1.2"
              style={{ filter: 'drop-shadow(0 6px 12px rgba(11,114,232,0.35))' }}
            />
            <rect x="14" y="16" width="36" height="8" rx="5" fill="#095FC2" />
            <circle cx="19" cy="20" r="1.2" fill="#FF5F56" />
            <circle cx="23" cy="20" r="1.2" fill="#FFBD2E" />
            <circle cx="27" cy="20" r="1.2" fill="#27C93F" />
            <text
              x="32"
              y="36"
              fill="#FFFFFF"
              fontSize="9"
              fontWeight="800"
              fontFamily="var(--font)"
              textAnchor="middle"
              letterSpacing="0.06em"
            >
              WWW
            </text>
            <g style={{ transform: 'translate(40px, 32px)', filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.25))' }}>
              <path
                d="M0 0 L12 9 L7.5 9.5 L10 15 L7.5 16 L5 10.5 L1 13 Z"
                fill="#22B8FD"
                stroke="#FFFFFF"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </g>
          </g>
        )}

        {/* Book II: Mobile Apps (Glossy Smartphone with 6 App Icons) */}
        {bookIndex === 1 && (
          <g>
            <rect
              x="21"
              y="12"
              width="22"
              height="38"
              rx="6"
              fill={`url(#phoneGrad-${bookIndex})`}
              stroke="#FFFFFF"
              strokeWidth="1.2"
              style={{ filter: 'drop-shadow(0 8px 16px rgba(11,114,232,0.35))' }}
            />
            <rect x="28" y="14.5" width="8" height="1.5" rx="0.75" fill="rgba(255,255,255,0.7)" />
            <rect x="25" y="19" width="5" height="5" rx="1.5" fill="#FF9500" />
            <rect x="34" y="19" width="5" height="5" rx="1.5" fill="#8B5CF6" />
            <rect x="25" y="27" width="5" height="5" rx="1.5" fill="#FBBF24" />
            <rect x="34" y="27" width="5" height="5" rx="1.5" fill="#38BDF8" />
            <rect x="25" y="35" width="5" height="5" rx="1.5" fill="#EC4899" />
            <rect x="34" y="35" width="5" height="5" rx="1.5" fill="#06B6D4" />
            <line x1="28" y1="46.5" x2="36" y2="46.5" stroke="rgba(255,255,255,0.7)" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        )}

        {/* Book III: CRM Software (Team Avatars & Analytics Gear) */}
        {bookIndex === 2 && (
          <g>
            <g style={{ transform: 'translate(44px, 14px)' }} className="animate-[spin_12s_linear_infinite]">
              <circle cx="0" cy="0" r="4.5" fill="#22B8FD" stroke="#FFFFFF" strokeWidth="0.8" />
              <path d="M-1 -6 h2 v2 h-2 z M-1 4 h2 v2 h-2 z M-6 -1 h2 v2 h-2 z M4 -1 h2 v2 h-2 z" fill="#22B8FD" />
              <circle cx="0" cy="0" r="1.8" fill="#FFFFFF" />
            </g>
            <circle cx="21" cy="27" r="4.5" fill={`url(#avatarGrad-${bookIndex})`} opacity="0.9" />
            <path d="M14 41 C14 34 17 33 21 33 C25 33 28 34 28 41 Z" fill={`url(#avatarGrad-${bookIndex})`} opacity="0.9" />
            <circle cx="43" cy="27" r="4.5" fill={`url(#avatarGrad-${bookIndex})`} opacity="0.9" />
            <path d="M36 41 C36 34 39 33 43 33 C47 33 50 34 50 41 Z" fill={`url(#avatarGrad-${bookIndex})`} opacity="0.9" />
            <circle
              cx="32"
              cy="23"
              r="6"
              fill={`url(#avatarGrad-${bookIndex})`}
              stroke="#FFFFFF"
              strokeWidth="1.2"
              style={{ filter: 'drop-shadow(0 4px 8px rgba(11,114,232,0.3))' }}
            />
            <path
              d="M23 43 C23 35 27 34 32 34 C37 34 41 35 41 43 Z"
              fill={`url(#avatarGrad-${bookIndex})`}
              stroke="#FFFFFF"
              strokeWidth="1.2"
            />
          </g>
        )}
      </svg>
    </div>
  );
};

/* ─── Animated SVG Cover Emblems with Semantic CSS Tokens ─── */
const BookCoverEmblem: FC<{ bookIndex: number; isLight?: boolean; isMobile?: boolean }> = ({ bookIndex, isLight, isMobile }) => {
  if (isLight) {
    return <DayBookCoverEmblem bookIndex={bookIndex} isMobile={isMobile} />;
  }
  const mainStroke = isLight ? 'var(--book-accent-blue)' : 'var(--book-accent-cyan)';
  const mainFill = isLight ? 'var(--book-pill-bg)' : 'var(--book-page-bg)';
  const ring1 = isLight ? 'var(--book-accent-blue)' : 'var(--book-accent-cyan)';
  const ring2 = isLight ? 'var(--book-accent-cyan)' : 'var(--book-wave-stop2)';
  const needleNorth = isLight ? 'var(--book-pill-text)' : 'var(--book-accent-cyan)';
  const needleSouth = isLight ? 'var(--violet)' : 'var(--book-wave-stop2)';
  const orbitDot1 = isLight ? 'var(--book-accent-cyan)' : 'var(--book-accent-cyan)';
  const orbitDot2 = isLight ? 'var(--violet)' : 'var(--book-wave-stop2)';

  return (
    <div className="relative w-20 h-20 flex items-center justify-center select-none pointer-events-none">
      <svg viewBox="0 0 44 44" width="76" height="76" fill="none" className="overflow-visible">
        {/* Shared Signature Ring */}
        <circle
          cx="22"
          cy="22"
          r="20"
          stroke={ring1}
          strokeWidth="1.2"
          strokeDasharray="2 3"
          className="animate-[spin_40s_linear_infinite]"
          opacity={isLight ? '0.75' : '0.8'}
        />
        <circle
          cx="22"
          cy="22"
          r="17"
          stroke={ring2}
          strokeWidth="0.8"
          strokeDasharray="1 5"
          opacity={isLight ? '0.65' : '0.6'}
        />

        {/* Softly swinging needle */}
        <g
          style={{
            transformOrigin: '22px 22px',
            animation: 'fl-needle-swing 4s ease-in-out infinite alternate',
          }}
        >
          <line x1="22" y1="6" x2="22" y2="38" stroke={mainStroke} strokeWidth="1" strokeLinecap="round" opacity="0.4" />
          <polygon points="22,7 23.8,22 22,20 20.2,22" fill={needleNorth} opacity="0.85" />
          <polygon points="22,37 23.8,22 22,24 20.2,22" fill={needleSouth} opacity="0.65" />
          <circle cx="22" cy="22" r="2" fill={mainStroke} />
          <circle cx="22" cy="22" r="0.8" fill={mainFill} />
        </g>

        {/* Book I (Websites): Wireframe browser, dash lines, gliding cursor */}
        {bookIndex === 0 && (
          <g>
            <circle cx="11" cy="11" r="1.4" fill={orbitDot1} className="animate-ping" style={{ animationDuration: '3s' }} />
            <circle cx="33" cy="11" r="1.4" fill={orbitDot1} className="animate-ping" style={{ animationDuration: '3s', animationDelay: '0.8s' }} />
            <circle cx="33" cy="31" r="1.4" fill={orbitDot1} className="animate-ping" style={{ animationDuration: '3s', animationDelay: '1.6s' }} />
            <circle cx="11" cy="31" r="1.4" fill={orbitDot1} className="animate-ping" style={{ animationDuration: '3s', animationDelay: '2.4s' }} />

            <rect
              x="11"
              y="11"
              width="22"
              height="20"
              rx="2.5"
              stroke={mainStroke}
              strokeWidth="1.3"
              fill={mainFill}
              fillOpacity={isLight ? '0.9' : '0.8'}
            />
            <line x1="11" y1="16.5" x2="33" y2="16.5" stroke={mainStroke} strokeWidth="1" />
            <circle cx="13.5" cy="13.8" r="0.8" fill={orbitDot1} />
            <circle cx="16" cy="13.8" r="0.8" fill={orbitDot1} />
            <circle cx="18.5" cy="13.8" r="0.8" fill={orbitDot1} />

            <line
              x1="14"
              y1="21"
              x2="25"
              y2="21"
              stroke={mainStroke}
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeDasharray="14"
              style={{ animation: 'fl-dash-draw 3.5s ease-in-out infinite alternate' }}
            />
            <line
              x1="14"
              y1="25"
              x2="30"
              y2="25"
              stroke={needleSouth}
              strokeWidth="1"
              strokeLinecap="round"
              strokeDasharray="16"
              style={{ animation: 'fl-dash-draw 4.2s ease-in-out infinite alternate' }}
            />
            <line
              x1="14"
              y1="28"
              x2="22"
              y2="28"
              stroke={needleSouth}
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeDasharray="10"
              style={{ animation: 'fl-dash-draw 3s ease-in-out infinite alternate' }}
            />

            <g style={{ animation: 'fl-cursor-glide 5s ease-in-out infinite' }}>
              <path d="M24 23 L28 29 L26 29.8 L27.5 32.5 L26 33.2 L24.5 30.5 L22.5 32 Z" fill={orbitDot1} stroke={isLight ? 'var(--book-page-stack-core)' : 'var(--book-page-bg)'} strokeWidth="0.8" />
            </g>
          </g>
        )}

        {/* Book II (Mobile Apps): Handheld phone, orbiting rings, pulsing glow */}
        {bookIndex === 1 && (
          <g>
            <rect
              x="14"
              y="8"
              width="16"
              height="28"
              rx="4"
              fill={isLight ? 'var(--book-accent-blue)' : 'var(--book-wave-stop2)'}
              opacity={isLight ? '0.18' : '0.3'}
              style={{ animation: 'fl-glow-pulse 3s ease-in-out infinite alternate' }}
            />

            <circle
              cx="22"
              cy="22"
              r="13"
              stroke={ring2}
              strokeWidth="1.1"
              strokeDasharray="4 4"
              className="animate-[spin_18s_linear_infinite]"
              opacity={isLight ? '0.8' : '0.7'}
            />
            <circle
              cx="22"
              cy="22"
              r="9.5"
              stroke={ring1}
              strokeWidth="1"
              strokeDasharray="3 3"
              className="animate-[spin_14s_linear_infinite_reverse]"
              opacity={isLight ? '0.75' : '0.65'}
            />

            <g className="animate-[spin_8s_linear_infinite]" style={{ transformOrigin: '22px 22px' }}>
              <circle cx="22" cy="9" r="1.2" fill={orbitDot1} />
              <circle cx="22" cy="35" r="1.2" fill={orbitDot2} />
            </g>

            <rect
              x="15"
              y="9"
              width="14"
              height="26"
              rx="3"
              stroke={mainStroke}
              strokeWidth="1.4"
              fill={mainFill}
              fillOpacity={isLight ? '0.9' : '0.8'}
            />
            <line x1="19" y1="11.5" x2="25" y2="11.5" stroke={mainStroke} strokeWidth="1" strokeLinecap="round" />
            <circle cx="22" cy="31.8" r="1.1" fill={orbitDot1} />
            <circle cx="22" cy="20" r="3" stroke={needleSouth} strokeWidth="0.9" strokeDasharray="2 2" />
          </g>
        )}

        {/* Book III (CRM Software): Linked nodes, radar sweep */}
        {bookIndex === 2 && (
          <g>
            <g className="animate-[spin_6s_linear_infinite]" style={{ transformOrigin: '22px 22px' }}>
              <path
                d="M22 22 L35 15 A 16 16 0 0 1 38 22 Z"
                fill="url(#radar-grad-dynamic)"
                opacity={isLight ? '0.45' : '0.35'}
              />
              <line x1="22" y1="22" x2="38" y2="22" stroke={needleSouth} strokeWidth="1.2" />
            </g>
            <defs>
              <linearGradient id="radar-grad-dynamic" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={needleSouth} stopOpacity="0" />
                <stop offset="100%" stopColor={orbitDot1} stopOpacity="0.5" />
              </linearGradient>
            </defs>

            <g>
              <circle cx="22" cy="12" r="3" stroke={mainStroke} strokeWidth="1.3" fill={mainFill} />
              <circle cx="22" cy="12" r="5" stroke={mainStroke} strokeWidth="0.8" opacity="0.6" className="animate-ping" style={{ animationDuration: '2.4s', animationDelay: '0s' }} />

              <circle cx="13" cy="28" r="2.6" stroke={needleSouth} strokeWidth="1.3" fill={mainFill} />
              <circle cx="13" cy="28" r="4.5" stroke={needleSouth} strokeWidth="0.8" opacity="0.6" className="animate-ping" style={{ animationDuration: '2.4s', animationDelay: '0.8s' }} />

              <circle cx="31" cy="28" r="2.6" stroke={needleSouth} strokeWidth="1.3" fill={mainFill} />
              <circle cx="31" cy="28" r="4.5" stroke={needleSouth} strokeWidth="0.8" opacity="0.6" className="animate-ping" style={{ animationDuration: '2.4s', animationDelay: '1.6s' }} />

              <line x1="19.5" y1="14.5" x2="15" y2="25.5" stroke={mainStroke} strokeWidth="1.1" strokeDasharray="2 2" />
              <line x1="24.5" y1="14.5" x2="29" y2="25.5" stroke={mainStroke} strokeWidth="1.1" strokeDasharray="2 2" />
              <line x1="16" y1="28" x2="28" y2="28" stroke={needleSouth} strokeWidth="1.1" />
              <circle cx="22" cy="22" r="1.8" fill={orbitDot1} />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
};

interface TurnState {
  dir: 'next' | 'prev';
  from: number;
  to: number;
  t: number;
}

interface FlagshipBooksProps {
  onViewPlate?: (plateIndex: number) => void;
}

export const FlagshipBooks: FC<FlagshipBooksProps> = ({ onViewPlate }) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  // Query parameters parsing
  const initialParams = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search.replace(/,/g, '&'))
    : null;

  const [selectedIdx, setSelectedIdx] = useState<number | null>(() => {
    if (initialParams?.get('open') === 'true' || initialParams?.get('open_instant') === 'true') {
      const b = initialParams.get('book');
      if (b === 'mobile') return 1;
      if (b === 'crm') return 2;
      return 0;
    }
    return null;
  });

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [spreadIndex, setSpreadIndex] = useState(() => {
    const p = initialParams?.get('fl_spread');
    return p ? parseInt(p, 10) : 0;
  });

  const [turn, setTurn] = useState<TurnState | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [savedBooks, setSavedBooks] = useState<Record<string, boolean>>({});
  const [zoomLevel, setZoomLevel] = useState(100);

  // Responsive mobile/tablet modes
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 768 : false));
  const [isTablet, setIsTablet] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 768 && window.innerWidth < 1024 : false));
  const [mobilePage, setMobilePage] = useState(0);

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      setIsMobile(w < 768);
      setIsTablet(w >= 768 && w < 1024);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // STRICT REQUIREMENT: Book is ALWAYS CLOSED when selected. Opens only upon explicit user gesture!
  const [coverOpen, setCoverOpen] = useState(false);
  const [coverAngle, setCoverAngle] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const bookStageRef = useRef<HTMLDivElement>(null);
  const toastTimeoutRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const dragRef = useRef<{
    startX: number;
    width: number;
    dir: 'next' | 'prev';
    from: number;
    to: number;
    moved: number;
    type: 'spread' | 'cover-open' | 'cover-close';
  } | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const isTurningRef = useRef(false);
  const [mobileTurning, setMobileTurning] = useState<{ dir: 'next' | 'prev'; from: number; to: number; t: number } | null>(null);
  const mobileAnimFrameRef = useRef<number | null>(null);

  const prefersReduced = useReducedMotion();
  const [fanVal, setFanVal] = useState(1);

  const { scrollYProgress: fanScrollRaw } = useScroll({
    target: stageRef,
    offset: ['start 0.94', 'start 0.40'],
  });
  const fanSpring = useSpring(fanScrollRaw, { stiffness: 130, damping: 26, restDelta: 0.001 });

  const { scrollYProgress: fullScrollRaw } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });
  useEffect(() => {
    if (prefersReduced || isMobile) {
      setFanVal(1);
      return;
    }
    const unsub1 = fanSpring.on('change', (v) => {
      if (selectedIdx === null) setFanVal(v);
    });
    return () => {
      unsub1();
    };
  }, [fanSpring, selectedIdx, prefersReduced, isMobile]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimeoutRef.current !== null) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = window.setTimeout(() => setToastMessage(null), 2800);
  }, []);

  const [isDetailPanelVisible, setIsDetailPanelVisible] = useState(false);

  // When a book is selected, open reader and detail panel
  useEffect(() => {
    if (selectedIdx !== null) {
      setIsDetailPanelVisible(true);
    } else {
      setIsDetailPanelVisible(false);
      setCoverOpen(false);
      setCoverAngle(0);
      setSpreadIndex(0);
      setMobilePage(0);
      setTurn(null);
      setMobileTurning(null);
      isTurningRef.current = false;
    }
  }, [selectedIdx]);

  /* ─── 3D Cover & Leaf Turn Animation Engine (Zero Delay, Responsive 480-520ms) ─── */
  const animateCoverTurn = useCallback((dir: 'open' | 'close', onComplete?: () => void) => {
    if (isTurningRef.current) return;
    isTurningRef.current = true;

    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    const startTime = performance.now();
    const duration = 520;
    const startAngle = dir === 'open' ? 0 : -180;
    const targetAngle = dir === 'open' ? -180 : 0;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Fast responsive start with smooth natural settling
      const eased = 1 - Math.pow(1 - progress, 3);
      const angle = startAngle + (targetAngle - startAngle) * eased;
      setCoverAngle(angle);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        setCoverAngle(targetAngle);
        setCoverOpen(dir === 'open');
        animFrameRef.current = null;
        isTurningRef.current = false;
        onComplete?.();
      }
    };
    animFrameRef.current = requestAnimationFrame(step);
  }, []);

  const animateTurn = useCallback((dir: 'next' | 'prev', from: number, to: number, duration = 480) => {
    if (isTurningRef.current) return;
    isTurningRef.current = true;

    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    const startTime = performance.now();

    setTurn({ dir, from, to, t: 0.04 });

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Immediate response curve, no dead zone
      const eased = Math.max(0.04, 1 - Math.pow(1 - progress, 2.8));

      setTurn({ dir, from, to, t: eased });

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        setSpreadIndex(to);
        setTurn(null);
        animFrameRef.current = null;
        isTurningRef.current = false;
      }
    };

    animFrameRef.current = requestAnimationFrame(step);
  }, []);

  const animateMobileTurn = useCallback((dir: 'next' | 'prev', from: number, to: number, duration = 420, onComplete?: () => void) => {
    if (isTurningRef.current) return;
    isTurningRef.current = true;

    if (mobileAnimFrameRef.current !== null) {
      cancelAnimationFrame(mobileAnimFrameRef.current);
      mobileAnimFrameRef.current = null;
    }
    const startTime = performance.now();

    setMobileTurning({ dir, from, to, t: 0.04 });

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = Math.max(0.04, 1 - Math.pow(1 - progress, 2.8));

      setMobileTurning({ dir, from, to, t: eased });

      if (progress < 1) {
        mobileAnimFrameRef.current = requestAnimationFrame(step);
      } else {
        setMobilePage(to);
        setMobileTurning(null);
        mobileAnimFrameRef.current = null;
        isTurningRef.current = false;
        onComplete?.();
      }
    };

    mobileAnimFrameRef.current = requestAnimationFrame(step);
  }, []);

  const goNextMobile = useCallback(() => {
    if (isTurningRef.current) return;
    if (mobilePage < 8) {
      animateMobileTurn('next', mobilePage, mobilePage + 1);
    }
  }, [mobilePage, animateMobileTurn]);

  const goPrevMobile = useCallback(() => {
    if (isTurningRef.current) return;
    if (mobilePage > 0) {
      animateMobileTurn('prev', mobilePage, mobilePage - 1);
    }
  }, [mobilePage, animateMobileTurn]);

  const goNext = useCallback(() => {
    if (isMobile) {
      goNextMobile();
      return;
    }
    if (isTurningRef.current || turn !== null) return;
    if (!coverOpen) {
      animateCoverTurn('open');
    } else if (spreadIndex < 3) {
      animateTurn('next', spreadIndex, spreadIndex + 1);
    }
  }, [isMobile, coverOpen, spreadIndex, turn, animateCoverTurn, animateTurn, goNextMobile]);

  const goPrev = useCallback(() => {
    if (isMobile) {
      goPrevMobile();
      return;
    }
    if (isTurningRef.current || turn !== null) return;
    if (spreadIndex > 0) {
      animateTurn('prev', spreadIndex, spreadIndex - 1);
    } else if (coverOpen) {
      animateCoverTurn('close');
    }
  }, [isMobile, spreadIndex, coverOpen, turn, animateCoverTurn, animateTurn, goPrevMobile]);

  const handleClose = useCallback(() => {
    if (isTurningRef.current) return;
    if (isMobile) {
      if (mobilePage > 0) {
        animateMobileTurn('prev', mobilePage, 0, 360, () => {
          setIsDetailPanelVisible(false);
          setSelectedIdx(null);
          setMobilePage(0);
          setMobileTurning(null);
        });
      } else {
        setIsDetailPanelVisible(false);
        setSelectedIdx(null);
        setMobilePage(0);
        setMobileTurning(null);
      }
      return;
    }

    if (coverOpen || coverAngle < -5) {
      // Return to first spread before closing so cover swings closed naturally
      setSpreadIndex(0);
      // Smoothly animate cover closing from left to right (-180deg to 0deg)
      animateCoverTurn('close', () => {
        setIsDetailPanelVisible(false);
        setCoverOpen(false);
        setCoverAngle(0);
        setSelectedIdx(null);
        setSpreadIndex(0);
        setMobilePage(0);
        setTurn(null);
        setMobileTurning(null);
      });
    } else {
      setIsDetailPanelVisible(false);
      setCoverOpen(false);
      setCoverAngle(0);
      setSelectedIdx(null);
      setSpreadIndex(0);
      setMobilePage(0);
      setTurn(null);
      setMobileTurning(null);
    }
  }, [isMobile, mobilePage, coverOpen, coverAngle, animateCoverTurn, animateMobileTurn]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (selectedIdx === null) return;
      if (e.key === 'Escape') {
        handleClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedIdx, goNext, goPrev, handleClose]);

  // Pointer gesture handling: direct 1:1 rotation tracking
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (turn !== null || e.button !== 0) return;
    const stage = bookStageRef.current;
    if (!stage) return;

    const rect = stage.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const isRightHalf = clickX > rect.width * 0.5;
    const isRightEdge = clickX > rect.width * 0.80;

    if (!coverOpen) {
      dragRef.current = {
        type: 'cover-open',
        startX: e.clientX,
        width: rect.width,
        dir: 'next',
        from: -1,
        to: 0,
        moved: 0,
      };
    } else {
      if (isRightHalf) {
        if (spreadIndex >= 3) return;
        dragRef.current = {
          type: 'spread',
          startX: e.clientX,
          width: rect.width,
          dir: 'next',
          from: spreadIndex,
          to: spreadIndex + 1,
          moved: 0,
        };
      } else {
        if (spreadIndex === 0) {
          dragRef.current = {
            type: 'cover-close',
            startX: e.clientX,
            width: rect.width,
            dir: 'prev',
            from: 0,
            to: -1,
            moved: 0,
          };
        } else {
          dragRef.current = {
            type: 'spread',
            startX: e.clientX,
            width: rect.width,
            dir: 'prev',
            from: spreadIndex,
            to: spreadIndex - 1,
            moved: 0,
          };
        }
      }
    }

    try {
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;

    const dx = e.clientX - drag.startX;
    drag.moved = Math.max(drag.moved, Math.abs(dx));
    const targetDist = drag.width * 0.45;

    if (drag.type === 'cover-open') {
      const rawT = Math.max(0, Math.min(1, -dx / targetDist));
      setCoverAngle(-180 * rawT);
      return;
    }

    if (drag.type === 'cover-close') {
      const rawT = Math.max(0, Math.min(1, dx / targetDist));
      setCoverAngle(-180 + 180 * rawT);
      return;
    }

    const rawT = (drag.dir === 'next' ? -dx : dx) / targetDist;
    const clampedT = Math.max(0, Math.min(1, rawT));

    setTurn({
      dir: drag.dir,
      from: drag.from,
      to: drag.to,
      t: clampedT,
    });
  };

  const handlePointerUp = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;

    // Edge click (movement under 8px): clean page flip
    if (drag.moved < 8) {
      if (drag.type === 'cover-open') {
        animateCoverTurn('open');
      } else if (drag.type === 'cover-close') {
        animateCoverTurn('close');
      } else {
        animateTurn(drag.dir, drag.from, drag.to);
      }
      return;
    }

    // Cover drag release
    if (drag.type === 'cover-open') {
      const progress = -coverAngle / 180;
      if (progress >= 0.35) {
        animateCoverTurn('open');
      } else {
        animateCoverTurn('close');
      }
      return;
    }
    if (drag.type === 'cover-close') {
      const progress = (180 + coverAngle) / 180;
      if (progress >= 0.35) {
        animateCoverTurn('close');
      } else {
        animateCoverTurn('open');
      }
      return;
    }

    // Leaf drag release
    const currentT = turn?.t || 0;
    if (currentT >= 0.35) {
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
      const startT = currentT;
      const startTime = performance.now();
      const duration = Math.max(250, (1 - startT) * 600);

      const finishStep = (now: number) => {
        const elapsed = now - startTime;
        const p = Math.min(1, elapsed / duration);
        const ease = p * p * (3 - 2 * p);
        const t = startT + (1 - startT) * ease;
        setTurn((prev) => (prev ? { ...prev, t } : null));

        if (p < 1) {
          animFrameRef.current = requestAnimationFrame(finishStep);
        } else {
          setSpreadIndex(drag.to);
          setTurn(null);
          animFrameRef.current = null;
        }
      };
      animFrameRef.current = requestAnimationFrame(finishStep);
    } else {
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
      const startT = currentT;
      const startTime = performance.now();
      const duration = Math.max(200, startT * 500);

      const revertStep = (now: number) => {
        const elapsed = now - startTime;
        const p = Math.min(1, elapsed / duration);
        const ease = p * p * (3 - 2 * p);
        const t = startT * (1 - ease);
        setTurn((prev) => (prev ? { ...prev, t } : null));

        if (p < 1) {
          animFrameRef.current = requestAnimationFrame(revertStep);
        } else {
          setTurn(null);
          animFrameRef.current = null;
        }
      };
      animFrameRef.current = requestAnimationFrame(revertStep);
    }
  };

  /* ─── Mobile Touch Handlers (Fluid Swipe Navigation) ─── */
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        goNextMobile();
      } else {
        goPrevMobile();
      }
    }
  };

  const activeBook = selectedIdx !== null ? FLAGSHIP_BOOKS[selectedIdx] : null;

  const handleSelect = (idx: number) => {
    if (selectedIdx === idx) {
      handleClose();
    } else {
      setSelectedIdx(idx);
      setCoverOpen(false);
      setCoverAngle(0);
      setSpreadIndex(0);
      setMobilePage(0);
      setTurn(null);
      setMobileTurning(null);
      isTurningRef.current = false;
      // Opens into reader in CLOSED state — User explicitly opens the book
    }
  };

  const handleViewPlate = (plateIdx: number) => {
    handleClose();
    onViewPlate?.(plateIdx);
    setTimeout(() => {
      const hero = document.getElementById('sketchbook');
      if (hero) hero.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 350);
  };

  const scrollToContact = () => {
    handleClose();
    setTimeout(() => {
      const el = document.getElementById('contact');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 350);
  };

  const toggleSave = (bookId: string) => {
    const next = !savedBooks[bookId];
    setSavedBooks((prev) => ({ ...prev, [bookId]: next }));
    showToast(next ? 'Saved to project reading list.' : 'Removed from project list.');
  };

  const adjustZoom = (delta: number) => {
    setZoomLevel((prev) => Math.max(70, Math.min(130, prev + delta)));
  };

  /* ─── Render Mobile Page Content by Index (0-8) ─── */
  const renderMobilePageContent = (pageIdx: number) => {
    if (!activeBook) return null;
    switch (pageIdx) {
      case 0: return renderCoverContent(activeBook, selectedIdx);
      case 1: return renderInsideCover(activeBook);
      case 2: return renderSpreadHalf(activeBook, 0, 'right');
      case 3: return renderSpreadHalf(activeBook, 1, 'left');
      case 4: return renderSpreadHalf(activeBook, 1, 'right');
      case 5: return renderSpreadHalf(activeBook, 2, 'left');
      case 6: return renderSpreadHalf(activeBook, 2, 'right');
      case 7: return renderSpreadHalf(activeBook, 3, 'left');
      case 8: return renderSpreadHalf(activeBook, 3, 'right');
      default: return null;
    }
  };

  /* ─── Render Inside Cover: S2b Approved Clean Page-Sheet ─── */
  const renderInsideCover = (book: FlagshipBookData) => {
    return (
      <div className="p-6 md:p-8 flex flex-col justify-between h-full border-r border-[var(--book-page-border)] bg-[var(--book-page-bg)] select-none font-sans">
        <div className="my-auto flex flex-col items-center text-center">
          <svg viewBox="0 0 40 40" className="w-14 h-14 mb-3" fill="none">
            <circle
              cx="20"
              cy="20"
              r="18"
              fill="none"
              stroke="var(--book-accent-cyan)"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <text
              x="20"
              y="24"
              textAnchor="middle"
              fill="var(--book-pill-text)"
              fontSize="12"
              fontFamily="Newsreader, Georgia, serif"
              letterSpacing="1"
              fontWeight="bold"
            >
              CL
            </text>
          </svg>
          <span className="text-xs uppercase tracking-[0.24em] font-mono font-bold text-[var(--book-pill-text)] mt-1.5">
            {book.kicker}
          </span>
          <span className="text-xs text-[var(--book-ink-soft)] font-sans mt-1">
            Official Technical Folio
          </span>
        </div>
        <div className="text-[10px] text-[var(--book-accent-tag)] font-mono border-t border-[var(--book-page-border)] pt-3 w-full text-left font-semibold">
          Spread 01 / 04
        </div>
      </div>
    );
  };

  /* ─── Render Page Content: Verbatim APPENDIX Spreads 1-4 ─── */
  const renderSpreadHalf = (book: FlagshipBookData, spread: number, side: 'left' | 'right') => {
    const copy = BOOK_SPREAD_COPY[book.id] || BOOK_SPREAD_COPY.websites;

    const pageBg = 'bg-[var(--book-page-bg)]';
    const borderCol = 'border-[var(--book-page-border)]';
    const titleCol = 'text-[var(--book-ink)]';
    const bodyCol = 'text-[var(--book-ink-soft)]';
    const accentCol = 'text-[var(--book-pill-text)]';
    const tagCol = 'text-[var(--book-accent-tag)]';

    // Spread 0 (Spread 01 / 04): Inside Cover on LEFT, What We Build on RIGHT
    if (spread === 0) {
      if (side === 'left') {
        return renderInsideCover(book);
      } else {
        return (
          <div className={`p-6 md:p-8 flex flex-col justify-between h-full ${pageBg} select-none font-sans`}>
            <div>
              <span className={`text-xs uppercase tracking-wider ${accentCol} font-bold mb-2.5 block font-sans`}>
                What We Build
              </span>
              <p className={`text-sm sm:text-[15px] ${titleCol} font-normal leading-relaxed mb-5`}>
                {copy.s1.whatWeBuild}
              </p>
              <div className={`space-y-3 text-xs sm:text-[13.5px] ${bodyCol} leading-relaxed`}>
                {copy.s1.bullets.map((b, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="w-2 h-2 rounded-full bg-[var(--book-accent-cyan)] shadow-[0_0_8px_var(--book-accent-cyan)] shrink-0 mt-1" />
                    <span className="font-medium text-[var(--book-ink)]">{b}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className={`text-[10px] ${tagCol} font-mono text-right border-t ${borderCol} pt-3 font-semibold`}>
              Spread 01 / 04
            </div>
          </div>
        );
      }
    }

    // Spread 1 (Spread 02 / 04): Who it is for on LEFT, What you get on RIGHT
    if (spread === 1) {
      if (side === 'left') {
        return (
          <div className={`p-6 md:p-8 flex flex-col justify-between h-full border-r ${borderCol} ${pageBg} select-none font-sans`}>
            <div>
              <span className={`text-xs uppercase tracking-wider ${accentCol} font-bold mb-2.5 block font-sans`}>
                Who It Is For
              </span>
              <p className={`text-sm sm:text-[15px] ${titleCol} font-normal leading-relaxed`}>
                {copy.s2.whoItIsFor}
              </p>
            </div>
            <div className={`text-[10px] ${tagCol} font-mono border-t ${borderCol} pt-3 font-semibold`}>
              Spread 02 / 04
            </div>
          </div>
        );
      } else {
        return (
          <div className={`p-6 md:p-8 flex flex-col justify-between h-full ${pageBg} select-none font-sans`}>
            <div>
              <span className={`text-xs uppercase tracking-wider ${accentCol} font-bold mb-2.5 block font-sans`}>
                What You Get
              </span>
              <div className={`space-y-3 text-xs sm:text-[13.5px] ${bodyCol} leading-relaxed`}>
                {copy.s2.whatYouGet.map((b, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="w-2 h-2 rounded-full bg-[var(--book-accent-cyan)] shadow-[0_0_8px_var(--book-accent-cyan)] shrink-0 mt-1" />
                    <span className="font-medium text-[var(--book-ink)]">{b}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className={`text-[10px] ${tagCol} font-mono text-right border-t ${borderCol} pt-3 font-semibold`}>
              Spread 02 / 04
            </div>
          </div>
        );
      }
    }

    // Spread 2 (Spread 03 / 04): Typical timeline on LEFT, Tools we use on RIGHT
    if (spread === 2) {
      if (side === 'left') {
        return (
          <div className={`p-6 md:p-8 flex flex-col justify-between h-full border-r ${borderCol} ${pageBg} select-none font-sans`}>
            <div>
              <span className={`text-xs uppercase tracking-wider ${accentCol} font-bold mb-2.5 block font-sans`}>
                Typical Timeline
              </span>
              <p className={`text-sm sm:text-[15px] ${titleCol} font-normal leading-relaxed`}>
                {copy.s3.typicalTimeline}
              </p>
            </div>
            <div className={`text-[10px] ${tagCol} font-mono border-t ${borderCol} pt-3 font-semibold`}>
              Spread 03 / 04
            </div>
          </div>
        );
      } else {
        return (
          <div className={`p-6 md:p-8 flex flex-col justify-between h-full ${pageBg} select-none font-sans`}>
            <div>
              <span className={`text-xs uppercase tracking-wider ${accentCol} font-bold mb-2.5 block font-sans`}>
                Tools We Use
              </span>
              <div className={`space-y-3 text-xs sm:text-[13.5px] ${bodyCol} leading-relaxed`}>
                {copy.s3.toolsWeUse.map((t, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="w-2 h-2 rounded-full bg-[var(--book-accent-cyan)] shadow-[0_0_8px_var(--book-accent-cyan)] shrink-0 mt-1" />
                    <span className="font-medium text-[var(--book-ink)]">{t}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className={`text-[10px] ${tagCol} font-mono text-right border-t ${borderCol} pt-3 font-semibold`}>
              Spread 03 / 04
            </div>
          </div>
        );
      }
    }

    // Spread 3 (Spread 04 / 04): After launch on LEFT, Studio Seal on RIGHT
    if (side === 'left') {
      return (
        <div className={`p-6 md:p-8 flex flex-col justify-between h-full border-r ${borderCol} ${pageBg} select-none font-sans`}>
          <div>
            <span className={`text-xs uppercase tracking-wider ${accentCol} font-bold mb-2.5 block font-sans`}>
              After Launch
            </span>
            <p className={`text-sm sm:text-[15px] ${titleCol} font-normal leading-relaxed`}>
              {copy.s4.afterLaunch}
            </p>
          </div>
          <div className={`text-[10px] ${tagCol} font-mono border-t ${borderCol} pt-3 font-semibold`}>
            Spread 04 / 04
          </div>
        </div>
      );
    } else {
      return (
        <div className={`p-6 md:p-8 flex flex-col justify-between h-full ${pageBg} text-center select-none font-sans`}>
          <div className="my-auto flex flex-col items-center">
            <svg viewBox="0 0 40 40" className="w-14 h-14 mb-3" fill="none">
              <circle
                cx="20"
                cy="20"
                r="18"
                fill="none"
                stroke="var(--book-accent-cyan)"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <text
                x="20"
                y="24"
                textAnchor="middle"
                fill="var(--book-pill-text)"
                fontSize="12"
                fontFamily="Newsreader, Georgia, serif"
                letterSpacing="1"
                fontWeight="bold"
              >
                CL
              </text>
            </svg>
            <h4
              className={`text-2xl sm:text-3xl ${titleCol} font-bold tracking-tight mb-1.5`}
              style={{ fontFamily: 'var(--display)' }}
            >
              Cloud Link
            </h4>
            <p className={`text-xs uppercase tracking-[0.2em] ${accentCol} font-mono font-bold`}>
              {book.footer}
            </p>
          </div>
          <div className={`text-[10px] ${tagCol} font-mono text-right border-t ${borderCol} pt-3 font-semibold`}>
            Spread 04 / 04
          </div>
        </div>
      );
    }
  };

  /* ─── Render Front Cover Content (Reused on Gallery & Reader Cover) ─── */
  const renderCoverContent = (book: FlagshipBookData, idx: number) => {
    return (
      <div className={`relative w-full h-full flex flex-col justify-between ${isMobile ? 'p-3.5' : 'p-6'} overflow-hidden`}>
        {/* Corner Decorations */}
        {isLight ? (
          <>
            <DayWaveTopRight isMobile={isMobile} />
            <DayWaveBottomLeft isMobile={isMobile} />
            <DayWaveBottomRight isMobile={isMobile} />
          </>
        ) : (
          <>
            <CornerOrnament className="absolute top-2 left-2 rotate-0 pointer-events-none" />
            <CornerOrnament className="absolute top-2 right-2 rotate-90 pointer-events-none" />
            <CornerOrnament className="absolute bottom-2 left-2 -rotate-90 pointer-events-none" />
            <CornerOrnament className="absolute bottom-2 right-2 rotate-180 pointer-events-none" />
          </>
        )}

        {/* Header Kicker Pill */}
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-2 relative z-10">
          {isLight ? (
            <div className="flex items-center w-full">
              <span className="text-[10px] uppercase tracking-[0.14em] font-sans font-semibold text-[var(--blue-text)] px-2.5 py-0.5 rounded-full bg-[var(--blue-soft)] shadow-xs">
                CLOUD LINK • 0{idx + 1}
              </span>
              <div className="flex-1 h-[1.5px] bg-[var(--cyan)] opacity-70 ml-2 rounded-full" />
            </div>
          ) : (
            <>
              <span className="text-[9px] uppercase tracking-[0.24em] font-mono text-[var(--accent-cyan)] font-bold">
                {book.kicker}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-cyan)] shadow-[0_0_6px_var(--accent-cyan)]" />
            </>
          )}
        </div>

        {/* Center: Animated SVG Emblem + Title + Subtitle */}
        <div className="my-auto text-center flex flex-col items-center relative z-10">
          <BookCoverEmblem bookIndex={idx} isLight={isLight} isMobile={isMobile} />
          <h3
            className={`${
              isMobile
                ? 'text-[13.5px] sm:text-sm font-extrabold leading-tight mt-1 mb-0.5'
                : 'text-2xl sm:text-3xl tracking-tight leading-tight mt-3 mb-1 font-extrabold'
            } ${isLight ? 'font-sans text-[var(--ink)]' : 'font-normal text-[var(--text-primary)]'}`}
            style={{ fontFamily: isLight ? 'var(--font)' : 'var(--display)' }}
          >
            {book.title}
          </h3>
          <p
            className={
              isLight
                ? `${isMobile ? 'text-[9.5px] leading-tight mt-0.5' : 'text-[12px] mt-1'} font-sans font-normal text-[var(--ink-soft)] tracking-normal not-italic`
                : `${isMobile ? 'text-[9px]' : 'text-[11px]'} uppercase tracking-[0.2em] font-medium font-serif italic text-[var(--accent-cyan)]`
            }
          >
            {book.subtitle}
          </p>

          {/* Underline accent in Day Mode */}
          {isLight && (
            <div
              className={`${isMobile ? 'w-6 h-[2px] my-1' : 'w-10 h-[3px] my-2.5'} rounded-full shadow-xs`}
              style={{ background: 'var(--underline, #36A0FC)' }}
            />
          )}
        </div>

        {/* Footer Tags (Day Mode three pillar icons or Night mode text) */}
        {isLight ? (
          <DayCoverFooter bookIndex={idx} isMobile={isMobile} />
        ) : (
          <div className={`border-t border-[var(--border)] ${isMobile ? 'pt-1' : 'pt-2.5'} text-center relative z-10`}>
            <span className={`${isMobile ? 'text-[7.5px]' : 'text-[8.5px]'} uppercase tracking-[0.22em] text-[var(--text-secondary)] font-mono`}>
              {book.footer}
            </span>
          </div>
        )}

        {/* Shimmer sweep */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-r-lg">
          <div
            className="absolute inset-y-0 w-2/3 pointer-events-none will-change-transform"
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)',
              animation: 'fl-shimmer 6s ease-in-out infinite',
            }}
          />
        </div>
      </div>
    );
  };

  return (
    <section
      ref={stageRef}
      className="fl-stage relative w-full overflow-hidden select-none transition-colors duration-500"
      style={{
        background: 'transparent',
        color: 'var(--text-primary)',
        minHeight: selectedIdx !== null ? '100svh' : 'auto',
        padding: isMobile ? '0 0 76px' : '0 0 clamp(36px, 5vh, 56px)',
        transition: 'min-height 0.5s ease',
        scrollMarginTop: '100px',
      }}
      aria-label="Flagship Craft — Three things we build best"
    >
      {/* ( 02 ) What we build & grow kicker in top-left corner */}
      <div className="ovs-wrap relative z-20 mb-3 sm:mb-5 text-left">
        <p className="ovs-kicker" data-rv="true">
          <span className="ovs-kicker-n">( 02 )</span>
          <span>WHAT WE BUILD BEST</span>
        </p>
      </div>

      {/* Eyebrow + Heading */}
      <div className={`relative z-10 max-w-5xl mx-auto text-center ${isLight ? 'px-4 mb-2 sm:mb-4 md:mb-10' : 'px-6 mb-3 sm:mb-6 md:mb-12'}`}>
        <AnimatedHeading
          theme={isLight ? 'light' : 'dark'}
          eyebrow={isLight ? "FLAGSHIP CRAFT: CORE FOCUS AREAS" : "Flagship Craft: Core Focus Areas"}
          title="Three Core Areas. Countless Digital Possibilities."
          subtitle="Open any book to explore how we design, engineer and deliver practical digital solutions for your business."
          className={isLight ? "mb-0" : undefined}
          titleClassName="text-3xl sm:text-4xl md:text-5xl"
        />
      </div>

      {/* ═══ FLAGSHIP DISPLAY ROOT: Strictly ONE root container ═══ */}
      <div id="flagship-reader-root" className="relative z-20 w-full">
        {selectedIdx === null ? (
          /* GALLERY FAN VIEW: Three Books Side-by-Side */
          <div
            key="gallery"
            className="fl-gallery relative z-20 w-full max-w-[min(95vw,1440px)] mx-auto px-4 sm:px-6 flex items-center justify-center"
            style={{ perspective: '1800px', minHeight: isMobile ? '380px' : (isLight ? 'clamp(500px, 55vh, 600px)' : '440px') }}
          >
            {FLAGSHIP_BOOKS.map((book, idx) => {
              const isHovered = hoveredIdx === idx;
              const targetRotateZ = idx === 0 ? (isMobile ? -3 : isTablet ? -4.5 : -6) : idx === 2 ? (isMobile ? 3 : isTablet ? 4.5 : 6) : 0;
              const targetOffsetX = idx === 0 ? (isMobile ? -96 : isTablet ? -175 : -295) : idx === 2 ? (isMobile ? 96 : isTablet ? 175 : 295) : 0;
              const stackOffset = (idx - 1) * (isMobile ? 4 : isTablet ? 7 : 10);
              const curOffsetX = stackOffset * (1 - fanVal) + targetOffsetX * fanVal;
              const curRotateZ = targetRotateZ * fanVal;
              const scale = idx === 1 ? 1 : isMobile ? 0.94 : 0.9;
              const zIdx = idx === 1 ? 30 : idx === 0 ? 20 : 10;

              return (
                <div
                  key={book.id}
                  data-book-id={book.id}
                  onClick={() => handleSelect(idx)}
                  onPointerEnter={() => setHoveredIdx(idx)}
                  onPointerLeave={() => setHoveredIdx(null)}
                  className={`fl-book-card group absolute cursor-pointer select-none ${isLight ? 'rounded-2xl' : ''}`}
                  style={{
                    width: isMobile ? 'clamp(152px, 42vw, 185px)' : 'clamp(210px, 22vw, 305px)',
                    aspectRatio: isMobile ? '10 / 14.5' : '10 / 14',
                    transformStyle: 'preserve-3d',
                    zIndex: isHovered ? 40 : zIdx,
                    transform: `
                      translateX(${curOffsetX}px)
                      translateY(${isHovered ? -14 : 0}px)
                      rotateZ(${curRotateZ}deg)
                      scale(${isHovered ? scale * 1.05 : scale})
                    `,
                    transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), z-index 0s',
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelect(idx);
                    }
                  }}
                  aria-label={`Open ${book.title}`}
                >
                  {/* Drop shadow under book */}
                  <div
                    className="absolute inset-x-2 -bottom-7 h-14 rounded-full pointer-events-none"
                    style={{
                      background: isLight
                        ? 'radial-gradient(ellipse at center, rgba(16,27,53,0.18) 0%, rgba(16,27,53,0.05) 50%, transparent 75%)'
                        : 'radial-gradient(ellipse at center, rgba(0,229,255,0.25) 0%, rgba(5,8,22,0.85) 50%, transparent 75%)',
                      filter: 'blur(14px)',
                      opacity: isHovered ? 0.95 : 0.7,
                      transition: 'opacity 0.3s',
                    }}
                  />

                  {/* P5: Breathing Blue-Violet Halo (4 to 6s, offset phases) */}
                  <div
                    className="book-breathing-aura"
                    style={{
                      animationDelay: `${idx * 1.5}s`,
                    }}
                    aria-hidden="true"
                  />

                  {/* 3D Paper Leaves */}
                  <div
                    className="absolute inset-[2px] rounded-r-md pointer-events-none"
                    style={{
                      background: 'var(--book-page-stack-1)',
                      transform: 'translate3d(3px, 2px, -6px) rotateZ(0.8deg)',
                      boxShadow: '2px 2px 5px rgba(0,0,0,0.15)',
                    }}
                  />
                  <div
                    className="absolute inset-[2px] rounded-r-md pointer-events-none"
                    style={{
                      background: 'var(--book-page-stack-2)',
                      transform: 'translate3d(5px, 4px, -12px) rotateZ(1.6deg)',
                      boxShadow: '3px 4px 8px rgba(0,0,0,0.2)',
                    }}
                  />

                  {/* Stacked page block */}
                  <div
                    className={`absolute inset-[3px] ${isLight ? 'rounded-r-2xl rounded-l-md' : 'rounded-r-md rounded-l-sm'}`}
                    style={{
                      background: 'var(--book-page-stack-core)',
                      boxShadow: isLight
                        ? 'inset -4px 0 6px rgba(16,27,53,0.06), 3px 4px 10px rgba(16,27,53,0.08)'
                        : 'inset -4px 0 6px rgba(0,0,0,0.4), 3px 4px 10px rgba(0,0,0,0.6)',
                      transform: 'translate3d(4px, 4px, -10px)',
                    }}
                  >
                    <div
                      className="absolute right-0 top-2 bottom-2 w-3 rounded-r-sm"
                      style={{
                        background: 'var(--book-page-stripes)',
                      }}
                    />
                  </div>

                  {/* Spine with title */}
                  <div
                    className="absolute top-0 bottom-0 -left-5 w-5 origin-right overflow-hidden flex flex-col items-center justify-between py-4 select-none pointer-events-none rounded-l-[2px]"
                    style={{
                      background: 'var(--book-spine-gradient)',
                      transform: 'rotateY(-90deg)',
                      boxShadow: 'inset -2px 0 4px rgba(0,0,0,0.15)',
                    }}
                  >
                    <span className="text-[7px] uppercase tracking-widest text-[var(--accent-cyan)] font-mono opacity-90" style={{ writingMode: 'vertical-rl' }}>
                      {book.kicker}
                    </span>
                    <span className="text-[9.5px] font-medium tracking-wider text-[var(--text-primary)] uppercase" style={{ writingMode: 'vertical-rl', fontFamily: 'var(--display)' }}>
                      {book.title}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-cyan)] shadow-[0_0_6px_var(--accent-cyan)]" />
                  </div>

                  {/* Cover Face (Day Mode white glass or Night mode dark) */}
                  <div
                    className={`fl-front-cover light-sweep-effect absolute inset-0 ${isLight ? 'rounded-2xl border border-white/80' : 'rounded-md'} overflow-hidden flex flex-col justify-between`}
                    style={{
                      background: 'var(--book-cover-bg)',
                      boxShadow: 'var(--book-shadow-cover)',
                    }}
                  >
                    {renderCoverContent(book, idx)}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* FLAGSHIP READER VIEW: Rock-Steady 3D Spread + Detail Panel */
          activeBook && (
            <div
              key="reader"
              className="fl-open-state relative z-30 max-w-7xl mx-auto px-4 sm:px-6 md:px-10"
            >
              <div
                className="flex flex-col lg:flex-row items-center lg:items-start gap-8 lg:gap-12"
                style={{
                  transform: `scale(${zoomLevel / 100})`,
                  transformOrigin: 'top center',
                  transition: 'transform 0.2s ease',
                }}
              >
                {/* LEFT: Book Stage (Desktop Two-Page Spread OR Mobile 8-Page Sequence) */}
                {isMobile ? (
                  /* ─── MOBILE 8-PAGE SEQUENCE (< 640px) ─── */
                  <div className="w-full flex flex-col items-center">
                    <div
                      data-fl-root="true"
                      data-fl-frame="true"
                      className="fl-mobile-book-stage relative mx-auto select-none overflow-hidden rounded-lg"
                      style={{
                        width: 'clamp(260px, 86vw, 360px)',
                        aspectRatio: '10 / 14',
                        boxShadow: 'var(--book-shadow-cover)',
                        background: mobilePage === 0 ? 'var(--book-cover-bg)' : 'var(--book-page-bg)',
                        touchAction: 'pan-y',
                        perspective: '1200px',
                        perspectiveOrigin: '50% 50%',
                      }}
                      onTouchStart={handleTouchStart}
                      onTouchEnd={handleTouchEnd}
                      onClick={() => {
                        if (mobilePage === 0 && !isTurningRef.current) {
                          goNextMobile();
                        }
                      }}
                    >
                      {/* Hardcover trim & edge */}
                      <div className="absolute inset-0 rounded-lg pointer-events-none border border-[var(--book-page-border)]" />

                      {/* Static Base Page */}
                      <div className="absolute inset-0 overflow-hidden">
                        {renderMobilePageContent(mobileTurning ? (mobileTurning.dir === 'next' ? mobileTurning.to : mobileTurning.from) : mobilePage)}
                      </div>

                      {/* 3D Flipping Leaf during page turn on mobile */}
                      {mobileTurning !== null && (
                        <div
                          className="fl-mobile-turning-leaf absolute inset-0 z-20 pointer-events-none"
                          style={{
                            transformOrigin: 'left center',
                            transformStyle: 'preserve-3d',
                            transform: `rotateY(${mobileTurning.dir === 'next' ? -180 * mobileTurning.t : -180 * (1 - mobileTurning.t)}deg)`,
                            willChange: 'transform',
                          }}
                        >
                          {/* Front of flipping page (facing viewer at 0deg) */}
                          <div
                            className="absolute inset-0 overflow-hidden"
                            style={{
                              backfaceVisibility: 'hidden',
                              WebkitBackfaceVisibility: 'hidden',
                              background: (mobileTurning.dir === 'next' ? mobileTurning.from : mobileTurning.to) === 0 ? 'var(--book-cover-bg)' : 'var(--book-page-bg)',
                              boxShadow: 'var(--book-shadow-cover)',
                            }}
                          >
                            {renderMobilePageContent(mobileTurning.dir === 'next' ? mobileTurning.from : mobileTurning.to)}
                          </div>
                          {/* Back of flipping page (facing viewer at -180deg) */}
                          <div
                            className="absolute inset-0 overflow-hidden"
                            style={{
                              transform: 'rotateY(180deg)',
                              backfaceVisibility: 'hidden',
                              WebkitBackfaceVisibility: 'hidden',
                              background: (mobileTurning.dir === 'next' ? mobileTurning.to : mobileTurning.from) === 0 ? 'var(--book-cover-bg)' : 'var(--book-page-bg)',
                              boxShadow: 'var(--book-shadow-cover)',
                            }}
                          >
                            {renderMobilePageContent(mobileTurning.dir === 'next' ? mobileTurning.to : mobileTurning.from)}
                          </div>
                        </div>
                      )}

                      {/* Tap Zones on Mobile: full cover tap to open when closed */}
                      {mobilePage === 0 ? (
                        <div
                          className="absolute inset-0 z-40 cursor-pointer"
                          aria-label="Open book"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!isTurningRef.current) goNextMobile();
                          }}
                        />
                      ) : (
                        <>
                          <div
                            className="absolute top-0 bottom-0 left-0 w-1/3 z-40 cursor-pointer"
                            aria-label="Previous page"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!isTurningRef.current) goPrevMobile();
                            }}
                          />
                          <div
                            className="absolute top-0 bottom-0 right-0 w-1/3 z-40 cursor-pointer"
                            aria-label="Next page"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!isTurningRef.current) goNextMobile();
                            }}
                          />
                        </>
                      )}
                    </div>

                    {/* Indicators & Zoom below mobile book */}
                    <div className="flex flex-col items-center gap-2 mt-4">
                      {mobilePage > 0 && (
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1.5" role="status" aria-label={`Page ${mobilePage} of 8`}>
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((dot) => (
                              <span
                                key={dot}
                                className={`h-1.5 rounded-full transition-all duration-300 ${
                                  dot === mobilePage
                                    ? 'w-4 bg-[var(--accent-cyan)] shadow-[0_0_6px_var(--accent-cyan)]'
                                    : 'w-1.5 bg-[var(--border)] opacity-60'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-[10px] uppercase tracking-[0.18em] font-mono font-semibold text-[var(--accent-cyan)]">
                            Page 0{mobilePage} / 08
                          </span>
                        </div>
                      )}

                      {/* Zoom control (- 100% +) */}
                      <div className="flex items-center gap-3 px-3 py-1 rounded-full border border-[var(--border)] bg-[var(--surface-card)] text-xs text-[var(--text-secondary)] shadow-sm">
                        <button
                          type="button"
                          onClick={() => adjustZoom(-10)}
                          disabled={zoomLevel <= 70}
                          className="px-2 py-0.5 hover:text-[var(--text-primary)] disabled:opacity-30 cursor-pointer"
                          title="Zoom out"
                          aria-label="Zoom out"
                        >
                          −
                        </button>
                        <span className="font-mono text-[11px] font-semibold text-[var(--text-primary)] w-10 text-center">
                          {zoomLevel}%
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustZoom(10)}
                          disabled={zoomLevel >= 130}
                          className="px-2 py-0.5 hover:text-[var(--text-primary)] disabled:opacity-30 cursor-pointer"
                          title="Zoom in"
                          aria-label="Zoom in"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* ─── DESKTOP TWO-PAGE SPREAD (>= 640px) ─── */
                  <div className="w-full lg:w-[56%] flex-shrink-0 flex flex-col items-center">
                    <div
                      ref={bookStageRef}
                      data-fl-root="true"
                      data-fl-frame="true"
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onPointerCancel={handlePointerUp}
                      className="fl-open-book-spread relative w-full cursor-grab active:cursor-grabbing touch-pan-y select-none"
                      style={{
                        maxWidth: 'clamp(320px, 44vw, 560px)',
                        aspectRatio: '16 / 11',
                        perspective: '1600px',
                        perspectiveOrigin: '50% 50%',
                        transform: `scale(${zoomLevel / 100}) translateX(${-25 * (1 - Math.min(1, Math.max(0, -coverAngle / 180)))}%)`,
                        transition: isTurningRef.current ? 'none' : 'transform 0.35s ease',
                      }}
                      role="region"
                      aria-label={`${activeBook.title} book spread`}
                    >
                      {/* Hardcover Base Trim */}
                      <div
                        className="absolute rounded-xl pointer-events-none transition-all duration-300"
                        style={{
                          left: coverOpen || coverAngle < -5 ? '-8px' : 'calc(50% - 6px)',
                          right: '-8px',
                          top: '-8px',
                          bottom: '-8px',
                          background: 'var(--book-page-trim)',
                          boxShadow: 'var(--book-shadow-base)',
                        }}
                      />

                      {/* Book Interior Sheets */}
                      <div
                        className="absolute inset-0 rounded-md overflow-hidden pointer-events-none"
                        style={{
                          background: 'transparent',
                          zIndex: 10,
                        }}
                      >
                        {/* Left Page (Hidden when coverAngle = 0, revealed as cover opens) */}
                        <div
                          className="absolute top-0 bottom-0 left-0 w-1/2 overflow-hidden z-1 rounded-l-md pointer-events-auto"
                          style={{
                            background: 'var(--book-page-bg)',
                            opacity: coverAngle < -10 || coverOpen ? 1 : 0,
                            pointerEvents: coverAngle < -10 || coverOpen ? 'auto' : 'none',
                            boxShadow: isLight
                              ? 'inset 0 0 0 1px var(--book-page-border), 0 8px 24px rgba(16,27,53,0.06)'
                              : 'inset 0 0 0 1px var(--book-page-border)',
                          }}
                        >
                          {renderSpreadHalf(
                            activeBook,
                            turn && turn.dir === 'prev' ? turn.to : (turn ? turn.from : spreadIndex),
                            'left'
                          )}
                          <div
                            className="absolute top-0 bottom-0 right-0 w-8 pointer-events-none"
                            style={{
                              background: isLight
                                ? 'linear-gradient(to left, rgba(16,27,53,0.08), transparent)'
                                : 'linear-gradient(to left, rgba(5,8,22,0.65), transparent)',
                            }}
                          />
                        </div>

                        {/* Right Page */}
                        <div
                          className="absolute top-0 bottom-0 right-0 w-1/2 overflow-hidden z-1 rounded-r-md pointer-events-auto"
                          style={{
                            background: 'var(--book-page-bg)',
                            boxShadow: isLight
                              ? 'inset 0 0 0 1px var(--book-page-border), 0 8px 24px rgba(16,27,53,0.06)'
                              : 'inset 0 0 0 1px var(--book-page-border)',
                          }}
                        >
                          {renderSpreadHalf(
                            activeBook,
                            turn && turn.dir === 'next' ? turn.to : (turn ? turn.from : spreadIndex),
                            'right'
                          )}
                          <div
                            className="absolute top-0 bottom-0 left-0 w-8 pointer-events-none"
                            style={{
                              background: isLight
                                ? 'linear-gradient(to right, rgba(16,27,53,0.08), transparent)'
                                : 'linear-gradient(to right, rgba(5,8,22,0.65), transparent)',
                            }}
                          />
                        </div>

                        {/* 3D Cover Leaf: always present in 3D space (0deg closed, -180deg open on the left) */}
                        <div
                          className="fl-cover-leaf fl-closed-book-stage absolute top-0 bottom-0 w-1/2 z-15"
                          style={{
                            left: '50%',
                            transformOrigin: 'left center',
                            transformStyle: 'preserve-3d',
                            transform: `rotateY(${coverAngle}deg)`,
                            filter: `drop-shadow(${coverAngle < -90 ? 12 : -12}px 6px 20px rgba(0,0,0,0.35))`,
                            willChange: 'transform',
                            pointerEvents: !coverOpen && coverAngle > -10 ? 'auto' : 'none',
                          }}
                        >
                          {/* Front face of cover (visible at 0deg) */}
                          <div
                            className="absolute inset-0 rounded-r-md overflow-hidden"
                            style={{
                              background: 'var(--book-cover-bg)',
                              backfaceVisibility: 'hidden',
                              WebkitBackfaceVisibility: 'hidden',
                              boxShadow: 'var(--book-shadow-cover)',
                            }}
                          >
                            {renderCoverContent(activeBook, selectedIdx)}

                            {/* Click Zone for turning cover: clicking anywhere on front cover opens */}
                            <div
                              className="fl-cover-edge-zone absolute inset-0 z-40 cursor-pointer"
                              title="Click to open book"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!isTurningRef.current) animateCoverTurn('open');
                              }}
                            />
                          </div>

                          {/* Back face of cover (Inside Cover, clean page sheet with 'CL' mark, NEVER MIRRORED) */}
                          <div
                            className="absolute inset-0 rounded-l-md overflow-hidden"
                            style={{
                              background: 'var(--book-page-bg)',
                              transform: 'rotateY(180deg)',
                              backfaceVisibility: 'hidden',
                              WebkitBackfaceVisibility: 'hidden',
                              boxShadow: 'inset 0 0 0 1px var(--book-page-border)',
                            }}
                          >
                            {renderInsideCover(activeBook)}
                          </div>
                        </div>

                        {/* 3D Leaf Turn between Spreads 1-4 with realistic shadows */}
                        {coverOpen && turn !== null && (
                          <div
                            className="fl-turning-leaf absolute top-0 bottom-0 w-1/2 z-25 pointer-events-none"
                            style={{
                              left: '50%',
                              transformOrigin: 'left center',
                              transformStyle: 'preserve-3d',
                              transform: `rotateY(${turn.dir === 'next' ? -180 * turn.t : -180 * (1 - turn.t)}deg)`,
                              filter: `drop-shadow(${turn.dir === 'next' ? -10 : 10}px 6px 18px rgba(0,0,0,${Math.sin(turn.t * Math.PI) * 0.45}))`,
                              willChange: 'transform, filter',
                            }}
                          >
                            {/* Front face of leaf (facing viewer at 0deg on right) */}
                            <div
                              className="absolute inset-0 overflow-hidden"
                              style={{
                                background: 'var(--book-page-bg)',
                                backfaceVisibility: 'hidden',
                                WebkitBackfaceVisibility: 'hidden',
                                boxShadow: 'inset 0 0 0 1px var(--book-page-border)',
                              }}
                            >
                              {renderSpreadHalf(
                                activeBook,
                                turn.dir === 'next' ? turn.from : turn.to,
                                'right'
                              )}
                              <div
                                className="absolute inset-0 pointer-events-none"
                                style={{
                                  background: turn.dir === 'next'
                                    ? 'linear-gradient(to right, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.05) 60%, transparent 100%)'
                                    : 'linear-gradient(to left, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.05) 60%, transparent 100%)',
                                  opacity: Math.sin(turn.t * Math.PI) * 0.7,
                                }}
                              />
                            </div>

                            {/* Back face of leaf (facing viewer at -180deg on left) */}
                            <div
                              className="absolute inset-0 overflow-hidden"
                              style={{
                                background: 'var(--book-page-bg)',
                                transform: 'rotateY(180deg)',
                                backfaceVisibility: 'hidden',
                                WebkitBackfaceVisibility: 'hidden',
                                boxShadow: 'inset 0 0 0 1px var(--book-page-border)',
                              }}
                            >
                              {renderSpreadHalf(
                                activeBook,
                                turn.dir === 'next' ? turn.to : turn.from,
                                'left'
                              )}
                              <div
                                className="absolute inset-0 pointer-events-none"
                                style={{
                                  background: turn.dir === 'next'
                                    ? 'linear-gradient(to left, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.05) 60%, transparent 100%)'
                                    : 'linear-gradient(to right, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.05) 60%, transparent 100%)',
                                  opacity: Math.sin(turn.t * Math.PI) * 0.7,
                                }}
                              />
                            </div>
                          </div>
                        )}

                        {/* Center Spine Crease Line */}
                        <div
                          className="absolute top-0 bottom-0 left-1/2 w-[1px] -translate-x-1/2 z-30 pointer-events-none"
                          style={{ background: 'var(--book-accent-cyan)', opacity: 0.4 }}
                        />

                        {/* Edge Click Zones when book is open */}
                        {coverOpen && (
                          <>
                            <div
                              className="fl-edge-zone-left absolute top-0 bottom-0 left-0 w-1/4 z-40 cursor-pointer"
                              title={spreadIndex === 0 ? 'Close book' : 'Turn to previous page'}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!isTurningRef.current) goPrev();
                              }}
                            />
                            <div
                              className="fl-edge-zone-right absolute top-0 bottom-0 right-0 w-1/4 z-40 cursor-pointer"
                              title={spreadIndex === 3 ? 'Last page' : 'Turn to next page'}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!isTurningRef.current) goNext();
                              }}
                            />
                          </>
                        )}
                      </div>

                      {/* Spine Strip */}
                      <div
                        className="absolute top-0 bottom-0 w-[8px] rounded-l-xl pointer-events-none z-30 transition-all duration-300"
                        style={{
                          left: coverOpen || coverAngle < -5 ? '0px' : 'calc(50% - 4px)',
                          background: 'var(--book-spine-hinge)',
                          boxShadow: 'inset -2px 0 3px rgba(0,0,0,0.2)',
                        }}
                      />
                    </div>

                    {/* Indicators & Zoom under Two-Page Spread */}
                    <div className="flex flex-col items-center gap-3 mt-6">
                      {(coverOpen || coverAngle < -5) && (
                        <div className="flex items-center gap-4">
                          {/* 4 dots */}
                          <div className="flex items-center gap-2" role="status" aria-label={`Spread ${spreadIndex + 1} of 4`}>
                            {[0, 1, 2, 3].map((dot) => (
                              <span
                                key={dot}
                                className={`h-2 rounded-full transition-all duration-300 ${
                                  dot === spreadIndex
                                    ? 'w-6 bg-[var(--accent-cyan)] shadow-[0_0_8px_var(--accent-cyan)]'
                                    : 'w-2 bg-[var(--border)] opacity-60'
                                }`}
                              />
                            ))}
                          </div>

                          {/* Spread number */}
                          <span className="text-[11px] uppercase tracking-[0.18em] font-mono font-semibold text-[var(--accent-cyan)]">
                            Spread 0{spreadIndex + 1} / 04
                          </span>
                        </div>
                      )}

                      {/* Zoom control (- 100% +) */}
                      <div className="flex items-center gap-3 px-3 py-1 rounded-full liquid-glass lg-pill text-xs text-[var(--text-secondary)] shadow-sm">
                        <button
                          type="button"
                          onClick={() => adjustZoom(-10)}
                          disabled={zoomLevel <= 70}
                          className="px-2 py-0.5 hover:text-[var(--text-primary)] disabled:opacity-30 cursor-pointer"
                          title="Zoom out"
                          aria-label="Zoom out"
                        >
                          −
                        </button>
                        <span className="font-mono text-[11px] font-semibold text-[var(--text-primary)] w-10 text-center">
                          {zoomLevel}%
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustZoom(10)}
                          disabled={zoomLevel >= 130}
                          className="px-2 py-0.5 hover:text-[var(--text-primary)] disabled:opacity-30 cursor-pointer"
                          title="Zoom in"
                          aria-label="Zoom in"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* RIGHT: Detail Panel (Natural page height, all content visible) */}
                <div
                  className="w-full lg:w-[44%] min-w-0 flex flex-col pb-10 font-sans"
                  style={{
                    opacity: isDetailPanelVisible ? 1 : 0,
                    transition: 'opacity 0.35s ease',
                  }}
                >
                  {/* Close button at top right */}
                  <div className="flex justify-end mb-4">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="inline-flex items-center gap-2 px-5 py-2 rounded-full font-sans text-xs font-semibold uppercase tracking-wider cursor-pointer shadow-sm transition-all hover:scale-105 bg-white/90 text-sky-700 border border-sky-300/60 hover:bg-white hover:text-sky-600 dark:bg-slate-900/90 dark:text-sky-300 dark:border-sky-500/40 dark:hover:bg-slate-800"
                      style={{
                        backdropFilter: 'blur(16px)',
                        WebkitBackdropFilter: 'blur(16px)',
                        boxShadow: '0 4px 14px rgba(14, 165, 233, 0.15)',
                      }}
                      aria-label="Close detail view"
                    >
                      <span className="text-sm font-bold">✕</span>
                      <span>Close</span>
                    </button>
                  </div>

                  {/* Header info */}
                  <span className="text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)] font-bold">
                    {activeBook.kicker}
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mt-1.5 mb-2 font-sans">
                    {activeBook.title}
                  </h2>
                  <p className="text-sm font-medium text-[var(--accent-cyan)] mb-3 font-sans">
                    {activeBook.subtitle}
                  </p>
                  <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed font-sans font-normal">
                    {activeBook.description}
                  </p>

                  {/* How we work — 4 steps */}
                  <div className="mt-7 pt-6 border-t border-[var(--border)]">
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent-cyan)] font-bold mb-4 font-sans">
                      How we work
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {activeBook.steps.map((st, i) => (
                        <div
                          key={st.title}
                          className="p-4 rounded-2xl liquid-glass lg-r-sm flex flex-col gap-1 shadow-sm font-sans"
                        >
                          <span className="text-[11px] font-mono text-[var(--accent-cyan)] font-bold">Step 0{i + 1}</span>
                          <h4 className="text-sm font-bold text-[var(--text-primary)] font-sans">
                            {st.title}
                          </h4>
                          <p className="text-xs text-[var(--text-secondary)] leading-relaxed font-sans">
                            {st.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Sample starting brief */}
                  <div className="mt-6 pt-5 border-t border-[var(--border)]">
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent-cyan)] font-bold mb-2 font-sans">
                      Sample starting brief
                    </p>
                    <div className="p-3.5 rounded-xl liquid-glass lg-r-sm text-xs text-[var(--accent-cyan)] leading-relaxed font-sans">
                      <code>{activeBook.brief}</code>
                    </div>
                  </div>

                  {/* Before launch note */}
                  <div className="mt-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent-cyan)]/80 font-bold mb-1 font-sans">
                      Before launch
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed font-sans">
                      {activeBook.preLaunch}
                    </p>
                  </div>

                  {/* Action Rail */}
                  <div className="mt-8 pt-6 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-4 font-sans">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={scrollToContact}
                        className="px-7 py-3 rounded-full font-sans text-sm font-semibold tracking-wide text-white transition-all duration-200 cursor-pointer shadow-lg hover:scale-105 flex items-center gap-2"
                        style={{
                          background: 'linear-gradient(135deg, #0284c7 0%, #0072ff 100%)',
                          border: '1px solid rgba(255, 255, 255, 0.4)',
                          boxShadow: '0 6px 24px rgba(14, 165, 233, 0.45)',
                        }}
                      >
                        <span>Get a Quote</span>
                        <span className="text-base font-bold">→</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleViewPlate(activeBook.plateIndex)}
                        className="px-6 py-3 rounded-full font-sans text-sm font-semibold tracking-wide transition-all duration-200 cursor-pointer shadow-md hover:scale-105 flex items-center gap-2 bg-white/85 text-sky-700 border border-sky-300 hover:bg-white dark:bg-slate-900/85 dark:text-sky-300 dark:border-sky-500/50 dark:hover:bg-slate-800"
                        style={{
                          backdropFilter: 'blur(16px)',
                          WebkitBackdropFilter: 'blur(16px)',
                          boxShadow: '0 4px 16px rgba(14, 165, 233, 0.12)',
                        }}
                      >
                        <span>View Plate</span>
                        <span className="text-base font-bold">↗</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleClose}
                        className="px-6 py-3 rounded-full font-sans text-sm font-medium tracking-wide transition-all duration-200 cursor-pointer shadow-sm hover:scale-105 flex items-center gap-2 bg-slate-100/90 text-slate-700 border border-slate-300/80 hover:bg-white dark:bg-slate-800/90 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700"
                        style={{
                          backdropFilter: 'blur(16px)',
                          WebkitBackdropFilter: 'blur(16px)',
                        }}
                      >
                        <span>Back to Gallery</span>
                      </button>
                    </div>

                    {/* Bookmark Save toggle */}
                    <button
                      type="button"
                      onClick={() => toggleSave(activeBook.id)}
                      className={`p-3 rounded-full border transition-all flex items-center justify-center cursor-pointer hover:scale-105 ${
                        savedBooks[activeBook.id]
                          ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan)] text-[var(--on-cyan)]'
                          : 'border-[var(--border)] text-[var(--accent-cyan)] bg-[var(--surface-card)] hover:border-[var(--accent-cyan)]'
                      }`}
                      title="Save to reading list"
                      aria-label="Save"
                    >
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )
        )}
      </div>

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[999] px-6 py-3 rounded-full bg-[var(--accent-cyan)] text-[var(--on-cyan)] text-xs font-semibold uppercase tracking-wider shadow-2xl animate-fade-in"
          role="status"
        >
          {toastMessage}
        </div>
      )}
    </section>
  );
};

export default FlagshipBooks;
