// Ember Deck — game orchestration: run state, screen flow, input.
// Screens: title -> map -> (combat -> reward | rest | shop | treasure) -> map,
// until the boss falls (victory) or Pyra does (defeat). A run is fully
// deterministic for a given ?seed=N.
import { makeRng, randInt, pick, seedFromUrl } from './random.js';
import { CARDS, RELICS, STARTER_DECK, makeCard } from './cards.js';
import { encounterFor } from './enemies.js';
import { generateMap } from './mapgen.js';
import { startCombat, playCard, endTurn } from './combat.js';
import * as R from './render.js';
import { sfx, setSound, soundOn } from './audio.js';
import { stageShot } from './shots.js';

const seed = seedFromUrl();
const rng = makeRng(seed);
let run = null;
let combat = null;
let ui = { selectedCard: null, busy: false, log: '' };
let screen = 'title';

function freshRun() {
  const r = {
    hp: 72, maxHp: 72, gold: 60,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [], relicFx: {},
    map: generateMap(rng), currentNodeId: 'start', floor: 0,
  };
  return r;
}

function addRelic(relic) {
  run.relics.push(relic);
  const fx = relic.fx;
  if (fx.startBlock) run.relicFx.startBlock = (run.relicFx.startBlock || 0) + fx.startBlock;
  if (fx.burnPlus) run.relicFx.burnPlus = (run.relicFx.burnPlus || 0) + fx.burnPlus;
  if (fx.firstDraw) run.relicFx.firstDraw = (run.relicFx.firstDraw || 0) + fx.firstDraw;
  if (fx.goldMul) run.relicFx.goldMul = (run.relicFx.goldMul || 1) * fx.goldMul;
  if (fx.healAfter) run.relicFx.healAfter = (run.relicFx.healAfter || 0) + fx.healAfter;
  if (fx.startStr) run.relicFx.startStr = (run.relicFx.startStr || 0) + fx.startStr;
  if (fx.maxHp) { run.maxHp += fx.maxHp; run.hp += fx.maxHp; }
  R.renderTopbar(run);
}

function availableRelics() { return RELICS.filter((r) => !run.relics.some((x) => x.id === r.id)); }

function showTitle() {
  screen = 'title';
  run = freshRun();
  R.renderTopbar(run);
  R.renderTitle({ onStart: () => { sfx.click(); showMap(); } }, seed);
}

function showMap() {
  screen = 'map';
  combat = null;
  R.renderTopbar(run);
  R.renderMap(run, { onNodeClick: enterNode });
}

function enterNode(nodeId) {
  const node = run.map.byId[nodeId];
  run.currentNodeId = nodeId;
  node.visited = true;
  run.floor = node.row + 1;
  sfx.click();
  R.renderTopbar(run);
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    beginCombat(encounterFor(rng, node.row, node.kind), node.kind);
  } else if (node.kind === 'rest') {
    screen = 'rest';
    R.renderRest(run, {
      onHeal: () => { run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3)); sfx.heal(); R.renderTopbar(run); showMap(); },
      onUpgrade: () => R.renderUpgradePicker(run, {
        onPick: (card) => { card.upgraded = true; sfx.coin(); R.toast(`${card.base.name} upgraded!`); showMap(); },
        onCancel: () => showMap(),
      }),
    });
  } else if (node.kind === 'shop') {
    showShop();
  } else if (node.kind === 'treasure') {
    const pool = availableRelics();
    if (pool.length === 0) { run.gold += 50; R.toast('The cache holds 50 gold.'); showMap(); return; }
    const relic = pick(rng, pool);
    screen = 'treasure';
    R.renderTreasure(run, relic, {
      onTake: () => { addRelic(relic); sfx.coin(); showMap(); },
      onSkip: () => showMap(),
    });
  }
}

function rewardCards() {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const weighted = [];
  for (const c of pool) {
    const w = c.rarity === 'common' ? 6 : c.rarity === 'uncommon' ? 3 : 1;
    for (let i = 0; i < w; i++) weighted.push(c);
  }
  const chosen = [];
  while (chosen.length < 3) {
    const c = pick(rng, weighted);
    if (!chosen.some((x) => x.id === c.id)) chosen.push(c);
  }
  return chosen.map((c) => makeCard(c.id));
}

function beginCombat(enemyIds, kind) {
  screen = 'combat';
  combat = startCombat(run, enemyIds, rng);
  ui = { selectedCard: null, busy: false, log: kind === 'boss' ? 'Cindervault stirs. End this, Pyra.' : kind === 'elite' ? 'An elite guardian blocks the path!' : 'Enemies approach. Watch their intents.' };
  drawCombat();
}

function drawCombat() { R.renderCombat(run, combat, ui, combatHandlers); R.renderTopbar(run); }

async function animateEvents(events) {
  ui.busy = true;
  drawCombat();
  for (const ev of events) {
    if (ev.type === 'dmg') {
      if (ev.amount > 0) { R.floatNumber(ev.who, `-${ev.amount}`); sfx.hit(); }
      else if (ev.blocked > 0) { R.floatNumber(ev.who, 'Blocked', 'blocknum'); sfx.block(); }
    } else if (ev.type === 'burntick') { R.floatNumber(ev.who, `♨-${ev.amount}`); sfx.burn(); }
    else if (ev.type === 'block') { R.floatNumber(ev.who, `+${ev.amount} ⛨`, 'blocknum'); sfx.block(); }
    else if (ev.type === 'heal') { R.floatNumber(ev.who, `+${ev.amount}`, 'heal'); sfx.heal(); }
    else if (ev.type === 'status') { R.floatNumber(ev.who, ev.text); }
    else if (ev.type === 'log') { ui.log = ev.text; }
    drawCombat();
    await new Promise((res) => setTimeout(res, 260));
  }
  ui.busy = false;
  drawCombat();
}

async function afterCombatAction() {
  if (!combat.over) return;
  await new Promise((res) => setTimeout(res, 500));
  if (!combat.won) { sfx.lose(); screen = 'end'; R.renderRunEnd(run, false, { onAgain: showTitle }); return; }
  const node = run.map.byId[run.currentNodeId];
  if (node.kind === 'boss') { sfx.win(); screen = 'end'; R.renderRunEnd(run, true, { onAgain: showTitle }); return; }
  sfx.win();
  if (run.relicFx.healAfter) run.hp = Math.min(run.maxHp, run.hp + run.relicFx.healAfter);
  let gold = node.kind === 'elite' ? randInt(rng, 30, 45) : randInt(rng, 12, 24);
  gold = Math.round(gold * (run.relicFx.goldMul || 1));
  run.gold += gold;
  let relic = null;
  if (node.kind === 'elite' && availableRelics().length) { relic = pick(rng, availableRelics()); addRelic(relic); }
  const reward = { gold, relic, cards: rewardCards() };
  screen = 'reward';
  R.renderTopbar(run);
  R.renderReward(run, reward, {
    onPick: (card) => { run.deck.push(card); sfx.card(); showMap(); },
    onSkip: () => showMap(),
  });
}

const combatHandlers = {
  async onCardClick(card) {
    if (ui.busy || combat.over) return;
    if (card.base.cost > combat.energy) { R.toast('Not enough Energy.'); return; }
    if (card.base.target === 'enemy') {
      const alive = combat.enemies.filter((e) => !e.dead);
      if (alive.length === 1) {
        sfx.card();
        const ev = playCard(run, combat, rng, card.uid, combat.enemies.indexOf(alive[0]));
        ui.selectedCard = null;
        await animateEvents(ev);
        afterCombatAction();
      } else {
        ui.selectedCard = ui.selectedCard && ui.selectedCard.uid === card.uid ? null : card;
        ui.log = ui.selectedCard ? `Choose a target for ${card.base.name}.` : '';
        drawCombat();
      }
    } else {
      sfx.card();
      const ev = playCard(run, combat, rng, card.uid, -1);
      ui.selectedCard = null;
      await animateEvents(ev);
      afterCombatAction();
    }
  },
  async onEnemyClick(i) {
    if (ui.busy || !ui.selectedCard) return;
    sfx.card();
    const ev = playCard(run, combat, rng, ui.selectedCard.uid, i);
    ui.selectedCard = null;
    await animateEvents(ev);
    afterCombatAction();
  },
  async onEndTurn() {
    if (ui.busy || combat.over) return;
    ui.selectedCard = null;
    ui.log = 'Enemy turn…';
    const ev = endTurn(run, combat, rng);
    await animateEvents(ev);
    if (!combat.over) ui.log = `Turn ${combat.turn}. Your move, Pyra.`;
    drawCombat();
    afterCombatAction();
  },
};

function showShop() {
  screen = 'shop';
  const pool = availableRelics();
  const shop = {
    cards: rewardCards().map((card) => ({ card, price: card.base.rarity === 'rare' ? 150 : card.base.rarity === 'uncommon' ? 95 : 55, sold: false })),
    relic: pool.length ? pick(rng, pool) : null,
    relicPrice: 160, relicSold: false, removed: false,
  };
  const draw = () => { R.renderTopbar(run); R.renderShop(run, shop, handlers); };
  const handlers = {
    onBuyCard: (i) => {
      const item = shop.cards[i];
      if (run.gold < item.price) { R.toast('Not enough gold.'); return; }
      run.gold -= item.price; item.sold = true; run.deck.push(item.card); sfx.coin(); draw();
    },
    onBuyRelic: () => { run.gold -= shop.relicPrice; shop.relicSold = true; addRelic(shop.relic); sfx.coin(); draw(); },
    onRemove: () => R.renderRemovePicker(run, {
      onPick: (card) => { run.deck = run.deck.filter((c) => c.uid !== card.uid); run.gold -= 75; shop.removed = true; sfx.coin(); draw(); },
      onCancel: draw,
    }),
    onLeave: () => showMap(),
  };
  draw();
}

// keyboard: 1-9 play/select cards, E ends turn, Esc cancels targeting
document.addEventListener('keydown', (e) => {
  if (screen !== 'combat' || ui.busy) return;
  if (e.key === 'Escape') { ui.selectedCard = null; drawCombat(); return; }
  if (e.key.toLowerCase() === 'e') { combatHandlers.onEndTurn(); return; }
  const n = Number(e.key);
  if (n >= 1 && n <= combat.hand.length) combatHandlers.onCardClick(combat.hand[n - 1]);
});

document.getElementById('btn-deck').addEventListener('click', () => {
  if (!run) return;
  R.showDeck(run, () => document.getElementById('overlay').classList.add('hidden'));
});
document.getElementById('btn-sound').addEventListener('click', (e) => {
  setSound(!soundOn());
  e.target.textContent = soundOn() ? 'Sound: On' : 'Sound: Off';
});

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  const ctx = { rng, freshRun, addRelicTo: (r, relic) => { run = r; addRelic(relic); }, setRun: (r) => { run = r; }, setCombat: (c) => { combat = c; }, setScreen: (s) => { screen = s; }, ui: () => ui, drawCombat, rewardCards, beginCombat, showMap, renderTopbar: () => R.renderTopbar(run), getRun: () => run };
  stageShot(shot, ctx, R);
} else {
  showTitle();
}
