import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue } from 'framer-motion';
import { useBoard } from '../../context/BoardContext.jsx';
import ItemArt from './ItemArt.jsx';

const SPRING = { type: 'spring', stiffness: 120, damping: 14 };

/**
 * One pinned object. Position, rotation, scale and opacity are motion values
 * driven imperatively so drag, intro drop, role/filter moves and the
 * editorial FLIP all share the same transforms (transform + opacity only).
 */
export default function BoardItem({ item, target, s, index, intro, bounds, z }) {
  const { openSpread, goTo, setPosition, bringToFront, flipRects, reduced, isMobile } = useBoard();
  const ref = useRef(null);
  const x = useMotionValue(target.x * s);
  const y = useMotionValue(target.y * s);
  const rotate = useMotionValue(target.rotate);
  const scale = useMotionValue(target.scale);
  const opacity = useMotionValue(target.opacity);
  const [dragging, setDragging] = useState(false);
  const dragged = useRef(false);
  const mountedAt = useRef(performance.now());

  // Starting pose: fly in from the editorial tile (FLIP), drop in, or appear.
  useLayoutEffect(() => {
    const prev = flipRects.current.get(item.id);
    const el = ref.current;
    if (prev && el) {
      const r = el.getBoundingClientRect();
      // DOM still shows the target pose here, so this stays idempotent.
      x.set(target.x * s + prev.cx - (r.left + r.width / 2));
      y.set(target.y * s + prev.cy - (r.top + r.height / 2));
      scale.set(prev.w / el.offsetWidth);
      rotate.set(0);
    } else if (intro && !reduced) {
      y.set((target.y - 160) * s);
      rotate.set(target.rotate * 3 + (index % 2 ? 8 : -8));
      scale.set(1.18);
      opacity.set(0);
    } else {
      opacity.set(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Animate toward the target whenever it changes.
  const tx = target.x * s;
  const ty = target.y * s;
  useEffect(() => {
    // Remaining intro stagger (time-based, so re-runs don't restart it).
    const elapsed = (performance.now() - mountedAt.current) / 1000;
    const delay = intro ? Math.max(0, 0.45 + index * 0.05 - elapsed) : 0;
    const t = reduced ? { duration: 0 } : { ...SPRING, delay };
    const fade = reduced ? { duration: 0.2 } : { duration: 0.35, delay };
    const anims = [
      animate(x, tx, t),
      animate(y, ty, t),
      animate(rotate, target.rotate, t),
      animate(scale, target.scale, t),
      animate(opacity, target.opacity, fade),
    ];
    return () => anims.forEach((a) => a.stop());
  }, [tx, ty, target.rotate, target.scale, target.opacity, intro, index, reduced, x, y, rotate, scale, opacity]);

  const open = () => {
    if (item.action) goTo(item.action);
    else openSpread(item.slug, ref.current);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open();
      return;
    }
    const step = e.shiftKey ? 40 : 12;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (d) {
      e.preventDefault();
      bringToFront(item.id);
      setPosition(item.id, { x: target.x + d[0], y: target.y + d[1] });
    }
  };

  const canDrag = !reduced && !isMobile;

  return (
    <motion.div
      ref={ref}
      className={`board-item ${dragging ? 'is-dragging' : ''} ${target.active ? '' : 'is-dim'}`}
      style={{ x, y, rotate, scale, opacity, zIndex: z, fontSize: 'inherit' }}
      data-flip-id={item.id}
      data-flip-rotate={target.rotate}
      data-cursor={canDrag ? 'drag' : 'open'}
      drag={canDrag}
      dragMomentum={false}
      dragElastic={0.12}
      // Numeric bounds (not a ref): ref constraints re-clamp on window resize
      // and can cancel an in-flight intro animation.
      dragConstraints={{
        left: -item.board.w * 0.3 * s,
        right: bounds.w - item.board.w * 0.7 * s,
        top: -10 * s,
        bottom: bounds.h - item.board.h * 0.5 * s,
      }}
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
        setDragging(true);
        bringToFront(item.id);
      }}
      onDragEnd={() => {
        setDragging(false);
        setPosition(item.id, { x: x.get() / s, y: y.get() / s });
      }}
      onClick={() => {
        if (!dragged.current) open();
      }}
      onKeyDown={onKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`${item.title}. ${item.caption || ''}. ${item.action ? `Go to ${item.action}` : 'Open story'}`}
    >
      <span className="board-item__shadow" aria-hidden="true" />
      <motion.div
        className="board-item__inner"
        animate={{ rotate: dragging ? -target.rotate : 0, scale: dragging ? 1.05 : 1 }}
        whileHover={dragging || reduced ? undefined : { rotate: [0, -1.5, 1.5, 0], transition: { duration: 0.5 } }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        <ItemArt item={item} />
      </motion.div>
    </motion.div>
  );
}
