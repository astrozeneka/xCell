import "./canvas-toolbar.css";

export interface CanvasToolbarProps {
  /** Clipboard sync toggle */
  synced?: boolean;
  onSyncToggle?: () => void;
  /** Zoom controls */
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  /** Pan mode toggle */
  panActive?: boolean;
  onPanToggle?: () => void;
}

export default function CanvasToolbar({
  synced = false,
  onSyncToggle,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  panActive = false,
  onPanToggle,
}: CanvasToolbarProps) {
  return (
    <div className="xcell-canvas-toolbar" role="toolbar" aria-label="Canvas controls">

      {/* ── Clipboard sync ─────────────────────────────────────────── */}
      <button
        role="switch"
        aria-checked={synced}
        aria-label={synced ? "Clipboard sync on" : "Clipboard sync off"}
        title="Clipboard sync"
        className={`xcell-canvas-toolbar__btn${synced ? " xcell-canvas-toolbar__btn--pressed" : ""}`}
        onClick={onSyncToggle}
      >
        {/* Clipboard icon */}
        <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <rect x="3.5" y="3" width="7" height="9" rx="1.2"
            stroke="currentColor" strokeWidth="1.25" />
          <path d="M5 3V2.5A0.5 0.5 0 0 1 5.5 2h3a0.5 0.5 0 0 1 0.5 0.5V3"
            stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
          <line x1="5.5" y1="6"  x2="8.5" y2="6"  stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
          <line x1="5.5" y1="8"  x2="8.5" y2="8"  stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
          <line x1="5.5" y1="10" x2="7.2" y2="10" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      </button>

      <div className="xcell-canvas-toolbar__separator" role="separator" />

      {/* ── Zoom out ────────────────────────────────────────────────── */}
      <button
        className="xcell-canvas-toolbar__btn"
        onClick={onZoomOut}
        aria-label="Zoom out"
        title="Zoom out"
      >
        <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <line x1="3.5" y1="7" x2="10.5" y2="7"
            stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>

      {/* ── Zoom reset ──────────────────────────────────────────────── */}
      <button
        className="xcell-canvas-toolbar__btn"
        onClick={onResetZoom}
        aria-label="Reset zoom"
        title="Reset zoom"
      >
        <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M7 2.5C4.52 2.5 2.5 4.52 2.5 7S4.52 11.5 7 11.5 11.5 9.48 11.5 7"
            stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
          <path d="M9.5 2.5H12V5"
            stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* ── Zoom in ─────────────────────────────────────────────────── */}
      <button
        className="xcell-canvas-toolbar__btn"
        onClick={onZoomIn}
        aria-label="Zoom in"
        title="Zoom in"
      >
        <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <line x1="3.5" y1="7" x2="10.5" y2="7"
            stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="7" y1="3.5" x2="7" y2="10.5"
            stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>

      <div className="xcell-canvas-toolbar__separator" role="separator" />

      {/* ── Pan mode ────────────────────────────────────────────────── */}
      <button
        role="switch"
        aria-checked={panActive}
        aria-label={panActive ? "Pan mode on" : "Pan mode off"}
        title="Pan"
        className={`xcell-canvas-toolbar__btn${panActive ? " xcell-canvas-toolbar__btn--pressed" : ""}`}
        onClick={onPanToggle}
      >
        {/* Hand / grab icon */}
        <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path
            d="M7 2.5V7m0-4.5c0-.55.45-1 1-1s1 .45 1 1V7m-2-4.5C7 1.95 6.55 1.5 6 1.5S5 1.95 5 2.5V7
               M9 4c0-.55.45-1 1-1s1 .45 1 1v3c0 2.21-1.79 4-4 4H5.5A3.5 3.5 0 0 1 2 10.5v-2
               c0-.55.45-1 1-1s1 .45 1 1"
            stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"
          />
        </svg>
      </button>

    </div>
  );
}
