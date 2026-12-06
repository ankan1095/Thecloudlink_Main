import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { COMPANY_INFO, STATS_DATA } from '../data/companyData';
import { scrubElement, scrubStagger } from '../utils/scrollReveal';

export default function Manifesto() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
      
      // 1. Original desktop Kotak Neo Page Sheet Ascent (>=1024px only)
      if (isDesktop) {
        scrubElement(el, {
          yFrom: 16,
          yTo: 0,
          opacityFrom: 1,
          opacityTo: 1,
          start: 'top 98%',
          end: 'top 65%',
          scrub: 0.8
        });
      }

      // 2. Staggered reveal for stats cards in 1:1 sync with scroll (100% opaque)
      const statsList = el.querySelector('.ovs-stats');
      if (statsList) {
        scrubStagger(statsList, '.ovs-stat', {
          yFrom: isDesktop ? 16 : 12,
          opacityFrom: 1,
          scaleFrom: isDesktop ? 0.99 : 1,
          start: 'top 90%',
          end: 'bottom 70%',
          scrub: 0.8,
          stagger: 0.08
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="ovs-sec ovs-manifesto ovs-card-sheet" data-sec="about" aria-label="About The Cloud Link">
      <div className="ovs-wrap">
        {/* Kicker */}
        <p className="ovs-kicker" data-rv="true">
          <span className="ovs-kicker-n">( 01 )</span>
          <span>WHO WE ARE · LEADERSHIP & CORE TEAM</span>
        </p>

        {/* Big Bold Headline Statement */}
        <h2 className="ovs-man" data-manifesto="true">
          <span className="block sm:inline">One Dedicated Team for Your </span>
          <span className="inline-block" style={{ background: 'linear-gradient(135deg, #00C6FF 0%, #0072FF 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: 650 }}>
            Business, Software
          </span>
          {' '}
          <span className="block sm:inline">and Digital Growth.</span>
        </h2>

        {/* Full Section: Comprehensive Website Owner & Core Engineering Team Showcase */}
        <div className="ovs-owner-full-section mt-8 mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left 7 Cols: Founder & Leadership Overview */}
            <div className="lg:col-span-7 ovs-founder-card rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm flex flex-col justify-between">
              <div>
                {/* Founder Identity Pill */}
                <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 text-xs font-bold tracking-wide uppercase mb-5">
                  <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse"></span>
                  Founder & Technical Lead
                </div>

                <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight mb-4">
                  Led by {COMPANY_INFO.contactPerson}
                </h3>

                <p className="text-base sm:text-[16.5px] leading-relaxed text-slate-900 dark:text-slate-100 mb-5 font-normal opacity-100">
                  The Cloud Link is a growing four-member engineering team founded with a straightforward goal: delivering robust, custom-built software directly to founders and businesses across India with zero agency bureaucracy, zero communication delays, and transparent pricing.
                </p>

                <p className="text-base sm:text-[16.5px] leading-relaxed text-slate-800 dark:text-slate-200 font-normal opacity-100">
                  Every software build is personally architected and guided by Supriyo Naskar—bringing practical, hands-on experience across full-stack web platforms, custom CRM systems, Android & iOS mobile applications, and high-conversion e-commerce engines.
                </p>
              </div>

              {/* Founder Direct Commitments */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-6 mt-6 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">Direct Contact</span>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">Talk Directly to Creators</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Zero Lock-In</span>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">100% Code & IP Handover</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Built To Scale</span>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">Clean Maintainable Stacks</span>
                </div>
              </div>
            </div>

            {/* Right 5 Cols: 4-Member Team Engineering Specializations */}
            <div className="lg:col-span-5 flex flex-col gap-3.5 justify-between">
              <div className="ovs-spec-card rounded-2xl p-5 shadow-xs flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 flex items-center justify-center text-blue-600 dark:text-blue-400 text-lg font-bold shrink-0">
                  ⚡
                </div>
                <div>
                  <h4 className="text-[15px] font-bold text-slate-900 dark:text-white">Full-Stack & Backend Systems</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-normal">
                    Node.js, React, Next.js, PostgreSQL/MySQL, REST APIs & robust cloud architectures.
                  </p>
                </div>
              </div>

              <div className="ovs-spec-card rounded-2xl p-5 shadow-xs flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950 flex items-center justify-center text-sky-600 dark:text-sky-400 text-lg font-bold shrink-0">
                  📱
                </div>
                <div>
                  <h4 className="text-[15px] font-bold text-slate-900 dark:text-white">Mobile Application Engineering</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-normal">
                    Flutter, Android SDK, iOS ecosystems, offline-first SQLite sync & push notifications.
                  </p>
                </div>
              </div>

              <div className="ovs-spec-card rounded-2xl p-5 shadow-xs flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-lg font-bold shrink-0">
                  💼
                </div>
                <div>
                  <h4 className="text-[15px] font-bold text-slate-900 dark:text-white">Tailored Business CRMs & Portals</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-normal">
                    Custom sales pipelines, role-based security, automated WhatsApp & email triggers.
                  </p>
                </div>
              </div>

              <div className="ovs-spec-card rounded-2xl p-5 shadow-xs flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400 text-lg font-bold shrink-0">
                  🎨
                </div>
                <div>
                  <h4 className="text-[15px] font-bold text-slate-900 dark:text-white">UI/UX & Product Design Systems</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-normal">
                    Responsive layouts, conversion-oriented user flows, accessible and fluid interactions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Metrics Grid (Spanning full width to fill spaces cleanly) */}
        <dl className="ovs-stats">
          {STATS_DATA.map((st, i) => (
            <div key={i} className="ovs-stat liquid-glass lg-r-md" data-rv="true">
              <span className="ovs-stat-rule"></span>
              <dd>
                {st.prefix}{st.value}{st.suffix}
              </dd>
              <dt>{st.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
