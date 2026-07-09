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
    circleVertices: number;
}
export default function RoundedScatterCanvas<T>({
    data,
    xAccessor,
    yAccessor,
    colorEncoder,
    transform,
    setTransform,
    size,
    circleVertices,
}: RoundedScatterCanvasProps<T>) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const readyCalledRef = useRef(false);
    const glRef = useRef<{ gl: WebGLRenderingContext; prog: WebGLProgram; buf: WebGLBuffer; count: number } | null>(null);

    // Prepare the buffer data
    useEffect(() => {
        console.log(data);
        const radius = 0.5;
        readyCalledRef.current = false;

        const gl = canvasRef.current!.getContext("webgl")!;
        gl.viewport(0, 0, size.w, size.h);
        gl.clearColor(0, 0, 0, 1);

        const prog = gl.createProgram()!;
        gl.attachShader(prog, compileShader(gl, gl.VERTEX_SHADER,   `attribute vec2 a_pos; void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`));
        gl.attachShader(prog, compileShader(gl, gl.FRAGMENT_SHADER, `precision mediump float; void main() { gl_FragColor = vec4(1.0, 0.5, 0.0, 1.0); }`));
        gl.linkProgram(prog);

        const xs = data.map(xAccessor), ys = data.map(yAccessor);
        const [xMin, xMax] = [Math.min(...xs), Math.max(...xs)];
        const [yMin, yMax] = [Math.min(...ys), Math.max(...ys)];
        const nx = (v: number) => xMin === xMax ? 0 : ((v - xMin) / (xMax - xMin)) * 1.6 - 0.8;
        const ny = (v: number) => yMin === yMax ? 0 : ((v - yMin) / (yMax - yMin)) * 1.6 - 0.8;

        const verts: number[] = [];
        for (const d of data) {
            const cx = nx(xAccessor(d)), cy = ny(yAccessor(d));
            for (let i = 0; i < circleVertices; i++) {
                const a1 = (i / circleVertices) * Math.PI * 2;
                const a2 = ((i + 1) / circleVertices) * Math.PI * 2;
                verts.push(cx, cy, cx + radius * Math.cos(a1), cy + radius * Math.sin(a1), cx + radius * Math.cos(a2), cy + radius * Math.sin(a2));
            }
        }

        const buf = gl.createBuffer()!;
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
        glRef.current = { gl, prog, buf, count: verts.length / 2 };
    }, [data, xAccessor, yAccessor, size, circleVertices]);

    // Draw circles
    useEffect(() => {
        const s = glRef.current;
        if (!s) return;
        s.gl.clear(s.gl.COLOR_BUFFER_BIT);
        s.gl.useProgram(s.prog);
        s.gl.bindBuffer(s.gl.ARRAY_BUFFER, s.buf);
        const loc = s.gl.getAttribLocation(s.prog, "a_pos");
        s.gl.enableVertexAttribArray(loc);
        s.gl.vertexAttribPointer(loc, 2, s.gl.FLOAT, false, 0, 0);
        s.gl.drawArrays(s.gl.TRIANGLES, 0, s.count);
    }, [data, xAccessor, yAccessor, size, circleVertices]);

    // Prepare the color encoder to configure the fragment shader (to do later - need a mvp first)
    useEffect(() => {
    }, [colorEncoder]);

    // Adaptive number of edges
    useEffect(() => {
        
    })

    
    return <canvas ref={canvasRef} width={size.w} height={size.h} />

}
