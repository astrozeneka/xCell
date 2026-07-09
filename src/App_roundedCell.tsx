
// a customizableColorEncoder will be created later
import { useEffect, useRef, useState } from 'react';
import { colorEncoder } from './App';
import { Extensible_CellDataV2_1 as CellDataV2_1 } from './components/csv-upload-dialog-v2-1';
import RoundedScatterCanvas from './components/roundedCell/rounded-scatter-canvas';
import { OverlyingCanvasV2 } from './components/overlying-canvas-v2';
import { Transform } from './utils';
import ColorAttributeSelector from './components/roundedCell/color-attribute-selector';

export default function App() {

    const lcRef = useRef<HTMLDivElement>(null);
    const [lcSize, setLcSize] = useState({ w: 0, h: 0 });
    const [lcTransform, setLcTransform] = useState<Transform>({ x: 0, y: 0, scale: 1 });
    const [lcLod, setLcLod] = useState(16);
    const lcCellRadius = 0.01;

    const [pointsData, setPointsData] = useState<CellDataV2_1[]>([]);
    const [lcSubset, setLcSubset] = useState<string | null>(null);
    const [pointsDataSubset, setPointsDataSubset] = useState<CellDataV2_1[]>([]);
    // Sizing etc. will be added later

    const setColorEncoder = (enc: typeof colorEncoder) => {
    }


    const handleLoad = (data: CellDataV2_1[]) => {
        console.log("Data", data);
        setPointsData(data);
        const patients = Array.from(new Set(data.map(d => d.SampleId)));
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
        if (lcSubset) setPointsDataSubset(pointsData.filter(d => d.SampleId === lcSubset));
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
        fetch("/cosmx-staining-cluster-head.csv")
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
        const DOWNSCALING = 0.1 // FOR DEBUGGING
        const drawnPx = lcCellRadius * lcTransform.scale * DOWNSCALING;
        let lod = 4;
        while (lod < Math.PI * 2 * drawnPx && lod < 16) lod <<= 1;
        setLcLod(lod);
        console.log(lod)
    }, [lcTransform.scale]);

    return (
        <div style={{ height: "100vh", width: "100vw", display: "flex", flexDirection: "column", position: "absolute", top: 0, left: 0 }}>
            <div ref={lcRef} style={{ height: "100%", width: "100%", position: "relative" }}>
                {/* Temporarily set width to 100%, in practice it should use a dynamic resizer like in professional app */}
                <RoundedScatterCanvas
                    data={pointsDataSubset}
                    xAccessor={d => d.x}
                    yAccessor={d => d.y}
                    colorEncoder={colorEncoder}
                    size={lcSize}
                    transform={lcTransform}
                    setTransform={setLcTransform}
                    lod={lcLod}
                    cellRadius={lcCellRadius}
                ></RoundedScatterCanvas>
                <OverlyingCanvasV2
                    size={lcSize}
                    mode="pan"
                    transform={lcTransform}
                    onTransform={setLcTransform}
                    onBrush={() => { }}
                />
                {/* Use the polygon mask
                <ToggleAttributeSelector></ToggleAttributeSelector>
                */}
                <ColorAttributeSelector
                    data={pointsData}
                    colorAttributeSelector={d => d.cluster}
                    colorEncoder={colorEncoder}
                    setColorEncoder={setColorEncoder}
                ></ColorAttributeSelector>
            </div>
        </div>
    );
}