import { useEffect, useMemo } from "react";

interface ColorAttributeSelectorProps<T> {
    data: T[];
    colorAttributeSelector: (d: T) => string;
    palette: Record<string, string>;
    setPalette: (p: Record<string, string>) => void;
}

// JS equivalent of the hue2rgb GLSL used elsewhere
function hueToHex(h: number): string {
    const p = (off: number) => Math.min(1, Math.max(0, Math.abs(((h + off) % 1 + 1) % 1 * 6 - 3) - 1));
    const toHex = (v: number) => Math.round(v * 255).toString(16).padStart(2, "0");
    return `#${toHex(p(0))}${toHex(p(2 / 3))}${toHex(p(1 / 3))}`;
}

export default function ColorAttributeSelector<T>({ data, colorAttributeSelector, palette, setPalette }: ColorAttributeSelectorProps<T>) {
    const uniqueValues = useMemo(() => {
        const seen = new Set<string>();
        for (const d of data) seen.add(colorAttributeSelector(d));
        return Array.from(seen).sort();
    }, [data, colorAttributeSelector]);

    useEffect(() => {
        if (uniqueValues.length === 0) return;
        const next = { ...palette };
        uniqueValues.forEach((v, i) => { if (!next[v]) next[v] = hueToHex(i / uniqueValues.length); });
        setPalette(next);
    }, [uniqueValues]);

    return (
        <div className="thin-scrollbar" style={{
            position: "absolute", top: 8, right: 8, zIndex: 20,
            background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)",
            padding: "6px 8px", display: "flex", flexDirection: "column", gap: 2,
            maxHeight: "80%", overflowY: "auto", fontSize: 11, fontFamily: "monospace",
        }}>
            {/* Placeholder: future dynamic field selector goes here */}
            <div style={{ color: "#94a3b8", paddingBottom: 4, marginBottom: 2, borderBottom: "1px solid rgba(255,255,255,0.15)" }}>cluster</div>
            {uniqueValues.map(name => (
                <div key={name} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 16, height: 16, flexShrink: 0, background: palette[name] ?? "#888" }} />
                    <span style={{ color: "#e2e8f0" }}>{name}</span>
                </div>
            ))}
        </div>
    );
}
