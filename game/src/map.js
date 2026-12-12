// Run map: eight floors of branching rooms ending at the Keeper.
// Node kinds are visible before you commit, so routing is a real decision.
export const NODE_KINDS = {
  battle: { icon:'⚔', label:'Battle',  color:'#e0653a' },
  elite:  { icon:'♞', label:'Elite',   color:'#c04df0' },
  event:  { icon:'?', label:'Mystery', color:'#3ab8e0' },
  rest:   { icon:'🔥', label:'Rest',    color:'#ffb347' },
  shop:   { icon:'🪙', label:'Shop',    color:'#ffd94d' },
  boss:   { icon:'🏮', label:'THE LAST KEEPER', color:'#ff4d5e' },
};

export function generateMap(rng) {
  const floors = [];
  const widths = [3, 3, 4, 3, 4, 3, 3, 1];
  for (let f = 0; f < widths.length; f++) {
    const row = [];
    for (let i = 0; i < widths[f]; i++) {
      row.push({ floor: f, index: i, kind: kindFor(f, i, rng), next: [], visited: false });
    }
    floors.push(row);
  }
  for (let f = 0; f < floors.length - 1; f++) {
    const cur = floors[f], nxt = floors[f + 1];
    cur.forEach((node, i) => {
      const center = Math.round(i * (nxt.length - 1) / Math.max(1, cur.length - 1));
      for (const j of [center - 1, center, center + 1]) {
        if (j >= 0 && j < nxt.length && rng() < 0.78) node.next.push(j);
      }
      if (!node.next.length) node.next.push(Math.min(nxt.length - 1, Math.max(0, center)));
      node.next = [...new Set(node.next)].sort((a, b) => a - b);
    });
    // Guarantee every next-floor room is reachable from somewhere.
    nxt.forEach((node, j) => {
      if (!cur.some(n => n.next.includes(j))) {
        const from = cur[Math.min(cur.length - 1, Math.max(0, Math.round(j * (cur.length - 1) / Math.max(1, nxt.length - 1))))];
        from.next.push(j);
        from.next.sort((a, b) => a - b);
      }
    });
  }
  return floors;
}

function kindFor(floor, index, rng) {
  if (floor === 7) return 'boss';
  if (floor === 0) return 'battle';
  if (floor === 6) return index === 1 ? 'rest' : (rng() < 0.5 ? 'elite' : 'battle');
  const roll = rng();
  if (floor >= 2 && roll < 0.16) return 'elite';
  if (roll < 0.34) return 'event';
  if (roll < 0.46) return 'rest';
  if (roll < 0.58) return 'shop';
  return 'battle';
}

export function reachableNodes(map, position) {
  if (!position) return map[0].map((_, i) => i);
  if (position.floor >= map.length - 1) return [];
  return map[position.floor][position.index].next;
}
