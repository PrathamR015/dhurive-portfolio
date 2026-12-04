/* Hand-drawn style SVG doodles and stickers. Stroke inherits currentColor. */

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: 'false',
};

export const Heart = ({ size = 24, filled, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...base} {...p}>
    <path
      d="M12 20.2c-.3-.2-8.4-5-8.4-10.6C3.6 6.8 5.6 4.8 8 4.8c1.7 0 3.1 1 4 2.4.9-1.4 2.3-2.4 4-2.4 2.4 0 4.4 2 4.4 4.8 0 5.6-8.1 10.4-8.4 10.6z"
      fill={filled ? 'currentColor' : 'none'}
    />
  </svg>
);

export const Star = ({ size = 24, filled, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...base} {...p}>
    <path
      d="M12 3.2l2.5 5.4 5.8.6-4.3 4 1.2 5.7L12 16l-5.2 2.9 1.2-5.7-4.3-4 5.8-.6z"
      fill={filled ? 'currentColor' : 'none'}
    />
  </svg>
);

export const Sparkle = ({ size = 24, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...base} {...p}>
    <path d="M12 2.5c.6 4.6 2.6 7 7.5 9.5-4.9 2.4-6.9 4.8-7.5 9.5-.6-4.7-2.6-7.1-7.5-9.5 4.9-2.5 6.9-4.9 7.5-9.5z" fill="currentColor" stroke="none" />
  </svg>
);

export const Clapper = ({ size = 24, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...base} {...p}>
    <path d="M3.5 10h17v9.5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z" />
    <path d="M3.3 10 2.6 6.8a1 1 0 0 1 .8-1.2l14.7-3a1 1 0 0 1 1.2.8l.6 3z" />
    <path d="M7 5.2l2.6 3.4M11.4 4.3 14 7.7M15.8 3.4l2.6 3.4" />
  </svg>
);

export const Mic = ({ size = 24, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...base} {...p}>
    <rect x="8.5" y="2.5" width="7" height="12" rx="3.5" />
    <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v4M8.5 21.5h7" />
  </svg>
);

export const Camera = ({ size = 24, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...base} {...p}>
    <path d="M3 8.5a2 2 0 0 1 2-2h2.4l1.4-2h6.4l1.4 2H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <circle cx="12" cy="13" r="3.8" />
  </svg>
);

export const Quill = ({ size = 24, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...base} {...p}>
    <path d="M20.5 3.5C12 4 7 9.5 5.5 18.5M20.5 3.5c-.5 5-3 8.5-8 10l-4 .5M20.5 3.5c-3 1.5-6 4.5-8 8" />
    <path d="M3.5 20.5l2-2" />
  </svg>
);

export const Ribbon = ({ size = 24, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...base} {...p}>
    <circle cx="12" cy="9" r="5.5" />
    <path d="M8.5 13.5 6.5 21l3.5-2 2 2.5M15.5 13.5l2 7.5-3.5-2-2 2.5" />
  </svg>
);

export const Typewriter = ({ size = 24, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...base} {...p}>
    <path d="M7 9V3.5h10V9M3 11a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <path d="M7 13.5h.01M10.3 13.5h.01M13.7 13.5h.01M17 13.5h.01M8 17h8" />
  </svg>
);

export const Play = ({ size = 24, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" {...p}>
    <path d="M8 5.5v13a.8.8 0 0 0 1.2.7l10.3-6.5a.8.8 0 0 0 0-1.4L9.2 4.8A.8.8 0 0 0 8 5.5z" fill="currentColor" />
  </svg>
);

export const Arrow = ({ size = 18, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...base} {...p}>
    <path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5" />
  </svg>
);

export const Close = ({ size = 20, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...base} {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const Download = ({ size = 18, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...base} {...p}>
    <path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14" />
  </svg>
);

export const LinkIcon = ({ size = 18, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...base} {...p}>
    <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
    <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
  </svg>
);

export const External = ({ size = 14, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} {...base} {...p}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);
