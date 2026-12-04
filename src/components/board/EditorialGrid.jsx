import { useLayoutEffect, useRef, useState } from 'react';
import { animate, AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { isItemActive, useBoard } from '../../context/BoardContext.jsx';
import { filters, interludes, items, sections } from '../../data/content.js';
import { CountUp } from '../../hooks/useCountUp.jsx';
import ItemArt from './ItemArt.jsx';

const sectionOf = (it) => it.categories[0] || 'extra';

/** Lead feature (7 cols) + two side tiles (5), then rows of 4 with a balanced last row. */
function tileSize(list, i, featured) {
  const lead = list.length > 2 && (list[0].size === 'L' || list[0].id === featured);
  if (lead && i === 0) return 'L';
  if (lead && i < 3) return 'side';
  const start = lead ? 3 : 0;
  const rest = list.length - start;
  const lastRow = rest % 3 || 3;
  if (i - start < rest - lastRow) return 'M';
  return lastRow === 1 ? 'solo' : lastRow === 2 ? 'half' : 'M';
}
const catLabel = (key) => filters.find((f) => f.key === key)?.label || 'Extra';

/**
 * "Tidy Up": the same objects, snapped into a 12-column magazine grid with
 * numbered labels, section dividers, pull quotes and big numbers (PRD 7.4).
 */
export default function EditorialGrid() {
  const { role, filter, roleInfo } = useBoard();

  const visible = items.filter(
    (it) => it.id !== 'hero-id' && (filter === 'all' || it.categories.includes(filter))
  );

  const grouped = sections
    .map((sec) => {
      const list = visible
        .filter((it) => sectionOf(it) === sec.key)
        .sort((a, b) => {
          const ra = isItemActive(a, role, 'all') ? 0 : 1;
          const rb = isItemActive(b, role, 'all') ? 0 : 1;
          if (a.id === roleInfo.featured) return -1;
          if (b.id === roleInfo.featured) return 1;
          return ra - rb;
        });
      return { ...sec, list };
    })
    .filter((sec) => sec.list.length);

  // Role-relevant sections first.
  if (role !== 'all') {
    grouped.sort((a, b) => {
      const sa = a.list.some((it) => it.roles.includes(role)) ? 0 : 1;
      const sb = b.list.some((it) => it.roles.includes(role)) ? 0 : 1;
      return sa - sb;
    });
  }

  let n = 0;
  return (
    <LayoutGroup id="editorial">
      <div className="editorial">
        <AnimatePresence initial={false} mode="popLayout">
          {grouped.map((sec, si) => (
            <motion.section
              key={sec.key}
              layout="position"
              className="ed-section"
              aria-labelledby={`ed-${sec.key}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            >
              <header className="ed-section__head">
                <span className="ed-section__num">{String(si + 1).padStart(2, '0')}</span>
                <h3 id={`ed-${sec.key}`} className="ed-section__title">{sec.title}</h3>
                <span className="ed-section__kicker">{sec.kicker}</span>
              </header>
              <div className="ed-section__grid">
                <AnimatePresence initial={false} mode="popLayout">
                  {sec.list.map((it, i) => {
                    n += 1;
                    const dim = !isItemActive(it, role, 'all');
                    const size = tileSize(sec.list, i, roleInfo.featured);
                    return <Tile key={it.id} item={it} num={n} size={size} dim={dim} cat={sec.key} />;
                  })}
                </AnimatePresence>
              </div>
              {interludes[sec.key] && <Interlude data={interludes[sec.key]} />}
            </motion.section>
          ))}
        </AnimatePresence>
        {!grouped.length && <p className="editorial__empty hand">Nothing pinned here yet.</p>}
      </div>
    </LayoutGroup>
  );
}

function Tile({ item, num, size, dim, cat }) {
  const { openSpread, goTo, flipRects, reduced } = useBoard();
  const artRef = useRef(null);
  // Tiles arriving from the messy board fly in (FLIP) instead of fading.
  const [isFlip] = useState(() => flipRects.current.has(item.id) && !reduced);

  useLayoutEffect(() => {
    const prev = flipRects.current.get(item.id);
    const el = artRef.current;
    if (!prev || !el || reduced) return;
    const r = el.getBoundingClientRect();
    const dx = prev.cx - (r.left + r.width / 2);
    const dy = prev.cy - (r.top + r.height / 2);
    const sc = prev.w / el.offsetWidth;
    const a = animate(
      el,
      { x: [dx, 0], y: [dy, 0], scale: [sc, 1], rotate: [prev.rotate, 0] },
      { type: 'spring', stiffness: 120, damping: 16 }
    );
    return () => a.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = (e) => {
    if (item.action) goTo(item.action);
    else openSpread(item.slug, e.currentTarget);
  };

  const label = `${String(num).padStart(2, '0')} · ${catLabel(cat)} · ${item.title}`;

  return (
    <motion.article
      layout="position"
      className={`tile tile--${size} ${dim ? 'is-dim' : ''}`}
      initial={isFlip ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: dim ? 0.45 : 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 120, damping: 16 }}
    >
      <button
        className="tile__media"
        onClick={open}
        data-cursor="open"
        aria-label={`${label}. ${item.action ? `Go to ${item.action}` : 'Open story'}`}
        style={{ '--wem': item.board.w / 16, '--hem': item.board.h / 16 }}
      >
        <span className="tile__art" ref={artRef} data-flip-id={item.id} data-flip-rotate="0">
          <ItemArt item={item} context="tile" />
        </span>
      </button>
      <motion.div
        className="tile__text"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.4 }}
      >
        <p className="tile__label">{label}</p>
        {item.caption && <p className="tile__cap">{item.caption}</p>}
      </motion.div>
    </motion.article>
  );
}

function Interlude({ data }) {
  if (data.type === 'quote') {
    return (
      <motion.blockquote
        className="pull-quote"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10%' }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <p>“{data.text}”</p>
        <cite>{data.by}</cite>
      </motion.blockquote>
    );
  }
  const list = data.type === 'numbers' ? data.items : [data];
  return (
    <div className="big-numbers">
      {list.map((d) => (
        <motion.div
          key={d.label}
          className="big-number"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-10%' }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <CountUp to={d.value} suffix={d.suffix || ''} className="big-number__value" />
          <span className="big-number__label">{d.label}</span>
        </motion.div>
      ))}
    </div>
  );
}
