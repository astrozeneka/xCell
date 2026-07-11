
import React, { RefObject, useEffect, useRef, useState } from 'react';

const MAX_CELL_RADIUS_UM = 30; // µm
import { Transform } from '../../utils';

interface Point { x: number; y: number }
interface VoronoiCell { site: Point; polygon: Point[] }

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

export interface VoronoidOverlayProps {
    width: number;
    height: number;
    left?: number;
    top?: number;
    data: Record<string, any>[];
    xAccessor: (d: Record<string, any>) => number;
    yAccessor: (d: Record<string, any>) => number;
    voronoidColorAccessor: (d: Record<string, any>) => string;
    transformRef: RefObject<Transform>;
}

const VoronoidOverlay = React.memo(function VoronoidOverlay({ width, height, left, top, data, xAccessor, yAccessor, voronoidColorAccessor, transformRef }: VoronoidOverlayProps) {
    console.log("rendering VoronoidOverlay");
    // debugging
    useEffect(() => {
    }); 
    const [cells, setCells] = useState<{ cell: VoronoiCell; color: string }[]>([]);
    const [visible, setVisible] = useState(true);
    const svgRef = useRef<SVGSVGElement>(null);

    // --- Scalebar (50µm, data unit is mm) ---
    const [scaleBarPx, setScaleBarPx] = useState<number | null>(null);
    const ScaleBar = ({ px }: { px: number }) => (
        <g transform={`translate(50, ${height - 60})`}>
            <rect x={0} y={0} width={px} height={25} fill="black" />
            <text x={px / 2} y={-16} textAnchor="middle" fontSize={50} fill="black" fontFamily="Arial">50µm</text>
        </g>
    );
    // --- End scalebar ---

    const svgStyle: React.CSSProperties = left !== undefined && top !== undefined
        ? { position: 'relative', top, left, width, height, border: '1px solid black', zIndex: -999 }
        : { position: 'relative', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width, height, border: '1px solid black' };

    const handleDraw = () => {
        const t = transformRef.current!;
        const rect = svgRef.current!.getBoundingClientRect();
        const captured = data.filter(d => {
            const sx = xAccessor(d) * t.scale + t.x;
            const sy = -yAccessor(d) * t.scale + t.y;
            return sx >= rect.left && sx <= rect.right && sy >= rect.top && sy <= rect.bottom;
        });
        console.log('voronoid capture', captured);
        const maxCellRadiusPx = (MAX_CELL_RADIUS_UM / 1000) * t.scale;
        const voronoiCells = computeVoronoi(captured.map(d => ({
            x: xAccessor(d) * t.scale + t.x - rect.left,
            y: -yAccessor(d) * t.scale + t.y - rect.top,
        })), maxCellRadiusPx);
        setCells(voronoiCells.map((cell, i) => ({ cell, color: voronoidColorAccessor(captured[i]) })));
        setScaleBarPx(0.05 * t.scale); // 50µm = 0.05mm
        setVisible(false);
    };

    const handleClose = () => {
        setCells([]);
        setScaleBarPx(null);
        setVisible(true);
    };

    return (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <svg ref={svgRef} style={svgStyle}>
                {cells.map(({ cell, color }, i) => (
                    <polygon
                        key={i}
                        points={cell.polygon.map((p: Point) => `${p.x},${p.y}`).join(' ')}
                        fill={color}
                        stroke="#333"
                        strokeWidth={1}
                        opacity={1}
                    />
                ))}
                {scaleBarPx !== null && <ScaleBar px={scaleBarPx} />}
            </svg>
            {visible
                ? <button style={{ position: 'absolute', bottom: 16, right: 16, pointerEvents: 'auto' }} onClick={handleDraw}>Draw Voronoid</button>
                : <button style={{ position: 'absolute', bottom: 16, right: 16, pointerEvents: 'auto' }} onClick={handleClose}>Close</button>
            }
        </div>
    );
});
export default VoronoidOverlay;
