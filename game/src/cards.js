// Lanternfall card library: every card is original, grouped into four
// build-defining families that combine into plans.
//  Ember  - stack Burn, then detonate it
//  Glass  - draw and cycle cheap cards
//  Thorn  - turn Block into damage
//  Echo   - retain, replay and double effects
export const CARD_TYPES = {
  strike:      { name:'Lantern Strike', cost:1, kind:'attack', rarity:'starter', icon:'⚔', hue:28,
                 text:'Deal 6 damage.', fx:{ dmg:6 }, up:{ dmg:9, text:'Deal 9 damage.' } },
  guard:       { name:'Paper Guard', cost:1, kind:'skill', rarity:'starter', icon:'🛡', hue:200,
                 text:'Gain 5 Block.', fx:{ block:5 }, up:{ block:8, text:'Gain 8 Block.' } },
  spark:       { name:'Spark Toss', cost:0, kind:'attack', rarity:'common', icon:'✦', hue:36, family:'Ember',
                 text:'Deal 3 damage. Apply 2 Burn.', fx:{ dmg:3, burn:2 },
                 up:{ dmg:4, burn:3, text:'Deal 4 damage. Apply 3 Burn.' } },
  kindle:      { name:'Kindle', cost:1, kind:'skill', rarity:'common', icon:'🔥', hue:18, family:'Ember',
                 text:'Apply 4 Burn to ALL enemies.', fx:{ burnAll:4 },
                 up:{ burnAll:6, text:'Apply 6 Burn to ALL enemies.' } },
  detonate:    { name:'Bellows Blast', cost:2, kind:'attack', rarity:'uncommon', icon:'💥', hue:8, family:'Ember',
                 text:'Deal 8 damage, plus 3 for each Burn on the target. Remove its Burn.',
                 fx:{ dmg:8, detonate:3 },
                 up:{ dmg:11, detonate:4, text:'Deal 11 damage, plus 4 for each Burn. Remove its Burn.' } },
  oilskin:     { name:'Oilskin Coat', cost:1, kind:'skill', rarity:'common', icon:'🧥', hue:24, family:'Ember',
                 text:'Gain 4 Block. Your Burn ticks deal +1 this combat.', fx:{ block:4, burnPower:1 },
                 up:{ block:7, text:'Gain 7 Block. Your Burn ticks deal +1 this combat.' } },
  shard:       { name:'Glass Shard', cost:0, kind:'attack', rarity:'common', icon:'◆', hue:190, family:'Glass',
                 text:'Deal 4 damage. Draw 1 card.', fx:{ dmg:4, draw:1 },
                 up:{ dmg:6, text:'Deal 6 damage. Draw 1 card.' } },
  insight:     { name:'Clear Insight', cost:1, kind:'skill', rarity:'common', icon:'👁', hue:205, family:'Glass',
                 text:'Draw 2 cards.', fx:{ draw:2 }, up:{ draw:3, text:'Draw 3 cards.' } },
  cascade:     { name:'Cascade', cost:2, kind:'attack', rarity:'uncommon', icon:'≋', hue:215, family:'Glass',
                 text:'Deal 4 damage for each card you played this turn.', fx:{ cascade:4 },
                 up:{ cascade:6, text:'Deal 6 damage for each card you played this turn.' } },
  refund:      { name:'Second Wind', cost:0, kind:'skill', rarity:'uncommon', icon:'↺', hue:160, family:'Glass', exhaust:true,
                 text:'Gain 1 Energy. Draw 1 card. Exhaust.', fx:{ energy:1, draw:1 },
                 up:{ energy:2, text:'Gain 2 Energy. Draw 1 card. Exhaust.' } },
  thornwall:   { name:'Thorn Wall', cost:1, kind:'skill', rarity:'common', icon:'♣', hue:130, family:'Thorn',
                 text:'Gain 7 Block. Gain 2 Thorns.', fx:{ block:7, thorns:2 },
                 up:{ block:10, thorns:3, text:'Gain 10 Block. Gain 3 Thorns.' } },
  riposte:     { name:'Riposte', cost:1, kind:'attack', rarity:'common', icon:'↩', hue:120, family:'Thorn',
                 text:'Deal damage equal to your Block (min 5).', fx:{ riposte:5 },
                 up:{ riposte:8, text:'Deal damage equal to your Block (min 8).' } },
  briarheart:  { name:'Briar Heart', cost:2, kind:'power', rarity:'rare', icon:'❦', hue:110, family:'Thorn',
                 text:'At the start of your turn, gain 4 Block and 1 Thorns.', fx:{ briar:4 },
                 up:{ briar:6, text:'At the start of your turn, gain 6 Block and 1 Thorns.' } },
  echoform:    { name:'Echo Form', cost:2, kind:'power', rarity:'rare', icon:'◎', hue:270, family:'Echo',
                 text:'The first card you play each turn is played twice.', fx:{ echo:1 },
                 up:{ cost:1, text:'The first card you play each turn is played twice.' } },
  keepsake:    { name:'Keepsake', cost:0, kind:'skill', rarity:'uncommon', icon:'✧', hue:285, family:'Echo', retain:true,
                 text:'Retain. Gain 3 Block and draw 1 card.', fx:{ block:3, draw:1 },
                 up:{ block:5, draw:2, text:'Retain. Gain 5 Block and draw 2 cards.' } },
  mirror:      { name:'Mirror Cut', cost:1, kind:'attack', rarity:'uncommon', icon:'◐', hue:255, family:'Echo',
                 text:'Deal 5 damage twice.', fx:{ dmg:5, hits:2 },
                 up:{ dmg:7, text:'Deal 7 damage twice.' } },
  heavy:       { name:'Iron Bell', cost:2, kind:'attack', rarity:'common', icon:'🔔', hue:45,
                 text:'Deal 14 damage. Apply 1 Weak.', fx:{ dmg:14, weak:1 },
                 up:{ dmg:19, weak:2, text:'Deal 19 damage. Apply 2 Weak.' } },
  expose:      { name:'Expose', cost:1, kind:'skill', rarity:'common', icon:'◎', hue:330,
                 text:'Apply 2 Vulnerable. Draw 1 card.', fx:{ vuln:2, draw:1 },
                 up:{ vuln:3, text:'Apply 3 Vulnerable. Draw 1 card.' } },
  venom:       { name:'Night Venom', cost:1, kind:'skill', rarity:'uncommon', icon:'☠', hue:95,
                 text:'Apply 5 Poison.', fx:{ poison:5 }, up:{ poison:8, text:'Apply 8 Poison.' } },
  rally:       { name:'Rallying Light', cost:1, kind:'skill', rarity:'uncommon', icon:'☀', hue:50,
                 text:'Gain 2 Strength. Gain 4 Block.', fx:{ strength:2, block:4 },
                 up:{ strength:3, block:6, text:'Gain 3 Strength. Gain 6 Block.' } },
  whirl:       { name:'Lantern Whirl', cost:2, kind:'attack', rarity:'uncommon', icon:'✺', hue:38,
                 text:'Deal 9 damage to ALL enemies.', fx:{ dmgAll:9 },
                 up:{ dmgAll:13, text:'Deal 13 damage to ALL enemies.' } },
  mend:        { name:'Mend the Wick', cost:1, kind:'skill', rarity:'rare', icon:'✚', hue:150, exhaust:true,
                 text:'Heal 6 HP. Draw 1 card. Exhaust.', fx:{ heal:6, draw:1 },
                 up:{ heal:10, draw:2, text:'Heal 10 HP. Draw 2 cards. Exhaust.' } },
  phoenix:     { name:'Phoenix Verse', cost:3, kind:'attack', rarity:'rare', icon:'🕊', hue:14, family:'Ember',
                 text:'Deal 18 damage to ALL enemies. Apply 3 Burn to ALL.', fx:{ dmgAll:18, burnAll:3 },
                 up:{ dmgAll:24, burnAll:4, text:'Deal 24 damage to ALL enemies. Apply 4 Burn to ALL.' } },
  stillness:   { name:'Stillness', cost:1, kind:'power', rarity:'uncommon', icon:'☾', hue:230, family:'Echo',
                 text:'At the end of your turn, keep up to 2 Block.', fx:{ stillness:2 },
                 up:{ stillness:4, text:'At the end of your turn, keep up to 4 Block.' } },
};

export const REWARD_POOL = Object.keys(CARD_TYPES).filter(id => CARD_TYPES[id].rarity !== 'starter');

export function starterDeck() {
  return ['strike','strike','strike','strike','guard','guard','guard','guard','spark','insight']
    .map(id => makeCard(id));
}

let uid = 1;
export function makeCard(id, upgraded = false) {
  return { uid: uid++, id, upgraded };
}

export function cardDef(card) {
  const base = CARD_TYPES[card.id];
  if (!card.upgraded || !base.up) return base;
  return { ...base, ...base.up, fx: { ...base.fx, ...pickFx(base.up) } };
}
function pickFx(up) {
  const fx = {};
  for (const k of ['dmg','block','burn','burnAll','draw','energy','thorns','riposte','cascade',
                   'weak','vuln','poison','strength','dmgAll','heal','detonate','hits','briar','stillness']) {
    if (k in up) fx[k] = up[k];
  }
  return fx;
}

export function rarityWeight(rarity, floor) {
  if (rarity === 'rare') return 4 + floor;
  if (rarity === 'uncommon') return 30;
  return 62;
}
