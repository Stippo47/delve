import sys
p = 'js/boss-king-fx.js'; s = open(p, encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:70], s.count(a))
    s = s.replace(a, b)
rep("import { figure, washOf, flashing, lin, gloss, glow, ell, circ, rrect, poly, capsule, ik2, up, BFX, easeOut, sm, k01, hash, streak, rgbaOf, shade, OL } from './boss-draw.js';",
"import { figure, washOf, deadWash, flashing, lin, gloss, glow, ell, circ, rrect, poly, capsule, ik2, up, BFX, easeOut, sm, k01, hash, streak, slashBand, rgbaOf, shade, OL } from './boss-draw.js';\nimport { param } from './boss-kit.js';")
rep("// the cape's hem, ragged", open('tools/king23/heads.js.txt', encoding='utf-8').read() + "\n// the cape's hem, ragged")
open(p, 'w', encoding='utf-8').write(s)
