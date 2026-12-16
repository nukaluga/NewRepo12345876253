global.window = {};
require('../js/maps.js');
const W = global.window.WORLD;
const SOLID = W.SOLID;
let problems = 0;
function prob(msg) { console.log('PROBLEM: ' + msg); problems++; }

for (const [name, m] of Object.entries(W.MAPS)) {
  const widths = new Set(m.rows.map(r => r.length));
  if (widths.size > 1) prob(`${name}: inconsistent row widths ${[...widths].join(',')}`);
  const w = Math.max(...m.rows.map(r => r.length));
  console.log(`${name}: ${w}x${m.rows.length} music=${m.music} warps=${(m.warps||[]).length} npcs=${(m.npcs||[]).length}`);
  for (const wp of m.warps || []) {
    const ch = (m.rows[wp.y] || '')[wp.x];
    if (ch === undefined) prob(`${name}: warp (${wp.x},${wp.y}) out of bounds`);
    else if (SOLID.has(ch)) prob(`${name}: warp (${wp.x},${wp.y}) on solid tile '${ch}'`);
    const tm = W.MAPS[wp.to];
    const tch = (tm.rows[wp.ty] || '')[wp.tx];
    if (tch === undefined) prob(`${name}: warp target (${wp.tx},${wp.ty}) in ${wp.to} out of bounds`);
    else if (SOLID.has(tch)) prob(`${name}: warp target (${wp.tx},${wp.ty}) in ${wp.to} is solid '${tch}'`);
  }
  for (const n of m.npcs || []) {
    const ch = (m.rows[n.y] || '')[n.x];
    if (ch === undefined) prob(`${name}: npc ${n.id} (${n.x},${n.y}) out of bounds`);
    else if (SOLID.has(ch)) prob(`${name}: npc ${n.id} (${n.x},${n.y}) on solid '${ch}'`);
  }
  for (const s of m.signs || []) {
    const ch = (m.rows[s.y] || '')[s.x];
    if (ch !== 'S') prob(`${name}: sign (${s.x},${s.y}) not on 'S' tile (got '${ch}')`);
  }
  if (m.encounters) {
    const present = new Set(m.rows.join('').split(''));
    for (const t of m.encounters.tiles) if (!present.has(t)) prob(`${name}: encounter tile '${t}' not in map`);
  }
}
console.log(problems ? `\n${problems} problems` : '\nAll checks passed');
