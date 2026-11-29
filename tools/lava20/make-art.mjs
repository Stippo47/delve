// Lane lava20 (round 20): the troll that rides its boulder, redrawn as the normal troll with lava details.
// Each option is art/enemies/troll.svg itself (the same body, arms, head, nose, ears, the same shapes to the point),
// with its skin and moss recoloured and lava details laid on top, plus two feet (under everything) for the ball's top.
//   node tools/lava20/make-art.mjs        writes tools/lava20/options/magma-troll-{a,b,c}.svg
// The pick is copied to art/enemies/magma-troll.svg by hand (cp), so the game's file is plain SVG like every other.
import fs from 'node:fs';
const base = fs.readFileSync('art/enemies/troll.svg', 'utf8').replace(/\r\n/g, '\n');

// the troll's own colours, by gradient (the head's radial has three stops)
const SKIN = { g1: ['#62A794', '#4A7875'], g5: ['#72B09E', '#50847C'], g15: ['#69AA98', '#4A7875'], g37: ['#6FAE9C', '#50847C'] };
const HEAD = ['#75B2A0', '#5FA592', '#51877E'], MOSS = ['#6E8E5A', '#3E5A3A'];

const GLOW = '#FF8A2E', CORE = '#FFD25A', HALO = '#FF5A1A'; // the Ember Deep's own (pit lord, hellhound, fire spider)
// a glowing crack: a soft halo, the orange line, a thin hot core (flat: no blur)
const crack = (d, w = 4.2) => `<path d="${d}" fill="none" stroke="${HALO}" stroke-width="${w * 2.1}" stroke-linecap="round" stroke-linejoin="round" opacity="0.28"/>`
  + `<path d="${d}" fill="none" stroke="${GLOW}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="0.95"/>`
  + `<path d="${d}" fill="none" stroke="${CORE}" stroke-width="${(w * 0.36).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>`;
const ember = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${(r * 1.9).toFixed(1)}" fill="${HALO}" opacity="0.25"/><circle cx="${x}" cy="${y}" r="${r}" fill="${GLOW}"/><circle cx="${x - r * 0.25}" cy="${y - r * 0.25}" r="${(r * 0.45).toFixed(1)}" fill="${CORE}"/>`;

// The feet: a troll's flat foot (the fist's own shape stretched long, three fat toes), in the fist's colour, toes out.
// Their middles sit beside the head under the body's front edge; the game walks them forward and back (js/tumble.js).
const footShape = (s) => `<path d="M-13 -20 C-6 -24 6 -24 13 -20 C17 -10 17 4 15 12 L-15 12 C-17 4 -17 -10 -13 -20 Z"/><circle cx="-10" cy="14" r="6.5"/><circle cx="0" cy="17" r="7"/><circle cx="10" cy="14" r="6.5"/>`;
const foot = (id, x, y, rot, skin) => `<g id="${id}" data-pivot="${x} ${y}"><g transform="translate(${x} ${y}) rotate(${rot})">`
  + `<g fill="#2B2230" opacity="0.3" transform="translate(0 3)">${footShape()}</g>`
  + `<g fill="url(#gFoot)">${footShape()}</g>`
  + `<path d="M-15 12 L15 12 C16 4 17 -8 13 -20 L8 -21 C11 -8 10 4 9 12 Z" fill="#1A1030" opacity="0.18"/>`
  + `</g></g>`;

const OPTIONS = {
  // A: Cracked crust. Charcoal skin; the moss patch on its back and the mop on its head are a cooled lava crust, black,
  // with glowing seams running through them and their points glowing hot; cracks glow on the knuckles.
  a: {
    name: 'Cracked crust',
    skin: { g1: ['#6A5C62', '#40353C'], g5: ['#76686E', '#4A3E45'], g15: ['#6E6066', '#40353C'], g37: ['#7A6C72', '#4E4249'] },
    head: ['#857680', '#6A5C64', '#4E4249'], moss: ['#2E2628', '#16101A'], nostril: '#2E2228',
    back: crack('M70 40 L80 54 L74 66 L86 80 M100 32 L96 48 L104 60 L98 76 L104 88 M132 40 L124 52 L130 64 L118 78 M48 60 L58 70 L54 82 M152 60 L142 70 L146 82'),
    // the crust's points, hot
    backTips: [[48, 92], [64, 102], [88, 104], [112, 104], [136, 102], [152, 90]].map(([x, y]) => ember(x, y - 4, 3.2)).join(''),
    hair: crack('M86 80 L92 88 L88 96 M114 80 L108 88 L112 96 M100 78 L100 90', 3.2) + [[78, 106], [100, 110], [122, 106]].map(([x, y]) => ember(x, y - 3, 2.6)).join(''),
    fistL: crack('M53 170 L58 176 L55 183', 3.2), fistR: crack('M147 170 L142 176 L145 183', 3.2),
    bodyCracks: crack('M22 96 L30 106 L24 118 M178 96 L170 106 L176 118', 3.6),
  },
  // B: Hell-horned. Deep red skin like the Ember Deep's devils; the moss is a black mane flecked with embers; two short
  // horns curl out of the mop at the brow; two ember eyes glow under it.
  b: {
    name: 'Hell-horned',
    skin: { g1: ['#7C3E36', '#4A1E1E'], g5: ['#874840', '#542621'], g15: ['#80423A', '#4A1E1E'], g37: ['#8A4A40', '#5A2622'] },
    head: ['#965448', '#7C3E36', '#5A2622'], moss: ['#2E2428', '#120E12'], nostril: '#3A1414',
    back: [[60, 48, 2.2], [84, 40, 1.8], [118, 44, 2.4], [140, 54, 1.8], [72, 74, 2.6], [104, 66, 2], [130, 78, 2.4], [52, 86, 1.8], [96, 92, 2.2], [150, 88, 1.8]].map(([x, y, r]) => ember(x, y, r)).join(''),
    backTips: '',
    horns: (() => { // a short horn out of the mop's side at the brow, curving out and back, bone at the root to dark at the tip
      const P = (s) => `M${100 + s * 26} 104 C${100 + s * 36} 104 ${100 + s * 48} 100 ${100 + s * 54} 92 C${100 + s * 58} 86 ${100 + s * 58} 80 ${100 + s * 56} 76 C${100 + s * 52} 84 ${100 + s * 44} 90 ${100 + s * 34} 92 C${100 + s * 30} 93 ${100 + s * 26} 94 ${100 + s * 24} 96 Z`;
      const h = (s) => `<path d="${P(s)}" fill="url(#gHorn${s < 0 ? 'L' : 'R'})"/><path d="M${100 + s * 26} 104 C${100 + s * 36} 104 ${100 + s * 48} 100 ${100 + s * 54} 92 C${100 + s * 58} 86 ${100 + s * 58} 80 ${100 + s * 56} 76 C${100 + s * 55} 84 ${100 + s * 48} 94 ${100 + s * 38} 99 C${100 + s * 33} 101 ${100 + s * 29} 102 ${100 + s * 26} 104 Z" fill="#1A1030" opacity="0.2"/>`;
      return `<g transform="translate(0 4)">${[-1, 1].map((s) => `<path d="${P(s)}" fill="#2B2230" opacity="0.3"/>`).join('')}</g>` + h(-1) + h(1);
    })(),
    hair: [[86, 86, 1.6], [112, 84, 1.8], [100, 100, 1.6]].map(([x, y, r]) => ember(x, y, r)).join(''),
    eyes: [-1, 1].map((s) => `<path d="M${100 + s * 10} 119 L${100 + s * 25} 112 L${100 + s * 24} 122 Z" fill="${HALO}" opacity="0.4"/>`
      + `<path d="M${100 + s * 12} 118.5 L${100 + s * 23} 114 L${100 + s * 22.5} 120.5 Z" fill="${GLOW}"/>`
      + `<path d="M${100 + s * 15} 118 L${100 + s * 21} 115.5 L${100 + s * 20.8} 118.8 Z" fill="${CORE}"/>`).join(''),
    fistL: '', fistR: '', bodyCracks: '',
  },
  // C: Smouldering moss. Ash-grey skin; its moss has burnt black and still burns at the edges, a ring of fire along
  // every point; a smouldering tuft of flame on its head (it swings as it turns); hot spots on the shoulders.
  c: {
    name: 'Smouldering moss',
    skin: { g1: ['#6E6668', '#46403F'], g5: ['#7A7274', '#4C4546'], g15: ['#746C6E', '#46403F'], g37: ['#7C7476', '#524A4B'] },
    head: ['#867E80', '#6E6668', '#524A4B'], moss: ['#3A2A22', '#1E1410'], nostril: '#3A3436',
    edge: true,
    back: [[30, 122, 3.4], [170, 122, 3.4], [40, 108, 2.2], [160, 108, 2.2]].map(([x, y, r]) => ember(x, y, r)).join(''),
    backTips: '',
    hair: '',
    tuft: `<g id="top-tuft" data-pivot="100 82"><g>`
      + `<path d="M88 84 C84 72 90 62 96 52 C97 60 100 62 102 58 C104 50 102 42 106 34 C112 46 118 58 114 72 C112 80 106 86 100 86 C94 86 90 86 88 84 Z" fill="#E8542A"/>`
      + `<path d="M93 82 C91 74 95 68 99 62 C100 67 102 68 104 64 C106 58 106 54 107 50 C111 60 112 68 109 76 C107 81 104 84 100 84 C97 84 94 84 93 82 Z" fill="${GLOW}"/>`
      + `<path d="M97 80 C96 76 98 72 101 69 C102 72 104 72 105 70 C107 74 106 78 104 80 C102 82 98 82 97 80 Z" fill="${CORE}"/>`
      + `</g></g>`,
    fistL: '', fistR: '', bodyCracks: '',
  },
};

function make(key) {
  const O = OPTIONS[key];
  let s = base;
  const swap = (from, to) => { s = s.split(from).join(to); };
  // recolour: the skin's gradients one by one (g1 and g15 share their last stop; done by gradient id)
  for (const [g, [a, b]] of Object.entries(SKIN)) {
    s = s.replace(new RegExp(`(<linearGradient id="${g}"[^>]*>)<stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/>`),
      `$1<stop offset="0" stop-color="${O.skin[g][0]}"/><stop offset="1" stop-color="${O.skin[g][1]}"/>`);
  }
  s = s.replace(`<stop offset="0" stop-color="${HEAD[0]}"/><stop offset="0.7" stop-color="${HEAD[1]}"/><stop offset="1" stop-color="${HEAD[2]}"/>`,
    `<stop offset="0" stop-color="${O.head[0]}"/><stop offset="0.7" stop-color="${O.head[1]}"/><stop offset="1" stop-color="${O.head[2]}"/>`);
  swap(`<stop offset="0" stop-color="${MOSS[0]}"/><stop offset="1" stop-color="${MOSS[1]}"/>`, `<stop offset="0" stop-color="${O.moss[0]}"/><stop offset="1" stop-color="${O.moss[1]}"/>`);
  swap('fill="#4A7875" opacity="0.6"', `fill="${O.nostril}" opacity="0.6"`);
  if (/#62A794|#69AA98|#72B09E|#6FAE9C|#75B2A0|#6E8E5A/.test(s)) throw new Error('a troll colour left in option ' + key);
  // new defs: the feet's fill (the fists'), a horn's
  s = s.replace('</defs>', `<linearGradient id="gFoot" x1="0" y1="0" x2="0.3" y2="1.0"><stop offset="0" stop-color="${O.skin.g5[0]}"/><stop offset="1" stop-color="${O.skin.g5[1]}"/></linearGradient>\n`
    + `<linearGradient id="gHornL" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#EADCB8"/><stop offset="0.55" stop-color="#C9B486"/><stop offset="1" stop-color="#4A3426"/></linearGradient>
`
    + `<linearGradient id="gHornR" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#EADCB8"/><stop offset="0.55" stop-color="#C9B486"/><stop offset="1" stop-color="#4A3426"/></linearGradient>\n</defs>`);
  // the feet, first: under everything
  s = s.replace('<g id="sprite">', `<g id="sprite">\n${foot('foot-l', 64, 164, 12, O.skin)}\n${foot('foot-r', 136, 164, -12, O.skin)}`);
  // knuckle cracks on the fists (inside each arm)
  s = s.replace('<g clip-path="url(#c9)"', `<g clip-path="url(#c9)"`);
  s = s.replace(/(<g clip-path="url\(#c8\)"><use href="#p6" fill="url\(#g9\)"\/><\/g>)/, `$1${O.fistL}`);
  s = s.replace(/(<g clip-path="url\(#c14\)"><use href="#p12" fill="url\(#g9\)"\/><\/g>)/, `$1${O.fistR}`);
  // the back: after the moss patch and its shading
  const backAfter = '<g clip-path="url(#c23)"><use href="#p21" fill="url(#g4)"/></g>';
  const edgeBack = O.edge ? `<clipPath id="cLow"><rect x="0" y="62" width="200" height="60"/></clipPath><g clip-path="url(#cLow)"><g clip-path="url(#c23)"><use href="#p21" fill="none" stroke="${HALO}" stroke-width="12" opacity="0.3"/><use href="#p21" fill="none" stroke="${GLOW}" stroke-width="5.5"/><use href="#p21" fill="none" stroke="${CORE}" stroke-width="1.6" opacity="0.85"/></g></g>` : '';
  s = s.replace(backAfter, backAfter + (O.bodyCracks ? `<g clip-path="url(#c18)">${O.bodyCracks}</g>` : '') + `<g clip-path="url(#c23)">${O.back.includes('stroke') ? O.back : ''}</g>` + (O.back.includes('stroke') ? '' : O.back) + edgeBack + O.backTips);
  // the horns: over the head, under the mop (so they come out from under it)
  const mopShadow = '<g clip-path="url(#c35)">';
  if (O.horns) s = s.replace(mopShadow, O.horns + mopShadow);
  // the mop's details: after the mop and its shading (the mop's points are at y 113 in the file's units)
  const mopAfter = '<g clip-path="url(#c36)"><use href="#p34" fill="url(#g4)"/></g>';
  const edgeMop = O.edge ? `<clipPath id="cLow2"><rect x="0" y="100" width="200" height="40"/></clipPath><g clip-path="url(#cLow2)"><g clip-path="url(#c36)"><use href="#p34" fill="none" stroke="${GLOW}" stroke-width="4.5"/><use href="#p34" fill="none" stroke="${CORE}" stroke-width="1.3" opacity="0.85"/></g></g>` : '';
  s = s.replace(mopAfter, mopAfter + edgeMop + O.hair + (O.eyes || ''));
  // a tuft: its own part, over the body (js/tumble.js swings it)
  if (O.tuft) s = s.replace(/<\/g><\/g>\n<\/g>\n<\/svg>/, `</g></g>\n${O.tuft}\n</g>\n</svg>`);
  // the header
  s = s.replace(/<!-- GAME COPY[\s\S]*?-->\n<!-- TROLL[\s\S]*?-->/, `<!-- MAGMA TROLL (round 20, lane lava20), option ${key.toUpperCase()}: ${O.name}. The troll (art/enemies/troll.svg) to the point, the same body, arms, fists, head, ears, nose and mop, with lava details: made by tools/lava20/make-art.mjs. Two feet added under everything (#foot-l, #foot-r) for the boulder it rides. Parts: #foot-l, #foot-r, #arm-l, #arm-r, #body${O.tuft ? ', #top-tuft' : ''}. Front = DOWN (+y). -->`);
  return s;
}
fs.mkdirSync('tools/lava20/options', { recursive: true });
for (const k of Object.keys(OPTIONS)) { fs.writeFileSync(`tools/lava20/options/magma-troll-${k}.svg`, make(k)); console.log('wrote', k); }
