// lane r25-casters: one board per item (tools/r25-casters/page.html board(): the item alone large, held by the plain person,
// the approved hero beside it at the same scale, game size in four facings on two floors), all by the game renderer.
import { SETS, REF } from './sets.mjs';
const D = 'docs/clips/r25-casters/';
export const JOBS = Object.entries(SETS).flatMap(([set, list]) => list.map((x) => ({ out: D + `${set}-${x.id}.png`, fn: 'board', spec: { title: x.name, sub: x.text, caster: x.spec, refs: [REF[x.spec.family]] } })));
