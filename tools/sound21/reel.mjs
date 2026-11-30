// Round 21 (lane sound21): the sound reel, new (recorded) and old (made-up), each as an m4a and a 9:16 mp4 with each
// line's name on screen and the waveform. node tools/sound21/reel.mjs [--port 8991]   (needs the dev server)
import { openEdge } from '../edge.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
const args = process.argv.slice(2), port = +(args[args.indexOf('--port') + 1] || 8991), D = 'docs/clips/sound21';
fs.mkdirSync(D + '/before', { recursive: true });
const edge = await openEdge({ flags: ['--headless=new', '--disable-gpu', '--mute-audio'] });
for (const [mode, out] of [['rec', `${D}/sound-reel`], ['synth', `${D}/before/sound-reel-synth`]]) {
  const page = await (await edge.browser.newContext()).newPage();
  page.on('pageerror', (e) => console.log('page error:', String(e)));
  await page.goto(`http://localhost:${port}/tools/sound21/reel.html${mode === 'synth' ? '?sfx=synth' : ''}`);
  await page.waitForFunction(() => window.reelReady, null, { timeout: 60000 });
  const r = await page.evaluate(() => window.renderReel());
  fs.writeFileSync(out + '.wav', Buffer.from(r.wav, 'base64'));
  const title = mode === 'rec' ? 'NEW - recorded sounds' : 'OLD - made-up sounds';
  const esc = (s) => s.replace(/[':]/g, '');
  const labels = r.marks.map(([a, b, l]) => `drawtext=text='${esc(l)}':fontcolor=white:fontsize=58:x=(w-tw)/2:y=760:enable='between(t,${a},${b})'`).join(',');
  const fc = `[0:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,asplit=2[a][w];[w]showwaves=s=1080x500:mode=cline:colors=gold:scale=sqrt:draw=full,format=rgba[wv];` +
    `color=c=0x1b1724:s=1080x1920:r=30[bg];[bg][wv]overlay=0:1000:shortest=1:format=rgb,format=yuv420p,drawtext=text='${esc(title)}':fontcolor=0xF2B53A:fontsize=64:x=(w-tw)/2:y=300,${labels}[v]`;
  const ff = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', out + '.wav', '-filter_complex', fc, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-c:a', 'aac', '-b:a', '160k', out + '.mp4'], { encoding: 'utf8' });
  if (ff.status) console.log(ff.stderr);
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', out + '.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100', '-c:a', 'aac', '-b:a', '128k', out + '.m4a']);
  console.log(`${mode}: ${r.recorded} recorded sounds loaded; ${r.marks.length} lines -> ${out}.mp4 / .m4a`);
  for (const m of r.marks) console.log(`  ${m[0]}-${m[1]}s ${m[2]}`);
}
await edge.close();
