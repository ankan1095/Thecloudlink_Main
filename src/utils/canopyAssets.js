import canopyHeroImgDefault from '../assets/canopy-hero.jpg';
import canopyHeroMobileImgDefault from '../assets/canopy-hero-mobile.jpg';

// Vite dynamic asset discovery:
// If canopy-hero-4k.webp or canopy-hero-mobile-2k.webp are dropped into src/assets/,
// import.meta.glob picks them up automatically with zero code changes.
// Falls back seamlessly to the default images if the high-res files are missing.
const highResAssets = import.meta.glob('../assets/canopy-hero*.webp', { eager: true, import: 'default' });

export const desktopCanopySrc = highResAssets['../assets/canopy-hero-4k.webp'] || canopyHeroImgDefault;
export const mobileCanopySrc = highResAssets['../assets/canopy-hero-mobile-2k.webp'] || canopyHeroMobileImgDefault;

export const is4kDesktopAvailable = Boolean(highResAssets['../assets/canopy-hero-4k.webp']);
export const is2kMobileAvailable = Boolean(highResAssets['../assets/canopy-hero-mobile-2k.webp']);

