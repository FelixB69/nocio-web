const LENGTH = 32.5;
const HALF_WIDTH = 12.7;
const BASE = 0.55;
const BULGE = 0.62;

const round = (value: number) => Number(value.toFixed(2));

/** The Nocio symbol, from `design/symbole.js`: one sugared almond per seat, clockwise from the top. */
export function drawSymbol(count: number): { viewBox: string; seats: string[] } {
  const middle = (2 * HALF_WIDTH) / 0.88 / (2 * Math.sin(Math.PI / count));
  const start = middle - BULGE * LENGTH;
  const radius = round(middle + (1 - BULGE) * LENGTH);

  const seats = Array.from({ length: count }, (_, index) => {
    const angle = (((360 * index) / count - 180 / count) * Math.PI) / 180;
    return drawSeat(start * Math.sin(angle), -start * Math.cos(angle), angle);
  });
  return { viewBox: `${-radius} ${-radius} ${round(2 * radius)} ${round(2 * radius)}`, seats };
}

function drawSeat(cx: number, cy: number, angle: number): string {
  const w = HALF_WIDTH;
  const l = LENGTH;
  const point = (x: number, y: number) =>
    `${round(cx + x * Math.cos(angle) - y * Math.sin(angle))} ${round(cy + x * Math.sin(angle) + y * Math.cos(angle))}`;
  return [
    `M${point(0, 0)}`,
    `C${point(w * BASE, 0)} ${point(w, -l * 0.32)} ${point(w, -l * BULGE)}`,
    `C${point(w, -l * 0.86)} ${point(w * 0.6, -l)} ${point(0, -l)}`,
    `C${point(-w * 0.6, -l)} ${point(-w, -l * 0.86)} ${point(-w, -l * BULGE)}`,
    `C${point(-w, -l * 0.32)} ${point(-w * BASE, 0)} ${point(0, 0)}Z`,
  ].join('');
}
