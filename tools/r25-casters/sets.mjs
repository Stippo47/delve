// lane r25-casters: what the boards show, one entry per picture (each a spec for js/gear-casters.js), and the approved hero
// each is shown beside.
import { POOL, MATERIALS, MATERIAL_LADDER, GRADES, CONDITIONS, DECORS, normalCaster, describeCaster } from '../../js/gear-casters.js';
const it = (id, name, spec, text) => { const s = normalCaster(spec); return { id, name, spec: s, text: text || describeCaster(s) }; };
export const REF = { wand: '@warlock', rod: '@storm', sceptre: '@warlock', staff: '@frost', orb: '@seer', tome: '@seer', fetish: '@shaman', censer: '@cleric', symbol: '@cleric', flask: '@alchemist' };
export const SETS = {
  form: POOL.map((p) => it(p.id, p.name, { ...p.spec, grade: p.id === 'wand-amber' ? 1 : 2 }, p.note)), // the amber wand at its plain grade: the designer's base
  wandmat: MATERIAL_LADDER.map((m) => it(m, 'Amber wand, ' + MATERIALS[m].name.toLowerCase(), { family: 'wand', form: 'amber', material: m, grade: 1 })),
  wandgrade: GRADES.map((g) => it('g' + g.id, `${g.name} amber wand`, { family: 'wand', form: 'amber', grade: g.id }, g.note)),
  wandcond: ['cracked', 'splintered', 'mended', 'shattered'].map((c) => it(c, CONDITIONS[c].name + ' amber wand', { family: 'wand', form: 'amber', grade: 1, condition: c }, CONDITIONS[c].note)),
  staffgrade: GRADES.map((g) => it('g' + g.id, `${g.name} crystal staff`, { family: 'staff', form: 'crystal', grade: g.id }, g.note)),
  crookgrade: GRADES.map((g) => it('g' + g.id, `${g.name} crook`, { family: 'staff', form: 'crook', grade: g.id }, ['a bent branch, its tip tied back with twine', 'a carved hook', 'a metal ferrule, the tip capped', 'the hook rolls into a scroll, its outer edge sheathed', 'the whole curve sheathed, a leaf crest off it'][g.id])),
  orbgrade: GRADES.map((g) => it('g' + g.id, `${g.name} orb sceptre`, { family: 'sceptre', form: 'orb', grade: g.id }, g.note)),
  cond: Object.keys(CONDITIONS).map((c) => it(c, CONDITIONS[c].name + ' crystal staff', { family: 'staff', form: 'crystal', grade: 2, condition: c }, CONDITIONS[c].note || 'as made')),
  decor: Object.keys(DECORS).map((d) => it(d, 'Crystal staff, ' + DECORS[d].name.toLowerCase(), { family: 'staff', form: 'crystal', grade: 1, decor: [d] })),
  mix: [
    it('ember', 'Ember staff', { family: 'staff', form: 'bowl', material: 'iron', grade: 3, school: 'fire', decor: ['ribbons'] }),
    it('hedge', 'Hedge-witch stick', { family: 'staff', form: 'branch', material: 'twig', grade: 0, school: 'hex', decor: ['charms'] }),
    it('tide', 'Tide crook', { family: 'staff', form: 'crook', material: 'ash', grade: 2, school: 'water', decor: ['beads'] }),
    it('grave', 'Gravecaller', { family: 'staff', form: 'skull', material: 'blackthorn', grade: 3, school: 'dark', decor: ['feathers'] }),
    it('sunrod', 'Sunrise sceptre', { family: 'sceptre', form: 'sun', grade: 4, school: 'radiant' }),
    it('pact', 'Pact sceptre', { family: 'sceptre', form: 'horned', grade: 3, school: 'occult', condition: 'cracked' }),
    it('storm', 'Old storm fork', { family: 'staff', form: 'fork', material: 'copper', grade: 1, school: 'storm', condition: 'mended' }),
    it('thorn', 'Bloodbriar wand', { family: 'wand', form: 'thorn', grade: 2, school: 'blood' }),
    it('seer', 'Seer orb', { family: 'orb', form: 'ringed', grade: 3, school: 'mind' }),
    it('grove', 'Grove staff', { family: 'staff', form: 'antler', grade: 3, school: 'nature', decor: ['beads'] }),
    it('deep', 'Deep grimoire', { family: 'tome', form: 'chained', grade: 3, school: 'eldritch' }),
    it('brew', 'Brewer alembic', { family: 'staff', form: 'alembic', grade: 2, school: 'alchemy', decor: ['wrap'] }),
    it('frostrod', 'Hoarfrost rod', { family: 'rod', form: 'cluster', material: 'silver', grade: 3, school: 'frost' }),
    it('chime', 'Chiming monk staff', { family: 'staff', form: 'ringed', grade: 4, school: 'air', decor: ['bells'] }),
    it('broken', 'Broken apprentice wand', { family: 'wand', form: 'star', material: 'wood', grade: 1, condition: 'splintered', school: 'radiant' }),
    it('quake', 'Quake idol', { family: 'fetish', form: 'idol', grade: 3, school: 'earth' }),
  ],
};
export const SET_NAMES = { form: 'Every form', wandmat: 'Amber wand: material', wandgrade: 'Amber wand: grade', wandcond: 'Amber wand: condition', staffgrade: 'Crystal staff: grade', crookgrade: 'Crook: grade', orbgrade: 'Orb sceptre: grade', cond: 'Condition', decor: 'Decoration', mix: 'Mixes' };
