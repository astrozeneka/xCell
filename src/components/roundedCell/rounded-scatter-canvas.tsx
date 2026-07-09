import { useEffect, useRef } from "react";
import { ColorEncoder, Transform } from "../../utils";
import { compileShader } from "../../gl-utils";
import { fitTransform } from "../scatter-canvas";


export interface RoundedScatterCanvasProps<T> {
    data: T[];
    xAccessor: (d: T) => number;
    yAccessor: (d: T) => number;
    colorEncoder: ColorEncoder<T>;
    transform: Transform;
    setTransform?: (t: Transform) => void;
    size: { w: number; h: number };
    lod: number;
    cellRadius: number;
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
    cellRadius,
}: RoundedScatterCanvasProps<T>) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const readyCalledRef = useRef(false);
    const fittedDataRef = useRef<T[] | null>(null);
    const glRef = useRef<{ gl: WebGLRenderingContext; prog: WebGLProgram; lods: { buf: WebGLBuffer; count: number }[]; scaleLoc: WebGLUniformLocation; offsetLoc: WebGLUniformLocation; sizeLoc: WebGLUniformLocation } | null>(null);

    // Prepare the buffer data
    useEffect(() => {
        console.log(data);
        readyCalledRef.current = false;

        const gl = canvasRef.current!.getContext("webgl")!;
        gl.viewport(0, 0, size.w, size.h);
        gl.clearColor(0, 0, 0, 1);

        const prog = gl.createProgram()!;
        gl.attachShader(prog, compileShader(gl, gl.VERTEX_SHADER,   `attribute vec2 a_pos; attribute float a_lod; uniform float u_scale; uniform vec2 u_offset; uniform vec2 u_size; void main() { float sx=a_pos.x*u_scale+u_offset.x; float sy=-a_pos.y*u_scale+u_offset.y; gl_Position=vec4(2.0*sx/u_size.x-1.0,1.0-2.0*sy/u_size.y,0.0,1.0); }`));
        gl.attachShader(prog, compileShader(gl, gl.FRAGMENT_SHADER, `precision mediump float; void main() { gl_FragColor = vec4(1.0, 0.5, 0.0, 1.0); }`));
        gl.linkProgram(prog);

        const radius = cellRadius;

        // LOD configuration: 4, 8, 16, … up to lod (4 * 2^i)
        const lodVertCounts: number[] = [];
        for (let i = 0; (4 << i) <= lod; i++) lodVertCounts.push(4 << i);

        const lods = lodVertCounts.map(nv => {
            const verts: number[] = [];
            const r = radius * Math.sqrt(2 * Math.PI / (nv * Math.sin(2 * Math.PI / nv)));
            for (const d of data) {
                const cx = xAccessor(d), cy = yAccessor(d);
                for (let i = 0; i < nv; i++) {
                    const a1 = (i / nv) * Math.PI * 2, a2 = ((i + 1) / nv) * Math.PI * 2;
                    // interleaved: [x, y, nv] per vertex
                    verts.push(cx, cy, nv,  cx + r * Math.cos(a1), cy + r * Math.sin(a1), nv,  cx + r * Math.cos(a2), cy + r * Math.sin(a2), nv);
                }
            }
            const buf = gl.createBuffer()!;
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
            return { buf, count: verts.length / 3 };
        });

        const scaleLoc = gl.getUniformLocation(prog, "u_scale")!;
        const offsetLoc = gl.getUniformLocation(prog, "u_offset")!;
        const sizeLoc = gl.getUniformLocation(prog, "u_size")!;
        glRef.current = { gl, prog, lods, scaleLoc, offsetLoc, sizeLoc };
    }, [data, xAccessor, yAccessor, size, lod, cellRadius]);

    // Draw circles
    useEffect(() => {
        const s = glRef.current;
        if (!s || size.w === 0 || size.h === 0) return;
        if (setTransform && fittedDataRef.current !== data) {
            fittedDataRef.current = data;
            setTransform(fitTransform(data, xAccessor, yAccessor, size.w, size.h));
            return;
        }
        const { buf, count } = s.lods[Math.log2(lod / 4)];
        const stride = 3 * 4; // [x, y, nv] × 4 bytes
        s.gl.useProgram(s.prog);
        s.gl.uniform1f(s.scaleLoc, transform.scale);
        s.gl.uniform2f(s.offsetLoc, transform.x, transform.y);
        s.gl.uniform2f(s.sizeLoc, size.w, size.h);
        s.gl.clear(s.gl.COLOR_BUFFER_BIT);
        s.gl.bindBuffer(s.gl.ARRAY_BUFFER, buf);
        const posLoc = s.gl.getAttribLocation(s.prog, "a_pos");
        s.gl.enableVertexAttribArray(posLoc);
        s.gl.vertexAttribPointer(posLoc, 2, s.gl.FLOAT, false, stride, 0);
        const nvLoc = s.gl.getAttribLocation(s.prog, "a_lod");
        s.gl.enableVertexAttribArray(nvLoc);
        s.gl.vertexAttribPointer(nvLoc, 1, s.gl.FLOAT, false, stride, 2 * 4);
        s.gl.drawArrays(s.gl.TRIANGLES, 0, count);
    }, [data, xAccessor, yAccessor, size, lod, transform]);

    // Prepare the color encoder to configure the fragment shader (to do later - need a mvp first)
    useEffect(() => {
    }, [colorEncoder]);

    // Adaptive number of edges
    useEffect(() => {
        
    })

    
    return <canvas ref={canvasRef} width={size.w} height={size.h} />

}
