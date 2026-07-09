
// a customizableColorEncoder will be created later
import { useEffect, useRef, useState } from 'react';
import { colorEncoder } from './App';
import { CellDataV2_1 } from './components/csv-upload-dialog-v2-1';
import RoundedScatterCanvas from './components/roundedCell/rounded-scatter-canvas';
import { Transform } from './utils';

export default function App() {

    const lcRef = useRef<HTMLDivElement>(null);
    const [lcTransform, setLcTransform] = useState<Transform>({ x: 0, y: 0, scale: 1 });

    const [pointsData, setPointsData] = useState<CellDataV2_1[]>([]);
    const [pointsDataSubset, setPointsDataSubset] = useState<CellDataV2_1[]>([]);
    // Sizing etc. will be added later


    // Debuging code (remove later), seeding cells
    useEffect(() => {
        setPointsData([{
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
        }]);
        setPointsDataSubset(pointsData.slice(0, 2)); // copy
    }, []);

    return (
        <div>
            <RoundedScatterCanvas
                data={pointsDataSubset}
                xAccessor={d => d.x}
                yAccessor={d => d.y}
                colorEncoder={colorEncoder}
                transform={lcTransform}
                setTransform={setLcTransform}
                circleEdges={4}
            ></RoundedScatterCanvas>
        </div>
    )
}