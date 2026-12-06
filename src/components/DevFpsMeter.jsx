import React, { useState, useEffect, useRef } from 'react';

/**
 * DevFpsMeter - Real-time FPS & Performance Monitor for Mobile Device Testing
 * 
 * ZERO overhead when ?fps=1 is absent (returns null, runs no timers/listeners).
 * When ?fps=1 is present:
 * - Floating top-left overlay (semi-transparent dark glass)
 * - Live FPS (smoothed) & worst frame time in last 1 second
 * - Active section name in view
 * - One-tap "Copy Summary" button copying per-section avg FPS & worst frame
 */
export default function DevFpsMeter() {
  const [isEnabled, setIsEnabled] = useState(false);
  const [fps, setFps] = useState(60);
  const [worstMs, setWorstMs] = useState(16.6);
  const [activeSection, setActiveSection] = useState('hero');
  const [copied, setCopied] = useState(false);

  const sectionMetricsRef = useRef({});
  const rafIdRef = useRef(null);
  const activeSecRef = useRef('hero');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('fps') === '1') {
      setIsEnabled(true);
    }
  }, []);

  useEffect(() => {
    if (!isEnabled) return;

    let frameCount = 0;
    let lastSecondTime = performance.now();
    let lastFrameTime = performance.now();
    let currentWorst = 0;

    const sectionsList = [
      { name: 'hero', sel: '.ovs-hero' },
      { name: 'About', sel: '#about' },
      { name: 'Core Areas', sel: '#craft' },
      { name: 'End-to-End', sel: '#services' },
      { name: 'Our Work', sel: '#work' },
      { name: 'Privacy', sel: '#privacy' },
      { name: 'Process', sel: '#process' },
      { name: 'Project Confirmation', sel: '#project-confirmation' },
      { name: 'Vertex', sel: '#progress' },
      { name: 'quote', sel: '#quotes' },
      { name: 'Pricing', sel: '#pricing' },
      { name: 'Payment', sel: '#payment-structure' },
      { name: 'Support', sel: '#support' },
      { name: 'Critical Incidents', sel: '#emergency' },
      { name: 'FAQ', sel: '#faq' },
      { name: 'Contact', sel: '#contact' },
      { name: 'tree CTA', sel: '[data-fin="true"]:has(.ovs-fin)' },
      { name: 'footer', sel: '.ovs-foot' }
    ];

    const getActiveSection = () => {
      const vh = window.innerHeight;
      for (let i = sectionsList.length - 1; i >= 0; i--) {
        const s = sectionsList[i];
        let el = document.querySelector(s.sel);
        if (!el && s.sel === '#craft') {
          el = document.querySelector('.flagship-books-container') || document.querySelector('#craft');
        }
        if (el) {
          const r = el.getBoundingClientRect();
          if (r.top <= vh * 0.65 && r.bottom >= 80) {
            return s.name;
          }
        }
      }
      return 'hero';
    };

    const loop = (now) => {
      const delta = now - lastFrameTime;
      lastFrameTime = now;
      frameCount++;

      if (delta > currentWorst) {
        currentWorst = delta;
      }

      // Record against active section
      const curSec = activeSecRef.current;
      if (!sectionMetricsRef.current[curSec]) {
        sectionMetricsRef.current[curSec] = { frames: 0, totalDelta: 0, worstDelta: 0 };
      }
      const m = sectionMetricsRef.current[curSec];
      m.frames++;
      m.totalDelta += delta;
      if (delta > m.worstDelta) m.worstDelta = delta;

      // Update display once per second
      if (now - lastSecondTime >= 1000) {
        const measuredFps = Math.round((frameCount * 1000) / (now - lastSecondTime));
        const detectedSec = getActiveSection();
        activeSecRef.current = detectedSec;

        setFps(measuredFps);
        setWorstMs(currentWorst);
        setActiveSection(detectedSec);

        frameCount = 0;
        lastSecondTime = now;
        currentWorst = 0;
      }

      rafIdRef.current = requestAnimationFrame(loop);
    };

    rafIdRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [isEnabled]);

  if (!isEnabled) return null;

  const handleCopySummary = () => {
    const data = sectionMetricsRef.current;
    let text = "SECTION PERF SUMMARY (?fps=1)\n";
    text += "--------------------------------------------------------\n";
    text += "Section | Frames | Avg FPS | Worst Frame (ms)\n";
    text += "--------------------------------------------------------\n";
    Object.keys(data).forEach(sec => {
      const item = data[sec];
      const avgMs = item.frames > 0 ? (item.totalDelta / item.frames) : 0;
      const avgFps = avgMs > 0 ? Math.round(1000 / avgMs) : 0;
      text += `${sec.padEnd(20)} | ${String(item.frames).padEnd(6)} | ${String(avgFps).padEnd(7)} | ${item.worstDelta.toFixed(1)}ms\n`;
    });
    text += "--------------------------------------------------------\n";

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      console.log(text);
      alert(text);
    }
  };

  const isLaggy = fps < 45 || worstMs > 33.3;

  return (
    <div
      style={{
        position: 'fixed',
        top: '10px',
        left: '10px',
        zIndex: 999999,
        background: 'rgba(10, 16, 28, 0.88)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        color: isLaggy ? '#f87171' : '#38bdf8',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        fontSize: '11px',
        padding: '6px 10px',
        borderRadius: '8px',
        border: `1.5px solid ${isLaggy ? 'rgba(239, 68, 68, 0.5)' : 'rgba(56, 189, 248, 0.4)'}`,
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.65)',
        pointerEvents: 'auto',
        maxWidth: '220px',
        lineHeight: 1.4,
        userSelect: 'none'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontWeight: 700, fontSize: '13px' }}>{fps} FPS</span>
        <span style={{ color: worstMs > 33.3 ? '#f87171' : '#cbd5e1', fontSize: '10.5px' }}>
          worst: {worstMs.toFixed(1)}ms
        </span>
      </div>
      <div style={{ color: '#94a3b8', fontSize: '10px', marginTop: '3px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        Sec: <strong style={{ color: '#ffffff' }}>{activeSection}</strong>
      </div>
      <button
        onClick={handleCopySummary}
        style={{
          marginTop: '6px',
          width: '100%',
          background: 'rgba(56, 189, 248, 0.15)',
          border: '1px solid rgba(56, 189, 248, 0.4)',
          color: '#ffffff',
          borderRadius: '4px',
          padding: '3px 6px',
          fontSize: '9.5px',
          cursor: 'pointer',
          fontWeight: 600
        }}
      >
        {copied ? 'Copied to Clipboard!' : 'Copy Perf Summary'}
      </button>
    </div>
  );
}

