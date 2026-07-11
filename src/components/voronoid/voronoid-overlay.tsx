

import { RefObject } from 'react';
import { Transform } from '../../utils';

export interface VoronoidPoint { x: number; y: number; color: string }

export interface VoronoidOverlayProps {
    width: number;
    height: number;
    left: number;
    top: number;
    dataPoints: VoronoidPoint[];
    transformRef: RefObject<Transform>;
}

export default function VoronoidOverlay({ width, height, left, top, dataPoints, transformRef }: VoronoidOverlayProps) {
    const handleDraw = () => {
        const t = transformRef.current!;
        const captured = dataPoints.filter(p => {
            const sx = p.x * t.scale + t.x;
            const sy = -p.y * t.scale + t.y;
            return sx >= left && sx <= left + width && sy >= top && sy <= top + height;
        });
        console.log('voronoid capture', captured);
    };

    return (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <svg width={width} height={height} style={{ position: 'absolute', top, left }} />
            <button
                style={{ position: 'absolute', bottom: 16, right: 16, pointerEvents: 'auto' }}
                onClick={handleDraw}
            >
                Draw Voronoid
            </button>
        </div>
    );
}