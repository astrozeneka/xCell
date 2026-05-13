# xCell

A macOS desktop application for interactive visualization and annotation of multidimensional cell datasets — built for exploring single-cell data through 2D and 3D UMAP projections.

![Platform](https://img.shields.io/badge/platform-macOS-lightgrey) ![Architecture](https://img.shields.io/badge/arch-Apple%20Silicon-blue) ![Version](https://img.shields.io/badge/version-0.1.0-green) ![License](https://img.shields.io/badge/license-Open%20Source-orange)

---

## Overview

xCell loads CSV files containing cell-level data (UMAP coordinates, cluster assignments, sample IDs) and renders them in synchronized 2D and 3D views. Users can filter by sample, draw polygon selections to annotate subsets, and copy selected cell IDs to the clipboard.

---

## Features

- **2D scatter plot** — pan, zoom, and polygon-select cells rendered via WebGL
- **3D UMAP view** — interactive rotation with perspective projection
- **Cluster coloring** — per-cluster hue encoding using GLSL shaders
- **Sample filtering** — switch between patient/sample subsets from a dropdown menu
- **Polygon annotation** — draw freehand regions to select and annotate cell populations
- **Clipboard export** — copy selected cell IDs with one click
- **Dot size control** — adjustable point size for both 2D and 3D canvases

---

## How It Works

xCell is built on [Tauri](https://tauri.app), which wraps a React + TypeScript frontend in a native macOS window. The UI layer handles all rendering; the Rust backend is minimal and used only for native windowing and bundling.

**Rendering pipeline:**
- The 2D scatter canvas uses raw WebGL (via an HTML `<canvas>`) to draw millions of points efficiently. Each point is positioned using a 2D affine transform (pan + zoom) and colored by a GLSL fragment shader that maps cluster index to hue.
- The 3D view applies a full MVP matrix (model × view × perspective) to UMAP 3D coordinates, normalized to a unit cube before upload to the GPU.
- An overlying SVG/canvas layer handles polygon drawing and hit-testing for cell selection.

**Data flow:**
1. User loads a CSV file — columns include `umap_1`, `umap_2`, `umap_3`, `SampleId`, cluster index, and cell ID.
2. Data is parsed client-side and stored in React state as a typed array.
3. Filtering by `SampleId` produces a subset fed to both canvases.
4. A `Float32Array` selection mask is maintained per point; the toolbar triggers clipboard write on user gesture.

---

## Stack

| Layer | Technology |
|---|---|
| Desktop shell | Tauri 2 (Rust) |
| Frontend | React 18 + TypeScript |
| Build tool | Vite |
| Rendering | WebGL (custom shaders) |
| Icons | Lucide React |

---

## Getting Started

**Prerequisites:** Node.js, Rust, and the [Tauri CLI prerequisites](https://tauri.app/start/prerequisites/) for macOS.

```bash
# Install dependencies
npm install

# Run in development
npm run tauri dev

# Build a production .app / .dmg
npm run tauri build
```

> Only macOS (Apple Silicon) is currently supported.

---

## Source

[github.com/astrozeneka/xcell](https://github.com/astrozeneka/xcell) — maintained by [CodeCrane](https://www.codecrane.me)
