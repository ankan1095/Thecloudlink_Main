/**
 * Finale Zoom & Motion Configuration
 * Edit these constants to tune the zoom experience on mobile and desktop.
 */
export const FINALE_ZOOM_CONFIG = {
  mobile: {
    peakScale: 2.0, // Updated from 2.6
    rotate: -2.2,
    transformOrigin: '50% 46%',
    objectPosition: 'center 46%'
  },
  desktop: {
    peakScale: 2.2, // Updated from 2.8
    rotate: -2.5,
    transformOrigin: '50% 42%',
    objectPosition: 'center 42%'
  }
};
