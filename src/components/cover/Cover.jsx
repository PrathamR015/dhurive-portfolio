import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useBoard } from '../../context/BoardContext.jsx';
import { person, roles } from '../../data/content.js';
import { MaskReveal } from '../ui/Bits.jsx';
import { Arrow, Download, Heart, Sparkle, Star } from '../ui/Icons.jsx';
import Portrait from '../ui/Portrait.jsx';

const ease = [0.16, 1, 0.3, 1];

export default function Cover() {
  const { enter, setRole, cvHref } = useBoard();
  const enterRef = useRef(null);
  useEffect(() => {
    enterRef.current?.focus({ preventScroll: true });
  }, []);

  const goLane = (key) => {
    setRole(key);
    enter();
  };

  return (
    <motion.section
      className="cover"
      aria-label="Pinned: Issue 01, The Storyteller"
      initial={{ opacity: 1 }}
      exit={{
        y: '-108%',
        rotate: -5,
        transition: { duration: 0.95, ease: [0.7, 0, 0.2, 1] },
      }}
      style={{ transformOrigin: '0% 100%' }}
    >
      <div className="cover__grain" aria-hidden="true" />
      <div className="cover__inner">
        <div className="cover__topline">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
            Issue 01: The Storyteller · 2026
          </motion.span>
          <button className="cover__skip" onClick={enter}>
            Skip to board <Arrow size={14} />
          </button>
        </div>

        <h1 className="cover__masthead">
          <MaskReveal text="PINNED" stagger={0.07} delay={0.15} />
        </h1>

        <div className="cover__grid">
          <ul className="cover__lines cover__lines--left">
            {roles.slice(0, 2).map((r, i) => (
              <CoverLine key={r.key} index={i} role={r} onClick={() => goLane(r.key)} />
            ))}
          </ul>

          <motion.div
            className="cover__portrait"
            initial={{ y: 40, opacity: 0, rotate: 6 }}
            animate={{ y: 0, opacity: 1, rotate: -2 }}
            transition={{ delay: 0.5, type: 'spring', stiffness: 90, damping: 14 }}
          >
            <div className="cover__polaroid">
              <motion.div
                className="cover__photo"
                initial={{ filter: 'blur(10px) grayscale(1) brightness(1.4)' }}
                animate={{ filter: 'blur(0px) grayscale(0) brightness(1)' }}
                transition={{ delay: 0.9, duration: 1.8, ease: 'easeOut' }}
              >
                <Portrait />
              </motion.div>
              <span className="cover__caption">hi, I’m {person.first} ♡</span>
            </div>
            <span className="tape tape--pink cover__tape" aria-hidden="true" />
            <motion.span
              className="cover__doodle cover__doodle--a"
              aria-hidden="true"
              animate={{ rotate: [0, 12, 0], scale: [1, 1.1, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Sparkle size={34} />
            </motion.span>
            <motion.span
              className="cover__doodle cover__doodle--b"
              aria-hidden="true"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Heart size={30} filled />
            </motion.span>
            <span className="cover__doodle cover__doodle--c" aria-hidden="true">
              <Star size={26} />
            </span>
          </motion.div>

          <ul className="cover__lines cover__lines--right">
            {roles.slice(2).map((r, i) => (
              <CoverLine key={r.key} index={i + 2} role={r} onClick={() => goLane(r.key)} />
            ))}
          </ul>
        </div>

        <motion.p
          className="cover__tagline"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.7, ease }}
        >
          {person.tagline.join(' • ')}
        </motion.p>

        <motion.div
          className="cover__ctas"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.25, duration: 0.7, ease }}
        >
          <button className="btn btn--cherry btn--lg" onClick={enter} ref={enterRef}>
            Enter the board <Arrow />
          </button>
          <a className="btn btn--ghost btn--lg" href={cvHref} download>
            <Download /> Download CV
          </a>
        </motion.div>
      </div>
    </motion.section>
  );
}

function CoverLine({ role, index, onClick }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 150, damping: 15, mass: 0.3 });
  const sy = useSpring(y, { stiffness: 150, damping: 15, mass: 0.3 });

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.25);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.35);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.li
      initial={{ opacity: 0, x: index < 2 ? -24 : 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.7 + index * 0.12, duration: 0.7, ease }}
    >
      <motion.button
        ref={ref}
        className="cover-line"
        style={{ x: sx, y: sy }}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onClick={onClick}
        data-cursor="open"
      >
        <span className="cover-line__num">0{index + 1}</span>
        <span className="cover-line__text">{role.coverLine}</span>
        <span className="cover-line__role">
          {role.label} <Arrow size={14} />
        </span>
      </motion.button>
    </motion.li>
  );
}
