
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

export function hexToRgb(hex: string): [number, number, number] {
    const n = parseInt(hex.replace("#", ""), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}

// ColorEncoder backed by a value→hex-color record.
// Colors are embedded in the vertex buffer (RGB floats per point), so no texture or uniform array is needed.
export class CustomRecordColorEncoder<T> implements ColorEncoder<T> {
    attributes: ColorEncoder<T>["attributes"];
    uniforms: ColorEncoder<T>["uniforms"] = [];
    colorGlsl = "return vec4(a_color, 1.0);";

    constructor(
        public selector: (d: T) => string,
        public palette: Record<string, string>,   // value → "#rrggbb"
        public isVisibleSelector: ((d: T) => boolean) | null = null,
        fallback = "#888888",
    ) {
        this.attributes = [{
            name: "a_color",
            size: 3,
            feed: (d: T) => hexToRgb(!isVisibleSelector || isVisibleSelector(d) ? (palette[selector(d)] ?? fallback) : fallback),
        }];
    }
}