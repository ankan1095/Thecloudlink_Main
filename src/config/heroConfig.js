/**
 * Hero Zoom & Camera Motion Configuration
 */
export const HERO_ZOOM_CONFIG = {
  mobile: {
    peakScale: 2.3,
    yPercent: -6,
    rotate: 0,
    transformOrigin: '50% 42%'
  },
  desktop: {
    peakScale: 2.6, // Changed from 3.2 to 2.6 for optimal resolution & sharpness
    yPercent: -10,
    rotate: 1.2,
    transformOrigin: '50% 42%'
  }
};

