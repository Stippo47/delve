def('backstab', 'shadow', (c) => soft(path('M4 6C14-4 40-4 46 10C50 20 40 26 30 22C20 18 8 16 4 6Z'), '#160F24', 0.85)
  + at(path('M16 11l6 2-6 2zM34 11l-6 2 6 2z'), 'fill="#FFFFFF"')
  + put(c, K.goblinFace(), 28, 44, 0.86)
  + put(c, K.fang(), 49, 22, 0.56, 30));
def('hook', 'steel', (c) => c.obj([{ s: path('M4 4L22 16'), f: 'steelDk', w: 4, dash: '3.4 3' }], { ow: 2 })
  + c.obj([{ s: path('M24 14V36A9 9 0 0 0 42 36V30'), f: 'steel', w: 6.4, k: 0.3, cap: 'butt' }, { s: path('M36 31L42 20L48 31Z'), f: 'steel' }, { s: circle(24, 12, 4.4), f: 'iron', w: 3 }], { ow: OW2 })
  + put(c, foe('#8A6AA8', 9, -1, 'daze'), 50, 46, 1, -10)
  + speed(c, [[52, 28, 8]], '#FFF6E0', 3.4));
def('skullSplitter', 'earth', (c) => ground(c, 50, 'earth') + line('M34 50l-8 10M34 50l6 10M34 50l14 4M34 50l-14 4', INK, 2.4)
  + impact(c, 36, 48, 11, '#FFFFFF', 8, 'straw')
  + put(c, K.hammer('iron'), 30, 30, 0.84, -120));
def('maul', 'earth', (c) => ground(c, 50, 'earth') + c.obj([{ s: ellipse(36, 52, 16, 5), f: '#2A1E16' }], { ow: 2 })
  + line('M22 52l-6 6M50 52l6 6M36 56v6', INK, 2.4)
  + impact(c, 38, 46, 11, '#FFFFFF', 8, 'straw')
  + put(c, K.club(), 28, 28, 0.84, -125));
def('lowBlow', 'blood', (c) => put(c, foe('#8A6AA8', 13, 0, 'daze'), 30, 30)
  + put(c, [{ s: path('M-20 0C-8 8 10 8 22-2L22 4C10 14-8 14-20 6Z'), f: 'steel', sh: [path('M-24 6H26V16H-24Z')], shc: '#7D879A', sho: 0.35 },
    { s: path('M22-8C28-8 32-2 30 8L26 6C28 0 26-4 22-4Z'), f: 'gold' }, { s: rect(26, 4, 6, 12, 2), f: 'leather' }], 28, 40, 1));
def('blackout', 'shadow', (c) => glow(c, 32, 32, 28, '#FFE7A0', 0.8)
  + c.obj([{ s: burst(32, 32, 26, 20, 16, -90), f: '#FFE7A0', o: 0.9 }], { ow: 1.6 })
  + put(c, [{ s: circle(0, 0, 18), f: 'shadowDk', raw: '<path d="M-10-2l7 2.4-7 2zM10-2l-7 2.4 7 2z" fill="#E0D0FF"/>' }], 32, 32, 1));
def('forkCharge', 'earth', (c) => soft(rect(0, 50, 64, 20), '#3A2C20', 0.9) + line('M4 50H60', INK, 2.4)
  + speed(c, [[2, 24, 10], [2, 36, 8]])
  + put(c, [{ s: path('M-14-16H10V16H-14A6 16 0 0 1-14-16Z'), f: 'straw', ink: [path('M-10-10H8M-12 0H8M-10 10H8')], inkw: 1.3 },
    { s: ellipse(10, 0, 9, 16), f: 'straw', ink: [path('M10-8A5 8 0 1 1 10 8M10-2A2 2 0 1 1 10 2')], inkw: 1.4 }, { s: path('M-4-16V16'), f: '#B07A30', w: 2.4, noOutline: true }], 34, 33, 1));
def('harvest', 'nature', (c) => c.obj([{ s: band(32, 36, 22, 150, 330, 5), f: 'cream' }], { ow: 2.2 })
  + put(c, K.sickle(), 32, 34, 1, -20)
  + put(c, K.wheat(0.5), 12, 50, 1, -20) + put(c, K.wheat(0.5), 52, 50, 1, 20));
def('broomRide', 'night', (c) => put(c, [{ s: circle(0, 0, 13), f: 'holy' }], 44, 20)
  + put(c, broom(), 30, 36, 0.95, -15)
  + put(c, K.bomb('violet', 0.36), 18, 52));
def('royalJelly', 'honey', (c) => put(c, K.heart('red', 0.56), 32, 38)
  + put(c, [{ s: path('M-18-6C-18-16 18-16 18-6V0C18 4 15 6 13 3C11 0 9 0 9 4V10C9 14 4 14 4 10V2C4-2 0-2-1 2C-2 6-6 6-7 2C-8-2-12-2-13 2C-14 6-18 6-18 0Z'), f: 'honey', hi: [path('M-14-10Q-6-14 4-13')], hio: 0.5 }], 32, 26, 1));
def('flare', 'steel', (c) => put(c, foe('#8A6AA8', 13, 0, 'daze'), 32, 46)
  + put(c, pot(), 32, 30, 0.82, 8)
  + sparkles(c, [[12, 18, 4], [52, 16, 4]], '#FFE07A'));
def('crankUp', 'fire', (c) => put(c, K.bolt(40), 10, 46, 1.1, -40)
  + impact(c, 48, 15, 10, '#FFFFFF', 8, 'fire')
  + put(c, [{ s: circle(0, 0, 8), f: 'iron', w: 3.4 }, { s: path('M0 0L8 8'), f: 'iron', w: 3.4 }, { s: circle(8, 8, 3), f: 'wood' }], 18, 20, 1));
def('befuddle', 'charm', (c) => put(c, [{ s: path('M-16-16H0V0Q14 2 20-4Q24-8 22-14Q28-8 26 0Q22 12 4 12H-18V-4Z'), f: 'violet', sh: [path('M-20 6H30V14H-20Z')], sho: 0.3 }, { s: circle(22, -16, 4), f: 'gold' }], 30, 38, 1)
  + c.obj([{ s: path('M44 50a4 4 0 1 1 4 4a7 7 0 1 1 7-7'), f: '#FFF6E0', w: 2.6 }], { ow: 1.6 }));
def('skyDive', 'holy', (c) => impact(c, 32, 52, 12, '#FFFFFF', 8, 'holy')
  + put(c, K.wings('white', 0.5), 32, 16)
  + c.obj([{ s: K.fatArrow(28, 10, 12, 8), f: 'cream', t: 'translate(32 12) rotate(90)' }], { ow: 2.6 }));
def('manacle', 'steel', (c) => c.obj([{ s: path('M24 32L40 28'), f: 'steelDk', w: 3, dash: '3 3' }], { ow: 1.8 })
  + put(c, [{ s: circle(0, 0, 10), f: 'iron', w: 5.4 }, { s: rect(-5, -14, 10, 7, 1.6), f: 'ironDk' }], 18, 38, 1, -20)
  + put(c, [{ s: circle(0, 0, 10), f: 'iron', w: 5.4 }, { s: rect(-5, -14, 10, 7, 1.6), f: 'ironDk' }], 46, 26, 1, 20)
  + sparkles(c, [[52, 50, 4]], '#FFFFFF'));
def('mindShield', 'arcane', (c) => put(c, [{ s: path('M-26 18A26 26 0 0 1 26 18Z'), f: '#B0A8FF', o: 0.45, noOutline: true }, { s: path('M-26 18A26 26 0 0 1 26 18'), f: '#E0DAFF', w: 3.4 }], 32, 40, 1, 0, 2)
  + put(c, K.arrow(18, { fletch: null, big: 0.8, w: 2.8 }), 4, 26, 1, 20) + put(c, K.arrow(18, { fletch: null, big: 0.8, w: 2.8 }), 60, 24, 1, 160) + put(c, K.arrow(16, { fletch: null, big: 0.8, w: 2.8 }), 32, 0, 1, 90)
  + sparkles(c, [[22, 30, 3.4], [42, 30, 3.4]], '#E0DAFF'));
def('bubbleShield', 'water', (c) => put(c, K.heart('red', 0.4), 32, 34)
  + put(c, [{ s: circle(0, 0, 21), f: '#BFE9F8', o: 0.3, noOutline: true }, { s: circle(0, 0, 21), f: '#DFF8FF', w: 3 }], 32, 33, 1, 0, 2)
  + line('M19 24a15 15 0 0 1 8-8', '#FFFFFF', 3, 0.9));
def('timeBubble', 'arcane', (c) => put(c, [{ s: circle(0, 0, 22), f: '#BFE9F8', o: 0.3, noOutline: true }, { s: circle(0, 0, 22), f: '#DFFBFF', w: 2.6 }], 32, 32, 1, 0, 2)
  + line('M18 22a16 16 0 0 1 8-8', '#FFFFFF', 2.6, 0.8)
  + put(c, hourglass(), 32, 33, 0.82));
def('waterDome', 'water', (c) => ground(c, 48, 'stone')
  + put(c, [{ s: path('M-26 0A26 26 0 0 1 26 0Z'), f: '#7FD0F0', o: 0.5, noOutline: true }, { s: path('M-26 0A26 26 0 0 1 26 0'), f: 'foam', w: 3.4 }], 32, 48, 1, 0, 2)
  + line('M14 36a20 20 0 0 1 8-12', '#FFFFFF', 3, 0.85) + put(c, foe('#8A6AA8', 7), 32, 40));
def('swoop', 'air', (c) => c.obj([{ s: path(arc(32, 48, 14, 180, 400)), f: '#FFFFFF', w: 3.4 }], { ow: 2 })
  + c.obj([{ s: path('M32 30V44'), f: '#FFFFFF', w: 3.4 }, { s: path('M26 38L32 44L38 38'), f: '#FFFFFF', w: 3.4 }], { ow: 1.8 })
  + put(c, K.wings('white', 1.05), 32, 22));
def('wingShield', 'air', (c) => put(c, [
    { s: path('M0 26C-20 20-26 2-22-18C-14-10-8-8 0-8Z'), f: 'white', ink: [path('M-6 16Q-16 8-18-6M-4 6Q-12 2-14-8')], inkw: 1.5 },
    { s: path('M0 26C20 20 26 2 22-18C14-10 8-8 0-8Z'), f: 'white', sh: [path('M0-20H30V30H0Z')], shc: '#7AA0C0', sho: 0.25, ink: [path('M6 16Q16 8 18-6M4 6Q12 2 14-8')], inkw: 1.5 },
  ], 32, 32, 0.95)
  + c.obj([{ s: path(arc(32, 32, 27, 150, 210)), f: '#FFFFFF', w: 3 }, { s: path(arc(32, 32, 27, -30, 30)), f: '#FFFFFF', w: 3 }], { ow: 1.6 }));
def('brace', 'steel', (c) => impact(c, 44, 20, 11, '#FFFFFF', 8, 'holy')
  + put(c, K.spear('steel'), 28, 38, 0.8, 45)
  + put(c, foe('#8A6AA8', 7, -1, 'daze'), 51, 13));
