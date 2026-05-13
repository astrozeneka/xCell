// With titleBarStyle "Overlay", macOS keeps its native traffic lights and rounded corners.
// This component provides the drag region and any custom content in that bar area.
// Left padding must clear the native traffic lights (~80px on macOS).

export default function TitleBar() {
  return (
    <div
      data-tauri-drag-region
      style={{
        height: 34,
        minHeight: 34,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        paddingLeft: 80, // clear native macOS traffic lights
        userSelect: "none",
        background: "rgb(22, 22, 22)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      <span
        data-tauri-drag-region
        style={{
          color: "rgba(255,255,255,0.45)",
          fontSize: 13,
          fontWeight: 500,
          letterSpacing: "0.02em",
        }}
      >
        xCell
      </span>
    </div>
  );
}
