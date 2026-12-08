import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { allRole, cv, roles } from '../data/content.js';
import { useIsMobile, usePrefersReducedMotion } from '../hooks/useMediaQuery.js';

const BoardContext = createContext(null);

const ROLE_KEYS = roles.map((r) => r.key);
const ss = {
  get(k) {
    try { return sessionStorage.getItem(k); } catch { return null; }
  },
  set(k, v) {
    try { sessionStorage.setItem(k, v); } catch { /* private mode */ }
  },
};

export function isItemActive(item, role, filter) {
  const roleOk = role === 'all' || item.roles.includes('*') || item.roles.includes(role);
  const filterOk = filter === 'all' || item.categories.includes(filter);
  return roleOk && filterOk;
}

export function BoardProvider({ children }) {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();
  const reduced = usePrefersReducedMotion();

  // ---- role (URL state, FR-2) ----
  const rawRole = params.get('role');
  const role = ROLE_KEYS.includes(rawRole) ? rawRole : 'all';
  const roleInfo = roles.find((r) => r.key === role) || allRole;
  const setRole = useCallback(
    (key) => {
      setParams(
        (p) => {
          const next = new URLSearchParams(p);
          if (key === 'all') next.delete('role');
          else next.set('role', key);
          return next;
        },
        { replace: true, preventScrollReset: true }
      );
    },
    [setParams]
  );

  // ---- filter ----
  const [filter, setFilter] = useState('all');

  // ---- mode (session, FR-5) ----
  const [modePref, setModePref] = useState(() => ss.get('pinned:mode'));
  const defaultMode = reduced ? 'editorial' : 'messy';
  const mode = isMobile ? 'editorial' : modePref || defaultMode;

  // FLIP registry: rects captured right before the mode flips.
  const flipRects = useRef(new Map());
  const captureRects = useCallback(() => {
    const map = new Map();
    document.querySelectorAll('[data-flip-id]').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
      map.set(el.dataset.flipId, {
        cx: r.left + r.width / 2,
        cy: r.top + r.height / 2,
        w: el.offsetWidth,
        rotate: Number(el.dataset.flipRotate || 0),
      });
    });
    flipRects.current = map;
    // Rects are only valid for the very next mount.
    setTimeout(() => flipRects.current.clear(), 900);
  }, []);

  const setMode = useCallback(
    (m) => {
      captureRects();
      ss.set('pinned:mode', m);
      setModePref(m);
    },
    [captureRects]
  );

  // ---- dragged positions, per layout (session memory only) ----
  const [overrides, setOverrides] = useState({});
  const layoutKey = `${role}|${filter}`;
  const setPosition = useCallback(
    (id, pos) =>
      setOverrides((o) => ({ ...o, [layoutKey]: { ...(o[layoutKey] || {}), [id]: pos } })),
    [layoutKey]
  );
  const [zTop, setZTop] = useState([]);
  const bringToFront = useCallback(
    (id) => setZTop((z) => (z[z.length - 1] === id ? z : [...z.filter((x) => x !== id), id])),
    []
  );
  const [resetKey, setResetKey] = useState(0);
  const resetBoard = useCallback(() => {
    setOverrides({});
    setZTop([]);
    setResetKey((k) => k + 1);
  }, []);

  // ---- cover ----
  const [entered, setEnteredState] = useState(() => {
    if (ss.get('pinned:entered')) return true;
    return location.pathname !== '/' || Boolean(rawRole);
  });
  const enter = useCallback(() => {
    ss.set('pinned:entered', '1');
    setEnteredState(true);
  }, []);
  /** Back to the opening screen (route back from the board). */
  const leave = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setEnteredState(false);
  }, []);

  // ---- spreads ----
  const spreadOrigin = useRef(null);
  const openSpread = useCallback(
    (slug, el) => {
      if (el) {
        const r = el.getBoundingClientRect();
        spreadOrigin.current = { x: r.left, y: r.top, w: r.width, h: r.height };
      } else spreadOrigin.current = null;
      navigate({ pathname: `/work/${slug}`, search: location.search }, { preventScrollReset: true });
    },
    [navigate, location.search]
  );

  const goTo = useCallback(
    (section) =>
      navigate(
        { pathname: section === 'board' ? '/' : `/${section}`, search: location.search },
        { state: { scroll: section } }
      ),
    [navigate, location.search]
  );

  useEffect(() => {
    document.documentElement.dataset.mode = mode;
  }, [mode]);

  const value = useMemo(
    () => ({
      role, roleInfo, setRole,
      filter, setFilter,
      mode, setMode, isMobile, reduced,
      overrides: overrides[layoutKey] || {}, setPosition,
      zTop, bringToFront, resetBoard, resetKey,
      flipRects,
      entered, enter, leave,
      spreadOrigin, openSpread, goTo,
      cvHref: cv[role] || cv.all,
    }),
    [role, roleInfo, setRole, filter, mode, setMode, isMobile, reduced, overrides, layoutKey,
      setPosition, zTop, bringToFront, resetBoard, resetKey, entered, enter, leave, openSpread, goTo]
  );

  return <BoardContext.Provider value={value}>{children}</BoardContext.Provider>;
}

export const useBoard = () => useContext(BoardContext);
