<p align="center">
  <img src="./public/logo.png" alt="RawKey" width="180" />
</p>

<h1 align="center">RawKey</h1>

<p align="center">
  Web studio for QMK, VIA, and Vial keyboards with WebHID remapping and interactive 2.5D/3D preview.
</p>

<p align="center">
  <strong>English</strong> · <a href="./README.pt-BR.md">Português</a>
</p>

---

## Overview

RawKey lets you inspect, test, and remap QMK-based keyboards directly from the browser — live over WebHID or offline — starting with the **Silakka54** split layout.

## Highlights

- **Live WebHID & Offline mode** — read and write VIA/Vial keymaps directly or edit offline.
- **2.5D & 3D keyboard views** — switch between a crisp flat view and an interactive Three.js stage with live key press feedback.
- **Layers & key picker** — browse, filter, and assign QMK keycodes across layers (`Alt+1`–`4`).
- **Import & Export** — load and save portable `.json` keymaps and `.vil` Vial backups.
- **Dark & Light themes** — instant theme toggle persisted locally.

## Getting Started

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000` in a Chromium-based browser (required for WebHID).

```bash
pnpm test   # run unit tests
pnpm build  # production build
```

## Stack

React 19 · TanStack Start · Three.js (React Three Fiber) · Zustand · Tailwind CSS · TypeScript · Vite
