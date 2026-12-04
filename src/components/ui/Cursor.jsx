import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useFinePointer, usePrefersReducedMotion } from '../../hooks/useMediaQuery.js';
import { Heart } from './Icons.jsx';

/** Small heart that trails the pointer and grows over interactive objects. */
export default function Cursor() {
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });
  const [state, setState] = useState('idle');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!fine || reduced) return;
    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      const t = e.target instanceof Element ? e.target.closest('[data-cursor]') : null;
      setState(t ? t.dataset.cursor : 'idle');
    };
    const leave = () => setVisible(false);
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [fine, reduced, x, y]);

  if (!fine || reduced) return null;

  return (
    <motion.div
      className={`cursor cursor--${state}`}
      style={{ x: sx, y: sy }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.2 }}
      aria-hidden="true"
    >
      <motion.div
        className="cursor__inner"
        animate={{ scale: state === 'idle' ? 1 : 2.4 }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      >
        <Heart size={12} filled />
      </motion.div>
      <motion.span
        className="cursor__label"
        animate={{ opacity: state === 'idle' ? 0 : 1, y: state === 'idle' ? 4 : 0 }}
      >
        {state === 'drag' ? 'drag · open' : state}
      </motion.span>
    </motion.div>
  );
}
