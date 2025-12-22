# GP Digital Immersive Twin (POC) — Client Web Portal

## Overview
This project is a **frontend-only Proof of Concept (POC)** web application designed to improve the monthly project review experience for our clients.

It provides an **interactive portal** where stakeholders can validate key project information such as:
- 360° photos (virtual tours)
- Point clouds (as-built reality capture)
- BIM models (planned/design context — currently optional/paused)
- Interactive dashboards and project KPIs

This POC focuses on demonstrating the **user experience (UX)** and the concept of a “Digital Immersive Twin” for project progress monitoring.

## Tech Stack
- **React + TypeScript**
- **Vite**
- **Three.js** (3D rendering)
- Point cloud processing/viewing libraries (Three.js loaders + custom tooling)
- 360° photo viewer (Pannellum)
- BIM/IFC viewer experimentation (Fragments / That Open Company) *(integration may be paused depending on demo scope)*

## Features (POC)
- Landing page with scrollytelling / immersive experience
- Point cloud viewer with measurement & tagging (RFI/Issue POC)
- 360° showroom navigation (multiple panoramas)
- Modular navigation to project areas (Budget, Safety, Timeplan/Milestones, etc.)

## Project Status
This repository is a **mockup / prototype** intended for demo and validation purposes.
It is **not production-ready** and does not include backend services, authentication, or persistent storage.

## Getting Started (Local Development)

### Requirements
- Node.js (LTS recommended)
- npm (or pnpm/yarn)

### Install
```bash
npm install
