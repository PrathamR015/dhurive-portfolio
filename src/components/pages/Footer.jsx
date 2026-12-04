import { motion } from 'framer-motion';
import { links, person } from '../../data/content.js';
import { ExtLink } from '../ui/Bits.jsx';

const ROLL = [
  ['Written & directed by', person.name],
  ['Scripts', '30 episodes and counting'],
  ['3D look-development', 'Substance Painter · Maya'],
  ['Edit', 'Premiere Pro'],
  ['Poetry', 'Last Portrait · Dandelion Sky · Metamorphosis'],
  ['Hosting', 'Media conclaves & university events'],
  ['Filmed on location in', 'Vellore, Tamil Nadu'],
  ['Languages', 'Hindi · English · French'],
  ['Special thanks', 'You, for reading this far ♡'],
];

const MARQUEE = 'Writer • Director • Poet • Performer • Editor • Storyteller • ';

export default function Footer(props) {
  return (
    <footer className="footer" {...props}>
      <div className="footer__marquee" aria-hidden="true">
        <motion.div
          className="footer__marquee-track"
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 28, ease: 'linear', repeat: Infinity }}
        >
          <span>{MARQUEE.repeat(3)}</span>
          <span>{MARQUEE.repeat(3)}</span>
        </motion.div>
      </div>

      <div className="footer__inner">
        <div className="footer__credits" aria-label="Closing credits">
          <motion.ul
            className="footer__roll"
            animate={{ y: ['0%', '-50%'] }}
            transition={{ duration: 22, ease: 'linear', repeat: Infinity }}
          >
            {[...ROLL, ...ROLL].map(([k, v], i) => (
              <li key={i} aria-hidden={i >= ROLL.length ? 'true' : undefined}>
                <small>{k}</small>
                <b>{v}</b>
              </li>
            ))}
          </motion.ul>
        </div>

        <div className="footer__end">
          <p className="footer__brand">Pinned</p>
          <p className="footer__line">That’s a wrap on Issue 01. Next issue: whatever we make together.</p>
          <ul className="footer__links">
            <li><a href={links.email}>Email</a></li>
            <li><ExtLink href={links.instagram} icon={false}>Instagram</ExtLink></li>
            <li><ExtLink href={links.linkedin} icon={false}>LinkedIn</ExtLink></li>
            <li><ExtLink href={links.youtube} icon={false}>YouTube</ExtLink></li>
            <li><ExtLink href={links.blog} icon={false}>Poetry Blog</ExtLink></li>
          </ul>
          <p className="footer__copy">© 2026 {person.name} · {person.location}</p>
        </div>
      </div>
    </footer>
  );
}
