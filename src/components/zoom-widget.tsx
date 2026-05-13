import "./zoom-widget.css";

export interface ZoomWidgetProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
}

export default function ZoomWidget({ onZoomIn, onZoomOut, onResetZoom }: ZoomWidgetProps) {
  return (
    <div className="xcell-zoom-widget">

      {/* Zoom out — minus */}
      <button
        className="xcell-zoom-widget__btn"
        onClick={onZoomOut}
        aria-label="Zoom out"
        title="Zoom out"
      >
        <svg viewBox="0 0 13 13" fill="none" aria-hidden="true">
          <line
            x1="3" y1="6.5" x2="10" y2="6.5"
            stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"
          />
        </svg>
      </button>

      <div className="xcell-zoom-widget__separator" role="separator" />

      {/* Reset zoom — circular-arrow */}
      <button
        className="xcell-zoom-widget__btn"
        onClick={onResetZoom}
        aria-label="Reset zoom"
        title="Reset zoom"
      >
        <svg viewBox="0 0 13 13" fill="none" aria-hidden="true">
          <path
            d="M6.5 2C4.01 2 2 4.01 2 6.5S4.01 11 6.5 11 11 8.99 11 6.5"
            stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"
          />
          <path
            d="M9 2h2.5v2.5"
            stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"
          />
        </svg>
      </button>

      <div className="xcell-zoom-widget__separator" role="separator" />

      {/* Zoom in — plus */}
      <button
        className="xcell-zoom-widget__btn"
        onClick={onZoomIn}
        aria-label="Zoom in"
        title="Zoom in"
      >
        <svg viewBox="0 0 13 13" fill="none" aria-hidden="true">
          <line
            x1="3" y1="6.5" x2="10" y2="6.5"
            stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"
          />
          <line
            x1="6.5" y1="3" x2="6.5" y2="10"
            stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"
          />
        </svg>
      </button>

    </div>
  );
}
