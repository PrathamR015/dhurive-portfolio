import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useBoard } from '../../context/BoardContext.jsx';
import { useFinePointer, usePrefersReducedMotion } from '../../hooks/useMediaQuery.js';
import { Heart, Sparkle, Star } from '../ui/Icons.jsx';

const FIRST = 'Dhruvie';
const LAST = 'Khanna';
const ROLES = ['Social Media Manager', 'Script Writer', 'Director'];
const PINK = '#f59ab6';

/** Backdrop tint, shared by the CSS and the WebGL redraw so they match exactly. */
const TINT = [
  [0, 'rgba(58, 38, 46, 0.6)'],
  [1, 'rgba(22, 14, 18, 0.9)'],
];
const TINT_CSS = `radial-gradient(ellipse at center, ${TINT.map(([p, c]) => `${c} ${p * 100}%`).join(', ')})`;

// The same hand-drawn doodles as the board (src/components/ui/Icons.jsx).
// [icon, x %, y %, size px, rotate deg, tone, inner?] — kept clear of the headline.
const SYMBOLS = [
  [Star, 8, 12, 28, -12, 'butter'], [Heart, 22, 7, 22, 8, 'rose'], [Sparkle, 38, 14, 18, 0, 'lilac'],
  [Heart, 62, 8, 24, -8, 'blush'], [Star, 78, 14, 22, 10, 'lilac'], [Heart, 93, 9, 22, 6, 'rose'],
  [Sparkle, 5, 36, 20, 0, 'butter'], [Heart, 95, 31, 26, -10, 'blush'], [Heart, 4, 63, 24, 12, 'rose'],
  [Star, 95, 60, 20, 8, 'butter'], [Sparkle, 9, 87, 24, -6, 'lilac'], [Heart, 25, 92, 20, 10, 'blush'],
  [Star, 41, 87, 18, -14, 'lilac'], [Heart, 60, 92, 22, 6, 'rose'], [Sparkle, 76, 86, 22, 0, 'butter'],
  [Star, 91, 90, 26, -8, 'blush'],
  [Star, 29, 25, 14, 10, 'butter', 'inner'], [Heart, 72, 26, 14, -6, 'blush', 'inner'],
  [Sparkle, 26, 76, 14, 0, 'lilac', 'inner'], [Star, 72, 76, 14, 12, 'rose', 'inner'],
];

let portalModule = null;
const loadPortal = () => (portalModule ||= import('./portal.js'));

function isLowPower() {
  const n = navigator;
  if (n.connection?.saveData) return true;
  if (n.hardwareConcurrency && n.hardwareConcurrency < 4) return true;
  if (n.deviceMemory && n.deviceMemory < 4) return true;
  return false;
}

/** Each character as its own span, so the portal can redraw and target it. */
function Glyphs({ text, kind, start = 0, animate = false }) {
  return [...text].map((ch, i) =>
    ch === ' ' ? (
      ' '
    ) : animate ? (
      <motion.span
        key={i}
        className="intro__ch"
        data-glyph={kind}
        initial={{ opacity: 0, y: '0.35em' }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 + (start + i) * 0.045, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        {ch}
      </motion.span>
    ) : (
      <span key={i} className="intro__ch" data-glyph={kind}>
        {ch}
      </span>
    )
  );
}

/**
 * Opening screen: the name over the live site, blurred behind it. A click
 * anywhere (or Enter / Space / the button) opens a portal through the letter
 * nearest the pointer, straight into the board.
 */
export default function Intro() {
  const { enter } = useBoard();
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const rootRef = useRef(null);
  const btnRef = useRef(null);
  const busy = useRef(false);
  const [phase, setPhase] = useState('idle'); // idle | going | fading

  const capable = fine && !reduced;

  // Blur the site behind before the first paint, and only then show the app,
  // so the board is never seen un-blurred before the portal opens.
  useLayoutEffect(() => {
    const html = document.documentElement;
    html.classList.add('intro-open');
    html.classList.remove('intro-boot');
    return () => html.classList.remove('intro-open');
  }, []);

  // Warm up Three.js when idle.
  useEffect(() => {
    btnRef.current?.focus({ preventScroll: true });
    let idle;
    if (capable && !isLowPower()) {
      const ric = window.requestIdleCallback || ((cb) => setTimeout(cb, 600));
      idle = ric(() => loadPortal().catch(() => {}));
    }
    return () => {
      if (idle && window.cancelIdleCallback) window.cancelIdleCallback(idle);
    };
  }, [capable]);

  const unblur = () => document.documentElement.classList.remove('intro-open');

  const open = useCallback(
    async (point) => {
      if (busy.current) return;
      busy.current = true;
      setPhase('going');

      if (reduced) {
        // Static cut, no motion.
        unblur();
        enter();
        return;
      }
      if (!capable || isLowPower()) {
        unblur();
        setPhase('fading');
        return;
      }
      try {
        const root = rootRef.current;
        const name = [...root.querySelectorAll('[data-glyph="name"]')];
        let target = name[0]; // the designated letter: the D
        if (point) {
          let best = Infinity;
          for (const el of name) {
            const r = el.getBoundingClientRect();
            const d = Math.hypot(r.left + r.width / 2 - point.x, r.top + r.height / 2 - point.y);
            if (d < best) {
              best = d;
              target = el;
            }
          }
        }
        const { playPortal } = await loadPortal();
        await playPortal({
          root,
          glyphs: [...root.querySelectorAll('[data-glyph]')],
          symbols: [...root.querySelectorAll('.intro__symbol-glyph')],
          target,
          tint: TINT,
          rimColor: PINK,
          onReveal: unblur,
        });
        enter();
      } catch {
        // No WebGL, or anything else: fall back to the simple fade.
        if (rootRef.current) rootRef.current.style.opacity = '';
        unblur();
        setPhase('fading');
      }
    },
    [capable, reduced, enter]
  );

  // Click anywhere, unless the visitor was selecting text.
  const onClick = (e) => {
    if (e.target.closest('button')) return;
    if (window.getSelection()?.toString()) return;
    open({ x: e.clientX, y: e.clientY });
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      busy.current = true;
      unblur();
      enter();
    }
  };

  // "click anywhere to open", right below the cursor.
  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const sx = useSpring(mx, { stiffness: 380, damping: 32, mass: 0.5 });
  const sy = useSpring(my, { stiffness: 380, damping: 32, mass: 0.5 });
  const [hint, setHint] = useState(false);
  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    mx.set(e.clientX);
    my.set(e.clientY);
    if (!hint) setHint(true);
  };

  return (
    <motion.section
      ref={rootRef}
      className="intro"
      style={{ background: TINT_CSS }}
      aria-label="Dhruvie Khanna, welcome"
      initial={false}
      animate={{ opacity: phase === 'fading' ? 0 : 1 }}
      exit={{ opacity: 0, transition: { duration: 0 } }}
      transition={{ duration: phase === 'fading' ? 0.6 : 0.5, ease: 'easeOut' }}
      onAnimationComplete={() => {
        if (phase === 'fading') enter();
      }}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onPointerMove={onPointerMove}
      onPointerLeave={() => setHint(false)}
    >
      <div className="intro__symbols" aria-hidden="true">
        {SYMBOLS.map(([Icon, x, y, size, rot, tone, inner], i) => (
          <motion.span
            key={i}
            className={`intro__symbol ${inner ? 'intro__symbol--inner' : ''}`}
            style={{ left: `${x}%`, top: `${y}%` }}
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.5 + ((i * 7) % 20) * 0.04 }}
          >
            <span
              className={`intro__symbol-glyph tone-${tone}`}
              data-rot={rot}
              style={{ '--r': `${rot}deg`, '--dur': `${3.2 + (i % 5) * 0.6}s`, '--delay': `${-(i % 7) * 0.5}s` }}
            >
              <Icon size={size} />
            </span>
          </motion.span>
        ))}
      </div>

      <div className="intro__center">
        <h1 className="intro__name">
          <span className="intro__first" style={{ color: PINK }}>
            <Glyphs text={FIRST} kind="name" animate={!reduced} />
          </span>{' '}
          <span className="intro__last">
            <Glyphs text={LAST} kind="name" start={FIRST.length} animate={!reduced} />
          </span>
        </h1>
        <motion.p
          className="intro__roles"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.6 }}
        >
          {ROLES.map((r, i) => (
            <span key={r} className="intro__role">
              {i > 0 && (
                <span className="intro__sep" style={{ color: PINK }}>
                  <Glyphs text="✦" kind="role" />
                </span>
              )}
              <Glyphs text={r.toUpperCase()} kind="role" />
            </span>
          ))}
        </motion.p>
      </div>

      {/* Keyboard / touch entry. Visible on touch screens and on keyboard focus. */}
      <button
        ref={btnRef}
        type="button"
        className={`intro__enter ${fine ? 'is-fine' : ''}`}
        onClick={() => open(null)}
        disabled={phase !== 'idle'}
      >
        {fine ? 'Press Enter to open' : 'Tap anywhere to open'}
      </button>

      {fine && (
        <motion.div
          className="intro__hint"
          style={{ x: sx, y: sy }}
          animate={{ opacity: hint && phase === 'idle' ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          aria-hidden="true"
        >
          click anywhere to open
        </motion.div>
      )}
    </motion.section>
  );
}
