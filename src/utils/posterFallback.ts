import { ArtworkItem } from '../types/gallery';

/**
 * Generates a crisp gallery-grade SVG data-URI fallback poster when an external
 * artwork URL cannot be reached (e.g., offline mode or hotlink block).
 */
export function buildPosterFallbackUrl(seed: ArtworkItem['fallbackSeed'], title: string): string {
  const [c1, c2, c3] = seed.palette;
  const safeTitle = escapeXml(title.toUpperCase().slice(0, 18));
  const safeLabel = escapeXml(seed.label.toUpperCase().slice(0, 24));

  const motifLayer = (() => {
    switch (seed.motif) {
      case 'noir':
        return `
          <circle cx="300" cy="310" r="145" fill="${c3}" opacity="0.22"/>
          <path d="M180 620 L300 320 L420 620 Z" fill="${c1}" opacity="0.65"/>
          <rect x="60" y="60" width="480" height="680" fill="none" stroke="${seed.accent}" stroke-width="1.5" opacity="0.45"/>
        `;
      case 'anime':
        return `
          <polygon points="300,110 470,410 130,410" fill="none" stroke="${seed.accent}" stroke-width="3" opacity="0.75"/>
          <circle cx="300" cy="320" r="110" fill="${seed.accent}" opacity="0.16"/>
          <line x1="0" y1="540" x2="600" y2="210" stroke="${seed.accent}" stroke-width="2" opacity="0.35"/>
        `;
      case 'sport':
        return `
          <circle cx="300" cy="340" r="130" fill="none" stroke="${seed.accent}" stroke-width="3" opacity="0.6"/>
          <line x1="60" y1="340" x2="540" y2="340" stroke="${seed.accent}" stroke-width="1.5" opacity="0.35"/>
          <rect x="130" y="160" width="340" height="360" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.2"/>
        `;
      case 'music':
        return `
          <circle cx="300" cy="330" r="150" fill="#111111" stroke="${seed.accent}" stroke-width="3" opacity="0.85"/>
          <circle cx="300" cy="330" r="105" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.18"/>
          <circle cx="300" cy="330" r="46" fill="${seed.accent}" opacity="0.9"/>
          <circle cx="300" cy="330" r="10" fill="#111111"/>
        `;
      case 'cartoon':
        return `
          <circle cx="300" cy="320" r="150" fill="${seed.accent}" opacity="0.85"/>
          <circle cx="245" cy="290" r="24" fill="#ffffff"/>
          <circle cx="355" cy="290" r="24" fill="#ffffff"/>
          <path d="M225 375 Q300 435 375 375" fill="none" stroke="#141414" stroke-width="10" stroke-linecap="round"/>
        `;
      default:
        return `
          <circle cx="300" cy="310" r="160" fill="${seed.accent}" opacity="0.22"/>
          <rect x="110" y="140" width="380" height="440" fill="none" stroke="${seed.accent}" stroke-width="1.5" opacity="0.45"/>
        `;
    }
  })();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="55%" stop-color="${c2}"/>
        <stop offset="100%" stop-color="${c3}"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="38%" r="60%">
        <stop offset="0%" stop-color="${seed.accent}" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="${c1}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="600" height="800" fill="url(#bg)"/>
    <rect width="600" height="800" fill="url(#glow)"/>
    ${motifLayer}
    <text x="300" y="640" text-anchor="middle" fill="#ffffff" font-family="Georgia, serif" font-size="34" font-weight="700" letter-spacing="4">${safeTitle}</text>
    <text x="300" y="685" text-anchor="middle" fill="${seed.accent}" font-family="Arial, sans-serif" font-size="14" font-weight="600" letter-spacing="6">${safeLabel}</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
