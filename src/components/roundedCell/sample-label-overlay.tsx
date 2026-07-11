import { Transform } from "../../utils";

interface Bounds { minX: number; maxX: number; minY: number; maxY: number; }

export interface ExportLabelOverlayProps {
    transform: Transform;
    size: { w: number; h: number };
    sampleBounds: Record<string, Bounds>;
    clinicalEntries: { sid: string; patient: string; pcr: string }[];
}

// Fuzzy match: exact first, then find clinical SampleId that starts with sample_id minus last 2 chars (e.g. "A1")
function findClinical(sampleId: string, entries: { sid: string; patient: string; pcr: string }[]) {
    return entries.find(e => e.sid === sampleId)
        ?? entries.find(e => e.sid.startsWith(sampleId.slice(0, -2)));
}

export default function SampleLabelsOverlay({ transform, size, sampleBounds, clinicalEntries }: ExportLabelOverlayProps) {
    const { x: tx, y: ty, scale } = transform;
    // data → screen: screenX = dataX * scale + tx, screenY = -dataY * scale + ty
    const toScreen = (dx: number, dy: number) => ({ x: dx * scale + tx, y: -dy * scale + ty });

    return (
        <svg style={{ position: "absolute", inset: 0, pointerEvents: "none" }} width={size.w} height={size.h}>
            {Object.entries(sampleBounds).map(([sid, b]) => {
                const tl = toScreen(b.minX, b.maxY);
                const br = toScreen(b.maxX, b.minY);
                const w = br.x - tl.x, h = br.y - tl.y;
                const clinical = findClinical(sid, clinicalEntries);
                const isR = clinical?.pcr === "Responder";
                const badgeColor = clinical ? (isR ? "green" : "red") : "gray";
                const badgeText = clinical ? (isR ? "R" : "NR") : "?";
                return (
                    <g key={sid}>
                        <rect x={tl.x} y={tl.y} width={w} height={h} fill="none" stroke="#555" strokeWidth={1} strokeDasharray="6 3" />
                        <rect x={tl.x + 2} y={tl.y + 2} width={sid.length * 7 + 30} height={18} rx={3} fill="rgba(255,255,255,0.75)" />
                        <text x={tl.x + 6} y={tl.y + 14} fontSize={11} fill="#333">{sid}</text>
                        <rect x={tl.x + sid.length * 7 + 6} y={tl.y + 4} width={22} height={14} rx={3} fill={badgeColor} />
                        <text x={tl.x + sid.length * 7 + 17} y={tl.y + 14} fontSize={10} fill="white" textAnchor="middle">{badgeText}</text>
                    </g>
                );
            })}
        </svg>
    );
}
