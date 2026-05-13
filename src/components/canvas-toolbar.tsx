import { useRef, useState } from "react";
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
  /** Customization variable */
  clipboardButtonDisplayed?: boolean;
  panButtonDisplayed?: boolean;
  /** Click handlers */
  onClickboardButtonClicked?: () => Promise<void> | void;
}

export default function CanvasToolbar({
  synced = false,
  onSyncToggle: _onSyncToggle,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  panActive = false,
  onPanToggle,
  clipboardButtonDisplayed = true,
  panButtonDisplayed = true,
  onClickboardButtonClicked,
}: CanvasToolbarProps) {
  const [toast, setToast] = useState<{ visible: boolean; message: string; error: boolean }>({
    visible: false,
    message: "",
    error: false,
  });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleClipboardClick = async () => {
    if (timerRef.current) clearTimeout(timerRef.current);

    try {
      await onClickboardButtonClicked?.();
      setToast({ visible: true, message: "Copied to clipboard", error: false });
    } catch (err) {
      const isPermission = err instanceof Error && err.name === "NotAllowedError";
      setToast({
        visible: true,
        message: isPermission ? "Permission denied" : "Copy failed",
        error: true,
      });
    }

    timerRef.current = setTimeout(() => {
      setToast(t => ({ ...t, visible: false }));
    }, 2000);
  };

  return (
    <div className="xcell-canvas-toolbar-wrapper">

      {/* ── Clipboard toast ─────────────────────────────────────────── */}
      {clipboardButtonDisplayed && (
        <div
          className={`xcell-canvas-toolbar__toast${toast.visible ? " xcell-canvas-toolbar__toast--visible" : ""}${toast.error ? " xcell-canvas-toolbar__toast--error" : ""}`}
          role="status"
          aria-live="polite"
        >
          {toast.message}
        </div>
      )}

      <div className="xcell-canvas-toolbar" role="toolbar" aria-label="Canvas controls">

        {/* ── Clipboard ───────────────────────────────────────────────── */}
        {clipboardButtonDisplayed && <>
          <button
            aria-label="Copy selection to clipboard"
            title="Copy selection to clipboard"
            className={`xcell-canvas-toolbar__btn${synced ? " xcell-canvas-toolbar__btn--pressed" : ""}`}
            onClick={handleClipboardClick}
          >
            {synced
              ? <ClipboardCheck size={14} strokeWidth={1.6} aria-hidden="true" />
              : <Clipboard size={14} strokeWidth={1.6} aria-hidden="true" />}
          </button>

          <div className="xcell-canvas-toolbar__separator" role="separator" />
          </>
        }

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

        {panButtonDisplayed && <>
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
        </>}

      </div>
    </div>
  );
}
