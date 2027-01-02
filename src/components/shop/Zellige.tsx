import { useId } from "react";

import { cn } from "@/lib/utils";

// The eight-pointed star of Moroccan zellige is two overlapping squares. Stars
// whose points touch leave crosses between them, which makes the whole pattern.
function Star({ x, y, radius, fill }: { x: number; y: number; radius: number; fill: string }) {
  const half = radius / Math.SQRT2;
  const square = { x: x - half, y: y - half, width: half * 2, height: half * 2, fill };

  return (
    <>
      <rect {...square} />
      <rect {...square} transform={`rotate(45 ${x} ${y})`} />
    </>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-8 shrink-0", className)} aria-hidden="true">
      <Star x={12} y={12} radius={11.5} fill="var(--saffron)" />
      <circle cx="12" cy="12" r="3.4" fill="var(--sidebar)" />
    </svg>
  );
}

// Star colours for one repeat of the wall, row by row.
const wall = [
  ["#4f3bd6", "#3a27b4", "#f2b53a", "#3a27b4"],
  ["#3a27b4", "#e9ecff", "#4f3bd6", "#1f8f86"],
  ["#1f8f86", "#4f3bd6", "#3a27b4", "#4f3bd6"],
  ["#4f3bd6", "#3a27b4", "#e9ecff", "#3a27b4"],
];
const cell = 88;

export function ZelligeWall({ className }: { className?: string }) {
  const id = useId();
  const size = cell * wall.length;

  return (
    <svg className={cn("size-full", className)} aria-hidden="true">
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
          {wall.map((row, rowIndex) =>
            row.map((fill, columnIndex) => {
              const x = (columnIndex + 0.5) * cell;
              const y = (rowIndex + 0.5) * cell;
              return (
                <g key={`${rowIndex}-${columnIndex}`}>
                  <Star x={x} y={y} radius={cell / 2 - 1.5} fill={fill} />
                  <Star x={x} y={y} radius={cell / 5} fill="var(--zellige)" />
                </g>
              );
            }),
          )}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

const glazes = [
  { ground: "#3a27b4", star: "#dfe2ff" },
  { ground: "#f2b53a", star: "#3b2a07" },
  { ground: "#17756d", star: "#d3f3ee" },
  { ground: "#b8472f", star: "#ffe3d9" },
  { ground: "#dfe2ff", star: "#3a27b4" },
  { ground: "#232045", star: "#f2b53a" },
];

// Products have no photos, so each name gets its own tile, the same one everywhere.
export function ProductTile({ name, className }: { name: string; className?: string }) {
  let hash = 7;
  for (const character of name) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  const { ground, star } = glazes[hash % glazes.length]!;
  const motif = Math.floor(hash / glazes.length) % 3;

  return (
    <svg
      viewBox="0 0 40 40"
      className={cn("size-10 shrink-0 rounded-lg", className)}
      aria-hidden="true"
    >
      <rect width="40" height="40" fill={ground} />
      {motif === 0 && (
        <>
          <Star x={20} y={20} radius={14} fill={star} />
          <Star x={20} y={20} radius={6} fill={ground} />
        </>
      )}
      {motif === 1 &&
        [0, 40].flatMap((x) =>
          [0, 40].map((y) => <Star key={`${x}-${y}`} x={x} y={y} radius={19} fill={star} />),
        )}
      {motif === 2 &&
        [10, 30].flatMap((x) =>
          [10, 30].map((y) => <Star key={`${x}-${y}`} x={x} y={y} radius={9} fill={star} />),
        )}
    </svg>
  );
}
