// TitleBar.tsx
//
// macOS overlay title bar with a search-triggered dropdown menu.
//
// Layout:
//   [drag-left 80px] [search pill + menu] [drag-right flex]
//
// The left 80px drag region clears the native macOS traffic-light buttons.
// Only the search area is interactive; both side regions are draggable.
//
// Menu state is managed by useTopDialogController (module-level singleton).
// App.tsx (or any ancestor) can call the same hook to push items / lambdas.

import { useEffect, useRef, useState } from "react";
import "./TitleBar.css";
import { useTopDialogController } from "../hooks/useTopDialogController";

export default function TitleBar() {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { loading, title, items } = useTopDialogController();

  // Close when the user clicks outside the search container
  useEffect(() => {
    if (!isOpen) return;
    const handle = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handle = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  }, [isOpen]);

  return (
    <div data-tauri-drag-region className="xcell-titlebar">
      {/* Left drag region — clears macOS traffic lights */}
      <div data-tauri-drag-region className="xcell-titlebar__drag-left" />

      {/* Placeholder reserved for the xcell site title */}
      <div data-tauri-drag-region className="xcell-titlebar__title-placeholder" style={{ opacity: 0}}>
        <span style={{ display: "inline-block", width: "3.5pt"}}> </span>xCell
      </div>

      {/* Search pill + dropdown — not a drag region */}
      <div ref={containerRef} className="xcell-titlebar__center">
        {/* Search pill */}
        <div
          className={`xcell-titlebar__searchbar${isOpen ? " xcell-titlebar__searchbar--open" : ""}`}
          onClick={() => { setIsOpen(true); inputRef.current?.focus(); }}
        >
          {/* Magnifier */}
          <svg className="xcell-titlebar__search-icon" viewBox="0 0 16 16" fill="none">
            <circle cx="6.5" cy="6.5" r="4" stroke="currentColor" strokeWidth="1.5" />
            <line
              x1="9.8" y1="9.8" x2="13.2" y2="13.2"
              stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
            />
          </svg>

          {/* Text input */}
          <input
            ref={inputRef}
            type="text"
            className="xcell-titlebar__search-input"
            placeholder="Search or jump to…"
            onFocus={() => setIsOpen(true)}
          />

          {/* Chevron — indicates menu toggle */}
          <svg
            className={`xcell-titlebar__chevron${isOpen ? " xcell-titlebar__chevron--open" : ""}`}
            viewBox="0 0 10 6"
            fill="none"
          >
            <path
              d="M1 1l4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Dropdown menu */}
        {isOpen && (
          <div className="xcell-titlebar__menu">
            {loading ? (
              <div className="xcell-titlebar__menu-loading">
                <div className="xcell-titlebar__spinner" />
                <span>Loading…</span>
              </div>
            ) : (
              <>
                {title && (
                  <div className="xcell-titlebar__menu-title">{title}</div>
                )}
                <div className="xcell-titlebar__menu-list">
                  {items.map(item => (
                    <button
                      key={item.id}
                      className="xcell-titlebar__menu-item"
                      disabled={item.disabled}
                      onClick={() => { item.action(); setIsOpen(false); inputRef.current!.value = item.label; }}
                    >
                      {item.label}
                      {item.subtitle && (
                        <span className="xcell-titlebar__menu-item-subtitle">
                          {item.subtitle}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Right drag region */}
      <div data-tauri-drag-region className="xcell-titlebar__drag-right" />
    </div>
  );
}
