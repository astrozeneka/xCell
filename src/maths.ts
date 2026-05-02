
// --- mat4 helpers (column-major, WebGL convention) ---
export function mat4mul(a: Float32Array, b: Float32Array): Float32Array {
    const out = new Float32Array(16);
    for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++)
            for (let k = 0; k < 4; k++)
                out[i + j * 4] += a[i + k * 4] * b[k + j * 4];
    return out;
}

export function rotateY(t: number): Float32Array {
    const c = Math.cos(t), s = Math.sin(t);
    return new Float32Array([c, 0, -s, 0,  0, 1, 0, 0,  s, 0, c, 0,  0, 0, 0, 1]);
}

export function rotateX(t: number): Float32Array {
    const c = Math.cos(t), s = Math.sin(t);
    return new Float32Array([1, 0, 0, 0,  0, c, s, 0,  0, -s, c, 0,  0, 0, 0, 1]);
}

export function perspectiveMat(fov: number, aspect: number, near: number, far: number): Float32Array {
    const f = 1 / Math.tan(fov / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
        f / aspect, 0, 0,                    0,
        0,          f, 0,                    0,
        0,          0, (far + near) * nf,   -1,
        0,          0, 2 * far * near * nf,  0,
    ]);
}

// Camera at (0, 0, cameraZ) looking at origin along -Z
export function viewMat(cameraZ: number): Float32Array {
    return new Float32Array([1, 0, 0, 0,  0, 1, 0, 0,  0, 0, 1, 0,  0, 0, -cameraZ, 1]);
}
