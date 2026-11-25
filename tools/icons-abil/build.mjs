// Round 19 (icons-abil): writes every hero ability's icon to art/icons/abilities/<id>.svg and the sheets the pictures
// for the designer are made from (tools/icons-abil/sheets/*.html, rendered by render.mjs).
//   node tools/icons-abil/build.mjs [--only id,id]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { Ctx } from '../iconkit/kit.mjs';
import { abilityTile } from '../iconkit/tile.mjs';
import { ICONS } from './abilities.mjs';
for (const g of ['g1', 'g2', 'g3', 'g4', 'g5', 'options']) { try { await import('./' + g + '.mjs'); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND' || !String(e.message).includes(g + '.mjs')) throw e; } }
import { HEROES } from '../../js/heroes.js';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
const OUT = path.join(ROOT, 'art', 'icons', 'abilities'); fs.mkdirSync(OUT, { recursive: true });

export const LIST = []; // [{ id, name, hero, heroName, role }]
for (const [hid, h] of Object.entries(HEROES)) for (const a of h.abilities) LIST.push({ id: a.id, name: a.name, hero: hid, heroName: h.name, role: h.role, desc: a.desc });

export function draw(id, role, size = 64, prefix = id) {
  const d = ICONS[id]; if (!d) return null;
  const c = new Ctx(prefix);
  return c.svg(abilityTile(c, role, d.el, d.draw(c), { glow: d.glow }), { size });
}
let n = 0; const missing = [];
for (const a of LIST) {
  const svg = draw(a.id, a.role);
  if (!svg) { missing.push(a.id); continue; }
  fs.writeFileSync(path.join(OUT, a.id + '.svg'), svg + '\n'); n++;
}
console.log('wrote', n, 'icons;', missing.length, 'missing' + (missing.length ? ': ' + missing.join(' ') : ''));

// ------------------------------------------------------------------ sheets
const SH = path.join(HERE, 'sheets'); fs.mkdirSync(SH, { recursive: true });
const src = (id) => `../../../art/icons/abilities/${id}.svg`;
const CSS = `*{box-sizing:border-box}html,body{margin:0;background:#0E1120;color:#F2E8D2;font:650 13px/1.3 ui-rounded,"SF Pro Rounded",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#shot{padding:14px}h1{font-size:20px;font-weight:850;margin:0}.sub{font-size:12px;color:#9BA2C0;margin-top:3px}.cap{font-size:10px;font-weight:850;letter-spacing:.09em;text-transform:uppercase;color:#9BA2C0}
img{display:block}`;
const page = (body, extra = '') => `<!doctype html><meta charset="utf-8"><style>${CSS}${extra}</style><body><div id="shot">${body}</div></body>\n`;
const jobs = [];
const job = (name, html, w, scale, dir) => { fs.writeFileSync(path.join(SH, name + '.html'), html); jobs.push([name, w, scale, dir]); };
const W = 'tools/icons-abil/out', D = 'design/r19-icons/abilities';

// my working sheet: every icon big, then at the HUD's 24 px (at the phone's 3x)
const have = LIST.filter((a) => ICONS[a.id]);
const chunk = (arr, k) => arr.reduce((o, x, i) => (i % k ? o[o.length - 1].push(x) : o.push([x]), o), []);
chunk(have, 30).forEach((part, i) => {
  job(`work-${i}`, page(`<div style="display:grid;grid-template-columns:repeat(6,110px);gap:10px 6px">${part.map((a) => `<div style="text-align:center"><img src="${src(a.id)}" width="80" height="80" style="margin:0 auto">
    <div style="display:flex;gap:4px;justify-content:center;margin-top:4px;align-items:end"><img src="${src(a.id)}" width="34" height="34"><img src="${src(a.id)}" width="24" height="24"></div>
    <div style="font-size:9px;color:#C8CCE0;margin-top:2px">${a.name}<br><span style="color:#7A82A6">${a.heroName}</span></div></div>`).join('')}</div>`), 720, 2, W);
});
fs.writeFileSync(path.join(SH, 'jobs.json'), JSON.stringify(jobs));

// the two redrawn ones: every try, big and at the HUD's size
const { OPTIONS } = await import('./options.mjs');
const optSvg = (id, o, size) => { const c = new Ctx(`${id}-${o.key}-${size}`); return c.svg(abilityTile(c, LIST.find((a) => a.id === id).role, o.el, o.draw(c)), { size }); };
for (const [id, list] of Object.entries(OPTIONS)) {
  job(`opt-${id}`, page(`<div style="display:flex;gap:14px">${list.map((o) => `<div style="width:170px;text-align:center">${optSvg(id, o, 120).replace('<svg ', '<svg style="display:block;margin:0 auto" ')}
    <div style="display:flex;gap:8px;justify-content:center;margin-top:8px;align-items:end">${optSvg(id, o, 34)}${optSvg(id, o, 24)}</div>
    <div style="font-weight:850;margin-top:6px">${o.key.toUpperCase()} · ${o.name}</div></div>`).join('')}</div>`), 560, 3, D);
}
fs.writeFileSync(path.join(SH, 'jobs.json'), JSON.stringify(jobs));

// ------------------------------------------------------------------ the designer's sheets
const ROLES = [['tank', 'Tanks'], ['melee', 'Melee'], ['skirmish', 'Skirmishers'], ['ranged', 'Ranged'], ['caster', 'Casters'], ['support', 'Support']];
const ROLE_C = { tank: '#5B8CDB', melee: '#D0664E', skirmish: '#7DB046', ranged: '#4FA37A', caster: '#9B7BD6', support: '#E6A935' };
export const GROUPS = [];
for (const [role, title] of ROLES) {
  const hs = [...new Set(LIST.filter((a) => a.role === role).map((a) => a.hero))];
  GROUPS.push({ role, title, heroes: hs });
  const cell = (hid) => { const ab = LIST.filter((a) => a.hero === hid); return `<div style="background:#171B2E;border-radius:14px;box-shadow:inset 0 0 0 1px #2E3560;padding:10px 10px 8px">
    <div style="font-size:15px;font-weight:850">${ab[0].heroName}</div>
    <div style="display:flex;gap:8px;margin-top:8px">${ab.map((a) => `<div style="width:84px;text-align:center"><img src="${src(a.id)}" width="84" height="84"><div style="font-size:10.5px;line-height:1.15;margin-top:4px;color:#C8CCE0;height:25px">${a.name}</div></div>`).join('')}</div>
    <div style="display:flex;gap:6px;align-items:center;margin-top:2px"><span class="cap" style="font-size:8.5px">HUD size</span>${ab.map((a) => `<img src="${src(a.id)}" width="24" height="24">`).join('')}</div></div>`; };
  job(`set-${role}`, page(`<h1 style="color:${ROLE_C[role]}">${title}</h1><div class="sub">Every ${title === 'Support' ? 'support hero' : title.toLowerCase().replace(/s$/, '')}'s three abilities. Square border in the role colour, the backdrop in the ability's element.</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px">${hs.map(cell).join('')}</div>`), 900, 2, D);
}
// the whole set on one page, small: does it hang together
job('set-all', page(`<h1>All ${LIST.length} ability icons</h1><div class="sub">Grouped by role: tanks, melee, skirmishers, ranged, casters, support.</div>
  ${GROUPS.map((g) => `<div class="cap" style="margin:12px 0 6px;color:${ROLE_C[g.role]}">${g.title}</div><div style="display:flex;flex-wrap:wrap;gap:5px">${LIST.filter((a) => a.role === g.role).map((a) => `<img src="${src(a.id)}" width="44" height="44" title="${a.name}">`).join('')}</div>`).join('')}`), 900, 2, D);

// the cooldown look: three ways, at the HUD's size and twice it
const CDCSS = `.ab{position:relative;display:block;border-radius:22%}.ab img{display:block;width:100%;height:100%}
.ab .w{position:absolute;inset:11.9%;border-radius:17%;background:conic-gradient(rgba(8,10,20,.72) calc(var(--p)*360deg),rgba(8,10,20,0) 0deg)}
.cdA .ab.cd img{filter:saturate(.55)}
.cdB .ab.cd img{filter:grayscale(.85) brightness(.7)}
.cdB .ab .rim{position:absolute;inset:0;border-radius:22%;padding:9.5%;background:conic-gradient(rgba(14,17,32,0) calc((1 - var(--p))*360deg),rgba(14,17,32,.9) 0deg);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.cdC .ab.cd .grey{position:absolute;inset:0;width:100%;height:100%;filter:grayscale(1) brightness(.55);clip-path:inset(0 0 calc((1 - var(--p))*100%) 0)}
.ab.off{opacity:.38;filter:grayscale(1) brightness(.8)}.ab.ready{box-shadow:0 0 7px var(--ac)}`;
const CD = [['A', 'cdA', 'Clock wipe over the picture', 'Round 14\'s style A cooldown: a dark wedge sweeps away over the picture, the border stays lit. In the game now.'],
  ['B', 'cdB', 'The border drains', 'Round 14\'s style C cooldown: the picture greys while it waits, the border fills back round like a clock.'],
  ['C', 'cdC', 'Colour fills back up', 'The picture is grey and its colour rises from the bottom as it comes round.']];
const abBox = (id, px, st, p, ac) => `<span class="ab ${st}" style="width:${px}px;height:${px}px;--p:${p};--ac:${ac}">${st === 'cd' ? `<img src="${src(id)}">` : `<img src="${src(id)}">`}${st === 'cd' ? `<img class="grey" src="${src(id)}" style="display:none">` : ''}<i class="w" style="${st === 'cd' ? '' : 'display:none'}"></i><i class="rim" style="${st === 'cd' ? '' : 'display:none'}"></i></span>`;
const cdRow = (cls, px) => `<div class="${cls}" style="display:flex;gap:${px === 24 ? 8 : 10}px;align-items:center">${[['frostArrow', 'ready', 0, '#7FD6F5'], ['barrage', 'cd', 0.62, '#D8C08A'], ['roll', 'cd', 0.25, '#C8C0B0'], ['shieldBash', 'off', 0, '#5B8CDB']].map(([id, st, p, ac]) => abBox(id, px, st, p, ac)).join('')}</div>`;
let cdHtml = `<h1>On cooldown</h1><div class="sub">Each row: ready, waiting (62% to go), nearly back (25%), not learned yet. Left at the HUD's real size, right at twice it.</div>`;
for (const [k, cls, name, line] of CD) cdHtml += `<div style="margin-top:14px;background:#171B2E;border-radius:14px;padding:10px;box-shadow:inset 0 0 0 1px #2E3560"><div style="font-weight:850;font-size:14px">${k} · ${name}</div><div class="sub">${line}</div>
  <div style="display:flex;gap:26px;align-items:center;margin-top:10px">${cdRow(cls, 24)}${cdRow(cls, 46)}</div></div>`;
cdHtml = cdHtml.replace(/<img class="grey" src="([^"]+)" style="display:none">/g, (m, u) => `<img class="grey" src="${u}">`);
job('cooldown', page(cdHtml, CDCSS.replace('.cdC .ab.cd .grey', '.cdA .grey,.cdB .grey{display:none}.cdC .w,.cdA .rim,.cdC .rim{display:none}.cdC .ab.cd .grey')), 420, 3, D);
fs.writeFileSync(path.join(SH, 'jobs.json'), JSON.stringify(jobs));

// the HUD's hero cards before and after, at the phone's size (shots/ comes from tools/hud-shots.mjs, 390 wide at 2x)
if (fs.existsSync(path.join(ROOT, D, 'shots', 'cards-now.png'))) {
  const shot = (f) => `../../../${D}/shots/${f}`;
  job('hud-compare', page(`<h1>The hero cards in a fight</h1><div class="sub">Real size on the phone. The third ability of each hero isn't learned yet (grey); Paladin's Shield Bash is coming round (the dark wedge).</div>
    <div class="cap" style="margin-top:12px">Before: the glyphs</div><img src="${shot('cards-before.png')}" style="width:390px;margin-top:4px">
    <div class="cap" style="margin-top:12px">Now: the tiles</div><img src="${shot('cards-now.png')}" style="width:390px;margin-top:4px">`), 420, 3, D);
  fs.writeFileSync(path.join(SH, 'jobs.json'), JSON.stringify(jobs));
}

// the list the game checks before it shows a tile (js/icons.js)
fs.writeFileSync(path.join(ROOT, 'js', 'ability-icons.js'), `// Round 19 (icons-abil): the hero abilities that have a picture in art/icons/abilities/ (written by
// tools/icons-abil/build.mjs; the drawings are in tools/icons-abil/). js/icons.js shows these as square tiles.
export const ABILITY_ICON_IDS = new Set(${JSON.stringify(LIST.filter((a) => ICONS[a.id]).map((a) => a.id))});
`);
