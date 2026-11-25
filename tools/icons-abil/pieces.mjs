// Round 19 (icons-abil): small pieces more than one ability shares (beyond props.mjs).
import { path, circle, ellipse, rect, INK } from '../iconkit/kit.mjs';

export const towerShield = (face = 'blue', rim = 'steelDk') => [
  { s: path('M-15 22V-14Q-15-24 0-25Q15-24 15-14V22Z'), f: rim },
  { s: path('M-11 18V-12Q-11-20 0-21Q11-20 11-12V18Z'), f: face, noOutline: true, sh: [path('M0-24H14V22H0Z')], sho: 0.22,
    raw: `<path d="M0-18V16M-10-2H10" stroke="#F2C14E" stroke-width="3.4"/><path d="M-7-14Q-4-17 0-17.4" stroke="#FFFFFF" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>` },
];
export const chevron = (col = '#FFF6E0') => [{ s: path('M-6-8L4 0L-6 8'), f: col, w: 4.6 }];
export const link = (mat = 'steelDk', rx = 7, ry = 4.6, w = 3.6) => [{ s: ellipse(0, 0, rx, ry), f: mat, w }];
export const bone = (mat = 'bone', L = 18) => [{ s: path(`M${-L} -3A4.4 4.4 0 1 1 ${-L - 2}-7A4.4 4.4 0 1 1 ${-L + 4}-6.4L${L - 4}-6.4A4.4 4.4 0 1 1 ${L + 2}-7A4.4 4.4 0 1 1 ${L} -3L${L} 3A4.4 4.4 0 1 1 ${L + 2} 7A4.4 4.4 0 1 1 ${L - 4} 6.4L${-L + 4} 6.4A4.4 4.4 0 1 1 ${-L - 2} 7A4.4 4.4 0 1 1 ${-L} 3Z`), f: mat, sh: [rect(-L - 8, 1, L * 2 + 16, 10)], shc: '#8A7A58', sho: 0.3 }];
export const orb = (mat, r) => [{ s: circle(0, 0, r), f: mat, hi: [circle(-r * 0.35, -r * 0.35, r * 0.3)], hio: 0.75 }];
// the Plague Doctor's beak mask, looking left-down
export const beakMask = () => [
  { s: path('M-14-2C-14-14-6-18 2-18C10-18 14-10 14-2C14 6 8 10 0 10C-8 10-14 6-14-2Z'), f: 'coal', sh: [path('M4-20Q18-4 4 12H18V-20Z')], sho: 0.25,
    raw: '<circle cx="-4.6" cy="-4" r="4" fill="#FFE07A"/><circle cx="6" cy="-4" r="4" fill="#FFE07A"/><circle cx="-4.6" cy="-4" r="1.6" fill="#2B2230"/><circle cx="6" cy="-4" r="1.6" fill="#2B2230"/>' },
  { s: path('M-4 4C2 6 10 14 12 28C4 22-2 16-8 8Z'), f: 'bone', sh: [path('M4 4L16 30H20V0Z')], shc: '#8A7A58', sho: 0.3 },
];
