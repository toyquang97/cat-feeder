# cat-feeder-ui

Smart Feeder Pro interface simulator.

## Run

Open `cat feeder.html` directly in a browser. It is a self-contained build and does not require installation or a local server.

The simulator stores schedules, cat profiles, device activity, history, care status, audio, network, calibration, and drawer speed in browser `localStorage`.

## Build

```powershell
npm install
npm run build
```

The build bundles the React source into the existing standalone HTML while preserving the physical 64.14 x 21.28 mm screen shell.

## Source

- `cat feeder.js`: React interface source.
- `cat feeder.entry.jsx`: standalone browser entry point.
- `build-standalone.mjs`: rebuilds the inline JavaScript bundle.
- `cat feeder.html`: standalone browser build.
