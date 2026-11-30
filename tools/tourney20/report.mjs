// Round 20, lane tourney20: the tables, from a run's results. run.mjs calls it; it also runs on its own:
//   node tools/tourney20/report.mjs <label> [--compare <earlier label>]
// Writes docs/tourney20/results-<label>.md and docs/tourney20/<label>.html (also copied to docs/tourney20/index.html).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './lib.mjs';
import { rankDuel, rankVs, testTable, abilityUse, videoPicks, nameOf, roleOf, TESTS, GROUPS, BOSSES } from './analyze.mjs';

export const XL = { heal: 'healing done', share: 'share taken', win: 'win', margin: 'margin', time: 'seconds', dmg: 'damage' };
const pct = (x) => (x == null || Number.isNaN(x) ? '' : Math.round(100 * x) + '%');
const f1 = (x) => (x == null || Number.isNaN(x) ? '' : (Math.round(x * 10) / 10).toString());
const f2 = (x) => (x == null || Number.isNaN(x) ? '' : x.toFixed(2));
const sign = (x) => (x == null || Number.isNaN(x) ? '' : (x > 0 ? '+' : '') + Math.round(100 * x));

export function build(OUT, OLD) {
  const S = { label: OUT.label, version: OUT.version, date: OUT.date, quick: OUT.quick, problems: OUT.problems.length, n: Object.fromEntries(Object.entries(OUT.fights).map(([k, v]) => [k, v.length])), brackets: {}, tests: {}, cups: OUT.cups || {} };
  const old = (fn, ev) => { if (!OLD || !OLD.fights[ev]) return null; return Object.fromEntries(fn(OLD, ev).map((r) => [r.k, r])); };
  for (const ev of ['duel1', 'duel2', 'duel3', 'duo']) if (OUT.fights[ev]) { const t = rankDuel(OUT, ev), o = old(rankDuel, ev); if (o) for (const r of t) r.was = o[r.k] ? o[r.k].wr : null; S.brackets[ev] = t; }
  for (const ev of ['group', 'boss2', 'boss3']) if (OUT.fights[ev]) { const t = rankVs(OUT, ev), o = old(rankVs, ev); if (o) for (const r of t) r.was = o[r.k] ? o[r.k].wr : null; S.brackets[ev] = t; }
  for (const T of TESTS) if (OUT.fights[T.id]) { const t = testTable(OUT, T.id); const o = OLD && OLD.fights[T.id] ? Object.fromEntries(testTable(OLD, T.id).list.map((r) => [r.k, r])) : null; if (o) for (const r of t.list) r.was = o[r.k] ? o[r.k].score : null;
    S.tests[T.id] = { id: T.id, q: T.q, how: T.how, role: T.role, group: T.group, unit: T.unit, base: t.base, list: t.list }; }
  S.abilities = abilityUse(OUT, Object.keys(OUT.work));
  S.videos = {};
  for (const ev of ['duel3', 'duo', 'duel1']) if (S.brackets[ev]) S.videos[ev] = videoPicks(OUT, ev, S.brackets[ev]);
  return S;
}

const TITLE = { duel1: '1v1, tier I', duel2: '1v1, tier II', duel3: '1v1, tier III', duo: '2v2, each with a Paladin (tier III)', group: 'Alone against three majors (tier III)', boss2: 'Alone against each boss (tier II)', boss3: 'Alone against each boss (tier III)' };
const score = (T, x) => (x == null || Number.isNaN(x) ? '' : T.unit === 's' ? Math.abs(Math.round(x)) + ' s' : T.unit === '%' ? Math.round(x) + '%' : Math.round(x).toString());

export function markdown(S) {
  const L = [];
  L.push(`# Tournament results ${S.label}`, '', `Game version ${S.version}, run ${S.date.slice(0, 16).replace('T', ' ')}${S.quick ? ' (quick: a third of the seeds)' : ''}. Problems (fights that threw): ${S.problems}.`);
  L.push('', 'Fights played: ' + Object.entries(S.n).map(([k, v]) => `${k} ${v}`).join(', ') + '.', '');
  L.push('Win rate counts a draw as half. "Could be" is the range of places the hero could really hold: every hero whose 95% range overlaps its own. Margin is the hero\'s side\'s health left minus the other side\'s (-1 to 1), the tie-breaker.', '');
  for (const [ev, t] of Object.entries(S.brackets)) {
    L.push(`## ${TITLE[ev]}`, '');
    const has = t.some((r) => r.was != null);
    L.push('| # | Hero | Role | Win | 95% range | Could be | Margin |' + (has ? ' Was |' : ''), '|---|---|---|---|---|---|---|' + (has ? '---|' : ''));
    for (const r of t) L.push(`| ${r.rank} | ${r.name} | ${r.role} | ${pct(r.wr)} | ${pct(r.lo)}-${pct(r.hi)} | ${r.span[0]}-${r.span[1]} | ${f2(r.margin)} |` + (has ? ` ${pct(r.was)} |` : ''));
    L.push('');
  }
  for (const [ev, C] of Object.entries(S.cups)) {
    L.push(`## Knockout cup, ${TITLE[ev]} (the round robin's top 16, best of 7)`, '');
    C.rounds.forEach((ms, i) => L.push(`- ${['Last 16', 'Quarter-finals', 'Semi-finals', 'Final'][i] || 'Round ' + (i + 1)}: ` + ms.map((m) => `${nameOf(m.x)} ${m.wx}-${m.wy} ${nameOf(m.y)}`).join('; ')));
    L.push(`- Champion: **${nameOf(C.champion)}**`, '');
  }
  for (const R of Object.values(S.tests)) {
    L.push(`## ${R.group}: ${R.q}`, '', R.how, '');
    if (R.base) L.push(`Baseline (${TESTS.find((t) => t.id === R.id).base.label}): ${score(R, R.base.score)}.`, '');
    const extras = [...new Set(R.list.flatMap((r) => Object.keys(r.extra)))];
    const head = (rows, label) => { L.push(`${label}`, '', '| # | Hero | Role | Score | ± | ' + extras.map((x) => XL[x] || x).join(' | ') + (extras.length ? ' |' : ''), '|---|---|---|---|---|' + extras.map(() => '---|').join('')); for (const r of rows) L.push(`| ${r.rank} | ${r.name} | ${r.role} | ${score(R, r.score)} | ${R.unit === 's' || R.unit === '%' ? Math.round(r.se) : Math.round(r.se)} | ` + extras.map((x) => (x === 'share' ? pct(r.extra[x]) : x === 'win' ? pct(r.extra[x]) : x === 'margin' ? f2(r.extra[x]) : Math.round(r.extra[x] || 0))).join(' | ') + (extras.length ? ' |' : '')); L.push(''); };
    head(R.list.filter((r) => r.role === R.role), `The ${R.role}s:`);
    head(R.list.slice(0, 10), 'Best ten of all heroes:');
    const fd = R.list.reduce((a, r) => a + (r.foesDone || 0), 0); if (fd) L.push(`(${fd} fights where the never-finished foes were finished after all; counted as held out to 240 s.)`, '');
  }
  L.push('## Abilities', '', 'Casts per fight over every bracket and test the hero played as the tested hero, and the ability\'s share of the hero\'s own damage and healing.', '');
  const never = S.abilities.filter((a) => !a.passive && a.perFight === 0), rare = S.abilities.filter((a) => !a.passive && a.perFight > 0 && a.perFight < 0.15);
  L.push('Passive abilities (they work through a hook, not a cast, so casts are not counted for them): ' + S.abilities.filter((a) => a.passive).map((a) => `${a.hero}'s ${a.name}`).join(', ') + '.', '');
  L.push('Never cast: ' + (never.length ? never.map((a) => `${a.hero}'s ${a.name}`).join(', ') : 'none') + '.', '');
  L.push('Cast less than once in seven fights: ' + (rare.length ? rare.map((a) => `${a.hero}'s ${a.name} (${f2(a.perFight)})`).join(', ') : 'none') + '.', '');
  L.push('| Hero | Ability | Casts a fight | Damage share | Healing share |', '|---|---|---|---|---|');
  for (const a of S.abilities) L.push(`| ${a.hero} | ${a.name} | ${a.passive ? 'passive' : f2(a.perFight)} | ${pct(a.dmgShare)} | ${pct(a.healShare)} |`);
  L.push('');
  for (const [ev, V] of Object.entries(S.videos)) {
    L.push(`## Matchups worth filming (${TITLE[ev]})`, '');
    L.push('Close (an even split and small margins): ' + V.close.map((x) => `${nameOf(x.p)} v ${nameOf(x.q)} (${pct(x.wr)}, margin ${f2(x.absM)}, ${Math.round(x.t)} s)`).join('; ') + '.', '');
    L.push('Swingy (the health lead changes hands most): ' + V.swingy.map((x) => `${nameOf(x.p)} v ${nameOf(x.q)} (${f1(x.lead)} swings, ${Math.round(x.t)} s)`).join('; ') + '.', '');
    L.push('Upsets (a hero 20+ places lower winning 2 in 3 or more): ' + (V.upsets.length ? V.upsets.map((x) => `${nameOf(x.under)} beats ${nameOf(x.over)} (${pct(x.uw)}, ${x.gapAbs} places)`).join('; ') : 'none') + '.', '');
  }
  return L.join('\n');
}

export function html(S) {
  const data = JSON.stringify(S).replace(/</g, '\\u003c');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Delve Tournaments</title>
<style>
:root{--bg:#f6f3ee;--fg:#221d17;--mut:#6b6258;--card:#fff;--line:#e2dbd0;--acc:#b5532a;--good:#2f7d4a;--bad:#b23a3a;--hi:#fdf0e4}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#17140f;--fg:#efe8dd;--mut:#a59a8c;--card:#211d17;--line:#3a3329;--acc:#e3874f;--good:#6cc08a;--bad:#e27575;--hi:#2d241a}}
:root[data-theme="dark"]{--bg:#17140f;--fg:#efe8dd;--mut:#a59a8c;--card:#211d17;--line:#3a3329;--acc:#e3874f;--good:#6cc08a;--bad:#e27575;--hi:#2d241a}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:14px/1.45 system-ui,-apple-system,Segoe UI,sans-serif}
header{padding:18px 16px 8px;max-width:1100px;margin:auto}h1{font-size:22px;margin:0 0 4px}p.sub{color:var(--mut);margin:0}
nav{display:flex;flex-wrap:wrap;gap:6px;padding:8px 16px;max-width:1100px;margin:auto}nav button{border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:16px;padding:5px 11px;font:inherit;cursor:pointer}
nav button.on{background:var(--acc);color:#fff;border-color:var(--acc)}main{max-width:1100px;margin:auto;padding:0 16px 40px}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px;margin:12px 0}.q{font-weight:600;font-size:16px}.how{color:var(--mut);margin:4px 0 8px}
.wrap{overflow-x:auto}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th,td{padding:5px 8px;border-bottom:1px solid var(--line);text-align:left;white-space:nowrap}
th{cursor:pointer;user-select:none;color:var(--mut);font-weight:600;position:sticky;top:0;background:var(--card)}th:hover{color:var(--fg)}tr.role td{background:var(--hi)}
.bar{display:inline-block;height:8px;background:var(--acc);border-radius:4px;vertical-align:middle;margin-left:6px;opacity:.75}
select,input{font:inherit;padding:4px 8px;border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--fg)}.tools{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0}
</style></head><body>
<header><h1>Delve tournaments</h1><p class="sub" id="sub"></p></header><nav id="nav"></nav><main id="main"></main>
<script>
const S=${data};
const T={duel1:'1v1 tier I',duel2:'1v1 tier II',duel3:'1v1 tier III',duo:'2v2 with Paladins',group:'Alone v three majors',boss2:'Bosses, tier II',boss3:'Bosses, tier III'};
const pct=x=>x==null||isNaN(x)?'':Math.round(100*x)+'%', f2=x=>x==null||isNaN(x)?'':x.toFixed(2);
document.getElementById('sub').textContent='Game '+S.version+' · run '+S.date.slice(0,16).replace('T',' ')+(S.quick?' · quick':'')+' · '+Object.values(S.n).reduce((a,b)=>a+b,0)+' fights · '+S.problems+' problems. Click a column to sort.';
const tabs=[...(S.strength?[['strength','Strength']]:[]) /* (round 20b, lane herobal20: the strength view) */,...Object.keys(S.brackets).map(k=>[k,T[k]]),...Object.values(S.tests).map(t=>[t.id,t.group+': '+t.id.replace(/^[a-z]+-/,'')]),['abilities','Abilities'],['videos','For video']];
const nav=document.getElementById('nav'),main=document.getElementById('main');
function table(cols,rows,hl){const el=document.createElement('div');el.className='wrap';let key=null,dir=1;const draw=()=>{const rs=rows.slice();if(key!=null)rs.sort((a,b)=>{const x=cols[key].v(a),y=cols[key].v(b);return (typeof x==='string'?x.localeCompare(y):(x??-1e9)-(y??-1e9))*dir});
el.innerHTML='<table><thead><tr>'+cols.map((c,i)=>'<th data-i="'+i+'">'+c.h+(key===i?(dir>0?' ▲':' ▼'):'')+'</th>').join('')+'</tr></thead><tbody>'+rs.map(r=>'<tr'+(hl&&hl(r)?' class="role"':'')+'>'+cols.map(c=>'<td>'+(c.f?c.f(r):c.v(r))+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
el.querySelectorAll('th').forEach(th=>th.onclick=()=>{const i=+th.dataset.i;if(key===i)dir=-dir;else{key=i;dir=typeof cols[i].v(rows[0])==='string'?1:-1}draw()})};draw();return el}
const bar=(x,max)=>'<span class="bar" style="width:'+Math.max(1,Math.round(60*x/max))+'px"></span>';
function show(id){[...nav.children].forEach(b=>b.classList.toggle('on',b.dataset.id===id));main.innerHTML='';try{localStorage.setItem('t20tab',id)}catch(e){}
 const card=document.createElement('div');card.className='card';main.appendChild(card);
 if(id==='strength'){const G=S.strength,tn=t=>['I','II','III'][t-1];card.innerHTML='<div class="q">Hero strength: one number per hero (lane herobal20)</div><div class="how">'+G.formula+' Before: '+G.before+', after: '+G.after+'. Starred: more than 8 points from the mean of its tier.</div>'+
  '<p>'+[1,2,3].map(t=>'<b>Tier '+tn(t)+'</b>: mean '+G.field.after[t].mean+', spread (sd) '+G.field.before[t].sd+' → '+G.field.after[t].sd+', range '+G.field.before[t].min+'–'+G.field.before[t].max+' → '+G.field.after[t].min+'–'+G.field.after[t].max+', outside ±8: '+G.field.before[t].out8+' → '+G.field.after[t].out8).join('<br>')+'</p>';
  const sel=document.createElement('div');sel.className='tools';sel.innerHTML='Show formats at tier: <select><option value="">none</option><option>1</option><option>2</option><option>3</option></select> Role: <select><option value="">all</option>'+[...new Set(G.rows.map(r=>r.role))].map(x=>'<option>'+x+'</option>').join('')+'</select>';card.appendChild(sel);
  const holder=document.createElement('div');card.appendChild(holder);const st=(x,t)=>x==null?'':Math.round(x)+(Math.abs(x-G.field.after[t].mean)>8?'*':'');
  const put=()=>{const [ft,rl]=[...sel.querySelectorAll('select')].map(s=>s.value);holder.innerHTML='';const cols=[{h:'Hero',v:r=>r.name},{h:'Role',v:r=>r.role},{h:'All before',v:r=>r.bAll,f:r=>Math.round(r.bAll)},{h:'All after',v:r=>r.aAll,f:r=>Math.round(r.aAll)+bar(r.aAll,100)},{h:'Change',v:r=>r.aAll-r.bAll,f:r=>(r.aAll>=r.bAll?'+':'')+Math.round(r.aAll-r.bAll)}];
   for(const t of [1,2,3])cols.push({h:tn(t)+' before',v:r=>r.before[t-1],f:r=>{const x=r.before[t-1];return x==null?'':Math.round(x)}},{h:tn(t)+' after',v:r=>r.after[t-1],f:r=>st(r.after[t-1],t)});
   if(ft)for(const f of ['duel','duo','group','swarm','boss','roles'])cols.push({h:({duel:'1v1',duo:'2v2',group:'groups',swarm:'swarms',boss:'bosses',roles:'roles'})[f]+' '+tn(+ft),v:r=>r.fmt[ft][f],f:r=>r.fmt[ft][f]??''});
   cols.push({h:'Best at (after)',v:r=>r.best.length?r.best[0].what:'',f:r=>r.best.map(b=>b.what).join('; ')});
   holder.appendChild(table(cols,G.rows.filter(r=>!rl||r.role===rl).sort((a,b)=>b.aAll-a.aAll)))};
  sel.querySelectorAll('select').forEach(s=>s.onchange=put);put();
 } else if(S.brackets[id]){const rows=S.brackets[id],has=rows.some(r=>r.was!=null);card.innerHTML='<div class="q">'+T[id]+'</div><div class="how">Win rate (draws half), its 95% range, the places it could really hold, and the health margin that breaks ties.</div>';
  const cols=[{h:'#',v:r=>r.rank},{h:'Hero',v:r=>r.name},{h:'Role',v:r=>r.role},{h:'Win',v:r=>r.wr,f:r=>pct(r.wr)+bar(r.wr,1)},{h:'95% range',v:r=>r.lo,f:r=>pct(r.lo)+'–'+pct(r.hi)},{h:'Could be',v:r=>r.span[0],f:r=>r.span[0]+'–'+r.span[1]},{h:'Margin',v:r=>r.margin,f:r=>f2(r.margin)},{h:'Fight s',v:r=>r.t,f:r=>Math.round(r.t)}];
  if(has)cols.push({h:'Was',v:r=>r.was,f:r=>pct(r.was)});
  if(id==='boss2'||id==='boss3'||id==='group'){const foes=Object.keys(rows[0].by);for(const f of foes)cols.push({h:f,v:r=>r.by[f]?r.by[f].wr:null,f:r=>r.by[f]?pct(r.by[f].wr):''})}
  const sel=document.createElement('div');sel.className='tools';sel.innerHTML='Role: <select><option value="">all</option>'+[...new Set(rows.map(r=>r.role))].map(x=>'<option>'+x+'</option>').join('')+'</select>';card.appendChild(sel);
  const holder=document.createElement('div');card.appendChild(holder);const put=()=>{const v=sel.querySelector('select').value;holder.innerHTML='';holder.appendChild(table(cols,rows.filter(r=>!v||r.role===v)))};sel.querySelector('select').onchange=put;put();
  if(S.cups[id]){const C=S.cups[id],c2=document.createElement('div');c2.className='card';c2.innerHTML='<div class="q">Knockout cup (top 16, best of 7)</div>'+C.rounds.map((ms,i)=>'<p><b>'+(['Last 16','Quarter-finals','Semi-finals','Final'][i])+':</b> '+ms.map(m=>m.x+' '+m.wx+'–'+m.wy+' '+m.y).join(' · ')+'</p>').join('')+'<p>Champion: <b>'+C.champion+'</b></p>';main.appendChild(c2)}
 } else if(S.tests[id]){const R=S.tests[id],u=R.unit,sc=x=>x==null||isNaN(x)?'':u==='s'?Math.abs(Math.round(x))+' s':u==='%'?Math.round(x)+'%':Math.round(x);
  card.innerHTML='<div class="q">'+R.q+'</div><div class="how">'+R.how+(R.base?' Baseline: '+sc(R.base.score)+'.':'')+' Highlighted: the '+R.role+'s.</div>';
  const ex=[...new Set(R.list.flatMap(r=>Object.keys(r.extra)))];const max=Math.max(...R.list.map(r=>Math.abs(r.score)));
  const cols=[{h:'#',v:r=>r.rank},{h:'In role',v:r=>r.roleRank??null,f:r=>r.roleRank??''},{h:'Hero',v:r=>r.name},{h:'Role',v:r=>r.role},{h:'Score',v:r=>r.score,f:r=>sc(r.score)+bar(Math.abs(r.score),max)},{h:'±',v:r=>r.se,f:r=>Math.round(r.se)}];
  const XL=${JSON.stringify({ heal: 'healing done', share: 'share taken', win: 'win', margin: 'margin', time: 'seconds', dmg: 'damage' })};for(const x of ex)cols.push({h:XL[x]||x,v:r=>r.extra[x],f:r=>x==='share'||x==='win'?pct(r.extra[x]):x==='margin'?f2(r.extra[x]):Math.round(r.extra[x]??0)});
  if(R.list.some(r=>r.was!=null))cols.push({h:'Was',v:r=>r.was,f:r=>sc(r.was)});
  card.appendChild(table(cols,R.list,r=>r.role===R.role));
 } else if(id==='abilities'){card.innerHTML='<div class="q">Every ability</div><div class="how">Casts per fight over every bracket and test, and its share of the hero\\'s own damage and healing. Sort by casts to find the ones that never go off.</div>';
  card.appendChild(table([{h:'Hero',v:r=>r.hero},{h:'Ability',v:r=>r.name},{h:'Casts a fight',v:r=>r.passive?null:r.perFight,f:r=>r.passive?'passive':f2(r.perFight)},{h:'Damage share',v:r=>r.dmgShare,f:r=>pct(r.dmgShare)},{h:'Healing share',v:r=>r.healShare,f:r=>pct(r.healShare)},{h:'Fights',v:r=>r.fights}],S.abilities));
 } else if(id==='videos'){card.innerHTML='<div class="q">Matchups worth filming</div><div class="how">Close: an even split and small margins. Swingy: the health lead changes hands most. Upsets: a hero 20+ places lower winning two in three or more.</div>';
  for(const [ev,V] of Object.entries(S.videos)){const c=document.createElement('div');c.className='card';c.innerHTML='<div class="q">'+T[ev]+'</div>';
   c.appendChild(document.createTextNode('Close'));c.appendChild(table([{h:'Pair',v:x=>x.p+' v '+x.q},{h:'First wins',v:x=>x.wr,f:x=>pct(x.wr)},{h:'Margin',v:x=>x.absM,f:x=>f2(x.absM)},{h:'Seconds',v:x=>x.t,f:x=>Math.round(x.t)}],V.close));
   c.appendChild(document.createTextNode('Swingy'));c.appendChild(table([{h:'Pair',v:x=>x.p+' v '+x.q},{h:'Swings',v:x=>x.lead,f:x=>x.lead.toFixed(1)},{h:'First wins',v:x=>x.wr,f:x=>pct(x.wr)},{h:'Seconds',v:x=>x.t,f:x=>Math.round(x.t)}],V.swingy));
   c.appendChild(document.createTextNode('Upsets'));c.appendChild(table([{h:'Underdog',v:x=>x.under},{h:'Beats',v:x=>x.over},{h:'Wins',v:x=>x.uw,f:x=>pct(x.uw)},{h:'Places apart',v:x=>x.gapAbs}],V.upsets));main.appendChild(c)}}
}
for(const [id,t] of tabs){const b=document.createElement('button');b.textContent=t;b.dataset.id=id;b.onclick=()=>show(id);nav.appendChild(b)}
let first=tabs[0][0];try{const s=localStorage.getItem('t20tab');if(s&&tabs.some(t=>t[0]===s))first=s}catch(e){}show(first);
</script></body></html>`;
}

export function report(label, compare) {
  const dir = resolve(ROOT, 'docs/tourney20');
  const OUT = JSON.parse(readFileSync(resolve(dir, 'data', label + '.json'), 'utf8'));
  const OLD = compare && existsSync(resolve(dir, 'data', compare + '.json')) ? JSON.parse(readFileSync(resolve(dir, 'data', compare + '.json'), 'utf8')) : null;
  const S = build(OUT, OLD);
  { const sp = resolve(dir, 'data', 'strength.json'); if (existsSync(sp)) S.strength = JSON.parse(readFileSync(sp, 'utf8')); } // (round 20b, lane herobal20: the strength view, tools/herobal20/summary.mjs)
  writeFileSync(resolve(dir, `results-${label}.md`), markdown(S));
  const H = html(S); writeFileSync(resolve(dir, `${label}.html`), H); writeFileSync(resolve(dir, 'index.html'), H);
  writeFileSync(resolve(dir, 'data', `summary-${label}.json`), JSON.stringify(S));
  console.error(`-> docs/tourney20/results-${label}.md, docs/tourney20/${label}.html`);
  return S;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) { const a = process.argv.slice(2), i = a.indexOf('--compare'); report(a[0], i >= 0 ? a[i + 1] : null); }
