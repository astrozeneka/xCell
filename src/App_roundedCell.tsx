
// a customizableColorEncoder will be created later
import { useEffect, useRef, useState } from 'react';
import { colorEncoder } from './App';
import { CellDataV2_1 } from './components/csv-upload-dialog-v2-1';
import RoundedScatterCanvas from './components/roundedCell/rounded-scatter-canvas';
import { Transform } from './utils';

export default function App() {

    const lcRef = useRef<HTMLDivElement>(null);
    const [lcSize, setLcSize] = useState({ w: 0, h: 0 });
    const [lcTransform, setLcTransform] = useState<Transform>({ x: 0, y: 0, scale: 1 });
    const [lcLod, setLcLod] = useState(8);

    const [pointsData, setPointsData] = useState<CellDataV2_1[]>([]);
    const [pointsDataSubset, setPointsDataSubset] = useState<CellDataV2_1[]>([]);
    // Sizing etc. will be added later


    // Debuging code (remove later), seeding cells
    useEffect(() => {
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


    return (
        <div style={{ height: "100vh", width: "100vw", display: "flex", flexDirection: "column", position: "absolute", top: 0, left: 0 }}>
            <div ref={lcRef} style={{ height: "100%", width: "100%" }}>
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
                ></RoundedScatterCanvas>
            </div>
        </div>
    );
}