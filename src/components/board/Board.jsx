import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useScroll, useTransform } from 'framer-motion';
import { useBoard } from '../../context/BoardContext.jsx';
import { BOARD, boardLabels, filters, items } from '../../data/content.js';
import { HandArrow } from '../ui/Bits.jsx';
import { Heart, Sparkle, Star } from '../ui/Icons.jsx';
import BoardItem from './BoardItem.jsx';
import EditorialGrid from './EditorialGrid.jsx';
import { boardHeight, computeMessyLayout } from './layout.js';

export default function Board() {
  const { mode, roleInfo, role } = useBoard();
  const sectionRef = useRef(null);

  return (
    <section id="board" className="board-section" ref={sectionRef} aria-labelledby="board-title">
      <ParallaxDoodles target={sectionRef} />
      <BoardHeader />
      <AnimatePresence mode="popLayout" initial={false}>
        {mode === 'messy' ? (
          <MessyBoard key="messy" />
        ) : (
          <motion.div key="editorial" initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
            <EditorialGrid />
          </motion.div>
        )}
      </AnimatePresence>
      <span className="sr-only" aria-live="polite">
        {role === 'all' ? 'Showing everything' : `Showing work for ${roleInfo.label}`}
      </span>
    </section>
  );
}

function BoardHeader() {
  const { roleInfo, filter, setFilter, mode, setMode, resetBoard, isMobile } = useBoard();
  return (
    <header className="board-head">
      <div className="board-head__titles">
        <p className="kicker">The Board · Issue 01</p>
        <h2 id="board-title" className="board-head__title">
          Everything I’ve made, <em>pinned.</em>
        </h2>
        <div className="board-head__tagline-wrap">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={roleInfo.key}
              className="board-head__tagline"
              initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
              transition={{ duration: 0.35 }}
            >
              {roleInfo.tagline}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      <div className="board-head__controls">
        <LayoutGroup id="filters">
          <div className="filters" role="group" aria-label="Filter the board">
            {filters.map((f) => (
              <button
                key={f.key}
                className={`filters__tab ${filter === f.key ? 'is-active' : ''}`}
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
              >
                {filter === f.key && (
                  <motion.span layoutId="filter-bg" className="filters__bg" transition={{ type: 'spring', stiffness: 300, damping: 28 }} />
                )}
                <span>{f.label}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>

        {!isMobile && (
          <div className="board-head__mode">
            <motion.button
              className="btn btn--ink mode-toggle"
              onClick={() => setMode(mode === 'messy' ? 'editorial' : 'messy')}
              whileTap={{ scale: 0.96 }}
              aria-pressed={mode === 'editorial'}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={mode}
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -12, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {mode === 'messy' ? 'Tidy Up' : 'Mess It Up ✨'}
                </motion.span>
              </AnimatePresence>
            </motion.button>
            <AnimatePresence>
              {mode === 'messy' && (
                <motion.button
                  className="btn btn--ghost btn--sm"
                  onClick={resetBoard}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -6 }}
                >
                  Reset board
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
      {mode === 'messy' && <p className="board-head__hint hand">drag anything · click to open ♡</p>}
    </header>
  );
}

let introPlayed = false;

function MessyBoard() {
  const { role, filter, roleInfo, overrides, zTop, entered, resetKey } = useBoard();
  const boardRef = useRef(null);
  const [width, setWidth] = useState(BOARD.width);
  const [intro] = useState(() => !introPlayed);
  useEffect(() => {
    introPlayed = true;
  }, []);

  useLayoutEffect(() => {
    const el = boardRef.current;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const s = width / BOARD.width;
  const layout = useMemo(
    () => computeMessyLayout(items, { role, filter, featured: roleInfo.featured, overrides }),
    [role, filter, roleInfo.featured, overrides]
  );
  const height = boardHeight(items, layout);
  const featured = items.find((i) => i.id === roleInfo.featured);
  const fp = featured && layout[featured.id]?.active ? layout[featured.id] : null;

  return (
    <motion.div
      className="board"
      ref={boardRef}
      style={{ fontSize: `${16 * s}px` }}
      initial={false}
      animate={{ height: height * s }}
      transition={{ type: 'spring', stiffness: 120, damping: 20 }}
    >
      <div className="board__grain" aria-hidden="true" />
      {/* Rendered even before entering: the board sits behind the intro. */}
      {items.map((item, i) => {
          const zi = zTop.indexOf(item.id);
          const t = layout[item.id];
          return (
            <BoardItem
              key={`${item.id}-${resetKey}`}
              item={item}
              target={t}
              s={s}
              index={i}
              intro={intro && resetKey === 0}
              bounds={{ w: width, h: height * s }}
              z={(t.active ? 100 : 0) + i + (zi >= 0 ? 200 + zi : 0)}
            />
          );
        })}
      <AnimatePresence>
        {entered && role === 'all' && filter === 'all' &&
          boardLabels.map((l) => (
            <motion.div
              key={l.text}
              className="board__label"
              style={{ left: l.x * s, top: l.y * s }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: intro ? 1.6 : 0.2 }}
              aria-hidden="true"
            >
              {l.text} ✦
              <svg viewBox="0 0 200 16">
                <motion.path
                  d="M4 10 C 50 2, 120 14, 196 6"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: intro ? 1.9 : 0.4, duration: 0.7 }}
                />
              </svg>
            </motion.div>
          ))}
      </AnimatePresence>
      {entered && fp && (
        <HandArrow
          key={`${roleInfo.key}-${filter}-${Math.round(fp.x)}-${Math.round(fp.y)}`}
          label={roleInfo.arrow}
          delay={1}
          className="board__arrow"
          style={{
            left: `${(fp.x + featured.board.w * 0.3 - 28) / 16}em`,
            top: `${(fp.y - 86) / 16}em`,
          }}
        />
      )}
    </motion.div>
  );
}

function ParallaxDoodles({ target }) {
  const { scrollYProgress } = useScroll({ target, offset: ['start end', 'end start'] });
  const y1 = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);
  const y2 = useTransform(scrollYProgress, [0, 1], ['0%', '-32%']);
  const doodles = [
    { C: Star, x: '4%', y: '12%', s: 28, c: 'butter', l: 1 },
    { C: Heart, x: '93%', y: '8%', s: 24, c: 'rose', l: 2 },
    { C: Sparkle, x: '48%', y: '27%', s: 22, c: 'lilac', l: 1 },
    { C: Heart, x: '2%', y: '40%', s: 20, c: 'blush', l: 2 },
    { C: Star, x: '96%', y: '46%', s: 30, c: 'lilac', l: 1 },
    { C: Sparkle, x: '30%', y: '58%', s: 26, c: 'butter', l: 2 },
    { C: Heart, x: '70%', y: '70%', s: 22, c: 'rose', l: 1 },
    { C: Star, x: '8%', y: '82%', s: 24, c: 'blush', l: 2 },
    { C: Sparkle, x: '90%', y: '90%', s: 28, c: 'lilac', l: 1 },
  ];
  return (
    <div className="doodles" aria-hidden="true">
      {[y1, y2].map((y, li) => (
        <motion.div key={li} className="doodles__layer" style={{ y }}>
          {doodles
            .filter((d) => d.l === li + 1)
            .map(({ C, x, y: top, s, c }, i) => (
              <span key={i} className={`doodle tone-${c}`} style={{ left: x, top }}>
                <C size={s} />
              </span>
            ))}
          <svg className="doodles__scribble" style={{ left: li ? '62%' : '18%', top: li ? '36%' : '64%' }} viewBox="0 0 120 40">
            <path d="M4 30c14-24 22-24 26 0s14 24 26 0 14-24 26 0 14 24 34-6" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

