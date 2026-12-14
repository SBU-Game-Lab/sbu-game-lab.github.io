const icons={
  pad:'<path d="M7.1 5.5h9.8c2.5 0 3.4 2.3 4 5l1 5.8a2.8 2.8 0 0 1-4.9 2.2l-2.6-3.1H9.6L7 18.5a2.8 2.8 0 0 1-4.9-2.2l1-5.8c.6-2.7 1.5-5 4-5Z"/><path d="M6 10.5h4M8 8.5v4m7-1.2h.1m2.5-2.3h.1"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 14h.1m4.1 0h.1m4 0h.1M8 17.5h.1m4.1 0h.1"/>',
  play:'<path fill="currentColor" stroke="none" d="M6 4a1.2 1.2 0 0 1 1.9-1L21 11a1.2 1.2 0 0 1 0 2L8 21a1.2 1.2 0 0 1-2-1Z"/>',
  up:'<path d="m6 15 6-6 6 6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  trophy:'<path d="M6 3h12v5c0 12-12 12-12 0zM6 5H2v1q0 6 5 6M18 5h4v1q0 6-5 6m-5 5v4m-5 0h10"/>',
  photo:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1"/><path d="m21 14-5-4-10 10"/>',
  rotate:'<path d="M3 10a9 9 0 1 1 1.4 7m-2-13V10h6"/>',

  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  zoom:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
  cross:'<path d="M5 5L19 19M19 5L5 19"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  prev:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',
  spark:'<path stroke="none" fill="currentColor" d="M11 0h2v6h2v3h3v2h6v2h-6v2h-3v3h-2v6h-2v-6H9v-3H6v-2H0v-2h6V9h3V6h2z"/>',
  github:'<path fill="currentColor" stroke="none" d="M12 .8a11.5 11.5 0 0 0-3.63 22.4c.57.1.78-.24.78-.55v-2.14c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.72.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.75 2.69 1.24 3.34.95.1-.74.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.44-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.16 1.18a10.89 10.89 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.42-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.16c0 .31.2.66.79.55A11.5 11.5 0 0 0 12 .8Z"/>',
  telegram:'<path stroke="none" fill="currentColor" d="M1 11.6 21 3q2-.9 1.6 1.4l-3.5 16q-.3 1.6-2 .7l-6-4.5-3 2.7-.85-5.8 11.1-7.1L5.5 12.9 1 11.6Z"/>',
  alien:'<path stroke="none" fill="currentColor" fill-rule="evenodd" d="M5 3h2v2h2v2h6V5h2V3h2v2h-2v2h2v2h2v2h2v7h-2v-4h-2v4H5v-4H3v4H1v-7h2V9h2V7h2V5H5zm2 8v2h2v-2zm8 0v2h2v-2zM5 19h4v2H5zm10 0h4v2h-4z"/>',
};
export const ic=(key)=>`<svg viewBox="0 0 24 24" class="ic ic-${key}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg>`;
