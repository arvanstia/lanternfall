// Combat engine: turns, energy, statuses, combos. Pure state in, events out
// so the renderer can animate every hit, block and burn tick.
import { cardDef } from './cards.js';

export function shuffle(deck, rng) {
  const a = [...deck];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function startCombat(state, enemies) {
  state.combat = {
    enemies,
    drawPile: shuffle(state.deck, state.rng),
    hand: [], discardPile: [], exhaustPile: [],
    energy: state.maxEnergy, block: 0, strength: 0, thorns: 0,
    burnPower: 0, briar: 0, echo: 0, stillness: 0,
    cardsPlayedThisTurn: 0, firstCardPlayed: false,
    turn: 1, over: false, won: false, log: [],
  };
  drawCards(state, 5);
  return state.combat;
}

export function drawCards(state, n) {
  const c = state.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discardPile.length) break;
      c.drawPile = shuffle(c.discardPile, state.rng);
      c.discardPile = [];
      log(state, 'Discard pile reshuffled into the deck.');
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

export function canPlay(state, card) {
  const c = state.combat;
  return c && !c.over && cardDef(card).cost <= c.energy;
}

export function playCard(state, cardUid, targetIndex, events) {
  const c = state.combat;
  const idx = c.hand.findIndex(card => card.uid === cardUid);
  if (idx < 0) return false;
  const card = c.hand[idx];
  const def = cardDef(card);
  if (def.cost > c.energy) return false;
  c.energy -= def.cost;
  c.hand.splice(idx, 1);
  const times = (c.echo > 0 && !c.firstCardPlayed && def.kind !== 'power') ? 2 : 1;
  if (times === 2) events.push({ type:'echo', text:'Echo! Played twice.' });
  for (let t = 0; t < times; t++) applyFx(state, def.fx, targetIndex, events, def);
  c.cardsPlayedThisTurn += 1;
  c.firstCardPlayed = true;
  if (def.exhaust) c.exhaustPile.push(card); else c.discardPile.push(card);
  log(state, `Played ${def.name}${card.upgraded ? '+' : ''}.`);
  checkEnd(state, events);
  return true;
}

function applyFx(state, fx, targetIndex, events, def) {
  const c = state.combat;
  const target = livingEnemies(state)[targetIndex] || livingEnemies(state)[0];
  if (fx.block) { c.block += fx.block; events.push({ type:'block', text:`+${fx.block} Block` }); }
  if (fx.draw) drawCards(state, fx.draw);
  if (fx.energy) { c.energy += fx.energy; events.push({ type:'energy', text:`+${fx.energy} Energy` }); }
  if (fx.strength) c.strength += fx.strength;
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.burnPower) c.burnPower += fx.burnPower;
  if (fx.briar) c.briar += fx.briar;
  if (fx.echo) c.echo += fx.echo;
  if (fx.stillness) c.stillness = Math.max(c.stillness, fx.stillness);
  if (fx.heal) {
    const healed = Math.min(state.maxHp - state.hp, fx.heal);
    state.hp += healed;
    events.push({ type:'heal', text:`+${healed} HP` });
  }
  if (fx.dmgAll) for (const e of livingEnemies(state)) damageEnemy(state, e, fx.dmgAll + c.strength, events);
  if (fx.burnAll) for (const e of livingEnemies(state)) { e.burn += fx.burnAll; events.push({ type:'burn', enemy:e, text:`🔥${e.burn}` }); }
  if (!target) return;
  if (fx.cascade) damageEnemy(state, target, fx.cascade * Math.max(1, c.cardsPlayedThisTurn) + c.strength, events);
  if (fx.riposte) damageEnemy(state, target, Math.max(fx.riposte, c.block) + c.strength, events);
  if (fx.detonate) {
    const bonus = target.burn * fx.detonate;
    if (bonus) events.push({ type:'detonate', enemy:target, text:`💥 +${bonus}` });
    target.burn = 0;
    damageEnemy(state, target, fx.dmg + bonus + c.strength, events);
  } else if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) damageEnemy(state, target, fx.dmg + c.strength, events);
  }
  if (fx.burn) { target.burn += fx.burn; events.push({ type:'burn', enemy:target, text:`🔥${target.burn}` }); }
  if (fx.poison) { target.poison += fx.poison; events.push({ type:'poison', enemy:target, text:`☠${target.poison}` }); }
  if (fx.weak) target.weak += fx.weak;
  if (fx.vuln) target.vuln += fx.vuln;
  void def;
}

export function damageEnemy(state, enemy, raw, events) {
  if (enemy.hp <= 0) return;
  let dmg = Math.max(0, Math.round(raw));
  if (enemy.vuln > 0) dmg = Math.round(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  events.push({ type:'hit', enemy, amount:dealt, blocked,
                text: dealt > 0 ? `-${dealt}` : 'Blocked' });
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    events.push({ type:'kill', enemy, text:`${enemy.name} falls!` });
    log(state, `${enemy.name} defeated.`);
  }
}

export function damagePlayer(state, raw, events, source) {
  const c = state.combat;
  const blocked = Math.min(c.block, raw);
  c.block -= blocked;
  const dealt = raw - blocked;
  state.hp -= dealt;
  events.push({ type:'playerHit', amount:dealt, blocked,
                text: dealt > 0 ? `-${dealt} HP` : 'Blocked!' });
  if (c.thorns > 0 && source && source.hp > 0 && raw > 0) {
    damageEnemy(state, source, c.thorns, events);
    events.push({ type:'thorns', enemy:source, text:`♣${c.thorns}` });
  }
  if (state.hp <= 0) { state.hp = 0; c.over = true; c.won = false; }
}

export function endTurn(state, events, rollIntent) {
  const c = state.combat;
  if (c.over) return;
  // Retain cards stay; the rest are discarded.
  c.hand = c.hand.filter(card => {
    if (cardDef(card).retain) return true;
    c.discardPile.push(card);
    return false;
  });
  for (const enemy of livingEnemies(state)) {
    // Burn and poison tick before the enemy acts.
    if (enemy.burn > 0) {
      const tick = enemy.burn + c.burnPower;
      enemy.hp -= tick;
      events.push({ type:'burnTick', enemy, amount:tick, text:`🔥-${tick}` });
      enemy.burn = Math.max(0, enemy.burn - 1);
      if (enemy.hp <= 0) { enemy.hp = 0; events.push({ type:'kill', enemy, text:`${enemy.name} burns out!` }); continue; }
    }
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      events.push({ type:'poisonTick', enemy, amount:enemy.poison, text:`☠-${enemy.poison}` });
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) { enemy.hp = 0; events.push({ type:'kill', enemy, text:`${enemy.name} succumbs!` }); continue; }
    }
    enemy.block = 0;
    actEnemy(state, enemy, events);
    if (c.over) return;
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    rollIntent(enemy);
  }
  checkEnd(state, events);
  if (c.over) return;
  c.turn += 1;
  c.energy = state.maxEnergy;
  c.block = Math.min(c.block, c.stillness);
  c.cardsPlayedThisTurn = 0;
  c.firstCardPlayed = false;
  if (c.briar > 0) { c.block += c.briar; c.thorns += 1; }
  drawCards(state, 5);
  log(state, `— Turn ${c.turn} —`);
}

function actEnemy(state, enemy, events) {
  const m = enemy.intent;
  if (!m) return;
  log(state, `${enemy.name}: ${m.label}.`);
  events.push({ type:'enemyAct', enemy, text:m.label });
  if (m.kind === 'attack') {
    let per = m.dmg + enemy.strength;
    if (enemy.weak > 0) per = Math.ceil(per * 0.75);
    for (let h = 0; h < (m.hits || 1); h++) {
      damagePlayer(state, per, events, enemy);
      if (state.combat.over) return;
    }
    if (m.poison) events.push({ type:'note', text:`Poisoned! (${m.poison})` });
    if (m.vuln) events.push({ type:'note', text:'You are Vulnerable!' });
    if (m.burnSelf) enemy.burn += m.burnSelf;
  } else if (m.kind === 'block') {
    enemy.block += m.block;
    if (m.strength) enemy.strength += m.strength;
  } else if (m.kind === 'buff') {
    if (m.strength) enemy.strength += m.strength;
    if (m.block) enemy.block += m.block;
  } else if (m.kind === 'debuff') {
    events.push({ type:'note', text: m.weak ? 'Your attacks weaken!' : 'You are exposed!' });
  } else if (m.kind === 'heal') {
    enemy.hp = Math.min(enemy.maxHp, enemy.hp + m.heal);
    events.push({ type:'heal', enemy, text:`+${m.heal}` });
  }
}

export function livingEnemies(state) {
  return state.combat.enemies.filter(e => e.hp > 0);
}

function checkEnd(state, events) {
  const c = state.combat;
  if (!c.over && livingEnemies(state).length === 0) {
    c.over = true;
    c.won = true;
    events.push({ type:'victory', text:'Victory!' });
  }
}

function log(state, line) {
  state.combat.log.push(line);
  if (state.combat.log.length > 40) state.combat.log.shift();
}
