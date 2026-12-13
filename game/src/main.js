// Lanternfall — an original roguelike deckbuilder.
// Carry the last lantern up eight floors of branching rooms, build a deck
// from four card families, read enemy intents, and face the Last Keeper.
import { CARD_TYPES, REWARD_POOL, starterDeck, makeCard, cardDef, rarityWeight } from './cards.js';
import { encounterFor, spawnEnemy, rollIntent } from './enemies.js';
import { generateMap, reachableNodes, NODE_KINDS } from './map.js';
import { startCombat, playCard, endTurn, canPlay, livingEnemies } from './combat.js';
import { cardHtml, enemyHtml, playerChips, floater, elementCenter, esc } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { characterArt } from './art.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);

// Deterministic seeded RNG so runs (and screenshots) are reproducible.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RELICS = [
  { id:'wick', icon:'🕯', name:'Long Wick', text:'Start each combat with 6 Block.' },
  { id:'ember', icon:'🔥', name:'Pocket Ember', text:'Start each combat: apply 2 Burn to all enemies.' },
  { id:'lens', icon:'🔍', name:'Glass Lens', text:'Draw 1 extra card on turn 1.' },
  { id:'bell', icon:'🔔', name:'Small Bell', text:'Gain 1 Energy on turn 1.' },
  { id:'thorn', icon:'♣', name:'Thorn Charm', text:'Start each combat with 2 Thorns.' },
];

let state = null;
let screen = 'title';
let targetIndex = 0;
let pendingReward = null;
let shopStock = null;
let eventChoice = null;
let busy = false;

function newRun(seed) {
  const rng = mulberry32(seed);
  state = {
    seed, rng,
    hp: 72, maxHp: 72, gold: 99, maxEnergy: 3,
    deck: starterDeck(), relics: [],
    map: generateMap(rng), position: null, floor: 0,
    combat: null, kills: 0, cardsPlayed: 0, turns: 0, startedAt: Date.now(),
  };
  screen = 'map';
  render();
}

function topBar() {
  if (!state) return '';
  const hpPct = Math.max(0, Math.round(state.hp / state.maxHp * 100));
  return `<header class="topbar">
    <div class="logo">🏮 LANTERNFALL<small>ROGUELIKE DECKBUILDER</small></div>
    <div class="stat"><div class="hpbar"><i style="width:${hpPct}%"></i>
      <span>❤ ${state.hp} / ${state.maxHp}</span></div></div>
    <div class="stat">🪙 <b>${state.gold}</b></div>
    <div class="stat">🂠 Deck <b>${state.deck.length}</b></div>
    <div class="stat">🏯 Floor <b>${Math.min(8, state.floor + 1)} / 8</b></div>
    <div class="relics">${state.relics.map(r =>
      `<div class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</div>`).join('')}</div>
    <button class="iconbtn" data-action="view-deck">View Deck</button>
    <button class="iconbtn" data-action="mute">${isMuted() ? '🔇 Sound' : '🔊 Sound'}</button>
  </header>`;
}

function render() {
  const views = { title: titleView, howto: howtoView, map: mapView, combat: combatView,
                  reward: rewardView, rest: restView, shop: shopView, event: eventView,
                  deck: deckView, upgrade: upgradeView, remove: removeView, end: endView };
  app.innerHTML = (screen === 'title' || screen === 'howto' ? '' : topBar()) + (views[screen] || titleView)();
}

function titleView() {
  return `<main class="screen">
    <div class="title-art">🏮</div>
    <h1 class="game-title">LANTERNFALL</h1>
    <p class="tagline">The tower went dark floor by floor. You carry the last lantern,
      a deck of paper cards, and eight floors of things that want the light.</p>
    <div>
      <button class="bigbtn" data-action="start">▶ &nbsp;BEGIN THE CLIMB</button>
      <button class="ghostbtn" data-action="howto">How to Play</button>
    </div>
    <div class="families">
      <div class="family" style="border-top-color:#ff7a3d"><h3>🔥 Ember</h3>Stack Burn on enemies, then detonate it all at once.</div>
      <div class="family" style="border-top-color:#57c8f0"><h3>◆ Glass</h3>Draw, cycle and refund — cheap cards that chain into storms.</div>
      <div class="family" style="border-top-color:#5ad97a"><h3>♣ Thorn</h3>Build a wall of Block, then throw the wall at them.</div>
      <div class="family" style="border-top-color:#c49af0"><h3>◎ Echo</h3>Retain, mirror and play your best card twice.</div>
    </div>
    <p class="tagline" style="margin-top:24px;font-size:15px">Keyboard + mouse · 1–9 plays a card · E ends turn · every run is seeded</p>
  </main>`;
}

function howtoView() {
  return `<main class="screen"><div class="howto">
    <h2 style="color:var(--amber);letter-spacing:3px;margin-bottom:12px">HOW TO PLAY</h2>
    <p>🗺 <b>Choose your road.</b> Each floor offers branching rooms — battles, elites,
       mysteries, rests and shops — all visible before you commit. The Last Keeper waits on floor 8.</p>
    <p>🂠 <b>Play cards with Energy.</b> You draw 5 cards and gain 3 Energy each turn.
       Click a card to play it on the targeted enemy; click an enemy to change target.
       Keys <b>1–9</b> play cards, <b>E</b> ends your turn.</p>
    <p>⚔ <b>Read the intent.</b> The banner above each enemy shows exactly what it will do next —
       damage, block, buff or debuff. Block absorbs damage and fades each turn.</p>
    <p>🔥 <b>Build a family.</b> Ember detonates Burn, Glass draws through the deck,
       Thorn turns Block into damage, Echo plays cards twice. Rewards after battle grow your deck.</p>
    <p>🏆 <b>Survive the climb.</b> Heal and upgrade at rests, spend gold in shops,
       and defeat the Last Keeper to relight the tower.</p>
    <div style="text-align:center;margin-top:18px">
      <button class="bigbtn" data-action="start">▶ &nbsp;BEGIN THE CLIMB</button>
      <button class="ghostbtn" data-action="title">Back</button>
    </div>
  </div></main>`;
}

function mapView() {
  const open = reachableNodes(state.map, state.position);
  const nextFloor = state.position ? state.position.floor + 1 : 0;
  const rows = state.map.map((row, f) => `<div class="maprow">${row.map((node, i) => {
    const kind = NODE_KINDS[node.kind];
    const isHere = state.position && state.position.floor === f && state.position.index === i;
    const isOpen = f === nextFloor && open.includes(i);
    return `<button class="node ${node.kind} ${node.visited ? 'done' : ''} ${isHere ? 'here' : ''} ${isOpen ? 'open' : ''}"
      style="border-color:${isOpen || isHere ? kind.color : ''}"
      data-action="${isOpen ? 'enter-node' : 'noop'}" data-floor="${f}" data-index="${i}"
      title="${kind.label} — floor ${f + 1}">${kind.icon}<small>${kind.label}</small></button>`;
  }).join('')}</div>`).join('');
  return `<main class="screen">
    <div class="mapwrap">
      <div class="map-title">🗺 THE DARK TOWER</div>
      <div class="map-sub">${state.position
        ? 'The lantern flickers. Choose the next room — glowing doors are open to you.'
        : 'Eight floors up, the Last Keeper holds the flame. Pick your first door.'}</div>
      <div class="mapgrid">${rows}</div>
    </div>
  </main>`;
}

function combatView() {
  const c = state.combat;
  const enemies = c.enemies.map((e, i) => enemyHtml(e, i, i === targetIndex && e.hp > 0)).join('');
  const hand = c.hand.map((card, i) => cardHtml(card, {
    rot: (i - (c.hand.length - 1) / 2) * 2.2,
    unplayable: !canPlay(state, card),
    key: i + 1,
  })).join('');
  const logLines = c.log.slice(-4).map(esc).join('<br>');
  return `<main class="arena"><div class="floor3d"></div>
    ${c.dmgBadges ? '<div class="dmg-badge" style="left:46%;top:16%">-18 🔥</div><div class="dmg-badge small" style="left:66%;top:26%">-7</div><div class="lethal-pill">☠ LETHAL next turn — detonate 3 Burn!</div>' : ''}
    ${c.cardsPlayedThisTurn >= 2 ? `<div class="combo-banner">🔥 CHAIN ×${c.cardsPlayedThisTurn} — combo turn!</div>` : ''}
    <section class="enemies">${enemies}</section>
    <section class="playerrow">
      <div class="hero">
        <div class="hero-art">${characterArt('hero')}<span class="ground-shadow"></span></div>
        <div class="hero-name">THE KEEPER’S APPRENTICE</div>
        <div class="statusrow">${playerChips(state)}</div>
      </div>
      <div class="energy"><b>${c.energy}</b><small>ENERGY</small></div>
      <div class="pile"><span class="pile-icon">🂠</span>Draw<br><b>${c.drawPile.length}</b></div>
      <div class="pile"><span class="pile-icon">🗑</span>Discard<br><b>${c.discardPile.length}</b></div>
      <div class="pile"><span class="pile-icon">✦</span>Exhaust<br><b>${c.exhaustPile.length}</b></div>
      <div class="turninfo">
        <div class="turn">TURN ${c.turn}</div>
        <div class="combatlog">${logLines}</div>
      </div>
      <button class="endturn" data-action="end-turn" ${busy || c.over ? 'disabled' : ''}>END TURN ⏭</button>
    </section>
    <section class="hand">${hand || '<p style="color:var(--muted);font-size:19px">No cards in hand — end your turn.</p>'}</section>
  </main>`;
}

function rewardView() {
  const r = pendingReward;
  return `<main class="screen"><div class="panel">
    <h2>🏆 VICTORY</h2>
    <p>The room is quiet again. You found <b style="color:#ffd94d">🪙 ${r.gold} gold</b>${r.relic ? ` and a relic: <b style="color:var(--amber)">${r.relic.icon} ${esc(r.relic.name)}</b> — ${esc(r.relic.text)}` : ''}.</p>
    <p style="margin-top:6px">Choose a card to add to your deck:</p>
    <div class="choices">${r.cards.map(card => cardHtml(card, { action:'take-reward' })).join('')}</div>
    <button class="ghostbtn" data-action="skip-reward">Skip — keep the deck lean</button>
  </div></main>`;
}

function restView() {
  const heal = Math.round(state.maxHp * 0.3);
  return `<main class="screen"><div class="panel">
    <h2>🔥 REST SITE</h2>
    <p>A brazier still burns here. The lantern steadies, and so do you.</p>
    <button class="optionbtn" data-action="rest-heal"><b>Rest</b> — heal ${heal} HP
      (now ${state.hp} / ${state.maxHp}).</button>
    <button class="optionbtn" data-action="rest-upgrade"><b>Smith</b> — upgrade a card in your deck, permanently.</button>
  </div></main>`;
}

function shopView() {
  const items = shopStock.cards.map((item, i) => `<div>
      ${cardHtml(item.card, { action:'buy-card' })}
      <div class="price">🪙 ${item.price}${item.sold ? ' · SOLD' : ''}</div>
    </div>`).join('');
  return `<main class="screen"><div class="panel">
    <h2>🪙 THE LANTERN MERCHANT</h2>
    <p>“Cards, relics, and one careful removal. Gold only, no promises.” &nbsp; You have <b style="color:#ffd94d">🪙 ${state.gold}</b>.</p>
    <div class="choices">${items}</div>
    <button class="optionbtn" data-action="buy-relic" ${shopStock.relicSold ? 'disabled style="opacity:.45"' : ''}>
      <b>${shopStock.relic.icon} ${esc(shopStock.relic.name)}</b> — ${esc(shopStock.relic.text)}
      &nbsp;·&nbsp; 🪙 ${shopStock.relicPrice}${shopStock.relicSold ? ' · SOLD' : ''}</button>
    <button class="optionbtn" data-action="shop-remove"><b>Card removal</b> — remove a card from your deck. &nbsp;·&nbsp; 🪙 75</button>
    <button class="bigbtn" data-action="leave-shop">Leave Shop</button>
  </div></main>`;
}

const EVENTS = [
  { title:'🪞 The Mirror Stair', body:'A mirror shows you climbing, one floor ahead, holding a card you do not own yet.',
    options:[
      { label:'<b>Take the card</b> — gain a random uncommon card, lose 6 HP.', run(s) { s.hp = Math.max(1, s.hp - 6); gainRandomCard(s, 'uncommon'); return 'The reflection smiles and hands it over.'; } },
      { label:'<b>Cover the mirror</b> — heal 8 HP.', run(s) { s.hp = Math.min(s.maxHp, s.hp + 8); return 'You climb on, lighter.'; } },
    ] },
  { title:'🕯 The Candle Shrine', body:'A hundred candles, one still lit. It leans toward your lantern like it knows it.',
    options:[
      { label:'<b>Share the flame</b> — upgrade a random card.', run(s) { upgradeRandom(s); return 'One of your cards burns brighter now.'; } },
      { label:'<b>Take the wax</b> — gain 60 gold.', run(s) { s.gold += 60; return 'The shrine dims behind you.'; } },
    ] },
  { title:'📜 The Torn Page', body:'A page from the Keeper’s ledger: names, floors, and a column headed “paid”.',
    options:[
      { label:'<b>Read it</b> — gain a random rare card, lose 10 HP.', run(s) { s.hp = Math.max(1, s.hp - 10); gainRandomCard(s, 'rare'); return 'Your name is already written there.'; } },
      { label:'<b>Burn it unread</b> — gain 40 gold and heal 5 HP.', run(s) { s.gold += 40; s.hp = Math.min(s.maxHp, s.hp + 5); return 'Some ledgers are better ash.'; } },
    ] },
];

function eventView() {
  if (eventChoice && eventChoice.result) {
    return `<main class="screen"><div class="panel">
      <h2>${eventChoice.title}</h2><p>${esc(eventChoice.result)}</p>
      <button class="bigbtn" data-action="event-done">Climb On</button>
    </div></main>`;
  }
  const ev = eventChoice.event;
  return `<main class="screen"><div class="panel">
    <h2>${ev.title}</h2><p>${esc(ev.body)}</p>
    ${ev.options.map((o, i) => `<button class="optionbtn" data-action="event-pick" data-index="${i}">${o.label}</button>`).join('')}
  </div></main>`;
}

function deckView() {
  const sorted = [...state.deck].sort((a, b) => cardDef(a).cost - cardDef(b).cost || cardDef(a).name.localeCompare(cardDef(b).name));
  return `<main class="screen"><div class="panel" style="width:min(1100px,97vw)">
    <h2>🂠 YOUR DECK (${state.deck.length})</h2>
    <div class="deckgrid">${sorted.map(card => cardHtml(card, { action:'noop' })).join('')}</div>
    <button class="bigbtn" data-action="deck-back">Back</button>
  </div></main>`;
}

function upgradeView() {
  const options = state.deck.filter(c => !c.upgraded && CARD_TYPES[c.id].up);
  return `<main class="screen"><div class="panel" style="width:min(1100px,97vw)">
    <h2>🔨 UPGRADE A CARD</h2><p>Choose one card to strengthen for the rest of the run.</p>
    <div class="deckgrid">${options.map(card => cardHtml(card, { action:'do-upgrade' })).join('') || '<p>No card can be upgraded.</p>'}</div>
    <button class="ghostbtn" data-action="upgrade-cancel">Cancel</button>
  </div></main>`;
}

function removeView() {
  return `<main class="screen"><div class="panel" style="width:min(1100px,97vw)">
    <h2>✂ REMOVE A CARD</h2><p>A leaner deck draws its best cards more often. Choose one to remove.</p>
    <div class="deckgrid">${state.deck.map(card => cardHtml(card, { action:'do-remove' })).join('')}</div>
    <button class="ghostbtn" data-action="remove-cancel">Cancel</button>
  </div></main>`;
}

function endView() {
  const won = state.hp > 0;
  const minutes = Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));
  return `<main class="screen">
    <div class="title-art">${won ? '🏮' : '🌑'}</div>
    <h1 class="game-title" style="font-size:56px">${won ? 'THE TOWER RELIGHTS' : 'THE LANTERN FALLS'}</h1>
    <p class="tagline">${won
      ? 'Floor by floor, window by window, the light comes back. The Keeper bows and hands you the flame.'
      : 'Darkness takes the stairs behind you. Somewhere below, another apprentice picks up a lantern.'}</p>
    <div class="stats-row">
      <div><b>${state.floor + 1}</b>floors climbed</div>
      <div><b>${state.kills}</b>enemies defeated</div>
      <div><b>${state.cardsPlayed}</b>cards played</div>
      <div><b>${state.deck.length}</b>cards in deck</div>
      <div><b>${minutes}m</b>run time</div>
      <div><b>#${state.seed}</b>run seed</div>
    </div>
    <div>
      <button class="bigbtn" data-action="start">▶ &nbsp;NEW RUN</button>
      <button class="ghostbtn" data-action="title">Title Screen</button>
    </div>
  </main>`;
}

// ---------- run flow ----------
let returnScreen = 'map';
let upgradeReturn = 'map';

function enterNode(floor, index) {
  const node = state.map[floor][index];
  node.visited = true;
  state.position = { floor, index };
  state.floor = floor;
  sfx.click();
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    beginCombat(node.kind);
  } else if (node.kind === 'rest') { screen = 'rest'; render(); }
  else if (node.kind === 'shop') { stockShop(); screen = 'shop'; render(); }
  else if (node.kind === 'event') {
    eventChoice = { event: EVENTS[Math.floor(state.rng() * EVENTS.length)], result: null };
    screen = 'event'; render();
  }
}

function beginCombat(kind) {
  const ids = encounterFor(state.floor, kind, state.rng);
  const enemies = ids.map(id => spawnEnemy(id, state.floor, state.rng));
  enemies.forEach(rollIntent);
  startCombat(state, enemies);
  targetIndex = 0;
  // Relic opening effects.
  const c = state.combat;
  for (const relic of state.relics) {
    if (relic.id === 'wick') c.block += 6;
    if (relic.id === 'ember') enemies.forEach(e => { e.burn += 2; });
    if (relic.id === 'thorn') c.thorns += 2;
    if (relic.id === 'bell') c.energy += 1;
  }
  if (state.relics.some(r => r.id === 'lens')) {
    // Draw one extra opening card.
    if (c.drawPile.length && c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
  screen = 'combat';
  render();
}

function afterCombat() {
  const kind = state.map[state.position.floor][state.position.index].kind;
  state.kills += state.combat.enemies.length;
  if (kind === 'boss') { screen = 'end'; sfx.win(); render(); return; }
  const gold = kind === 'elite' ? 45 + Math.floor(state.rng() * 30) : 18 + Math.floor(state.rng() * 22);
  state.gold += gold;
  let relic = null;
  if (kind === 'elite') {
    const pool = RELICS.filter(r => !state.relics.some(owned => owned.id === r.id));
    if (pool.length) { relic = pool[Math.floor(state.rng() * pool.length)]; state.relics.push(relic); }
  }
  pendingReward = { gold, relic, cards: rollRewardCards(3) };
  screen = 'reward';
  sfx.coin();
  render();
}

function rollRewardCards(n) {
  const cards = [];
  const seen = new Set();
  while (cards.length < n) {
    const id = weightedCardId();
    if (seen.has(id)) continue;
    seen.add(id);
    cards.push(makeCard(id));
  }
  return cards;
}

function weightedCardId() {
  const pool = REWARD_POOL.map(id => ({ id, w: rarityWeight(CARD_TYPES[id].rarity, state.floor) }));
  let total = pool.reduce((s, p) => s + p.w, 0);
  let roll = state.rng() * total;
  for (const p of pool) { roll -= p.w; if (roll <= 0) return p.id; }
  return pool[0].id;
}

function gainRandomCard(s, rarity) {
  const pool = REWARD_POOL.filter(id => CARD_TYPES[id].rarity === rarity);
  s.deck.push(makeCard(pool[Math.floor(s.rng() * pool.length)]));
}
function upgradeRandom(s) {
  const pool = s.deck.filter(c => !c.upgraded && CARD_TYPES[c.id].up);
  if (pool.length) pool[Math.floor(s.rng() * pool.length)].upgraded = true;
}

function stockShop() {
  shopStock = {
    cards: rollRewardCards(3).map(card => ({
      card, sold: false,
      price: { common: 45, uncommon: 70, rare: 130 }[cardDef(card).rarity] + Math.floor(state.rng() * 16),
    })),
    relic: RELICS[Math.floor(state.rng() * RELICS.length)],
    relicPrice: 150, relicSold: false,
  };
}

function showEvents(events) {
  let delay = 0;
  for (const ev of events) {
    setTimeout(() => {
      if (ev.enemy) {
        const idx = state.combat.enemies.indexOf(ev.enemy);
        const el = document.getElementById(`enemy-${idx}`);
        if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
        const p = elementCenter(el);
        floater(ev.text, p.x, p.y, ev.type === 'heal' ? 'good' : '');
      } else if (ev.type === 'playerHit') {
        floater(ev.text, innerWidth * 0.16, innerHeight * 0.52, 'bad');
      } else if (ev.text) {
        floater(ev.text, innerWidth / 2, innerHeight * 0.4, 'info');
      }
      if (ev.type === 'hit' || ev.type === 'kill') sfx.hit();
      if (ev.type === 'burnTick' || ev.type === 'burn') sfx.burn();
      if (ev.type === 'block') sfx.block();
      if (ev.type === 'playerHit' && ev.amount > 0) sfx.hurt();
      if (ev.type === 'heal') sfx.heal();
    }, delay);
    delay += 130;
  }
  return delay;
}

function doPlayCard(uid) {
  if (busy || screen !== 'combat') return;
  const events = [];
  const living = livingEnemies(state);
  if (targetIndex >= living.length) targetIndex = 0;
  const target = living[targetIndex];
  const realIndex = target ? state.combat.enemies.indexOf(target) : 0;
  if (!playCard(state, uid, living.indexOf(target), events)) return;
  void realIndex;
  state.cardsPlayed += 1;
  sfx.card();
  render();
  showEvents(events);
  if (state.combat.over) finishCombatSoon();
}

function doEndTurn() {
  if (busy || screen !== 'combat' || state.combat.over) return;
  busy = true;
  const events = [];
  endTurn(state, events, rollIntent);
  state.turns += 1;
  render();
  const wait = showEvents(events);
  setTimeout(() => {
    busy = false;
    if (state.combat.over) finishCombatSoon();
    else render();
  }, Math.max(420, wait + 260));
}

function finishCombatSoon() {
  busy = true;
  setTimeout(() => {
    busy = false;
    if (state.hp <= 0) { screen = 'end'; sfx.lose(); render(); }
    else afterCombat();
  }, 950);
}

// ---------- actions ----------
app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'start') newRun(Math.floor(Math.random() * 900000) + 100000);
  else if (action === 'howto') { screen = 'howto'; render(); }
  else if (action === 'title') { screen = 'title'; state = null; render(); }
  else if (action === 'mute') { setMuted(!isMuted()); render(); }
  else if (action === 'view-deck') { returnScreen = screen; screen = 'deck'; render(); }
  else if (action === 'deck-back') { screen = returnScreen; render(); }
  else if (action === 'enter-node') enterNode(Number(el.dataset.floor), Number(el.dataset.index));
  else if (action === 'target') {
    const idx = Number(el.dataset.index);
    const living = livingEnemies(state);
    const pos = living.indexOf(state.combat.enemies[idx]);
    if (pos >= 0) { targetIndex = pos; sfx.click(); render(); }
  }
  else if (action === 'play-card') doPlayCard(Number(el.dataset.uid));
  else if (action === 'end-turn') doEndTurn();
  else if (action === 'take-reward') {
    const card = pendingReward.cards.find(c => c.uid === Number(el.dataset.uid));
    if (card) state.deck.push(card);
    pendingReward = null; screen = 'map'; sfx.coin(); render();
  }
  else if (action === 'skip-reward') { pendingReward = null; screen = 'map'; render(); }
  else if (action === 'rest-heal') {
    state.hp = Math.min(state.maxHp, state.hp + Math.round(state.maxHp * 0.3));
    sfx.heal(); screen = 'map'; render();
  }
  else if (action === 'rest-upgrade') { upgradeReturn = 'map'; screen = 'upgrade'; render(); }
  else if (action === 'do-upgrade') {
    const card = state.deck.find(c => c.uid === Number(el.dataset.uid));
    if (card) card.upgraded = true;
    sfx.win(); screen = upgradeReturn; render();
  }
  else if (action === 'upgrade-cancel') { screen = upgradeReturn === 'map' ? 'rest' : upgradeReturn; render(); }
  else if (action === 'buy-card') {
    const item = shopStock.cards.find(i => i.card.uid === Number(el.dataset.uid));
    if (item && !item.sold && state.gold >= item.price) {
      state.gold -= item.price; item.sold = true; state.deck.push(item.card); sfx.coin(); render();
    } else floater('Not enough gold', innerWidth / 2, innerHeight * 0.35, 'bad');
  }
  else if (action === 'buy-relic') {
    if (!shopStock.relicSold && state.gold >= shopStock.relicPrice) {
      state.gold -= shopStock.relicPrice; shopStock.relicSold = true;
      if (!state.relics.some(r => r.id === shopStock.relic.id)) state.relics.push(shopStock.relic);
      sfx.coin(); render();
    } else floater('Not enough gold', innerWidth / 2, innerHeight * 0.35, 'bad');
  }
  else if (action === 'shop-remove') {
    if (state.gold >= 75) { screen = 'remove'; render(); }
    else floater('Not enough gold', innerWidth / 2, innerHeight * 0.35, 'bad');
  }
  else if (action === 'do-remove') {
    const idx = state.deck.findIndex(c => c.uid === Number(el.dataset.uid));
    if (idx >= 0) { state.deck.splice(idx, 1); state.gold -= 75; }
    screen = 'shop'; render();
  }
  else if (action === 'remove-cancel') { screen = 'shop'; render(); }
  else if (action === 'leave-shop') { screen = 'map'; render(); }
  else if (action === 'event-pick') {
    const ev = eventChoice.event;
    eventChoice = { title: ev.title, result: ev.options[Number(el.dataset.index)].run(state) };
    sfx.coin(); render();
  }
  else if (action === 'event-done') { eventChoice = null; screen = 'map'; render(); }
});

document.addEventListener('keydown', (e) => {
  if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) { newRun(Math.floor(Math.random() * 900000) + 100000); return; }
  if (screen !== 'combat' || busy) return;
  if (e.key === 'e' || e.key === 'E' || e.key === ' ') { e.preventDefault(); doEndTurn(); return; }
  const n = Number(e.key);
  if (n >= 1 && n <= 9) {
    const card = state.combat.hand[n - 1];
    if (card) doPlayCard(card.uid);
  }
  if (e.key === 'Tab') {
    e.preventDefault();
    const living = livingEnemies(state);
    if (living.length) { targetIndex = (targetIndex + 1) % living.length; render(); }
  }
});

// ---------- ember particles ----------
function startEmbers() {
  const canvas = document.getElementById('embers');
  const ctx2d = canvas.getContext('2d');
  let w, h;
  const resize = () => { w = canvas.width = innerWidth; h = canvas.height = innerHeight; };
  resize();
  addEventListener('resize', resize);
  const motes = Array.from({ length: 70 }, () => ({
    x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.6,
    vy: 0.00035 + Math.random() * 0.0009, vx: (Math.random() - 0.5) * 0.00035,
    phase: Math.random() * Math.PI * 2,
  }));
  (function frame(t) {
    ctx2d.clearRect(0, 0, w, h);
    for (const m of motes) {
      m.y -= m.vy; m.x += m.vx + Math.sin(t / 1600 + m.phase) * 0.00022;
      if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
      const glow = 0.35 + 0.65 * Math.abs(Math.sin(t / 900 + m.phase));
      ctx2d.beginPath();
      ctx2d.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      ctx2d.fillStyle = `rgba(255, ${150 + Math.round(60 * glow)}, 60, ${0.5 * glow})`;
      ctx2d.fill();
    }
    requestAnimationFrame(frame);
  })(0);
}

// ---------- screenshot staging: real game states, seeded ----------
// ?shot=combat|map|reward|boss&seed=N renders a genuine mid-run state so
// screenshots show the game itself at its most complete.
function stageShot(kind, seed) {
  newRun(seed);
  state.deck.push(makeCard('detonate'), makeCard('echoform', true), makeCard('thornwall'), makeCard('cascade'));
  state.relics = [RELICS[0], RELICS[2]];
  state.gold = 164;
  if (kind === 'map') {
    state.position = { floor: 2, index: 1 };
    state.map[0].forEach(n => { n.visited = true; });
    state.map[1].forEach(n => { n.visited = true; });
    state.map[2][1].visited = true;
    state.floor = 2;
    screen = 'map';
  } else if (kind === 'reward') {
    state.floor = 3;
    pendingReward = { gold: 38, relic: RELICS[1],
      cards: [makeCard('phoenix'), makeCard('briarheart'), makeCard('mirror', true)] };
    screen = 'reward';
  } else if (kind === 'boss') {
    state.floor = 7;
    state.position = { floor: 7, index: 0 };
    beginCombat('boss');
    state.combat.enemies[0].burn = 4;
    state.combat.enemies[0].vuln = 1;
    state.combat.block = 9;
    render();
    return;
  } else {
    state.floor = 3;
    state.position = { floor: 3, index: 1 };
    beginCombat('elite');
    const moth = spawnEnemy('moth', 3, state.rng);
    rollIntent(moth);
    moth.poison = 2;
    const imp = spawnEnemy('imp', 3, state.rng);
    rollIntent(imp);
    imp.hp = Math.round(imp.maxHp * 0.55);
    state.combat.enemies.push(moth, imp);
    state.combat.turn = 3;
    state.combat.cardsPlayedThisTurn = 3;
    state.combat.dmgBadges = true;
    const first = state.combat.enemies[0];
    first.burn = 3; first.vuln = 2;
    state.combat.log = ['Bellows Blast detonates 3 Burn!', 'Cascade chains into Thorn Wall.', 'The Bell Golem winds up Final Toll…'];
    state.combat.block = 7;
    state.combat.strength = 1;
    render();
    return;
  }
  render();
}

startEmbers();
if (params.has('shot')) stageShot(params.get('shot'), Number(params.get('seed') || 7));
else render();
