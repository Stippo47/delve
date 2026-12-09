// Round 25, lane r25-wear: approved heroes one per picture, large (reference for proportions).
const H = ['warhelm', 'valkyrie', 'crossbowman', 'archer', 'haymaker', 'witch', 'paladin', 'bearskin', 'cleric', 'bulwark', 'monk', 'oldguard', 'samurai', 'pirate', 'dame', 'grandpa', 'chef', 'marksman'];
export default H.map((h) => ({ out: `docs/clips/r25-wear/ref/${h}.png`, fn: 'item', spec: { title: h, sub: 'approved hero', S: 520, big: [{ hero: h }] } }));
