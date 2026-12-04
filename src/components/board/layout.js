import { BOARD } from '../../data/content.js';
import { isItemActive } from '../../context/BoardContext.jsx';

const MID = BOARD.width / 2;
const CLUSTER_W = 980;
const GAP = 40;
const TOP = 130;

/**
 * Messy-mode targets (design px). With no role/filter every item sits at its
 * pinned position. Otherwise active items gather, straightened, in a centred
 * cluster and the rest drift to the edges and dim (PRD 7.2).
 */
export function computeMessyLayout(items, { role, filter, featured, overrides }) {
  const out = {};
  const focus = role !== 'all' || filter !== 'all';

  if (!focus) {
    items.forEach((it) => {
      const b = it.board;
      out[it.id] = { x: b.x, y: b.y, rotate: b.rotate, scale: 1, opacity: 1, active: true };
    });
  } else {
    const active = items
      .filter((it) => isItemActive(it, role, filter))
      .sort((a, b) => (a.id === featured ? -1 : b.id === featured ? 1 : a.board.y - b.board.y || a.board.x - b.board.x));

    // Pack active items into centred rows.
    const rows = [];
    let row = [];
    let rowW = 0;
    active.forEach((it) => {
      const w = it.board.w;
      if (row.length && rowW + GAP + w > CLUSTER_W) {
        rows.push(row);
        row = [];
        rowW = 0;
      }
      rowW += (row.length ? GAP : 0) + w;
      row.push(it);
    });
    if (row.length) rows.push(row);

    let y = TOP;
    rows.forEach((r, ri) => {
      const total = r.reduce((s, it) => s + it.board.w, 0) + GAP * (r.length - 1);
      let x = MID - total / 2;
      const rowH = Math.max(...r.map((it) => it.board.h));
      r.forEach((it, i) => {
        const jitter = ((i + ri) % 2 ? 1 : -1) * 10;
        out[it.id] = {
          x,
          y: y + (rowH - it.board.h) / 2 + jitter,
          rotate: it.board.rotate * 0.25,
          scale: 1.03,
          opacity: 1,
          active: true,
        };
        x += it.board.w + GAP;
      });
      y += rowH + GAP + 10;
    });

    items.forEach((it) => {
      if (out[it.id]) return;
      const b = it.board;
      const left = b.x + b.w / 2 < MID;
      out[it.id] = {
        x: left ? -b.w * 0.42 : BOARD.width - b.w * 0.58,
        y: b.y,
        rotate: b.rotate * 1.6 + (left ? -4 : 4),
        scale: 0.88,
        opacity: 0.35,
        active: false,
      };
    });
  }

  Object.entries(overrides || {}).forEach(([id, p]) => {
    if (out[id]) out[id] = { ...out[id], x: p.x, y: p.y };
  });
  return out;
}

export function boardHeight(items, layout) {
  let max = BOARD.height;
  items.forEach((it) => {
    const p = layout[it.id];
    if (p) max = Math.max(max, p.y + it.board.h + 80);
  });
  return max;
}
