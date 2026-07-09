import { useEffect, useRef } from "react";
import { ColorEncoder, Transform } from "../../utils";
import { compileShader } from "../../gl-utils";


export interface RoundedScatterCanvasProps<T> {
    data: T[];
    xAccessor: (d: T) => number;
    yAccessor: (d: T) => number;
    colorEncoder: ColorEncoder<T>;
    transform: Transform;
    setTransform?: (t: Transform) => void;
    size: { w: number; h: number };
    lod: number;
}
export default function RoundedScatterCanvas<T>({
    data,
    xAccessor,
    yAccessor,
    colorEncoder,
    transform,
    setTransform,
    size,
    lod,
}: RoundedScatterCanvasProps<T>) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const readyCalledRef = useRef(false);
    const glRef = useRef<{ gl: WebGLRenderingContext; prog: WebGLProgram; lods: { buf: WebGLBuffer; count: number }[] } | null>(null);

    // Prepare the buffer data
    useEffect(() => {
        console.log(data);
        const radius = 0.5;
        readyCalledRef.current = false;

        const gl = canvasRef.current!.getContext("webgl")!;
        gl.viewport(0, 0, size.w, size.h);
        gl.clearColor(0, 0, 0, 1);

        const prog = gl.createProgram()!;
        gl.attachShader(prog, compileShader(gl, gl.VERTEX_SHADER,   `attribute vec2 a_pos; attribute float a_lod; void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`));
        gl.attachShader(prog, compileShader(gl, gl.FRAGMENT_SHADER, `precision mediump float; void main() { gl_FragColor = vec4(1.0, 0.5, 0.0, 1.0); }`));
        gl.linkProgram(prog);

        const xs = data.map(xAccessor), ys = data.map(yAccessor);
        const [xMin, xMax] = [Math.min(...xs), Math.max(...xs)];
        const [yMin, yMax] = [Math.min(...ys), Math.max(...ys)];
        const nx = (v: number) => xMin === xMax ? 0 : ((v - xMin) / (xMax - xMin)) * 1.6 - 0.8;
        const ny = (v: number) => yMin === yMax ? 0 : ((v - yMin) / (yMax - yMin)) * 1.6 - 0.8;

        // LOD configuration: 4, 8, 16, … up to lod (4 * 2^i)
        const lodVertCounts: number[] = [];
        for (let i = 0; (4 << i) <= lod; i++) lodVertCounts.push(4 << i);

        const lods = lodVertCounts.map(nv => {
            const verts: number[] = [];
            for (const d of data) {
                const cx = nx(xAccessor(d)), cy = ny(yAccessor(d));
                for (let i = 0; i < nv; i++) {
                    const a1 = (i / nv) * Math.PI * 2, a2 = ((i + 1) / nv) * Math.PI * 2;
                    // interleaved: [x, y, nv] per vertex
                    verts.push(cx, cy, nv,  cx + radius * Math.cos(a1), cy + radius * Math.sin(a1), nv,  cx + radius * Math.cos(a2), cy + radius * Math.sin(a2), nv);
                }
            }
            const buf = gl.createBuffer()!;
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
            return { buf, count: verts.length / 3 };
        });

        glRef.current = { gl, prog, lods };
    }, [data, xAccessor, yAccessor, size, lod]);

    // Draw circles
    useEffect(() => {
        const s = glRef.current;
        if (!s) return;
        const { buf, count } = s.lods[Math.log2(lod / 4)];
        const stride = 3 * 4; // [x, y, nv] × 4 bytes
        s.gl.clear(s.gl.COLOR_BUFFER_BIT);
        s.gl.useProgram(s.prog);
        s.gl.bindBuffer(s.gl.ARRAY_BUFFER, buf);
        const posLoc = s.gl.getAttribLocation(s.prog, "a_pos");
        s.gl.enableVertexAttribArray(posLoc);
        s.gl.vertexAttribPointer(posLoc, 2, s.gl.FLOAT, false, stride, 0);
        const nvLoc = s.gl.getAttribLocation(s.prog, "a_lod");
        s.gl.enableVertexAttribArray(nvLoc);
        s.gl.vertexAttribPointer(nvLoc, 1, s.gl.FLOAT, false, stride, 2 * 4);
        s.gl.drawArrays(s.gl.TRIANGLES, 0, count);
    }, [data, xAccessor, yAccessor, size, lod]);

    // Prepare the color encoder to configure the fragment shader (to do later - need a mvp first)
    useEffect(() => {
    }, [colorEncoder]);

    // Adaptive number of edges
    useEffect(() => {
        
    })

    
    return <canvas ref={canvasRef} width={size.w} height={size.h} />

}
