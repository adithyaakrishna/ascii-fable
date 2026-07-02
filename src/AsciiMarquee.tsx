import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { Audio } from '@remotion/media';
import {
  CELL,
  COLS,
  drawDottedH,
  drawRail,
  drawRoundedOutline,
  drawSprite,
  drawText,
  fillRect,
  Grid,
  makeGrid,
  setCell,
} from './grid';
import {
  COLORS,
  FONT,
  PIG_FRONT_A,
  PIG_FRONT_B,
  PIG_PALETTE,
  PIG_WALK_A,
  PIG_WALK_B,
} from './sprites';

export const DURATION = 318; // 13.25s @ 24fps, matches the soundtrack

// ---- Scene geometry (grid coordinates, 90x90) ----
const MARQUEE = { x0: 20, y0: 14, x1: 68, y1: 33 };
const SIGN = { x0: 27, y0: 8, x1: 59, y1: 14 };
const LADDER = { top: 34, bottom: 87, lTop: 36, lBot: 26, rTop: 50, rBot: 61 };
const GROUND_Y = 77; // pig sprite top row when walking at the bottom
const SHELF_Y = 29; // pig sprite top row when up at the marquee

// Letters: glyph x positions, and the frame each one lands.
const LETTERS = [
  { ch: 'F', gx: 27, land: 110 },
  { ch: 'A', gx: 33, land: 128 },
  { ch: 'B', gx: 39, land: 146 },
  { ch: 'L', gx: 45, land: 164 },
  { ch: 'E', gx: 51, land: 182 },
  { ch: '5', gx: 60, land: 202, crooked: true, fixAt: 214 },
];
const GLYPH_Y = 20;

const LIGHT_ON = 256;

// Pig keyframes: [frame, x, y, pose]. x/y = sprite top-left, linear between.
type Pose = 'walk' | 'run' | 'front' | 'standL';
const pigAt = (l: { gx: number }) => l.gx - 9; // head under the glyph
const KEYFRAMES: [number, number, number, Pose][] = [
  [8, -16, GROUND_Y, 'walk'],
  [52, 31, GROUND_Y, 'walk'],
  [58, 37, GROUND_Y, 'front'],
  [100, 37, SHELF_Y, 'front'], // climbed up
  [108, pigAt(LETTERS[0]), SHELF_Y, 'walk'],
  [112, pigAt(LETTERS[0]), SHELF_Y, 'walk'],
  [126, pigAt(LETTERS[1]), SHELF_Y, 'walk'],
  [130, pigAt(LETTERS[1]), SHELF_Y, 'walk'],
  [144, pigAt(LETTERS[2]), SHELF_Y, 'walk'],
  [148, pigAt(LETTERS[2]), SHELF_Y, 'walk'],
  [162, pigAt(LETTERS[3]), SHELF_Y, 'walk'],
  [166, pigAt(LETTERS[3]), SHELF_Y, 'walk'],
  [180, pigAt(LETTERS[4]), SHELF_Y, 'walk'],
  [184, pigAt(LETTERS[4]), SHELF_Y, 'walk'],
  [200, pigAt(LETTERS[5]), SHELF_Y, 'walk'],
  [216, pigAt(LETTERS[5]), SHELF_Y, 'walk'],
  [222, 37, SHELF_Y, 'front'],
  [252, 37, GROUND_Y, 'front'], // climbed down
  [258, 39, GROUND_Y, 'run'],
  [276, 62, GROUND_Y, 'standL'], // pause, look back at the sign
  [294, 62, GROUND_Y, 'run'],
  [312, 96, GROUND_Y, 'run'],
];

const getPig = (frame: number) => {
  if (frame < KEYFRAMES[0][0]) return null;
  const last = KEYFRAMES[KEYFRAMES.length - 1];
  if (frame >= last[0]) return null; // ran off screen
  let i = 0;
  while (i < KEYFRAMES.length - 1 && KEYFRAMES[i + 1][0] <= frame) i++;
  const [f0, x0, y0, pose] = KEYFRAMES[i];
  const [f1, x1, y1] = KEYFRAMES[i + 1];
  const t = f1 === f0 ? 0 : (frame - f0) / (f1 - f0);
  const x = Math.round(x0 + (x1 - x0) * t);
  let y = Math.round(y0 + (y1 - y0) * t);
  const moving = x0 !== x1 || y0 !== y1;
  // face left when standing looking back, or when walking leftwards
  const flip = pose === 'standL' || (pose !== 'front' && x1 < x0);

  // Hop when a letter lands (and when nudging the crooked 5 straight)
  for (const l of LETTERS) {
    if (frame >= l.land - 4 && frame <= l.land + 1) y -= 2;
    if (l.fixAt && frame >= l.fixAt - 4 && frame <= l.fixAt + 1) y -= 2;
  }
  return { x, y, pose, moving, flip };
};

// 0..1 with a startup flicker, like an old neon sign
const litAmount = (frame: number): number => {
  if (frame < LIGHT_ON) return 0;
  const t = frame - LIGHT_ON;
  if (t < 2) return 1;
  if (t < 4) return 0;
  if (t < 6) return 1;
  if (t < 7) return 0.25;
  return 1;
};

const drawScene = (g: Grid, frame: number) => {
  const lit = litAmount(frame);
  const isLit = lit > 0.5;

  // Wall mounting lines running off to the right
  drawDottedH(g, MARQUEE.x1 + 1, COLS - 1, 17, COLORS.dotDim, 2);
  drawDottedH(g, MARQUEE.x1 + 1, COLS - 1, 28, COLORS.dotDim, 2);

  // Marquee: double dotted rounded border
  const borderColor = isLit ? COLORS.creamEdge : COLORS.dot;
  drawRoundedOutline(g, MARQUEE.x0, MARQUEE.y0, MARQUEE.x1, MARQUEE.y1, borderColor);
  drawRoundedOutline(
    g,
    MARQUEE.x0 + 2,
    MARQUEE.y0 + 2,
    MARQUEE.x1 - 2,
    MARQUEE.y1 - 2,
    isLit ? COLORS.cream : COLORS.dotDim,
  );

  // Lit: fill the interior with warm cream
  if (isLit) {
    fillRect(g, MARQUEE.x0 + 3, MARQUEE.y0 + 3, MARQUEE.x1 - 3, MARQUEE.y1 - 3, '#', COLORS.cream);
  }

  // "NOW SHOWING" sign (sits on the marquee's top edge)
  drawRoundedOutline(g, SIGN.x0, SIGN.y0, SIGN.x1, SIGN.y1, isLit ? COLORS.creamEdge : COLORS.dot);
  const signText = 'N O W  S H O W I N G';
  const flicker = !isLit && random(`sign-${Math.floor(frame / 3)}`) < 0.07;
  const signColor = isLit ? COLORS.amber : flicker ? COLORS.dotDim : COLORS.dot;
  drawText(g, Math.round((SIGN.x0 + SIGN.x1) / 2 - signText.length / 2) + 1, 11, signText, signColor);

  // Letters FABLE 5
  for (const l of LETTERS) {
    const t = frame - l.land;
    if (t < -5) continue;
    // drop in from above with a 1-cell settle
    let dy = t < 0 ? t : t <= 1 ? 1 : 0;
    let dx = 0;
    if (l.crooked && l.fixAt && frame < l.fixAt) {
      dy += 2;
      dx += 1;
    }
    if (!isLit) {
      fillRect(g, l.gx - 1 + dx, GLYPH_Y - 1 + dy, l.gx + 5 + dx, GLYPH_Y + 7 + dy, '%', COLORS.tile);
    }
    const glyph = FONT[l.ch];
    glyph.forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) {
        if (row[rx] === '#') {
          setCell(g, l.gx + rx + dx, GLYPH_Y + ry + dy, '#', isLit ? COLORS.letterLit : COLORS.letter);
        }
      }
    });
    // sparkles when it lands
    if (t >= 0 && t <= 6) {
      const ch = t <= 3 ? '*' : '.';
      setCell(g, l.gx - 2, GLYPH_Y - 2, ch, COLORS.sparkle);
      setCell(g, l.gx + 6, GLYPH_Y - 3, ch, COLORS.sparkle);
      setCell(g, l.gx + 2, GLYPH_Y - 4, ch, COLORS.sparkle);
    }
  }

  // Stepladder (A-frame): back rails dim, then front rails + rungs
  drawRail(g, 40, LADDER.top, 34, LADDER.bottom, COLORS.ladderDim);
  drawRail(g, 46, LADDER.top, 54, LADDER.bottom, COLORS.ladderDim);
  drawRail(g, LADDER.lTop, LADDER.top, LADDER.lBot, LADDER.bottom, COLORS.ladder);
  drawRail(g, LADDER.rTop, LADDER.top, LADDER.rBot, LADDER.bottom, COLORS.ladder);
  for (const ry of [41, 49, 57, 65, 73, 81]) {
    const p = (ry - LADDER.top) / (LADDER.bottom - LADDER.top);
    const xl = Math.round(LADDER.lTop + (LADDER.lBot - LADDER.lTop) * p);
    const xr = Math.round(LADDER.rTop + (LADDER.rBot - LADDER.rTop) * p);
    for (let x = xl + 2; x <= xr - 2; x++) setCell(g, x, ry, '#', COLORS.rung);
  }

  // The pig
  const pig = getPig(frame);
  if (pig) {
    const cycle = Math.floor(frame / (pig.pose === 'run' ? 3 : 5)) % 2 === 0;
    if (pig.pose === 'front') {
      const rows = pig.moving ? (cycle ? PIG_FRONT_A : PIG_FRONT_B) : PIG_FRONT_A;
      drawSprite(g, pig.x, pig.y, rows, PIG_PALETTE);
    } else {
      const rows = pig.moving ? (cycle ? PIG_WALK_A : PIG_WALK_B) : PIG_WALK_A;
      drawSprite(g, pig.x, pig.y, rows, PIG_PALETTE, pig.flip);
    }
  }
};

export const AsciiMarquee: React.FC = () => {
  const frame = useCurrentFrame();
  const lit = litAmount(frame);
  const fadeIn = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const g = makeGrid();
  drawScene(g, frame);

  const cells: React.ReactNode[] = [];
  g.forEach((cell, i) => {
    if (!cell || cell.ch === ' ') return;
    const x = i % COLS;
    const y = (i / COLS) | 0;
    cells.push(
      <span
        key={i}
        style={{
          position: 'absolute',
          left: x * CELL,
          top: y * CELL,
          width: CELL,
          height: CELL,
          lineHeight: `${CELL}px`,
          textAlign: 'center',
          fontSize: CELL + 3,
          color: cell.color,
        }}
      >
        {cell.ch}
      </span>,
    );
  });

  const glowOpacity = lit * interpolate(frame, [LIGHT_ON, LIGHT_ON + 16], [0.45, 0.6], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
      {/* warm bloom behind the lit marquee */}
      <div
        style={{
          position: 'absolute',
          left: (MARQUEE.x0 - 1) * CELL,
          top: (MARQUEE.y0 - 1) * CELL,
          width: (MARQUEE.x1 - MARQUEE.x0 + 3) * CELL,
          height: (MARQUEE.y1 - MARQUEE.y0 + 3) * CELL,
          background: '#f3e5bf',
          borderRadius: 70,
          filter: 'blur(45px)',
          opacity: glowOpacity,
        }}
      />
      {/* the NOW SHOWING sign stays a dark box against the glow */}
      <div
        style={{
          position: 'absolute',
          left: SIGN.x0 * CELL,
          top: SIGN.y0 * CELL,
          width: (SIGN.x1 - SIGN.x0 + 1) * CELL,
          height: (SIGN.y1 - SIGN.y0 + 1) * CELL,
          background: COLORS.bg,
          borderRadius: 24,
          opacity: lit * 0.9,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          fontFamily: 'Menlo, Consolas, "Courier New", monospace',
          fontWeight: 700,
          opacity: fadeIn,
        }}
      >
        {cells}
      </div>
      <Audio src={staticFile('soundtrack.m4a')} />
    </AbsoluteFill>
  );
};
