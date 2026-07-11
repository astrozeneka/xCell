import { useRef, useState } from "react";
import { Transform } from "./utils";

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

// --- Delaunay triangulation (Bowyer-Watson, O(n log n) average) ---

function circumcircle(a: Point, b: Point, c: Point) {
  const dx = b.x - a.x, dy = b.y - a.y, ex = c.x - a.x, ey = c.y - a.y;
  const D = 2 * (dx * ey - dy * ex);
  if (Math.abs(D) < 1e-10) return { cx: 0, cy: 0, r2: Infinity };
  const bl = dx * dx + dy * dy, cl = ex * ex + ey * ey;
  const cx = (ey * bl - dy * cl) / D + a.x;
  const cy = (dx * cl - ex * bl) / D + a.y;
  return { cx, cy, r2: (cx - a.x) ** 2 + (cy - a.y) ** 2 };
}

function delaunay(pts: Point[]): [number, number, number][] {
  const N = pts.length;
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  const mcx = (Math.min(...xs) + Math.max(...xs)) / 2, mcy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const R = Math.max(Math.max(...xs) - mcx, Math.max(...ys) - mcy) * 4 + 100;
  const S: Point[] = [{ x: mcx, y: mcy + 2 * R }, { x: mcx - 2 * R, y: mcy - R }, { x: mcx + 2 * R, y: mcy - R }];
  const all = [...pts, ...S];
  type T = { a: number; b: number; c: number; cx: number; cy: number; r2: number };
  const mk = (a: number, b: number, c: number): T => ({ a, b, c, ...circumcircle(all[a], all[b], all[c]) });
  let tris: T[] = [mk(N, N + 1, N + 2)];
  for (let i = 0; i < N; i++) {
    const { x: px, y: py } = all[i];
    const bad: T[] = [], keep: T[] = [];
    for (const t of tris) ((px - t.cx) ** 2 + (py - t.cy) ** 2 <= t.r2 * (1 + 1e-10) ? bad : keep).push(t);
    const cnt = new Map<string, { a: number; b: number; n: number }>();
    for (const t of bad) for (const [a, b] of [[t.a, t.b], [t.b, t.c], [t.c, t.a]] as [number, number][]) {
      const key = a < b ? `${a}:${b}` : `${b}:${a}`;
      const v = cnt.get(key); if (v) v.n++; else cnt.set(key, { a, b, n: 1 });
    }
    for (const { a, b, n } of cnt.values()) if (n === 1) keep.push(mk(a, b, i));
    tris = keep;
  }
  return tris.filter(t => t.a < N && t.b < N && t.c < N).map(t => [t.a, t.b, t.c]);
}

// --- Public API ---

function computeVoronoi(points: Point[], maxCellRadius = 80): VoronoiCell[] {
  const nbrs = points.map(() => new Set<number>());
  if (points.length >= 3) {
    for (const [a, b, c] of delaunay(points)) {
      nbrs[a].add(b); nbrs[a].add(c);
      nbrs[b].add(a); nbrs[b].add(c);
      nbrs[c].add(a); nbrs[c].add(b);
    }
  } else {
    for (let i = 0; i < points.length; i++) for (let j = 0; j < points.length; j++) if (i !== j) nbrs[i].add(j);
  }
  const SEG = 8;
  return points.map((site, i) => {
    let poly: Point[] = Array.from({ length: SEG }, (_, k) => {
      const a = (2 * Math.PI * k) / SEG;
      return { x: site.x + maxCellRadius * Math.cos(a), y: site.y + maxCellRadius * Math.sin(a) };
    });
    for (const j of nbrs[i]) poly = clipByBisector(poly, site, points[j]);
    return { site, polygon: poly };
  });
}

const COLORS = ["#a8d8ea", "#aa96da", "#fcbad3", "#ffffd2"];

export default function App() {


  
  const lcRef = useRef<HTMLDivElement>(null);
  const [lcSize, setLcSize] = useState({ w: 0, h: 0 });
  const [lcTransform, setLcTransform] = useState<Transform>({ x: 0, y: 0, scale: 1 });
  const [lcLod, setLcLod] = useState(16);
  const lcCellRadius = 0.004;

  const [pointsData] = useState<Point[]>([
    { x: 100, y: 100 }, { x: 200, y: 100 },
    { x: 200, y: 200 }, { x: 100, y: 200 },
    { x: 150, y: 175 }, { x: 300, y: 300 },
  ]);

  const cells = computeVoronoi(pointsData);

  return (
    <>
      <div style={{ height: "100vh", width: "100vw", display: "flex", flexDirection: "column", position: "absolute", top: 0, left: 0 }}>
          <div ref={lcRef} style={{ height: "100%", width: "100%", position: "relative" }}>

      </div>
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
    </>
  );
}
