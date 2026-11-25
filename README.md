# From Red Bag to Resource — Global Summit 3D Experience

A React + Vite + Three.js interactive process visualisation for the hospital-plastic circularity research workflow.

## Why this version should not open blank like the previous HTML

The earlier standalone file imported Three.js and OrbitControls as browser ES modules from an import map. Opening that HTML directly with `file://` can cause module/CORS loading failures. This React project resolves and bundles Three.js through Vite instead. It must be run through the Vite development server (or built and hosted as static files), not opened by double-clicking `index.html`.

## Requirements

- Node.js 20 LTS or newer (Node.js 22 LTS recommended)
- npm
- A modern browser with WebGL enabled and up-to-date graphics drivers

## Windows

1. Extract the ZIP.
2. Open the extracted folder.
3. Double-click `start-windows.bat` or run these commands in PowerShell:

```powershell
npm install
npm run dev
```

4. Open the local URL printed by Vite, normally `http://localhost:5173`.

## Linux / macOS

```bash
chmod +x start-linux-macos.sh
./start-linux-macos.sh
```

Or run `npm install` followed by `npm run dev`.

## Production build

```bash
npm install
npm run build
npm run preview
```

The deployable static site is created in `dist/`. Host the contents of `dist/` on any static web server. Do not open the generated `dist/index.html` directly with `file://`.

## MP4 cinematic video export

Use **Render full MP4** in the top bar. Choose Full HD (1920×1080) or HD (1280×720). The exporter:

1. Temporarily switches the Three.js canvas to a 16:9 export resolution.
2. Plays the entire 180-second, nine-stage sequence with the automated camera.
3. Captures each new rendered 3D frame at a deterministic 30 FPS simulation step (the interface is hidden from the film). If a machine renders slowly, the recording takes longer rather than skipping process steps.
4. Converts the browser recording to H.264 MP4 using FFmpeg WebAssembly locally in the browser.
5. Shows an MP4 preview and a Download MP4 button when the render is complete.

The export is video-only (no audio track). Keep the tab visible and do not close it during capture or conversion. Full HD conversion needs more memory; choose 720p on lower-powered systems. The MP4 exporter validates the `ftyp` container signature before presenting a download. On the first start, npm downloads the FFmpeg packages. Vite explicitly excludes `@ffmpeg/ffmpeg` and disables automatic dependency discovery so its module worker is served from the package rather than rewritten into `.vite/deps/worker.js`. The Windows launcher clears stale `.vite` and `.vite-temp` caches before starting, and the dev script forces a fresh dependency optimisation. The `predev` / `prebuild` scripts copy the Vite-compatible ESM FFmpeg core JavaScript and WebAssembly files into `public/ffmpeg` automatically.

## Controls

- Use the stage buttons along the bottom to jump to a process stage.
- Play / pause controls the timeline.
- Auto Cam moves the camera to the active stage.
- Turn Auto Cam off to orbit with the mouse and zoom with the wheel.
- Paper Model Data opens the techno-economic assumptions table.
- Export AI & Economic Model downloads the illustrative model JSON.

## Visualisation notes

The scene is a procedural 3D visualisation, not a validated engineering design. Data values are illustrative research-model values and should be checked against the final paper and site-specific operating procedures before formal publication. Biomedical segregation, decontamination validation, and end-use approvals must follow applicable rules and facility SOPs. The product pathway represents non-clinical reuse only.

## Troubleshooting a 3D startup failure

The app now shows a diagnostic card instead of silently displaying a blank canvas. If it reports a WebGL problem:

- Update the GPU driver.
- Enable hardware acceleration in the browser.
- Open `chrome://gpu` (Chrome/Edge) and confirm WebGL is hardware or software accelerated.
- Try a current Chrome or Edge release.

The stage flow remains visible in the error card even when WebGL cannot start.


## Timeline and scene choreography

The full summit film uses a paced 180-second timeline: hospital generation (0–20s), source segregation (20–40s), QR/RFID traceability and dispatch (40–56s), controlled decontamination (56–74s), CNN inspection (74–93s), NIR / robotic separation (93–112s), reprocessing and QC (112–140s), polymer-specific manufacturing (140–160s), and circular product release / return (160–180s). The hospital is occupied by patients and multiple staff roles. Clinical, laboratory, logistics, QC and manufacturing staff walk between task points and perform role-specific actions; drivers are visible in the truck cabs; source actors perform timed disposal with sensor-triggered bin lids; the conveyor feeds one item at a time into vision and NIR inspection; autoclave loading and release, robot pick-and-place, production machines and finished-product delivery follow the same master timeline.


## Version 1.2 motion and sequence improvements

- All process-driven animations now use the master film time. Pausing the process freezes characters, patients, conveyors, robotics, steam, status lights and vehicles together; scrubbing to a stage repositions the action to that exact process time. Conveyor / transfer rollers and vehicle wheels are calculated from absolute timeline time rather than accumulated frame deltas, so replays and scrubbing remain repeatable.
- Hospital teams have distinct walking routes and role-specific work gestures. Environmental-services staff continuously push a handled wheeled cart on a smooth loop, with the cart wheels turning as they move. Bedside patients have subtle breathing and head movement, and collection / delivery trucks now have seated drivers with visible steering actions.
- Decontamination follows an explicit order: open chamber → load sealed trolley → close/interlock → validated treatment dwell → open only after release → unload.
- CNN/NIR material is metered onto the belt one item at a time. Items travel through the optical stations and transfer conveyor into the reprocessing infeed; the robot visibly removes selected items from that same moving stream. The recycling line also shows a continuous stream of flakes moving through size reduction, washing, drying, extrusion and pelletising, morphing into resin pellets as they leave the cutter.
- The final camera focuses on finished goods, then eases out to a wider campus view.
- MP4 saving now uses a direct browser-native download link for the generated Blob URL, avoiding an asynchronous save-picker step that could lose the download click. The recorder is stopped only after the final t=180s frame has rendered and been requested by the capture track. The MP4 conversion step validates the container before showing the download link.


## FFmpeg/Vite public-asset loading and npm install-script approval

The MP4 exporter fetches `public/ffmpeg/ffmpeg-core.js` and `ffmpeg-core.wasm` as static assets and converts them to Blob URLs before calling `ffmpeg.load()`. Do not pass `/ffmpeg/ffmpeg-core.js` directly as `coreURL`: Vite treats a direct module import from `/public` as unsupported and reports `Failed to load url ... This file is in /public and will be copied as-is`.

This package explicitly permits the pinned `esbuild@0.24.2` install script through the `allowScripts` entry in `package.json`. npm uses that script to select/install the platform-specific native esbuild executable. Both launch scripts run `npm rebuild esbuild` after installation, which also repairs an existing `node_modules` folder where the postinstall was previously blocked. If you manually ran `npm install` before extracting this update and still see the warning, run the following in PowerShell from the project directory, then restart:

```powershell
npm install-scripts approve esbuild
npm rebuild esbuild
npm run dev
```

For a fresh extraction, simply use `start-windows.bat`; no manual approval step should be necessary because the package-level approval is already included.
