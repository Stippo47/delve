# Delve: music by other artists (round 20, lane sound20)

The designer: "U can work on sound and find open source music." For the battle videos (YouTube, Instagram, TikTok) and,
switched on in the settings, for fights in the game.

Rules kept: only from a trusted official source (all from **OpenGameArt.org**, each track's own page); a licence that
allows commercial use on the platforms (**CC0**, or **CC-BY** with the credit given); no NC or ND licences; audio files
only, each downloaded into its own new folder, nothing run. Each was converted to a small AAC file (`music/*.m4a`,
80 kb/s stereo, loudness matched to -16 LUFS). **13 tracks, 9.0 MB in all.** The repo is public: `music/CREDITS.md`
carries the credits beside the files; the game shows them under the "Music tracks in fights" switch.

Not used, and why:
- **Incompetech (Kevin MacLeod)**: CC-BY 4.0, but its own page says the music is pre-registered in YouTube Content ID
  (claims come when the credit is missing or not machine-readable, and are released on dispute). The brief says nothing
  with Content ID claims, so none of it was taken.
- **freepd.com**: the site is closed (only a closing notice).
- Tracks offered only as .zip (several OpenGameArt packs) were skipped: audio files only.

## The tracks

Credit lines are written to paste into a video description as they are. CC0 needs none, but a credit is kind and costs
nothing; the CC-BY one is required.

| File (music/) | Title | Author | Source | Licence | Length | Credit line for the description | Suits |
|---|---|---|---|---|---|---|---|
| fighting-is-not-an-option.m4a | RPG Battle Theme II ("Fighting is not an option") | Cleyton Kauffman | https://opengameart.org/content/rpg-battle-theme-ii | CC0 | 1:10 loop | Music: "Fighting is not an option" by Cleyton Kauffman (CC0) | upbeat retro battle loop: duels, small fights (berserker-ring) |
| the-battlefield.m4a | The Battlefield | umplix | https://opengameart.org/content/the-battlefield | CC0 | 1:20 (cut) | Music: "The Battlefield" by umplix (CC0) | war drums, horns, snares, tam-tam: fights (rats-paladin since round 21) |
| swordfight-iii.m4a | Swordfight III | Kistol | https://opengameart.org/content/swordfight-iii | CC0 | 0:51 | Music: "Swordfight III" by Kistol (CC0) | fast, about 150 bpm: duels, quick fights |
| epic-march.m4a | Epic March Loop | Eldritch Grim | https://opengameart.org/content/epic-march-loop | CC0 | 0:44 | Music: "Epic March Loop" by Eldritch Grim (CC0) | medieval war march loop: armies, waves |
| tiny-swords-duel.m4a | Tiny Swords Duel | Alexandr Zhelanov | https://opengameart.org/content/tiny-swords-duel | **CC-BY 4.0** | 1:01 loop | Music: "Tiny Swords Duel" by Alexandr Zhelanov (https://www.youtube.com/c/AlexandrZhelanovsMusic), licensed CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/), from OpenGameArt.org | small loopable battle: one-on-ones, mirror duels |
| battle-theme-a.m4a | Battle Theme A | cynicmusic | https://opengameart.org/content/battle-theme-a | CC0 | 1:36 | Music: "Battle Theme A" by cynicmusic (cynicmusic.com, CC0) | epic strings and horns: one hero against waves (samurai-waves) |
| medieval-battle.m4a | Medieval: Battle | RandomMind | https://opengameart.org/content/medieval-battle | CC0 | 1:19 | Music: "Medieval: Battle" by RandomMind (CC0) | medieval folk battle: villagers, bandits (peasant-revolt) |
| determined-pursuit.m4a | Determined Pursuit (epic orchestra loop) | Emma_MA | https://opengameart.org/content/determined-pursuit-epic-orchestra-loop | CC0 | 1:48 loop | Music: "Determined Pursuit" by Emma_MA (CC0) | frantic, tense build-up: races against the clock (frost-shatter) |
| great-boss.m4a | Great Boss | Spring Spring (Julie Damsgaard) | https://opengameart.org/content/great-boss | CC0 | 1:51 | Music: "Great Boss" by Spring Spring (spring-enterprises.neocities.org, CC0) | boss theme; the film tool's default when a boss is in the fight |
| epic-boss-battle.m4a | Epic Boss Battle [Seamlessly Looping] | Juhani Junkala (SubspaceAudio) | https://opengameart.org/content/boss-battle-music | CC0 | 2:03 loop | Music: "Epic Boss Battle" by Juhani Junkala (CC0) | big boss fight, God of War-like (wurm-villagers) |
| victory-fanfare-short.m4a | Victory Fanfare Short | cynicmusic | https://opengameart.org/content/victory-fanfare-short | CC0 | 0:12 | Music: "Victory Fanfare Short" by cynicmusic (CC0) | the crown: the film tool's default sting |
| win-fanfare.m4a | Win Fanfare | Graciano Choc (gchoc) | https://opengameart.org/content/win-fanfare | CC0 | 0:16 | Music: "Win Fanfare" by Graciano Choc (CC0) | a lighter crown (rats-paladin) |
| medieval-victory.m4a | Medieval: Victory Theme | RandomMind | https://opengameart.org/content/medieval-victory-theme | CC0 | 0:32 | Music: "Medieval: Victory Theme" by RandomMind (CC0) | a folk crown (peasant-revolt) |
| victory-sting.m4a | Victory sting | congusbongus | https://opengameart.org/content/victory-sting | CC0 | 0:08 | Music: "Victory sting" by congusbongus (CC0) | a chiptune sting with a build-up and a pause before the flourish (start it ~1 s before the crown) |
| medieval-defeat.m4a | Medieval: Defeat Theme | RandomMind | https://opengameart.org/content/medieval-defeat-theme | CC0 | 0:45 | Music: "Medieval: Defeat Theme" by RandomMind (CC0) | a fallen hero (samurai-waves) |

A description for a clip lists the bed and the sting, e.g. for berserker-ring:
`Music: "Fighting is not an option" by Cleyton Kauffman (CC0); "Victory Fanfare Short" by cynicmusic (CC0).`
The film tool writes which two it used into `<clip>.sound.json` ("plays": `sting:<name>`, and the `--music` given).

## What I was unsure about (legal)

- **Content ID on CC0 tracks.** A CC0 track can still be claimed by mistake if its author (or anyone) registered it with
  a distributor that uses Content ID. None of the pages says it is registered, but I could not check YouTube's database.
  Before a channel relies on one, upload a private test video with it and see whether a claim appears. Juhani Junkala's
  and cynicmusic's tracks are very widely used, which makes a stray third-party claim more likely, not less.
- **CC0 by page, not by file.** The licence is what each OpenGameArt page states; the files carry no licence tags.
  Two pages say more: Determined Pursuit "is in the public domain as of January 2017"; RandomMind's say "credits are
  appreciated but not required".
- **Tiny Swords Duel is CC-BY 4.0**: every video using it must carry its credit line in the description (the
  in-video credit can't be read by YouTube's matcher). It's credited in `music/CREDITS.md` and in the game's settings.
- **Changed files.** The tracks were re-encoded and loudness-levelled, and the films cut them, filter them and raise
  the replay two semitones. CC0 allows anything; CC BY 4.0 allows changes as long as the credit is given (saying it was
  changed is good practice: "edited" is added in `music/CREDITS.md`).
- The music is never sold or offered as music on its own; it only sits under game footage.


## Round 21 (lane sound21)
The designer: "I don't like the music. Atleast the one u showed in the rat vs paladin." Toy Soldiers (Zane Little Music)
is gone from music/, from the in-game fight tracks and from the films (rats-paladin now plays The Battlefield). Ten new
CC0 candidates were put to the designer by ear (Riffle deck r21-sound21); three are kept in music/ (above). The
candidates and their pages: docs/sound21.md.
