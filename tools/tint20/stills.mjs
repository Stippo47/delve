// Round 20 (lane tint20): the designer's stills, one picture per hero: the hero as drawn, then several colourways,
// each labelled, at a large size and at about game size beneath it. -> docs/clips/tint20/ways-<hero>.png
//   node tools/tint20/stills.mjs [--port 8986]
import { openEdge } from '../edge.mjs';
const port = +((a) => (a.indexOf('--port') >= 0 ? a[a.indexOf('--port') + 1] : 8986))(process.argv);
const P = (h, c) => ({ h, c });
const SETS = {
  necromancer: { title: 'Necromancer: the dark purple hood, other dark colours (lightness kept)', ways: [
    ['As drawn', {}], ['Dark red', { pri: 'red' }], ['Dark green', { pri: 'green' }], ['Dark teal', { pri: 'teal' }], ['Dark blue', { pri: 'blue' }], ['Rust, bone faint pink', { pri: 'rust', sec: P(0, 0.032) }]] },
  cleric: { title: 'Cleric: a white robe takes only a faint tint', ways: [
    ['As drawn', {}], ['Faint pink', { pri: P(0, 0.032) }], ['Faint cream', { pri: P(95, 0.032) }], ['Faint mint', { pri: P(160, 0.032) }], ['Faint sky', { pri: P(235, 0.032) }], ['Plain white', { pri: P(0, 0) }]] },
  wildmane: { title: 'Wildmane: hair, natural and dyed', ways: [
    ['As drawn', {}], ['Black', { hair: 'black' }], ['Blonde', { hair: 'blonde' }], ['Ginger', { hair: 'ginger' }], ['White', { hair: 'white' }], ['Pink dye', { hair: 'pink' }], ['Blue dye', { hair: 'blue' }]] },
  huntress: { title: 'Javelin Huntress: skin, the folk tones and the fantasy ones', ways: [
    ['As drawn', {}], ['Pale', { skin: 'pale' }], ['Olive', { skin: 'olive' }], ['Brown', { skin: 'brown' }], ['Deep', { skin: 'deep' }], ['Moss', { skin: 'moss' }], ['Slate', { skin: 'slate' }], ['Grey', { skin: 'grey' }]] },
  pyromancer: { title: 'Pyromancer: main and second colour together', ways: [
    ['As drawn', {}], ['Blue hood, sky collar', { pri: 'blue', sec: 'sky' }], ['Green hood, gold collar', { pri: 'green', sec: 'gold' }], ['Violet hood, rose collar', { pri: 'violet', sec: 'rose' }], ['Grey hood', { pri: 'grey' }]] },
  grenadier: { title: 'Grenadier: every channel at once', ways: [
    ['As drawn', {}], ['Green coat, red cap', { pri: 'red', sec: 'green' }], ['Blonde, deep skin', { hair: 'blonde', skin: 'deep' }], ['All four', { pri: 'teal', sec: 'gold', hair: 'black', skin: 'tan' }], ['Ginger, plum coat', { hair: 'ginger', sec: 'plum', pri: 'olive' }]] },
};
const edge = await openEdge();
const page = await (await edge.browser.newContext({ viewport: { width: 1800, height: 600 }, deviceScaleFactor: 1 })).newPage();
await page.goto(`http://localhost:${port}/tools/tint20/blank.html`);
for (const [hero, S] of Object.entries(SETS)) {
  await page.evaluate(async ([hero, S]) => {
    const T = await import('/js/tint.js'), { HEROES } = await import('/js/heroes.js'), { withUiOutline } = await import('/js/sprites.js');
    const art = HEROES[hero].art, text = await (await fetch('/' + art)).text();
    const n = S.ways.length, W = Math.min(300, Math.floor(1760 / n));
    document.body.style.cssText = 'margin:0;background:#3A3F55;font:600 20px system-ui,sans-serif;color:#F2E8D2;width:1800px';
    document.body.innerHTML = `<div style="padding:18px 20px 6px;font-size:26px">${S.title}</div><div id="r" style="display:flex;gap:0;padding:0 20px 20px"></div>`;
    for (const [name, t] of S.ways) {
      const u = URL.createObjectURL(new Blob([withUiOutline(T.tintSvgText(text, art, t))], { type: 'image/svg+xml' }));
      const d = document.createElement('div'); d.style.cssText = `width:${W}px;text-align:center`;
      d.innerHTML = `<img src="${u}" width="${W - 10}" height="${W - 10}"><div style="margin:4px 0 10px;min-height:26px">${name}</div><div style="display:inline-block;background:#6B6560;border-radius:10px;padding:6px"><img src="${u}" width="56" height="56"></div>`;
      document.getElementById('r').append(d);
    }
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
  }, [hero, S]);
  const h = await page.evaluate(() => document.body.scrollHeight);
  await page.setViewportSize({ width: 1800, height: h });
  await page.screenshot({ path: `docs/clips/tint20/ways-${hero}.png` });
}
await edge.close();
console.log('stills written');
