# Skeleton benchmark

Run from the repository root with the workspace dependencies installed:

```sh
pnpm --filter loadshape build
cd benchmarks/skeleton
npm ci --legacy-peer-deps --ignore-scripts
npx playwright install chromium webkit firefox
npm run bench
```

Use `node run.mjs --size block skeleton local published` to measure sizes without starting browsers.
Set `ENGINE=webkit`, `ENGINE=chromium` or `ENGINE=firefox` to run a single engine.
On a restricted macOS account where Firefox cannot create its profile folder, create an empty
directory under `node_modules/.cache` and set `CFFIXED_USER_HOME` to its absolute path for this run.
`block` and `skeleton` use Block and Root respectively with the dedicated module and CSS.
`local` uses Root with the main entry and full CSS
from the same build. `published` uses the pinned 0.2.7 release. The other cases are `auto`, `shimmer`
and `manual`. Dependencies stay outside the pnpm workspace.

The benchmark bundles one skeleton export and its required CSS, excluding React and React DOM.
It reports minified JS and CSS bytes compressed separately with gzip level 9. The browser build
includes production React. Each case renders a single card, 100 cards and a 100-row table.
Each item has two text fields. Automatic skeletons wrap the entire list once. The manual case
replaces each field with a skeleton. The loadshape appearance delay is set to zero.

After five warmups each case records 30 transitions from content to loading. The output shows
the lower median. The benchmark counts descendants of `main` and active animations after the
last transition (two frames by default) for a single card, and after an additional 3.5 seconds
for 100 cards or rows. A height change or browser exception fails the run.

- `updatesPerSecond`, `updateGapP95Ms` and `updateGapMaxMs` sample changes in the first field's
  computed `property` on animation frames for 7 seconds after the timing measurements. This counts
  CSS value changes, including cycle resets, not displayed frames or perceptual smoothness.
  The mean rate includes the intentional rest between sweeps. The maximum gap makes that
  rest visible even when the 95th percentile excludes it.
  Reading computed styles can itself affect timing. A pulse changes opacity rather than position.
- `readyMs` is the median of five separate probes before warmup. Each waits 350 ms in the
  loaded state to let the previous overlay expire, then checks the first field immediately and
  on subsequent frames. It requires a nonempty bar box and hidden or replaced text. `readyFrame`
  counts callbacks for that sample. This measures DOM and style readiness, not pixels on screen.
  The loadshape delay is disabled; the auto case includes its fade until text opacity reaches zero.
  If any probe times out after 1.5 s, the median is null and `missing` counts timeouts.
- `fieldsStable` compares the rectangles of the first two fields per item before loading and
  one frame after the readiness check. It excludes duplicate measurement trees and does not
  check the positions of separate overlays or shifts between samples.
- `syncMs` and `syncP95Ms` include synchronous rendering and a forced layout read. They exclude deferred effects.
- `frameGapP95Ms` measures the 95th percentile of animation frame callback intervals over
  3.5 seconds on large fixtures. It does not measure how often the shimmer actually moves.
- `STARTUP_FRAMES=7 node run.mjs skeleton` extends the loading window from two to seven
  frame callbacks to include movement after the mask appears at 60 and 120 Hz with zero delay.
  `startupMaxGapP95Ms` takes the longest callback gap in each switch, including the first
  interval from the start of rendering, then reports p95 across 30 switches.
  `startupOver25Ms` counts switches with at least one gap longer than 25 ms in that window,
  even when p95 hides a rare stall. This is 1.5 frame intervals at 60 Hz. It is a fixed
  diagnostic threshold, not a count of dropped frames on every display.
- `taskMs` measures Chromium's CDP TaskDuration delta from just before scheduling the loading
  frame through `startupFrames` subsequent frame callbacks. Compare runs with the same window.
  It includes other main-thread work in this window.
  WebKit and Firefox have no corresponding measurement here.
- `taskP95Ms` reports the 29th smallest of 30 Chromium samples. Use it to spot slow switches
  that a median can hide.
- `motionTaskMsPerSecond` measures Chromium main-thread work during another 3.5 seconds of
  loading after the last switch on each large fixture, normalized to one second. This includes
  frame callbacks. It is a single window per run, not a frame-rate measurement.

To alternate cases, repeat their names, for example `npm run bench -- local published local`.
Keep the machine idle, repeat runs and compare both versions on the same machine. Timing varies
with scheduling, browser versions and CPU load. This fixture does not establish visual equivalence,
first paint, sustained frame rate, memory use or performance on an arbitrary application.
