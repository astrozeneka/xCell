
export interface Transform { x: number; y: number; scale: number; invertX?: boolean; invertY?: boolean; }

export interface ColorEncoder<T> {
    attributes: {
        name: string;          // must follow "a_*" convention
        size: 1 | 2 | 3 | 4;
        feed: (d: T) => number | number[];
    }[];
    uniforms: {
        name: string;
        type: "float" | "vec2" | "vec3" | "vec4";
        value: number | number[];
    }[];
    // Body of the color function. Must contain `return vec4(...)`.
    // May reference any declared attribute by its a_* name or any uniform.
    colorGlsl: string;
}