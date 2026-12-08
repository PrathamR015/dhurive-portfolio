import { lazy, Suspense, useEffect, useLayoutEffect } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { useLocation, useMatch } from 'react-router-dom';
import { BoardProvider, useBoard } from './context/BoardContext.jsx';
import { items } from './data/content.js';
import Intro from './components/intro/Intro.jsx';
import TopBar from './components/ui/TopBar.jsx';
import Cursor from './components/ui/Cursor.jsx';
import Board from './components/board/Board.jsx';
import About from './components/pages/About.jsx';
import Credits from './components/pages/Credits.jsx';
import Contact from './components/pages/Contact.jsx';
import Footer from './components/pages/Footer.jsx';

const Spread = lazy(() => import('./components/spread/Spread.jsx'));

const SECTION_IDS = { '/about': 'about', '/experience': 'experience', '/contact': 'contact' };

function Shell() {
  const { entered, enter } = useBoard();
  const location = useLocation();
  const match = useMatch('/work/:slug');
  const spreadItem = match ? items.find((i) => i.slug === match.params.slug && !i.action) : null;

  // Route → section scroll (/about, /experience, /contact, or "Board").
  useEffect(() => {
    if (!entered) return;
    const id = SECTION_IDS[location.pathname] || location.state?.scroll;
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    const t = setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    return () => clearTimeout(t);
  }, [location.pathname, location.state, location.key, entered]);

  // The pre-JS intro backdrop (index.html) is only for the first paint.
  useLayoutEffect(() => {
    document.documentElement.classList.remove('intro-boot');
    if (entered) document.documentElement.classList.remove('intro-open');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Lock page scroll under the intro and open spreads.
  useEffect(() => {
    const lock = !entered || Boolean(spreadItem);
    document.documentElement.classList.toggle('is-locked', lock);
  }, [entered, spreadItem]);

  return (
    <>
      <a className="skip-link" href="#board" onClick={() => !entered && enter()}>
        Skip to the board
      </a>
      <Cursor />
      <AnimatePresence>{!entered && <Intro key="intro" />}</AnimatePresence>
      <TopBar />
      <main id="main" inert={!entered || Boolean(spreadItem) ? true : undefined}>
        <Board />
        <About />
        <Credits />
        <Contact />
      </main>
      <Footer inert={!entered || Boolean(spreadItem) ? true : undefined} />
      <Suspense fallback={null}>
        <AnimatePresence>
          {spreadItem && <Spread key={spreadItem.slug} item={spreadItem} />}
        </AnimatePresence>
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <BoardProvider>
      <MotionConfig reducedMotion="user" transition={{ type: 'spring', stiffness: 120, damping: 14 }}>
        <Shell />
      </MotionConfig>
    </BoardProvider>
  );
}
