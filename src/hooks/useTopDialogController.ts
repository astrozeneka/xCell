/**
 * useTopDialogController — Placeholder hook for the TitleBar search-menu.
 *
 * Architecture note
 * -----------------
 * This uses module-level singleton state so that any component can call the
 * hook without a context provider.  App.tsx (or any page-level component) can
 * call useTopDialogController() to push new items / lambdas; TitleBar reads the
 * same state and re-renders automatically via its subscriber.
 *
 * When the app grows, replace this module with a React context + provider and
 * keep the public API (TopDialogItem, useTopDialogController return shape)
 * unchanged so call-sites don't need updating.
 *
 * Usage (App.tsx example)
 * -----------------------
 *   const ctrl = useTopDialogController();
 *   useEffect(() => {
 *     ctrl.setTitle("My section");
 *     ctrl.setItems([
 *       { id: "load", label: "Load CSV", action: () => setShowDialog(true) },
 *     ]);
 *   }, []);
 */

import { useEffect, useReducer } from "react";

/* -------------------------------------------------------------------------- */
/*  Public types                                                               */
/* -------------------------------------------------------------------------- */

export interface TopDialogItem {
  id: string;
  /** Primary label shown in the list row */
  label: string;
  /** Optional secondary line */
  subtitle?: string;
  /** Called when the user clicks the item */
  action: () => void;
  disabled?: boolean;
}

export interface TopDialogController {
  loading: boolean;
  /** Section title displayed above the item list */
  title: string | undefined;
  items: TopDialogItem[];
  /* Setters — call these from the main app to populate the menu */
  setLoading: (v: boolean) => void;
  setTitle: (t: string | undefined) => void;
  setItems: (items: TopDialogItem[]) => void;
}

/* -------------------------------------------------------------------------- */
/*  Module-level singleton state                                               */
/* -------------------------------------------------------------------------- */

const DEFAULT_TITLE = "Lorem ipsum title";
const DEFAULT_ITEMS: TopDialogItem[] = [1, 2, 3, 4, 5].map(n => ({
  id: `item-${n}`,
  label: `Item ${n}`,
  subtitle: `Placeholder action ${n}`,
  action: () => console.log(`[TopDialog] Item ${n} clicked`),
}));

let _loading = false;
let _title: string | undefined = DEFAULT_TITLE;
let _items: TopDialogItem[] = DEFAULT_ITEMS;
let _subscribers: Array<() => void> = [];

function notify() {
  _subscribers.forEach(fn => fn());
}

/* -------------------------------------------------------------------------- */
/*  Hook                                                                       */
/* -------------------------------------------------------------------------- */

export function useTopDialogController(): TopDialogController {
  // Trigger a re-render whenever the module state changes.
  const [, rerender] = useReducer((x: number) => x + 1, 0);

  useEffect(() => {
    _subscribers.push(rerender);
    return () => {
      _subscribers = _subscribers.filter(s => s !== rerender);
    };
  }, []);

  return {
    loading: _loading,
    title: _title,
    items: _items,
    setLoading: (v) => { _loading = v; notify(); },
    setTitle:   (t) => { _title   = t; notify(); },
    setItems:   (is) => { _items  = is; notify(); },
  };
}
