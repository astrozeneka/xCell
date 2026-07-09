import { useEffect, useRef } from "react";
import { ColorEncoder, Transform } from "../../utils";
import { compileShader } from "../../gl-utils";
import { buildFragShader, buildVertShader } from "../scatter-canvas";


export interface RoundedScatterCanvasProps<T> {
    data: T[];
    xAccessor: (d: T) => number;
    yAccessor: (d: T) => number;
    colorEncoder: ColorEncoder<T>;
    transform: Transform;
    setTransform?: (t: Transform) => void;
    circleEdges: number;
}
export default function RoundedScatterCanvas<T>({
    data,
    xAccessor,
    yAccessor,
    colorEncoder,
    transform,
    setTransform,
    circleEdges,
}: RoundedScatterCanvasProps<T>) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const readyCalledRef = useRef(false);


    // Prepare the buffer data
    useEffect(() => {
        const radius = 0.5;

        readyCalledRef.current = false;
        const gl = canvasRef.current!.getContext("webgl")!;
        gl.clearColor(0, 0, 0, 1);

        const prog = gl.createProgram()!;
        gl.attachShader(prog, compileShader(gl, gl.VERTEX_SHADER,   buildVertShader(colorEncoder)));
        gl.attachShader(prog, compileShader(gl, gl.FRAGMENT_SHADER, buildFragShader(colorEncoder)));
        gl.linkProgram(prog);
        gl.useProgram(prog);

    }, [data, xAccessor, yAccessor, circleEdges]);

    // Prepare the color encoder to configure the fragment shader (to do later - need a mvp first)
    useEffect(() => {
    }, [colorEncoder]);

    return (
        <>
            <canvas ref={canvasRef}></canvas>
        </>
    );
}
