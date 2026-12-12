// Card pool for Ember Deck. Every card is original: name, art key and effect.
// kind: attack | skill | power. target: enemy | all | self.
// fx keys are read by combat.js: dmg, hits, block, draw, energy, burn, weak,
// vuln, str, heal, exhaustSelf, retain (keep in hand), power (permanent).
export const CARDS = [
  // --- starter deck ---
  { id: 'spark',      name: 'Spark Jab',      cost: 1, kind: 'attack', target: 'enemy', art: 'spark',   rarity: 'starter', text: 'Deal <b>6</b> damage.', fx: { dmg: 6 }, up: { text: 'Deal <b>9</b> damage.', fx: { dmg: 9 } } },
  { id: 'emberguard', name: 'Ember Guard',    cost: 1, kind: 'skill',  target: 'self',  art: 'shield',  rarity: 'starter', text: 'Gain <b>6</b> Block.', fx: { block: 6 }, up: { text: 'Gain <b>9</b> Block.', fx: { block: 9 } } },
  { id: 'kindle',     name: 'Kindle',         cost: 0, kind: 'skill',  target: 'enemy', art: 'flame',   rarity: 'starter', text: 'Apply <b>2</b> Burn.', fx: { burn: 2 }, up: { text: 'Apply <b>3</b> Burn.', fx: { burn: 3 } } },
  // --- common rewards ---
  { id: 'cinderarc',  name: 'Cinder Arc',     cost: 1, kind: 'attack', target: 'enemy', art: 'arc',     rarity: 'common', text: 'Deal <b>5</b> damage. Apply <b>1</b> Burn.', fx: { dmg: 5, burn: 1 }, up: { text: 'Deal <b>7</b> damage. Apply <b>2</b> Burn.', fx: { dmg: 7, burn: 2 } } },
  { id: 'ashveil',    name: 'Ash Veil',       cost: 1, kind: 'skill',  target: 'self',  art: 'veil',    rarity: 'common', text: 'Gain <b>4</b> Block. Draw <b>1</b> card.', fx: { block: 4, draw: 1 }, up: { text: 'Gain <b>6</b> Block. Draw <b>1</b> card.', fx: { block: 6, draw: 1 } } },
  { id: 'smokescreen',name: 'Smoke Screen',   cost: 1, kind: 'skill',  target: 'enemy', art: 'smoke',   rarity: 'common', text: 'Apply <b>2</b> Weak.', fx: { weak: 2 }, up: { text: 'Apply <b>3</b> Weak.', fx: { weak: 3 } } },
  { id: 'twinflames', name: 'Twin Flames',    cost: 1, kind: 'attack', target: 'enemy', art: 'twin',    rarity: 'common', text: 'Deal <b>4</b> damage twice.', fx: { dmg: 4, hits: 2 }, up: { text: 'Deal <b>5</b> damage twice.', fx: { dmg: 5, hits: 2 } } },
  { id: 'coalstep',   name: 'Coal Step',      cost: 0, kind: 'skill',  target: 'self',  art: 'step',    rarity: 'common', text: 'Gain <b>3</b> Block. Draw <b>1</b> card.', fx: { block: 3, draw: 1 }, up: { text: 'Gain <b>5</b> Block. Draw <b>1</b> card.', fx: { block: 5, draw: 1 } } },
  { id: 'slagthrow',  name: 'Slag Throw',     cost: 1, kind: 'attack', target: 'enemy', art: 'rock',    rarity: 'common', text: 'Deal <b>8</b> damage. Apply <b>1</b> Vulnerable.', fx: { dmg: 8, vuln: 1 }, up: { text: 'Deal <b>11</b> damage. Apply <b>1</b> Vulnerable.', fx: { dmg: 11, vuln: 1 } } },
  { id: 'hearth',     name: 'Hearth Glow',    cost: 1, kind: 'skill',  target: 'self',  art: 'hearth',  rarity: 'common', text: 'Heal <b>4</b> HP. Exhaust.', fx: { heal: 4, exhaustSelf: true }, up: { text: 'Heal <b>7</b> HP. Exhaust.', fx: { heal: 7, exhaustSelf: true } } },
  // --- uncommon ---
  { id: 'wildfire',   name: 'Wildfire',       cost: 2, kind: 'attack', target: 'all',   art: 'wild',    rarity: 'uncommon', text: 'Deal <b>7</b> damage to ALL enemies. Apply <b>1</b> Burn.', fx: { dmg: 7, burn: 1 }, up: { text: 'Deal <b>10</b> damage to ALL enemies. Apply <b>1</b> Burn.', fx: { dmg: 10, burn: 1 } } },
  { id: 'obsidian',   name: 'Obsidian Wall',  cost: 2, kind: 'skill',  target: 'self',  art: 'wall',    rarity: 'uncommon', text: 'Gain <b>13</b> Block.', fx: { block: 13 }, up: { text: 'Gain <b>17</b> Block.', fx: { block: 17 } } },
  { id: 'stoke',      name: 'Stoke the Fire', cost: 1, kind: 'skill',  target: 'self',  art: 'stoke',   rarity: 'uncommon', text: 'Gain <b>1</b> Energy. Draw <b>1</b> card.', fx: { energy: 1, draw: 1 }, up: { text: 'Gain <b>1</b> Energy. Draw <b>2</b> cards.', fx: { energy: 1, draw: 2 } } },
  { id: 'brand',      name: 'Searing Brand',  cost: 1, kind: 'skill',  target: 'enemy', art: 'brand',   rarity: 'uncommon', text: 'Apply <b>2</b> Vulnerable and <b>2</b> Burn.', fx: { vuln: 2, burn: 2 }, up: { text: 'Apply <b>3</b> Vulnerable and <b>2</b> Burn.', fx: { vuln: 3, burn: 2 } } },
  { id: 'flurry',     name: 'Ember Flurry',   cost: 2, kind: 'attack', target: 'enemy', art: 'flurry',  rarity: 'uncommon', text: 'Deal <b>3</b> damage <b>4</b> times.', fx: { dmg: 3, hits: 4 }, up: { text: 'Deal <b>4</b> damage <b>4</b> times.', fx: { dmg: 4, hits: 4 } } },
  { id: 'backdraft',  name: 'Backdraft',      cost: 1, kind: 'attack', target: 'enemy', art: 'draft',   rarity: 'uncommon', text: 'Deal <b>9</b> damage. Gain <b>5</b> Block.', fx: { dmg: 9, block: 5 }, up: { text: 'Deal <b>12</b> damage. Gain <b>7</b> Block.', fx: { dmg: 12, block: 7 } } },
  // --- rare / powers ---
  { id: 'pyreheart',  name: 'Pyre Heart',     cost: 2, kind: 'power',  target: 'self',  art: 'heart',   rarity: 'rare', text: '<b>Power:</b> Gain <b>2</b> Strength.', fx: { power: 'str2' }, up: { text: '<b>Power:</b> Gain <b>3</b> Strength.', fx: { power: 'str3' } } },
  { id: 'livingflame',name: 'Living Flame',   cost: 2, kind: 'power',  target: 'self',  art: 'living',  rarity: 'rare', text: '<b>Power:</b> At turn start, apply <b>1</b> Burn to ALL enemies.', fx: { power: 'burnall1' }, up: { text: '<b>Power:</b> At turn start, apply <b>2</b> Burn to ALL enemies.', fx: { power: 'burnall2' } } },
  { id: 'magmasurge', name: 'Magma Surge',    cost: 3, kind: 'attack', target: 'all',   art: 'magma',   rarity: 'rare', text: 'Deal <b>16</b> damage to ALL enemies.', fx: { dmg: 16 }, up: { text: 'Deal <b>22</b> damage to ALL enemies.', fx: { dmg: 22 } } },
  { id: 'phoenix',    name: 'Phoenix Rising', cost: 2, kind: 'skill',  target: 'self',  art: 'phoenix', rarity: 'rare', text: 'Heal <b>10</b> HP. Draw <b>2</b> cards. Exhaust.', fx: { heal: 10, draw: 2, exhaustSelf: true }, up: { text: 'Heal <b>14</b> HP. Draw <b>2</b> cards. Exhaust.', fx: { heal: 14, draw: 2, exhaustSelf: true } } },
  { id: 'inferno',    name: 'Inferno',        cost: 2, kind: 'attack', target: 'enemy', art: 'inferno', rarity: 'rare', text: 'Deal <b>12</b> damage. Apply <b>3</b> Burn.', fx: { dmg: 12, burn: 3 }, up: { text: 'Deal <b>16</b> damage. Apply <b>4</b> Burn.', fx: { dmg: 16, burn: 4 } } },
];

export const STARTER_DECK = ['spark', 'spark', 'spark', 'spark', 'emberguard', 'emberguard', 'emberguard', 'emberguard', 'kindle', 'kindle'];

export const RELICS = [
  { id: 'coalheart', name: 'Coal Heart',   icon: '◆', desc: 'Start each combat with 5 Block.', fx: { startBlock: 5 } },
  { id: 'emberlens', name: 'Ember Lens',   icon: '◎', desc: 'Burn deals +1 damage.', fx: { burnPlus: 1 } },
  { id: 'ashboots',  name: 'Ash Boots',    icon: '»', desc: 'Draw 1 extra card on turn 1.', fx: { firstDraw: 1 } },
  { id: 'goldfang',  name: 'Gold Fang',    icon: '▲', desc: 'Gain 25% more gold from battles.', fx: { goldMul: 1.25 } },
  { id: 'phoenixfeather', name: 'Phoenix Feather', icon: '✦', desc: 'Heal 6 HP after each battle.', fx: { healAfter: 6 } },
  { id: 'warbanner', name: 'War Banner',   icon: '⚑', desc: 'Start each combat with 1 Strength.', fx: { startStr: 1 } },
  { id: 'ironflask', name: 'Iron Flask',   icon: '⬣', desc: '+10 Max HP.', fx: { maxHp: 10 } },
];

export function cardById(id) { return CARDS.find((c) => c.id === id); }
export function makeCard(id, upgraded = false) {
  const base = cardById(id);
  return { uid: Math.random().toString(36).slice(2, 9), id, upgraded, base };
}
export function cardText(card) { return card.upgraded ? card.base.up.text : card.base.text; }
export function cardFx(card) { return card.upgraded ? card.base.up.fx : card.base.fx; }
export function cardName(card) { return card.base.name + (card.upgraded ? '+' : ''); }
