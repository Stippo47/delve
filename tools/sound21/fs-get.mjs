// (round 21, lane sound21) Fetch Freesound previews by id after checking the sound's own page says CC0.
// node tools/sound21/fs-get.mjs <outdir> id id ...   writes <outdir>/<id>.mp3 and appends <outdir>/sources.tsv
import fs from 'node:fs';
const [out, ...ids] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const tsv = `${out}/sources.tsv`;
for (const id of ids) {
  if (fs.existsSync(`${out}/${id}.mp3`)) continue;
  const r = await fetch(`https://freesound.org/s/${id}/`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  const html = await r.text(), page = r.url;
  const cc0 = /creativecommons\.org\/publicdomain\/zero\/1\.0/.test(html);
  const lic = (html.match(/creativecommons\.org\/(licenses|publicdomain)\/[a-z\-]+\/[\d.]+/) || ['?'])[0];
  const mp3 = (html.match(/https:\/\/cdn\.freesound\.org\/previews\/\d+\/\d+_\d+-hq\.mp3/) || [null])[0];
  const title = ((html.match(/<title>([^<]*)<\/title>/) || [])[1] || '').replace(/\s+/g, ' ').trim();
  if (!cc0 || !mp3) { console.log(`SKIP ${id} cc0=${cc0} lic=${lic} mp3=${!!mp3} ${title}`); continue; }
  const b = Buffer.from(await (await fetch(mp3, { headers: { 'User-Agent': 'Mozilla/5.0' } })).arrayBuffer());
  fs.writeFileSync(`${out}/${id}.mp3`, b);
  fs.appendFileSync(tsv, `${id}\t${page}\tCC0 1.0\t${title}\n`);
  console.log(`ok ${id} ${b.length}B ${title}`);
}
