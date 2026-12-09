// Round 25 polish lane p25-gear: the slingshot drawing (its band is the live string now) and the crossbow stirrup.
//   R25_PORT=9124 node tools/r25-ranged/shots.mjs tools/p25-gear/jobs-ranged.mjs [filter]
const O = 'docs/clips/r25-ranged/';
export default [
  { out: O + 'film-draw-slingshot.mp4', fn: 'film', spec: { what: { folk: { family: 'slingshot', grade: 'plain' } }, zoom: [100, 165, 1.5], frames: 36, pull: 16, fps: 24, loops: 2 } },
  { out: O + 'film-draw-slingshot-fine.mp4', fn: 'film', spec: { what: { folk: { family: 'slingshot', grade: 'fine' } }, zoom: [100, 165, 1.5], frames: 36, pull: 16, fps: 24, loops: 2 } },
];
