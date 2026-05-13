import { Clipboard, ClipboardCheck, Minus, Plus, RotateCcw, Hand } from "lucide-react";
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
        {synced
          ? <ClipboardCheck size={14} strokeWidth={1.6} aria-hidden="true" />
          : <Clipboard size={14} strokeWidth={1.6} aria-hidden="true" />}
      </button>

      <div className="xcell-canvas-toolbar__separator" role="separator" />

      {/* ── Zoom out ────────────────────────────────────────────────── */}
      <button
        className="xcell-canvas-toolbar__btn"
        onClick={onZoomOut}
        aria-label="Zoom out"
        title="Zoom out"
      >
        <Minus size={14} strokeWidth={1.6} aria-hidden="true" />
      </button>

      {/* ── Zoom reset ──────────────────────────────────────────────── */}
      <button
        className="xcell-canvas-toolbar__btn"
        onClick={onResetZoom}
        aria-label="Reset zoom"
        title="Reset zoom"
      >
        <RotateCcw size={14} strokeWidth={1.6} aria-hidden="true" />
      </button>

      {/* ── Zoom in ─────────────────────────────────────────────────── */}
      <button
        className="xcell-canvas-toolbar__btn"
        onClick={onZoomIn}
        aria-label="Zoom in"
        title="Zoom in"
      >
        <Plus size={14} strokeWidth={1.6} aria-hidden="true" />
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
        <Hand size={14} strokeWidth={1.6} aria-hidden="true" />
      </button>

    </div>
  );
}
