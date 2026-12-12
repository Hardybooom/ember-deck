// Branching room map: 9 rows of rooms climbing Mount Cindervault, boss on top.
// Node kinds: battle, elite, rest, shop, treasure, boss. Edges connect a node
// to 1-2 nodes in the next row; the player picks a reachable room each step.
import { randInt } from './random.js';

export const MAP_ROWS = 9;
export const NODE_ICONS = { battle: '⚔', elite: '☠', rest: '✚', shop: '◈', treasure: '✦', boss: '♛', start: '▲' };
export const NODE_LABELS = { battle: 'Battle', elite: 'Elite', rest: 'Rest Site', shop: 'Shop', treasure: 'Treasure', boss: 'BOSS', start: 'Base Camp' };

export function generateMap(rng) {
  const rows = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    const count = r === MAP_ROWS - 1 ? 1 : randInt(rng, 2, 3);
    const row = [];
    for (let i = 0; i < count; i++) {
      let kind = 'battle';
      if (r === MAP_ROWS - 1) kind = 'boss';
      else if (r === MAP_ROWS - 2) kind = 'rest';
      else if (r >= 2) {
        const x = rng();
        if (x < 0.14) kind = 'elite';
        else if (x < 0.30) kind = 'rest';
        else if (x < 0.42) kind = 'shop';
        else if (x < 0.52) kind = 'treasure';
      }
      row.push({ id: `n${r}-${i}`, row: r, col: i, kind, next: [], visited: false });
    }
    rows.push(row);
  }
  // connect each node to the nearest 1-2 nodes above it
  for (let r = 0; r < MAP_ROWS - 1; r++) {
    const below = rows[r], above = rows[r + 1];
    for (const node of below) {
      const frac = below.length === 1 ? 0.5 : node.col / (below.length - 1);
      const targets = above
        .map((t) => ({ t, d: Math.abs((above.length === 1 ? 0.5 : t.col / (above.length - 1)) - frac) }))
        .sort((a, b) => a.d - b.d);
      node.next.push(targets[0].t.id);
      if (targets[1] && rng() < 0.55) node.next.push(targets[1].t.id);
    }
    // guarantee every node above is reachable from somewhere below
    for (const t of above) {
      if (!below.some((n) => n.next.includes(t.id))) {
        below[Math.floor(rng() * below.length)].next.push(t.id);
      }
    }
  }
  const start = { id: 'start', row: -1, col: 0, kind: 'start', next: rows[0].map((n) => n.id), visited: true };
  return { rows, start, byId: Object.fromEntries([start, ...rows.flat()].map((n) => [n.id, n])) };
}
