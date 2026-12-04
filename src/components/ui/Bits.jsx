import { motion } from 'framer-motion';
import { External } from './Icons.jsx';

/** Pastel washi tape strip. */
export function Tape({ tone = 'pink', className = '', style }) {
  return <span className={`tape tape--${tone} ${className}`} style={style} aria-hidden="true" />;
}

/** A pushpin. */
export function Pin({ tone = 'cherry', style }) {
  return <span className={`pin pin--${tone}`} style={style} aria-hidden="true" />;
}

/** External link that always opens safely in a new tab (FR-10). */
export function ExtLink({ href, children, className = '', icon = true, ...rest }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} {...rest}>
      {children}
      {icon && <External className="ext-icon" />}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** Self-drawing hand-drawn arrow (pathLength 0 → 1). */
export function HandArrow({ label, flip = false, className = '', style, delay = 0.2 }) {
  return (
    <div className={`hand-arrow ${flip ? 'is-flipped' : ''} ${className}`} style={style} aria-hidden="true">
      <motion.span
        className="hand-arrow__label"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: delay + 0.5, duration: 0.4 }}
      >
        {label}
      </motion.span>
      <svg viewBox="0 0 120 90" className="hand-arrow__svg">
        <motion.path
          d="M100 8 C 70 6, 40 22, 34 52 C 31 64, 30 70, 28 80"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, delay, ease: 'easeInOut' }}
        />
        <motion.path
          d="M16 66 L 28 81 L 40 68"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.35, delay: delay + 0.85, ease: 'easeOut' }}
        />
      </svg>
    </div>
  );
}

/** Masked, staggered slide-up text reveal. */
export function MaskReveal({ text, as: Tag = 'span', className = '', delay = 0, stagger = 0.05, split = 'chars' }) {
  const parts = split === 'words' ? text.split(' ') : Array.from(text);
  return (
    <Tag className={`mask-reveal ${className}`} aria-label={text}>
      {parts.map((p, i) => (
        <span className="mask-reveal__mask" key={i} aria-hidden="true">
          <motion.span
            className="mask-reveal__part"
            initial={{ y: '110%' }}
            animate={{ y: '0%' }}
            transition={{ delay: delay + i * stagger, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            {p === ' ' ? ' ' : p}
            {split === 'words' && i < parts.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
