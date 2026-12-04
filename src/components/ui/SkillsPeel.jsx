import { useState } from 'react';
import { motion } from 'framer-motion';
import { skills } from '../../data/content.js';

/**
 * Peel-off sticker sheet. Hovering a sticker flips it fully up over its top
 * edge to reveal the one-line proof underneath; leaving puts it back.
 * Hover is tracked on the wrapper (not the moving sticker) so it never flickers.
 * On touch, tapping toggles the peel.
 */
export default function SkillsPeel({ groups }) {
  const [peeled, setPeeled] = useState(null);
  const list = groups ? skills.filter((s) => groups.includes(s.group)) : skills;
  return (
    <div className="peel-sheet">
      {list.map((s, i) => {
        const open = peeled === s.name;
        return (
          <motion.div
            key={s.name}
            className="peel"
            style={{ rotate: `${((i * 37) % 7) - 3}deg`, zIndex: open ? 3 : 1 }}
            onHoverStart={() => setPeeled(s.name)}
            onHoverEnd={() => setPeeled((p) => (p === s.name ? null : p))}
          >
            <p className="peel__proof">{s.proof}</p>
            <motion.button
              className="peel__sticker"
              onClick={() => setPeeled(open ? null : s.name)}
              initial={false}
              animate={open ? { rotateX: 176, y: -2 } : { rotateX: 0, y: 0 }}
              transition={{ type: 'spring', stiffness: 170, damping: 20 }}
              aria-expanded={open}
              aria-label={`${s.name}: ${open ? 'hide' : 'show'} proof`}
              data-cursor="peel"
            >
              <span className={`peel__face bg-${s.tone}`}>{s.name}</span>
              <span className="peel__face peel__face--back" aria-hidden="true" />
            </motion.button>
          </motion.div>
        );
      })}
    </div>
  );
}
