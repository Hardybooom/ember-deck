// DOM rendering for every Ember Deck screen: title, map, combat, reward,
// rest site, shop, treasure and run-end. Rendering reads game state and
// calls back into main.js handlers; it holds no rules of its own.
import { cardArtSvg, creatureSvg } from './art.js';
import { cardName, cardText } from './cards.js';
import { intentText } from './combat.js';
import { NODE_ICONS, NODE_LABELS } from './mapgen.js';

const stage = () => document.getElementById('stage');

export function renderTopbar(run) {
  document.getElementById('stat-hp').innerHTML = `❤ <b>${run.hp}</b>/${run.maxHp}`;
  document.getElementById('stat-gold').innerHTML = `◈ <b>${run.gold}</b> gold`;
  document.getElementById('stat-floor').innerHTML = `Floor <b>${Math.max(1, run.floor)}</b>`;
  document.getElementById('stat-relics').textContent = run.relics.map((r) => r.icon).join(' ') || '—';
  document.getElementById('stat-relics').title = run.relics.map((r) => `${r.name}: ${r.desc}`).join('\n') || 'No relics yet';
  document.getElementById('deck-count').textContent = `(${run.deck.length})`;
}

export function cardEl(card, opts = {}) {
  const el = document.createElement('div');
  el.className = `card ${card.base.kind}${card.upgraded ? ' upgraded' : ''}${opts.cls ? ' ' + opts.cls : ''}`;
  el.dataset.uid = card.uid;
  el.innerHTML = `
    <div class="cost">${card.base.cost}</div>
    <div class="cname">${cardName(card)}</div>
    <div class="cart">${cardArtSvg(card.base.art)}</div>
    <div class="ctype">${card.base.kind}</div>
    <div class="ctext">${cardText(card)}</div>
    ${opts.key ? `<div class="keyhint">${opts.key}</div>` : ''}`;
  if (opts.onClick) el.addEventListener('click', () => opts.onClick(card));
  return el;
}

function statusBadges(s) {
  const out = [];
  if (s.burn > 0) out.push(`<span class="status burn">♨ Burn ${s.burn}</span>`);
  if (s.weak > 0) out.push(`<span class="status weak">▼ Weak ${s.weak}</span>`);
  if (s.vuln > 0) out.push(`<span class="status vuln">✜ Vuln ${s.vuln}</span>`);
  if (s.str > 0) out.push(`<span class="status str">▲ Str ${s.str}</span>`);
  return out.join('');
}

function hpBar(hp, maxHp, block) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><div class="fill" style="width:${pct}%"></div><div class="hptext">${hp}/${maxHp}</div></div>${block > 0 ? `<span class="blockbadge" title="Block">${block}</span>` : ''}`;
}

export function renderCombat(run, combat, ui, handlers) {
  const st = stage();
  st.innerHTML = `
  <div id="combat">
    <div id="arena">
      <div id="combat-log">${ui.log || ''}</div>
      <div id="player-zone"></div>
      <div id="enemy-zone"></div>
    </div>
    <div id="handbar">
      <div id="energy"><div class="enum">${combat.energy}/${combat.maxEnergy}</div><div class="elabel">ENERGY</div></div>
      <div class="pile"><div class="picon">▦</div><div class="plabel">Draw<br>${combat.drawPile.length}</div></div>
      <div id="hand"></div>
      <div class="pile"><div class="picon">▤</div><div class="plabel">Discard<br>${combat.discard.length}</div></div>
      <div class="pile"><div class="picon">✕</div><div class="plabel">Exhaust<br>${combat.exhausted.length}</div></div>
      <button id="endturn" ${ui.busy ? 'disabled' : ''}>End Turn<br><span class="kbd">E</span></button>
    </div>
  </div>`;

  const pz = document.getElementById('player-zone');
  pz.innerHTML = `
    <div class="fighter" id="fighter-player">
      <div class="statuses">${statusBadges({ burn: combat.playerBurn, weak: combat.playerWeak, vuln: 0, str: combat.playerStr })}${combat.powers.burnAll ? `<span class="status buff">♨ Living Flame ${combat.powers.burnAll}</span>` : ''}</div>
      <div class="sprite">${creatureSvg('hero', 150)}</div>
      <div class="fname">Pyra, Ember Acolyte</div>
      ${hpBar(run.hp, run.maxHp, combat.playerBlock)}
    </div>`;

  const ez = document.getElementById('enemy-zone');
  combat.enemies.forEach((e, i) => {
    if (e.dead) return;
    const intent = intentText(e.move);
    const div = document.createElement('div');
    div.className = 'fighter' + (ui.selectedCard && ui.selectedCard.base.target === 'enemy' ? ' targetable' : '');
    div.id = `fighter-${i}`;
    const size = e.def.boss ? 210 : e.def.elite ? 175 : 145;
    div.innerHTML = `
      <div class="intent ${intent.cls}">${intent.icon} ${intent.label}</div>
      <div class="sprite">${creatureSvg(e.def.art, size)}</div>
      <div class="fname">${e.def.name}</div>
      ${hpBar(e.hp, e.maxHp, e.block)}
      <div class="statuses">${statusBadges(e)}</div>`;
    div.addEventListener('click', () => handlers.onEnemyClick(i));
    ez.appendChild(div);
  });

  const hand = document.getElementById('hand');
  combat.hand.forEach((card, i) => {
    const affordable = card.base.cost <= combat.energy;
    const el = cardEl(card, {
      key: i + 1,
      cls: (affordable && !ui.busy ? 'playable' : 'unaffordable') + (ui.selectedCard && ui.selectedCard.uid === card.uid ? ' selected' : ''),
      onClick: () => handlers.onCardClick(card),
    });
    hand.appendChild(el);
  });
  document.getElementById('endturn').addEventListener('click', handlers.onEndTurn);
}

export function floatNumber(who, text, cls = '') {
  const host = who === 'player' ? document.getElementById('fighter-player') : document.getElementById(`fighter-${who}`);
  if (!host) return;
  const n = document.createElement('div');
  n.className = 'dmgnum ' + cls;
  n.textContent = text;
  n.style.left = `${40 + Math.random() * 30}%`;
  n.style.top = '18%';
  host.appendChild(n);
  host.classList.add('shake');
  setTimeout(() => { n.remove(); host.classList.remove('shake'); }, 1000);
}

export function renderMap(run, handlers) {
  const map = run.map;
  const reachable = new Set(map.byId[run.currentNodeId].next);
  const W = 720, rowH = 60, H = (map.rows.length + 1) * rowH + 36;
  const pos = (node) => {
    const rowCount = node.row < 0 ? 1 : map.rows[node.row].length;
    const x = rowCount === 1 ? W / 2 : 90 + (node.col / (rowCount - 1)) * (W - 180);
    const y = H - 50 - (node.row + 1) * rowH;
    return { x, y };
  };
  let lines = '';
  const all = [map.start, ...map.rows.flat()];
  for (const n of all) {
    const a = pos(n);
    for (const nid of n.next) {
      const b = pos(map.byId[nid]);
      const lit = n.id === run.currentNodeId;
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${lit ? '#ffb35c' : '#6b4a26'}" stroke-width="${lit ? 4 : 2.5}" stroke-dasharray="${lit ? '0' : '6 5'}" opacity="${lit ? 1 : 0.75}"/>`;
    }
  }
  let nodes = '';
  for (const n of all) {
    const p = pos(n);
    const isCurrent = n.id === run.currentNodeId;
    const isReach = reachable.has(n.id);
    const cls = ['mapnode', n.kind, isCurrent ? 'current' : '', isReach ? 'reachable' : '', n.visited && !isCurrent ? 'visited' : '', !isReach && !isCurrent && !n.visited ? 'dim' : ''].join(' ');
    nodes += `<div class="${cls}" data-node="${n.id}" style="left:${p.x}px;top:${p.y}px" title="${NODE_LABELS[n.kind]}">${NODE_ICONS[n.kind]}</div>`;
    if (n.kind === 'boss' || n.kind === 'elite' || isCurrent) {
      nodes += `<div class="maplabel" style="left:${p.x}px;top:${p.y + (n.kind === 'boss' ? 40 : 30)}px">${NODE_LABELS[n.kind]}</div>`;
    }
  }
  stage().innerHTML = `
  <div id="mapwrap">
    <div id="maphead"><h2>MOUNT CINDERVAULT</h2><p>Choose a glowing room to climb. The Caldera waits at the summit — every path ends there.</p></div>
    <div id="mapscroll"><div id="mapcanvas" style="width:${W}px;height:${H}px">
      <svg width="${W}" height="${H}" style="position:absolute;inset:0">${lines}</svg>${nodes}
    </div></div>
    <div id="maplegend"><span>⚔ Battle</span><span>☠ Elite</span><span>✚ Rest</span><span>◈ Shop</span><span>✦ Treasure</span><span>♛ Boss</span></div>
  </div>`;
  stage().querySelectorAll('.mapnode.reachable').forEach((el) => {
    el.addEventListener('click', () => handlers.onNodeClick(el.dataset.node));
  });
  const scroller = document.getElementById('mapscroll');
  scroller.scrollTop = scroller.scrollHeight;
}

export function renderTitle(handlers, seed) {
  stage().innerHTML = `
  <div class="panel">
    <h1>EMBER DECK</h1>
    <p style="font-size:19px;color:#ffd98a;letter-spacing:2px">— ASHES OF CINDERVAULT —</p>
    <p>Pyra, last ember acolyte of the Ashen Order, climbs a living volcano with a deck of fire-jutsu cards.
    Battle through branching rooms, draft new cards, rest, trade and gather relics — then face
    <b>Cindervault, the Sleeping Caldera</b> at the summit. Death ends the run; the mountain reshapes every climb.</p>
    <p><span class="kbd">1</span>–<span class="kbd">9</span> play cards · <span class="kbd">E</span> end turn · click a card, then click its target · <span class="kbd">Esc</span> cancel</p>
    <button class="bigbtn" id="btn-start">Begin the Climb</button>
    <p style="font-size:13px;color:#b89a6a">Seed ${seed} · add ?seed=N to the address to replay a run</p>
  </div>`;
  document.getElementById('btn-start').addEventListener('click', handlers.onStart);
}

export function renderReward(run, reward, handlers) {
  stage().innerHTML = `
  <div class="panel">
    <h2>VICTORY — CHOOSE A CARD</h2>
    <p>You gain <b style="color:#ffd98a">${reward.gold} gold</b>.${reward.relic ? ` The foe dropped a relic: <b style="color:#ffd98a">${reward.relic.icon} ${reward.relic.name}</b> — ${reward.relic.desc}` : ''} Add one card to your deck, or skip.</p>
    <div class="cardrow" id="reward-cards"></div>
    <button class="smallbtn" id="btn-skip">Skip card</button>
  </div>`;
  const row = document.getElementById('reward-cards');
  for (const card of reward.cards) row.appendChild(cardEl(card, { cls: 'pickcard', onClick: () => handlers.onPick(card) }));
  document.getElementById('btn-skip').addEventListener('click', handlers.onSkip);
}

export function renderRest(run, handlers) {
  const heal = Math.floor(run.maxHp * 0.3);
  stage().innerHTML = `
  <div class="panel">
    <h2>REST SITE</h2>
    <p>A sheltered ledge above the lava flows. Catch your breath, or hone a card by the fire.</p>
    <div class="choicebtns">
      <button class="bigchoice" id="rest-heal"><div class="bicon">✚</div><div class="btitle">Rest</div><div class="bdesc">Heal ${heal} HP (30% of max).<br>Current: ${run.hp}/${run.maxHp}</div></button>
      <button class="bigchoice" id="rest-upgrade"><div class="bicon">♨</div><div class="btitle">Smith</div><div class="bdesc">Upgrade a card in your deck permanently.</div></button>
    </div>
  </div>`;
  document.getElementById('rest-heal').addEventListener('click', handlers.onHeal);
  document.getElementById('rest-upgrade').addEventListener('click', handlers.onUpgrade);
}

export function renderUpgradePicker(run, handlers) {
  stage().innerHTML = `<div class="panel"><h2>CHOOSE A CARD TO UPGRADE</h2><div class="deckgrid" id="up-grid"></div><button class="smallbtn" id="up-cancel">Back</button></div>`;
  const grid = document.getElementById('up-grid');
  for (const card of run.deck.filter((c) => !c.upgraded)) {
    grid.appendChild(cardEl(card, { cls: 'pickcard', onClick: () => handlers.onPick(card) }));
  }
  document.getElementById('up-cancel').addEventListener('click', handlers.onCancel);
}

export function renderShop(run, shop, handlers) {
  stage().innerHTML = `
  <div class="panel">
    <h2>THE ASH PEDDLER</h2>
    <p>“Cards, relics, second chances. Gold only, climber.” &nbsp; You hold <b style="color:#ffd98a">${run.gold} gold</b>.</p>
    <div class="cardrow" id="shop-cards"></div>
    <div class="choicebtns" id="shop-extras"></div>
    <button class="bigbtn" id="shop-leave">Leave Shop</button>
  </div>`;
  const row = document.getElementById('shop-cards');
  shop.cards.forEach((item, i) => {
    const wrap = document.createElement('div');
    wrap.className = 'shopitem';
    wrap.appendChild(cardEl(item.card, { cls: item.sold ? '' : 'pickcard' }));
    const price = document.createElement('div');
    price.className = 'price';
    price.textContent = item.sold ? 'SOLD' : `${item.price} gold`;
    wrap.appendChild(price);
    if (!item.sold) wrap.addEventListener('click', () => handlers.onBuyCard(i));
    row.appendChild(wrap);
  });
  const extras = document.getElementById('shop-extras');
  if (shop.relic) {
    const b = document.createElement('button');
    b.className = 'bigchoice';
    b.disabled = shop.relicSold || run.gold < shop.relicPrice;
    b.innerHTML = `<div class="bicon">${shop.relic.icon}</div><div class="btitle">${shop.relic.name}</div><div class="bdesc">${shop.relic.desc}<br><b>${shop.relicSold ? 'SOLD' : shop.relicPrice + ' gold'}</b></div>`;
    b.addEventListener('click', handlers.onBuyRelic);
    extras.appendChild(b);
  }
  const rm = document.createElement('button');
  rm.className = 'bigchoice';
  rm.disabled = shop.removed || run.gold < 75;
  rm.innerHTML = `<div class="bicon">✕</div><div class="btitle">Card Removal</div><div class="bdesc">Remove one card from your deck.<br><b>${shop.removed ? 'USED' : '75 gold'}</b></div>`;
  rm.addEventListener('click', handlers.onRemove);
  extras.appendChild(rm);
  document.getElementById('shop-leave').addEventListener('click', handlers.onLeave);
}

export function renderRemovePicker(run, handlers) {
  stage().innerHTML = `<div class="panel"><h2>REMOVE WHICH CARD?</h2><div class="deckgrid" id="rm-grid"></div><button class="smallbtn" id="rm-cancel">Back</button></div>`;
  const grid = document.getElementById('rm-grid');
  for (const card of run.deck) grid.appendChild(cardEl(card, { cls: 'pickcard', onClick: () => handlers.onPick(card) }));
  document.getElementById('rm-cancel').addEventListener('click', handlers.onCancel);
}

export function renderTreasure(run, relic, handlers) {
  stage().innerHTML = `
  <div class="panel">
    <h2>TREASURE</h2>
    <p>Behind a curtain of cooled lava: a relic of the Ashen Order.</p>
    <div class="choicebtns"><button class="bigchoice" id="take-relic"><div class="bicon">${relic.icon}</div><div class="btitle">${relic.name}</div><div class="bdesc">${relic.desc}</div></button></div>
    <button class="smallbtn" id="skip-relic">Leave it</button>
  </div>`;
  document.getElementById('take-relic').addEventListener('click', handlers.onTake);
  document.getElementById('skip-relic').addEventListener('click', handlers.onSkip);
}

export function renderRunEnd(run, won, handlers) {
  stage().innerHTML = `
  <div class="panel">
    <h1>${won ? 'THE CALDERA FALLS SILENT' : 'THE MOUNTAIN CLAIMS ANOTHER'}</h1>
    <p>${won
      ? `Pyra stands on the summit as Cindervault cools to stone. The ember she carried becomes the first light of a new order.`
      : `Pyra's ember gutters out on floor ${Math.max(1, run.floor)} of Mount Cindervault. The mountain reshapes itself for the next climb.`}</p>
    <p>Deck: ${run.deck.length} cards · Relics: ${run.relics.length} · Gold: ${run.gold} · HP: ${run.hp}/${run.maxHp}</p>
    <button class="bigbtn" id="btn-again">Climb Again</button>
  </div>`;
  document.getElementById('btn-again').addEventListener('click', handlers.onAgain);
}

export function showDeck(run, onClose) {
  const ov = document.getElementById('overlay');
  ov.classList.remove('hidden');
  ov.innerHTML = `<h2>YOUR DECK (${run.deck.length} cards)</h2><div class="deckgrid" id="deck-grid"></div><button class="smallbtn" id="deck-close" style="margin-top:16px">Close</button>`;
  const grid = document.getElementById('deck-grid');
  const sorted = run.deck.slice().sort((a, b) => a.base.name.localeCompare(b.base.name));
  for (const card of sorted) grid.appendChild(cardEl(card));
  document.getElementById('deck-close').addEventListener('click', onClose);
}

export function toast(text, ms = 1800) {
  const t = document.getElementById('toast');
  t.textContent = text;
  t.classList.remove('hidden');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.add('hidden'), ms);
}
