// Character-grid renderer primitives. The whole video is drawn into a
// COLS x ROWS buffer of {ch, color} cells, then rendered as monospace spans.

export const COLS = 90;
export const ROWS = 90;
export const CELL = 12; // 90 * 12 = 1080

export type Cell = { ch: string; color: string };
export type Grid = (Cell | null)[];

export const makeGrid = (): Grid => new Array(COLS * ROWS).fill(null);

export const setCell = (
  g: Grid,
  x: number,
  y: number,
  ch: string,
  color: string,
): void => {
  const xi = Math.round(x);
  const yi = Math.round(y);
  if (xi < 0 || xi >= COLS || yi < 0 || yi >= ROWS) return;
  g[yi * COLS + xi] = { ch, color };
};

export const drawText = (
  g: Grid,
  x: number,
  y: number,
  text: string,
  color: string,
): void => {
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== ' ') setCell(g, x + i, y, text[i], color);
  }
};

export const drawDottedH = (
  g: Grid,
  x0: number,
  x1: number,
  y: number,
  color: string,
  step = 2,
): void => {
  for (let x = x0; x <= x1; x += step) setCell(g, x, y, '.', color);
};

// Near-vertical line that picks '/', '\' or ':' per step based on slope.
export const drawRail = (
  g: Grid,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
): void => {
  const steps = Math.abs(y1 - y0);
  let prevX = x0;
  for (let i = 0; i <= steps; i++) {
    const y = y0 + i * Math.sign(y1 - y0);
    const x = Math.round(x0 + ((x1 - x0) * i) / steps);
    const ch = x > prevX ? '\\' : x < prevX ? '/' : ':';
    setCell(g, x, y, ch, color);
    prevX = x;
  }
};

// Dotted rounded-rectangle outline with chamfered corners.
export const drawRoundedOutline = (
  g: Grid,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  ch = '.',
): void => {
  const r = 2;
  for (let x = x0 + r + 1; x <= x1 - r - 1; x++) {
    setCell(g, x, y0, ch, color);
    setCell(g, x, y1, ch, color);
  }
  for (let y = y0 + r + 1; y <= y1 - r - 1; y++) {
    setCell(g, x0, y, ch, color);
    setCell(g, x1, y, ch, color);
  }
  // chamfered corners
  const corners: [number, number, number, number][] = [
    [x0, y0, 1, 1],
    [x1, y0, -1, 1],
    [x0, y1, 1, -1],
    [x1, y1, -1, -1],
  ];
  for (const [cx, cy, sx, sy] of corners) {
    setCell(g, cx + sx * 1, cy + sy * 2, ch, color);
    setCell(g, cx + sx * 2, cy + sy * 1, ch, color);
  }
};

export const fillRect = (
  g: Grid,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  ch: string,
  color: string,
): void => {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) setCell(g, x, y, ch, color);
  }
};

export type Palette = Record<string, Cell>;

export const drawSprite = (
  g: Grid,
  x: number,
  y: number,
  rows: string[],
  pal: Palette,
  flipX = false,
): void => {
  const w = Math.max(...rows.map((r) => r.length));
  rows.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx++) {
      const cell = pal[row[dx]];
      if (!cell) continue;
      const px = flipX ? w - 1 - dx : dx;
      setCell(g, x + px, y + dy, cell.ch, cell.color);
    }
  });
};
