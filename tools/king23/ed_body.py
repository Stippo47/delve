p = 'js/boss-king-fx.js'; s = open(p, encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:80], s.count(a))
    s = s.replace(a, b)

# cape: flashes like the rest of him (its shading is skipped in the struck frame)
rep("""    F.detail(() => { ctx.save(); capePath(ctx, p, T); ctx.clip(); ctx.fillStyle = 'rgba(46,18,48,0.4)';""",
"""    F.detail(() => { if (o.flash) return; /* (round 23, lane king23; the designer: "In the clip the damage flash effect his cape different": its shading went on over the white of the blow; struck, the cape goes white like the rest) */ ctx.save(); capePath(ctx, p, T); ctx.clip(); ctx.fillStyle = 'rgba(46,18,48,0.4)';""")

# the lantern, hanging: in the figure, under the arms and claws (over the cape)
rep("""      const drawSword = () => F.at(swx, swy, ang, () => sword(F, ctx, sl, !!o.crown, T));
      if (!over) drawSword();""",
"""      const drawSword = () => F.at(swx, swy, ang, () => sword(F, ctx, sl, !!o.crown, T));
      if (o.lamp && !o.lamp.high) lampIn(F, ctx, o.lamp, tw, lean, lhx, lhy); // (round 23, lane king23; the designer: "Layering is weird with hand": the lantern hangs under the claw that holds it, and under his head)
      if (!over) drawSword();""")

# the head: the new skull
a0 = s.index("      // the head: turned to look, thrown back (or bowed), the jaw dropping away from it")
a1 = s.index("        F.shape(() => run(ctx, CROWN)")
s = s[:a0] + """      // the head: turned to look, thrown back (or bowed), the jaw dropping away from it (round 23, lane king23: skullHead)
      F.at(100, 80, (p.look || 0) * 0.8, () => F.at(0, -9 * head, 0, () => F.at(-100, -80, 0, () => {
        skullHead(F, ctx, jaw, o.glow ?? p.glow ?? 0.5, p.look || 0, HEAD, o.out);
""" + s[a1:]
rep("""      if (over) { drawSword(); F.at(swx, swy - 4, ang, () => claw(F, ctx));""",
"""      if (o.lamp && o.lamp.high) lampIn(F, ctx, o.lamp, tw, lean, lhx, lhy); // raised over his head: over him
      if (over) { drawSword(); F.at(swx, swy - 4, ang, () => claw(F, ctx));""")

# lampIn + where the lantern is, replacing the old drawLantern
a0 = s.index("function drawLantern(ctx, u, k, p, w, ox, oy) {")
a1 = s.index("export function drawKing(ctx, u, w) {")
s = s[:a0] + """// (round 23, lane king23) The lantern is drawn inside his figure now (one outline with him): hanging, under his arms,
// claws and head, over the cape; raised over his head, over all of him. Its place swings on its spring in the room
// (boss-king.js pose); here it is carried into the drawing's frame. hip: its middle in the frame before the shoulders
// turn; rot: the turn that keeps it hanging straight on the screen; ls: its size in the art's units.
function lampPlace(u, k, p, w, ox, oy, sc) {
  const L = k.lamp, H = k.lampHand; if (!L || !H) return null;
  const [ux, uy] = up(), upk = clamp(p.up || 0, 0, 1), hgt = upk * 46, size = LAMP * (1 + 0.3 * upk);
  const x = L.x + ox + ux * hgt, y = L.y + oy + uy * hgt, A = u.facing - Math.PI / 2 + (p.yaw || 0), c = Math.cos(-A), s = Math.sin(-A);
  const dx = (x - u.x - ox) / sc, dy = (y - u.y - oy) / sc;
  const sw = Math.atan2(L.vy || 0, L.vx || 0), swing = clamp(Math.hypot(L.vx || 0, L.vy || 0) / 400, 0, 0.5);
  return { x, y, hip: { x: 100 + dx * c - dy * s, y: 100 + dx * s + dy * c }, rot: -A + (view.rot ? Math.PI / 2 : 0) - swing * Math.cos(sw) * 0.8, ls: size / sc, lit: 0.5 + 0.1 * (p.souls || 0) + 0.4 * upk, high: upk > 0.35, size };
}
function lampIn(F, ctx, m, tw, lean, hx, hy) {
  // from the hips' frame into the shoulders' (turned by tw about (100, 96), leant by lean)
  const c = Math.cos(-tw), s = Math.sin(-tw), rx = m.hip.x - 100, ry = m.hip.y - 96;
  const x = 100 + rx * c - ry * s, y = 96 + rx * s + ry * c - lean, rot = m.rot - tw;
  const tx = x + Math.sin(rot) * 19 * m.ls, ty = y - Math.cos(rot) * 19 * m.ls; // the ring on its top
  const chain = () => { ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo((hx + tx) / 2, (hy + ty) / 2 + 4, tx, ty); };
  F.line(chain, IRON[1], 3.2);
  F.detail(() => { ctx.save(); ctx.strokeStyle = '#ABA7B6'; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]); chain(); ctx.stroke(); ctx.restore(); });
  const o0 = F.ol; F.ol = o0 / m.ls; // (its outline as thick as his)
  F.at(x, y, rot, () => lantern(F, ctx, m.lit), m.ls);
  F.ol = o0;
}
function drawLampLight(ctx, u, k, p, w, m) { // its glow, and the sweep of light when it is swung round him
  if ((p.spin || 0) > 0.2) { const L = k.lamp, R = Math.hypot(L.x - u.x, L.y - u.y), a1 = Math.atan2(L.y - u.y, L.x - u.x);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { ctx.strokeStyle = rgbaOf(SOUL[1], 0.22 * (1 - i / 6) * p.spin); ctx.lineWidth = 22 - i * 2; ctx.beginPath(); ctx.arc(u.x, u.y, R, a1 - (i + 1) * 0.22, a1 - i * 0.22); ctx.stroke(); }
    ctx.restore(); }
  glow(ctx, m.x, m.y, (40 + 10 * (p.souls || 0)) * (0.9 + 0.1 * Math.sin(w.time * 7)) * m.size, SOUL[1], 0.55 * m.lit);
}

""" + s[a1:]

# drawKing: yaw, lamp in the figure, no stuck slit, the eyes' glow from the new sockets
rep("""  ctx.save(); ctx.translate(u.x + ox, u.y + oy); ctx.rotate(u.facing - Math.PI / 2);
  const sc = S * (1 + lift / 320); ctx.scale(sc, sc); ctx.translate(-100, -100);
  body(ctx, { p, T, flash: flashing(u), wash: washOf(u, w), alpha: u.invulnT > 0.3 ? 0.88 : 1, crown: !!u.crown, awake: k.st !== 'asleep', glow: p.glow });
  ctx.restore();
  drawLantern(ctx, u, k, p, w, ox, oy); // over him: it hangs from his claw at his side""",
"""  const sc = S * (1 + lift / 320), lamp = lampPlace(u, k, p, w, ox, oy, sc);
  ctx.save(); ctx.translate(u.x + ox, u.y + oy); ctx.rotate(u.facing - Math.PI / 2 + (p.yaw || 0)); // (round 23, lane king23: + yaw, his body turned into a blow)
  ctx.scale(sc, sc); ctx.translate(-100, -100);
  body(ctx, { p, T, flash: flashing(u), wash: washOf(u, w), alpha: u.invulnT > 0.3 ? 0.88 : 1, crown: !!u.crown, awake: k.st !== 'asleep', glow: p.glow, lamp });
  ctx.restore();
  if (lamp) drawLampLight(ctx, u, k, p, w, lamp);""")
rep("""  // the blade's point: a glint as the lance's tell runs out; where it is stuck, a slit in the floor and grit
  if (k.mv === 'lance' && (k.st === 'tell' || k.stuck)) {
    const sl = clamp(p.swL ?? 1, 0.15, 1), tip = roomPt(u, p.swx + Math.cos(p.swA) * 100 * sl, p.swy + Math.sin(p.swA) * 100 * sl, p, ox, oy);
    if (k.st === 'tell') { const q = 1 - k.t / k.T; if (q > 0.7) { const g = Math.sin(k01((q - 0.7) / 0.3) * Math.PI); inked(ctx, () => star(ctx, tip.x, tip.y, 6 + 12 * g, 4, 0.25, T * 3), '#FFFFFF'); } }
    else if (k.st === 'recover') { ctx.save(); ctx.translate(tip.x, tip.y); ctx.rotate(u.facing); ctx.fillStyle = 'rgba(43,34,48,0.7)'; ell(ctx, 0, 0, 13, 4); ctx.fill(); ctx.restore(); dustPuffs(ctx, tip.x, tip.y, 20, k01((k.T - k.t) / 0.6), 5, 4, '#C9BBA2'); }
  }""",
"""  // the blade's point: a glint as the lance's tell runs out (round 23, lane king23: no stuck sword, no slit)
  if (k.mv === 'lance' && k.st === 'tell') {
    const sl = clamp(p.swL ?? 1, 0.15, 1), tip = roomPt(u, p.swx + Math.cos(p.swA) * 100 * sl, p.swy + Math.sin(p.swA) * 100 * sl, p, ox, oy);
    const q = 1 - k.t / k.T; if (q > 0.7) { const g = Math.sin(k01((q - 0.7) / 0.3) * Math.PI); inked(ctx, () => star(ctx, tip.x, tip.y, 6 + 12 * g, 4, 0.25, T * 3), '#FFFFFF'); }
  }""")
rep("""  if (gl > 0.05) for (const x of [82, 118]) { const e = roomPt(u, x + (p.look || 0) * 6, 84 - 9 * (p.head || 0), p, ox, oy); glow(ctx, e.x, e.y, 10 + 10 * gl, SOUL[1], 0.35 * gl); }""",
"""  if (gl > 0.05) for (const [x, y] of KING_EYES) { const e = roomPt(u, x + (p.look || 0) * 5, y - 9 * (p.head || 0), p, ox, oy); glow(ctx, e.x, e.y, 10 + 10 * gl, SOUL[1], 0.35 * gl); }""")
# roomPt: + yaw
rep("""  const lx = (rx - 100) * S, ly = (ry - 100 + (p.lean || 0)) * S, a = u.facing - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);""",
"""  const lx = (rx - 100) * S, ly = (ry - 100 + (p.lean || 0)) * S, a = u.facing - Math.PI / 2 + (p.yaw || 0), c = Math.cos(a), s = Math.sin(a); // (round 23, lane king23: + yaw)""")
open(p, 'w', encoding='utf-8').write(s)
