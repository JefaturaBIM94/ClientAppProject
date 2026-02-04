# GPCLIENTAPPV1.0 — GP Digital Immersive Twin (POC)

## Overview
**GPCLIENTAPPV1.0** is a **frontend-only Proof of Concept (POC)** web application created to improve the monthly project review experience for our clients.

It provides an **interactive client portal** where stakeholders can validate key project data and progress evidence such as:
- 360° photos (virtual tours)
- Point clouds / reality capture (as-built)
- BIM models (planned/design context — IFC viewer experimentation may be paused)
- Interactive dashboards / KPIs (mocked for UX validation)

This repository is a **mockup/prototype** focused on demonstrating an immersive UX concept (“Digital Immersive Twin”) rather than production-grade features.

---

## Tech Stack
- **React + TypeScript**
- **Vite**
- **Tailwind CSS**
- **Three.js** (3D rendering)
- **PLYLoader / custom tooling** for point cloud visualization
- **Pannellum** for 360° panorama viewer
- **Fragments / That Open Company** (IFC/BIM viewer exploration; optional for demo scope)

---

## Architecture (Mockup Frontend)
This POC follows a **simple SPA architecture**:

- **Routing layer** (React Router):
  - Handles navigation between modules (Home, Project Progress, Showroom, etc.)
- **Pages layer**:
  - Each route maps to a page with a composed layout and UI sections
- **Components layer**:
  - Reusable viewers (PointCloudViewer, IfcViewer, 360 pano wrapper, etc.)
  - UI blocks (charts, overlays, navigation bar)
- **Static assets layer** (served from `/public`):
  - Videos, posters, panoramas, point clouds, IFC (demo assets)
  - Accessed via absolute paths (e.g., `/resources/...`)

---

## Folder Structure (High-Level)

> Note: names may vary slightly depending on your local project layout.

### `web/`
Frontend source code (React + Vite).

### `web/src/`
Main application source.

- `web/src/App.tsx`
  - Application router definition (routes → pages)

- `web/src/pages/`
  - Route-level pages (screens)
  - Examples:
    - `Home.tsx` — scrollytelling landing + module navigation
    - `ProjectProgress.tsx` — side-by-side comparison (as-built vs planned) + controls
    - `Showroom.tsx` — 360° panorama navigation + minimap
    - `Safety.tsx`, `Budget.tsx`, `TimeplanMilestones.tsx` — module placeholders / POC views

- `web/src/components/`
  - Reusable UI + viewers
  - Examples:
    - `PointCloudViewer.tsx` — Three.js PLY-based point cloud viewer (measure/tag/screenshot)
    - `IfcViewer.tsx` — IFC/BIM viewer integration (Fragments/That Open Company) *(optional/paused)*
    - Any shared UI (charts, overlays, etc.)

### `web/public/`
Static files served by the dev server and production build.

- `web/public/resources/`
  - Demo assets for the POC:
    - `landing/` — hero video, poster images
    - `buildings/` — minimaps, panoramas, 360 images
    - `pointclouds/` — `.ply` point cloud samples
    - `models/` — IFC samples (if enabled)
    - `wasm/` — IFC/processing dependencies (if used)

---

## Key Flows (POC UX)
- **Home (scrollytelling)**
  - A “Loading Experience” intro overlay
  - Scroll-scrub video chapter
  - Poster + KPI reveal chapter (charts appear sequentially on scroll)
  - Module navigation bar for quick access

- **Project Progress**
  - Two-panel comparison concept:
    - Left: reality capture (point cloud)
    - Right: planned model (IFC / placeholder)
  - Controls for point cloud: color modes, measure, tag/RFI (POC)

- **Showroom**
  - 360° split-view viewer
  - History dropdown + navigation arrows
  - Minimap + clickable tags to jump between showrooms

---

## Getting Started (Local Development)

### Requirements
- Node.js (LTS recommended)
- npm (or pnpm/yarn)

### Install
```bash
npm install
npm run dev
npm run build
npm run preview

Project Status

This is a Proof of Concept repository intended for demo and UX validation.
It does not include backend services, authentication, or persistent storage.


### Subir el README actualizado:
```bash
git add README.md
git commit -m "Update README with architecture and folder structure"
git push
