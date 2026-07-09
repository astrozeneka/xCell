"use client";
import { useState, useEffect, useRef } from "react";
import "./csv-upload-dialog-v2-1.css";

export interface CellDataV2_1 {
    id: string;
    x: number;
    y: number;
    umap_1: number;
    umap_2: number;
    umap_3?: number;
    cluster: string;
    clusterIdx: number;
    SampleId: string;
}

export interface Extensible_CellDataV2_1 extends CellDataV2_1 {
    [key: string]: any; // Allow additional properties with any key and value type
}

interface Props {
    onLoad: (data: CellDataV2_1[]) => void;
}

// ---------------------------------------------------------------------------
// Icons — SF Symbols-inspired stroke style (1.5px, round caps & joins)
// ---------------------------------------------------------------------------

const IconSpreadsheet = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round" width="100%" height="100%">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <line x1="3" y1="9" x2="21" y2="9" />
        <line x1="3" y1="15" x2="21" y2="15" />
        <line x1="9" y1="9" x2="9" y2="21" />
        <line x1="15" y1="9" x2="15" y2="21" />
    </svg>
);

const IconUpload = () => (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round" width="100%" height="100%">
        <path d="M8 10.5V3.5" />
        <path d="M5.5 6L8 3.5 10.5 6" />
        <path d="M3 10.5v2a.5.5 0 00.5.5h9a.5.5 0 00.5-.5v-2" />
    </svg>
);

const IconTable = () => (
    <svg viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.3"
        strokeLinecap="round" strokeLinejoin="round" width="100%" height="100%">
        <rect x="1" y="1" width="11" height="11" rx="1.5" />
        <line x1="1" y1="4.5" x2="12" y2="4.5" />
        <line x1="4.5" y1="4.5" x2="4.5" y2="12" />
    </svg>
);

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function CsvUploadDialogV2_1({ onLoad }: Props) {
    const [headers, setHeaders] = useState<string[]>([]);
    const [rawLines, setRawLines] = useState<string[]>([]);
    const [xCol, setXCol] = useState("");
    const [yCol, setYCol] = useState("");
    const [umap1Col, setUmap1Col] = useState("");
    const [umap2Col, setUmap2Col] = useState("");
    const [umap3Col, setUmap3Col] = useState("");
    const [clusterCol, setClusterCol] = useState("");
    const [sampleIdCol, setSampleIdCol] = useState("");
    const [idCol, setIdCol] = useState("");
    const [fileName, setFileName] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Detect OS color scheme and keep in sync with system changes
    const [theme, setTheme] = useState<"theme--light" | "theme--dark">(() =>
        window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "theme--dark"
            : "theme--light"
    );

    useEffect(() => {
        const mq = window.matchMedia("(prefers-color-scheme: dark)");
        const handler = (e: MediaQueryListEvent) =>
            setTheme(e.matches ? "theme--dark" : "theme--light");
        mq.addEventListener("change", handler);
        return () => mq.removeEventListener("change", handler);
    }, []);

    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setFileName(file.name);
        const text = await file.text();
        const lines = text.split(/\r?\n/);
        const dataLines = lines.slice(1).filter(Boolean);
        setRawLines(dataLines);
        setHeaders(lines[0].split(","));
        setXCol(""); setYCol(""); setUmap1Col(""); setUmap2Col(""); setUmap3Col("");
        setClusterCol(""); setSampleIdCol(""); setIdCol("");
    };

    const canLoad = headers.length > 0 && xCol && yCol && umap1Col && umap2Col && umap3Col;

    const handleLoad = () => {
        const xIdx = headers.indexOf(xCol);
        const yIdx = headers.indexOf(yCol);
        const u1Idx = headers.indexOf(umap1Col);
        const u2Idx = headers.indexOf(umap2Col);
        const u3Idx = headers.indexOf(umap3Col);
        const cIdx = clusterCol ? headers.indexOf(clusterCol) : -1;
        const sIdx = sampleIdCol ? headers.indexOf(sampleIdCol) : -1;
        const idIdx = idCol ? headers.indexOf(idCol) : -1;

        const clusterNames = cIdx >= 0
            ? [...new Set(rawLines.map(l => l.split(",")[cIdx]))].sort()
            : ["default"];
        const clusterMap = new Map(clusterNames.map((name, i) => [name, i]));

        const parsed = rawLines.map((line, i) => {
            const cols = line.split(",");
            const cluster = cIdx >= 0 ? cols[cIdx] : "default";
            return {
                id: idIdx >= 0 ? cols[idIdx] : String(i),
                x: +cols[xIdx],
                y: +cols[yIdx],
                umap_1: +cols[u1Idx],
                umap_2: +cols[u2Idx],
                umap_3: u3Idx >= 0 ? +cols[u3Idx] : undefined,
                cluster,
                clusterIdx: clusterMap.get(cluster)!,
                SampleId: sIdx >= 0 ? cols[sIdx] : "default",
            };
        });
        onLoad(parsed);
    };

    const colSelect = (value: string, onChange: (v: string) => void, label: string) => (
        <div className="xcell-csv-dialog__field">
            <label className="xcell-csv-dialog__label">{label}</label>
            <div className="xcell-csv-dialog__select-wrapper">
                <select
                    className="xcell-csv-dialog__select"
                    value={value}
                    onChange={e => onChange(e.target.value)}
                >
                    <option value="">— select —</option>
                    {headers.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
            </div>
        </div>
    );

    return (
        // Root element carries the OS theme class — all CSS vars are scoped here
        <div className={`xcell-csv-dialog-root ${theme}`}>
            <div className="xcell-csv-dialog__panel">

                {/* Header */}
                <div className="xcell-csv-dialog__header">
                    <div className="xcell-csv-dialog__header-icon">
                        <IconSpreadsheet />
                    </div>
                    <div className="xcell-csv-dialog__header-text">
                        <h2 className="xcell-csv-dialog__title">Cell Annotator</h2>
                        <p className="xcell-csv-dialog__subtitle">
                            Upload a CSV file to begin annotating your spatial data.
                        </p>
                    </div>
                </div>

                {/* Content */}
                <div className="xcell-csv-dialog__content">

                    {/* File picker */}
                    <div className="xcell-csv-dialog__field">
                        <label className="xcell-csv-dialog__label">CSV File</label>
                        <div
                            className="xcell-csv-dialog__file-zone"
                            onClick={() => fileInputRef.current?.click()}
                            role="button"
                            tabIndex={0}
                            onKeyDown={e => (e.key === "Enter" || e.key === " ") && fileInputRef.current?.click()}
                        >
                            <span className="xcell-csv-dialog__file-icon">
                                <IconUpload />
                            </span>
                            <span className={`xcell-csv-dialog__file-hint${fileName ? " xcell-csv-dialog__file-hint--has-file" : ""}`}>
                                {fileName || "Choose a CSV file…"}
                            </span>
                            {!fileName && (
                                <span className="xcell-csv-dialog__file-badge">Browse</span>
                            )}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".csv"
                                onChange={handleFile}
                                style={{ display: "none" }}
                                tabIndex={-1}
                            />
                        </div>
                    </div>

                    {/* Column mapping — shown once a file is loaded */}
                    {headers.length > 0 && (
                        <div className="xcell-csv-dialog__section">
                            <div className="xcell-csv-dialog__section-header">
                                <span className="xcell-csv-dialog__section-icon">
                                    <IconTable />
                                </span>
                                <span className="xcell-csv-dialog__section-label">
                                    Column Mapping
                                </span>
                            </div>
                            <div className="xcell-csv-dialog__column-grid">
                                {colSelect(xCol, setXCol, "Left Viewer X")}
                                {colSelect(yCol, setYCol, "Left Viewer Y")}
                                {colSelect(umap1Col, setUmap1Col, "Right Viewer X (e.g. PCA 1)")}
                                {colSelect(umap2Col, setUmap2Col, "Right Viewer Y (e.g. PCA 2)")}
                                {colSelect(umap3Col, setUmap3Col, "Right Viewer Z (e.g. PCA 3)")}
                                {colSelect(clusterCol, setClusterCol, "Cluster (optional)")}
                                {colSelect(sampleIdCol, setSampleIdCol, "Sample ID (optional)")}
                                {colSelect(idCol, setIdCol, "ID Column (optional)")}
                            </div>
                        </div>
                    )}

                </div>

                {/* Footer */}
                <div className="xcell-csv-dialog__footer">
                    <button
                        className="xcell-csv-dialog__btn-load"
                        onClick={handleLoad}
                        disabled={!canLoad}
                    >
                        Load
                    </button>
                </div>

            </div>
        </div>
    );
}
