import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useBoard } from '../../context/BoardContext.jsx';
import { experience } from '../../data/content.js';

const ease = [0.16, 1, 0.3, 1];

export default function Credits() {
  const [open, setOpen] = useState(0);
  const { openSpread } = useBoard();

  return (
    <section id="experience" className="page credits" aria-labelledby="credits-title">
      <div className="page__inner">
        <motion.header
          className="page__head page__head--center"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease }}
        >
          <p className="kicker">Experience · The Credits</p>
          <h2 id="credits-title" className="page__title">
            Roll <em>credits.</em>
          </h2>
        </motion.header>

        <ol className="credits__list">
          {experience.map((e, i) => {
            const isOpen = open === i;
            return (
              <motion.li
                key={e.role}
                className={`credit ${isOpen ? 'is-open' : ''}`}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.7, ease, delay: i * 0.05 }}
              >
                <button
                  className="credit__row"
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  aria-expanded={isOpen}
                  aria-controls={`credit-${i}`}
                >
                  <span className="credit__role">{e.role}</span>
                  <span className="credit__dots" aria-hidden="true" />
                  <span className="credit__org">{e.org}</span>
                  <span className="credit__when">{e.when}</span>
                  <motion.span
                    className="credit__toggle"
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                    aria-hidden="true"
                  >
                    +
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`credit-${i}`}
                      className="credit__body"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease }}
                    >
                      <ul>
                        {e.points.map((p, j) => (
                          <motion.li
                            key={p}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 + j * 0.06 }}
                          >
                            {p}
                          </motion.li>
                        ))}
                      </ul>
                      {e.slug && (
                        <button className="link-btn" onClick={(ev) => openSpread(e.slug, ev.currentTarget)}>
                          Open the full story →
                        </button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
