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
//   k   its cooldowns while an ability is at tier II, x k (the middle tier on its own: a hero strong or weak only at
//       tier II)
// Set by tools/herobal20/tune.mjs from the measured strength, passes by hand on top.
export const POWER = {
// AUTO-BEGIN
  paladin: { p: 1.32, c: 1, w: 1.07 },
  tower: { p: 1.42, c: 1, w: 1.08, t: 0.1, k: 0.6 },
  archer: { p: 0.76, c: 0.98, w: 0.65, t: 0.1, k: 1.09 },
  twinfang: { p: 1.05, c: 0.97, w: 1.61 },
  wildmane: { p: 1.16, c: 1, w: 1.08 },
  berserker: { p: 1.48, c: 1.09, w: 0.61, t: 0.1, k: 0.6 },
  granny: { p: 1.25, c: 1.09, w: 0.71, t: 0.1, k: 0.75 },
  pyromancer: { p: 0.64, c: 0.9, w: 1.67, t: 0.17, k: 1.11 },
  frost: { p: 1.18, c: 1.03, w: 0.78, t: 0.1, k: 0.79 },
  storm: { p: 0.76, c: 1, w: 1.08, t: 0.1, k: 0.78 },
  cleric: { p: 1.44, c: 1.09, w: 0.8, t: 0.1, k: 1.16 },
  bard: { p: 1.1, c: 0.95, w: 1.6, t: 0.11 },
  druid: { p: 1.39, c: 1, w: 1.42 },
  necromancer: { p: 0.98, c: 0.89, w: 1.7, t: 0.25, k: 0.92 },
  plague: { p: 0.82, c: 1, w: 1, t: 0.1, k: 0.85 },
  oldguard: { p: 1.5, c: 1.15, w: 0.4, t: 0.02, k: 0.72 },
  dame: { p: 1.26, c: 0.98, w: 1.08, t: 0.1, k: 1.41 },
  griffon: { p: 0.99, c: 0.91, w: 1.6, t: 0.24 },
  bulwark: { p: 1.09, c: 0.89, w: 1.69, t: 0.24, k: 0.84 },
  bearskin: { p: 1.02, c: 1, w: 1 },
  warhelm: { p: 0.68, c: 0.95, w: 1.02 },
  rogueBandit: { p: 1.04, c: 1, w: 0.45, t: 0.1, k: 1.23 },
  shade: { p: 0.69, c: 0.93, w: 1.15, t: 0.1, k: 1.06 },
  haymaker: { p: 1.4, c: 1.06, w: 0.64 },
  digger: { p: 1.2, c: 1.17, w: 0.4, t: -0.08, k: 0.8 },
  grandpa: { p: 1.6, c: 1.08, w: 0.85, t: 0.1, k: 1.4 },
  alchemist: { p: 1.12, c: 1.13, w: 0.4, t: 0.1, k: 1.07 },
  shaman: { p: 1.02, c: 0.91, w: 1.6, t: 0.18, k: 1.29 },
  witch: { p: 0.6, c: 0.93, w: 1.34 },
  warlock: { p: 0.72, c: 0.9, w: 1.75, t: 0.25, k: 1.29 },
  cultist: { p: 0.69, c: 0.95, w: 1.2 },
  monk: { p: 1.17, c: 1.07, w: 0.52, t: 0.1, k: 1.39 },
  seer: { p: 1.32, c: 1.02, w: 0.88, t: 0.1, k: 1.05 },
  chef: { p: 1.08, c: 1, w: 1, t: 0.1, k: 1.48 },
  beekeeper: { p: 0.6, c: 0.9, w: 1.5, t: 0.1, k: 1.5 },
  quartermaster: { p: 1.28, c: 0.93, w: 1.68, t: 0.22, k: 0.95 },
  crossbowman: { p: 0.64, c: 1, w: 0.77, t: 0.1, k: 0.74 },
  falconer: { p: 0.71, c: 0.95, w: 1.1 },
  grenadier: { p: 0.66, c: 1.06, w: 0.6, t: 0.1, k: 0.89 },
  harpooner: { p: 0.63, c: 0.96, w: 1.11, t: 0.1, k: 0.85 },
  huntress: { p: 0.6, c: 1, w: 0.92, t: 0.1, k: 1.06 },
  marksman: { p: 0.66, c: 0.94, w: 1.16, t: 0.1, k: 0.77 },
  ninja: { p: 0.69, c: 0.91, w: 1.6, t: 0.11, k: 0.8 },
  pirate: { p: 1.17, c: 1.1, w: 0.4, t: 0.08 },
  slinger: { p: 0.77, c: 1.05, w: 0.79 },
  trapper: { p: 0.92, c: 1.01, w: 0.69, t: 0.1, k: 1.14 },
  gladiator: { p: 0.93, c: 1, w: 1, t: 0.1, k: 1.24 },
  jester: { p: 1.09, c: 1, w: 1, t: 0.1, k: 0.66 },
  samurai: { p: 0.8, c: 0.99, w: 1, t: 0.1, k: 1.37 },
  valkyrie: { p: 1.14, c: 0.95, w: 1.4, t: 0.15 },
  engineer: { p: 0.87, c: 0.84, w: 1.85, t: 0.25, k: 0.94 },
  werewolf: { p: 1.23, c: 1.02, w: 1.05, t: 0.1, k: 1.17 },
  enchantress: { p: 1.23, c: 1.06, w: 0.49, t: 0.1, k: 1.14 },
  mob: { p: 0.94, c: 1, w: 0.79, t: 0.1, k: 1.06 },
  clockwork: { p: 1.14, c: 1.2, w: 0.4, t: -0.01, k: 0.93 },
  airMage: { p: 0.92, c: 1.06, w: 0.66, t: 0.1, k: 0.91 },
  warden: { p: 1.28, c: 1, w: 1, t: 0.1, k: 0.8 },
  telekinetic: { p: 0.98, c: 1.14, w: 0.4, t: -0.1 },
  earthMage: { p: 0.76, c: 1.05, w: 0.47 },
  waterMage: { p: 0.99, c: 0.98, w: 1.15 },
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
    if (P.k != null && P.k !== 1) s.cdTier2 = P.k;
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
