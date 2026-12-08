import { person } from '../../data/content.js';

/**
 * Portrait slot. Shows person.portrait when set; otherwise an illustrated
 * editorial placeholder (monogram on blush) so the layout never breaks.
 */
export default function Portrait({ className = '' }) {
  if (person.portrait) {
    return (
      <img
        className={`portrait ${className}`} src={person.portrait}
        style={person.portraitPosition ? { objectPosition: person.portraitPosition } : undefined}
        alt={`Portrait of ${person.name}`}
        draggable={false}
      />
    );
  }
  return (
    <div className={`portrait portrait--illustrated ${className}`} role="img" aria-label={`Illustrated monogram for ${person.name}`}>
      <svg viewBox="0 0 200 220" aria-hidden="true">
        <defs>
          <radialGradient id="pg" cx="50%" cy="35%" r="75%">
            <stop offset="0%" stopColor="#FBE3E8" />
            <stop offset="60%" stopColor="#F4C6CF" />
            <stop offset="100%" stopColor="#D9CFEA" />
          </radialGradient>
        </defs>
        <rect width="200" height="220" fill="url(#pg)" />
        <circle cx="100" cy="86" r="34" fill="#FFFDF9" opacity=".55" />
        <path d="M44 220c4-44 28-70 56-70s52 26 56 70z" fill="#FFFDF9" opacity=".55" />
        <text x="100" y="128" textAnchor="middle" fontFamily="'Playfair Display', serif" fontStyle="italic" fontWeight="700" fontSize="78" fill="#B8284F">
          DK
        </text>
        <path d="M30 40l4 8 8 4-8 4-4 8-4-8-8-4 8-4z" fill="#FFFDF9" />
        <path d="M168 170l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="#FFFDF9" />
      </svg>
    </div>
  );
}
