// (round 21, lane sound21) Search Freesound's website for CC0 sounds only and list them: id, length, downloads, user, title.
// node tools/sound21/fs-search.mjs "sword clash" [--max 3] (seconds)  — reads the public search page, no API key.
const q = process.argv[2], mi = process.argv.indexOf('--max'), max = mi > 0 ? +process.argv[mi + 1] : 99;
const url = `https://freesound.org/search/?q=${encodeURIComponent(q)}&f=license%3A%22Creative+Commons+0%22&s=Downloads+%28most+first%29`;
const html = await (await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } })).text();
const re = /data-sound-id="(\d+)"\s+data-username="([^"]*)"[\s\S]*?data-mp3="([^"]*)"[\s\S]*?data-title="([^"]*)"\s+data-duration="([\d.]+)"[\s\S]*?data-num-downloads="(\d+)"/g;
let m; const out = [];
while ((m = re.exec(html))) { const [, id, user, mp3, title, dur, dl] = m; if (+dur <= max) out.push(`${id}\t${(+dur).toFixed(2)}s\t${dl}\t${user}\t${title}\t${mp3.replace('-lq.mp3', '-hq.mp3')}`); }
const lic = (html.match(/License: Creative Commons 0/g) || []).length;
console.log(out.join('\n') || 'none'); console.error(`${out.length} shown; CC0 labels on page: ${lic}`);
