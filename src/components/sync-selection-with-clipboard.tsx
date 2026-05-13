import "./sync-selection-with-clipboard.css";

export interface SyncSelectionWithClipboardProps {
  /** Whether syncing is currently active. */
  synced?: boolean;
  /** Called when the user toggles the switch. */
  onToggle?: () => void;
}

export default function SyncSelectionWithClippboardWidget({
  synced = false,
  onToggle,
}: SyncSelectionWithClipboardProps) {
  return (
    <div className="xcell-sync-clipboard">

      <button
        role="switch"
        aria-checked={synced}
        aria-label="Sync selection with clipboard"
        className={`xcell-sync-clipboard__toggle${synced ? " xcell-sync-clipboard__toggle--on" : ""}`}
        onClick={onToggle}
      >
        <span className="xcell-sync-clipboard__thumb" />
      </button>

      <span className="xcell-sync-clipboard__label">
        Clipboard Sync
      </span>

    </div>
  );
}
