// Original Lanternfall foes. Each has a readable intent cycle so the
// player plans around what is coming, not around hidden dice.
export const ENEMY_TYPES = {
  moth:    { name:'Ash Moth', art:'🦋', hp:[26,32], hue:40,
             moves:[ {kind:'attack', dmg:6, label:'Flutter Cut'},
                     {kind:'buff', strength:2, label:'Gather Ash'},
                     {kind:'attack', dmg:8, label:'Dust Dive'} ] },
  imp:     { name:'Cinder Imp', art:'👺', hp:[30,38], hue:12,
             moves:[ {kind:'attack', dmg:7, label:'Ember Jab'},
                     {kind:'attack', dmg:5, hits:2, label:'Twin Sparks'},
                     {kind:'debuff', weak:1, label:'Smoke in Eyes'} ] },
  warden:  { name:'Paper Warden', art:'🗿', hp:[44,54], hue:210,
             moves:[ {kind:'block', block:10, label:'Fold Shield'},
                     {kind:'attack', dmg:11, label:'Paper Slam'},
                     {kind:'attack', dmg:7, vuln:1, label:'Crease & Cut'} ] },
  serpent: { name:'Glass Serpent', art:'🐍', hp:[36,44], hue:170,
             moves:[ {kind:'attack', dmg:6, poison:2, label:'Venom Bite'},
                     {kind:'debuff', vuln:2, label:'Hypnotic Coil'},
                     {kind:'attack', dmg:13, label:'Shatter Strike'} ] },
  knight:  { name:'Hollow Knight', art:'♞', hp:[58,70], hue:260, elite:true,
             moves:[ {kind:'attack', dmg:12, label:'Hollow Slash'},
                     {kind:'block', block:14, strength:1, label:'Raise the Visor'},
                     {kind:'attack', dmg:6, hits:3, label:'Triple Toll'} ] },
  witch:   { name:'Wick Witch', art:'🧙', hp:[48,58], hue:300, elite:true,
             moves:[ {kind:'debuff', weak:2, label:'Dim the Flame'},
                     {kind:'attack', dmg:10, burnSelf:2, label:'Stolen Fire'},
                     {kind:'heal', heal:12, label:'Trim the Wick'} ] },
  golem:   { name:'Bell Golem', art:'🔔', hp:[66,80], hue:48, elite:true,
             moves:[ {kind:'block', block:16, label:'Iron Resonance'},
                     {kind:'attack', dmg:16, label:'Final Toll'},
                     {kind:'attack', dmg:8, hits:2, label:'Echoing Peal'} ] },
  keeper:  { name:'THE LAST KEEPER', art:'🏮', hp:[150,150], hue:24, boss:true,
             moves:[ {kind:'attack', dmg:14, label:'Keeper’s Rebuke'},
                     {kind:'debuff', weak:1, vuln:1, label:'Snuff the Light'},
                     {kind:'attack', dmg:8, hits:3, label:'Three Bells'},
                     {kind:'buff', strength:2, block:12, label:'Relight'} ] },
};

export function encounterFor(floor, kind, rng) {
  if (kind === 'boss') return ['keeper'];
  if (kind === 'elite') return [pick(rng, ['knight','witch','golem'])];
  const early = [['moth'], ['imp'], ['moth','moth'], ['imp','moth']];
  const mid   = [['warden'], ['serpent'], ['imp','imp'], ['warden','moth'], ['serpent','imp']];
  const late  = [['warden','serpent'], ['knight'], ['witch','moth'], ['golem'], ['serpent','serpent']];
  const table = floor <= 2 ? early : floor <= 5 ? mid : late;
  return table[Math.floor(rng() * table.length)];
}

function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }

export function spawnEnemy(id, floor, rng) {
  const def = ENEMY_TYPES[id];
  const hp = Math.round(def.hp[0] + rng() * (def.hp[1] - def.hp[0]) + floor * 1.6);
  return {
    id, name: def.name, art: def.art, hue: def.hue, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, strength: 0,
    burn: 0, poison: 0, weak: 0, vuln: 0,
    moveIndex: Math.floor(rng() * def.moves.length),
    intent: null,
  };
}

export function rollIntent(enemy) {
  const moves = ENEMY_TYPES[enemy.id].moves;
  enemy.intent = moves[enemy.moveIndex % moves.length];
  enemy.moveIndex += 1;
  return enemy.intent;
}

export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  const str = enemy.strength || 0;
  if (m.kind === 'attack') {
    const per = Math.max(0, m.dmg + str - (enemy.weak > 0 ? Math.ceil((m.dmg + str) * 0.25) : 0));
    return `⚔ ${per}${m.hits ? '×' + m.hits : ''}`;
  }
  if (m.kind === 'block') return `🛡 ${m.block}`;
  if (m.kind === 'buff') return '⬆ Buff';
  if (m.kind === 'debuff') return '⬇ Debuff';
  if (m.kind === 'heal') return `✚ ${m.heal}`;
  return m.label;
}
