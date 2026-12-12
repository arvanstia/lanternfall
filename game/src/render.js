// Rendering helpers: cards, enemies, intents and status chips as HTML.
import { cardDef } from './cards.js';
import { intentText } from './enemies.js';
import { characterArt } from './art.js';

export function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
}

export function cardHtml(card, opts = {}) {
  const def = cardDef(card);
  const rot = opts.rot ?? 0;
  const cls = ['card', def.rarity, card.upgraded ? 'upgraded' : '', opts.unplayable ? 'unplayable' : ''].join(' ');
  return `<article class="${cls}" style="--hue:${def.hue}; transform: rotate(${rot}deg)"
      data-action="${opts.action || 'play-card'}" data-uid="${card.uid}" data-id="${card.id}"
      title="${esc(def.name)} — ${esc(def.text)}">
    <div class="cost">${def.cost}</div>
    <div class="art">${def.icon}</div>
    <div class="name">${esc(def.name)}${card.upgraded ? '+' : ''}</div>
    <div class="kind">${def.kind} · ${def.rarity}</div>
    <div class="text">${esc(def.text)}</div>
    ${def.family ? `<div class="card-family">${def.family} family</div>` : ''}
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}
  </article>`;
}

export function enemyHtml(enemy, index, targeted) {
  const hpPct = Math.max(0, Math.round(enemy.hp / enemy.maxHp * 100));
  const calm = enemy.intent && enemy.intent.kind !== 'attack';
  return `<section class="enemy ${enemy.boss ? 'boss' : ''} ${enemy.hp <= 0 ? 'dead' : ''} ${targeted ? 'targeted' : ''}"
      style="--hue:${enemy.hue}" data-action="target" data-index="${index}" id="enemy-${index}">
    <div class="intent ${calm ? 'calm' : ''}">${esc(intentText(enemy))}
      <small>${esc(enemy.intent ? enemy.intent.label : '')}</small></div>
    <div class="enemy-art">${characterArt(enemy.id)}<span class="ground-shadow"></span></div>
    <div class="enemy-name">${esc(enemy.name)}</div>
    <div class="hpbar enemy-hp"><i style="width:${hpPct}%"></i>
      <span>${enemy.hp} / ${enemy.maxHp}${enemy.block ? ` · 🛡${enemy.block}` : ''}</span></div>
    <div class="statusrow">${statusChips(enemy)}</div>
  </section>`;
}

export function statusChips(enemy) {
  const chips = [];
  if (enemy.burn) chips.push(`<span class="chip burn">🔥 Burn ${enemy.burn}</span>`);
  if (enemy.poison) chips.push(`<span class="chip poison">☠ Poison ${enemy.poison}</span>`);
  if (enemy.weak) chips.push(`<span class="chip weak">⬇ Weak ${enemy.weak}</span>`);
  if (enemy.vuln) chips.push(`<span class="chip vuln">◎ Vulnerable ${enemy.vuln}</span>`);
  if (enemy.strength) chips.push(`<span class="chip str">⬆ Strength ${enemy.strength}</span>`);
  if (enemy.block) chips.push(`<span class="chip block">🛡 Block ${enemy.block}</span>`);
  return chips.join('');
}

export function playerChips(state) {
  const c = state.combat;
  if (!c) return '';
  const chips = [];
  if (c.block) chips.push(`<span class="chip block">🛡 Block ${c.block}</span>`);
  if (c.strength) chips.push(`<span class="chip str">⬆ Strength ${c.strength}</span>`);
  if (c.thorns) chips.push(`<span class="chip poison">♣ Thorns ${c.thorns}</span>`);
  if (c.echo) chips.push(`<span class="chip weak">◎ Echo Form</span>`);
  if (c.briar) chips.push(`<span class="chip poison">❦ Briar Heart</span>`);
  return chips.join('');
}

export function floater(text, x, y, cls = '') {
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  document.getElementById('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

export function elementCenter(el) {
  if (!el) return { x: innerWidth / 2, y: innerHeight / 2 };
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 3 };
}
