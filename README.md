# Circle Timer (Web)

A web port of the [Circle Timer](https://github.com/sportelance/circle-timer) React Native meditation timer app, built with Vite, React, and TypeScript.

## Features

- Tap-to-run circular countdown that "erases" clockwise from 12 o'clock
- Two timer animation modes: smooth (10 ms updates) and clock (1 s ticks)
- Snapping duration wheel from 30 seconds to 60 minutes
- Smart duration adjustment — changing the duration mid-countdown preserves elapsed time
- Completion sounds (Tibetan bowl / gentle alarm)
- Optional digital readout with status text
- Customizable circle, background, and erase colors (with a guard against making all three identical)
- Settings persist to localStorage across reloads

## Getting started

```bash
npm install
npm run dev        # start the dev server
npm run build      # production build (outputs to dist/)
npm run preview    # preview the production build
```

## Deployment

The site deploys automatically to GitHub Pages via GitHub Actions on every push to `main` (see `.github/workflows/deploy.yml`). All asset paths are relative (`base: './'` in `vite.config.ts`), so the repo can live at any Pages URL without configuration changes.

## Data

Settings are stored in localStorage under the key `circle-timer.settings` as a JSON object. Runtime timer state (elapsed time, running/paused) is intentionally not persisted.

## Project structure

```
src/
├── App.tsx                      # TimerProvider > TimerScreen
├── index.css                    # global reset and shared styles
├── types.ts                     # TimerSettings, TimerState, TimerAction
├── context/TimerContext.tsx     # reducer store + localStorage persistence
├── hooks/
│   ├── useTimerEngine.ts        # timestamp-based countdown + sound playback
│   └── useWindowSize.ts         # responsive window size
├── screens/TimerScreen.tsx      # layout: circle, wheel, buttons, modal
└── components/
    ├── CircleTimer.tsx          # inline SVG countdown circle
    ├── TimeWheel.tsx            # CSS scroll-snap duration picker
    ├── SettingsModal.tsx        # General + Colors settings
    ├── SettingsButton.tsx       # gear button
    └── ResetButton.tsx          # reset button
```

## Port notes (differences from the mobile app)

- The timer engine uses `performance.now()` timestamps instead of accumulating `setInterval` ticks — elapsed time stays accurate when the tab is backgrounded.
- The digital readout clamps at `0:00` instead of showing negative time after completion.
- The duration wheel caps its width at 720 px on large desktop screens; the mobile app used 90% of screen width.
- The expo-av base64 beep fallback was dropped — the mp3 files are served as static assets.

## Credits

Original React Native app: [circle-timer](https://github.com/sportelance/circle-timer). Sounds from the original app's assets.
