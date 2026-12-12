// Enemy roster for Ember Deck. Moves drive the intent shown above each enemy:
// atk (damage), atkMulti (hits x damage), defend (gain block), buff (strength),
// debuff (apply weak to player), burn (apply burn to player).
export const ENEMIES = [
  { id: 'cinderimp', name: 'Cinder Imp', hp: [24, 30], art: 'imp', tier: 1,
    moves: [ { type: 'atk', dmg: 6, w: 3 }, { type: 'atk', dmg: 9, w: 2 }, { type: 'debuff', weak: 1, w: 1 } ] },
  { id: 'ashslime', name: 'Ash Slime', hp: [30, 38], art: 'slime', tier: 1,
    moves: [ { type: 'atk', dmg: 7, w: 3 }, { type: 'defend', block: 8, w: 2 }, { type: 'buff', str: 2, w: 1 } ] },
  { id: 'coalbat', name: 'Coal Bat', hp: [20, 26], art: 'bat', tier: 1,
    moves: [ { type: 'atkMulti', dmg: 3, hits: 2, w: 3 }, { type: 'atk', dmg: 5, w: 2 } ] },
  { id: 'smokewraith', name: 'Smoke Wraith', hp: [34, 42], art: 'wraith', tier: 2,
    moves: [ { type: 'atk', dmg: 10, w: 3 }, { type: 'debuff', weak: 2, w: 2 }, { type: 'atkMulti', dmg: 4, hits: 2, w: 2 } ] },
  { id: 'obsidiangolem', name: 'Obsidian Golem', hp: [48, 58], art: 'golem', tier: 2,
    moves: [ { type: 'atk', dmg: 13, w: 3 }, { type: 'defend', block: 12, w: 2 }, { type: 'buff', str: 3, w: 1 } ] },
  { id: 'magmahound', name: 'Magma Hound', hp: [38, 46], art: 'hound', tier: 2,
    moves: [ { type: 'atkMulti', dmg: 5, hits: 2, w: 3 }, { type: 'burn', burn: 2, w: 2 }, { type: 'atk', dmg: 11, w: 2 } ] },
  // elites
  { id: 'flameknight', name: 'Flame Knight', hp: [78, 88], art: 'knight', tier: 3, elite: true,
    moves: [ { type: 'atk', dmg: 14, w: 3 }, { type: 'atkMulti', dmg: 6, hits: 2, w: 2 }, { type: 'defend', block: 14, w: 2 }, { type: 'buff', str: 2, w: 1 } ] },
  { id: 'ashwyrm', name: 'Ash Wyrm', hp: [86, 96], art: 'wyrm', tier: 3, elite: true,
    moves: [ { type: 'atk', dmg: 16, w: 3 }, { type: 'burn', burn: 3, w: 2 }, { type: 'atkMulti', dmg: 5, hits: 3, w: 2 } ] },
  // boss
  { id: 'cindervault', name: 'Cindervault, the Sleeping Caldera', hp: [150, 150], art: 'boss', tier: 4, boss: true,
    moves: [ { type: 'atk', dmg: 18, w: 3 }, { type: 'atkMulti', dmg: 7, hits: 3, w: 2 }, { type: 'buff', str: 3, w: 1 }, { type: 'burn', burn: 3, w: 2 }, { type: 'defend', block: 20, w: 1 } ] },
];

export function enemyById(id) { return ENEMIES.find((e) => e.id === id); }

// Encounter tables by map row depth (0 = first fights, higher = deeper).
export function encounterFor(rng, depth, kind) {
  const roll = (arr) => arr[Math.floor(rng() * arr.length)];
  if (kind === 'boss') return ['cindervault'];
  if (kind === 'elite') return [roll(['flameknight', 'ashwyrm'])];
  if (depth <= 2) return [roll(['cinderimp', 'ashslime', 'coalbat'])];
  if (depth <= 5) return roll([['cinderimp', 'coalbat'], ['ashslime'], ['smokewraith'], ['coalbat', 'coalbat'], ['magmahound']]);
  return roll([['smokewraith', 'cinderimp'], ['obsidiangolem'], ['magmahound', 'coalbat'], ['smokewraith', 'smokewraith'], ['obsidiangolem', 'coalbat']]);
}
