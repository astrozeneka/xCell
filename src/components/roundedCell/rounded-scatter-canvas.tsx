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

const glslType = (size: number) => size === 1 ? "float" : `vec${size}`;

function buildVertShader(enc: ColorEncoder<any>): string {
    const attrs   = enc.attributes.map(a => `attribute ${glslType(a.size)} ${a.name};`).join("");
    const varys   = enc.attributes.map(a => `varying ${glslType(a.size)} v${a.name.slice(1)};`).join("");
    const assigns = enc.attributes.map(a => `v${a.name.slice(1)}=${a.name};`).join("");
    return `attribute vec2 a_pos;attribute float a_lod;${attrs}${varys}uniform float u_scale;uniform vec2 u_offset;uniform vec2 u_size;void main(){float sx=a_pos.x*u_scale+u_offset.x;float sy=-a_pos.y*u_scale+u_offset.y;gl_Position=vec4(2.0*sx/u_size.x-1.0,1.0-2.0*sy/u_size.y,0.0,1.0);${assigns}}`;
}

function buildFragShader(enc: ColorEncoder<any>): string {
    const varys   = enc.attributes.map(a => `varying ${glslType(a.size)} v${a.name.slice(1)};`).join("");
    const aliases = enc.attributes.map(a => `${glslType(a.size)} ${a.name}=v${a.name.slice(1)};`).join("");
    return `precision mediump float;${varys}vec3 hue2rgb(float h){vec4 k=vec4(1.0,2.0/3.0,1.0/3.0,3.0);vec3 p=abs(fract(vec3(h)+k.xyz)*6.0-k.www);return clamp(p-k.xxx,0.0,1.0);}vec4 _color(){${aliases}float a_polygon=1.0;${enc.colorGlsl}}void main(){gl_FragColor=_color();}`;
}

type GlState = {
    gl: WebGLRenderingContext;
    prog: WebGLProgram;
    dynBuf: WebGLBuffer;
    scaleLoc: WebGLUniformLocation;
    offsetLoc: WebGLUniformLocation;
    sizeLoc: WebGLUniformLocation;
    floatsPerVertex: number;
    colorAttrs: { loc: number; size: number; byteOffset: number }[];
};

export default function RoundedScatterCanvas<T>({
    data, xAccessor, yAccessor, colorEncoder, transform, setTransform, size, lod, cellRadius,
}: RoundedScatterCanvasProps<T>) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const fittedDataRef = useRef<T[] | null>(null);
    const glRef = useRef<GlState | null>(null);

    // Setup: compile shaders
    useEffect(() => {
        const gl = canvasRef.current!.getContext("webgl")!;
        gl.clearColor(1, 1, 1, 1);

        const prog = gl.createProgram()!;
        gl.attachShader(prog, compileShader(gl, gl.VERTEX_SHADER,   buildVertShader(colorEncoder)));
        gl.attachShader(prog, compileShader(gl, gl.FRAGMENT_SHADER, buildFragShader(colorEncoder)));
        gl.linkProgram(prog);

        const colorSize = colorEncoder.attributes.reduce((s, a) => s + a.size, 0);
        const fpv = 3 + colorSize; // [x, y, nv, ...colorAttrs]

        const colorAttrs: GlState["colorAttrs"] = [];
        let byteOff = 3 * 4;
        for (const attr of colorEncoder.attributes) {
            colorAttrs.push({ loc: gl.getAttribLocation(prog, attr.name), size: attr.size, byteOffset: byteOff });
            byteOff += attr.size * 4;
        }

        glRef.current = {
            gl, prog, dynBuf: gl.createBuffer()!,
            scaleLoc:  gl.getUniformLocation(prog, "u_scale")!,
            offsetLoc: gl.getUniformLocation(prog, "u_offset")!,
            sizeLoc:   gl.getUniformLocation(prog, "u_size")!,
            floatsPerVertex: fpv,
            colorAttrs,
        };
    }, [colorEncoder]);

    // Draw: cull to viewport, build + upload visible vertices, draw
    useEffect(() => {
        const s = glRef.current;
        if (!s || size.w === 0 || size.h === 0) return;
        if (setTransform && fittedDataRef.current !== data) {
            fittedDataRef.current = data;
            setTransform(fitTransform(data, xAccessor, yAccessor, size.w, size.h));
            return;
        }

        // Frustum cull in data space (vertex shader: sx = cx*scale+tx, sy = -cy*scale+ty)
        const { x: tx, y: ty, scale } = transform;
        const margin = cellRadius;
        const xMin = (0       - tx) / scale - margin, xMax = (size.w - tx) / scale + margin;
        const yMin = (ty - size.h) / scale - margin,  yMax = ty / scale + margin;

        const nv = lod;
        const r = cellRadius * Math.sqrt(2 * Math.PI / (nv * Math.sin(2 * Math.PI / nv)));
        const fpv = s.floatsPerVertex;
        const verts: number[] = [];
        for (const d of data) {
            const cx = xAccessor(d), cy = yAccessor(d);
            if (cx + r < xMin || cx - r > xMax || cy + r < yMin || cy - r > yMax) continue;
            const color: number[] = [];
            for (const attr of colorEncoder.attributes) {
                const v = attr.feed(d);
                if (typeof v === "number") color.push(v); else color.push(...(v as number[]));
            }
            for (let i = 0; i < nv; i++) {
                const a1 = (i / nv) * Math.PI * 2, a2 = ((i + 1) / nv) * Math.PI * 2;
                verts.push(cx, cy, nv, ...color,
                           cx + r * Math.cos(a1), cy + r * Math.sin(a1), nv, ...color,
                           cx + r * Math.cos(a2), cy + r * Math.sin(a2), nv, ...color);
            }
        }

        const { gl, prog, dynBuf } = s;
        const canvas = canvasRef.current!;
        if (canvas.width !== size.w || canvas.height !== size.h) {
            canvas.width = size.w; canvas.height = size.h;
            gl.viewport(0, 0, size.w, size.h);
        }

        gl.useProgram(prog);
        gl.uniform1f(s.scaleLoc, scale);
        gl.uniform2f(s.offsetLoc, tx, ty);
        gl.uniform2f(s.sizeLoc, size.w, size.h);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.DYNAMIC_DRAW);

        const stride = fpv * 4;
        const posLoc = gl.getAttribLocation(prog, "a_pos");
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, stride, 0);
        const lodLoc = gl.getAttribLocation(prog, "a_lod");
        gl.enableVertexAttribArray(lodLoc);
        gl.vertexAttribPointer(lodLoc, 1, gl.FLOAT, false, stride, 2 * 4);
        for (const { loc, size: sz, byteOffset } of s.colorAttrs) {
            gl.enableVertexAttribArray(loc);
            gl.vertexAttribPointer(loc, sz, gl.FLOAT, false, stride, byteOffset);
        }

        gl.drawArrays(gl.TRIANGLES, 0, verts.length / fpv);
    }, [data, xAccessor, yAccessor, colorEncoder, size, lod, transform, cellRadius]);

    return <canvas ref={canvasRef} width={size.w} height={size.h} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
}
