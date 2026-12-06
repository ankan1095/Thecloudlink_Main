import React from 'react';

/**
 * InteractiveText
 * Clean, solid, high-performance text component.
 * Glass refraction and character jitter disabled to prevent text blinking/flickering.
 */
export default function InteractiveText({ 
  text, 
  as: Component = 'span', 
  className = '', 
  style = {},
  charClassName = '',
  enableMagnify = true,
  onClick,
  ...rest 
}) {
  return (
    <Component 
      className={`ovs-interactive-text ${className}`} 
      style={style} 
      onClick={onClick} 
      {...rest}
    >
      {text}
    </Component>
  );
}
