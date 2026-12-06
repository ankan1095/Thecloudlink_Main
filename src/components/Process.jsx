import React, { useEffect, useRef, useMemo } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROCESS_STEPS } from '../data/companyData';

gsap.registerPlugin(ScrollTrigger);

// Exact Mulberry32 PRNG algorithm from Overstory
function mulberry32(seed) {
  let s = (seed || 42) >>> 0;
  return () => {
    s = (s + 1831565813) >>> 0;
    let a = s;
    a = Math.imul(a ^ (a >>> 15), a | 1);
    a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
    return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
  };
}

// Exact natural autumn tree colors from original design (matching reference Image 5)
const TREE_BARK = "#4a3020";
const TREE_SUN = "#f59e0b";
const TREE_GROUND = "rgba(74, 48, 32, 0.14)";
const TREE_CANOPY_PALETTE = [
  "#e59e30", // golden amber
  "#d47a25", // warm autumn orange
  "#f1b24a", // sunlit gold
  "#9a4820", // terracotta
  "#c9702a", // warm cinnamon
  "#b8581e"  // deep autumn ochre
];

export default function Process() {
  const sectionRef = useRef(null);
  const svgRef = useRef(null);
  const stepsContainerRef = useRef(null);

  // Generate 46 canopy circles at top (exact math from Overstory)
  const canopyLeaves = useMemo(() => {
    const prng = mulberry32(446);
    return Array.from({ length: 46 }, () => {
      const angle = prng() * Math.PI * 2;
      const dist = Math.sqrt(prng());
      return {
        x: 182 + Math.cos(angle) * dist * 128,
        y: 132 + Math.sin(angle) * dist * 86,
        r: 10 + prng() * 16,
        l: prng()
      };
    });
  }, []);

  // Branch foliage clusters (exact coordinates from Overstory)
  const branchLeaves = useMemo(() => [
    [[96, 332], [262, 306]],
    [[70, 214], [292, 186], [122, 270]]
  ], []);

  useEffect(() => {
    const section = sectionRef.current;
    const svg = svgRef.current;
    const stepsContainer = stepsContainerRef.current;
    if (!section || !svg || !stepsContainer) return;

    const ctx = gsap.context(() => {
      const trunk = svg.querySelectorAll('[data-grow="0"]');
      const lowerBranches = svg.querySelectorAll('[data-grow="1"]');
      const upperBranches = svg.querySelectorAll('[data-grow="2"]');

      const seedLeaves = svg.querySelectorAll('[data-leaves="0"] > *');
      const lowerLeaves = svg.querySelectorAll('[data-leaves="1"] > *');
      const upperLeaves = svg.querySelectorAll('[data-leaves="2"] > *');
      const canopyLeavesEls = svg.querySelectorAll('[data-leaves="3"] > *');
      const sun = svg.querySelector('[data-sun]');

      // 1. Initial State: reset strokes and leaves scale to 0
      gsap.set([trunk, lowerBranches, upperBranches], {
        strokeDasharray: 1,
        strokeDashoffset: 1
      });
      gsap.set([seedLeaves, lowerLeaves, upperLeaves, canopyLeavesEls], {
        scale: 0,
        transformOrigin: '50% 50%'
      });
      if (sun) {
        gsap.set(sun, { attr: { cy: 220 } });
      }

      // 2. Progressive 4-Stage Tree Growth Timeline (linked directly to steps scrolling)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stepsContainer,
          start: 'top 75%',
          end: 'bottom 65%',
          scrub: 0.8,
          invalidateOnRefresh: true
        }
      });

      // Stage 1: Seedling Emergence (0.0 to 1.2)
      tl.to(trunk, { strokeDashoffset: 0, duration: 1.0, ease: 'none' }, 0.0);
      tl.to(seedLeaves, { scale: 1, duration: 0.6, ease: 'back.out(2)', stagger: 0.08 }, 0.5);

      // Stage 2: Sapling Growth (1.2 to 2.4)
      tl.to(lowerBranches, { strokeDashoffset: 0, duration: 0.8, ease: 'none' }, 1.2);
      tl.to(lowerLeaves, { scale: 1, duration: 0.6, ease: 'back.out(2)', stagger: 0.04 }, 1.5);
      if (sun) {
        tl.to(sun, { attr: { cy: 165 }, duration: 1.0, ease: 'none' }, 1.2);
      }

      // Stage 3: Branch Expansion (2.4 to 3.8)
      tl.to(upperBranches, { strokeDashoffset: 0, duration: 0.8, ease: 'none' }, 2.4);
      tl.to(upperLeaves, { scale: 1, duration: 0.6, ease: 'back.out(2)', stagger: 0.04 }, 2.7);
      if (sun) {
        tl.to(sun, { attr: { cy: 115 }, duration: 1.0, ease: 'none' }, 2.4);
      }

      // Stage 4: Full Canopy Crown (3.8 to 5.2) - Leaves progressively fill the tree crown!
      tl.to(canopyLeavesEls, { 
        scale: 1, 
        duration: 1.0, 
        stagger: 0.015, 
        ease: 'back.out(2)' 
      }, 3.8);
      if (sun) {
        tl.to(sun, { attr: { cy: 70 }, duration: 1.2, ease: 'none' }, 3.8);
      }

      // Highlight each step with .ovs-on when in view
      const stepEls = stepsContainer.querySelectorAll('.ovs-step');
      stepEls.forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 70%',
          end: 'bottom 30%',
          toggleClass: { targets: el, className: 'ovs-on' }
        });
      });

      // Scale Process smoothly to 0.985 as Project Confirmation StackCard slides over it (Desktop >= 1024px only)
      const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
      const processContainer = section.closest('#process') || section;
      const nextCard = processContainer.nextElementSibling;
      if (isDesktop && nextCard) {
        gsap.to(section, {
          scale: 0.985,
          y: -8,
          transformOrigin: 'top center',
          ease: 'none',
          scrollTrigger: {
            trigger: nextCard,
            start: 'top bottom',
            end: () => {
              const rootStyles = getComputedStyle(document.documentElement);
              const navH = parseFloat(rootStyles.getPropertyValue('--nav-h')) || 84;
              return `top ${navH + 24}px`;
            },
            scrub: 0.4,
            invalidateOnRefresh: true
          }
        });
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section 
      ref={sectionRef}
      className="ovs-sec ovs-process" 
      data-process="true" 
      data-sec="process" 
      aria-labelledby="ovsr0pr"
      style={{
        position: 'relative',
        zIndex: 15,
        background: 'var(--ovs-paper)',
        isolation: 'isolate',
        scrollMarginTop: 'calc(var(--nav-h) + 12px)',
        paddingTop: 'max(28px, clamp(28px, 4vw, 56px))'
      }}
    >
      <div className="ovs-wrap">
        <div>
          <h2 id="ovsr0pr" className="ovs-h2 glass-bounce" style={{ scrollMarginTop: 'calc(var(--nav-h) + 12px)' }}>
            From seed to canopy in eight weeks.
          </h2>
        </div>

        <div className="ovs-proc-grid">
          {/* Left Column: Interactive Progressive Sticky Tree */}
          <div className="ovs-tree-col">
            <div className="ovs-tree-stick">
              <svg 
                ref={svgRef}
                className="ovs-svg ovs-tree" 
                viewBox="0 0 360 540" 
                aria-hidden="true"
              >
                {/* Sun */}
                <circle 
                  data-sun="true" 
                  cx="300" 
                  cy="70" 
                  r="26" 
                  fill={TREE_SUN} 
                  opacity="0.85" 
                />

                {/* Ground ellipse */}
                <ellipse 
                  cx="180" 
                  cy="508" 
                  rx="130" 
                  ry="12" 
                  fill={TREE_GROUND} 
                />

                {/* Tree Trunk & Branches */}
                <g fill="none" stroke={TREE_BARK} strokeLinecap="round">
                  {/* Trunk: data-grow=0 */}
                  <path 
                    data-grow="0" 
                    pathLength={1} 
                    strokeWidth="9" 
                    d="M180 506 C 176 440, 188 380, 180 320 S 172 200, 182 120" 
                  />
                  {/* Lower branches: data-grow=1 */}
                  <path 
                    data-grow="1" 
                    pathLength={1} 
                    strokeWidth="4.5" 
                    d="M181 386 C 152 366, 122 354, 96 332" 
                  />
                  <path 
                    data-grow="1" 
                    pathLength={1} 
                    strokeWidth="4.5" 
                    d="M180 356 C 210 340, 238 326, 262 306" 
                  />
                  {/* Upper branches: data-grow=2 */}
                  <path 
                    data-grow="2" 
                    pathLength={1} 
                    strokeWidth="3.5" 
                    d="M178 262 C 140 244, 104 238, 70 214" 
                  />
                  <path 
                    data-grow="2" 
                    pathLength={1} 
                    strokeWidth="3.5" 
                    d="M182 232 C 220 216, 262 208, 292 186" 
                  />
                  <path 
                    data-grow="2" 
                    pathLength={1} 
                    strokeWidth="3" 
                    d="M180 300 C 160 292, 140 286, 122 270" 
                  />
                </g>

                {/* Seedling Base Leaves: data-leaves=0 */}
                <g data-leaves="0">
                  <path 
                    d="M180 470c-18-2-30-12-32-26 16 0 28 8 32 26z" 
                    fill="#9a4820" 
                  />
                  <path 
                    d="M181 462c16-6 30-4 38 8-14 6-28 4-38-8z" 
                    fill="#f1b24a" 
                  />
                </g>

                {/* Mid-branch Leaves: data-leaves=1 and data-leaves=2 */}
                {branchLeaves.map((group, l) => (
                  <g key={l} data-leaves={l + 1}>
                    {group.map(([r, x], m) => (
                      <g key={m}>
                        <circle cx={r} cy={x} r="17" fill="#9a4820" />
                        <circle cx={r + 9} cy={x - 8} r="12" fill="#f1b24a" />
                        <circle cx={r - 10} cy={x - 5} r="9" fill="#c9702a" />
                      </g>
                    ))}
                  </g>
                ))}

                {/* Full Canopy Leaves: data-leaves=3 (46 circles matching Image 5) */}
                <g data-leaves="3">
                  {canopyLeaves.map((n, l) => (
                    <circle 
                      key={l}
                      cx={n.x} 
                      cy={n.y} 
                      r={n.r} 
                      fill={TREE_CANOPY_PALETTE[l % TREE_CANOPY_PALETTE.length]} 
                      opacity={0.85 + (n.l * 0.15)} 
                    />
                  ))}
                </g>
              </svg>
            </div>
          </div>

          {/* Right Column: Progressive Steps */}
          <ol ref={stepsContainerRef} className="ovs-steps">
            {PROCESS_STEPS.map((st, i) => (
              <li key={st.step || i} className="ovs-step">
                <p className="ovs-step-k">
                  <span>0{i + 1}</span>
                  <b>{st.name || st.phase}</b>
                  <em>{st.when || st.timeline}</em>
                </p>
                <h3 className="glass-bounce">{st.title}</h3>
                <p>{st.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
