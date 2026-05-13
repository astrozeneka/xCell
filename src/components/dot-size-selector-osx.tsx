import { Minus, Plus } from "lucide-react";
import "./dot-size-selector-osx.css";

export default function DotSizeSelectorOsx({
  dotSize,
  onDotSizeChange,
}: {
  dotSize: number;
  onDotSizeChange: (s: number) => void;
}) {
  return (
    <div className="xcell-dot-selector" role="group" aria-label="Dot size">

      <span className="xcell-dot-selector__label">dot</span>

      <div className="xcell-dot-selector__separator" role="separator" />

      <button
        className="xcell-dot-selector__btn"
        onClick={() => onDotSizeChange(Math.max(1, dotSize - 1))}
        aria-label="Decrease dot size"
        title="Decrease dot size"
        disabled={dotSize <= 1}
      >
        <Minus size={13} strokeWidth={1.6} aria-hidden="true" />
      </button>

      <span className="xcell-dot-selector__value" aria-live="polite" aria-label={`Dot size ${dotSize}`}>
        {dotSize}
      </span>

      <button
        className="xcell-dot-selector__btn"
        onClick={() => onDotSizeChange(dotSize + 1)}
        aria-label="Increase dot size"
        title="Increase dot size"
      >
        <Plus size={13} strokeWidth={1.6} aria-hidden="true" />
      </button>

    </div>
  );
}
