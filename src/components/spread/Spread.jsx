import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { useBoard } from '../../context/BoardContext.jsx';
import { spreadItems } from '../../data/content.js';
import { Arrow, Close, LinkIcon } from '../ui/Icons.jsx';
import { ExtLink } from '../ui/Bits.jsx';
import { SpreadHero, SpreadExtras } from './SpreadVariants.jsx';

const ease = [0.16, 1, 0.3, 1];

export default function Spread({ item }) {
  const { spreadOrigin } = useBoard();
  const navigate = useNavigate();
  const { search } = useLocation();
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const returnFocus = useRef(typeof document !== 'undefined' ? document.activeElement : null);
  const [origin] = useState(() => spreadOrigin.current);
  const [copied, setCopied] = useState(false);

  const idx = spreadItems.findIndex((i) => i.slug === item.slug);
  const prev = spreadItems[(idx - 1 + spreadItems.length) % spreadItems.length];
  const next = spreadItems[(idx + 1) % spreadItems.length];

  const close = () => navigate({ pathname: '/', search }, { preventScrollReset: true });
  const go = (it) => {
    spreadOrigin.current = null;
    navigate({ pathname: `/work/${it.slug}`, search }, { replace: true, preventScrollReset: true });
  };

  // Focus management: focus in, trap Tab, Esc closes, focus returns on close.
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const el = returnFocus.current;
    return () => {
      if (el && document.contains(el)) el.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [item.slug]);

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    }
    if (e.key !== 'Tab') return;
    const nodes = panelRef.current.querySelectorAll(
      'a[href], button:not([disabled]), iframe, input, textarea, select, [tabindex]:not([tabindex="-1"])'
    );
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt('Copy this link', window.location.href);
    }
  };

  // Shared-element style expansion: grow out of the clicked object's rect.
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const panelW = Math.min(1120, vw - 24);
  const panelLeft = (vw - panelW) / 2;
  const panelTop = 24;
  const fromCard = origin
    ? {
        transformOrigin: `${origin.x + origin.w / 2 - panelLeft}px ${origin.y + origin.h / 2 - panelTop}px`,
        initial: { opacity: 0, scale: Math.max(0.15, origin.w / panelW), borderRadius: 24 },
      }
    : { transformOrigin: '50% 0%', initial: { opacity: 0, y: 60, scale: 0.98 } };

  return (
    <div className="spread-root" onKeyDown={onKeyDown}>
      <motion.div
        className="spread-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.3 } }}
        onClick={close}
        aria-hidden="true"
      />
      <motion.article
        ref={panelRef}
        className={`spread spread--${item.variant}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="spread-title"
        style={{ transformOrigin: fromCard.transformOrigin }}
        initial={fromCard.initial}
        animate={{ opacity: 1, scale: 1, y: 0, borderRadius: 18 }}
        exit={{ ...fromCard.initial, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] } }}
        transition={{ type: 'spring', stiffness: 140, damping: 20, mass: 0.9 }}
      >
        <div className="spread__bar">
          <button className="btn btn--ghost btn--sm" onClick={close}>
            <Arrow size={14} style={{ transform: 'rotate(180deg)' }} /> Back to board
          </button>
          <div className="spread__bar-right">
            <button className="btn btn--ghost btn--sm" onClick={share} aria-live="polite">
              <LinkIcon size={15} /> {copied ? 'Link copied ♡' : 'Share'}
            </button>
            <button ref={closeRef} className="icon-btn" onClick={close} aria-label="Close story">
              <Close />
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={item.slug}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.35, ease }}
          >
            <header className="spread__head">
              <motion.p className="kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                {item.kicker}
                {item.year ? ` · ${item.year}` : ''}
              </motion.p>
              <h2 id="spread-title" className="spread__title">
                <motion.span
                  className="spread__title-inner"
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.15, duration: 0.8, ease }}
                >
                  {item.title}
                </motion.span>
              </h2>
              {item.credit && <p className="spread__credit">{item.credit}</p>}
            </header>

            <SpreadHero item={item} />

            <div className="spread__body">
              <div className="spread__sections">
                {item.brief && (
                  <Section n="01" title="The Brief">
                    <p>{item.brief}</p>
                  </Section>
                )}
                {item.did && (
                  <Section n="02" title="What I Did">
                    <ul className="spread__list">
                      {item.did.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </Section>
                )}
                {item.result && (
                  <Section n="03" title={item.variant === 'feature' ? 'Takeaway' : 'The Result'}>
                    <p>{item.result}</p>
                  </Section>
                )}
              </div>

              <aside className="spread__aside">
                {item.quote && (
                  <motion.blockquote
                    className="spread__quote hand"
                    initial={{ opacity: 0, rotate: -4, y: 10 }}
                    whileInView={{ opacity: 1, rotate: -2, y: 0 }}
                    viewport={{ once: true }}
                  >
                    “{item.quote}”
                  </motion.blockquote>
                )}
                {item.tools?.length > 0 && (
                  <div className="spread__tools">
                    <p className="kicker">Tools</p>
                    <ul>
                      {item.tools.map((t, i) => (
                        <motion.li
                          key={t}
                          className={`chip bg-${['blush', 'lilac', 'butter'][i % 3]}`}
                          initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
                          whileInView={{ opacity: 1, scale: 1, rotate: ((i * 5) % 7) - 3 }}
                          viewport={{ once: true }}
                          transition={{ type: 'spring', stiffness: 260, damping: 16, delay: i * 0.06 }}
                        >
                          {t}
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                )}
                {(item.href || item.link) && (
                  <ExtLink className="btn btn--cherry" href={item.link?.href || item.href}>
                    {item.link?.label || (item.kind === 'render' ? 'View the render' : 'Watch on YouTube')}
                  </ExtLink>
                )}
              </aside>
            </div>

            <SpreadExtras item={item} />
          </motion.div>
        </AnimatePresence>

        <nav className="spread__nav" aria-label="More stories">
          <button className="spread__nav-btn" onClick={() => go(prev)}>
            <small>← Previous story</small>
            <b>{prev.title}</b>
          </button>
          <button className="spread__nav-btn spread__nav-btn--next" onClick={() => go(next)}>
            <small>Next story →</small>
            <b>{next.title}</b>
          </button>
        </nav>
      </motion.article>
    </div>
  );
}

function Section({ n, title, children }) {
  return (
    <motion.section
      className="spread__section"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, ease }}
    >
      <h3>
        <span>{n}</span> {title}
      </h3>
      {children}
    </motion.section>
  );
}
