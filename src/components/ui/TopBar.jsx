import { motion, LayoutGroup } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { useBoard } from '../../context/BoardContext.jsx';
import { roles } from '../../data/content.js';
import { Download, Heart } from './Icons.jsx';

const NAV = [
  { key: 'board', label: 'Board', path: '/' },
  { key: 'about', label: 'About', path: '/about' },
  { key: 'experience', label: 'Experience', path: '/experience' },
  { key: 'contact', label: 'Contact', path: '/contact' },
];

export default function TopBar() {
  const { goTo, cvHref, entered, leave } = useBoard();
  const { pathname } = useLocation();
  const current = NAV.find((n) => n.path === pathname)?.key || 'board';

  return (
    <motion.header
      className="topbar"
      initial={false}
      inert={entered ? undefined : true}
      animate={entered ? { y: 0, opacity: 1 } : { y: -30, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 120, damping: 18, delay: entered ? 0.35 : 0 }}
    >
      <nav className="topbar__nav" aria-label="Contents">
        <button
          className="topbar__brand"
          onClick={leave}
          aria-label="Dhruvie Khanna, back to the opening screen"
          title="Back to the opening screen"
        >
          <span className="topbar__brand-word">DK</span>
          <span className="topbar__brand-issue">Dhruvie Khanna</span>
        </button>
        <LayoutGroup id="nav">
          <ul className="topbar__links">
            {NAV.map((n) => (
              <li key={n.key}>
                <button
                  className={`topbar__link ${current === n.key ? 'is-active' : ''}`}
                  aria-current={current === n.key ? 'page' : undefined}
                  onClick={() => goTo(n.key)}
                >
                  {current === n.key && (
                    <motion.span layoutId="nav-dot" className="topbar__dot" transition={{ type: 'spring', stiffness: 300, damping: 26 }} />
                  )}
                  {n.label}
                </button>
              </li>
            ))}
          </ul>
        </LayoutGroup>
        <div className="topbar__actions">
          <a className="btn btn--ghost btn--sm" href={cvHref} download>
            <Download /> <span className="hide-sm">Download CV</span>
          </a>
          <button className="btn btn--cherry btn--sm" onClick={() => goTo('contact')}>
            <Heart size={16} filled /> Contact me
          </button>
        </div>
      </nav>
      <RoleSwitcher />
    </motion.header>
  );
}

export function RoleSwitcher() {
  const { role, setRole } = useBoard();
  const options = [...roles, { key: 'all', label: 'All', short: 'All' }];
  return (
    <div className="roles" role="group" aria-label="I’m hiring a…">
      <LayoutGroup id="roles">
        <div className="roles__track">
          <span className="roles__label" aria-hidden="true">I’m hiring a…</span>
          {options.map((r) => {
            const active = role === r.key;
            return (
              <button
                key={r.key}
                className={`roles__pill ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() => setRole(r.key)}
              >
                {active && (
                  <motion.span
                    layoutId="role-pill"
                    className="roles__bg"
                    transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                  />
                )}
                <span className="roles__text">{r.label}</span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>
    </div>
  );
}
