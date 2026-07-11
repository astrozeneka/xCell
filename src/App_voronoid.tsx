import { useState } from "react";

interface Point { x: number; y: number }

/** One Voronoi cell: its generating site and the clipped polygon vertices */
interface VoronoiCell { site: Point; polygon: Point[] }

// --- Computational engine (no comments) ---

function clipByBisector(poly: Point[], site: Point, other: Point): Point[] {
  const mx = (site.x + other.x) / 2, my = (site.y + other.y) / 2;
  const nx = other.x - site.x, ny = other.y - site.y;
  const inside = (p: Point) => (p.x - mx) * nx + (p.y - my) * ny <= 0;
  const intersect = (a: Point, b: Point): Point => {
    const dx = b.x - a.x, dy = b.y - a.y;
    const t = ((mx - a.x) * nx + (my - a.y) * ny) / (dx * nx + dy * ny);
    return { x: a.x + t * dx, y: a.y + t * dy };
  };
  const out: Point[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const ai = inside(a), bi = inside(b);
    if (ai) out.push(a);
    if (ai !== bi) out.push(intersect(a, b));
  }
  return out;
}

// --- Public API ---

/**
 * Compute Voronoi cells for the given points, clipped to a bounding box.
 * @param padding  Extra space beyond the point cloud extent — controls how far
 *                 border cells extend before being clipped (larger = wider edges).
 */
function computeVoronoi(points: Point[], padding = 100): VoronoiCell[] {
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const bbox: Point[] = [
    { x: Math.min(...xs) - padding, y: Math.min(...ys) - padding },
    { x: Math.max(...xs) + padding, y: Math.min(...ys) - padding },
    { x: Math.max(...xs) + padding, y: Math.max(...ys) + padding },
    { x: Math.min(...xs) - padding, y: Math.max(...ys) + padding },
  ];
  return points.map((site, i) => {
    let poly = [...bbox];
    for (let j = 0; j < points.length; j++) {
      if (i !== j) poly = clipByBisector(poly, site, points[j]);
    }
    return { site, polygon: poly };
  });
}

const COLORS = ["#a8d8ea", "#aa96da", "#fcbad3", "#ffffd2"];

export default function App() {
  const [pointsData] = useState<Point[]>([
    { x: 100, y: 100 }, { x: 200, y: 100 },
    { x: 200, y: 200 }, { x: 100, y: 200 },
    { x: 150, y: 175 }, { x: 300, y: 300 },
  ]);

  const cells = computeVoronoi(pointsData);

  return (
    <div>
      <svg width={400} height={400} style={{ border: "1px solid #ccc" }}>
        {cells.map((cell, i) => (
          <polygon
            key={i}
            points={cell.polygon.map(p => `${p.x},${p.y}`).join(" ")}
            fill={COLORS[i % COLORS.length]}
            stroke="#333"
            strokeWidth={1}
          />
        ))}
        {/* site dots */}
        {pointsData.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={4} fill="#333" />
        ))}
      </svg>
    </div>
  );
}
