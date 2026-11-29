# Round 20, lane show20: fights worth filming (no words)

The designer, word for word: "My main goal for you is to go through witg plan to make this an autobattler we can make
entertaining video of (no dialogue), think up interesting scenarios to watch".

Three parts: a list of staged fights, ranked by how long they stay in doubt; a video mode that films one as a
phone-shaped clip; six finished clips.

## What was asked, and what was done

**"think up interesting scenarios to watch"**: 42 staged fights in `scenarios/` (written by
`tools/show20/make-scenarios.mjs`), each with the question a viewer wants answered and an exact set-up. Every one was run
headless on many seeds and the counts tuned so each side has a real chance; the ranked table is below.

**"make this an autobattler we can make entertaining video of (no dialogue)"**: a video mode (`?video=1`), a seed
search that finds a scenario's most dramatic run, and a film tool. The six clips are in `docs/clips/show20/`.

## The drama measure

Each fight is sampled four times a second: each side's **strength**, the share of its health still standing (its
fighters up, plus any waves still to come). From that track, for one run:

- **late**: the last moment the result was still in doubt (the two sides within 0.2 of each other, or the eventual loser
  ahead), as a share of the fight. 1 = in doubt to the very end.
- **close**: how little the winner had left (1 - its strength at the end).
- **leads**: lead changes (the gap crossing 0.1 the other way), counted up to 3.
- **back**: the comeback, how far the eventual winner was behind at its worst.

drama = 0.35 late + 0.3 close + 0.15 leads/3 + 0.2 back (0 to 1). A fight that runs out of time scores half.

A scenario's **score** = fairness x mean drama, fairness = 4p(1-p) with p Blue's share of wins: 1 when it's 50/50,
0 when one side always wins. "Close runs" is the share of runs with drama 0.45 or more.

SCAN_TABLE

## The clips (docs/clips/show20/)

CLIPS

## How to use it

- Look at one in a browser: `http://localhost:8981/?video=1&scn=rats-paladin&seed=2012` (the scenario file's name, or a
  path). `&slow=STEP` slows the second before that sim step to half speed (the film tool fills it in: the last blow),
  `&vspeed=1.5` plays a long fight faster, `&card=0`, `&labels=0`, `&tags=0` turn the title card, the side labels and
  the name tags off. `&scnj=<base64url JSON>` takes the scenario in the address itself.
- Rank them: `node tools/show20/scan.mjs [ids] --n 24 --out x.json` (Node). Tune one:
  `node tools/show20/scan.mjs <id> --autotune` (scales every count on its `tune` side until Blue wins about half;
  the factor lands in `tools/show20/tuned.json`, which `make-scenarios.mjs` applies).
- Film one: `node tools/show20/film.mjs <id> --find 40 --seed 4000 --len 15-50` searches 40 seeds in headless Edge,
  takes the most dramatic that ends in that many seconds (`--want blue|red` for a given winner), films it at
  1080x1920 30 fps with the killing blow at half speed, and checks the filmed fight ended on exactly the same step as
  the searched one ("replays exactly"). `--seed N` alone films that seed. `--speed 1.5` for a long fight.
- Commenters' names: `--names <path>` hands the comment tool's file (format `delve-names/1`, `{ names: [{ kind, name,
  platform }] }`) to the page. Each row's name goes over a unit of that kind with no name yet (Blue's first); a row for a
  kind still to come in a wave waits for it; a row for a kind that never shows is dropped. The file is read where it
  is and never copied into the repo. In a browser for testing: `&namesj=<base64url of the file>`. A scenario can also
  carry its own `tags` ([{ side, k, i, name }]).

Scenario file: `{ id, q, arena, size: [W, H], obstacles, limit, blue: [{ k, n, rank, tier }], red: [...],
form: { blue|red: 'line' | 'ring' | 'centre' | 'far' }, waves: [{ side, k, n, rank, at | when: 'cleared' }], tags,
card, labels, tune }`. Hero stacks with no tier fight at tier 2 (the same build everywhere, whatever the save holds).

## Calls I made

CALLS

## Not done, and why

NOTDONE

## What would make the videos better next

NEXT
