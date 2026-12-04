import { useState } from 'react';
import { motion } from 'framer-motion';
import { skills } from '../../data/content.js';

/** Peel-off sticker sheet: each sticker lifts to reveal a one-line proof. */
export default function SkillsPeel({ groups }) {
  const [peeled, setPeeled] = useState(null);
  const list = groups ? skills.filter((s) => groups.includes(s.group)) : skills;
  return (
    <div className="peel-sheet">
      {list.map((s, i) => {
        const open = peeled === s.name;
        return (
          <div key={s.name} className="peel" style={{ rotate: `${((i * 37) % 7) - 3}deg` }}>
            <p className="peel__proof">{s.proof}</p>
            <motion.button
              className={`peel__sticker bg-${s.tone}`}
              onClick={() => setPeeled(open ? null : s.name)}
              onHoverStart={() => setPeeled(s.name)}
              onHoverEnd={() => setPeeled((p) => (p === s.name ? null : p))}
              animate={open ? { rotateX: 0, y: -46, rotate: -6, scale: 0.96 } : { rotateX: 0, y: 0, rotate: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              aria-expanded={open}
              data-cursor="peel"
            >
              {s.name}
            </motion.button>
          </div>
        );
      })}
    </div>
  );
}
