// Screenshot staging (?shot=...): builds rich, readable mid-run scenes with
// the game's own renderers so the maker's screenshots show real gameplay —
// a two-enemy fight with intents and statuses, the branching map mid-climb,
// a card reward choice, and the boss fight.
import { makeCard, RELICS } from './cards.js';
import { startCombat } from './combat.js';

function richRun(ctx) {
  const run = ctx.freshRun();
  run.hp = 54; run.maxHp = 82; run.gold = 137;
  run.deck.push(makeCard('wildfire'), makeCard('brand'), makeCard('stoke'), makeCard('obsidian'), makeCard('flurry', true), makeCard('livingflame'));
  run.deck[0].upgraded = true;
  return run;
}

export function stageShot(name, ctx, R) {
  const run = richRun(ctx);
  ctx.setRun(run);
  ctx.addRelicTo(run, RELICS[0]); // Coal Heart
  ctx.addRelicTo(run, RELICS[1]); // Ember Lens
  ctx.addRelicTo(run, RELICS[5]); // War Banner
  run.hp = 54; run.maxHp = 82;

  if (name === 'combat') {
    ctx.setScreen('combat');
    const combat = startCombat(run, ['smokewraith', 'magmahound'], ctx.rng);
    combat.turn = 3;
    combat.enemies[0].hp = 22; combat.enemies[0].burn = 3; combat.enemies[0].vuln = 1;
    combat.enemies[1].hp = 31; combat.enemies[1].burn = 1;
    combat.playerBlock = 9; combat.playerStr = 2; combat.energy = 2;
    combat.hand = [makeCard('spark', true), makeCard('wildfire'), makeCard('emberguard'), makeCard('brand'), makeCard('flurry', true)];
    combat.drawPile = run.deck.slice(0, 7);
    combat.discard = run.deck.slice(7, 11);
    combat.exhausted = [makeCard('hearth')];
    ctx.setCombat(combat);
    const ui = ctx.ui();
    ui.log = 'Turn 3. The Wraith is Vulnerable — strike now!';
    ctx.drawCombat();
  } else if (name === 'map') {
    // walk a path up the mountain so visited/current/reachable states show
    let node = run.map.start;
    for (let step = 0; step < 4; step++) {
      const nextId = node.next[Math.min(step % 2, node.next.length - 1)];
      node = run.map.byId[nextId];
      node.visited = true;
      run.currentNodeId = node.id;
      run.floor = node.row + 1;
    }
    ctx.showMap();
  } else if (name === 'reward') {
    ctx.setScreen('reward');
    R.renderTopbar(run);
    R.renderReward(run, {
      gold: 38,
      relic: RELICS[4],
      cards: [makeCard('inferno'), makeCard('livingflame'), makeCard('magmasurge')],
    }, { onPick: () => {}, onSkip: () => {} });
  } else if (name === 'boss') {
    run.floor = 9;
    ctx.setScreen('combat');
    const combat = startCombat(run, ['cindervault'], ctx.rng);
    combat.turn = 6;
    combat.enemies[0].hp = 84; combat.enemies[0].burn = 4; combat.enemies[0].str = 3;
    combat.enemies[0].move = { type: 'atkMulti', dmg: 7, hits: 3 };
    run.hp = 31;
    combat.playerBlock = 13; combat.playerStr = 3; combat.powers.burnAll = 1; combat.energy = 3;
    combat.hand = [makeCard('inferno'), makeCard('obsidian'), makeCard('stoke'), makeCard('spark'), makeCard('phoenix')];
    combat.drawPile = run.deck.slice(0, 5);
    combat.discard = run.deck.slice(5, 12);
    ctx.setCombat(combat);
    const ui = ctx.ui();
    ui.log = 'Turn 6. Cindervault rears back — 7×3 incoming. Block or burn?';
    ctx.drawCombat();
  }
}
