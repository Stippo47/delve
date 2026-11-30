// Round 20b, lane herobal20: each hero's balance in one place. The designer: "You have permission to balance the hero's
// as you see fit so they all sit around the same strength (but obviously have some situations they are better at. The
// overall win rate should be around the same on average for many different situations)."
//
// Laid over each hero once, in heroes.js, after ROLE_TUNE and ARMOUR (so a role's share stays the role's).
// Measured with tools/herobal20 (the strength suite and its formula: docs/herobal20.md).
//
// POWER: the even lever, the same shape for every hero, so a hero's profile (what it is best at) is kept:
//   p   its power: health, damage (weapon and every ability) and healing all x p
//   c   its cooldowns: every ability's cooldown x c
//   w   its web: what its skill web's damage, health, attack speed and healing nodes add, x w (every hero's web is the
//       same and fills from tier I to III, so this moves tier III against tier I; kits.js initKit)
//   t   what each ability tier past I takes off that ability's cooldown (the game's is 0.1; kits.js cooldownOf): the
//       other lever between the tiers
// Set by tools/herobal20/tune.mjs from the measured strength, passes by hand on top.
export const POWER = {
// AUTO-BEGIN
  paladin: { p: 1.32, c: 1, w: 1 },
  tower: { p: 1.49, c: 1, w: 1 },
  archer: { p: 0.7, c: 0.98, w: 0.68 },
  twinfang: { p: 1.08, c: 0.97, w: 1.42 },
  wildmane: { p: 1.12, c: 1, w: 1 },
  berserker: { p: 1.36, c: 1.09, w: 0.66 },
  granny: { p: 1.2, c: 1.09, w: 0.74 },
  pyromancer: { p: 0.75, c: 0.9, w: 1.51 },
  frost: { p: 1.18, c: 1.03, w: 0.82 },
  storm: { p: 0.84, c: 1, w: 1.04 },
  cleric: { p: 1.52, c: 1.09, w: 0.8 },
  bard: { p: 1.26, c: 0.95, w: 1.54 },
  druid: { p: 1.6, c: 1, w: 1.29 },
  necromancer: { p: 0.97, c: 0.89, w: 1.6, t: 0.17 },
  plague: { p: 0.82, c: 1, w: 1 },
  oldguard: { p: 1.43, c: 1.15, w: 0.5 },
  dame: { p: 1.4, c: 0.98, w: 1.58 },
  griffon: { p: 1.24, c: 0.91, w: 1.6, t: 0.21 },
  bulwark: { p: 1.12, c: 0.89, w: 1.6, t: 0.13 },
  bearskin: { p: 1.05, c: 1, w: 1 },
  warhelm: { p: 0.68, c: 0.95, w: 1.06 },
  rogueBandit: { p: 0.93, c: 1, w: 0.59 },
  shade: { p: 0.69, c: 0.93, w: 1.04 },
  haymaker: { p: 1.26, c: 1.06, w: 0.69 },
  digger: { p: 1.08, c: 1.17, w: 0.4, t: 0 },
  grandpa: { p: 1.6, c: 1.08, w: 0.85 },
  alchemist: { p: 0.95, c: 1.13, w: 0.53 },
  shaman: { p: 1.12, c: 0.91, w: 1.6, t: 0.16 },
  witch: { p: 0.6, c: 0.93, w: 1.26 },
  warlock: { p: 0.78, c: 0.9, w: 1.6, t: 0.12 },
  cultist: { p: 0.69, c: 0.95, w: 1.15 },
  monk: { p: 1.01, c: 1.07, w: 0.67 },
  seer: { p: 1.32, c: 1.02, w: 0.88 },
  chef: { p: 1.08, c: 1, w: 1 },
  beekeeper: { p: 0.64, c: 0.9, w: 1.44 },
  quartermaster: { p: 1.25, c: 0.93, w: 1.6, t: 0.12 },
  crossbowman: { p: 0.6, c: 1, w: 0.82 },
  falconer: { p: 0.71, c: 0.95, w: 1 },
  grenadier: { p: 0.6, c: 1.06, w: 0.66 },
  harpooner: { p: 0.63, c: 0.96, w: 1.06 },
  huntress: { p: 0.6, c: 1, w: 1 },
  marksman: { p: 0.64, c: 0.94, w: 1.22 },
  ninja: { p: 0.74, c: 0.91, w: 1.59 },
  pirate: { p: 1.11, c: 1.1, w: 0.52 },
  slinger: { p: 0.73, c: 1.05, w: 0.79 },
  trapper: { p: 0.87, c: 1.01, w: 0.78 },
  gladiator: { p: 0.9, c: 1, w: 1 },
  jester: { p: 1.12, c: 1, w: 1 },
  samurai: { p: 0.78, c: 0.99, w: 1 },
  valkyrie: { p: 1.6, c: 0.95, w: 1.6, t: 0.13 },
  engineer: { p: 0.87, c: 0.84, w: 1.6, t: 0.24 },
  werewolf: { p: 1.25, c: 1.02, w: 1 },
  enchantress: { p: 1.14, c: 1.06, w: 0.73 },
  mob: { p: 0.9, c: 1, w: 0.79 },
  clockwork: { p: 1.03, c: 1.2, w: 0.4, t: 0.07 },
  airMage: { p: 0.88, c: 1.06, w: 0.73 },
  warden: { p: 1.28, c: 1, w: 1 },
  telekinetic: { p: 0.82, c: 1.14, w: 0.4, t: 0.03 },
  earthMage: { p: 0.71, c: 1.05, w: 0.52 },
  waterMage: { p: 0.99, c: 0.98, w: 1.1 },
// AUTO-END
};
// HERO_TUNE: the hand changes, each with its reason (the measurement it answers):
//   hp, dmg, atkCd, speed, heal   x that stat     armor, dodge   set it     cd: { abilityId: x }   x that ability's cooldown
// Changes inside a kit (an ability that never fired, a bad target rule) are in the kit files, marked
// "(round 20b, lane herobal20: ...)", and listed under `kit` here so every change to a hero reads in one place.
export const HERO_TUNE = {
};

const healer = (h) => h.abilities.some((ab) => /h/.test(ab.tags || '')) || /heal|mend/i.test(h.abilities.map((a) => a.desc).join(' '));
// ?herotune=0 (or HEROTUNE=0 for the Node tools) leaves every hero as 0.49.0 had it, to compare
export const TUNE_ON = !((typeof location !== 'undefined' && /[?&]herotune=0/.test(location.search || '')) || (typeof process !== 'undefined' && process.env && process.env.HEROTUNE === '0'));
export function applyHeroTune(HEROES) {
  if (!TUNE_ON) return;
  for (const [id, P] of Object.entries(POWER)) {
    const h = HEROES[id]; if (!h) continue; const s = h.stats;
    s.hp = Math.round(s.hp * P.p); s.dmg = Math.round(s.dmg * P.p * 100) / 100;
    if (healer(h)) s.healMul = (s.healMul || 1) * P.p;
    if (P.c !== 1) for (const ab of h.abilities) ab.cd = Math.round(ab.cd * P.c * 10) / 10;
    if (P.w != null && P.w !== 1) s.webMul = P.w;
    if (P.t != null && P.t !== 0.1) s.tierCd = P.t;
  }
  for (const [id, T] of Object.entries(HERO_TUNE)) {
    const h = HEROES[id]; if (!h) continue; const s = h.stats;
    for (const k of ['hp', 'dmg', 'atkCd', 'speed']) if (T[k] != null) s[k] = k === 'hp' ? Math.round(s[k] * T[k]) : Math.round(s[k] * T[k] * 100) / 100;
    if (T.heal != null) s.healMul = (s.healMul || 1) * T.heal;
    if (T.armor != null) s.armor = T.armor;
    if (T.dodge != null) s.dodge = T.dodge;
    if (T.cd) for (const ab of h.abilities) if (T.cd[ab.id] != null) ab.cd = Math.round(ab.cd * T.cd[ab.id] * 10) / 10;
  }
}
