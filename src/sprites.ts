import type { Palette } from './grid';

// ---- Colors (sampled from the reference video) ----
export const COLORS = {
  bg: '#131110',
  dot: '#797364', // marquee dotted border, pre-lit
  dotDim: '#4c4840', // inner border / wall lines
  ladder: '#4a443c',
  ladderDim: '#302c26',
  rung: '#3a352e',
  body: '#ce7b5b', // pig body
  snout: '#b95f41',
  darkPx: '#1f1a17', // pig eyes
  letter: '#d0524c', // FABLE 5, pre-lit
  letterLit: '#c53f38', // FABLE 5, on cream
  tile: '#33302c', // dark letter tile, pre-lit
  cream: '#f2e6c8', // lit marquee fill
  creamEdge: '#efe3c0',
  amber: '#dfa04e', // NOW SHOWING when lit
  sparkle: '#d9d2c0',
};

const P: Palette = {
  b: { ch: '@', color: COLORS.body },
  s: { ch: '#', color: COLORS.snout },
  o: { ch: 'o', color: COLORS.body }, // tail nub / ears
  e: { ch: 'o', color: COLORS.darkPx }, // eye
};

export const PIG_PALETTE = P;

// Side view, facing right. Two walk poses (legs alternate).
export const PIG_WALK_A = [
  '..bbbbbbbbbo...',
  '.bbbbbbbbbbb...',
  'obbbbbbbbbbbbss',
  '.bbbbbbbbbebsss',
  '.bbbbbbbbbbbbss',
  '.bbbbbbbbbbb...',
  '..bb......bb...',
  '..bb......bb...',
];

export const PIG_WALK_B = [
  '..bbbbbbbbbo...',
  '.bbbbbbbbbbb...',
  'obbbbbbbbbbbbss',
  '.bbbbbbbbbebsss',
  '.bbbbbbbbbbbbss',
  '.bbbbbbbbbbb...',
  '...bb....bb....',
  '....bb..bb.....',
];

// Front view (climbing the ladder / descending).
export const PIG_FRONT_A = [
  '.oo......oo.',
  '.bbbbbbbbbb.',
  'bbbbbbbbbbbb',
  'bbebbbbbbebb',
  'bbbbbbbbbbbb',
  'bbbbssssbbbb',
  '.bbbbbbbbbb.',
  '..bb..bb.bb.',
];

export const PIG_FRONT_B = [
  '.oo......oo.',
  '.bbbbbbbbbb.',
  'bbbbbbbbbbbb',
  'bbebbbbbbebb',
  'bbbbbbbbbbbb',
  'bbbbssssbbbb',
  '.bbbbbbbbbb.',
  '.bb.bb..bb..',
];

// 5x7 pixel font for the marquee letters.
export const FONT: Record<string, string[]> = {
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  '5': ['#####', '#....', '#....', '####.', '....#', '#...#', '.###.'],
};
