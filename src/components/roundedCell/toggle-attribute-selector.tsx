import { useCallback, useMemo } from "react";

interface ToggleAttributeSelectorProps<T> {
    data: T[];
    nicheSelector: (d: T) => string;
    hiddenNiches: Set<string>;
    setHiddenNiches: (s: Set<string>) => void;
}

export default function ToggleAttributeSelector<T>({ data, nicheSelector, hiddenNiches, setHiddenNiches }: ToggleAttributeSelectorProps<T>) {
    const uniqueNiches = useMemo(() => {
        const seen = new Set<string>();
        for (const d of data) seen.add(nicheSelector(d));
        return Array.from(seen).sort();
    }, [data, nicheSelector]);

    const toggle = useCallback((niche: string) => {
        const next = new Set(hiddenNiches);
        if (next.has(niche)) next.delete(niche); else next.add(niche);
        setHiddenNiches(next);
    }, [hiddenNiches, setHiddenNiches]);

    return (
        <div className="thin-scrollbar" style={{
            position: "absolute", top: 8, left: 8, zIndex: 20,
            background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)",
            padding: "6px 8px", display: "flex", flexDirection: "column", gap: 2,
            maxHeight: "80%", overflowY: "auto", fontSize: 11, fontFamily: "monospace",
        }}>
            <div style={{ color: "#94a3b8", paddingBottom: 4, marginBottom: 2, borderBottom: "1px solid rgba(255,255,255,0.15)" }}>niche</div>
            {uniqueNiches.map(name => {
                const hidden = hiddenNiches.has(name);
                return (
                    <div key={name} onClick={() => toggle(name)} style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", opacity: hidden ? 0.4 : 1 }}>
                        <div style={{ width: 16, height: 16, flexShrink: 0, background: hidden ? "#888" : "#e2e8f0" }} />
                        <span style={{ color: "#e2e8f0" }}>{name}</span>
                    </div>
                );
            })}
        </div>
    );
}
