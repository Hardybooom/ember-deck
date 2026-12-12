// Turn-based combat engine for Ember Deck.
// Player: energy 3/turn, draw 5, Block absorbs damage and resets each turn.
// Statuses: Burn (damage at turn start, then -1), Weak (deal 25% less),
// Vulnerable (take 50% more), Strength (+damage per hit).
// Enemies telegraph one intent move; the player plans around it.
import { enemyById } from './enemies.js';
import { cardFx } from './cards.js';
import { randInt, shuffle } from './random.js';

export function startCombat(run, enemyIds, rng) {
  const enemies = enemyIds.map((id) => {
    const def = enemyById(id);
    const hp = randInt(rng, def.hp[0], def.hp[1]);
    return { def, hp, maxHp: hp, block: 0, burn: 0, weak: 0, vuln: 0, str: 0, move: null, dead: false };
  });
  const relicFx = run.relicFx;
  const combat = {
    enemies,
    drawPile: shuffle(rng, run.deck.slice()),
    hand: [], discard: [], exhausted: [],
    energy: 3, maxEnergy: 3,
    playerBlock: relicFx.startBlock || 0,
    playerStr: relicFx.startStr || 0,
    playerWeak: 0, playerBurn: 0,
    powers: { burnAll: 0 },
    turn: 0, over: false, won: false,
    burnPlus: relicFx.burnPlus || 0,
  };
  for (const e of enemies) e.move = chooseMove(rng, e);
  startPlayerTurn(run, combat, rng, true);
  return combat;
}

function chooseMove(rng, enemy) {
  const total = enemy.def.moves.reduce((s, m) => s + m.w, 0);
  let x = rng() * total;
  for (const m of enemy.def.moves) { x -= m.w; if (x <= 0) return m; }
  return enemy.def.moves[0];
}

export function intentText(move) {
  if (!move) return '';
  switch (move.type) {
    case 'atk': return { icon: '⚔', label: `Attack ${move.dmg}`, cls: 'atk' };
    case 'atkMulti': return { icon: '⚔', label: `Attack ${move.dmg}×${move.hits}`, cls: 'atk' };
    case 'defend': return { icon: '⛨', label: `Defend ${move.block}`, cls: '' };
    case 'buff': return { icon: '▲', label: `Strength +${move.str}`, cls: '' };
    case 'debuff': return { icon: '▼', label: `Weaken ${move.weak}`, cls: '' };
    case 'burn': return { icon: '♨', label: `Burn ${move.burn}`, cls: 'atk' };
    default: return { icon: '?', label: '', cls: '' };
  }
}

function drawCards(combat, rng, n) {
  for (let i = 0; i < n; i++) {
    if (combat.drawPile.length === 0) {
      if (combat.discard.length === 0) return;
      combat.drawPile = shuffle(rng, combat.discard);
      combat.discard = [];
    }
    if (combat.hand.length >= 10) return;
    combat.hand.push(combat.drawPile.pop());
  }
}

function startPlayerTurn(run, combat, rng, first = false) {
  combat.turn++;
  combat.energy = combat.maxEnergy;
  combat.playerBlock = first ? combat.playerBlock : 0;
  const events = [];
  if (combat.playerBurn > 0) {
    run.hp -= combat.playerBurn;
    events.push({ type: 'burntick', who: 'player', amount: combat.playerBurn });
    combat.playerBurn = Math.max(0, combat.playerBurn - 1);
  }
  if (combat.powers.burnAll > 0) {
    for (const e of combat.enemies) if (!e.dead) e.burn += combat.powers.burnAll;
    events.push({ type: 'log', text: `Living Flame scorches all enemies (+${combat.powers.burnAll} Burn).` });
  }
  drawCards(combat, rng, 5 + (first ? (run.relicFx.firstDraw || 0) : 0));
  if (run.hp <= 0) { combat.over = true; combat.won = false; }
  return events;
}

function dealDamage(combat, target, base, attackerStr, attackerWeak, events, who) {
  let dmg = base + attackerStr;
  if (attackerWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (target.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(target.block, dmg);
  target.block -= blocked;
  const dealt = dmg - blocked;
  target.hp -= dealt;
  events.push({ type: 'dmg', who, amount: dealt, blocked });
  if (target.hp <= 0 && who !== 'player') { target.dead = true; target.hp = 0; events.push({ type: 'death', who }); }
  return dealt;
}

export function playCard(run, combat, rng, cardUid, targetIdx) {
  const idx = combat.hand.findIndex((c) => c.uid === cardUid);
  if (idx < 0 || combat.over) return [];
  const card = combat.hand[idx];
  if (card.base.cost > combat.energy) return [];
  const fx = cardFx(card);
  const events = [];
  combat.energy -= card.base.cost;
  combat.hand.splice(idx, 1);

  const targets = card.base.target === 'all'
    ? combat.enemies.filter((e) => !e.dead)
    : card.base.target === 'enemy'
      ? [combat.enemies[targetIdx]].filter((e) => e && !e.dead)
      : [];

  for (const t of targets) {
    const ti = combat.enemies.indexOf(t);
    if (fx.dmg) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits; h++) dealDamage(combat, t, fx.dmg, combat.playerStr, combat.playerWeak, events, ti);
    }
    if (fx.burn && !t.dead) { t.burn += fx.burn; events.push({ type: 'status', who: ti, text: `+${fx.burn} Burn` }); }
    if (fx.weak && !t.dead) { t.weak += fx.weak; events.push({ type: 'status', who: ti, text: `+${fx.weak} Weak` }); }
    if (fx.vuln && !t.dead) { t.vuln += fx.vuln; events.push({ type: 'status', who: ti, text: `+${fx.vuln} Vulnerable` }); }
  }
  if (fx.block) { combat.playerBlock += fx.block; events.push({ type: 'block', who: 'player', amount: fx.block }); }
  if (fx.heal) { const amt = Math.min(fx.heal, run.maxHp - run.hp); run.hp += amt; events.push({ type: 'heal', who: 'player', amount: amt }); }
  if (fx.energy) combat.energy += fx.energy;
  if (fx.draw) drawCards(combat, rng, fx.draw);
  if (fx.power === 'str2') combat.playerStr += 2;
  if (fx.power === 'str3') combat.playerStr += 3;
  if (fx.power === 'burnall1') combat.powers.burnAll += 1;
  if (fx.power === 'burnall2') combat.powers.burnAll += 2;
  if (fx.power) events.push({ type: 'log', text: `${card.base.name} takes hold!` });

  if (card.base.kind === 'power' || fx.exhaustSelf) combat.exhausted.push(card);
  else combat.discard.push(card);

  if (combat.enemies.every((e) => e.dead)) { combat.over = true; combat.won = true; }
  return events;
}

export function endTurn(run, combat, rng) {
  if (combat.over) return [];
  const events = [];
  combat.discard.push(...combat.hand);
  combat.hand = [];
  combat.playerWeak = Math.max(0, combat.playerWeak - 1);

  for (let i = 0; i < combat.enemies.length; i++) {
    const e = combat.enemies[i];
    if (e.dead) continue;
    // burn ticks at the start of the enemy's turn, ignoring Block
    if (e.burn > 0) {
      const amt = e.burn + combat.burnPlus;
      e.hp -= amt;
      events.push({ type: 'burntick', who: i, amount: amt });
      e.burn = Math.max(0, e.burn - 1);
      if (e.hp <= 0) { e.dead = true; e.hp = 0; events.push({ type: 'death', who: i }); continue; }
    }
    e.block = 0;
    const m = e.move;
    const playerTarget = { get block() { return combat.playerBlock; }, set block(v) { combat.playerBlock = v; }, get hp() { return run.hp; }, set hp(v) { run.hp = v; }, vuln: 0 };
    if (m.type === 'atk') dealDamage(combat, playerTarget, m.dmg, e.str, e.weak, events, 'player');
    else if (m.type === 'atkMulti') for (let h = 0; h < m.hits; h++) dealDamage(combat, playerTarget, m.dmg, e.str, e.weak, events, 'player');
    else if (m.type === 'defend') { e.block += m.block; events.push({ type: 'block', who: i, amount: m.block }); }
    else if (m.type === 'buff') { e.str += m.str; events.push({ type: 'status', who: i, text: `+${m.str} Strength` }); }
    else if (m.type === 'debuff') { combat.playerWeak += m.weak; events.push({ type: 'status', who: 'player', text: `+${m.weak} Weak` }); }
    else if (m.type === 'burn') { combat.playerBurn += m.burn; events.push({ type: 'status', who: 'player', text: `+${m.burn} Burn` }); }
    e.weak = Math.max(0, e.weak - 1);
    e.vuln = Math.max(0, e.vuln - 1);
    e.move = chooseMove(rng, e);
    if (run.hp <= 0) { run.hp = 0; combat.over = true; combat.won = false; return events; }
  }
  if (combat.enemies.every((e) => e.dead)) { combat.over = true; combat.won = true; return events; }
  events.push(...startPlayerTurn(run, combat, rng));
  return events;
}
