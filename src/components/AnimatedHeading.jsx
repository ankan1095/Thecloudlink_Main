import React from 'react';

export default function AnimatedHeading({
  eyebrow,
  title,
  subtitle,
  theme = 'light',
  className = '',
  titleClassName = ''
}) {
  const isLight = theme === 'light';

  return (
    <div className={`text-center select-none ${className}`}>
      {eyebrow && (
        <p
          className="text-xs uppercase font-mono tracking-widest mb-3 font-semibold"
          style={{
            color: isLight ? '#0284c7' : '#38bdf8',
            letterSpacing: '0.18em'
          }}
        >
          {eyebrow}
        </p>
      )}

      {title && (
        <h2
          className={`font-serif tracking-tight mb-3 font-normal ${titleClassName}`}
          style={{
            fontFamily: '"Bodoni Moda", "Instrument Serif", Georgia, serif',
            color: isLight ? '#0f172a' : '#f8fafc',
            letterSpacing: '-0.02em',
            fontSize: 'clamp(2rem, 4vw, 3.25rem)',
            lineHeight: 1.15
          }}
        >
          {title}
        </h2>
      )}

      {subtitle && (
        <p
          className="text-base sm:text-lg italic font-serif"
          style={{
            color: isLight ? '#64748b' : '#94a3b8',
            fontFamily: '"Instrument Serif", Georgia, serif'
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

