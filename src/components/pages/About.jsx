import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { currently, languages, person } from '../../data/content.js';
import { useFinePointer, usePrefersReducedMotion } from '../../hooks/useMediaQuery.js';
import Portrait from '../ui/Portrait.jsx';
import SkillsPeel from '../ui/SkillsPeel.jsx';

const ease = [0.16, 1, 0.3, 1];
const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.8, ease },
};

export default function About() {
  return (
    <section id="about" className="page about" aria-labelledby="about-title">
      <div className="page__inner">
        <motion.header className="page__head" {...reveal}>
          <p className="kicker">About · Editor’s Letter</p>
          <h2 id="about-title" className="page__title">
            A letter from <em>the editor.</em>
          </h2>
        </motion.header>

        <div className="about__grid">
          <TiltPolaroid />

          <motion.div className="letter" {...reveal}>
            <p className="letter__dear hand">Dear reader,</p>
            <p className="letter__lead">
              Hi, I’m {person.first}: a scriptwriter and multimedia storyteller in the final year of a B.Sc. in Multimedia
              and Animation at VIT Vellore.
            </p>
            <p>
              I write micro-drama series, direct short films and live-action brand ads, and build 3D look-development
              scenes in Substance Painter and Maya. My training is in the dramatic arts, my habit is poetry (three
              anthologies and a prize so far), and most recently my job was reading Instagram Insights for a décor
              brand.
            </p>
            <p>
              This issue pins all of it in one place. Pull anything off the board and it opens into the full story.
            </p>
            <p className="letter__sign">
              With love,
              <span className="hand">{person.first} ♡</span>
            </p>

            <dl className="letter__facts">
              <div>
                <dt>Education</dt>
                <dd>
                  {person.education.degree}
                  <small>
                    {person.education.school} · {person.education.years}
                  </small>
                </dd>
              </div>
              <div>
                <dt>Based in</dt>
                <dd>{person.location}</dd>
              </div>
            </dl>
          </motion.div>
        </div>

        <div className="about__row">
          <motion.div className="currently paper" {...reveal}>
            <span className="tape tape--butter tape--top" aria-hidden="true" />
            <p className="kicker">Currently</p>
            <ul>
              {currently.map((c) => (
                <li key={c.label}>
                  <b>{c.label}</b> <span className="hand">{c.value}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div className="about__langs" {...reveal} transition={{ ...reveal.transition, delay: 0.1 }}>
            <p className="kicker">Languages</p>
            <div className="stamps stamps--lg">
              {languages.map((l, i) => (
                <motion.div
                  key={l.name}
                  className={`stamp bg-${l.tone}`}
                  initial={{ rotate: 0, y: 20, opacity: 0 }}
                  whileInView={{ rotate: (i - 1) * 4, y: 0, opacity: 1 }}
                  whileHover={{ rotate: 0, y: -6, scale: 1.05 }}
                  viewport={{ once: true }}
                  transition={{ type: 'spring', stiffness: 160, damping: 14, delay: i * 0.08 }}
                >
                  <div className="stamp__inner">
                    <b>{l.native}</b>
                    <small>{l.name}</small>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div className="about__skills" {...reveal}>
          <p className="kicker">Skills · hover or tap a sticker to peel it</p>
          <SkillsPeel />
        </motion.div>
      </div>
    </section>
  );
}

function TiltPolaroid() {
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [10, -10]), { stiffness: 150, damping: 15 });
  const ry = useSpring(useTransform(mx, [0, 1], [-12, 12]), { stiffness: 150, damping: 15 });
  const tilt = fine && !reduced;

  return (
    <motion.div
      className="about__polaroid-wrap"
      initial={{ opacity: 0, rotate: -8, y: 30 }}
      whileInView={{ opacity: 1, rotate: -3, y: 0 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 100, damping: 14 }}
    >
      <motion.div
        className="polaroid polaroid--about"
        style={tilt ? { rotateX: rx, rotateY: ry, transformPerspective: 900 } : undefined}
        onPointerMove={(e) => {
          if (!tilt) return;
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width);
          my.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          mx.set(0.5);
          my.set(0.5);
        }}
      >
        <span className="tape tape--pink tape--top" aria-hidden="true" />
        <div className="polaroid__photo">
          <Portrait />
        </div>
        <div className="polaroid__caption">
          <span className="hand">{person.name}</span>
          <small>Vellore · 2026</small>
        </div>
      </motion.div>
    </motion.div>
  );
}
