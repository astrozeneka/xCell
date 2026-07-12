
import { useCallback, useEffect, useRef, useState } from 'react';
import RoundedScatterCanvas from './components/roundedCell/rounded-scatter-canvas';
import { OverlyingCanvasV2 } from './components/overlying-canvas-v2';
import { ColorEncoder, CustomRecordColorEncoder, Transform } from './utils';
import ColorAttributeSelector from './components/roundedCell/color-attribute-selector';
import ToggleAttributeSelector from './components/roundedCell/toggle-attribute-selector';
import SampleLabelsOverlay from './components/roundedCell/sample-label-overlay';
import VoronoidOverlay from './components/voronoid/voronoid-overlay';

export default function App() {

    const lcRef = useRef<HTMLDivElement>(null);
    const [lcSize, setLcSize] = useState({ w: 0, h: 0 });
    const [lcTransform, setLcTransform] = useState<Transform>({ x: 0, y: 0, scale: 1 });
    const lcTransformRef = useRef<Transform>(lcTransform);
    lcTransformRef.current = lcTransform;
    const [lcLod, setLcLod] = useState(16);
    // const lcCellRadius = 0.004;
    const lcCellRadius = 0.008;

    const [pointsData, setPointsData] = useState<Record<string, any>[]>([]);
    const [lcSubset, setLcSubset] = useState<string | null>(null);
    const [selectionMask, setSelectionMask] = useState<Float32Array | null>(null);

    const [pointsDataSubset, setPointsDataSubset] = useState<Record<string, any>[]>([]);
    // Sizing etc. will be added later

    const [sampleBounds, setSampleBounds] = useState<Record<string, { minX: number; maxX: number; minY: number; maxY: number }>>({});
    const [clinicalEntries, setClinicalEntries] = useState<{ sid: string; patient: string; pcr: string }[]>([]);
    useEffect(() => {
        fetch("/Clinical_data.csv").then(r => r.text()).then(text => {
            const lines = text.split(/[\r\n]+/).filter(Boolean);
            const h = lines[0].split(",");
            const [si, pi, ci] = ["SampleId", "Patients", "pCR"].map(n => h.indexOf(n));
            setClinicalEntries(lines.slice(1).filter(l => l.split(",")[si]).map(l => { const c = l.split(","); return { sid: c[si], patient: c[pi], pcr: c[ci] }; }));
        });
    }, []);
    const [lcColorEncoder, setLcColorEncoder] = useState<ColorEncoder<Record<string, any>> | null>(null);
    const [palette, setPalette] = useState<Record<string, string>>({});
    const [hiddenNiches, setHiddenNiches] = useState<Set<string>>(new Set());

    const xAccessor = useCallback((d: Record<string, any>) => d.x_slide_mm as number, []);
    const yAccessor = useCallback((d: Record<string, any>) => d.y_slide_mm as number, []);
    const colorAttributeSelector = useCallback((d: Record<string, any>) => d.cell_type as string, []);
    const nicheSelector = useCallback((d: Record<string, any>) => d.cn as string, []);
    const CN_COLORS: Record<string, string> = {
        'B.Plasma enriched': '#1565C0',
        'CD4T enriched': '#9467bd',
        'CD8T enriched': '#6A3D9A',
        'Other.T.cells enriched': '#C3A6E0',
        'Myeloid enriched': '#F4D03F',
        'Mast enriched': '#ffbb78',
        'Fibroblast enriched': '#2ca02c',
        'Endothelial enriched': '#FF6F00',
        'Enteric.Glial enriched': '#17A2B8',
        'Others enriched': '#9E9E9E',
        'Epithelial (core)': '#B71C1C00',
        'Epithelial (mixed)': '#E5737300',

        // For the compartment
        'Tumor': '#ff000000',
        'Stroma': '#ffff0000',
    };
    const voronoidColorAccessor = useCallback((d: Record<string, any>) => CN_COLORS[d['compartment']] ?? '#dddddd', []);

    useEffect(() => {
        fetch("/cell_type_colors.csv").then(r => r.text()).then(text => {
            const p: Record<string, string> = {};
            text.trim().split(/\r?\n/).slice(1).forEach(l => { const [k, v] = l.split(","); p[k] = v; });
            setPalette(p);
        });
    }, []);

    useEffect(() => {
        if (Object.keys(palette).length === 0) return;
        setLcColorEncoder(new CustomRecordColorEncoder(colorAttributeSelector, palette, (d) => !hiddenNiches.has(nicheSelector(d))));
    }, [palette, hiddenNiches]);

    const handleLoad = (data: Record<string, any>[]) => {
        console.log("Data", data);
        setPointsData(data);
        const bounds: Record<string, { minX: number; maxX: number; minY: number; maxY: number }> = {};
        data.forEach(d => {
            const sid = d.sample_id as string;
            const x = d.x_slide_mm as number, y = d.y_slide_mm as number;
            if (!bounds[sid]) bounds[sid] = { minX: x, maxX: x, minY: y, maxY: y };
            else { bounds[sid].minX = Math.min(bounds[sid].minX, x); bounds[sid].maxX = Math.max(bounds[sid].maxX, x); bounds[sid].minY = Math.min(bounds[sid].minY, y); bounds[sid].maxY = Math.max(bounds[sid].maxY, y); }
        });
        setSampleBounds(bounds);
        //const patients = Array.from(new Set(data.map(d => d.sample_id)));
        const patients = Array.from(new Set(data.map(d => 'all')));
        // setGroupList(patients); // the patient selection need to be redesigned
        setTimeout(() => {
            setLcSubset(patients[0]);

            // Update the menu // This menu needs to be entirely redesigned
            /*utdc.setTitle("Select");
            utdc.setItems(patients.map(p => ({
                id: p,
                label: p,
                action: () => setLcSubset(p),
            })));*/
        }, 1000);
    };

    useEffect(() => {
        if (lcSubset) setPointsDataSubset(pointsData.filter(d => 'all' === lcSubset));
    }, [lcSubset, pointsData]);

    // Debuging code (remove later), seeding cells
    /*useEffect(() => {
        const seed = [{
            id: 'cell_1',
            x: 0,
            y: 0,
            umap_1: 0,
            umap_2: 0,
            umap_3: 0,
            cluster: '1',
            clusterIdx: 0,
            SampleId: '1',
        }, {
            id: 'cell_2',
            x: 1,
            y: 1,
            umap_1: 1,
            umap_2: 1,
            umap_3: 1,
            cluster: '2',
            clusterIdx: 1,
            SampleId: '2',
        }];
        setPointsData(seed);
        setPointsDataSubset(seed.slice(0, 2));
    }, []);*/
    useEffect(() => {
        /*fetch("/cosmx-staining-cluster-head.csv")
            .then(r => r.text())
            .then(text => {
                const lines = text.split(/\r?\n/);
                const headers = lines[0].split(",").map(h => h.replace(/"/g, ""));
                const [xIdx, yIdx, u1Idx, u2Idx, u3Idx, cIdx, sIdx, idIdx] = ["x", "y", "MeanPanCK", "MeanCD68", "MeanCD45", "PanCK_cluster", "sample_id", "cell_id"].map(n => headers.indexOf(n));
                const clusterMap = new Map<string, number>();
                const clusterOrder: string[] = [];
                const data = lines.slice(1).filter(Boolean).map((line, i) => {
                    const cols = line.split(",").map(c => c.replace(/"/g, ""));
                    const cluster = cols[cIdx];
                    if (!clusterMap.has(cluster)) { clusterMap.set(cluster, clusterOrder.length); clusterOrder.push(cluster); }
                    return { id: idIdx >= 0 ? cols[idIdx] : String(i), x: +cols[xIdx], y: +cols[yIdx], umap_1: +cols[u1Idx], umap_2: +cols[u2Idx], umap_3: +cols[u3Idx], cluster, clusterIdx: clusterMap.get(cluster)!, SampleId: cols[sIdx] };
                });
                handleLoad(data);
            });*/
        fetch("/nhoods_with_motifs_prepared.csv")
            .then(r => r.text())
            .then(text => {
                const lines = text.split(/\r?\n/);
                const headers = lines[0].split(",").map(h => h.replace(/"/g, ""));
                /* [
                    "cell_id",
                    "B.Plasma",
                    "CD4T",
                    "CD8T",
                    "Endothelial",
                    "Enteric.Glial",
                    "Epithelial",
                    "Fibroblast",
                    "Mast",
                    "Myeloid",
                    "Other.T.cells",
                    "Others",
                    "cell_type",
                    "sample_id",
                    "motif",
                    "cn",
                    "x_slide_mm",
                    "y_slide_mm"
                ] */
                const data = lines.slice(1).filter(Boolean).map(line => {
                    const cols = line.split(",").map(c => c.replace(/"/g, ""));
                    const row: Record<string, any> = {};
                    headers.forEach((h, i) => { row[h] = cols[i] !== '' && !isNaN(Number(cols[i])) ? Number(cols[i]) : cols[i]; });
                    return row;
                });
                handleLoad(data);
                console.log("Headers", headers);
            });

    }, []);



    useEffect(() => {
        const el = lcRef.current!;
        const ro = new ResizeObserver(() => {
            console.log(el.clientHeight)
            setLcSize({ w: el.clientWidth, h: el.clientHeight });
        });
        ro.observe(el);

        /*const rEl = rcRef.current!;
        const rRo = new ResizeObserver(() => setRcSize({ w: rEl.clientWidth, h: rEl.clientHeight }));
        rRo.observe(rEl);*/
        return () => {
            // ro.disconnect();
            // rRo.disconnect();
        };
    }, []);

    useEffect(() => {
        const DOWNSCALING = 0.8 // FOR DEBUGGING AND/OR PERFORMANCE
        const drawnPx = lcCellRadius * lcTransform.scale * DOWNSCALING;
        let lod = 4;
        while (lod < Math.PI * 2 * drawnPx && lod < 16) lod <<= 1;
        setLcLod(lod);
    }, [lcTransform.scale]);

    return (
        <div style={{ height: "100vh", width: "100vw", display: "flex", flexDirection: "column", position: "absolute", top: 0, left: 0 }}>
            <div ref={lcRef} style={{ height: "100%", width: "100%", position: "relative" }}>
                {/* Temporarily set width to 100%, in practice it should use a dynamic resizer like in professional app */}
                {lcColorEncoder && <RoundedScatterCanvas
                    data={pointsDataSubset}
                    xAccessor={xAccessor}
                    yAccessor={yAccessor}
                    colorEncoder={lcColorEncoder}
                    size={lcSize}
                    transform={lcTransform}
                    setTransform={setLcTransform}
                    lod={lcLod}
                    cellRadius={lcCellRadius}
                />}
                <SampleLabelsOverlay sampleBounds={sampleBounds} transform={lcTransform} size={lcSize} clinicalEntries={clinicalEntries} />
                <OverlyingCanvasV2
                    size={lcSize}
                    mode="pan"
                    transform={lcTransform}
                    onTransform={setLcTransform}
                    onBrush={() => { }}
                />
                <ColorAttributeSelector
                    data={pointsData}
                    colorAttributeSelector={colorAttributeSelector}
                    palette={palette}
                    setPalette={setPalette}
                />
                <ToggleAttributeSelector
                    data={pointsData}
                    nicheSelector={nicheSelector}
                    hiddenNiches={hiddenNiches}
                    setHiddenNiches={setHiddenNiches}
                />
                <VoronoidOverlay
                    width={800}
                    height={500}
                    data={pointsDataSubset}
                    xAccessor={xAccessor}
                    yAccessor={yAccessor}
                    voronoidColorAccessor={voronoidColorAccessor}
                    transformRef={lcTransformRef}
                />
            </div>
        </div>
    );
}